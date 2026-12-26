import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarRng } from '../../core/rng';
import { iluminarGrupo, type LuzDoAndar } from '../../render/desgaste';
import { criarObra, type Canto } from '../../render/obra';
import { textura } from '../../render/texturas';
import { PE_DO_ANDAR, PLACAS_FALTANDO } from './cena-arquitetura';
import { ALTURA_DO_FORRO, BURACO, LIMITES } from './layout';
import { MEDIDAS, MOVEIS, type Movel } from './mobilia';

const CARVALHO = '#9a7444';
const ESCURO = '#5e4226';
/** Estofados de liquidação: bege, malva e verde-água desbotados. */
const PANOS = ['#a08d6a', '#8d6f6c', '#71857c'] as const;
const pano = (m: Movel): string => PANOS[m.variante % PANOS.length]!;
const CRU = '#c9bd98';
const METAL = '#8f8b7e';

/** Cadeira de escola em metal e madeira; o assento fica a 45 cm. */
function cadeira(c: Canto): void {
  c.caixa(0.42, 0.03, 0.4, '#a97e49', 0, 0.45, 0, 'madeira');
  c.caixa(0.4, 0.2, 0.022, '#a97e49', 0, 0.76, -0.19, 'madeira', [-0.12, 0, 0]);
  for (const s of [-1, 1]) {
    c.caixa(0.026, 0.46, 0.026, '#6a6355', s * 0.18, 0.225, 0.17, 'madeira', [-0.06, 0, 0]);
    c.caixa(0.026, 0.9, 0.026, '#6a6355', s * 0.18, 0.44, -0.18, 'madeira', [-0.05, 0, 0]);
    c.caixa(0.02, 0.02, 0.36, '#6a6355', s * 0.18, 0.2, 0, 'madeira');
  }
}

function estofado(c: Canto, m: Movel, largura: number, lugares: number): void {
  const cor = pano(m);
  const funda = new THREE.Color(cor).multiplyScalar(0.78);
  const vao = largura - 0.36;
  c.caixa(largura - 0.06, 0.24, 0.82, funda, 0, 0.2, 0, 'estofado');
  c.caixa(largura - 0.1, 0.55, 0.2, cor, 0, 0.55, -0.34, 'estofado', [-0.14, 0, 0]);
  for (const s of [-1, 1]) {
    c.caixa(0.18, 0.42, 0.84, cor, s * (largura / 2 - 0.09), 0.36, 0.01, 'estofado');
    c.cil(0.1, 0.1, 0.84, cor, s * (largura / 2 - 0.1), 0.57, 0.01, 'estofado', [Math.PI / 2, 0, 0]);
    for (const z of [-0.34, 0.36]) c.caixa(0.06, 0.09, 0.06, ESCURO, s * (largura / 2 - 0.12), 0.045, z, 'madeira');
  }
  const l = vao / lugares;
  for (let i = 0; i < lugares; i++) {
    const x = -vao / 2 + l * (i + 0.5);
    // Um assento afundou e uma almofada escorregou.
    const cedeu = (i + m.variante) % 3 === 0;
    c.caixa(l - 0.02, 0.17, 0.6, cor, x, cedeu ? 0.36 : 0.4, 0.07, 'estofado', [cedeu ? 0.05 : 0, 0, cedeu ? 0.05 : 0]);
    c.caixa(l - 0.04, 0.4, 0.16, cor, x, 0.64, -0.2, 'estofado', [-0.2, 0, cedeu ? 0.12 : 0]);
  }
  c.cil(0.13, 0.13, 0.004, new THREE.Color(cor).multiplyScalar(0.5), vao * 0.2, 0.487, 0.12, 'estofado');
}

function gaveteiro(c: Canto, l: number, a: number, p: number, y: number, gavetas: number, cor: string, giro = 0): void {
  const g: [number, number, number] = [0, giro, 0];
  c.caixa(l, a, p, cor, 0, y + a / 2, 0, 'madeira', g);
  const h = (a - 0.08) / gavetas;
  for (let i = 0; i < gavetas; i++) {
    const [s, k] = [Math.sin(giro), Math.cos(giro)];
    const [yy, z] = [y + 0.04 + h * (i + 0.5), p / 2 + 0.006];
    c.caixa(l - 0.06, h - 0.03, 0.02, new THREE.Color(cor).multiplyScalar(1.18), s * z, yy, k * z, 'madeira', g);
    for (const d of l > 0.8 ? [-l / 4, l / 4] : [0]) c.bola(0.017, '#b59a55', k * d + s * (z + 0.022), yy, k * (z + 0.022) - s * d);
  }
}

