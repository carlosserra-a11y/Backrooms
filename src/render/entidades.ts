import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarRng } from '../core/rng';
import { capsula, cone, enrugar, esfera, grupoEm, luminoso, osso, torneado } from './anatomia';
import { bloco, fosco, malha, sombraDeContato } from './malhas';

/**
 * As entidades dos onze andares: desenhos originais, de silhueta forte.
 * Sem sangue: o medo vem da proporção errada e do movimento.
 */
export interface Modelo {
  grupo: THREE.Group;
  /** `agitacao` de 0 (quieta) a 1 (caçando). */
  animar(tempo: number, agitacao: number): void;
  /** Gesto de bater na porta, por cima da animação. */
  bater?(tempo: number): void;
  /** O quanto ela existe agora: 0 some, 1 nítida. */
  presenca?(valor: number): void;
}

/** Espasmo seco de vez em quando, como um quadro pulado. */
const espasmo = (tempo: number, semente: number): number => {
  const fase = (tempo + semente * 1.7) % (3.1 + semente * 0.4);
  return fase < 0.14 ? Math.sin(fase * 160) : 0;
};

/** Mão de dedos compridos com garras, pendurada em `y = 0`. */
function garra(pele: THREE.Material, unha: THREE.Material, tamanho: number): THREE.Group {
  const mao = grupoEm(0, 0, 0, esfera(0.06 * tamanho, pele, 0, -0.04 * tamanho, 0));
  [-0.06, -0.02, 0.02, 0.06].forEach((x, i) => {
    const comprimento = (0.2 + (i % 2) * 0.07) * tamanho;
    const dedo = grupoEm(x * tamanho, -0.07 * tamanho, 0, osso(comprimento, 0.014 * tamanho, 0.009 * tamanho, pele));
    const ponta = cone(0.012 * tamanho, 0.13 * tamanho, unha, 0, -comprimento - 0.06 * tamanho, 0, 5);
    ponta.rotation.x = Math.PI;
    dedo.add(ponta);
    dedo.rotation.set(0.25, 0, x * 2.4);
    mao.add(dedo);
  });
  return mao;
}

/** Braço com cotovelo; devolve o ombro e o antebraço para animar. */
function braco(lado: number, x: number, y: number, parte: number, material: THREE.Material, mao: THREE.Object3D) {
  mao.position.y = -parte;
  const antebraco = grupoEm(0, -parte, 0, osso(parte, 0.038, 0.026, material), mao);
  const ombro = grupoEm(lado * x, y, 0, osso(parte, 0.06, 0.038, material), antebraco);
  ombro.rotation.z = lado * 0.14;
  return { ombro, antebraco };
}

/** Farrapos pendurados em roda, que balançam. */
function farrapos(quantos: number, raio: number, y: number, comprimento: number, material: THREE.Material, semente: number) {
  const rng = criarRng(semente);
  const tiras = Array.from({ length: quantos }, (_, i) => {
    const angulo = (i / quantos) * Math.PI * 2 + rng() * 0.3;
    const alto = comprimento * (0.5 + rng() * 0.8);
    const tira = cone(0.05 + rng() * 0.06, alto, material, 0, -alto / 2, 0, 4);
    tira.rotation.x = Math.PI;
    tira.scale.z = 0.25;
    const eixo = grupoEm(Math.sin(angulo) * raio, y, Math.cos(angulo) * raio, tira);
    eixo.rotation.y = angulo;
    return eixo;
  });
  return {
    tiras,
    balancar: (tempo: number, forca: number) => tiras.forEach((t, i) => (t.rotation.x = Math.sin(tempo * 2.3 + i * 1.7) * (0.06 + forca * 0.22))),
  };
}

/** Fileira de dentes tortos, apontando para cima ou para baixo. */
function dentes(largura: number, quantos: number, paraBaixo: boolean, material: THREE.Material, semente: number): THREE.Group {
  const rng = criarRng(semente);
  const grupo = new THREE.Group();
  for (let i = 0; i < quantos; i++) {
    const alto = 0.035 + rng() * 0.055;
    const dente = cone(largura / quantos / 2.2, alto, material, -largura / 2 + (largura / quantos) * (i + 0.5), (paraBaixo ? -alto : alto) / 2, 0, 5);
    dente.rotation.set(0, 0, (paraBaixo ? Math.PI : 0) + (rng() - 0.5) * 0.5);
    grupo.add(dente);
  }
  return grupo;
}

