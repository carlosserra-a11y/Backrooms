import * as THREE from 'three';
import { criarRng } from '../../core/rng';
import { fosco } from '../../render/malhas';
import { criarObra, type Canto } from '../../render/obra';
import { criarFundos, mesinha, portaNaObra, unir } from '../backroom/cena-fundos';
import { telefone } from '../backroom/cena-objetos';
import { atlasDeRecados, recortar, type Recorte } from '../backroom/texturas';
import { criarBolinhas } from './cena-bolinhas';
import { CASTELO, chaoEm, FUNDO, ILHAS, LUGARES, MESA, PES_DOS_ARCOS, PILHAS, PONTOS, quadrados, RAIO_DA_COLUNA, RAIO_DA_TORRE } from './layout';
import { acaso } from './materiais';
import { RECADOS_5 } from './recados';
import type { Andar5 } from './regras';
import { ATLAS_5, atlasDaFesta, desenhoDaCrianca, OLHO_DA_GIRAFA } from './texturas';
import { CORES } from './textos';

type Obra = ReturnType<typeof criarObra>;
const [LESTE, OESTE, NORTE, SUL] = [Math.PI / 2, -Math.PI / 2, Math.PI, 0];
const TINTAS = ['#a63330', '#c08c25', '#2f5b98', '#35804c', '#d6ccb4'] as const;
const tinta = (i: number): string => TINTAS[((i % 5) + 5) % 5]!;
const colar = (r: Recorte, l: number, a: number, x: number, y: number, z: number, giro: number): THREE.BufferGeometry =>
  recortar(l, a, r, ATLAS_5.tamanho).rotateY(giro).translate(x + Math.sin(giro) * 0.012, y, z + Math.cos(giro) * 0.012);
const noChao = (r: Recorte, l: number, x: number, z: number, giro: number): THREE.BufferGeometry =>
  recortar(l, l, r, ATLAS_5.tamanho).rotateX(-Math.PI / 2).rotateY(giro).translate(x, 0.008, z);

/** Balão de festa cheio: gota com o bico amarrado embaixo. Raio 1, centro na origem. */
export function gota(lados = 24, aneis = 18): THREE.BufferGeometry {
  const perfil = Array.from({ length: aneis + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / aneis);
    const baixo = Math.max(0, -Math.cos(a));
    return new THREE.Vector2(Math.max(0.001, Math.sin(a) * (1 - baixo * 0.22)), -Math.cos(a) * -1 * (1.12 + baixo * 0.22));
  });
  const corpo = new THREE.LatheGeometry(perfil, lados).toNonIndexed();
  const bico = new THREE.ConeGeometry(0.1, 0.16, 8).translate(0, -1.4, 0).toNonIndexed();
  return unir([corpo, bico]);
}

function arcos(obra: Obra): void {
  const c = obra.em(0, -13.7);
  for (let i = 0; i < 3; i++) {
    const [a, b] = [PES_DOS_ARCOS[i]!, PES_DOS_ARCOS[i + 1]!];
    const [meio, raio] = [(a + b) / 2, (b - a) / 2];
    ['#c98d94', '#cbb67c', '#86ab9d'].forEach((tom, k) => {
      const r = raio + 0.22 - k * 0.22;
      c.peca(new THREE.TorusGeometry(r, 0.125, 9, 30, Math.PI), tom, meio, 1.15, 0);
      for (const s of [-1, 1]) c.cil(0.125, 0.135, 1.2, tom, meio + s * r, 0.56, 0);
    });
  }
}

function colunasETorres(obra: Obra): void {
  quadrados('P').forEach(({ centro: { x, z } }, i) => {
    const c = obra.em(x, z, i * 0.7);
    // Espuma forrada de vinil até a altura de uma criança, com a costura à mostra.
    c.peca(new THREE.CylinderGeometry(RAIO_DA_COLUNA, RAIO_DA_COLUNA, 1.9, 24), tinta(i), 0, 0.96, 0);
    c.peca(new THREE.CylinderGeometry(RAIO_DA_COLUNA - 0.03, RAIO_DA_COLUNA, 0.05, 24), tinta(i), 0, 1.93, 0);
    for (const y of [0.5, 1.02, 1.52]) c.peca(new THREE.TorusGeometry(RAIO_DA_COLUNA + 0.002, 0.012, 5, 24).rotateX(Math.PI / 2), '#2a211c', 0, y, 0);
    c.caixa(0.03, 1.86, 0.03, '#2a211c', 0, 0.96, RAIO_DA_COLUNA);
    c.peca(new THREE.CylinderGeometry(0.3, 0.3, 3.7, 20), '#cdbfa6', 0, 3.75, 0);
  });
  quadrados('B').forEach(({ centro: { x, z } }, i) => {
    const c = obra.em(x, z, i);
    for (let k = 0; k < 4; k++) {
      const r = RAIO_DA_TORRE - (k % 2) * 0.09;
      const torto = (acaso(i, k) - 0.5) * 0.07 * k;
      c.peca(new THREE.CylinderGeometry(r, r, 0.57, 22), tinta(i * 2 + k), torto, 0.29 + k * 0.6, 0);
      c.peca(new THREE.TorusGeometry(r - 0.02, 0.035, 6, 22).rotateX(Math.PI / 2), tinta(i * 2 + k), torto, 0.56 + k * 0.6, 0);
      // Pedaço onde o vinil rasgou e aparece a espuma.
      if ((i + k) % 3 === 0) c.caixa(0.2, 0.16, 0.04, '#b79a55', torto, 0.3 + k * 0.6, r - 0.012);
    }
  });
}