function televisor(c: Canto, x: number, y: number, z: number, giro: number): void {
  const [s, k] = [Math.sin(giro), Math.cos(giro)];
  const g: [number, number, number] = [0, giro, 0];
  c.caixa(0.54, 0.44, 0.38, '#3a342c', x, y + 0.22, z, 'liso', g);
  c.caixa(0.42, 0.32, 0.02, '#15181a', x + s * 0.195 - k * 0.04, y + 0.24, z + k * 0.195 + s * 0.04, 'liso', g);
  for (const dy of [0.3, 0.22]) c.bola(0.018, '#b8ad92', x + s * 0.2 + k * 0.22, y + dy, z + k * 0.2 - s * 0.22);
}

function luminariaDePe(c: Canto, torta: number): void {
  c.cil(0.15, 0.17, 0.03, '#a48a4e', 0, 0.015, 0);
  c.cil(0.013, 0.013, 1.35, '#a48a4e', 0, 0.7, 0);
  c.cil(0.11, 0.2, 0.27, CRU, torta * 0.03, 1.47, 0, 'estofado', [0, 0, torta]);
  c.cil(0.002, 0.002, 0.2, METAL, 0.06, 1.25, 0.04);
}

const DESENHOS: Record<Movel['tipo'], (c: Canto, m: Movel) => void> = {
  sofa: (c, m) => estofado(c, m, 2, 3),
  poltrona: (c, m) => estofado(c, m, 0.95, 1),
  luminaria: (c, m) => luminariaDePe(c, m.variante ? 0.22 : 0.04),
  criados: (c, m) => {
    [0.02, -0.16, 0.24].forEach((giro, i) => gaveteiro(c, 0.44 - i * 0.02, 0.53, 0.36, i * 0.54, 2, i === m.variante ? ESCURO : CARVALHO, giro));
    c.caixa(0.2, 0.05, 0.14, '#7a4b46', 0.02, 1.645, 0, 'estofado', [0, 0.6, 0]);
  },
  mesa: (c, m) => {
    c.caixa(1.4, 0.035, 0.7, '#a58a5c', 0, 0.735, 0, 'madeira');
    c.caixa(1.3, 0.4, 0.02, '#8d7348', 0, 0.5, -0.3, 'madeira');
    c.caixa(0.03, 0.72, 0.64, '#8d7348', -0.66, 0.36, 0, 'madeira');
    for (let i = 0; i < 3; i++) c.caixa(0.36, 0.2, i === 1 && m.variante ? 0.72 : 0.6, i % 2 ? '#9c8255' : '#94794b', 0.48, 0.14 + i * 0.225, 0.01, 'madeira');
    for (let i = 0; i < 3; i++) c.caixa(0.14, 0.012, 0.012, METAL, 0.48, 0.14 + i * 0.225, i === 1 && m.variante ? 0.38 : 0.32);
    // Pilha de listas, caneca e um teclado sem computador.
    c.caixa(0.3, 0.07, 0.22, '#c7b98a', -0.4, 0.79, -0.08, 'liso', [0, 0.3, 0]);
    c.caixa(0.28, 0.04, 0.21, '#b8a468', -0.39, 0.845, -0.07, 'liso', [0, 0.05, 0]);
    c.caixa(0.44, 0.028, 0.16, '#c6bfa8', 0.06, 0.767, 0.12, 'liso', [0, -0.12, 0]);
    c.caixa(0.4, 0.012, 0.11, '#a59d86', 0.06, 0.786, 0.12, 'liso', [0, -0.12, 0]);
    c.cil(0.04, 0.036, 0.09, '#7d8f86', 0.4, 0.797, -0.12);
  },
  colchaoEmPe: (c) => {
    c.caixa(1.38, 1.88, 0.22, '#c2b48d', 0, 0.94, -0.06, 'estofado', [-0.13, 0, 0]);
    for (const x of [-0.42, 0, 0.42]) c.caixa(0.05, 1.8, 0.012, '#8a8f86', x, 0.95, 0.055, 'estofado', [-0.13, 0, 0]);
    c.cil(0.24, 0.24, 0.006, '#8b7443', 0.25, 0.7, 0.09, 'estofado', [Math.PI / 2 - 0.13, 0, 0]);
  },
  colchao: (c) => {
    c.caixa(1.38, 0.2, 1.88, '#c2b48d', 0, 0.11, 0, 'estofado', [0, 0.02, 0]);
    for (const x of [-0.42, 0, 0.42]) c.caixa(0.05, 0.006, 1.8, '#8a8f86', x, 0.213, 0, 'estofado');
    c.cil(0.3, 0.3, 0.006, '#8b7443', -0.2, 0.214, 0.35, 'estofado');
    c.caixa(0.5, 0.1, 0.34, '#d2c7a4', 0.25, 0.26, -0.7, 'estofado', [0, 0.35, 0]);
  },
  comoda: (c, m) => {
    gaveteiro(c, 1.06, 0.82, 0.46, 0, 4, m.variante ? ESCURO : CARVALHO);
    televisor(c, -0.12, 0.82, 0, m.variante ? 0.16 : -0.1);
    c.cil(0.05, 0.07, 0.2, '#71857c', 0.38, 0.92, 0.05);
  },
  torre: (c, m) => {
    // O marco do nordeste: a loja inteira empilhada até quase o forro.
    gaveteiro(c, 1.1, 0.8, 0.5, 0, 4, CARVALHO, 0.05);
    const emCima = { ...m, tipo: 'poltrona' } as const;
    const comGiro = (dx: number, dy: number, dz: number, giro: readonly [number, number, number]): Canto => {
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro));
      const p = new THREE.Vector3();
      const peca: Canto['peca'] = (g, cor, x, y, z, balde, g2) => {
        if (g2) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...g2)));
        g.translate(x, y, z).applyQuaternion(q);
        p.set(dx, dy, dz);
        c.peca(g, cor, p.x, p.y, p.z, balde);
      };
      return {
        peca,
        caixa: (l, a, f, cor, x, y, z, balde, g2) => peca(new THREE.BoxGeometry(l, a, f), cor, x, y, z, balde, g2),
        cil: (r1, r2, a, cor, x, y, z, balde, g2) => peca(new THREE.CylinderGeometry(r1, r2, a, 10), cor, x, y, z, balde, g2),
        bola: (r, cor, x, y, z, balde) => peca(new THREE.SphereGeometry(r, 7, 5), cor, x, y, z, balde),
      };
    };
    estofado(comGiro(0, 1.62, 0.05, [Math.PI, 0.3, 0.1]), emCima, 0.95, 1);
    gaveteiro(comGiro(0.05, 1.64, 0.02, [0.06, -0.4, 0.05]), 0.46, 0.5, 0.38, 0, 2, ESCURO);
    cadeira(comGiro(-0.1, 2.55, 0.1, [2.7, 0.5, 0.2]));
    luminariaDePe(comGiro(0.62, 0, 0.45, [-0.18, 0, 0.12]), 0.3);
    televisor(c, -0.35, 0, 0.45, 0.3);
    televisor(c, 0.3, 0, 0.47, -0.2);
  },
  cadeira: (c) => cadeira(c),
  // Desenhadas por instância, junto com as do buraco.
  pilha: () => {},
  cadeiraNaParede: () => {},
  batente: (c) => {
    for (const s of [-1, 1]) {
      c.caixa(0.12, 2.12, 0.14, '#8a6f3f', s * 0.67, 1.06, 0, 'madeira');
      c.caixa(0.2, 0.03, 0.3, '#8a6f3f', s * 0.67, 0.015, 0, 'madeira');
    }
    c.caixa(1.46, 0.12, 0.14, '#8a6f3f', 0, 2.14, 0, 'madeira');
    for (const y of [0.35, 1.1, 1.85]) c.caixa(0.012, 0.1, 0.05, '#b59a55', -0.604, y, 0.03);
  },
  degraus: (c) => {
    // Quatro degraus carpetados que acabam na parede.
    const [l, p] = MEDIDAS.degraus;
    for (let i = 0; i < 4; i++) {
      const fundo = p - i * 0.45;
      c.caixa(l, 0.2, fundo, i % 2 ? '#8d7c4c' : '#94834f', 0, 0.1 + i * 0.2, -(p - fundo) / 2, 'estofado');
      c.caixa(l, 0.02, 0.04, METAL, 0, 0.2 + i * 0.2, -(p - fundo) / 2 + fundo / 2 - 0.02);
    }
  },
  divisoria: (c) => {
    // Meia parede de escritório escorregando pela parede de verdade.
    const g: [number, number, number] = [-0.3, 0, 0.03];
    c.caixa(1.7, 1.9, 0.06, '#b5a05c', 0, 0.94, 0, 'estofado', g);
    for (const s of [-1, 1]) c.caixa(0.05, 1.94, 0.08, METAL, s * 0.86, 0.94 + s * 0.026, 0, 'liso', g);
    c.caixa(1.76, 0.05, 0.08, METAL, -0.03, 1.87, -0.29, 'liso', g);
  },
};