/** 1. O Vizinho: uma casa torta no lugar da cabeça, janela que é olho, boca de tábuas. */
function vizinho(): Modelo {
  const roupa = fosco('#1d1420', { roughness: 0.95 });
  const pele = fosco('#8f8296', { roughness: 0.6 });
  const osso_ = fosco('#d8cdbd', { roughness: 0.5 });
  const unha = fosco('#17101a', { roughness: 0.3 });
  const quadril = grupoEm(0, 1.3, 0);
  const tronco = torneado([[0.02, -0.1], [0.2, 0], [0.11, 0.3], [0.25, 0.68], [0.2, 0.82], [0.05, 0.9]], roupa);
  tronco.scale.z = 0.66;
  enrugar(tronco, 0.028, 5);
  const costelas = [0.42, 0.53, 0.64].map((y, i) => {
    const arco = malha(new THREE.TorusGeometry(0.15 + i * 0.028, 0.013, 6, 24, Math.PI * 1.25), osso_, 0, y, -0.02);
    arco.rotation.set(Math.PI / 2, 0, Math.PI * 0.875 + Math.PI);
    arco.scale.y = 0.7;
    return arco;
  });
  const saia = farrapos(14, 0.19, 0.08, 0.75, roupa, 11);
  const bracos = [-1, 1].map((lado) => braco(lado, 0.27, 0.76, 0.82, pele, garra(pele, unha, 1.35)));
  const pernas = [-1, 1].map((lado) => {
    const pe = grupoEm(0, -0.66, 0, bloco(0.11, 0.07, 0.34, unha, 0, -0.02, -0.11));
    const canela = grupoEm(0, -0.64, 0, osso(0.66, 0.045, 0.028, pele), pe);
    const coxa = grupoEm(lado * 0.12, 0, 0, osso(0.64, 0.075, 0.045, roupa), canela);
    return { coxa, canela, pe };
  });

  const parede = fosco('#8d8177', { roughness: 1 });
  const breu = fosco('#090406', { roughness: 1 });
  const olho = esfera(0.085, luminoso('#ffd98a', 2.4), 0, 0.07, -0.19);
  const fenda = bloco(0.022, 0.13, 0.02, breu, 0, 0.07, -0.275);
  const teto = cone(0.45, 0.36, fosco('#3a0f16', { flatShading: true }), 0.02, 0.45, 0, 4);
  teto.rotation.set(0, Math.PI / 4, -0.09);
  const mandibula = grupoEm(0, -0.17, -0.2, bloco(0.4, 0.06, 0.14, parede, 0, -0.05, -0.02), dentes(0.34, 7, false, osso_, 5));
  const cabeca = grupoEm(
    0,
    1.14,
    -0.05,
    bloco(0.5, 0.42, 0.42, parede, 0, 0.05, 0),
    teto,
    bloco(0.09, 0.24, 0.09, breu, 0.18, 0.5, 0.05),
    olho,
    fenda,
    bloco(0.26, 0.03, 0.06, breu, 0, 0.19, -0.22),
    bloco(0.26, 0.03, 0.06, breu, 0, -0.05, -0.22),
    bloco(0.03, 0.27, 0.06, breu, -0.13, 0.07, -0.22),
    bloco(0.03, 0.27, 0.06, breu, 0.13, 0.07, -0.22),
    bloco(0.4, 0.14, 0.06, breu, 0, -0.17, -0.19),
    grupoEm(0, -0.1, -0.22, dentes(0.34, 8, true, osso_, 8)),
    mandibula,
    ...[-1, 1].map((l) => bloco(0.012, 0.3, 0.012, breu, l * 0.19, 0.08, -0.215)),
  );
  cabeca.children.at(-1)!.rotation.z = 0.5;
  const pescoco = grupoEm(0, 0.86, 0, capsula(0.045, 0.2, pele, 0, 0.1, -0.02));
  pescoco.rotation.x = -0.18;
  quadril.add(tronco, ...costelas, ...saia.tiras, ...bracos.map((b) => b.ombro), pescoco, cabeca, ...pernas.map((p) => p.coxa));
  const luz = new THREE.PointLight('#ffb35a', 3, 6, 2);
  luz.position.set(0, 2.45, -0.7);
  const grupo = grupoEm(0, 0, 0, quadril, luz);

  return {
    grupo,
    animar(tempo, agitacao) {
      const passo = Math.sin(tempo * (2.6 + agitacao * 6));
      quadril.position.y = 1.3 - Math.abs(passo) * 0.04 * agitacao;
      quadril.rotation.x = -0.08 - agitacao * 0.2;
      pernas.forEach(({ coxa, canela, pe }, i) => {
        const s = passo * (i ? -1 : 1);
        coxa.rotation.x = s * (0.08 + agitacao * 0.55) + 0.08;
        canela.rotation.x = -0.16 - Math.max(0, -s) * agitacao * 0.9;
        pe.rotation.x = 0.08 - s * agitacao * 0.3;
      });
      bracos.forEach(({ ombro, antebraco }, i) => {
        ombro.rotation.x = 0.05 + agitacao * 1.35 + Math.sin(tempo * 1.2 + i * 3) * 0.08 + espasmo(tempo, i + 2) * 0.3;
        antebraco.rotation.x = 0.2 + agitacao * 0.35 + espasmo(tempo, i) * 0.4;
      });
      cabeca.rotation.z = Math.sin(tempo * 0.6) * 0.22 + espasmo(tempo, 1) * 0.45;
      mandibula.rotation.x = 0.08 + agitacao * 0.55 + Math.abs(Math.sin(tempo * 17)) * agitacao * 0.15;
      olho.scale.setScalar(1 + agitacao * 0.25);
      fenda.position.x = Math.sin(tempo * 1.9) * 0.02 * (1 - agitacao);
      saia.balancar(tempo, agitacao);
    },
    bater(tempo) {
      const fase = tempo % 2.8;
      bracos[1]!.ombro.rotation.x = 1.45 + (fase < 1.1 ? Math.abs(Math.sin(fase * 8.5)) * 0.35 : 0);
      bracos[1]!.antebraco.rotation.x = 0.35;
    },
  };
}

/** Número de 0 a 1 que parece sorteado, sempre igual para o mesmo `n`. */
const acaso = (n: number): number => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Quadros por segundo do Zumbido: ele salta de pose em pose, sempre abaixo de 3 por segundo. */
const QUADROS_DO_ZUMBIDO = 2.5;
const ACASO_NA_PLACA = 'float zAcaso(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }';

/** Material de sinal ruim: fatias que escorregam de lado e grãos que faltam conforme a presença. */
function sinalRuim(sinal: { presenca: { value: number }; quadro: { value: number } }): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const comum = `#include <common>\nuniform float zPresenca;\nuniform float zQuadro;\n${ACASO_NA_PLACA}`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.zPresenca = sinal.presenca;
    shader.uniforms.zQuadro = sinal.quadro;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', comum).replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float zFatia = zAcaso(vec2(floor(position.y * 22.0), zQuadro));
      transformed.x += (zFatia - 0.5) * (zFatia > 0.86 ? 0.3 : 0.03) * (1.4 - zPresenca);`,
    );
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', comum).replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      vec2 zGrao = floor(gl_FragCoord.xy / 2.0);
      if (mix(zAcaso(zGrao + zQuadro), zAcaso(vec2(zGrao.y, zQuadro)), 0.35) > zPresenca) discard;`,
    );
  };
  material.customProgramCacheKey = () => 'sinal-ruim';
  return material;
}

