import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { degrauSuave, limitar } from '../core/math';
import { hexDoTraje, type CorDoTraje } from '../core/traje';
import { CANELA, COXA, QUADRIL } from './pose';
import { ateOFim } from './ruido';

/**
 * O traje de proteção: um macacão de peça única calculado como volume contínuo
 * (tronco, capuz, braços e pernas se fundem), vestido em ossos. Três desenhos:
 * macacão, borracha (luvas, botas, máscara, ar) e vidro.
 */

export const OSSOS = [
  'raiz', 'coluna', 'peito', 'folego', 'cabeca', 'etiqueta',
  'ombroE', 'antebracoE', 'maoE', 'ombroD', 'antebracoD', 'maoD',
  'coxaE', 'canelaE', 'peE', 'coxaD', 'canelaD', 'peD',
] as const;
export type Osso = (typeof OSSOS)[number];

const BRACO = 0.28;
const ANTEBRACO = 0.25;
/** O molde fica de braços e pernas abertos, para o volume não colar membro com tronco. */
const ABRE_BRACO = 0.7;
const ABRE_PERNA = 0.16;
const OMBRO = [0.18, 1.415, 0] as const;
const QUADRIL_X = 0.095;

/** Pai, posição em relação ao pai e abertura lateral de cada osso no molde. */
function criarOssos(): Record<Osso, THREE.Bone> {
  const ossos = Object.fromEntries(OSSOS.map((nome) => [nome, Object.assign(new THREE.Bone(), { name: nome })])) as Record<Osso, THREE.Bone>;
  const ligar = (filho: Osso, pai: Osso, x: number, y: number, z = 0): void => {
    ossos[filho].position.set(x, y, z);
    ossos[pai].add(ossos[filho]);
  };
  ossos.raiz.position.y = QUADRIL;
  ligar('coluna', 'raiz', 0, 0.09);
  ligar('peito', 'coluna', 0, 0.21);
  ligar('folego', 'peito', 0, 0.08);
  ligar('cabeca', 'peito', 0, 0.3);
  ligar('etiqueta', 'peito', -0.1, -0.13, 0.262);
  for (const [letra, lado] of [['E', -1], ['D', 1]] as const) {
    ligar(`ombro${letra}`, 'peito', lado * OMBRO[0], OMBRO[1] - 1.22);
    ligar(`antebraco${letra}`, `ombro${letra}`, 0, -BRACO);
    ligar(`mao${letra}`, `antebraco${letra}`, 0, -ANTEBRACO);
    ligar(`coxa${letra}`, 'raiz', lado * QUADRIL_X, 0);
    ligar(`canela${letra}`, `coxa${letra}`, 0, -COXA);
    ligar(`pe${letra}`, `canela${letra}`, 0, -CANELA);
    ossos[`ombro${letra}`].rotation.z = lado * ABRE_BRACO;
    ossos[`coxa${letra}`].rotation.z = lado * ABRE_PERNA;
  }
  ossos.raiz.updateMatrixWorld(true);
  return ossos;
}

// ---------------------------------------------------------------- volume

type Perfil = readonly (readonly number[])[];

/** Valor suave da coluna `c` do perfil na posição `t`. */
function ler(perfil: Perfil, t: number, c: number): number {
  let i = 0;
  while (i < perfil.length - 2 && t > perfil[i + 1][0]) i++;
  const a = perfil[i];
  const b = perfil[i + 1];
  return a[c] + (b[c] - a[c]) * degrauSuave(a[0], b[0], t);
}

/** Altura, meia largura e meia profundidade do tronco, da virilha ao pescoço. */
const TRONCO: Perfil = [
  [0.82, 0.172, 0.13], [0.92, 0.176, 0.136], [1.02, 0.158, 0.124], [1.1, 0.172, 0.136],
  [1.28, 0.186, 0.142], [1.4, 0.17, 0.126], [1.47, 0.112, 0.1], [1.56, 0.088, 0.095],
];
/** Distância desde a junta e raio da manga e da calça. */
const MANGA: Perfil = [[0, 0.073], [0.12, 0.069], [0.28, 0.061], [0.36, 0.06], [0.43, 0.06], [0.53, 0.038]];
const CALCA: Perfil = [[0, 0.1], [0.15, 0.098], [0.3, 0.087], [0.42, 0.079], [0.52, 0.076], [0.6, 0.087], [0.645, 0.058], [0.78, 0.045]];

const CENTRO_CABECA = [0, 1.652, -0.006] as const;
const RAIO_CABECA = [0.112, 0.128, 0.13] as const;

const unir = (a: number, b: number, k: number): number => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};

/** Math.hypot é lento demais para centenas de milhares de contas. */
const norma = (x: number, y: number, z: number): number => Math.sqrt(x * x + y * y + z * z);

function elipse(x: number, y: number, z: number, rx: number, ry: number, rz: number): number {
  const k0 = norma(x / rx, y / ry, z / rz);
  const k1 = norma(x / (rx * rx), y / (ry * ry), z / (rz * rz)) || 1;
  return (k0 * (k0 - 1)) / k1;
}

/** Pregas do tecido em torno de uma junta. */
const pregas = (t: number, centro: number, alcance: number, forca: number, torto: number): number => {
  const longe = (t - centro) / alcance;
  return Math.abs(longe) > 2.5 ? 0 : forca * Math.exp(-longe * longe) * Math.sin((t * Math.PI * 2) / 0.062 + torto);
};

interface Membro { x: number; y: number; dx: number; dy: number; comprimento: number; perfil: Perfil; braco: boolean }
const membro = (lado: number, braco: boolean): Membro => {
  const abre = braco ? ABRE_BRACO : ABRE_PERNA;
  return {
    x: lado * (braco ? OMBRO[0] : QUADRIL_X),
    y: braco ? OMBRO[1] : QUADRIL,
    dx: lado * Math.sin(abre),
    dy: -Math.cos(abre),
    comprimento: braco ? 0.53 : 0.76,
    perfil: braco ? MANGA : CALCA,
    braco,
  };
};
const MEMBROS = [membro(-1, true), membro(1, true), membro(-1, false), membro(1, false)];