function mesaDoBolo(obra: Obra): void {
  const rng = criarRng(551);
  const c = obra.em(0, 0);
  const comprida = MESA.maxX - MESA.minX;
  c.caixa(comprida, 0.05, 1.1, '#d9ccb0', 0, 0.76, 0, 'estofado');
  // Toalha com barra em bicos.
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) {
    c.caixa(comprida / 17, 0.24, 0.012, i % 2 ? '#b0423c' : '#d9ccb0', -comprida / 2 + (i + 0.5) * (comprida / 17), 0.64, s * 0.555);
    c.peca(new THREE.CircleGeometry(comprida / 34, 10, Math.PI, Math.PI), i % 2 ? '#b0423c' : '#d9ccb0', -comprida / 2 + (i + 0.5) * (comprida / 17), 0.52, s * 0.562, 'liso', s > 0 ? undefined : [0, Math.PI, 0]);
  }
  for (const x of [-3, -1, 1, 3]) for (const s of [-0.4, 0.4]) c.cil(0.03, 0.03, 0.74, '#6e6a62', x, 0.37, s);
  // Bolo de três andares, com uma fatia que alguém tirou com a mão.
  [[0.42, 0.2, '#d8c3ae'], [0.31, 0.19, '#c98d94'], [0.2, 0.17, '#d8c3ae']].forEach(([r, h, tom], k) => {
    const y = 0.79 + k * 0.19;
    c.peca(new THREE.CylinderGeometry(r as number, r as number, h as number, 26, 1, false, 0.5, Math.PI * 2 - 0.55), tom as string, 0, y + (h as number) / 2, 0);
    for (let i = 0; i < 16 - k * 4; i++) { const a = 0.7 + (i / (16 - k * 4)) * 5.4; c.bola(0.03, k === 1 ? '#e2d6c2' : '#a63330', Math.sin(a) * (r as number), y + (h as number), Math.cos(a) * (r as number)); }
  });
  for (let i = 0; i < 6; i++) {
    const [x, z] = [Math.sin(i * 1.05) * 0.12, Math.cos(i * 1.05) * 0.12];
    c.cil(0.011, 0.011, 0.13, tinta(i), x, 1.4, z);
    if (i < 5) c.peca(new THREE.SphereGeometry(0.014, 8, 6).scale(1, 1.9, 1), '#ffb347', x, 1.49, z, 'brilho');
  }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const x = -2.85 + i * 1.14;
    if (Math.abs(x) > 0.4) {
      c.cil(0.12, 0.09, 0.015, '#d9d2c0', x, 0.795, s * 0.34);
      if (rng() < 0.7) c.peca(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 10, 1, false, 0, 1.4), '#8a6a4c', x, 0.825, s * 0.34);
      c.cil(0.034, 0.028, 0.1, tinta(i + (s > 0 ? 2 : 0)), x + 0.2, 0.84, s * 0.36);
    }
    // Cadeirinhas; uma caída.
    const caiu = i === 4 && s < 0;
    const k = obra.em(x, s * 0.82, s > 0 ? 0 : Math.PI, 0);
    const tom = tinta(i * 2 + (s > 0 ? 1 : 0));
    if (caiu) { k.caixa(0.34, 0.04, 0.34, tom, 0, 0.18, 0.1, 'liso', [1.45, 0, 0.1]); k.caixa(0.34, 0.36, 0.04, tom, 0, 0.03, 0.24, 'liso', [1.5, 0, 0.1]); continue; }
    k.caixa(0.34, 0.035, 0.32, tom, 0, 0.42, 0);
    k.caixa(0.34, 0.22, 0.03, tom, 0, 0.68, 0.17, 'liso', [0.12, 0, 0]);
    for (const a of [-1, 1]) { k.cil(0.012, 0.012, 0.42, '#8d8a82', a * 0.15, 0.21, -0.13); k.cil(0.012, 0.012, 0.8, '#8d8a82', a * 0.15, 0.4, 0.15); }
  }
  // Chapéus de festa esperando dono.
  for (const [x, z] of [[-2.2, 0.05], [1.5, -0.1], [2.6, 0.12]] as const) c.peca(new THREE.ConeGeometry(0.075, 0.18, 16), tinta(Math.round(x * 3)), x, 0.88, z);
}