/** Porta comum de madeira, com batente, a partir do canto dado. */
function porta(c: Canto, cor: string, giro = 0): void {
  for (const s of [-1, 1]) c.caixa(0.09, 2.1, 0.14, '#8a6f3f', s * 0.485, 1.05, 0, 'madeira');
  c.caixa(1.06, 0.09, 0.14, '#8a6f3f', 0, 2.145, 0, 'madeira');
  const [s, k] = [Math.sin(giro), Math.cos(giro)];
  const g: [number, number, number] = [0, -giro, 0];
  const na = (x: number, y: number, z: number, l: number, a: number, p: number, tom: number): void =>
    c.caixa(l, a, p, new THREE.Color(cor).multiplyScalar(tom), -0.43 + k * x - s * z, y, s * x + k * z, 'madeira', g);
  na(0.43, 1.04, 0, 0.86, 2.04, 0.045, 1);
  for (const x of [0.24, 0.62]) for (const [y, a] of [[0.5, 0.7], [1.45, 0.95]] as const) na(x, y, 0.024, 0.28, a, 0.012, 0.8);
  c.bola(0.035, '#b59a55', -0.43 + k * 0.78 - s * 0.06, 1.0, s * 0.78 + k * 0.06);
}

function tomada(c: Canto, x: number, y: number, z: number, giro = 0): void {
  const g: [number, number, number] = [0, 0, giro];
  c.caixa(0.075, 0.12, 0.012, '#d8cba0', x, y, z, 'liso', g);
  for (const s of [-1, 1]) for (const d of [-0.01, 0.01]) c.caixa(0.004, 0.014, 0.004, '#2a2415', x + d * Math.cos(giro) - s * 0.027 * Math.sin(giro), y + s * 0.027 * Math.cos(giro) + d * Math.sin(giro), z + 0.007, 'liso', g);
}