/** Distâncias da última conta: tronco, dois braços, duas pernas; e o quanto andou em cada membro. */
const parte = new Float64Array(5);
const andado = new Float64Array(5);

/** Tronco já fundido com o capuz. */
function medirTronco(x: number, y: number, z: number): number {
  const yT = limitar(y, 0.82, 1.56);
  const amassado =
    pregas(y, 1.075, 0.055, 0.0055, x * 9 + z * 6) +
    0.003 * Math.sin(x * 31 + y * 19) * Math.sin(y * 27 - z * 23);
  // Embaixo fecha redondo, como o fundo de uma calça; em cima some dentro do capuz.
  const tronco = Math.max(elipse(x, Math.min(0, y - 0.93), z, ler(TRONCO, yT, 1), 0.115, ler(TRONCO, yT, 2)), y - 1.56) + amassado;
  const cabeca = elipse(x, y - CENTRO_CABECA[1], z - CENTRO_CABECA[2], RAIO_CABECA[0], RAIO_CABECA[1], RAIO_CABECA[2]);
  return unir(tronco, cabeca, 0.07);
}

/** Nenhuma manga ou calça, com as pregas, passa desta distância do seu eixo. */
const GROSSURA_MAXIMA = 0.12;

/** Distância ao membro `i`. A partir de `limite` o valor não importa e volta Infinity, sem as contas caras. */
function medirMembro(i: number, x: number, y: number, z: number, limite: number): number {
  const m = MEMBROS[i];
  const s = limitar((x - m.x) * m.dx + (y - m.y) * m.dy, 0, m.comprimento);
  andado[i + 1] = s;
  const doEixo = norma(x - m.x - m.dx * s, y - m.y - m.dy * s, z);
  if (doEixo - GROSSURA_MAXIMA >= limite) return Infinity;
  const torto = x * 14 + z * 24;
  const dobras = m.braco
    ? pregas(s, 0.28, 0.075, 0.0065, torto) + pregas(s, 0.41, 0.03, 0.004, -torto)
    : pregas(s, 0.42, 0.085, 0.007, torto) + pregas(s, 0.59, 0.045, 0.007, -torto);
  return doEixo - ler(m.perfil, s, 1) + dobras;
}

function medirPartes(x: number, y: number, z: number): void {
  parte[0] = medirTronco(x, y, z);
  for (let i = 0; i < 4; i++) parte[i + 1] = medirMembro(i, x, y, z, Infinity);
}

/** `unir` só mistura quem está a menos de `k`: membro além disso fica de fora sem mudar o resultado. */
function corpo(x: number, y: number, z: number): number {
  const tronco = medirTronco(x, y, z);
  const bracos = Math.min(medirMembro(0, x, y, z, tronco + 0.06), medirMembro(1, x, y, z, tronco + 0.06));
  const cima = bracos === Infinity ? tronco : unir(tronco, bracos, 0.06);
  const pernas = Math.min(medirMembro(2, x, y, z, cima + 0.045), medirMembro(3, x, y, z, cima + 0.045));
  return pernas === Infinity ? cima : unir(cima, pernas, 0.045);
}

const normal = new THREE.Vector3();
function medirNormal(x: number, y: number, z: number): THREE.Vector3 {
  const e = 0.002;
  return normal
    .set(
      corpo(x + e, y, z) - corpo(x - e, y, z),
      corpo(x, y + e, z) - corpo(x, y - e, z),
      corpo(x, y, z + e) - corpo(x, y, z - e),
    )
    .normalize();
}

/** Leva o ponto até a superfície do macacão. */
function encostar(p: THREE.Vector3, folga = 0): THREE.Vector3 {
  for (let i = 0; i < 4; i++) p.addScaledVector(medirNormal(p.x, p.y, p.z), (folga - corpo(p.x, p.y, p.z)) * 0.85);
  return p;
}

// ---------------------------------------------------------------- pesos

/** Peso de cada osso no ponto atual, na ordem de OSSOS. */
const peso = new Float64Array(OSSOS.length);
const indice = (nome: Osso): number => OSSOS.indexOf(nome);
type Pesar = (x: number, y: number, z: number) => void;

const preso = (nome: Osso): Pesar => () => {
  peso.fill(0);
  peso[indice(nome)] = 1;
};

/** O tecido segue o tronco ou o membro mais próximo, com passagem macia nas juntas. */
const doCorpo: Pesar = (x, y, z) => {
  medirPartes(x, y, z);
  peso.fill(0);
  const menor = Math.min(...parte);
  let soma = 0;
  const parcela = [0, 0, 0, 0, 0];
  for (let i = 0; i < 5; i++) soma += parcela[i] = Math.exp((menor - parte[i]) / 0.02);
  const [doTronco, ...dosMembros] = parcela.map((n) => n / soma);

  const cabeca = degrauSuave(1.47, 1.56, y);
  const peito = degrauSuave(1.12, 1.32, y) * (1 - cabeca);
  const coluna = degrauSuave(0.95, 1.08, y) * (1 - cabeca) - peito;
  const folego = 0.7 * Math.exp(-(((y - 1.29) / 0.09) ** 2)) * peito;
  peso[0] = doTronco * (1 - coluna - peito - cabeca);
  peso[1] = doTronco * coluna;
  peso[2] = doTronco * (peito - folego);
  peso[3] = doTronco * folego;
  peso[4] = doTronco * cabeca;
  dosMembros.forEach((quanto, i) => {
    const base = 6 + i * 3;
    const [j1, j2] = i < 2 ? [BRACO, BRACO + ANTEBRACO] : [COXA, COXA + CANELA];
    const meio = degrauSuave(j1 - 0.055, j1 + 0.055, andado[i + 1]);
    const ponta = degrauSuave(j2 - 0.04, j2 + 0.02, andado[i + 1]);
    peso[base] = quanto * (1 - meio);
    peso[base + 1] = quanto * (meio - ponta);
    peso[base + 2] = quanto * ponta;
  });
};

