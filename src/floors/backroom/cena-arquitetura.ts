import * as THREE from 'three';
import { acharCaminho, criarGrade } from '../../core/nav';
import { criarRng } from '../../core/rng';
import { desgastar, iluminarPorMapa } from '../../render/desgaste';
import { criarMapaDeLuz, geometriaDaGrelha, papelDeChevron, pecasDaLuminaria } from '../../render/fluorescente';
import { fosco } from '../../render/malhas';
import { camadas } from '../../render/ruido';
import { acabado } from '../../render/superficies';
import {
  ALTURA_DO_FORRO, ALTURA_REBAIXADA, BURACO, CAIXAS_FIXAS, LADO_DO_PILAR, LAMPADAS, letraEm, LIMITES, MAPA, PONTOS, QUADRADO, quadrados, setorDe,
  type Lampada,
} from './layout';
import { abafarPerto, brilhoDaLampada } from './luz';
import { CAIXAS_DOS_MOVEIS } from './mobilia';
import type { Andar2 } from './regras';

const PLACA = 0.6;
const TOTAL = MAPA.length;
const { minX: X0, minZ: Z0 } = LIMITES;
/** Onde a vista continua mas ninguém passa: fim dos corredores e a sala atrás da janela. */
const FORA = new Set<string>();
const LINHA_DO_CORREDOR = 9;
const COLUNA_DA_JANELA = 14;
for (let c = -4; c <= 0; c++) FORA.add(`${c},${LINHA_DO_CORREDOR}`).add(`${TOTAL - 1 - c},${LINHA_DO_CORREDOR}`);
for (let l = -4; l <= 0; l++) for (let c = -1; c <= 1; c++) FORA.add(`${COLUNA_DA_JANELA + c},${l}`);

