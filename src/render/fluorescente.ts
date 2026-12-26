import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { desgastar, type Comodo, type LuzDoAndar } from './desgaste';
import { bloco, fosco, malha, placa, type Reflexo } from './malhas';
import { camadas, normaisDe, ruido } from './ruido';
import { acabado } from './superficies';
import { textura } from './texturas';

/** Peças comuns às salas amarelas: Sala Zero, corredor e Sala dos Fundos. */
export const PE_DIREITO = 3;

/** Difusor prismático: miolo claro, tubos marcados e borda mais escura. */
const difusor = () =>
  textura(128, 256, (g, w, h) => {
    g.fillStyle = '#cfc7a2';
    g.fillRect(0, 0, w, h);
    for (const x of [0.28, 0.72]) {
      const tubo = g.createLinearGradient((x - 0.24) * w, 0, (x + 0.24) * w, 0);
      tubo.addColorStop(0, 'rgba(255,252,232,0)');
      tubo.addColorStop(0.5, 'rgba(255,253,240,1)');
      tubo.addColorStop(1, 'rgba(255,252,232,0)');
      g.fillStyle = tubo;
      g.fillRect(0, 6, w, h - 12);
    }
    g.fillStyle = 'rgba(120,105,60,0.13)';
    for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 1.5);
    for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 1.5, h);
  });

/**
 * Luminária embutida no forro. A luz desce em cone aberto: o teto só recebe o
 * rebatido do carpete, como numa sala de verdade, e não estoura. Com força 0 fica só o painel aceso, e
 * uma vizinha pode iluminar pelas duas (`xDaLuz`).
 */
export function luminaria(x: number, z: number, forca: number, sombra = false, xDaLuz = x) {
  const grupo = new THREE.Group();
  const aro = fosco('#d9d2b4', { roughness: 0.4 });
  const vidro = new THREE.MeshBasicMaterial({ map: difusor() });
  const [l, c] = [0.6, 1.2];
  const y = PE_DIREITO;
  const chapa = new THREE.Mesh(new THREE.PlaneGeometry(l, c).rotateX(Math.PI / 2), vidro);
  chapa.position.set(x, y - 0.012, z);
  grupo.add(chapa);
  for (const s of [-1, 1]) {
    grupo.add(bloco(0.035, 0.03, c + 0.035, aro, x + (s * l) / 2, y - 0.012, z), bloco(l + 0.035, 0.03, 0.035, aro, x, y - 0.012, z + (s * c) / 2));
  }
  const luz = new THREE.SpotLight('#ffedb8', forca, 13, 1.42, 1, 1.25);
  luz.position.set(xDaLuz, y - 0.05, z);
  luz.target.position.set(xDaLuz, 0, z);
  luz.castShadow = sombra;
  luz.shadow.bias = -0.002;
  luz.shadow.normalBias = 0.04;
  luz.shadow.radius = 5;
  // Só o painel: cada luz da cena custa em todos os pixels, mesmo os de longe.
  if (forca > 0) grupo.add(luz, luz.target);
  /** 1 = acesa por inteiro. */
  const brilho = (v: number): void => {
    luz.intensity = forca * v;
    vidro.color.setScalar(0.2 + 1.15 * v);
  };
  brilho(1);
  return { grupo, brilho };
}

/** Materiais de um cômodo, já com cantos escurecidos, umidade e escorridos. */
export function materiaisDaSala(comodo: Comodo) {
  return {
    papel: desgastar(acabado('papel'), { comodo, sujeira: 0.75 }),
    carpete: desgastar(acabado('carpete'), { comodo, umido: 0.85 }),
    forro: desgastar(acabado('forro'), { comodo, sujeira: 0 }),
    rodape: desgastar(acabado('madeira', { color: '#8d7440' }), { comodo }),
  };
}

export const METROS = { papel: 1.2, carpete: 1.1, forro: 1.2, rodape: 0.7 } as const;