function monitor(k: Canto, x: number, z: number, frente: number, ligado: boolean): void {
  k.caixa(0.4, 0.34, 0.34, '#b7ae97', x, 0.98, z - frente * 0.06);
  k.caixa(0.32, 0.25, 0.02, ligado ? '#3c6f8a' : '#15191a', x, 0.99, z + frente * 0.115, ligado ? 'brilho' : 'liso');
  k.caixa(0.24, 0.06, 0.24, '#a79e88', x, 0.78, z - frente * 0.04);
  k.caixa(0.42, 0.025, 0.15, '#b7ae97', x, 0.765, z + frente * 0.3);
}

function escritorio(obra: Obra): void {
  const rng = criarRng(552);
  ILHAS.forEach((ilha, n) => {
    const k = obra.em((ilha.minX + ilha.maxX) / 2, (ilha.minZ + ilha.maxZ) / 2);
    k.caixa(3.7, 1.55, 0.06, '#7e8b8e', 0, 0.83, 0, 'estofado');
    k.caixa(3.72, 0.04, 0.08, '#5d6466', 0, 1.62, 0);
    for (const x of [-1.85, 0, 1.85]) { k.caixa(0.06, 1.55, 1.6, '#7e8b8e', x, 0.83, 0, 'estofado'); k.caixa(0.08, 0.04, 1.62, '#5d6466', x, 1.62, 0); }
    for (const x of [-0.92, 0.92]) for (const s of [-1, 1]) {
      k.caixa(1.76, 0.035, 0.7, '#a98f69', x, 0.735, s * 0.39, 'madeira');
      if (rng() < 0.85) monitor(k, x + (rng() - 0.5) * 0.4, s * 0.3, s, n === 3 && x > 0 && s > 0);
      k.caixa(0.4, 0.55, 0.45, '#8b8e86', x + 0.6, 0.4, s * 0.36);
      for (let i = 0; i < 3; i++) k.caixa(0.21, 0.004 + rng() * 0.02, 0.29, '#cdc7b5', x - 0.55 + rng() * 0.3, 0.76 + i * 0.012, s * (0.3 + rng() * 0.2), 'liso', [0, rng() * 3, 0]);
      // Brinquedo no lugar do grampeador.
      if (rng() < 0.6) for (let i = 0; i < 3; i++) k.caixa(0.075, 0.075, 0.075, tinta(i + n), x + 0.55 - (i % 2) * 0.09, 0.79 + (i === 2 ? 0.076 : 0), s * 0.55, 'liso', [0, i, 0]);
      const cadeira = [x + (rng() - 0.5) * 0.5, s * 0.74, rng() * 2 - 1] as const;
      k.caixa(0.42, 0.07, 0.42, '#3d4650', cadeira[0], 0.47, cadeira[1], 'estofado', [0, cadeira[2], 0]);
      k.caixa(0.4, 0.42, 0.06, '#3d4650', cadeira[0] + Math.sin(cadeira[2]) * 0.2, 0.8, cadeira[1] + s * 0.1, 'estofado', [0, cadeira[2], 0]);
      k.cil(0.03, 0.03, 0.4, '#1f2124', cadeira[0], 0.25, cadeira[1]);
      for (let i = 0; i < 5; i++) k.caixa(0.24, 0.03, 0.04, '#1f2124', cadeira[0] + Math.cos(i * 1.257) * 0.12, 0.06, cadeira[1] - Math.sin(i * 1.257) * 0.12, 'liso', [0, i * 1.257, 0]);
    }
  });
  // Bebedouro e copiadora velha.
  const b = obra.em(-9.2, -10.35, NORTE);
  b.caixa(0.32, 0.95, 0.32, '#bdb8a8', 0, 0.475, 0);
  b.cil(0.13, 0.13, 0.36, '#7fa6b4', 0, 1.14, 0, 'vidro');
  portaNaObra(obra.em(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z), '#d9b42c', '#5b4124');
}