/** Coisas que um prédio de verdade não teria. */
function absurdos(em: ReturnType<typeof criarObra>['em']): void {
  const leste = Math.PI / 2;
  // Porta a 1,1 m do chão, sem escada.
  porta(em(LIMITES.minX + 2.02, 7, leste, 1.1), '#a0683c');
  // Porta pequena demais e porta deitada junto do teto.
  const mini = em(21.98, -8, -leste, 0.12);
  mini.caixa(0.4, 0.62, 0.03, '#8b5a34', 0, 0.31, 0, 'madeira');
  mini.caixa(0.5, 0.05, 0.05, '#8a6f3f', 0, 0.645, 0, 'madeira');
  for (const s of [-1, 1]) mini.caixa(0.05, 0.64, 0.05, '#8a6f3f', s * 0.225, 0.32, 0, 'madeira');
  mini.bola(0.02, '#b59a55', 0.14, 0.3, 0.03);
  // Tomadas onde ninguém alcança, e sete onde bastava uma.
  const parede = em(-9.985, -16.6, leste);
  for (const [i, y] of [1.9, 1.74, 2.05, 1.86, 2.2, 1.7, 2.02].entries()) tomada(parede, i * 0.17 - 0.5, y, 0, (i * 1.7) % 1.2);
  tomada(em(-3, 11.41), 0, 1.5, 0, 0.5);
  tomada(em(15.41, -19, leste), 0, 2.45, 0);
  tomada(em(-5.6, 13.0), 0, 0.02, 0);
  tomada(em(5, 15.985, Math.PI), 0, 0.34, 0);
  tomada(em(-21.985, 16.5, leste), 0, 2.6, 0, Math.PI / 2);
  // Interruptores em fila, a 20 cm do chão.
  const fila = em(-7.985, 9.5, leste);
  for (let i = 0; i < 5; i++) {
    fila.caixa(0.075, 0.12, 0.012, '#d8cba0', i * 0.1, 0.24, 0);
    fila.caixa(0.018, 0.034, 0.02, '#c3b588', i * 0.1, 0.24 + (i % 2) * 0.006, 0.008);
  }
}

