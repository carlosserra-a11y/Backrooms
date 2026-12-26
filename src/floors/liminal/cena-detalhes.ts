import * as THREE from 'three';
import { criarRng } from '../../core/rng';
import type { criarObra } from '../../render/obra';
import { LIXEIRAS, quadrados } from './layout';

type Obra = ReturnType<typeof criarObra>;
const [LESTE, OESTE, NORTE, SUL] = [Math.PI / 2, -Math.PI / 2, Math.PI, 0];

/** Extintor pendurado, com a placa em cima. Encostado na parede: não atrapalha a passagem. */
function extintor(obra: Obra, x: number, z: number, giro: number): void {
  const c = obra.em(x, z, giro);
  c.caixa(0.1, 0.16, 0.05, '#55585a', 0, 1.24, 0.025);
  c.cil(0.075, 0.075, 0.42, '#a3211c', 0, 1, 0.1);
  c.bola(0.075, '#a3211c', 0, 1.21, 0.1);
  c.cil(0.02, 0.026, 0.07, '#1a1a1a', 0, 1.3, 0.1);
  c.caixa(0.03, 0.02, 0.15, '#1a1a1a', 0, 1.345, 0.13);
  c.cil(0.011, 0.011, 0.34, '#1a1a1a', 0.075, 1.12, 0.12, 'liso', [0, 0, 0.12]);
  c.caixa(0.1, 0.13, 0.005, '#e7e1cf', 0, 1, 0.176);
  c.caixa(0.2, 0.2, 0.012, '#a3211c', 0, 1.78, 0.006);
  c.caixa(0.05, 0.13, 0.004, '#f0e8d8', 0, 1.77, 0.014);
}

/** Tomada, interruptor e canaleta: o que toda parede de verdade tem. */
function tomada(obra: Obra, x: number, z: number, giro: number): void {
  const c = obra.em(x, z, giro);
  c.caixa(0.075, 0.12, 0.012, '#d5ccb4', 0, 0.36, 0.006);
  for (const y of [0.335, 0.385]) c.caixa(0.028, 0.018, 0.004, '#3a3428', 0, y, 0.013);
}

/** Espreguiça no teto: grelha de ar, chuveiro de incêndio e detector. */
function noForro(obra: Obra, x: number, z: number, y: number, qual: number): void {
  const c = obra.em(x, z, 0, y);
  if (qual === 0) {
    c.caixa(0.6, 0.012, 0.6, '#26231d', 0, -0.006, 0);
    for (let i = -5; i <= 5; i++) c.caixa(0.56, 0.005, 0.042, '#b9b3a2', 0, -0.022, i * 0.05, 'liso', [0.6, 0, 0]);
    for (const s of [-1, 1]) {
      c.caixa(0.035, 0.03, 0.62, '#b9b3a2', s * 0.295, -0.015, 0);
      c.caixa(0.62, 0.03, 0.035, '#b9b3a2', 0, -0.015, s * 0.295);
    }
    // O pó que o ar soprou no forro.
    return;
  }
  c.cil(0.045, 0.05, 0.012, '#c9c3b2', 0, -0.006, 0);
  if (qual === 1) {
    c.cil(0.012, 0.012, 0.06, '#8d8674', 0, -0.035, 0);
    c.cil(0.03, 0.03, 0.006, '#8d8674', 0, -0.07, 0);
  } else c.cil(0.055, 0.045, 0.035, '#ddd6c3', 0, -0.025, 0);
}

/** Cavalete de piso molhado. */
function cavalete(obra: Obra, x: number, z: number, giro: number): void {
  const c = obra.em(x, z, giro);
  for (const s of [-1, 1]) {
    c.caixa(0.3, 0.6, 0.016, '#d3a51f', 0, 0.3, s * 0.1, 'liso', [s * -0.32, 0, 0]);
    c.peca(new THREE.CircleGeometry(0.075, 3), '#26211a', 0, 0.38, s * 0.086, 'liso', [s > 0 ? -0.32 : 0.32 + Math.PI, 0, Math.PI / 2]);
    for (const y of [0.17, 0.225]) c.caixa(0.19, 0.022, 0.004, '#26211a', 0, y, s * (0.143 - (y - 0.17) * 0.33), 'liso', [s * -0.32, 0, 0]);
  }
}