function pilhas(obra: Obra): void {
  const rng = criarRng(553);
  PILHAS.forEach((p, n) => {
    const [l, f] = [p.maxX - p.minX, p.maxZ - p.minZ];
    const k = obra.em((p.minX + p.maxX) / 2, (p.minZ + p.maxZ) / 2);
    if (n === 1) {
      // Estante de aço com arquivos e um urso.
      for (const y of [0.1, 0.62, 1.14, 1.66]) k.caixa(l, 0.03, f, '#6f756f', 0, y, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.caixa(0.04, 1.9, 0.04, '#5a605a', sx * (l / 2 - 0.02), 0.95, sz * (f / 2 - 0.02));
      for (const y of [0.1, 0.62, 1.14]) for (let i = 0; i < 9; i++) if (rng() < 0.75) k.caixa(0.4, 0.3, 0.09 + rng() * 0.12, ['#3f4d63', '#7b6a52', '#6e3a38', '#8d8a78'][i % 4]!, 0, y + 0.17, -f / 2 + 0.24 + i * 0.29);
      return;
    }
    let y = 0;
    for (let i = 0; i < 3; i++) {
      const h = p.altura / 3;
      k.caixa(l * (0.96 - i * 0.1), h - 0.01, f * (0.94 - i * 0.12), n === 3 ? tinta(i) : ['#9a7748', '#a5824f', '#8d6b40'][i]!, (rng() - 0.5) * 0.08, y + h / 2, (rng() - 0.5) * 0.08, 'liso', [0, (rng() - 0.5) * 0.12, 0]);
      if (n !== 3) k.caixa(l * (0.97 - i * 0.1), 0.05, 0.08, '#c7b78f', 0, y + h - 0.03, 0);
      y += h;
    }
  });
}

function castelo(obra: Obra): void {
  const { x0, x1, x2, z0, zEscada, z1, zFim, rampa, topo, degraus } = CASTELO;
  const c = obra.em(0, 0);
  const [corre, sobe] = [(x1 - x0) / degraus, topo - FUNDO];
  for (let i = 0; i < degraus; i++) {
    const h = ((i + 0.75) * sobe) / degraus;
    c.caixa(corre, h, zEscada - z0, tinta(i % 4), x0 + (i + 0.5) * corre, FUNDO + h / 2, (z0 + zEscada) / 2);
  }
  c.caixa(x2 - x1, sobe, z1 - z0, '#2f5b98', (x1 + x2) / 2, (topo + FUNDO) / 2, (z0 + z1) / 2);
  c.caixa(x2 - x1 + 0.06, 0.08, z1 - z0 + 0.06, '#c08c25', (x1 + x2) / 2, topo - 0.03, (z0 + z1) / 2);
  // Escorregador: calha de plástico com as bordas altas.
  const [comprido, largo] = [Math.hypot(zFim - z1, sobe), rampa[1] - rampa[0]];
  const cai = Math.atan2(sobe, zFim - z1);
  const [mx, my, mz] = [(rampa[0] + rampa[1]) / 2, (topo + FUNDO) / 2, (z1 + zFim) / 2];
  c.caixa(largo, 0.06, comprido, '#b0332e', mx, my - 0.03, mz, 'liso', [cai, 0, 0]);
  for (const s of [-1, 1]) c.caixa(0.09, 0.34, comprido, '#c08c25', mx + s * (largo / 2), my + 0.12, mz, 'liso', [cai, 0, 0]);
  // Grades e telhadinho.
  for (const [x, z] of [[x1 + 0.08, z0 + 0.1], [x2 - 0.08, z0 + 0.1], [x1 + 0.08, z1 - 0.1], [x2 - 0.08, z1 - 0.1]] as const) c.cil(0.055, 0.055, 2.3, '#a63330', x, topo + 1.15, z);
  const grade = (ax: number, az: number, bx: number, bz: number): void => {
    const [l, giro] = [Math.hypot(bx - ax, bz - az), Math.atan2(-(bz - az), bx - ax)];
    for (const y of [0.35, 0.75]) c.caixa(l, 0.06, 0.06, '#35804c', (ax + bx) / 2, topo + y, (az + bz) / 2, 'liso', [0, giro, 0]);
  };
  grade(x2 - 0.08, z0 + 0.1, x2 - 0.08, z1 - 0.1);
  grade(x1 + 0.08, z1 - 0.1, rampa[0], z1 - 0.1);
  grade(x1 + 0.08, zEscada + 0.05, x1 + 0.08, z1 - 0.1);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) c.caixa((x2 - x1) / 6, 0.07, 1.95, i % 2 ? '#d6ccb4' : '#a63330', x1 + (i + 0.5) * ((x2 - x1) / 6), topo + 2.62, (z0 + z1) / 2 + s * 0.83, 'liso', [s * 0.5, 0, 0]);
}

function salaDeGiz(obra: Obra): void {
  const rng = criarRng(554);
  // Canaleta com tocos de giz embaixo do desenho e da lousa.
  for (const [x, z, giro, l] of [[28, 4, OESTE, 3.4], [23, 12, NORTE, 5]] as const) {
    const k = obra.em(x, z, giro);
    k.caixa(l, 0.03, 0.1, '#8a6a43', 0, 0.92, 0.05, 'madeira');
    for (let i = 0; i < 9; i++) k.cil(0.008, 0.008, 0.05 + rng() * 0.04, ['#e9e6da', '#e39aa8', '#8fbbe0', '#e8cf74'][i % 4]!, -l / 2 + 0.3 + rng() * (l - 0.6), 0.945, 0.05, 'liso', [0, rng() * 3, Math.PI / 2]);
  }
  // Cubos de letras espalhados e um cavalinho de pau.
  for (let i = 0; i < 14; i++) {
    const [x, z] = [18.6 + rng() * 2.2 + (i % 2) * 6.6, 9.9 + rng() * 1.7];
    obra.em(x, z, rng() * 3).caixa(0.26, 0.26, 0.26, tinta(i), 0, 0.13 + (i % 5 === 0 ? 0 : 0), 0);
  }
  const c = obra.em(26.6, -2.7, 0.7);
  c.caixa(0.2, 0.26, 0.62, '#a98f69', 0, 0.62, 0, 'madeira');
  c.caixa(0.14, 0.42, 0.16, '#a98f69', 0, 0.86, -0.34, 'madeira', [0.4, 0, 0]);
  c.caixa(0.13, 0.17, 0.34, '#a98f69', 0, 1.06, -0.48, 'madeira', [-0.2, 0, 0]);
  for (const s of [-1, 1]) {
    c.peca(new THREE.TorusGeometry(0.9, 0.025, 6, 20, 1.3).rotateZ(-Math.PI / 2 - 0.65).rotateY(Math.PI / 2), '#8f3b36', s * 0.14, 0.93, 0);
    for (const z of [-0.24, 0.24]) c.cil(0.02, 0.025, 0.52, '#a98f69', s * 0.1, 0.3, z, 'madeira');
    c.bola(0.016, '#0b0908', s * 0.066, 1.1, -0.52);
  }
}