/** Mezanino com alguém parado, a porta solta no céu e o guarda-corpo de improviso. */
function volta(em: ReturnType<typeof criarObra>['em']): void {
  const { minX, maxX, minZ, maxZ } = BURACO;
  const alto = em(0, minZ, 0, 4.06);
  for (let x = minX + 0.1; x <= maxX; x += 0.65) alto.cil(0.014, 0.014, 0.95, '#4c4638', x, 0.475, 0);
  for (const y of [0.5, 0.95]) alto.caixa(maxX - minX, 0.035, 0.035, '#4c4638', 0, y, 0);
  // Só o contorno de uma pessoa: braços caídos, cabeça um pouco de lado.
  const vulto = em(-2.3, minZ - 0.55, 0.12, 4.06);
  const preto = '#090807';
  for (const s of [-1, 1]) {
    vulto.cil(0.075, 0.055, 0.86, preto, s * 0.095, 0.43, 0);
    vulto.cil(0.05, 0.038, 0.72, preto, s * 0.245, 1.08, 0.01, 'liso', [0, 0, s * 0.07]);
    vulto.bola(0.075, preto, s * 0.2, 1.42, 0);
  }
  vulto.cil(0.21, 0.155, 0.6, preto, 0, 1.13, 0);
  vulto.cil(0.05, 0.06, 0.13, preto, 0.005, 1.5, 0);
  vulto.bola(0.115, preto, 0.02, 1.66, 0.01);

  porta(em(1.6, 3.4, 0.5, 9.5), '#8d3f34', 0.7);
  // Um pedaço de piso ficou preso na soleira.
  em(1.6, 3.4, 0.5, 9.5).caixa(1.5, 0.12, 0.9, '#6b6047', 0, -0.06, 0.1, 'madeira');

  const pau = '#a88452';
  const cerca = (l: number, x: number, z: number, giro: number): void => {
    const c = em(x, z, giro);
    const postes = Math.round(l / 1.6);
    for (let i = 0; i <= postes; i++) {
      const p = -l / 2 + (i * l) / postes;
      c.caixa(0.07, 0.88, 0.05, pau, p, 0.44, 0.03, 'madeira', [0, 0, Math.sin(i * 2.3 + x) * 0.05]);
      if (i < postes) {
        const vao = l / postes;
        c.caixa(vao + 0.16, 0.1, 0.025, i % 3 ? pau : '#8b6a3d', p + vao / 2, 0.82 + Math.sin(i * 1.7 + z) * 0.03, 0.065, 'madeira', [0, 0, Math.sin(i * 3.1 + z) * 0.05]);
        if (i % 2 === 0) c.caixa(vao + 0.12, 0.08, 0.025, '#b8955f', p + vao / 2, 0.42, 0.065, 'madeira', [0, 0, Math.cos(i * 2.7 + x) * 0.14]);
      }
    }
  };
  const d = 0.1;
  const [cx, cz] = [(minX + maxX) / 2, (minZ + maxZ) / 2];
  cerca(maxX - minX, cx, maxZ - d, 0);
  cerca(maxX - minX, cx, minZ + d, Math.PI);
  cerca(maxZ - minZ, maxX - d, cz, Math.PI / 2);
  cerca(maxZ - minZ, minX + d, cz, -Math.PI / 2);
}