type Ponto3 = readonly [number, number, number];

function pintada(g: THREE.BufferGeometry, cor: string, forca = 1): THREE.BufferGeometry {
  const c = new THREE.Color(cor).multiplyScalar(forca);
  const total = g.getAttribute('position').count;
  const dados = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) dados.set([c.r, c.g, c.b], i * 3);
  return g.setAttribute('color', new THREE.BufferAttribute(dados, 3));
}

const filamento = (pontos: readonly Ponto3[], raio: number, claro = false): THREE.BufferGeometry =>
  pintada(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p))), 12, raio, 4), claro ? '#c8b06a' : '#0d0b09');

function juntar(pecas: THREE.BufferGeometry[], material: THREE.Material): THREE.Mesh {
  const unida = mergeGeometries(pecas, false);
  pecas.forEach((g) => g.dispose());
  if (!unida) throw new Error('Não consegui montar O Zumbido.');
  return new THREE.Mesh(unida, material);
}

/** Metade de um tubo fluorescente: apagado e lascado do lado de dentro (`lado` aponta para fora). */
function vidroLascado(lado: number, comprimento: number): THREE.BufferGeometry {
  const tubo = new THREE.CylinderGeometry(0.05, 0.05, comprimento, 12, 4, true);
  const p = tubo.getAttribute('position');
  const cores = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const angulo = Math.round((Math.atan2(p.getZ(i), p.getX(i)) / Math.PI) * 6 + 12) % 12;
    if (p.getY(i) * lado < 0.001 - comprimento / 2) p.setY(i, p.getY(i) + lado * acaso(angulo + lado * 20) * 0.1);
    const forca = 0.35 + 1.05 * (0.5 + (p.getY(i) * lado) / comprimento);
    cores.set([forca, forca * 1.03, forca * 0.78], i * 3);
  }
  tubo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  return tubo.rotateZ(-Math.PI / 2).translate(lado * (comprimento / 2 + 0.02), 0, 0);
}

/**
 * 2. O Zumbido: um corpo de riscos de estática e filamentos soltos, com uma
 * fluorescente quebrada ao meio no lugar da cabeça. Poucas malhas, nenhuma luz.
 */
function zumbidoEletrico(): Modelo {
  const sinal = { presenca: { value: 1 }, quadro: { value: 0 } };
  const corpo = sinalRuim(sinal);
  const vidro = sinalRuim(sinal);
  const rng = criarRng(22);
  const torto = (forca: number): number => (rng() - 0.5) * forca;
  /** Risco horizontal de estática: a maioria é breu, alguns são chiado claro. */
  const risco = (x: number, y: number, z: number, largura: number): THREE.BufferGeometry => {
    const claro = rng() < 0.2;
    const g = new THREE.PlaneGeometry(largura, claro ? 0.006 : 0.012 + rng() * 0.026);
    g.rotateY(torto(2.4)).translate(x, y, z);
    return pintada(g, claro ? '#b9c4a4' : '#0a0908', claro ? 0.4 + rng() * 0.6 : 1);
  };
  /** Meia largura do tronco em cada altura: ombros largos, cintura que quase some. */
  const meiaLargura = (y: number): number => (y > 1.95 ? 0.27 - (y - 1.95) * 1.2 : 0.09 + (y - 0.95) ** 1.6 * 0.18);

  const tronco: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 230; i++) {
    const y = 0.95 + rng() * 1.16;
    const meia = meiaLargura(y);
    tronco.push(risco(torto(meia), y, torto(0.16), meia * (1.1 + rng() * 0.9) * (rng() < 0.05 ? 2 : 1)));
  }
  for (let i = 0; i < 130; i++) {
    const y = 0.04 + rng() * 0.95;
    const lado = i % 2 ? 1 : -1;
    tronco.push(risco(lado * (0.09 + (0.95 - y) * 0.07) + torto(0.03), y, torto(0.08), 0.05 + y * 0.09 + rng() * 0.05));
  }
  for (let i = 0; i < 18; i++) {
    const lado = i % 2 ? 1 : -1;
    const x = torto(0.42);
    const pontos: Ponto3[] = [
      [torto(0.07), 2.2, torto(0.05)],
      [x, 1.9, torto(0.18)],
      [x * 0.4, 1.25, torto(0.16)],
      [lado * 0.12 + torto(0.06), 0.7, torto(0.12)],
      [lado * 0.17 + torto(0.12), 0.03 + rng() * 0.3, torto(0.16)],
    ];
    tronco.push(filamento(pontos, 0.006 + rng() * 0.009, i % 9 === 4));
  }
  const peito = juntar(tronco, corpo);

  const parte = (comprimento: number, grossura: number, mao: boolean): THREE.Mesh => {
    const pecas: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 46; i++) pecas.push(risco(torto(0.02), -rng() * comprimento, torto(0.04), grossura * (0.6 + rng() * 0.8)));
    for (let i = 0; i < 4; i++) {
      pecas.push(filamento([[torto(0.04), 0, torto(0.04)], [torto(0.08), -comprimento / 2, torto(0.08)], [torto(0.03), -comprimento, torto(0.03)]], 0.007 + rng() * 0.006));
    }
    // Dedos: pontas de fio desencapado, compridas demais.
    for (let i = -2; mao && i <= 2; i++) {
      pecas.push(filamento([[0, -comprimento, 0], [i * 0.035, -comprimento - 0.14, -0.03], [i * 0.05 + torto(0.03), -comprimento - 0.28 - rng() * 0.14, -0.07]], 0.007, i === 1));
    }
    return juntar(pecas, corpo);
  };
  const bracos = [-1, 1].map((lado) => {
    const antebraco = grupoEm(0, -0.72, 0, parte(0.78, 0.07, true));
    return { lado, antebraco, ombro: grupoEm(lado * 0.27, 1.99, 0, parte(0.72, 0.1, false), antebraco) };
  });

  const metais: THREE.BufferGeometry[] = [];
  const vidros: THREE.BufferGeometry[] = [];
  for (const [lado, comprimento, queda] of [[-1, 0.42, 0.2], [1, 0.33, -0.5]] as const) {
    const pino = (raio: number, grosso: number, x: number, y: number, cor: string) =>
      pintada(new THREE.CylinderGeometry(raio, raio, grosso, 10).rotateZ(Math.PI / 2).translate(lado * x, y, 0), cor);
    const pecas = [pino(0.054, 0.06, comprimento + 0.04, 0, '#4d4b44'), ...[-0.02, 0.02].map((y) => pino(0.005, 0.05, comprimento + 0.09, y, '#8d7a45'))];
    metais.push(...pecas.map((g) => g.rotateZ(queda).translate(lado * 0.045, 0, 0)));
    vidros.push(vidroLascado(lado, comprimento).rotateZ(queda).translate(lado * 0.045, 0, 0));
  }
  for (let i = 0; i < 9; i++) {
    metais.push(filamento([[torto(0.08), -0.28, torto(0.06)], [torto(0.14), -0.13, torto(0.08)], [torto(0.12), torto(0.06), torto(0.05)]], 0.006, i % 4 === 0));
  }
  const cabeca = grupoEm(0, 2.44, 0, juntar(metais, corpo), juntar(vidros, vidro));

  return {
    grupo: grupoEm(0, 0, 0, peito, ...bracos.map((b) => b.ombro), cabeca),
    presenca: (valor) => void (sinal.presenca.value = valor),
    animar(tempo, agitacao) {
      const conta = tempo * QUADROS_DO_ZUMBIDO;
      const k = Math.floor(conta);
      // Vai depressa até a pose nova e fica parado nela.
      const f = Math.min(1, (conta - k) * 3.5);
      const pose = (n: number): number => {
        const antes = acaso(k - 1 + n * 31);
        return antes + (acaso(k + n * 31) - antes) * f - 0.5;
      };
      sinal.quadro.value = k % 512;
      vidro.color.setScalar(0.8 + 0.2 * Math.sin(tempo * 1.7));
      peito.rotation.set(-0.05 - agitacao * 0.1, pose(1) * 0.16, pose(2) * 0.05);
      cabeca.position.x = pose(3) * 0.08;
      cabeca.rotation.set(-agitacao * 0.15, pose(4) * 0.4, pose(5) * 0.55);
      bracos.forEach(({ lado, ombro, antebraco }, i) => {
        ombro.rotation.set(0.05 + agitacao * 1.15 + pose(6 + i) * 0.35, 0, lado * (0.12 + agitacao * 0.1) + pose(8 + i) * 0.1);
        antebraco.rotation.x = 0.12 + agitacao * 0.4 + pose(10 + i) * 0.3;
      });
    },
  };
}