// ---------------------------------------------------------------- montagem

type Tom = readonly [number, number, number];
type Pintar = (x: number, y: number, z: number, n: THREE.Vector3) => Tom;
const cinza = (n: number): Pintar => () => [n, n, n];
const tinta = (cor: string): Pintar => {
  const c = new THREE.Color(cor);
  return () => [c.r, c.g, c.b];
};

const VERTICES_POR_FATIA = 400;

/** Junta peças já vestidas (posição, cor e ossos) numa geometria só. */
function criarLote() {
  const posicoes: number[] = [];
  const normais: number[] = [];
  const cores: number[] = [];
  const ossos: number[] = [];
  const pesos: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const giro = new THREE.Matrix3();
  const maiores = [0, 0, 0, 0];
  const forcas = [0, 0, 0, 0];

  /** Guarda os quatro ossos que mais puxam o vértice, somando 1. */
  function vestir(): void {
    let total = 0;
    for (let v = 0; v < 4; v++) {
      let maior = 0;
      for (let k = 1; k < peso.length; k++) if (peso[k] > peso[maior]) maior = k;
      maiores[v] = maior;
      forcas[v] = peso[maior];
      total += peso[maior];
      peso[maior] = 0;
    }
    for (let v = 0; v < 4; v++) {
      ossos.push(maiores[v]);
      pesos.push(forcas[v] / total);
    }
  }

  /** `molde` leva a peça do espaço do osso para o molde; pesar e pintar usam o molde. */
  const somar = (...peca: Parameters<typeof somarEmFatias>): void => ateOFim(somarEmFatias(...peca));

  function* somarEmFatias(g: THREE.BufferGeometry, pesar: Pesar, pintar: Pintar, molde?: THREE.Matrix4): Generator<undefined, void> {
    const base = posicoes.length / 3;
    const pos = g.getAttribute('position');
    const nor = g.getAttribute('normal');
    if (molde) giro.getNormalMatrix(molde);
    for (let i = 0; i < pos.count; i++) {
      if (i % VERTICES_POR_FATIA === VERTICES_POR_FATIA - 1) yield;
      p.fromBufferAttribute(pos, i);
      n.fromBufferAttribute(nor, i);
      if (molde) {
        p.applyMatrix4(molde);
        n.applyMatrix3(giro).normalize();
      }
      posicoes.push(p.x, p.y, p.z);
      normais.push(n.x, n.y, n.z);
      cores.push(...pintar(p.x, p.y, p.z, n));
      pesar(p.x, p.y, p.z);
      vestir();
    }
    if (g.index) for (const i of g.index.array) indices.push(base + i);
    else for (let i = 0; i < pos.count; i++) indices.push(base + i);
    g.dispose();
  }

  function construir(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normais, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(ossos, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(pesos, 4));
    g.setIndex(indices);
    return g;
  }
  return { somar, somarEmFatias, construir };
}
type Lote = ReturnType<typeof criarLote>;

const geometria = (posicoes: number[], indices: number[], normais?: number[]): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  g.setIndex(indices);
  if (normais) g.setAttribute('normal', new THREE.Float32BufferAttribute(normais, 3));
  else g.computeVertexNormals();
  return g;
};

/** Transforma o volume em malha (surface nets): um vértice por cubinho que a superfície corta. */
function* esculpir(volume: (x: number, y: number, z: number) => number, min: Tom, max: Tom, passo: number, normais = true): Generator<undefined, THREE.BufferGeometry> {
  const [nx, ny, nz] = min.map((m, i) => Math.ceil((max[i] - m) / passo) + 1);
  const valores = new Float32Array(nx * ny * nz);
  const no = (i: number, j: number, k: number): number => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) {
    yield;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; ) {
        const d = volume(min[0] + i * passo, min[1] + j * passo, min[2] + k * passo);
        // Longe da superfície os vizinhos têm o mesmo sinal: pula as contas (com folga).
        const pulo = Math.max(1, Math.floor((Math.abs(d) * 0.5) / passo));
        for (const fim = Math.min(nx, i + pulo); i < fim; i++) valores[no(i, j, k)] = d;
      }
    }
  }

  const vertice = new Int32Array(valores.length).fill(-1);
  const posicoes: number[] = [];
  const indices: number[] = [];
  for (let k = 0; k < nz - 1; k++) {
    yield;
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        // Cubinho todo dentro ou todo fora: nada a fazer.
        let dentro = 0;
        for (let c = 0; c < 8; c++) if (valores[no(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))] < 0) dentro++;
        if (dentro === 0 || dentro === 8) continue;
        const soma = [0, 0, 0];
        let cortes = 0;
        for (let eixo = 0; eixo < 3; eixo++) {
          for (let c = 0; c < 4; c++) {
            const canto = [0, 0, 0];
            canto[(eixo + 1) % 3] = c & 1;
            canto[(eixo + 2) % 3] = c >> 1;
            const a = valores[no(i + canto[0], j + canto[1], k + canto[2])];
            const fim = [...canto];
            fim[eixo] = 1;
            const b = valores[no(i + fim[0], j + fim[1], k + fim[2])];
            if (a < 0 === b < 0) continue;
            canto[eixo] = a / (a - b);
            for (let e = 0; e < 3; e++) soma[e] += canto[e];
            cortes++;
          }
        }
        vertice[no(i, j, k)] = posicoes.length / 3;
        posicoes.push(min[0] + (i + soma[0] / cortes) * passo, min[1] + (j + soma[1] / cortes) * passo, min[2] + (k + soma[2] / cortes) * passo);
      }
    }
  }
  yield;
  const salto = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) {
    yield;
    for (let j = 1; j < ny - 1; j++) {
      for (let i = 1; i < nx - 1; i++) {
        const aqui = no(i, j, k);
        for (let eixo = 0; eixo < 3; eixo++) {
          const dentro = valores[aqui] < 0;
          if (dentro === valores[aqui + salto[eixo]] < 0) continue;
          const [u, w] = [salto[(eixo + 1) % 3], salto[(eixo + 2) % 3]];
          const [a, b, c, d] = [vertice[aqui - u - w], vertice[aqui - w], vertice[aqui], vertice[aqui - u]];
          if (dentro) indices.push(a, b, c, a, c, d);
          else indices.push(a, c, b, a, d, c);
        }
      }
    }
  }
  yield;
  return geometria(posicoes, indices, normais ? undefined : posicoes.map(() => 0));
}