/** Tomada de parede com espelho amarelado, virada para +x ou -x. */
export function tomada(x: number, z: number, lado: 1 | -1): THREE.Group {
  const g = new THREE.Group();
  g.add(bloco(0.012, 0.115, 0.072, fosco('#d8cba0', { roughness: 0.35 }), 0, 0, 0));
  for (const y of [-0.026, 0.026]) for (const dz of [-0.009, 0.009]) g.add(bloco(0.004, 0.012, 0.003, fosco('#2a2415'), lado * 0.006, y, dz));
  g.position.set(x, 0.34, z);
  return g;
}

/** Grelha de ar no forro. */
export function grelha(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const lata = fosco('#cfc6a4', { roughness: 0.45, metalness: 0.2 });
  g.add(bloco(0.56, 0.01, 0.56, fosco('#1c180d'), 0, -0.004, 0));
  for (let i = -6; i <= 6; i++) {
    const aleta = bloco(0.56, 0.004, 0.04, lata, 0, -0.018, i * 0.042);
    aleta.rotation.x = 0.6;
    g.add(aleta);
  }
  for (const s of [-1, 1]) g.add(bloco(0.03, 0.022, 0.6, lata, s * 0.285, -0.014, 0), bloco(0.6, 0.022, 0.03, lata, 0, -0.014, s * 0.285));
  g.position.set(x, PE_DIREITO, z);
  return g;
}

/** Porta de madeira com almofadas em relevo e maçaneta; a dobradiça fica em x = 0. */
export function portaDeMadeira(cor: string, largura = 1.2, altura = 2.2): THREE.Group {
  const g = new THREE.Group();
  const lisa = acabado('madeira', { color: cor });
  const funda = acabado('madeira', { color: new THREE.Color(cor).multiplyScalar(0.72) });
  const latao = fosco('#c9a354', { metalness: 0.9, roughness: 0.32 });
  const m = 0.9;
  g.add(placa(largura, altura, 0.05, funda, largura / 2, altura / 2, 0, m));
  const [vert, trav] = [0.15, 0.16];
  for (const x of [vert / 2, largura - vert / 2]) g.add(placa(vert, altura, 0.085, lisa, x, altura / 2, 0, m));
  for (const y of [trav / 2 + 0.02, altura * 0.42, altura - trav / 2]) g.add(placa(largura - vert * 2, trav, 0.084, lisa, largura / 2, y, 0, m));
  g.add(placa(0.12, altura, 0.083, lisa, largura / 2, altura / 2, 0, m));
  for (const s of [-1, 1]) {
    const roseta = malha(new THREE.CylinderGeometry(0.034, 0.036, 0.012, 24).rotateX(Math.PI / 2), latao, largura - 0.08, altura * 0.46, s * 0.048);
    const haste = malha(new THREE.CylinderGeometry(0.011, 0.011, 0.05, 12).rotateX(Math.PI / 2), latao, largura - 0.08, altura * 0.46, s * 0.07);
    const bola = malha(new THREE.SphereGeometry(0.03, 24, 16).scale(1, 1, 0.8), latao, largura - 0.08, altura * 0.46, s * 0.102);
    g.add(roseta, haste, bola);
  }
  return g;
}

/** Reflexo de uma sala amarela acesa por cima. */
export function reflexoAmarelo(): Reflexo {
  const cena = new THREE.Scene();
  const lado = (cor: string, forca: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(forca), side: THREE.BackSide });
  const parede = lado('#b39a4c', 0.5);
  cena.add(new THREE.Mesh(new THREE.BoxGeometry(6, 3, 8), [parede, parede, lado('#c9bb8a', 0.42), lado('#6f5f30', 0.3), parede, parede]));
  const painel = new THREE.Mesh(new THREE.PlaneGeometry(1, 2).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.4, 4.6) }));
  painel.position.y = 1.45;
  cena.add(painel);
  return { cena, forca: 0.62 };
}

const suave = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

let chevron: { map: THREE.DataTexture; normalMap: THREE.DataTexture; roughnessMap: THREE.DataTexture } | null = null;