/** 3. O Banhista: afogado, inchado, de cabelo colado na cara e boia na cintura. */
function banhista(): Modelo {
  const pele = fosco('#9fb6ad', { roughness: 0.25 });
  const escuro = fosco('#06100f', { roughness: 0.2 });
  const tronco = torneado([[0.02, 0.6], [0.34, 0.75], [0.46, 1.1], [0.36, 1.5], [0.2, 1.72], [0.05, 1.78]], pele);
  enrugar(tronco, 0.035, 13);
  const boia = malha(new THREE.TorusGeometry(0.52, 0.11, 14, 36), fosco('#c2547a', { roughness: 0.35 }), 0, 0.95, 0);
  boia.rotation.x = Math.PI / 2;
  const rng = criarRng(33);
  const cabelo = Array.from({ length: 60 }, () => {
    const a = rng() * Math.PI * 2;
    return capsula(0.009, 0.35 + rng() * 0.45, escuro, Math.sin(a) * 0.16, 1.78 - rng() * 0.2, Math.cos(a) * 0.16);
  });
  const cabeca = grupoEm(0, 0, 0, esfera(0.19, pele, 0, 1.94, 0), ...cabelo, esfera(0.03, luminoso('#bfffee'), 0.05, 1.93, -0.19));
  const bracos = [-1, 1].map((lado) => braco(lado, 0.42, 1.5, 0.6, pele, garra(pele, escuro, 1.1)));
  const pernas = [-0.18, 0.18].map((x) => grupoEm(x, 0.75, 0, osso(0.7, 0.16, 0.09, pele)));
  const gotas = Array.from({ length: 14 }, () => esfera(0.018, fosco('#cdf4ff', { roughness: 0.1, metalness: 0.4 })));
  const grupo = grupoEm(0, 0, 0, tronco, boia, cabeca, ...bracos.map((b) => b.ombro), ...pernas, ...gotas);
  return {
    grupo,
    animar(tempo, agitacao) {
      tronco.scale.set(1 + Math.sin(tempo * 1.1) * 0.035, 1, 1 + Math.sin(tempo * 1.1) * 0.05);
      boia.rotation.y = Math.sin(tempo * 0.5) * 0.2;
      cabeca.rotation.z = Math.sin(tempo * 0.45) * 0.08 + espasmo(tempo, 3) * 0.12;
      bracos.forEach(({ ombro, antebraco }, i) => {
        ombro.rotation.x = agitacao * 1.4 + Math.sin(tempo * 0.9 + i * 3) * 0.12;
        antebraco.rotation.x = 0.3;
      });
      gotas.forEach((g, i) => {
        const queda = (tempo * 0.7 + i * 0.173) % 1;
        const a = i * 2.4;
        g.position.set(Math.sin(a) * 0.45, 1.6 * (1 - queda * queda), Math.cos(a) * 0.45);
      });
    },
  };
}