/** Fios de luzinhas e bandeirolas atravessando o salão. */
function varais(obra: Obra): void {
  const c = obra.em(0, 0);
  const cordas = [[-15.9, -8, 15.9, -4.5], [-15.9, 3, 15.9, 5], [-15.9, 10.5, 15.9, 8], [-8, -9.9, 6, 11.9], [15.8, -13, -5.8, -4]] as const;
  cordas.forEach(([ax, az, bx, bz], n) => {
    const total = 26;
    const p = (t: number): [number, number, number] => [ax + (bx - ax) * t, 4.95 - Math.sin(Math.PI * t) * (1 + n * 0.12), az + (bz - az) * t];
    const giro = Math.atan2(-(bz - az), bx - ax);
    for (let i = 0; i < total; i++) {
      const [a, b] = [p(i / total), p((i + 1) / total)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      c.caixa(l, 0.012, 0.012, '#26211d', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 'liso', [0, giro, Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]))]);
      if (n % 2 === 0) {
        const queimada = acaso(n, i) > 0.62;
        c.bola(0.045, queimada ? '#3a332c' : ['#e0584c', '#e5b04a', '#5c93dc', '#5cb87c'][i % 4]!, a[0], a[1] - 0.06, a[2], queimada ? 'liso' : 'brilho');
      } else if (acaso(n + 7, i) > 0.12) for (const s of [0, Math.PI]) c.peca(new THREE.CircleGeometry(0.2, 3, -Math.PI / 2), tinta(i + n), a[0], a[1] - 0.2, a[2], 'liso', [0, giro + s, 0]);
    }
  });
}

/** Pintado, colado ou riscado nas paredes e no chão. */
function colagens(): THREE.BufferGeometry[] {
  const pe = Math.PI;
  const bicho = (i: number, l: number, x: number, z: number, giro: number, y = l / 2 + 0.35): THREE.BufferGeometry => colar(ATLAS_5.bicho(i), l, l, x, y, z, giro);
  const g = (i: number, l: number, x: number, y: number, z: number, giro: number): THREE.BufferGeometry => colar(ATLAS_5.giz(i), l, l, x, y, z, giro);
  return [
    bicho(0, 3.4, PONTOS.olho.x, PONTOS.olho.z, SUL), bicho(1, 2.6, -16, -2.3, LESTE), bicho(2, 2.7, -11, -10, SUL), bicho(3, 2.5, 13.9, 12, NORTE),
    bicho(1, 2.6, 5, -28, SUL), bicho(2, 2.4, -6, -25, LESTE), bicho(3, 1.7, -28, -7.6, LESTE), bicho(0, 2.2, 28, -22, OESTE), bicho(3, 2, 18, -16.6, LESTE),
    colar(ATLAS_5.faixa, 5.2, 0.41, -14, 2.72, 13.99 + 0.01, SUL), colar(ATLAS_5.faixa, 8, 0.62, -1, 3.6, 12, NORTE),
    colar(ATLAS_5.salaDeGiz, 2.4, 0.6, 15.98, 3.62, 0, OESTE), colar(ATLAS_5.piscina, 2, 0.5, 15.98, 2.7, -11.8, OESTE),
    colar(ATLAS_5.lousa, 5, 1.4, 23, 1.7, 12, NORTE),
    g(0, 1.5, 28, 1.35, 9.6, OESTE), g(1, 1.7, 28, 1.3, 0.2, OESTE), g(2, 1.4, 28, 1.4, -2.6, OESTE), g(4, 1.2, 18, 1.5, 8.7, LESTE), g(5, 1.9, 18, 1.35, 4.4, LESTE),
    g(6, 1.5, 26.3, 1.4, -4, SUL), g(1, 1.3, 19, 1.25, -4, SUL), g(2, 1.3, 18, 1.2, 6.5, LESTE), g(6, 1.2, 19.4, 1.5, 12, NORTE), g(0, 1.2, 26.7, 1.4, 12, NORTE),
    noChao(ATLAS_5.giz(3), 2.6, 22, 3, 0.2), noChao(ATLAS_5.giz(5), 2, 24.5, 7, 2.4), noChao(ATLAS_5.giz(4), 1.7, 20, 7.6, 1), noChao(ATLAS_5.giz(7), 1.7, 21.5, 0, pe),
    // Setas de giz do salão até a sala.
    noChao(ATLAS_5.giz(7), 1.3, 12.6, 0, 0), noChao(ATLAS_5.giz(7), 1.3, 14.8, 0, 0), noChao(ATLAS_5.giz(7), 1.2, -16.4, -6, 0), noChao(ATLAS_5.giz(7), 1.2, -22, 13, LESTE),
    ...[[-2, 2.6], [2.5, -2.4], [4.6, 2.2], [-4.6, -1.8], [-10, 6], [8, 7], [0, 8.4], [-9, -5], [9, -6], [-20, 16], [-25, 4]].map(([x, z], i) => noChao(ATLAS_5.confete, 2.6, x!, z!, i)),
  ];
}