/** Tubo por anéis: serve a dedos, mangueira, punhos e aro do visor. */
function tubo(centros: readonly THREE.Vector3[], raio: (i: number) => readonly [number, number], lados: number, fechado = false): THREE.BufferGeometry {
  const posicoes: number[] = [];
  const indices: number[] = [];
  const total = centros.length;
  const vizinho = (i: number): THREE.Vector3 => centros[fechado ? (i + total) % total : limitar(i, 0, total - 1)];
  const eixo = new THREE.Vector3();
  const lado = new THREE.Vector3(1, 0, 0);
  const cima = new THREE.Vector3();
  for (let i = 0; i < total; i++) {
    eixo.subVectors(vizinho(i + 1), vizinho(i - 1)).normalize();
    // O lado anterior, endireitado: o tubo não torce pelo caminho.
    if (Math.abs(lado.dot(eixo)) > 0.98) lado.set(0, 0, 1);
    lado.addScaledVector(eixo, -lado.dot(eixo)).normalize();
    cima.crossVectors(eixo, lado);
    const [ra, rb] = raio(i);
    for (let k = 0; k < lados; k++) {
      const a = (k / lados) * Math.PI * 2;
      const [c, s] = [Math.cos(a) * ra, Math.sin(a) * rb];
      posicoes.push(centros[i].x + lado.x * c + cima.x * s, centros[i].y + lado.y * c + cima.y * s, centros[i].z + lado.z * c + cima.z * s);
    }
  }
  for (let i = 0; i < (fechado ? total : total - 1); i++) {
    for (let k = 0; k < lados; k++) {
      const [a, b] = [i * lados + k, i * lados + ((k + 1) % lados)];
      const [c, d] = [((i + 1) % total) * lados + k, ((i + 1) % total) * lados + ((k + 1) % lados)];
      indices.push(a, b, d, a, d, c);
    }
  }
  return geometria(posicoes, indices);
}

/** Tira de tecido ou fita que acompanha a superfície do macacão. */
function fita(caminho: readonly THREE.Vector3[], largura: number, altura: number, fechada = false): THREE.BufferGeometry {
  const total = caminho.length;
  const pontos = caminho.map((q) => encostar(q.clone()));
  const posicoes: number[] = [];
  const indices: number[] = [];
  const rumo = new THREE.Vector3();
  const lado = new THREE.Vector3();
  const q = new THREE.Vector3();
  // Fita fina é só um telhadinho; as largas têm borda e topo.
  const corte = largura <= 0.022 ? [[-0.5, -0.004], [0, altura * 1.3], [0.5, -0.004]] : [[-0.5, -0.004], [-0.42, altura], [0.42, altura], [0.5, -0.004]];
  const colunas = corte.length;
  pontos.forEach((ponto, i) => {
    const antes = pontos[fechada ? (i + total - 1) % total : Math.max(0, i - 1)];
    const depois = pontos[fechada ? (i + 1) % total : Math.min(total - 1, i + 1)];
    rumo.subVectors(depois, antes).normalize();
    lado.crossVectors(medirNormal(ponto.x, ponto.y, ponto.z), rumo).normalize();
    for (const [t, folga] of corte) {
      encostar(q.copy(ponto).addScaledVector(lado, t * largura), folga);
      posicoes.push(q.x, q.y, q.z);
    }
  });
  for (let i = 0; i < (fechada ? total : total - 1); i++) {
    for (let k = 0; k < colunas - 1; k++) {
      const [a, b] = [i * colunas + k, ((i + 1) % total) * colunas + k];
      indices.push(a, b + 1, a + 1, a, b, b + 1);
    }
  }
  return geometria(posicoes, indices);
}

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const linha = (n: number, ponto: (t: number) => THREE.Vector3): THREE.Vector3[] => Array.from({ length: n + 1 }, (_, i) => ponto(i / n));
const roda = (n: number, ponto: (a: number) => THREE.Vector3): THREE.Vector3[] => Array.from({ length: n }, (_, i) => ponto((i / n) * Math.PI * 2));

// ---------------------------------------------------------------- peças

const mancha = (x: number, y: number, z: number): number => 0.5 + 0.5 * Math.sin(x * 47 + z * 31) * Math.sin(y * 39 - x * 17);

/** Sombra nas pregas e dobras; terra nos joelhos, na barra e no assento. */
const corDoTecido: Pintar = (x, y, z, n) => {
  const aberto = limitar(corpo(x + n.x * 0.022, y + n.y * 0.022, z + n.z * 0.022) / 0.022, 0, 1);
  const sombra = 0.5 + 0.5 * aberto;
  const frente = degrauSuave(0.02, -0.06, z);
  const joelho = Math.exp(-(((y - 0.49) / 0.075) ** 2)) * frente;
  const barra = degrauSuave(0.46, 0.3, y);
  const terra = limitar((joelho + barra * 0.8) * (0.45 + 0.55 * mancha(x, y, z)), 0, 0.85);
  return [sombra * (1 - 0.42 * terra), sombra * (1 - 0.5 * terra), sombra * (1 - 0.6 * terra)];
};