/** 4. O Passageiro: terno impecável, rosto liso esticado e uma boca na vertical. */
function passageiro(): Modelo {
  const terno = fosco('#242a38', { roughness: 0.7 });
  const pele = fosco('#e6d3c8', { roughness: 0.45 });
  const breu = fosco('#050304');
  const tronco = torneado([[0.16, 1.15], [0.19, 1.4], [0.3, 1.95], [0.22, 2.08], [0.06, 2.12]], terno);
  tronco.scale.z = 0.6;
  const rosto = esfera(0.2, pele, 0, 0, 0);
  rosto.scale.set(0.85, 1.75, 0.85);
  const boca = esfera(0.07, breu, 0, -0.08, -0.15);
  boca.scale.set(0.45, 2.6, 0.5);
  const cabeca = grupoEm(0, 2.48, 0, rosto, boca, grupoEm(0, 0.04, -0.175, dentes(0.05, 3, true, fosco('#efe8da'), 4)));
  const pernas = [-0.12, 0.12].map((x) => grupoEm(x, 1.18, 0, osso(1.12, 0.085, 0.05, terno), bloco(0.12, 0.07, 0.3, breu, 0, -1.15, -0.07)));
  const mala = grupoEm(0, -0.72, 0, bloco(0.14, 0.36, 0.52, fosco('#5a3a24'), 0, -0.2, 0));
  const bracos = [-1, 1].map((lado) => braco(lado, 0.31, 1.98, 0.72, terno, lado > 0 ? mala : garra(pele, breu, 1)));
  const grupo = grupoEm(0, 0, 0, tronco, cabeca, ...pernas, ...bracos.map((b) => b.ombro), bloco(0.09, 0.55, 0.03, fosco('#8c1f2a'), 0, 1.68, -0.17));
  return {
    grupo,
    animar(tempo, agitacao) {
      cabeca.rotation.z = 0.35 + espasmo(tempo, 4) * 0.6;
      boca.scale.y = 2.6 + agitacao * 1.6 + Math.sin(tempo * 0.7) * 0.2;
      bracos[0]!.ombro.rotation.x = agitacao * 1.4;
      bracos[0]!.antebraco.rotation.x = agitacao * 0.4;
    },
  };
}

/** 5. O Animador: mascote de balões murchos, olhos furados e sorriso riscado. */
function animador(): Modelo {
  const cores = ['#b5243a', '#c78a12', '#2b56a8', '#2d8b57', '#7b3a9e'].map((c) => fosco(c, { roughness: 0.18, metalness: 0.15 }));
  const breu = fosco('#030203');
  const rng = criarRng(55);
  const baloes = Array.from({ length: 34 }, (_, i) => {
    const y = 0.25 + (i / 34) * 1.65;
    const b = esfera(0.14 + rng() * 0.13, cores[i % 5]!, (rng() - 0.5) * 0.42, y, (rng() - 0.5) * 0.3);
    b.scale.set(1, 0.8 + rng() * 0.6, 1);
    return b;
  });
  const cabeca = grupoEm(
    0,
    2.22,
    0,
    esfera(0.42, fosco('#d9c9bd', { roughness: 0.2 })),
    ...[-0.15, 0.15].map((x) => esfera(0.085, breu, x, 0.08, -0.36)),
    ...[-0.15, 0.15].map((x) => esfera(0.016, luminoso('#ff3b3b', 3), x, 0.08, -0.455)),
  );
  const sorriso = malha(new THREE.TorusGeometry(0.25, 0.03, 8, 30, Math.PI), breu, 0, -0.06, -0.37);
  sorriso.rotation.z = Math.PI;
  cabeca.add(sorriso, grupoEm(0, -0.2, -0.39, dentes(0.36, 11, true, fosco('#f3ead2'), 6)));
  const bracos = [-1, 1].map((lado) => braco(lado, 0.34, 1.75, lado > 0 ? 0.55 : 0.85, cores[(lado + 3) % 5]!, garra(breu, breu, 1.2)));
  const fio = capsula(0.008, 0.9, breu, 0.5, 2.75, 0);
  const grupo = grupoEm(0, 0, 0, ...baloes, cabeca, ...bracos.map((b) => b.ombro), fio, esfera(0.17, cores[0]!, 0.5, 3.3, 0));
  return {
    grupo,
    animar(tempo, agitacao) {
      baloes.forEach((b, i) => (b.position.z = Math.sin(tempo * 1.4 + i) * 0.03));
      cabeca.rotation.z = Math.sin(tempo * 1.1) * 0.2 + espasmo(tempo, 5) * 0.7;
      bracos.forEach(({ ombro }, i) => (ombro.rotation.x = agitacao * 1.5 + Math.sin(tempo * 2 + i * 3) * 0.2));
    },
  };
}