function lixeira(obra: Obra, x: number, z: number, i: number): void {
  const c = obra.em(x, z);
  c.cil(0.23, 0.2, 0.74, '#6c6d66', 0, 0.37, 0);
  c.cil(0.245, 0.245, 0.05, '#3b3c39', 0, 0.75, 0);
  c.cil(0.17, 0.17, 0.02, '#0d0d0c', 0, 0.772, 0);
  c.cil(0.235, 0.232, 0.05, '#3b3c39', 0, 0.55, 0);
  // Um copo que não caiu dentro.
  if (i % 2) c.cil(0.035, 0.026, 0.1, '#d9d0bb', 0.36, 0.028, 0.18, 'liso', [Math.PI / 2, 0, 0.7]);
}

/** Papéis, copos e folhas soltos no chão, sempre nos mesmos lugares. */
function lixoSolto(obra: Obra): void {
  const rng = criarRng(431);
  const chao = quadrados('.p').map((q) => q.centro);
  for (let i = 0; i < 46; i++) {
    const q = chao[Math.floor(rng() * chao.length)]!;
    const c = obra.em(q.x + rng() * 1.8 - 0.9, q.z + rng() * 1.8 - 0.9, rng() * 6.28);
    if (i % 3 === 0) c.caixa(0.15, 0.002, 0.21, '#cfc6ae', 0, 0.006, 0);
    else if (i % 3 === 1) c.caixa(0.075, 0.002, 0.03, '#8f7f5c', 0, 0.006, 0);
    else c.peca(new THREE.CircleGeometry(0.055, 5).scale(1, 0.42, 1), '#6b5a31', 0, 0.012, 0, 'liso', [-Math.PI / 2 + 0.12, 0, 0]);
  }
  // Folhas que caíram dos vasos: plástico também se cansa.
  for (const { centro } of quadrados('y')) for (let i = 0; i < 9; i++) {
    const [a, r] = [rng() * 6.28, 0.62 + rng() * 0.6];
    const c = obra.em(centro.x + Math.sin(a) * r, centro.z + Math.cos(a) * r, rng() * 6.28);
    c.peca(new THREE.CircleGeometry(0.1, 6).scale(1, 0.3, 1), i % 3 ? '#4d5a30' : '#7a6a38', 0, 0.012, 0, 'liso', [-Math.PI / 2 + 0.1, 0, 0]);
  }
}

/** Guarda-corpo do mezanino que ninguém alcança, em volta do átrio. */
function mezanino(obra: Obra): void {
  for (const [x, z, giro, l] of [[-15.86, 3, LESTE, 22], [15.86, 3, OESTE, 22], [0, -7.86, SUL, 32], [0, 13.86, NORTE, 32]] as const) {
    const c = obra.em(x, z, giro);
    c.caixa(l, 0.07, 0.07, '#5a4631', 0, 5.35, 0.02, 'madeira');
    c.caixa(l, 0.05, 0.2, '#b8a98b', 0, 4.52, 0.02);
    const n = Math.round(l / 0.5);
    for (let i = 0; i <= n; i++) c.cil(0.013, 0.013, 0.8, '#6e6045', -l / 2 + (i * l) / n, 4.94, 0.02);
  }
}

export function detalhes(obra: Obra): void {
  for (const [x, z, g] of [[-16, 8.2, LESTE], [16, 7.4, OESTE], [-20, 20.2, LESTE], [18, -4, LESTE], [6, 21.4, OESTE], [-22, -12, NORTE]] as const) extintor(obra, x, z, g);
  for (const [x, z, g] of [[-8, 20, OESTE], [6, 18.6, OESTE], [-12, 24, NORTE], [2.4, 24, NORTE], [18, -18, LESTE], [18, 11, LESTE], [-32, 6.4, LESTE], [16, -2.2, OESTE]] as const) tomada(obra, x, z, g);
  LIXEIRAS.forEach((c, i) => lixeira(obra, (c.minX + c.maxX) / 2, (c.minZ + c.maxZ) / 2, i));
  cavalete(obra, 7.4, -3.4, 0.7);
  cavalete(obra, -12.6, 22.9, 1.9);
  for (const [x, z, y] of [[-24, -13, 3.4], [-22.5, 21, 3.4], [-12, 21, 3.4], [-2, 22.4, 3.4], [3.4, 19.2, 3.4], [11.2, 20.4, 3.4], [-25, 1.6, 3.4], [20.4, -20, 4.4], [20.4, -4, 4.4], [20.4, 4, 4.4]] as const) {
    noForro(obra, x, z, y, 0);
    noForro(obra, x + 1.2, z + 0.6, y, 1);
    noForro(obra, x - 1.1, z - 0.5, y, 2);
  }
  mezanino(obra);
  lixoSolto(obra);
}