const FITA = cinza(0.62);

function* costuras(traje: Lote): Generator<undefined, void> {
  const faixa = (caminho: THREE.Vector3[], largura: number, altura = 0.003, fechada = false, cor = FITA): void =>
    traje.somar(fita(caminho, largura, altura, fechada), doCorpo, cor);
  // Aba do zíper, larga e saltada, com o vivo escuro no meio.
  faixa(linha(24, (t) => V(0, 0.93 + t * 0.57, -0.16)), 0.05, 0.006, false, cinza(0.86));
  yield;
  faixa(linha(24, (t) => V(0.017, 0.93 + t * 0.57, -0.16)), 0.007, 0.0085, false, cinza(0.4));
  yield;
  // Emenda do capuz, da testa à nuca.
  faixa(linha(12, (t) => V(0, 1.652 + 0.15 * Math.sin(0.95 + t * 2.1), -0.15 * Math.cos(0.95 + t * 2.1))), 0.02);
  for (const m of MEMBROS) {
    // Do lado de fora do membro, junta a junta.
    const lado = Math.sign(m.x);
    const [fx, fy] = m.braco ? [lado * Math.cos(ABRE_BRACO), Math.sin(ABRE_BRACO)] : [lado * Math.cos(ABRE_PERNA), Math.sin(ABRE_PERNA)];
    const em = (s: number, a: number): THREE.Vector3 =>
      V(m.x + m.dx * s + fx * 0.09 * Math.cos(a), m.y + m.dy * s + fy * 0.09 * Math.cos(a), 0.09 * Math.sin(a));
    faixa(linha(m.braco ? 16 : 20, (t) => em(m.braco ? 0.02 + t * 0.37 : 0.03 + t * 0.56, 0)), 0.02);
    yield;
    faixa(roda(16, (a) => em(m.braco ? 0.175 : 0.235, a)), 0.02, 0.003, true);
    yield;
  }
  for (const lado of [-1, 1]) faixa(linha(10, (t) => V(lado * 0.2, 1.08 + t * 0.2, 0)), 0.02);
}

/** Número pintado no estojo de ar, em traços de estêncil. */
function numero(traje: Lote): void {
  const [l, a, e] = [0.05, 0.1, 0.012];
  const traco: Record<string, readonly [number, number, number, number]> = {
    cima: [0, a / 2, l - e, e], baixo: [0, -a / 2, l - e, e],
    ec: [-l / 2, a / 4, e, a / 2 - e], eb: [-l / 2, -a / 4, e, a / 2 - e],
    dc: [l / 2, a / 4, e, a / 2 - e], db: [l / 2, -a / 4, e, a / 2 - e],
  };
  const digitos = [['cima', 'baixo', 'ec', 'eb', 'dc', 'db'], ['cima', 'dc', 'db']];
  digitos.forEach((tracos, i) => {
    for (const nome of tracos) {
      const [x, y, larg, alt] = traco[nome];
      traje.somar(new THREE.BoxGeometry(larg, alt, 0.004).translate(-0.082 + i * 0.075 + x, 1.27 + y, 0.262), preso('peito'), cinza(0.95));
    }
  });
}

/** Ponto do visor: volta em torno da cabeça e altura. */
function noVisor(volta: number, t: number, folga: number): THREE.Vector3 {
  const y = 1.612 + t * 0.108 - 0.012 * (1 - t) * Math.cos(volta);
  const r = Math.sqrt(Math.max(0, 1 - ((y - CENTRO_CABECA[1]) / RAIO_CABECA[1]) ** 2));
  const bojo = folga + 0.006 * Math.sin(t * Math.PI);
  return V(Math.sin(volta) * (RAIO_CABECA[0] * r + bojo), y, CENTRO_CABECA[2] - Math.cos(volta) * (RAIO_CABECA[2] * r + bojo));
}
const ABRE_VISOR = 1.32;

/** Visor largo e escuro; no meio, só a sugestão de um rosto. */
function visor(vidro: Lote): void {
  const [colunas, linhas] = [22, 6];
  const posicoes: number[] = [];
  const indices: number[] = [];
  for (let j = 0; j <= linhas; j++) {
    for (let i = 0; i <= colunas; i++) posicoes.push(...noVisor(ABRE_VISOR * (1 - (2 * i) / colunas), j / linhas, 0.01).toArray());
  }
  for (let j = 0; j < linhas; j++) {
    for (let i = 0; i < colunas; i++) {
      const a = j * (colunas + 1) + i;
      const b = a + colunas + 1;
      indices.push(a, b + 1, b, a, a + 1, b + 1);
    }
  }
  const rosto: Pintar = (x, y) => {
    const pele = Math.exp(-((x / 0.05) ** 2) - ((y - 1.645) / 0.045) ** 2);
    const olhos = Math.exp(-(((Math.abs(x) - 0.03) / 0.015) ** 2) - ((y - 1.665) / 0.01) ** 2);
    const f = 0.075 * pele * (1 - 0.8 * olhos);
    return [0.012 + f, 0.014 + f * 0.68, 0.018 + f * 0.5];
  };
  vidro.somar(geometria(posicoes, indices), preso('cabeca'), rosto);
}