/** Balões sem dono: murchos no chão, presos no teto e amarrados nas cadeiras. */
function enfeites(): THREE.Group {
  const rng = criarRng(556);
  const grupo = new THREE.Group();
  const onde: { x: number; y: number; z: number; r: number; murcho: boolean; preso: number }[] = [];
  const solta = (x: number, z: number, y: number, r: number, murcho: boolean, preso = 0): void => void onde.push({ x, y, z, r, murcho, preso });
  for (let i = 0; i < 34; i++) {
    const [x, z] = [-15 + rng() * 30, -8.5 + rng() * 19.5];
    if (Math.abs(x) < 4.4 && Math.abs(z) < 2 || quadrados('P').some((q) => Math.hypot(q.centro.x - x, q.centro.z - z) < 0.8)) continue;
    const r = 0.11 + rng() * 0.06;
    solta(x, z, r * 0.72, r, true);
  }
  for (let i = 0; i < 26; i++) solta(-15 + rng() * 30, -9 + rng() * 20, 5.32, 0.17 + rng() * 0.04, false, 0.7);
  for (const ilha of ILHAS) for (let k = 0; k < 2; k++) solta(ilha.minX + 0.6 + rng() * 2.6, ilha.minZ + 0.3 + rng() * 1.1, 1.95 + rng() * 0.4, 0.16, false, 1.1);
  for (let i = 0; i < 10; i++) solta(-27 + rng() * 8, -9 + rng() * 20, 0.09, 0.13, true);
  for (let i = 0; i < 6; i++) solta(18.8 + rng() * 8.4, -27 + rng() * 19, 0.09, 0.13, true);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) solta(s * 3.2 + (i - 1) * 0.24, s * 0.4, 2 + i * 0.17, 0.17, false, 1.1);
  const latex = new THREE.MeshStandardMaterial({ roughness: 0.34, envMapIntensity: 0.9 });
  const malha = new THREE.InstancedMesh(gota(14, 10), latex, onde.length);
  const [m, q, e, cor] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Color()];
  const fios: number[] = [];
  onde.forEach((b, i) => {
    q.setFromEuler(e.set(b.murcho ? 1.2 + rng() * 0.7 : (rng() - 0.5) * 0.2, rng() * 6, (rng() - 0.5) * 0.2));
    malha.setMatrixAt(i, m.compose(new THREE.Vector3(b.x, b.y, b.z), q, new THREE.Vector3(b.r, b.r * (b.murcho ? 0.86 : 1), b.murcho ? b.r * 0.76 : b.r)));
    malha.setColorAt(i, cor.set(['#b06a6a', '#bfa467', '#7f97b5', '#86a78c', '#cfc5b4'][i % 5]!));
    if (b.preso) fios.push(b.x, b.y - b.r * 1.4, b.z, b.x + (rng() - 0.5) * 0.2, b.y - b.r - b.preso, b.z);
  });
  const linhas = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(fios, 3)), new THREE.LineBasicMaterial({ color: '#6b6358' }));
  grupo.add(malha, linhas);
  return grupo;
}