/** A planta vista pela cena: a do jogo mais o que fica fora do alcance (','). */
const letra = (c: number, l: number): string => (FORA.has(`${c},${l}`) ? ',' : letraEm(c, l));
const fechado = (c: number, l: number): boolean => letra(c, l) === '#';
const altura = (l: string): number => (l === 'b' ? ALTURA_REBAIXADA : ALTURA_DO_FORRO);
const colunaDe = (x: number): number => Math.floor((x - X0) / QUADRADO);
const linhaDe = (z: number): number => Math.floor((z - Z0) / QUADRADO);
const acaso = (a: number, b: number, c = 0): number => {
  const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

/** A luminária encaixa na malha de 60 cm do forro; algumas ficam atravessadas. */
interface Luminaria extends Lampada {
  y: number;
  deitada: boolean;
}
const naMalha = (n: number): number => (Math.floor(n / PLACA) + 0.5) * PLACA;
const naLinha = (n: number): number => Math.round(n / PLACA) * PLACA;
const LUMINARIAS: readonly Luminaria[] = [
  ...LAMPADAS,
  ...[[-27.3, -5], [27.3, -5], [5.1, -26.2]].map(([x, z]) => ({ x: x!, z: z!, setor: setorDe({ x: x!, z: z! }), ruim: false })),
].map((l, i) => {
  const deitada = acaso(i, 3) < 0.3;
  const [x, z] = [l.x - X0, l.z - Z0];
  return {
    ...l,
    x: X0 + (deitada ? naLinha(x) : naMalha(x)),
    z: Z0 + (deitada ? naMalha(z) : naLinha(z)),
    y: altura(letra(colunaDe(l.x), linhaDe(l.z))),
    deitada,
  };
});

type TipoDePlaca = 'falta' | 'torta' | 'grelha';
/** Placas fora do normal, pela posição (coluna,linha) na malha do forro. */
const PLACAS = (() => {
  const mapa = new Map<string, { tipo: TipoDePlaca; x: number; z: number }>();
  const total = Math.round((LIMITES.maxX - X0) / PLACA);
  for (let j = 0; j < total; j++) {
    for (let i = 0; i < total; i++) {
      const [x, z] = [X0 + (i + 0.5) * PLACA, Z0 + (j + 0.5) * PLACA];
      const inteira = [-1, 1].every((dx) => [-1, 1].every((dz) => 'b#H,'.indexOf(letra(colunaDe(x + dx * 0.31), linhaDe(z + dz * 0.31))) < 0));
      if (!inteira || LUMINARIAS.some((l) => Math.abs(l.x - x) < 1.1 && Math.abs(l.z - z) < 1.1)) continue;
      const s = acaso(i, j, 7);
      // Perto do buraco o forro está desabando.
      const perto = Math.max(BURACO.minX - x, x - BURACO.maxX, BURACO.minZ - z, z - BURACO.maxZ) < 1.4;
      const tipo = s < (perto ? 0.2 : 0.016) ? 'falta' : s < (perto ? 0.42 : 0.026) ? 'torta' : s > 0.991 ? 'grelha' : null;
      if (tipo) mapa.set(`${i},${j}`, { tipo, x, z });
    }
  }
  return mapa;
})();
/** Por onde os cabos caem do forro. */
export const PLACAS_FALTANDO = [...PLACAS.values()].filter((p) => p.tipo === 'falta');

type Acabamento = 'papel' | 'carpete' | 'carpeteEscuro' | 'forro' | 'rodape' | 'laje' | 'entreforro';
const METROS: Record<Acabamento, number> = { papel: 1.2, carpete: 1.1, carpeteEscuro: 1.1, forro: 1.2, rodape: 0.7, laje: 1.6, entreforro: 1.5 };
/** Pedaços de 16 m: o que está fora da tela ou além da névoa não é desenhado. */
const PEDACO = 16;

type Ponto3 = readonly [number, number, number];
interface Folha {
  posicoes: number[];
  normais: number[];
  uvs: number[];
  cores: number[];
}

/** Junta retângulos soltos em poucas malhas, uma por acabamento e pedaço do andar. */
function criarFolhas() {
  const folhas = new Map<string, Folha>();

  /** Retângulo que sai de `a` pelos lados `u` e `v`; a frente é u × v. */
  function quadra(nome: Acabamento, a: Ponto3, u: Ponto3, v: Ponto3, tom = 1, uv?: readonly [number, number, number, number]): void {
    const n = new THREE.Vector3(...u).cross(new THREE.Vector3(...v)).normalize();
    const [mx, mz] = [a[0] + (u[0] + v[0]) / 2, a[2] + (u[2] + v[2]) / 2];
    const chave = `${nome}|${Math.floor((mx + 40) / PEDACO)}|${Math.floor((mz + 40) / PEDACO)}`;
    let f = folhas.get(chave);
    if (!f) folhas.set(chave, (f = { posicoes: [], normais: [], uvs: [], cores: [] }));
    const m = METROS[nome];
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) {
      const p = [0, 1, 2].map((k) => a[k]! + u[k]! * s + v[k]! * t) as [number, number, number];
      f.posicoes.push(...p);
      f.normais.push(n.x, n.y, n.z);
      f.cores.push(tom, tom, tom);
      if (uv) f.uvs.push(uv[0] + (uv[2] - uv[0]) * s, uv[1] + (uv[3] - uv[1]) * t);
      else if (Math.abs(n.y) > 0.7) f.uvs.push((p[0] - X0) / m, (p[2] - Z0) / m);
      else f.uvs.push((Math.abs(n.x) > Math.abs(n.z) ? p[2] : p[0]) / m, p[1] / m);
    }
  }
  /** Face em pé virada para (nx, nz), de `de` a `ate` ao longo da parede. */
  function parede(nome: Acabamento, nx: number, nz: number, plano: number, de: number, ate: number, y0: number, y1: number, tom = 1): void {
    const l = ate - de;
    if (l <= 0 || y1 <= y0) return;
    const a: Ponto3 = nz ? [nz > 0 ? de : ate, y0, plano] : [plano, y0, nx > 0 ? ate : de];
    quadra(nome, a, [nz * l, 0, -nx * l], [0, y1 - y0, 0], tom);
  }
  const chao = (nome: Acabamento, x0: number, z0: number, x1: number, z1: number, y: number, tom = 1): void =>
    quadra(nome, [x0, y, z0], [0, 0, z1 - z0], [x1 - x0, 0, 0], tom);
  const teto = (nome: Acabamento, x0: number, z0: number, x1: number, z1: number, y: number, tom = 1): void =>
    quadra(nome, [x0, y, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], tom);
  function bloco(nome: Acabamento, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tom = 1): void {
    parede(nome, 1, 0, x1, z0, z1, y0, y1, tom);
    parede(nome, -1, 0, x0, z0, z1, y0, y1, tom);
    parede(nome, 0, 1, z1, x0, x1, y0, y1, tom);
    parede(nome, 0, -1, z0, x0, x1, y0, y1, tom);
    chao(nome, x0, z0, x1, z1, y1, tom);
    teto(nome, x0, z0, x1, z1, y0, tom);
  }
  function construir(materiais: Record<Acabamento, THREE.Material>): THREE.Mesh[] {
    return [...folhas].map(([chave, f]) => {
      const nome = chave.split('|')[0] as Acabamento;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(f.posicoes, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(f.normais, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(f.uvs, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(f.cores, 3));
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, materiais[nome]);
      m.name = nome;
      return m;
    });
  }
  return { quadra, parede, chao, teto, bloco, construir };
}
type Folhas = ReturnType<typeof criarFolhas>;

const LADOS = [[0, -1], [0, 1], [-1, 0], [1, 0]] as const;
/** Vãos do rodapé: as portas do andar ficam ali. */
const PORTAS = [PONTOS.portaAmarela, PONTOS.saida];

function rodape(f: Folhas, nx: number, nz: number, plano: number, de: number, ate: number): void {
  const trechos: [number, number][] = [[de, ate]];
  for (const p of PORTAS) {
    const [longe, meio] = nz ? [Math.abs(p.z - plano), p.x] : [Math.abs(p.x - plano), p.z];
    if (longe > 0.3 || meio < de || meio > ate) continue;
    trechos.splice(0, 1, [de, meio - 0.72], [meio + 0.72, ate]);
  }
  const s = 0.016;
  for (const [a, b] of trechos) {
    if (b <= a) continue;
    f.parede('rodape', nx, nz, plano + (nx + nz) * s, a, b, 0, 0.11);
    if (nz) f.chao('rodape', a, Math.min(plano, plano + nz * s), b, Math.max(plano, plano + nz * s), 0.11);
    else f.chao('rodape', Math.min(plano, plano + nx * s), a, Math.max(plano, plano + nx * s), b, 0.11);
  }
}

/** Só as faces que dá para ver: cada divisa entre um quadrado aberto e uma parede. */
function paredes(f: Folhas): void {
  for (const [dc, dl] of LADOS) {
    const deitada = dl !== 0;
    for (let fixo = -5; fixo <= TOTAL + 4; fixo++) {
      let inicio = 0;
      let atual = '';
      for (let j = -5; j <= TOTAL + 5; j++) {
        const [c, l] = deitada ? [j, fixo] : [fixo, j];
        const [aqui, la] = [letra(c, l), letra(c + dc, l + dl)];
        let chave = '';
        if (aqui !== '#' && la === '#') chave = `0:${altura(aqui)}`;
        else if (aqui !== '#' && aqui !== 'b' && la === 'b') chave = `${ALTURA_REBAIXADA}:${ALTURA_DO_FORRO}`;
        if (chave) chave += `:${Math.floor(j / 8)}`;
        if (chave === atual) continue;
        if (atual) {
          const [y0, y1] = atual.split(':').map(Number) as [number, number];
          const [de, ate] = [X0 + inicio * QUADRADO, X0 + j * QUADRADO];
          const plano = X0 + (fixo + (dc + dl > 0 ? 1 : 0)) * QUADRADO;
          f.parede('papel', -dc, -dl, plano, de, ate, y0, y1);
          if (y0 === 0) rodape(f, -dc, -dl, plano, de, ate);
        }
        [atual, inicio] = [chave, j];
      }
    }
  }
}

function pilares(f: Folhas): void {
  const m = LADO_DO_PILAR / 2;
  for (const { centro: { x, z } } of quadrados('P')) {
    for (const s of [-1, 1]) {
      f.parede('papel', s, 0, x + s * m, z - m, z + m, 0, ALTURA_DO_FORRO);
      f.parede('papel', 0, s, z + s * m, x - m, x + m, 0, ALTURA_DO_FORRO);
      rodape(f, s, 0, x + s * m, z - m - 0.016, z + m + 0.016);
      rodape(f, 0, s, z + s * m, x - m - 0.016, x + m + 0.016);
    }
  }
}

/** O nordeste usa outro lote de carpete, mais escuro; a troca aparece no meio do corredor. */
const COLUNA_DA_TROCA = 17;
const carpeteDe = (c: number, l: number): Acabamento => (c >= COLUNA_DA_TROCA && l < 12 ? 'carpeteEscuro' : 'carpete');

function pisos(f: Folhas): void {
  for (let l = -4; l < TOTAL; l++) {
    let inicio = 0;
    let atual = '';
    for (let c = -5; c <= TOTAL + 5; c++) {
      const aqui = letra(c, l);
      const chave = aqui === '#' || aqui === 'H' ? '' : `${carpeteDe(c, l)}:${Math.floor(c / 8)}`;
      if (chave === atual) continue;
      const z = Z0 + l * QUADRADO;
      if (atual) f.chao(atual.split(':')[0] as Acabamento, X0 + inicio * QUADRADO, z, X0 + c * QUADRADO, z + QUADRADO, 0);
      [atual, inicio] = [chave, c];
    }
    // Perfil de metal gasto na emenda dos dois carpetes.
    if (l > 0 && l < 12 && !fechado(COLUNA_DA_TROCA, l) && !fechado(COLUNA_DA_TROCA - 1, l)) {
      const [x, z] = [X0 + COLUNA_DA_TROCA * QUADRADO, Z0 + l * QUADRADO];
      f.bloco('laje', x - 0.025, 0, z, x + 0.025, 0.012, z + QUADRADO, 1.3);
    }
  }
}

/** Cortes de um quadrado pela malha de 60 cm do forro. */
function cortes(de: number, origem: number): number[] {
  const pontos = [de];
  for (let k = Math.floor((de - origem) / PLACA + 1e-6) + 1; origem + k * PLACA < de + QUADRADO - 1e-6; k++) pontos.push(origem + k * PLACA);
  return [...pontos, de + QUADRADO];
}

function forro(f: Folhas): void {
  for (let l = -4; l < TOTAL; l++) {
    for (let c = -4; c < TOTAL + 4; c++) {
      const aqui = letra(c, l);
      if (aqui === '#' || aqui === 'H') continue;
      const [xs, zs] = [cortes(X0 + c * QUADRADO, X0), cortes(Z0 + l * QUADRADO, Z0)];
      for (let a = 0; a + 1 < xs.length; a++) {
        for (let b = 0; b + 1 < zs.length; b++) {
          const i = Math.floor(((xs[a]! + xs[a + 1]!) / 2 - X0) / PLACA);
          const j = Math.floor(((zs[b]! + zs[b + 1]!) / 2 - Z0) / PLACA);
          if (PLACAS.has(`${i},${j}`)) continue;
          // Placas trocadas ao longo dos anos nunca têm o mesmo tom.
          f.teto('forro', xs[a]!, zs[b]!, xs[a + 1]!, zs[b + 1]!, altura(aqui), acaso(i, j, 5) < 0.07 ? 0.8 : 0.94 + acaso(i, j) * 0.09);
        }
      }
    }
  }
  const h = PLACA / 2 - 0.012;
  for (const { tipo, x, z } of PLACAS.values()) {
    if (tipo !== 'torta') continue;
    const cai = 0.1 + acaso(x, z) * 0.22;
    const y = ALTURA_DO_FORRO;
    // Um lado ainda apoia no perfil e o outro escorregou.
    const u: Ponto3 = [h * 2 - cai * 0.1, -cai, 0];
    f.quadra('forro', [x - h, y - 0.005, z - h], u, [0, 0, h * 2], 0.86, [0.02, 0.02, 0.48, 0.48]);
    f.quadra('forro', [x - h + u[0], y - cai - 0.005, z - h], [0, 0.02, 0], [0, 0, h * 2], 0.7);
  }
  // Escuro acima das placas que faltam: laje, vigotas e um duto.
  const [a, b] = [X0 - 10, -X0 + 10];
  const [topo, H] = [3.55, BURACO];
  f.teto('entreforro', a, a, b, H.minZ, topo);
  f.teto('entreforro', a, H.maxZ, b, b, topo);
  f.teto('entreforro', a, H.minZ, H.minX, H.maxZ, topo);
  f.teto('entreforro', H.maxX, H.minZ, b, H.maxZ, topo);
  for (let x = X0 + 1; x < -X0; x += 2) {
    if (x > H.minX - 0.2 && x < H.maxX + 0.2) {
      f.bloco('entreforro', x - 0.07, 3.3, Z0, x + 0.07, topo, H.minZ - 0.05, 0.8);
      f.bloco('entreforro', x - 0.07, 3.3, H.maxZ + 0.05, x + 0.07, topo, -Z0, 0.8);
    } else f.bloco('entreforro', x - 0.07, 3.3, Z0, x + 0.07, topo, -Z0, 0.8);
  }
  f.bloco('laje', X0, 2.98, -15.6, -X0, 3.24, -15.1, 0.9);
  f.bloco('laje', X0, 2.98, 12.9, -X0, 3.24, 13.4, 0.9);
}

/** Vigas de gesso a 2 m do chão em toda a zona rebaixada. */
function vigas(f: Folhas): void {
  const [m, tom] = [0.14, 0.94];
  const topo = ALTURA_REBAIXADA;
  /** A ponta da viga só aparece onde ela não morre numa parede. */
  const ponta = (c: number, l: number): boolean => !fechado(c, l) && letra(c, l) !== 'b';
  for (const { coluna: c, linha: l } of quadrados('b')) {
    const [x, z] = [X0 + c * QUADRADO, Z0 + l * QUADRADO];
    if (letra(c + 1, l) === 'b') {
      const [meio, y] = [x + QUADRADO, 2.02];
      f.teto('papel', meio - m, z, meio + m, z + QUADRADO, y, tom);
      for (const s of [-1, 1]) {
        f.parede('papel', s, 0, meio + s * m, z, z + QUADRADO, y, topo, tom);
        const borda = s < 0 ? z : z + QUADRADO;
        if (ponta(c, l + s)) f.parede('papel', 0, s, borda, meio - m, meio, y, topo, tom);
        if (ponta(c + 1, l + s)) f.parede('papel', 0, s, borda, meio, meio + m, y, topo, tom);
      }
    }
    if (letra(c, l + 1) === 'b') {
      const [meio, y] = [z + QUADRADO, 2];
      f.teto('papel', x, meio - m, x + QUADRADO, meio + m, y, tom);
      for (const s of [-1, 1]) {
        f.parede('papel', 0, s, meio + s * m, x, x + QUADRADO, y, topo, tom);
        const borda = s < 0 ? x : x + QUADRADO;
        if (ponta(c + s, l)) f.parede('papel', s, 0, borda, meio - m, meio, y, topo, tom);
        if (ponta(c + s, l + 1)) f.parede('papel', s, 0, borda, meio, meio + m, y, topo, tom);
      }
    }
  }
}

/** Mureta no fim dos corredores e janela para outra sala igual a esta. */
function divisas(f: Folhas): void {
  const z = Z0 + LINHA_DO_CORREDOR * QUADRADO;
  for (const s of [-1, 1]) {
    const x = s * (-X0 - QUADRADO);
    const [a, b] = [Math.min(x, x + s * 0.18), Math.max(x, x + s * 0.18)];
    f.bloco('papel', a, 0, z, b, 1.12, z + QUADRADO);
    f.bloco('rodape', a - 0.03, 1.12, z, b + 0.03, 1.17, z + QUADRADO);
    f.bloco('papel', a, 2.35, z, b, ALTURA_DO_FORRO, z + QUADRADO);
    rodape(f, -s, 0, x, z, z + QUADRADO);
  }
  const [frente, fundo] = [Z0 + QUADRADO, Z0 + QUADRADO - 0.16];
  const [x0, x1] = [X0 + (COLUNA_DA_JANELA - 1) * QUADRADO, X0 + (COLUNA_DA_JANELA + 2) * QUADRADO];
  const { minX: a, maxX: b, minY: y0, maxY: y1 } = JANELA;
  for (const [de, ate, baixo, alto] of [[x0, a, 0, ALTURA_DO_FORRO], [b, x1, 0, ALTURA_DO_FORRO], [a, b, 0, y0], [a, b, y1, ALTURA_DO_FORRO]] as const) {
    f.parede('papel', 0, 1, frente, de, ate, baixo, alto);
    f.parede('papel', 0, -1, fundo, de, ate, baixo, alto);
  }
  rodape(f, 0, 1, frente, x0, x1);
  const s = 0.05;
  for (const x of [a, b]) f.bloco('rodape', x - s, y0 - s, fundo - 0.02, x + s, y1 + s, frente + 0.02, 1.15);
  for (const y of [y0, y1]) f.bloco('rodape', a - s, y - s, fundo - 0.02, b + s, y + s, frente + 0.03, 1.15);
  f.bloco('rodape', (a + b) / 2 - 0.02, y0, fundo + 0.05, (a + b) / 2 + 0.02, y1, frente - 0.05, 1.1);
}
const JANELA = { minX: 3.9, maxX: 6.1, minY: 0.95, maxY: 2.1 } as const;

const ANDARES_ABAIXO = 5;
export const PE_DO_ANDAR = 3.3;

/** Buraco com carpete rasgado, camadas da laje e o mesmo andar de novo, de novo, de novo. */
function buraco(f: Folhas): void {
  const { minX, maxX, minZ, maxZ } = BURACO;
  const rng = criarRng(77);
  const camadasDaLaje: readonly (readonly [Acabamento, number, number, number])[] = [
    ['carpete', 0, 0.02, 0.7], ['rodape', 0.02, 0.07, 0.8], ['laje', 0.07, 0.36, 0.85], ['entreforro', 0.36, 0.46, 0.8], ['forro', 0.46, 0.5, 0.9],
  ];
  /** Uma borda: pedaços de 40 cm que avançam sobre o vão, cada um o quanto quis quebrar. */
  function borda(nx: number, nz: number, plano: number, de: number, ate: number, y: number): void {
    const s = nx + nz;
    const [passos, avancos] = [Math.round((ate - de) / 0.4), [] as number[]];
    for (let k = 0; k < passos; k++) avancos.push(0.1 + rng() * 0.32);
    avancos.forEach((avanco, k) => {
      const [a, b] = [de + (k * (ate - de)) / passos, de + ((k + 1) * (ate - de)) / passos];
      const ponta = plano + s * avanco;
      const [p, q] = [Math.min(plano, ponta), Math.max(plano, ponta)];
      // A laje quebra antes do carpete: cada camada recua um pouco.
      camadasDaLaje.forEach(([nome, topo, fundo, tom], i) => {
        const recuo = ponta - s * Math.min(avanco - 0.02, i * 0.045 + rng() * 0.05);
        f.parede(nome, nx, nz, recuo, a, b, y - fundo, y - topo, tom);
      });
      if (nz) f.chao('carpete', a, p, b, q, y, 0.88);
      else f.chao('carpete', p, a, q, b, y, 0.88);
      for (const lado of [-1, 1]) {
        const vizinho = avancos[k + lado] ?? 0;
        if (vizinho >= avanco) continue;
        const [p2, q2] = [Math.min(plano + s * vizinho, ponta), Math.max(plano + s * vizinho, ponta)];
        f.parede('laje', nz ? lado : 0, nz ? 0 : lado, lado > 0 ? b : a, p2, q2, y - 0.36, y - 0.02, 0.8);
      }
      // Tira de carpete pendurada para dentro do vão.
      if (rng() < 0.45) {
        const [c, d] = [0.12 + rng() * 0.4, 0.05 + rng() * 0.1];
        const l = (b - a) * 0.8;
        const canto: Ponto3 = nz ? [nz > 0 ? a : b, y - c, ponta + s * d] : [ponta + s * d, y - c, nx > 0 ? b : a];
        f.quadra('carpete', canto, [nz * l, 0, -nx * l], [-nx * d, c, -nz * d], 0.72);
      }
    });
  }
  for (let k = 0; k <= ANDARES_ABAIXO; k++) {
    const y = -k * PE_DO_ANDAR;
    // Cada andar repete o vão um pouco fora do lugar.
    const [dx, dz] = k ? [(acaso(k, 1) - 0.5) * 1.1, (acaso(k, 2) - 0.5) * 0.9] : [0, 0];
    const [x0, x1, z0, z1] = [minX + dx, maxX + dx, minZ + dz, maxZ + dz];
    borda(1, 0, x0, z0, z1, y);
    borda(-1, 0, x1, z0, z1, y);
    borda(0, 1, z0, x0, x1, y);
    borda(0, -1, z1, x0, x1, y);
    if (!k) continue;
    const [ax, bx, az, bz] = [x0 - 3, x1 + 3, z0 - 3, z1 + 3];
    f.chao('carpete', ax, az, bx, z0, y);
    f.chao('carpete', ax, z1, bx, bz, y);
    f.chao('carpete', ax, z0, x0, z1, y);
    f.chao('carpete', x1, z0, bx, z1, y);
    const topo = y + ALTURA_DO_FORRO;
    for (const s of [-1, 1]) {
      f.parede('papel', s, 0, s > 0 ? ax : bx, az, bz, y, topo + 0.5);
      f.parede('papel', 0, s, s > 0 ? az : bz, ax, bx, y, topo + 0.5);
      rodape(f, s, 0, s > 0 ? ax : bx, az, bz);
      // A mesma passagem escura em todos os andares.
      f.parede('entreforro', s, 0, (s > 0 ? ax : bx) + s * 0.01, (az + bz) / 2 - 0.7, (az + bz) / 2 + 0.7, y, y + 2.1, 0.12);
    }
    const [px, pz] = [bx - 1.6, az + 1.2];
    f.bloco('papel', px - 0.4, y, pz - 0.4, px + 0.4, topo, pz + 0.4);
  }
  f.chao('entreforro', minX - 5, minZ - 5, maxX + 5, maxZ + 5, -(ANDARES_ABAIXO + 1) * PE_DO_ANDAR, 0.03);

  // Em cima: a borda do forro aberto e o mezanino.
  for (const s of [1, -1]) {
    for (const [n, tom] of [[s, 0.9], [-s, 0.5]] as const) {
      f.parede('laje', n, 0, s > 0 ? minX : maxX, minZ, maxZ, ALTURA_DO_FORRO, 3.6, tom);
      f.parede('laje', 0, n, s > 0 ? minZ : maxZ, minX, maxX, ALTURA_DO_FORRO, 3.6, tom);
    }
  }
  f.bloco('laje', minX, 3.8, minZ - 1.7, maxX, 4.05, minZ + 0.1, 0.95);
  f.chao('carpete', minX, minZ - 1.7, maxX, minZ + 0.1, 4.06);
  f.parede('papel', 0, 1, minZ - 1.7, minX, -1.2, 4.06, 6.9);
  f.parede('rodape', 0, 1, minZ - 1.68, minX, -1.2, 4.06, 4.17);
}

/** Tiras de papel que soltaram do alto e enrolaram, com o gesso aparecendo atrás. */
function tirasSoltas(f: Folhas): void {
  const rng = criarRng(41);
  const livres = quadrados('.').filter(({ centro: { x, z } }) => PORTAS.every((p) => Math.hypot(p.x - x, p.z - z) > 3));
  for (let feitas = 0, k = 0; feitas < 22 && k < 600; k++) {
    const { coluna: c, linha: l, centro } = livres[Math.floor(rng() * livres.length)]!;
    const [dc, dl] = LADOS[Math.floor(rng() * 4)]!;
    if (!fechado(c + dc, l + dl)) continue;
    feitas++;
    const [nx, nz] = [-dc, -dl];
    const [w, h] = [0.22 + rng() * 0.24, 0.5 + rng() * 0.8];
    // Alinhada à junta das tiras de 60 cm.
    const ao = Math.round((nz ? centro.x : centro.z) / 0.6) * 0.6;
    const plano = (nz ? centro.z : centro.x) + (dc + dl) * (QUADRADO / 2) + (nx + nz) * 0.006;
    f.parede('laje', nx, nz, plano, ao, ao + w, ALTURA_DO_FORRO - h, ALTURA_DO_FORRO, 1.35);
    let [y, solta] = [ALTURA_DO_FORRO - h, 0];
    for (let i = 0; i < 5; i++) {
      const a = 0.25 + i * 0.55;
      const [sobe, sai] = [Math.cos(a) * h * 0.16, Math.sin(a) * h * 0.16];
      const p = plano + (nx + nz) * (solta + 0.004);
      const canto: Ponto3 = nz ? [nz > 0 ? ao : ao + w, y, p] : [p, y, nx > 0 ? ao + w : ao];
      f.quadra('papel', canto, [nz * w, 0, -nx * w], [nx * sai, sobe, nz * sai], 0.9);
      // O avesso, cru.
      f.quadra('laje', canto, [nx * sai, sobe, nz * sai], [nz * w, 0, -nx * w], 1.25);
      y += sobe;
      solta += sai;
    }
  }
}

/** Chão gasto onde se passa e sombra junto dos móveis: 0,5 é o carpete comum. */
function criarUsoDoChao() {
  const grade = criarGrade(LIMITES, CAIXAS_FIXAS);
  const { nascimento, monitor, disjuntores, telefone, portaAmarela, lembranca, saida, surgimentos } = PONTOS;
  const trechos: [number, number, number, number][] = [];
  for (const [de, para] of [
    [nascimento, monitor], [monitor, saida], [monitor, disjuntores[0]], [monitor, disjuntores[1]], [monitor, disjuntores[2]],
    [nascimento, telefone], [telefone, portaAmarela], [disjuntores[1], lembranca], [surgimentos[0], surgimentos[1]], [surgimentos[2], surgimentos[3]],
  ] as const) {
    let atual = de as { x: number; z: number };
    for (const p of acharCaminho(grade, de, para) ?? []) {
      trechos.push([atual.x, atual.z, p.x, p.z]);
      atual = p;
    }
  }
  return (x: number, z: number): number => {
    let sombra = 0;
    for (const c of CAIXAS_DOS_MOVEIS) {
      if (x < c.minX - 0.45 || x > c.maxX + 0.45 || z < c.minZ - 0.45 || z > c.maxZ + 0.45) continue;
      const d = Math.hypot(Math.max(c.minX - x, 0, x - c.maxX), Math.max(c.minZ - z, 0, z - c.maxZ));
      sombra = Math.max(sombra, 1 - d / 0.45);
    }
    if (sombra > 0) return 0.5 - sombra * 0.45;
    let perto = 9;
    for (const [ax, az, bx, bz] of trechos) {
      if (x < Math.min(ax, bx) - 0.8 || x > Math.max(ax, bx) + 0.8 || z < Math.min(az, bz) - 0.8 || z > Math.max(az, bz) + 0.8) continue;
      const [dx, dz] = [bx - ax, bz - az];
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      perto = Math.min(perto, Math.hypot(ax + dx * t - x, az + dz * t - z));
    }
    return 0.5 + Math.max(0, 1 - perto / 0.8) * (0.3 + acaso(Math.floor(x * 1.5), Math.floor(z * 1.5)) * 0.2);
  };
}

/** Aberto para a luz: paredes, pilares e a parede fina da janela fazem sombra. */
function abertoParaLuz(x: number, z: number): boolean {
  const l = letra(colunaDe(x), linhaDe(z));
  if (l === '#') return false;
  const divisa = Z0 + QUADRADO;
  if (l === ',' && z > divisa - 0.34 && z < divisa) return x > JANELA.minX && x < JANELA.maxX;
  if (l !== 'P') return true;
  const m = LADO_DO_PILAR / 2;
  const [cx, cz] = [X0 + (colunaDe(x) + 0.5) * QUADRADO, Z0 + (linhaDe(z) + 0.5) * QUADRADO];
  return Math.abs(x - cx) > m || Math.abs(z - cz) > m;
}

/** Céu de fim de tarde de verão, onde devia haver outro andar. */
function ceu() {
  const t = 256;
  const nuvem = camadas(t, 4, 4, 5, 301);
  const dados = new Uint8Array(t * t * 4);
  for (let i = 0; i < t * t; i++) {
    const n = Math.min(1, Math.max(0, (nuvem[i]! - 0.5) * 5));
    dados.set([70 + n * 180, 138 + n * 112, 214 + n * 40, 255], i * 4);
  }
  const mapa = new THREE.DataTexture(dados, t, t);
  mapa.wrapS = mapa.wrapT = THREE.RepeatWrapping;
  mapa.magFilter = THREE.LinearFilter;
  mapa.minFilter = THREE.LinearMipmapLinearFilter;
  mapa.generateMipmaps = true;
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.needsUpdate = true;
  const g = new THREE.SphereGeometry(60, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const [p, uv] = [g.getAttribute('position'), g.getAttribute('uv')];
  // Nuvens numa camada plana: diminuem para o horizonte, como no céu de verdade.
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (p.getY(i) + 22) / 3.2, p.getZ(i) / (p.getY(i) + 22) / 3.2);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: mapa, side: THREE.BackSide, fog: false }));
  m.position.set((BURACO.minX + BURACO.maxX) / 2, 3.56, (BURACO.minZ + BURACO.maxZ) / 2);
  return m;
}