function cabos(em: ReturnType<typeof criarObra>['em']): void {
  const rng = criarRng(63);
  const c = em();
  const ponto = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const fio = (pontos: THREE.Vector3[], grosso: number, cor: string): void =>
    c.peca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 16, grosso, 5), cor, 0, 0, 0);
  for (const { x, z } of PLACAS_FALTANDO) {
    const quantos = 1 + Math.floor(rng() * 2);
    for (let i = 0; i < quantos; i++) {
      const [a, b] = [x + (rng() - 0.5) * 0.4, z + (rng() - 0.5) * 0.4];
      const cor = ['#1d1b17', '#2b2822', '#6e6750', '#54291f'][Math.floor(rng() * 4)]!;
      const g = 0.006 + rng() * 0.007;
      // Nunca abaixo de 1,95 m: ninguém atravessa um cabo com o rosto.
      const pe = 1.95 + rng() * 0.5;
      const [dx, dz] = [(rng() - 0.5) * 0.3, (rng() - 0.5) * 0.3];
      if (rng() < 0.6) fio([ponto(a, 3.5, b), ponto(a + dx * 0.2, 2.9, b), ponto(a + dx, (pe + 2.8) / 2, b + dz), ponto(a + dx * 0.8, pe, b + dz * 1.3)], g, cor);
      else fio([ponto(a - 0.18, 3.5, b), ponto(a - 0.12, 2.7, b + dz * 0.4), ponto(a, pe, b + dz), ponto(a + 0.14, 2.75, b + dz * 0.4), ponto(a + 0.2, 3.5, b)], g, cor);
    }
  }
  // Fio de extensão que sai da mesa e some debaixo do carpete.
  fio([ponto(8.2, 0.02, -21.2), ponto(7.4, 0.014, -20.4), ponto(6.6, 0.014, -20.9), ponto(5.4, 0.012, -20.2), ponto(4.6, -0.02, -20.5)], 0.008, '#8d3b22');
}

type Pose = readonly [x: number, y: number, z: number, rx: number, ry: number, rz: number];

/** Todas as cadeiras são do mesmo lote: a mesma peça, uma malha só. */
function lugaresDasCadeiras(): Pose[] {
  const rng = criarRng(39);
  const poses: Pose[] = [];
  const solto = (n: number): number => (rng() - 0.5) * n;
  for (const m of MOVEIS) {
    const giro = (m.giro * Math.PI) / 2;
    if (m.tipo === 'pilha') for (let i = 0; i < 6; i++) poses.push([m.x + solto(0.03), i * 0.135, m.z + solto(0.03), 0, giro + solto(0.12), solto(0.03)]);
    // Metade dentro da parede, a 80 cm do chão.
    if (m.tipo === 'cadeiraNaParede') poses.push([m.x, 0.82, m.z - 0.16, 0.12, giro + 0.35, -0.06]);
  }
  // Afundadas no piso, encostadas em quem já bloqueia.
  poses.push([-21.6, -0.3, -11.9 + 0.35, 0.1, 1.2, 0.12], [-10.35, -0.42, 2.5, -0.15, 2.1, 0.1], [9.7, -0.36, 14.3, 0.1, -1.2, -0.14]);
  // Na sala atrás da janela, olhando para cá.
  for (const x of [3.6, 4.6, 5.6, 6.6]) poses.push([x, 0, -24.4, 0, solto(0.2), 0]);
  // Barreira nos corredores que continuam.
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) poses.push([s * (23.2 + rng() * 1.5), (i % 3) * 0.42, -5.6 + rng() * 1.3, solto(1.4), rng() * 6, solto(1.2)]);
  // A cascata do buraco: um monte por andar e uma fila ainda no ar.
  const { minX, maxX, minZ, maxZ } = BURACO;
  for (let k = 1; k <= 5; k++) {
    const y = -k * PE_DO_ANDAR;
    for (let i = 0; i < 11; i++) {
      const lado = i % 4;
      const beira = -0.3 + rng() * 1.3;
      const x = lado === 0 ? minX - beira : lado === 1 ? maxX + beira : minX + rng() * (maxX - minX);
      const z = lado === 2 ? minZ - beira : lado === 3 ? maxZ + beira : minZ + rng() * (maxZ - minZ);
      poses.push([x, y + rng() * 0.7, z, solto(2.6), rng() * 6, solto(2.6)]);
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 0.62;
    const r = 1.5 + Math.sin(i * 1.3) * 0.5;
    poses.push([Math.cos(a) * r - 1, -0.9 - i * 0.62, 5 + Math.sin(a) * r * 0.8, solto(3), a, solto(3)]);
  }
  // As que travaram na boca do buraco, umas nas outras.
  poses.push([-3.3, -0.25, 6.9, 0.7, 0.8, 0.3], [-3.1, 0.05, 7.1, 1.9, 2.2, 0.4], [-2.6, -0.5, 6.7, 2.6, 0.4, 1], [3.2, -0.3, 2.9, -0.8, 4, 0.5], [2.8, -0.55, 3.2, 1.7, 1, 0.9]);
  return poses;
}