/** Os cinco pedaços dele: balões cheios demais, cada um com a cor e o desenho. */
function pedacos(atlas: THREE.Texture) {
  const grupo = new THREE.Group();
  const geometria = gota();
  const fioDele = new THREE.CylinderGeometry(0.006, 0.006, 1, 5).translate(0, -0.5, 0);
  const peso = new THREE.CylinderGeometry(0.07, 0.09, 0.08, 12);
  const barbante = fosco('#4a4038');
  const baloes = CORES.map((c, i) => {
    const latex = new THREE.MeshStandardMaterial({ color: c.hex, roughness: 0.16, envMapIntensity: 1.3, emissive: c.hex, emissiveIntensity: 0.16 });
    const corpo = new THREE.Mesh(geometria, latex);
    // O desenho acompanha a curva do balão: um pedaço de esfera, não uma placa.
    const casca = new THREE.SphereGeometry(1.015, 12, 10, Math.PI * 0.5 - 0.56, 1.12, Math.PI * 0.5 - 0.56, 1.12);
    const uv = casca.getAttribute('uv');
    const [x, y, l, a] = ATLAS_5.simbolo(i);
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (x + (1 - uv.getX(k)) * l) / ATLAS_5.tamanho[0], 1 - (y + (1 - uv.getY(k)) * a) / ATLAS_5.tamanho[1]);
    const marca = new THREE.Mesh(casca, new THREE.MeshBasicMaterial({ map: atlas, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: '#e8e0cc' }));
    corpo.add(marca);
    const fio = new THREE.Mesh(fioDele, barbante);
    const base = new THREE.Mesh(peso, barbante);
    grupo.add(corpo, fio, base);
    return { corpo, fio, base, marca, cheio: 1 };
  });
  // Retalhos de borracha do estouro.
  const retalhos = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.4, side: THREE.DoubleSide }), 26);
  retalhos.frustumCulled = false;
  retalhos.setColorAt(0, new THREE.Color());
  grupo.add(retalhos);
  const [m, e, q, um] = [new THREE.Matrix4(), new THREE.Euler(), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)];
  const cor = new THREE.Color();
  let pintado = -1;
  return {
    grupo,
    atualizar(dt: number, tempo: number, andar: Andar5, luz: (x: number, z: number) => number): void {
      const { pos } = andar.jogador;
      baloes.forEach((b, i) => {
        const p = LUGARES[andar.estado.lugares[i]!]!.pos;
        const preso = andar.estado.ordem.indexOf(i) >= andar.estado.estourados;
        const alvo = andar.presos.includes(i) ? 1 : 0;
        // Estoura de uma vez, mas se enche de novo devagar.
        b.cheio = alvo ? Math.min(1, b.cheio + dt * 0.9) : 0;
        b.corpo.visible = b.cheio > 0.02;
        b.fio.visible = b.base.visible = preso;
        if (!preso) return;
        const chao = chaoEm(p);
        const y = 1.62 + chao * 0.4 + Math.sin(tempo * 1.1 + i * 2) * 0.05;
        const [bx, bz] = [p.x + Math.sin(tempo * 0.7 + i) * 0.05, p.z + Math.cos(tempo * 0.6 + i) * 0.05];
        b.corpo.position.set(bx, y, bz);
        b.corpo.scale.setScalar(0.27 * (0.25 + 0.75 * b.cheio));
        b.corpo.rotation.set(0, Math.atan2(pos.x - bx, pos.z - bz), Math.sin(tempo * 0.9 + i) * 0.06);
        const cai = b.cheio > 0.5 ? y - 0.38 : chao + 0.3;
        b.fio.position.set(p.x, cai, p.z);
        b.fio.scale.y = Math.max(0.05, cai - chao);
        b.base.position.set(p.x, chao + 0.04 + (chao < 0 ? 0.42 : 0), p.z);
        (b.marca.material as THREE.MeshBasicMaterial).color.set('#fff4da').multiplyScalar(0.4 + 0.6 * Math.min(1, luz(p.x, p.z)));
      });
      const { estouro } = andar;
      retalhos.visible = Boolean(estouro);
      if (!estouro) return void (pintado = -1);
      const t = estouro.idade;
      for (let i = 0; i < 26; i++) {
        const [a, sobe, longe] = [acaso(i, 81) * 6.3, 0.6 + acaso(i, 82) * 2.2, 0.8 + acaso(i, 83) * 2];
        const freio = 1 - Math.exp(-t * 2.6);
        const y = Math.max(chaoEm(estouro.pos) < 0 ? 0.03 : 0.012, 1.6 + sobe * t - 3.2 * t * t);
        const girando = y > 0.05 ? t * 9 : 0;
        q.setFromEuler(e.set(y > 0.05 ? girando + i : Math.PI / 2, a + girando * 0.3, i));
        retalhos.setMatrixAt(i, m.compose(new THREE.Vector3(estouro.pos.x + Math.cos(a) * longe * freio * 0.6, y, estouro.pos.z + Math.sin(a) * longe * freio * 0.6), q, um));
      }
      retalhos.instanceMatrix.needsUpdate = true;
      if (pintado === estouro.cor) return;
      pintado = estouro.cor;
      for (let i = 0; i < 26; i++) retalhos.setColorAt(i, cor.set(CORES[pintado]!.hex));
      retalhos.instanceColor!.needsUpdate = true;
    },
  };
}

/** A porta desenhada: vencido ele, a luz do outro lado enche o risco. */
function portaDeGiz() {
  const { x, z } = PONTOS.saida;
  const clarao = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 2.28).translate(0.52, 0, 0), new THREE.MeshBasicMaterial({ color: '#fff3d2', transparent: true }));
  clarao.rotation.y = NORTE;
  clarao.position.set(x + 0.52, 1.17, z - 0.02);
  let aberta = -1;
  return {
    clarao,
    atualizar(dt: number, tempo: number, livre: boolean, longe: number): void {
      const alvo = livre ? 1 : 0;
      aberta = aberta < 0 ? alvo : aberta + (alvo - aberta) * Math.min(1, dt * 1.2);
      clarao.visible = aberta > 0.02;
      clarao.scale.x = Math.max(0.01, aberta);
      (clarao.material as THREE.MeshBasicMaterial).color.set('#fff3d2').multiplyScalar(0.4 + 0.9 * Math.min(1, Math.max(0, (longe - 1) / 5)) + 0.06 * Math.sin(tempo * 1.3));
    },
  };
}