/** O Olho que só a câmera fotográfica enxerga (camada 1). */
function olho(): THREE.Mesh {
  const forma: number[] = [];
  const cores: number[] = [];
  const disco = (rx: number, ry: number, z: number, cor: string, ponta = 1): void => {
    const c = new THREE.Color(cor);
    const p = (a: number) => [Math.cos(a) * rx, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** ponta * ry, z];
    for (let i = 0; i < 40; i++) {
      forma.push(0, 0, z, ...p((i / 40) * Math.PI * 2), ...p(((i + 1) / 40) * Math.PI * 2));
      for (let k = 0; k < 3; k++) cores.push(c.r, c.g, c.b);
    }
  };
  disco(3.5, 1.95, 0, '#1b1a22', 1.5);
  disco(3.25, 1.7, 0.03, '#f1ead9', 1.5);
  disco(1.5, 1.5, 0.06, '#5f4d17');
  disco(1.36, 1.36, 0.09, '#c8a83a');
  disco(0.62, 0.62, 0.12, '#07060a');
  disco(0.2, 0.2, 0.15, '#ffffff');
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(forma, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  m.name = 'olho';
  m.layers.set(1);
  m.frustumCulled = false;
  return m;
}

function luminarias() {
  const { aro, vidro, brilho } = pecasDaLuminaria();
  const aros = new THREE.InstancedMesh(aro, fosco('#d9d2b4', { roughness: 0.4 }), LUMINARIAS.length);
  const vidros = new THREE.InstancedMesh(vidro, brilho, LUMINARIAS.length);
  const lugar = new THREE.Object3D();
  LUMINARIAS.forEach((l, i) => {
    lugar.position.set(l.x, l.y - 0.012, l.z);
    lugar.rotation.set(0, l.deitada ? Math.PI / 2 : 0, 0);
    // As ruins estão meio soltas do forro.
    if (l.ruim) lugar.rotateX(0.035);
    lugar.updateMatrix();
    aros.setMatrixAt(i, lugar.matrix);
    vidros.setMatrixAt(i, lugar.matrix);
    vidros.setColorAt(i, new THREE.Color(1, 1, 1));
  });
  return { aros, vidros };
}

function materiais(): Record<Acabamento, THREE.MeshStandardMaterial> {
  const v = { vertexColors: true };
  return {
    papel: desgastar(papelDeChevron(v), { sujeira: 0.85, bolhas: 0.5 }),
    carpete: desgastar(acabado('carpete', { ...v, color: '#ebe6d8' }), { umido: 0.95 }),
    carpeteEscuro: desgastar(acabado('carpete', { ...v, color: '#b9bd9c' }), { umido: 0.8 }),
    forro: desgastar(acabado('forro', v), { goteira: 1 }),
    rodape: desgastar(acabado('madeira', { ...v, color: '#a08a55' }), { sujeira: 0.4 }),
    laje: new THREE.MeshStandardMaterial({ ...v, color: '#857f70', roughness: 0.95 }),
    entreforro: new THREE.MeshStandardMaterial({ ...v, color: '#6b6047', roughness: 1 }),
  };
}

const VISTA = 35;
const LUZES_PERTO = 2;

export function* criarArquitetura() {
  const grupo = new THREE.Group();
  const f = criarFolhas();
  for (const parte of [paredes, pilares, pisos, forro, vigas, divisas, buraco, tirasSoltas]) {
    parte(f);
    yield;
  }
  const { minX, maxX, minZ, maxZ } = BURACO;
  const mapa = yield* criarMapaDeLuz(
    { min: X0 - 8, lado: 64, porMetro: 3, aberto: abertoParaLuz, claraboia: [minX - 2, minZ - 2.2, maxX + 2, maxZ + 2] },
    LUMINARIAS,
    criarUsoDoChao(),
  );
  yield;
  const prontos = materiais();
  yield;
  for (const m of Object.values(prontos)) iluminarPorMapa(m, mapa.luz);
  // Presa a um material, a textura do mapa é liberada junto com a cena.
  Object.assign(prontos.laje, { mapaDaLuz: mapa.luz.mapaDaLuz.value });
  const pedacos = f.construir(prontos);
  yield;

  const { aros, vidros } = luminarias();
  iluminarPorMapa(aros.material as THREE.MeshStandardMaterial, mapa.luz);
  const furos = [...PLACAS.values()].filter((p) => p.tipo === 'grelha');
  const grelhas = new THREE.InstancedMesh(geometriaDaGrelha(), iluminarPorMapa(fosco('#cfc6a4', { roughness: 0.45, metalness: 0.2 }), mapa.luz), furos.length);
  furos.forEach((p, i) => grelhas.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, ALTURA_DO_FORRO, p.z)));
  const abobada = ceu();
  const segredo = olho();
  yield;
  // Para o que não lê o mapa de luz (e para a Sala dos Fundos).
  const ambiente = new THREE.HemisphereLight('#c9b26a', '#d6bd78', 0.9);
  const perto = Array.from({ length: LUZES_PERTO }, () => ({ luz: new THREE.PointLight('#fff3d2', 0, 7, 2), dona: -1 }));
  grupo.add(...pedacos, aros, vidros, grelhas, abobada, segredo, ambiente, ...perto.map((p) => p.luz));

  const brilhos = new Float32Array(LUMINARIAS.length);
  const cor = new THREE.Color();

  /** Cada lâmpada escorrega até o brilho novo: baixa e volta uma vez, nunca pisca. */
  const abafado = new Float32Array(LUMINARIAS.length).fill(1);
  function abafar(i: number, { entidade, presenca, zona }: Andar2): number {
    const alvo = zona === 'fora' ? abafarPerto(LUMINARIAS[i]!, entidade.pos, presenca) : 1;
    const falta = alvo - abafado[i]!;
    abafado[i] = Math.abs(falta) < 0.051 ? alvo : abafado[i]! + Math.sign(falta) * 0.05;
    return abafado[i]!;
  }

  function acender(andar: Andar2): void {
    const { relogio, apagados } = andar;
    for (let i = 0; i < brilhos.length; i++) brilhos[i] = brilhoDaLampada(LUMINARIAS[i]!, i, relogio, apagados) * abafar(i, andar);
    if (!mapa.compor(brilhos)) return;
    for (let i = 0; i < brilhos.length; i++) {
      const b = brilhos[i]!;
      vidros.setColorAt(i, cor.setRGB(0.03 + 1.62 * b, 0.028 + 1.56 * b, 0.022 + 1.36 * b));
    }
    vidros.instanceColor!.needsUpdate = true;
    const sul = apagados[1] ? 0.06 : 1;
    mapa.luz.luzDeBaixo.value = 0.75 * sul;
    // O céu é de fora: escurece com o setor, mas nunca some.
    mapa.luz.luzDeCima.value = 0.16 + 0.6 * sul;
    (abobada.material as THREE.MeshBasicMaterial).color.setScalar(0.28 + 0.62 * sul);
  }

  /** As lâmpadas mais próximas dão brilho e relevo; trocam apagando antes, sem tranco. */
  function acompanhar(dt: number, x: number, z: number): void {
    for (const p of perto) {
      let melhor = -1;
      let menor = 49;
      for (let i = 0; i < LUMINARIAS.length; i++) {
        const d = (LUMINARIAS[i]!.x - x) ** 2 + (LUMINARIAS[i]!.z - z) ** 2;
        if (d >= menor || (p === perto[0] ? perto[1] : perto[0])!.dona === i) continue;
        menor = d;
        melhor = i;
      }
      const ficou = p.dona === melhor;
      const alvo = ficou && melhor >= 0 ? 2.2 * brilhos[melhor]! : 0;
      p.luz.intensity += (alvo - p.luz.intensity) * Math.min(1, dt * 6);
      if (ficou || p.luz.intensity > 0.05) continue;
      p.dona = melhor;
      if (melhor >= 0) p.luz.position.set(LUMINARIAS[melhor]!.x, LUMINARIAS[melhor]!.y - 0.35, LUMINARIAS[melhor]!.z);
    }
  }

  /** O Olho fica onde a abertura deixa ver, seja qual for a borda em que se está. */
  const [cx, cz] = [(minX + maxX) / 2, (minZ + maxZ) / 2];
  function mirarOlho(x: number, z: number): void {
    const beira = Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ));
    const ate = Math.hypot(cx - x, cz - z) || 1;
    const subida = Math.min(1.1, (0.9 * (ALTURA_DO_FORRO - 1.65)) / Math.max(beira, 0.4));
    const longe = 24 / Math.hypot(1, subida);
    segredo.position.set(x + ((cx - x) / ate) * longe, 1.65 + subida * longe, z + ((cz - z) / ate) * longe);
    segredo.lookAt(x, 1.65, z);
  }

  const nosFundos = (x: number): boolean => x > 100;
  let luzAqui = 0;
  return {
    grupo,
    luz: mapa.luz,
    /** Quanta luz há onde o jogador está, amaciada (0 a cerca de 1,5). */
    luzNoJogador: () => luzAqui,
    atualizar(dt: number, _tempo: number, andar: Andar2): void {
      const { x, z } = andar.jogador.pos;
      const fundos = nosFundos(x);
      acender(andar);
      acompanhar(dt, x, z);
      if (!fundos) mirarOlho(x, z);
      const alvo = fundos ? 1 : mapa.luzEm(x, z);
      luzAqui += (alvo - luzAqui) * Math.min(1, dt * 5);
      ambiente.intensity = fundos ? 0.9 : 0.04 + 0.7 * Math.min(1, luzAqui);
      for (const m of pedacos) {
        const e = m.geometry.boundingSphere!;
        m.visible = !fundos && Math.hypot(e.center.x - x, e.center.z - z) - e.radius < VISTA;
      }
      aros.visible = vidros.visible = grelhas.visible = abobada.visible = !fundos;
    },
  };
}