/**
 * Papel de chevron miúdo, amarelo-mostarda e de contraste baixo (não cintila de longe).
 * Uma repetição cobre 1,2 m: duas tiras de 60 cm com a junta levantada.
 */
export function papelDeChevron(extra: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  if (!chevron) {
    const t = 512;
    const mancha = camadas(t, 3, 3, 5, 211);
    const gasto = camadas(t, 7, 5, 4, 212);
    const fibra = ruido(t, 256, 256, 213);
    const cores = new Uint8Array(t * t * 4);
    const aspereza = new Uint8Array(t * t * 4);
    const altura = new Float32Array(t * t);
    for (let i = 0; i < t * t; i++) {
      const [u, v] = [(i % t) / t, Math.floor(i / t) / t];
      const zigue = Math.abs(((u * 12) % 1) - 0.5);
      const faixa = (v * 16 + zigue * 1.5) % 1;
      const risco = suave(0.1, 0.17, faixa) - suave(0.36, 0.43, faixa) + (suave(0.56, 0.6, faixa) - suave(0.66, 0.7, faixa)) * 0.6;
      const tinta = risco * (1 - 0.75 * suave(0.5, 0.7, gasto[i]!));
      const tira = (u * 2) % 1;
      const junta = suave(0.006, 0.001, Math.min(tira, 1 - tira));
      const beira = suave(0.05, 0, Math.min(tira, 1 - tira));
      const tom = 0.95 + (mancha[i]! - 0.5) * 0.17 + (fibra[i]! - 0.5) * 0.03 - tinta * 0.115 - junta * 0.3 - beira * 0.035;
      cores.set([Math.min(255, 215 * tom), Math.min(255, 192 * tom), Math.min(255, (110 - tinta * 8) * tom), 255], i * 4);
      aspereza.set([255, (0.76 + mancha[i]! * 0.16 - tinta * 0.1) * 255, 0, 255], i * 4);
      altura[i] = fibra[i]! * 0.12 + tinta * 0.12 + beira * 0.35 - junta * 0.9;
    }
    const mapa = (dados: Uint8Array, emCores: boolean): THREE.DataTexture => {
      const m = new THREE.DataTexture(dados, t, t);
      m.wrapS = m.wrapT = THREE.RepeatWrapping;
      m.magFilter = THREE.LinearFilter;
      m.minFilter = THREE.LinearMipmapLinearFilter;
      m.generateMipmaps = true;
      m.anisotropy = 8;
      if (emCores) m.colorSpace = THREE.SRGBColorSpace;
      m.needsUpdate = true;
      return m;
    };
    chevron = { map: mapa(cores, true), normalMap: mapa(normaisDe(altura, t, 1.5), false), roughnessMap: mapa(aspereza, false) };
  }
  // Cópias: descartar a cena de um andar não pode estragar a textura guardada.
  const { map, normalMap, roughnessMap } = chevron;
  return new THREE.MeshStandardMaterial({ roughness: 1, map: map.clone(), normalMap: normalMap.clone(), roughnessMap: roughnessMap.clone(), ...extra });
}

const unir = (pecas: THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const g = mergeGeometries(pecas, false);
  if (!g) throw new Error('Não consegui juntar as peças da luminária.');
  pecas.forEach((p) => p.dispose());
  return g;
};

/** Aro e difusor de uma luminária de 0,6 x 1,2 m, com a face no y = 0, para repetir por instância. */
export function pecasDaLuminaria() {
  const [l, c] = [0.6, 1.2];
  const aro = unir([-1, 1].flatMap((s) => [
    new THREE.BoxGeometry(0.035, 0.03, c + 0.035).translate((s * l) / 2, 0, 0),
    new THREE.BoxGeometry(l + 0.035, 0.03, 0.035).translate(0, 0, (s * c) / 2),
  ]));
  return { aro, vidro: new THREE.PlaneGeometry(l, c).rotateX(Math.PI / 2), brilho: new THREE.MeshBasicMaterial({ map: difusor() }) };
}