export function* criarObjetos(andar: Andar5) {
  const grupo = new THREE.Group();
  const festa = new THREE.Group();
  const obra = criarObra();
  const atlas = atlasDaFesta();
  yield;
  arcos(obra);
  colunasETorres(obra);
  mesaDoBolo(obra);
  yield;
  escritorio(obra);
  pilhas(obra);
  castelo(obra);
  yield;
  salaDeGiz(obra);
  varais(obra);
  const mesa = obra.em(-27.7, PONTOS.telefone.z, LESTE);
  mesinha(mesa, '#8a5a3c');
  telefone(mesa);
  yield;
  // Moldura e desenho da criança.
  const { x: dx, z: dz } = PONTOS.desenho;
  const k = obra.em(dx, dz, OESTE);
  for (const s of [-1, 1]) { k.caixa(2.5, 0.07, 0.05, '#c08c25', 0, 1.72 + s * 0.92, 0.03, 'madeira'); k.caixa(0.07, 1.9, 0.05, '#c08c25', s * 1.23, 1.72, 0.03, 'madeira'); }
  const mapaDoDesenho = desenhoDaCrianca(andar.estado.ordem);
  const desenho = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8).rotateY(OESTE).translate(dx - 0.02, 1.72, dz), new THREE.MeshStandardMaterial({ map: mapaDoDesenho, roughness: 0.92, emissive: '#ffffff', emissiveMap: mapaDoDesenho, emissiveIntensity: 0.16 }));
  yield;
  const pinturas = new THREE.Mesh(unir(colagens()), new THREE.MeshStandardMaterial({ map: atlas, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -3 }));
  const porta = portaDeGiz();
  const riscos = new THREE.Mesh(colar(ATLAS_5.porta, 1.3, 2.5, PONTOS.saida.x, 1.26, PONTOS.saida.z - 0.02, NORTE), new THREE.MeshBasicMaterial({ map: atlas, transparent: true, depthWrite: false, color: '#cfc8b6' }));
  riscos.renderOrder = 2;
  yield;
  const { mapa, tamanho, recorte } = atlasDeRecados(RECADOS_5);
  const recados = new THREE.Mesh(
    unir(RECADOS_5.map((r, i) => recortar(1.8, 0.9, recorte(i), tamanho).rotateY(r.yaw).translate(r.pos.x + Math.sin(r.yaw) * 0.014, r.altura, r.pos.z + Math.cos(r.yaw) * 0.014))),
    new THREE.MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  yield;
  const { x: lx, z: lz } = PONTOS.lembranca;
  const cone = new THREE.ConeGeometry(0.13, 0.3, 20).translate(lx, CASTELO.topo + 0.2, lz);
  const chapeu = new THREE.Mesh(cone, new THREE.MeshStandardMaterial({ color: '#c98d94', roughness: 0.5, emissive: '#c98d94', emissiveIntensity: 0.25 }));
  const etiqueta = new THREE.Mesh(recortar(0.24, 0.12, ATLAS_5.nome, ATLAS_5.tamanho).rotateX(-0.9).rotateY(-0.6).translate(lx - 0.2, CASTELO.topo + 0.12, lz + 0.26), new THREE.MeshBasicMaterial({ map: atlas, color: '#cfc8b6' }));
  // O Olho de verdade da girafa: só a câmera fotográfica enxerga (camada 1).
  const olho = new THREE.Mesh(
    recortar(0.42, 0.42, ATLAS_5.olho, ATLAS_5.tamanho).translate(PONTOS.olho.x + (OLHO_DA_GIRAFA[0] - 0.5) * 3.4, 2.05 + (0.5 - OLHO_DA_GIRAFA[1]) * 3.4, PONTOS.olho.z + 0.03),
    new THREE.MeshBasicMaterial({ map: atlas, transparent: true }),
  );
  olho.name = 'olho';
  olho.layers.set(1);
  const bolinhas = criarBolinhas();
  const baloes = pedacos(atlas);
  festa.add(obra.construir(), desenho, pinturas, porta.clarao, riscos, recados, chapeu, etiqueta, olho, enfeites(), bolinhas.malha, baloes.grupo);
  yield;
  const fundos = criarFundos();
  grupo.add(festa, fundos.grupo);

  return {
    grupo,
    atualizar(dt: number, tempo: number, a: Andar5, luz: (x: number, z: number) => number): void {
      const nosFundos = a.zona === 'fundos';
      festa.visible = !nosFundos;
      fundos.grupo.visible = nosFundos;
      if (nosFundos) return fundos.atualizar(tempo);
      const { pos, altura } = a.jogador;
      porta.atualizar(dt, tempo, a.resolvido, Math.hypot(pos.x - PONTOS.saida.x, pos.z - PONTOS.saida.z));
      const { modo, pos: dele } = a.entidade;
      bolinhas.atualizar(dt, pos, altura < 0, modo === 'ausente' || modo === 'vencida' ? null : dele);
      baloes.atualizar(dt, tempo, a, luz);
      chapeu.visible = etiqueta.visible = !a.lembranca;
    },
  };
}