function cadeiras(): THREE.InstancedMesh {
  const obra = criarObra();
  cadeira(obra.em());
  const modelo = obra.construir().children[0] as THREE.Mesh;
  const poses = lugaresDasCadeiras();
  const todas = new THREE.InstancedMesh(modelo.geometry, modelo.material, poses.length);
  const lugar = new THREE.Object3D();
  const cor = new THREE.Color();
  poses.forEach(([x, y, z, rx, ry, rz], i) => {
    lugar.position.set(x, y, z);
    lugar.rotation.set(rx, ry, rz, 'YXZ');
    lugar.updateMatrix();
    todas.setMatrixAt(i, lugar.matrix);
    todas.setColorAt(i, cor.setScalar(0.72 + ((i * 7) % 11) * 0.035));
  });
  return todas;
}

const PRECOS = ['49,90', '120,00', '15,00', '89,90'];
/** Etiquetas de liquidação penduradas, com preço riscado e nenhuma marca. */
function etiquetas(): THREE.Mesh {
  const mapa = textura(256, 128, (g, w, h) => {
    PRECOS.forEach((preco, i) => {
      const [x, l] = [(i * w) / 4, w / 4];
      g.fillStyle = i % 2 ? '#e7dcb4' : '#d9b43c';
      g.fillRect(x, 0, l, h);
      g.fillStyle = '#3a2f1a';
      g.beginPath();
      g.arc(x + l / 2, 12, 5, 0, Math.PI * 2);
      g.fill();
      g.textAlign = 'center';
      g.font = 'bold 13px Arial';
      g.fillText('OFERTA', x + l / 2, 40);
      g.font = 'bold 20px Arial';
      g.fillText(preco, x + l / 2, 100);
      g.fillStyle = '#8c2f2f';
      g.fillRect(x + 10, 62, l - 20, 3);
      g.font = '14px Arial';
      g.fillText('R$ 199', x + l / 2, 68);
    });
  });
  const frente: Partial<Record<Movel['tipo'], readonly [number, number, number]>> = {
    sofa: [0.9, 0.44, 0.46], poltrona: [0.38, 0.44, 0.46], criados: [0.12, 1.24, 0.24], mesa: [-0.55, 0.62, 0.36], comoda: [0.36, 0.5, 0.27],
    torre: [0.3, 0.55, 0.32], colchaoEmPe: [0.5, 1.5, 0.02], cadeira: [0, 0.66, 0.21], divisoria: [0.6, 1.4, 0.02], luminaria: [0.05, 1.12, 0.05],
  };
  const pecas = MOVEIS.flatMap((m, i) => {
    const p = frente[m.tipo];
    if (!p) return [];
    const g = new THREE.PlaneGeometry(0.085, 0.17);
    const uv = g.getAttribute('uv');
    for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + (i % 4)) / 4);
    g.rotateZ(Math.sin(i * 2.1) * 0.14).translate(...p).rotateY((m.giro * Math.PI) / 2).translate(m.x, 0, m.z);
    return [g];
  });
  const g = mergeGeometries(pecas, false);
  if (!g) throw new Error('Não consegui juntar as etiquetas.');
  pecas.forEach((p) => p.dispose());
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.8, side: THREE.DoubleSide }));
}

/** Três canteiros (um por faixa do mapa) para a tela não desenhar a mobília toda sempre. */
export function* criarMobilia(luz: LuzDoAndar) {
  const grupo = new THREE.Group();
  const faixas = [criarObra(), criarObra(), criarObra()];
  const faixa = (x: number): ReturnType<typeof criarObra> => faixas[x < -9 ? 0 : x < 9 ? 1 : 2]!;
  for (const m of MOVEIS) DESENHOS[m.tipo](faixa(m.x).em(m.x, m.z, (m.giro * Math.PI) / 2), m);
  const em: ReturnType<typeof criarObra>['em'] = (x = 0, z = 0, giro = 0, y = 0) => faixa(x).em(x, z, giro, y);
  yield;
  absurdos(em);
  volta(em);
  cabos(em);
  yield;
  // Um cabide de arame torto no perfil do forro, em cima de nada.
  em(-5, -13).cil(0.002, 0.002, 0.5, METAL, 0, ALTURA_DO_FORRO - 0.25, 0);
  const estaticos: THREE.Object3D[] = [];
  for (const f of faixas) {
    estaticos.push(f.construir());
    yield;
  }
  grupo.add(...estaticos, cadeiras(), etiquetas());
  iluminarGrupo(grupo, luz);
  return { grupo, atualizar: (x: number): void => void (grupo.visible = x < 100) };
}