/** Grelha de ar do forro numa geometria só, com a face no y = 0. */
export function geometriaDaGrelha(): THREE.BufferGeometry {
  const pecas: THREE.BufferGeometry[] = [];
  for (let i = -6; i <= 6; i++) pecas.push(new THREE.BoxGeometry(0.56, 0.004, 0.04).rotateX(0.6).translate(0, -0.012, i * 0.042));
  for (const s of [-1, 1]) {
    pecas.push(new THREE.BoxGeometry(0.03, 0.022, 0.6).translate(s * 0.285, -0.008, 0), new THREE.BoxGeometry(0.6, 0.022, 0.03).translate(0, -0.008, s * 0.285));
  }
  return unir(pecas);
}

/** Área quadrada coberta pelo mapa de luz. Tudo em metros. */
export interface PlantaDaLuz {
  min: number;
  lado: number;
  /** Pontos do mapa por metro. */
  porMetro: number;
  aberto(x: number, z: number): boolean;
  claraboia: readonly [number, number, number, number];
  /** Sombra de contato debaixo do que é fechado: a beira das paredes e dos pilares escurece junto. */
  usoFechado?: number;
}

export interface FonteDeLuz {
  readonly x: number;
  readonly z: number;
}

const ALCANCE = 11;

/**
 * Assa uma vez o que cada lâmpada ilumina (luz direta com sombra das paredes, mais a que
 * dá a volta nas quinas). Depois, acender ou apagar é só somar de novo.
 */