/** 6. Quem Chama Para o Jantar: avental, coque e um rosto que é só a boca chamando. */
function quemChama(): Modelo {
  const vestido = fosco('#5a3b3a', { roughness: 1 });
  const pele = fosco('#6e5750', { roughness: 0.8 });
  const breu = fosco('#000000');
  const saia = torneado([[0.55, 0.02], [0.4, 0.45], [0.17, 1.15], [0.27, 1.55], [0.18, 1.72], [0.05, 1.76]], vestido);
  const boca = esfera(0.09, breu, 0, -0.06, -0.17);
  enrugar(saia, 0.045, 17);
  const vistas = [-0.07, 0.07].map((x) => esfera(0.022, luminoso('#ffe9c4', 1.8), x, 0.05, -0.185));
  const cabeca = grupoEm(0, 1.98, 0, esfera(0.2, pele), esfera(0.11, breu, 0, 0.19, 0.1), boca, ...vistas, grupoEm(0, -0.01, -0.235, dentes(0.11, 6, true, fosco('#d8cdbd'), 12)));
  const colher = grupoEm(0, -0.1, 0, capsula(0.02, 0.8, fosco('#8b8f98', { metalness: 0.9, roughness: 0.3 }), 0, -0.45, 0), esfera(0.11, fosco('#8b8f98', { metalness: 0.9, roughness: 0.3 }), 0, -0.92, 0));
  const bracos = [-1, 1].map((lado) => braco(lado, 0.3, 1.6, 0.78, pele, lado > 0 ? colher : garra(pele, breu, 1.25)));
  const avental = bloco(0.34, 0.75, 0.04, fosco('#cfc4ae'), 0, 0.85, -0.31);
  avental.rotation.x = 0.17;
  const grupo = grupoEm(0, 0, 0, saia, avental, cabeca, ...bracos.map((b) => b.ombro));
  return {
    grupo,
    animar(tempo, agitacao) {
      const chamando = Math.max(0, Math.sin(tempo * 1.2));
      boca.scale.set(1, 1 + chamando * 1.6 + agitacao, 1);
      cabeca.rotation.z = -0.3 + espasmo(tempo, 6) * 0.3;
      bracos[0]!.ombro.rotation.x = 0.4 + chamando * 1.1 + agitacao * 0.4;
      bracos[0]!.antebraco.rotation.x = 0.5 + chamando * 0.6;
    },
  };
}

/** 7. O Olho que Caminha: um olho úmido sobre quatro pernas finas demais. */
function olhoQueCaminha(): Modelo {
  const perna = fosco('#d8d2c4', { roughness: 0.4 });
  const globo = esfera(0.55, fosco('#ece2d8', { roughness: 0.12 }));
  const iris = esfera(0.27, fosco('#7a1420', { roughness: 0.15, emissive: '#3a0008' }), 0, 0, -0.36);
  const pupila = esfera(0.14, fosco('#000000', { roughness: 0.05 }), 0, 0, -0.55);
  pupila.scale.set(0.45, 1.2, 0.6);
  const olho = grupoEm(0, 2.5, 0, globo, iris, pupila);
  const pernas = [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const baixo = grupoEm(0, -1.05, 0, osso(2.05, 0.05, 0.008, perna));
    const cima = grupoEm(0, 0, 0, osso(1.05, 0.08, 0.05, perna), baixo);
    const eixo = grupoEm(Math.sin(a) * 0.3, 2.3, Math.cos(a) * 0.3, cima);
    eixo.rotation.y = a;
    cima.rotation.x = -1.35;
    baixo.rotation.x = 1.2;
    return { cima, baixo };
  });
  const grupo = grupoEm(0, 0, 0, olho, ...pernas.map((p) => p.cima.parent!));
  return {
    grupo,
    animar(tempo, agitacao) {
      olho.position.y = 2.5 + Math.sin(tempo * 1.7) * 0.08;
      olho.rotation.y = Math.sin(tempo * 0.6) * 0.35 * (1 - agitacao) + espasmo(tempo, 2) * 0.3;
      pupila.scale.set(0.45 + agitacao * 0.5, 1.2, 0.6);
      pernas.forEach(({ cima, baixo }, i) => {
        const s = Math.max(0, Math.sin(tempo * (2 + agitacao * 5) + i * Math.PI * 0.5));
        cima.rotation.x = -1.35 - s * 0.25;
        baixo.rotation.x = 1.2 + s * 0.3;
      });
    },
  };
}

/** 8. O Sono: uma nuvem pálida cheia de olhos fechados e mãos que procuram. */
function sono(): Modelo {
  const nuvem = fosco('#b7b3cf', { roughness: 1, emissive: '#22203a' });
  const breu = fosco('#141225');
  const rng = criarRng(88);
  const bolas = Array.from({ length: 30 }, () => esfera(0.18 + rng() * 0.26, nuvem, (rng() - 0.5) * 0.9, 1.1 + rng() * 1.2, (rng() - 0.5) * 0.6));
  const olhos = Array.from({ length: 9 }, () => {
    const palpebra = malha(new THREE.TorusGeometry(0.08, 0.012, 6, 18, Math.PI), breu, (rng() - 0.5) * 0.9, 1.3 + rng() * 0.9, -0.55);
    palpebra.rotation.z = Math.PI + (rng() - 0.5) * 0.4;
    return palpebra;
  });
  const acordado = esfera(0.07, luminoso('#e8f0ff', 3), 0.05, 1.85, -0.58);
  const bracos = [-1, 1].map((lado) => braco(lado, 0.6, 1.6, 0.7, nuvem, garra(fosco('#e7e3f2'), breu, 1.3)));
  const cauda = cone(0.4, 1.1, nuvem, 0, 0.62, 0, 16);
  cauda.rotation.x = Math.PI;
  const grupo = grupoEm(0, 0, 0, ...bolas, ...olhos, acordado, ...bracos.map((b) => b.ombro), cauda);
  return {
    grupo,
    animar(tempo, agitacao) {
      grupo.position.y = Math.sin(tempo * 0.9) * 0.1;
      bolas.forEach((b, i) => b.scale.setScalar(1 + Math.sin(tempo * 1.2 + i) * 0.07));
      acordado.visible = agitacao > 0.3 || tempo % 4 < 1.2;
      bracos.forEach(({ ombro, antebraco }, i) => {
        ombro.rotation.x = 0.5 + Math.sin(tempo * 0.8 + i * 2.5) * 0.5 + agitacao * 0.7;
        antebraco.rotation.x = 0.4;
      });
    },
  };
}