function mascara(borracha: Lote): void {
  const cabeca = preso('cabeca');
  const volta = [
    ...linha(14, (t) => noVisor(ABRE_VISOR * (1 - 2 * t), 0, 0.006)),
    ...linha(4, (t) => noVisor(-ABRE_VISOR, 0.15 + t * 0.7, 0.006)),
    ...linha(14, (t) => noVisor(ABRE_VISOR * (2 * t - 1), 1, 0.006)),
    ...linha(4, (t) => noVisor(ABRE_VISOR, 0.85 - t * 0.7, 0.006)),
  ];
  borracha.somar(tubo(volta, () => [0.0095, 0.0095], 5, true), cabeca, cinza(0.85));
  // Focinho, filtro redondo de um lado e bocal da mangueira do outro.
  borracha.somar(new THREE.SphereGeometry(1, 14, 8).scale(0.052, 0.044, 0.05).translate(0, 1.578, -0.112), cabeca, cinza(1));
  const paraFora = (lado: number): THREE.Matrix4 =>
    new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.PI / 2, 0, lado * 0.75, 'YXZ')).setPosition(lado * 0.05, 1.57, -0.14);
  borracha.somar(new THREE.CylinderGeometry(0.036, 0.033, 0.034, 14), cabeca, cinza(0.72), paraFora(-1));
  borracha.somar(new THREE.CylinderGeometry(0.024, 0.024, 0.006, 14).translate(0, -0.019, 0), cabeca, cinza(0.35), paraFora(-1));
  borracha.somar(new THREE.CylinderGeometry(0.022, 0.024, 0.03, 12), cabeca, cinza(0.72), paraFora(1));
  borracha.somar(new THREE.CylinderGeometry(0.018, 0.02, 0.012, 14).rotateX(Math.PI / 2).translate(0, 1.572, -0.162), cabeca, cinza(0.45));
}

function* ar(borracha: Lote, vidro: Lote): Generator<undefined, void> {
  const peito = preso('peito');
  // Estojo com o número e, ao lado, o cilindro com válvula e cintas.
  borracha.somar(new RoundedBoxGeometry(0.185, 0.35, 0.115, 1, 0.018).translate(-0.045, 1.25, 0.202), peito, cinza(0.92));
  borracha.somar(new THREE.CapsuleGeometry(0.047, 0.25, 3, 12).translate(0.1, 1.24, 0.2), peito, cinza(0.8));
  for (const y of [1.15, 1.33]) borracha.somar(new THREE.CylinderGeometry(0.0495, 0.0495, 0.022, 14, 1, true).translate(0.1, y, 0.2), peito, cinza(0.4));
  borracha.somar(new THREE.CylinderGeometry(0.016, 0.02, 0.045, 10).translate(0.1, 1.43, 0.2), peito, cinza(0.5));
  borracha.somar(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 10).rotateZ(Math.PI / 2).translate(0.128, 1.437, 0.2), peito, cinza(0.55));

  const caminho = new THREE.CatmullRomCurve3([
    V(0.1, 1.45, 0.2), V(0.118, 1.515, 0.155), V(0.135, 1.535, 0.05), V(0.142, 1.51, -0.055), V(0.118, 1.515, -0.145), V(0.068, 1.565, -0.158),
  ]);
  const aneis = caminho.getSpacedPoints(36);
  // A mangueira sai do peito e termina na máscara: dobra junto quando a cabeça vira.
  const daMangueira: Pesar = (_x, _y, z) => {
    peso.fill(0);
    peso[4] = degrauSuave(0, -0.14, z);
    peso[2] = 1 - peso[4];
  };
  borracha.somar(tubo(aneis, (i) => (i % 2 ? [0.0165, 0.0165] : [0.0135, 0.0135]), 6), daMangueira, cinza(0.6));

  for (const lado of [-1, 1]) {
    const alca = new THREE.CatmullRomCurve3([
      V(lado * 0.085, 1.36, 0.15), V(lado * 0.095, 1.46, 0.09), V(lado * 0.1, 1.5, 0), V(lado * 0.1, 1.42, -0.13),
      V(lado * 0.105, 1.28, -0.16), V(lado * 0.14, 1.15, -0.13), V(lado * 0.19, 1.1, 0), V(lado * 0.12, 1.11, 0.15),
    ]);
    borracha.somar(fita(alca.getSpacedPoints(26), 0.034, 0.006), doCorpo, cinza(0.55));
    yield;
  }
  borracha.somar(fita(linha(8, (t) => V(-0.1 + t * 0.2, 1.29, -0.17)), 0.022, 0.008), doCorpo, cinza(0.5));

  // Etiqueta de pano pendurada no estojo: treme quando o medo sobe.
  borracha.somar(new THREE.CylinderGeometry(0.0025, 0.0025, 0.03, 5).translate(-0.1, 1.075, 0.262), preso('etiqueta'), cinza(0.4));
  vidro.somar(new RoundedBoxGeometry(0.03, 0.05, 0.007, 1, 0.003).translate(-0.1, 1.04, 0.262), preso('etiqueta'), tinta('#a8442f'));
}

function cinto(borracha: Lote, vidro: Lote): void {
  const raiz = preso('raiz');
  borracha.somar(fita(roda(36, (a) => V(Math.cos(a) * 0.17, 1.015, Math.sin(a) * 0.14)), 0.042, 0.009, true), doCorpo, cinza(0.5));
  borracha.somar(new RoundedBoxGeometry(0.052, 0.044, 0.014, 1, 0.004).translate(0, 1.015, -0.138), raiz, cinza(0.75));
  // Lanterna na esquerda, de pé no coldre; medidor de ponteiro na direita.
  const lanterna = new THREE.Matrix4().makeRotationX(0.12).setPosition(-0.168, 0.985, -0.07);
  borracha.somar(new THREE.CylinderGeometry(0.0165, 0.0165, 0.12, 12), raiz, cinza(0.85), lanterna);
  borracha.somar(new THREE.CylinderGeometry(0.024, 0.018, 0.03, 12).translate(0, 0.072, 0), raiz, cinza(0.65), lanterna);
  vidro.somar(new THREE.CylinderGeometry(0.02, 0.02, 0.004, 12).translate(0, 0.088, 0), raiz, tinta('#d8d2b4'), lanterna);
  const medidor = new THREE.Matrix4().makeRotationY(-0.55).setPosition(0.112, 0.985, -0.128);
  borracha.somar(new RoundedBoxGeometry(0.068, 0.096, 0.036, 1, 0.006), raiz, cinza(0.8), medidor);
  vidro.somar(new THREE.BoxGeometry(0.048, 0.034, 0.004).translate(0, 0.02, -0.019), raiz, tinta('#d9cf9c'), medidor);
  vidro.somar(new THREE.BoxGeometry(0.003, 0.026, 0.002).rotateZ(0.5).translate(0.004, 0.02, -0.022), raiz, tinta('#7a1d16'), medidor);
  borracha.somar(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 10).rotateX(Math.PI / 2).translate(0, -0.022, -0.02), raiz, cinza(0.4), medidor);
}