export function* criarMapaDeLuz(planta: PlantaDaLuz, fontes: readonly FonteDeLuz[], usoDoChao: (x: number, z: number) => number) {
  const { min, lado, porMetro } = planta;
  const n = Math.round(lado * porMetro);
  const meio = (i: number): number => min + (i + 0.5) / porMetro;
  const aberto = new Uint8Array(n * n);
  const dados = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const livreAqui = planta.aberto(meio(i), meio(j));
      aberto[j * n + i] = livreAqui ? 1 : 0;
      const uso = livreAqui ? usoDoChao(meio(i), meio(j)) : (planta.usoFechado ?? 0.5);
      dados[(j * n + i) * 4 + 3] = Math.round(Math.min(1, Math.max(0, uso)) * 255);
    }
  }
  const celula = (x: number): number => Math.min(n - 1, Math.max(0, Math.floor((x - min) * porMetro)));
  const livre = (x: number, z: number): boolean => aberto[celula(z) * n + celula(x)] === 1;

  /** Quanto da lâmpada se vê dali: quatro raios para a sombra ter borda macia. */
  function visivel(f: FonteDeLuz, x: number, z: number): number {
    let soma = 0;
    for (const [ox, oz] of [[-0.25, -0.4], [0.25, -0.4], [-0.25, 0.4], [0.25, 0.4]] as const) {
      const [dx, dz] = [f.x + ox - x, f.z + oz - z];
      const passos = Math.ceil(Math.hypot(dx, dz) * porMetro);
      let passa = 0.25;
      for (let k = 1; k < passos; k++) {
        if (livre(x + (dx * k) / passos, z + (dz * k) / passos)) continue;
        passa = 0;
        break;
      }
      soma += passa;
    }
    return soma;
  }

  /** Distância andando pelos vãos: é o caminho da luz rebatida. */
  const volta = new Float32Array(n * n);
  function assar(f: FonteDeLuz) {
    volta.fill(Infinity);
    const inicio = celula(f.z) * n + celula(f.x);
    volta[inicio] = 0;
    const fila = [inicio];
    for (let k = 0; k < fila.length; k++) {
      const a = fila[k]!;
      const [i, j] = [a % n, Math.floor(a / n)];
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const [x, y] = [i + di, j + dj];
          if (x < 0 || y < 0 || x >= n || y >= n || !aberto[y * n + x]) continue;
          const d = volta[a]! + (di && dj ? Math.SQRT2 : 1) / porMetro;
          if (d >= volta[y * n + x]! - 1e-4 || d > ALCANCE) continue;
          volta[y * n + x] = d;
          fila.push(y * n + x);
        }
      }
    }
    const onde: number[] = [];
    const valores: number[] = [];
    for (const a of new Set(fila)) {
      const [x, z] = [meio(a % n), meio(Math.floor(a / n))];
      const d = Math.hypot(f.x - x, f.z - z);
      const some = 1 - suave(ALCANCE * 0.6, ALCANCE, volta[a]!);
      const direta = (0.98 / (1 + (d / 2.1) ** 2)) * visivel(f, x, z);
      const forca = (direta + 0.17 * Math.exp(-volta[a]! / 4)) * some;
      if (forca < 0.002) continue;
      const peso = forca / Math.hypot(d, 1.1);
      onde.push(a);
      valores.push(forca, (f.x - x) * peso, (f.z - z) * peso);
    }
    return { onde: Uint32Array.from(onde), valores: Float32Array.from(valores) };
  }
  const assadas: ReturnType<typeof assar>[] = [];
  for (const f of fontes) {
    assadas.push(assar(f));
    yield;
  }

  // Uma casca de meia-luz dentro da parede: a borda escurece como canto, sem ficar preta.
  const casca: [number, number[]][] = [];
  for (let a = 0; a < n * n; a++) {
    if (aberto[a]) continue;
    const i = a % n;
    const vizinhos = [i > 0 ? a - 1 : -1, i < n - 1 ? a + 1 : -1, a - n, a + n].filter((b) => aberto[b] === 1);
    if (vizinhos.length) casca.push([a, vizinhos]);
  }

  const textura = new THREE.DataTexture(dados, n, n);
  textura.magFilter = textura.minFilter = THREE.LinearFilter;
  const soma = new Float32Array(n * n * 3);
  const ultimos = new Float32Array(fontes.length).fill(-1);
  const luz: LuzDoAndar = {
    mapaDaLuz: { value: textura },
    areaDaLuz: { value: new THREE.Vector4(min, min, 1 / lado, 1 / lado) },
    claraboia: { value: new THREE.Vector4(...planta.claraboia) },
    luzDeCima: { value: 1 },
    luzDeBaixo: { value: 1 },
  };

  return {
    luz,
    tamanho: n,
    /** Refaz o mapa se alguma lâmpada mudou. Devolve se mudou. */
    compor(brilhos: ArrayLike<number>): boolean {
      let mudou = false;
      for (let k = 0; k < ultimos.length; k++) {
        if (Math.abs(ultimos[k]! - brilhos[k]!) < 0.01) continue;
        ultimos[k] = brilhos[k]!;
        mudou = true;
      }
      if (!mudou) return false;
      soma.fill(0);
      for (let k = 0; k < assadas.length; k++) {
        const b = ultimos[k]!;
        if (b <= 0) continue;
        const { onde, valores } = assadas[k]!;
        for (let q = 0; q < onde.length; q++) {
          const a = onde[q]! * 3;
          soma[a]! += valores[q * 3]! * b;
          soma[a + 1]! += valores[q * 3 + 1]! * b;
          soma[a + 2]! += valores[q * 3 + 2]! * b;
        }
      }
      for (const [a, vizinhos] of casca) {
        for (let c = 0; c < 3; c++) {
          let total = 0;
          for (const b of vizinhos) total += soma[b * 3 + c]!;
          soma[a * 3 + c] = (total / vizinhos.length) * 0.5;
        }
      }
      for (let a = 0; a < n * n; a++) {
        const f = soma[a * 3]!;
        dados[a * 4] = Math.min(255, Math.sqrt(f / 2.5) * 255);
        dados[a * 4 + 1] = f > 0 ? 127.5 + (soma[a * 3 + 1]! / f) * 127 : 127;
        dados[a * 4 + 2] = f > 0 ? 127.5 + (soma[a * 3 + 2]! / f) * 127 : 127;
      }
      textura.needsUpdate = true;
      return true;
    },
    /** Força da luz num ponto do chão (cerca de 0 a 1,5). */
    luzEm: (x: number, z: number): number => soma[(celula(z) * n + celula(x)) * 3]!,
  };
}