/** 9. O Locutor: televisor de tubo na cabeça, chiado no lugar do rosto e um sorriso largo. */
function locutor(): Modelo {
  const terno = fosco('#2a2522', { roughness: 0.75 });
  const breu = fosco('#050505');
  const tela = luminoso('#9fc4c9', 1.3);
  const tronco = torneado([[0.2, 1.05], [0.22, 1.35], [0.34, 1.82], [0.2, 1.95], [0.05, 1.98]], terno);
  tronco.scale.z = 0.62;
  const risco = bloco(0.5, 0.02, 0.005, breu, 0, 0, -0.335);
  const cabeca = grupoEm(
    0,
    2.34,
    0,
    bloco(0.78, 0.6, 0.6, fosco('#4a3b2c', { roughness: 0.5 })),
    bloco(0.58, 0.46, 0.04, tela, -0.06, 0, -0.3),
    ...[-0.2, 0.08].map((x) => esfera(0.05, breu, x, 0.09, -0.32)),
    grupoEm(-0.06, -0.07, -0.325, bloco(0.44, 0.1, 0.01, breu), grupoEm(0, 0.05, -0.006, dentes(0.44, 14, true, tela, 9))),
    risco,
    ...[-1, 1].map((l) => {
      const antena = capsula(0.008, 0.55, fosco('#c9ccd6', { metalness: 0.9 }), l * 0.18, 0.55, 0);
      antena.rotation.z = -l * 0.55;
      return antena;
    }),
  );
  const pernas = [-0.13, 0.13].map((x) => grupoEm(x, 1.08, 0, osso(1.02, 0.09, 0.055, terno), bloco(0.13, 0.07, 0.3, breu, 0, -1.05, -0.07)));
  const bracos = [-1, 1].map((lado) => braco(lado, 0.36, 1.85, 0.6, terno, garra(fosco('#8d8f92'), breu, 1)));
  const luz = new THREE.PointLight('#a8dce6', 3, 5, 2);
  luz.position.set(0, 2.34, -0.6);
  const grupo = grupoEm(0, 0, 0, tronco, cabeca, ...pernas, ...bracos.map((b) => b.ombro), luz);
  return {
    grupo,
    animar(tempo, agitacao) {
      tela.emissiveIntensity = 1.1 + Math.abs(Math.sin(tempo * 23)) * 0.35;
      risco.position.y = ((tempo * 0.45) % 1) * 0.44 - 0.22;
      cabeca.rotation.z = espasmo(tempo, 7) * 0.35;
      bracos[0]!.ombro.rotation.x = 0.7 + agitacao * 0.8 + Math.sin(tempo) * 0.15;
      bracos[0]!.antebraco.rotation.x = 1.1;
    },
  };
}

/** 10. O Jardineiro: gigante curvado, de casca e cipós, com cogumelos que acendem. */
function jardineiro(): Modelo {
  const casca = fosco('#3a3a24', { roughness: 1, flatShading: true });
  const folha = fosco('#24502a', { roughness: 0.9, flatShading: true });
  const rng = criarRng(100);
  const corpo = torneado([[0.5, 0.6], [0.62, 1.2], [0.85, 1.9], [0.55, 2.35], [0.1, 2.5]], casca);
  corpo.rotation.x = -0.22;
  enrugar(corpo, 0.11, 7);
  const folhas = Array.from({ length: 70 }, () => {
    const a = rng() * Math.PI * 2;
    const y = 1.3 + rng() * 1.3;
    const f = cone(0.09 + rng() * 0.1, 0.35 + rng() * 0.25, folha, Math.sin(a) * 0.72, y, Math.cos(a) * 0.55, 4);
    f.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    return f;
  });
  const brilho = luminoso('#7dffb0', 2);
  const cogumelos = Array.from({ length: 7 }, (_, i) =>
    grupoEm((rng() - 0.5) * 1.3, 2.05 + rng() * 0.4, 0.1 + rng() * 0.4, capsula(0.03, 0.14, casca), cone(0.11 + (i % 3) * 0.03, 0.1, brilho, 0, 0.13, 0, 14)),
  );
  const cabeca = grupoEm(0, 2.2, -0.65, esfera(0.3, casca), ...[-0.1, 0.1].map((x) => esfera(0.035, luminoso('#d6ff4a', 3), x, 0.03, -0.28)), grupoEm(0, -0.13, -0.25, dentes(0.3, 6, true, fosco('#8b7a4a'), 3)));
  const cipos = farrapos(18, 0.55, 1.75, 1.3, folha, 44);
  const bracos = [-1, 1].map((lado) => braco(lado, 0.8, 2.05, 1.05, casca, garra(casca, casca, 2.2)));
  const pernas = [-0.34, 0.34].map((x) => grupoEm(x, 0.75, 0, osso(0.7, 0.24, 0.18, casca)));
  const grupo = grupoEm(0, 0, 0, corpo, ...folhas, ...cogumelos, cabeca, ...cipos.tiras, ...bracos.map((b) => b.ombro), ...pernas);
  return {
    grupo,
    animar(tempo, agitacao) {
      const folego = Math.sin(tempo * 0.7);
      corpo.scale.set(1 + folego * 0.03, 1, 1 + folego * 0.04);
      cabeca.position.y = 2.2 + folego * 0.04;
      cabeca.rotation.z = Math.sin(tempo * 0.35) * 0.2;
      brilho.emissiveIntensity = 1.4 + Math.sin(tempo * 2.2) * 0.8;
      bracos.forEach(({ ombro, antebraco }, i) => {
        ombro.rotation.x = 0.25 + agitacao * 1.1 + Math.sin(tempo * 0.6 + i * 3) * 0.12;
        antebraco.rotation.x = 0.35;
      });
      cipos.balancar(tempo, agitacao);
    },
  };
}