/** Luva grossa: punho largo por cima da manga, palma e cinco dedos meio fechados. */
function* luva(borracha: Lote, ossos: Record<Osso, THREE.Bone>, letra: 'E' | 'D'): Generator<undefined, void> {
  const lado = letra === 'E' ? -1 : 1;
  const molde = ossos[`mao${letra}`].matrixWorld;
  const suja: Pintar = (x, y, z) => {
    const n = 0.98 - 0.3 * mancha(x * 1.7, y, z);
    return [n, n * 0.95, n * 0.88];
  };
  const punho: readonly (readonly [number, number, number])[] = [
    [0.1, 0.05, 0.05], [0.112, 0.066, 0.066], [0.104, 0.071, 0.071], [0.095, 0.067, 0.067], [0.05, 0.06, 0.06], [0.012, 0.045, 0.049],
    [-0.012, 0.036, 0.046], [-0.045, 0.034, 0.053], [-0.08, 0.032, 0.054], [-0.1, 0.024, 0.047], [-0.108, 0.002, 0.004],
  ];
  // Do antebraço para a mão, sem degrau no punho.
  const inverso = molde.clone().invert();
  const q = new THREE.Vector3();
  const pesar: Pesar = (x, y, z) => {
    q.set(x, y, z).applyMatrix4(inverso);
    peso.fill(0);
    peso[indice(`mao${letra}`)] = degrauSuave(0.035, -0.03, q.y);
    peso[indice(`antebraco${letra}`)] = 1 - peso[indice(`mao${letra}`)];
  };
  borracha.somar(tubo(punho.map(([y]) => V(0, y, 0)), (i) => [punho[i][1], punho[i][2]], 13), pesar, suja, molde);
  yield;
  const dedo = (pontos: THREE.Vector3[], raio: number): void => {
    const curva = new THREE.CatmullRomCurve3(pontos).getPoints(5);
    const grossura = [1, 1.02, 0.98, 1.03, 0.86, 0.12];
    borracha.somar(tubo(curva, (i) => [raio * grossura[i], raio * grossura[i]], 6), pesar, suja, molde);
  };
  [-0.039, -0.013, 0.013, 0.038].forEach((z, i) => {
    const c = [0.068, 0.078, 0.073, 0.058][i];
    dedo([V(0, -0.088, z), V(-lado * 0.006, -0.1 - c * 0.45, z * 1.06), V(-lado * 0.03, -0.1 - c, z * 1.04)], 0.0128);
  });
  dedo([V(-lado * 0.004, -0.03, -0.036), V(-lado * 0.018, -0.07, -0.066), V(-lado * 0.032, -0.105, -0.062)], 0.0145);
}

/** Volume da bota, com o tornozelo na origem. */
function volumeDaBota(x: number, y: number, z: number): number {
  const t = limitar((0.03 - z) / 0.165, 0, 1);
  const pe = Math.hypot(x, y + 0.028 + t * 0.012, z - 0.03 + t * 0.165) - (0.053 - 0.004 * t);
  const s = limitar(y, 0, 0.2);
  const cano = Math.hypot(x, y - s, z - 0.004) - (0.06 + s * 0.08) + pregas(y, 0.06, 0.035, 0.004, z * 20);
  return Math.max(unir(pe, cano, 0.07), -0.056 - y, y - 0.2);
}

function* bota(borracha: Lote, ossos: Record<Osso, THREE.Bone>, letra: 'E' | 'D'): Generator<undefined, void> {
  const molde = ossos[`pe${letra}`].matrixWorld;
  const inverso = molde.clone().invert();
  const q = new THREE.Vector3();
  const pesar: Pesar = (x, y, z) => {
    q.set(x, y, z).applyMatrix4(inverso);
    peso.fill(0);
    peso[indice(`canela${letra}`)] = degrauSuave(-0.01, 0.07, q.y);
    peso[indice(`pe${letra}`)] = 1 - peso[indice(`canela${letra}`)];
  };
  const barro: Pintar = (x, y, z) => {
    const n = 1 - 0.35 * degrauSuave(0.16, 0.03, y) * (0.4 + 0.6 * mancha(x, y, z));
    return [n, n * 0.95, n * 0.87];
  };
  borracha.somar(yield* esculpir(volumeDaBota, [-0.1, -0.08, -0.22], [0.1, 0.23, 0.12], 0.023), pesar, barro, molde);
  yield;
  borracha.somar(new THREE.TorusGeometry(0.075, 0.007, 4, 14).rotateX(Math.PI / 2).translate(0, 0.196, 0.004), pesar, cinza(0.7), molde);
  // Sola grossa com salto: dois contornos arredondados.
  const sola = (deZ: number, ateZ: number, larga: number, y: number, alta: number): void => {
    const contorno = new THREE.Shape();
    contorno.absarc(0, -ateZ - larga, larga, 0, Math.PI);
    contorno.absarc(0, -deZ + larga, larga, Math.PI, Math.PI * 2);
    const g = new THREE.ExtrudeGeometry(contorno, { depth: alta, bevelEnabled: false, curveSegments: 5 }).rotateX(-Math.PI / 2);
    borracha.somar(g.translate(0, y, 0), preso(`pe${letra}`), cinza(0.5), molde);
  };
  sola(0.086, -0.186, 0.055, -0.068, 0.018);
  sola(0.086, -0.03, 0.054, -0.08, 0.014);
  sola(-0.055, -0.184, 0.053, -0.08, 0.014);
}