/** 11. O Porteiro: capuz sem rosto, chifres, um olho no peito e as chaves de todas as portas. */
function porteiro(): Modelo {
  const manto = fosco('#14101c', { roughness: 0.95 });
  const ferro = fosco('#7a6a48', { metalness: 0.85, roughness: 0.35 });
  const chifre = fosco('#cbbfa8', { roughness: 0.45 });
  const tunica = torneado([[0.75, 0.02], [0.5, 0.9], [0.32, 1.8], [0.55, 2.35], [0.3, 2.55], [0.05, 2.6]], manto);
  const capuz = malha(new THREE.SphereGeometry(0.36, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.72), fosco('#14101c', { side: THREE.DoubleSide }), 0, 2.85, 0);
  capuz.rotation.x = 0.55;
  const vazio = esfera(0.26, fosco('#000000'), 0, 2.8, -0.02);
  const chifres = [-1, 1].map((l) => {
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(l * 0.22, 3.05, 0), new THREE.Vector3(l * 0.55, 3.3, 0.05), new THREE.Vector3(l * 0.62, 3.75, -0.1), new THREE.Vector3(l * 0.4, 4.1, -0.25)]);
    return malha(new THREE.TubeGeometry(curva, 24, 0.055, 8), chifre);
  });
  const iris = luminoso('#ff2f4a', 2.6);
  const globo = esfera(0.2, fosco('#e8ddd0', { roughness: 0.15 }), 0, 2.05, -0.3);
  const pupila = esfera(0.085, iris, 0, 2.05, -0.47);
  const fenda = bloco(0.025, 0.14, 0.02, fosco('#000000'), 0, 2.05, -0.555);
  const molho = grupoEm(0.46, 1.5, -0.3, malha(new THREE.TorusGeometry(0.2, 0.018, 8, 28), ferro));
  const chaves = Array.from({ length: 11 }, (_, i) => {
    const chave = grupoEm((i - 5) * 0.035, -0.19, (i % 3) * 0.02, capsula(0.009, 0.3 + (i % 4) * 0.07, ferro, 0, -0.17, 0), bloco(0.05, 0.02, 0.008, ferro, 0.025, -0.34, 0));
    molho.add(chave);
    return chave;
  });
  const bracos = [-1, 1].map((lado) => braco(lado, 0.55, 2.35, 1.05, manto, garra(chifre, manto, 2)));
  const barra = farrapos(24, 0.68, 0.55, 0.55, manto, 111);
  const luz = new THREE.PointLight('#ff3050', 4, 7, 2);
  luz.position.set(0, 2.05, -0.8);
  const grupo = grupoEm(0, 0, 0, tunica, capuz, vazio, ...chifres, globo, pupila, fenda, molho, ...bracos.map((b) => b.ombro), ...barra.tiras, luz);
  return {
    grupo,
    animar(tempo, agitacao) {
      pupila.position.x = Math.sin(tempo * 0.8) * 0.05 * (1 - agitacao);
      fenda.position.x = pupila.position.x;
      iris.emissiveIntensity = 2.2 + Math.sin(tempo * 3) * 0.6 + agitacao;
      chaves.forEach((c, i) => (c.rotation.z = Math.sin(tempo * 2.4 + i * 0.6) * (0.1 + agitacao * 0.25)));
      bracos.forEach(({ ombro, antebraco }, i) => {
        ombro.rotation.x = 0.15 + agitacao * 1.2 + Math.sin(tempo * 0.5 + i * 3) * 0.08;
        antebraco.rotation.x = 0.3 + agitacao * 0.3;
      });
      barra.balancar(tempo, agitacao);
    },
  };
}

export interface Ficha {
  andar: string;
  nome: string;
  texto: string;
  /** Altura aproximada, para a galeria enquadrar. */
  altura: number;
  criar: () => Modelo;
}

const FICHAS_BASE: readonly Ficha[] = [
  { andar: 'Dream Core', nome: 'O Vizinho', texto: 'Bate três vezes. Só quer entrar.', altura: 3, criar: vizinho },
  { andar: 'Backroom', nome: 'O Zumbido', texto: 'Existe onde a lâmpada pisca.', altura: 2.8, criar: zumbidoEletrico },
  { andar: 'Pool Room', nome: 'O Banhista', texto: 'Ouve a água se mexer.', altura: 2.3, criar: banhista },
  { andar: 'Liminal Space', nome: 'O Passageiro', texto: 'Só anda quando ninguém olha.', altura: 2.8, criar: passageiro },
  { andar: 'Kid Core', nome: 'O Animador', texto: 'A festa acabou. Ele não sabe.', altura: 3.4, criar: animador },
  { andar: 'Nostalgia Core', nome: 'Quem Chama Para o Jantar', texto: 'Usa a voz de quem você ama.', altura: 2.4, criar: quemChama },
  { andar: 'Surreal Core', nome: 'O Olho que Caminha', texto: 'Parar de olhar não adianta.', altura: 3.1, criar: olhoQueCaminha },
  { andar: 'Soft Dream Core', nome: 'O Sono', texto: 'Se você fechar os olhos, ele abre os dele.', altura: 2.6, criar: sono },
  { andar: 'Analog Horror', nome: 'O Locutor', texto: 'Aparece na televisão antes de aparecer atrás de você.', altura: 3, criar: locutor },
  { andar: 'Weed Core', nome: 'O Jardineiro', texto: 'Dorme de pé. Respira a neblina.', altura: 2.8, criar: jardineiro },
  { andar: 'Dark Fantasy', nome: 'O Porteiro', texto: 'Guarda todas as portas. Inclusive a sua.', altura: 4.2, criar: porteiro },
];

/** Toda entidade pisa no chão: ganha a sombra de contato. */
export const ENTIDADES: readonly Ficha[] = FICHAS_BASE.map((ficha) => ({
  ...ficha,
  criar: () => {
    const modelo = ficha.criar();
    modelo.grupo.add(sombraDeContato(0.75));
    return modelo;
  },
}));