interface Molde { traje: THREE.BufferGeometry; borracha: THREE.BufferGeometry; vidro: THREE.BufferGeometry }
let molde: Molde | null = null;
let obra: Generator<undefined, Molde> | null = null;

/**
 * O molde é igual para todas as cores: calculado uma vez e reaproveitado.
 * Cada `yield` deixa o jogo desenhar um quadro. As contas dividem rascunhos (`peso`, `parte`, `normal`):
 * só se para entre uma peça e outra.
 */
function* fazerMolde(): Generator<undefined, Molde> {
  const ossos = criarOssos();
  const [traje, borracha, vidro] = [criarLote(), criarLote(), criarLote()];
  const macacao = yield* esculpir(corpo, [-0.6, 0.15, -0.19], [0.6, 1.83, 0.19], 0.0302, false);
  yield;
  yield* comNormais(macacao);
  yield;
  yield* traje.somarEmFatias(macacao, doCorpo, corDoTecido);
  yield;
  yield* costuras(traje);
  numero(traje);
  yield;
  visor(vidro);
  yield;
  mascara(borracha);
  yield;
  yield* ar(borracha, vidro);
  yield;
  cinto(borracha, vidro);
  for (const letra of ['E', 'D'] as const) {
    yield;
    yield* luva(borracha, ossos, letra);
    yield;
    yield* bota(borracha, ossos, letra);
  }
  yield;
  const pronto = { traje: traje.construir(), borracha: borracha.construir(), vidro: vidro.construir() };
  // Vários bonecos usam o mesmo molde: jogar fora uma cena não pode levá-lo.
  for (const g of Object.values(pronto)) g.userData.compartilhada = true;
  return pronto;
}

/** Faz mais uma fatia do molde; quem chega depois continua de onde o anterior parou. */
function adiantarMolde(): void {
  const conta = obra ?? fazerMolde();
  obra = null; // Se a conta falhar, a próxima começa do zero.
  const passo = conta.next();
  if (passo.done) molde = passo.value;
  else obra = conta;
}

/** Para o preparo antecipado: paga o molde em fatias, antes de alguém vestir o traje. */
export function* moldarAosPoucos(): Generator<undefined, void> {
  while (!molde) {
    adiantarMolde();
    yield;
  }
}

let semCorpo = false;
/** Cenas em que o protagonista nunca aparece (o fundo do menu) ganham só os ossos, sem pagar o molde. */
export function semVestir<T>(montar: () => T): T {
  semCorpo = true;
  try {
    return montar();
  } finally {
    semCorpo = false;
  }
}

/** Normais tiradas do volume, não dos triângulos: as pregas finas aparecem na luz. */
function* comNormais(g: THREE.BufferGeometry): Generator<undefined, void> {
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    if (i % VERTICES_POR_FATIA === VERTICES_POR_FATIA - 1) yield;
    const m = medirNormal(p.getX(i), p.getY(i), p.getZ(i));
    n.setXYZ(i, m.x, m.y, m.z);
  }
}

// ---------------------------------------------------------------- cores

const BORRACHAS = ['#1d1e20', '#cfc9b8'] as const;
const luminancia = (cor: string): number => {
  const c = new THREE.Color(cor);
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
};
export const contraste = (a: string, b: string): number => {
  const [la, lb] = [luminancia(a), luminancia(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};
/** Luvas, botas, máscara e cilindro: borracha preta ou marfim, a que mais destaca. */
export const corDaBorracha = (traje: CorDoTraje): string => {
  const cor = hexDoTraje(traje);
  return contraste(cor, BORRACHAS[0]) >= contraste(cor, BORRACHAS[1]) ? BORRACHAS[0] : BORRACHAS[1];
};

/** Um traje vestido e pronto para posar; `trocarCor` só mexe em dois materiais. */
export function criarTraje(cor: CorDoTraje) {
  while (!molde && !semCorpo) adiantarMolde();
  const ossos = criarOssos();
  const esqueleto = new THREE.Skeleton(OSSOS.map((nome) => ossos[nome]));
  const tecido = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const borracha = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.48 });
  const vidro = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.15, envMapIntensity: 2.4 });
  // descartarCena não conhece esqueletos: a textura dos ossos vai junto com o material.
  tecido.addEventListener('dispose', () => esqueleto.dispose());

  const grupo = new THREE.Group();
  grupo.add(ossos.raiz);
  grupo.updateMatrixWorld(true);
  const pecas = molde && !semCorpo ? ([[molde.traje, tecido], [molde.borracha, borracha], [molde.vidro, vidro]] as const) : [];
  for (const [geometriaDaPeca, material] of pecas) {
    const peca = new THREE.SkinnedMesh(geometriaDaPeca, material);
    peca.castShadow = true;
    peca.receiveShadow = true;
    peca.bind(esqueleto, new THREE.Matrix4());
    // Esfera fixa que cobre qualquer pose: poupa medir os vértices a cada movimento.
    peca.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.25);
    grupo.add(peca);
  }

  const trocarCor = (nova: CorDoTraje): void => {
    tecido.color.set(hexDoTraje(nova));
    borracha.color.set(corDaBorracha(nova));
  };
  trocarCor(cor);
  return { grupo, ossos, trocarCor };
}
