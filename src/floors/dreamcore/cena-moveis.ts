import * as THREE from 'three';
import type { Canto } from '../../render/obra';
import type { TipoDeMovel } from './casas';

/**
 * Móveis montados com peças simples. Cada um nasce virado para +z, ocupando
 * `l` (largura) por `p` (profundidade), a mesma área que colide.
 */
export interface Paleta {
  madeira: string;
  tecido: string;
  detalhe: string;
}

type Montar = (c: Canto, l: number, p: number, cor: Paleta, rng: () => number) => void;

const BRANCO = '#f6f1e8';
const METAL = '#c9ccd6';
const ESCURO = '#22202c';
const CORES = ['#e86a7a', '#5b8fd6', '#f2c14e', '#6fbf73', '#a97ad0', '#f08a4b'];
const sortear = (rng: () => number): string => CORES[Math.floor(rng() * CORES.length)]!;

function pernas(c: Canto, l: number, p: number, altura: number, cor: string): void {
  for (const dx of [-1, 1]) {
    for (const dz of [-1, 1]) c.caixa(0.07, altura, 0.07, cor, dx * (l / 2 - 0.08), altura / 2, dz * (p / 2 - 0.08));
  }
}

function tampo(c: Canto, l: number, p: number, altura: number, cor: Paleta): void {
  c.caixa(l, 0.08, p, cor.madeira, 0, altura, 0);
  pernas(c, l, p, altura, cor.madeira);
}

function xicara(c: Canto, x: number, y: number, z: number): void {
  c.cil(0.05, 0.04, 0.1, BRANCO, x, y + 0.05, z);
}

function lampada(c: Canto, x: number, y: number, z: number): void {
  c.cil(0.06, 0.09, 0.04, ESCURO, x, y + 0.02, z);
  c.cil(0.015, 0.015, 0.26, METAL, x, y + 0.17, z);
  c.cil(0.09, 0.15, 0.16, '#d99a55', x, y + 0.36, z, 'brilho');
}

/** Frente com portas e puxadores, usada por armários, geladeira e bancada. */
function portas(c: Canto, l: number, altura: number, z: number, quantas: number, y0: number): void {
  const largura = l / quantas;
  for (let i = 0; i < quantas; i++) {
    const x = -l / 2 + largura * (i + 0.5);
    c.caixa(0.02, altura, 0.01, ESCURO, x + largura / 2, y0 + altura / 2, z);
    c.bola(0.035, METAL, x + largura / 2 - 0.1, y0 + altura / 2, z + 0.02);
  }
}

function assento(c: Canto, l: number, p: number, cor: Paleta, lugares: number): void {
  pernas(c, l, p, 0.12, cor.madeira);
  c.caixa(l, 0.3, p, cor.tecido, 0, 0.27, 0);
  c.caixa(l, 0.62, 0.22, cor.tecido, 0, 0.72, -p / 2 + 0.11);
  for (const lado of [-1, 1]) c.caixa(0.18, 0.34, p, cor.tecido, lado * (l / 2 - 0.09), 0.58, 0);
  const vao = (l - 0.36) / lugares;
  for (let i = 0; i < lugares; i++) {
    c.caixa(vao - 0.04, 0.12, p - 0.28, cor.detalhe, -l / 2 + 0.18 + vao * (i + 0.5), 0.48, 0.1);
  }
  c.caixa(0.3, 0.3, 0.1, BRANCO, -l / 2 + 0.36, 0.68, -p / 2 + 0.28, 'liso', [-0.25, 0.3, 0]);
}

const sofa: Montar = (c, l, p, cor) => assento(c, l, p, cor, 3);
const poltrona: Montar = (c, l, p, cor) => assento(c, l, p, cor, 1);

const mesinha: Montar = (c, l, p, cor, rng) => {
  tampo(c, l, p, 0.42, cor);
  xicara(c, -l / 4, 0.46, 0);
  c.caixa(0.22, 0.05, 0.3, sortear(rng), l / 5, 0.49, 0, 'liso', [0, rng(), 0]);
};

const tv: Montar = (c, l, p, cor) => {
  c.caixa(l, 0.55, p, cor.madeira, 0, 0.275, 0);
  portas(c, l, 0.45, p / 2, 2, 0.05);
  c.caixa(0.8, 0.62, p * 0.8, '#4a423a', 0, 0.88, -0.03);
  c.caixa(0.56, 0.44, 0.02, '#7fa9b8', -0.07, 0.9, p * 0.38, 'brilho');
  for (const y of [1.02, 0.86]) c.cil(0.035, 0.035, 0.04, METAL, 0.3, y, p * 0.38, 'liso', [Math.PI / 2, 0, 0]);
  for (const lado of [-1, 1]) c.cil(0.008, 0.008, 0.5, METAL, lado * 0.14, 1.4, 0, 'liso', [0, 0, -lado * 0.55]);
};

const estante: Montar = (c, l, p, cor, rng) => {
  const altura = 2.1;
  for (const lado of [-1, 1]) c.caixa(0.07, altura, p, cor.madeira, lado * (l / 2 - 0.035), altura / 2, 0);
  c.caixa(l, altura, 0.04, cor.madeira, 0, altura / 2, -p / 2 + 0.02);
  for (let prateleira = 0; prateleira < 5; prateleira++) {
    const y = 0.04 + prateleira * 0.5;
    c.caixa(l, 0.05, p, cor.madeira, 0, y, 0);
    if (prateleira === 4) break;
    for (let x = -l / 2 + 0.12; x < l / 2 - 0.14; ) {
      const largura = 0.05 + rng() * 0.07;
      const alto = 0.24 + rng() * 0.18;
      if (rng() > 0.18) c.caixa(largura, alto, p * 0.6, sortear(rng), x + largura / 2, y + alto / 2 + 0.03, 0.02);
      x += largura + 0.012;
    }
  }
};

const planta: Montar = (c, l, _p, _cor, rng) => {
  c.cil(l * 0.34, l * 0.24, 0.4, '#c8724e', 0, 0.2, 0);
  c.cil(0.03, 0.04, 0.5, '#5d8a4a', 0, 0.62, 0);
  for (let i = 0; i < 9; i++) {
    c.bola(0.1 + rng() * 0.08, i % 2 ? '#4f9d5a' : '#76bd5e', (rng() - 0.5) * l * 0.7, 0.7 + rng() * 0.5, (rng() - 0.5) * l * 0.7);
  }
};

const abajur: Montar = (c) => {
  c.cil(0.16, 0.18, 0.05, ESCURO, 0, 0.025, 0);
  c.cil(0.025, 0.025, 1.4, METAL, 0, 0.73, 0);
  c.cil(0.14, 0.24, 0.3, '#e0a860', 0, 1.55, 0, 'brilho');
};

const cama: Montar = (c, l, p, cor) => {
  c.caixa(l, 0.32, p, cor.madeira, 0, 0.16, 0);
  c.caixa(l - 0.12, 0.22, p - 0.12, BRANCO, 0, 0.42, 0);
  c.caixa(l - 0.08, 0.08, p * 0.66, cor.tecido, 0, 0.56, p * 0.16);
  c.caixa(l - 0.06, 0.09, 0.22, cor.detalhe, 0, 0.57, -p * 0.17);
  c.caixa(l * 0.6, 0.14, 0.4, BRANCO, 0, 0.59, -p / 2 + 0.38);
  c.caixa(l, 1.1, 0.12, cor.madeira, 0, 0.55, -p / 2 + 0.06);
  // Um ursinho esquecido em cima da coberta.
  c.bola(0.13, '#b98556', 0.3, 0.72, p * 0.12);
  c.bola(0.09, '#b98556', 0.3, 0.9, p * 0.12);
  for (const lado of [-1, 1]) c.bola(0.035, '#8a5f3c', 0.3 + lado * 0.07, 0.98, p * 0.12);
};

const criado: Montar = (c, l, p, cor) => {
  c.caixa(l, 0.6, p, cor.madeira, 0, 0.3, 0);
  portas(c, l, 0.45, p / 2, 1, 0.08);
  lampada(c, 0, 0.6, 0);
};

const guardaroupa: Montar = (c, l, p, cor) => {
  c.caixa(l, 2.2, p, cor.madeira, 0, 1.1, 0);
  c.caixa(l + 0.08, 0.1, p + 0.08, cor.detalhe, 0, 2.24, 0);
  portas(c, l, 2, p / 2, 2, 0.12);
};

const bau: Montar = (c, l, p, cor) => {
  c.caixa(l, 0.4, p, cor.madeira, 0, 0.2, 0);
  c.cil(p / 2, p / 2, l, cor.madeira, 0, 0.4, 0, 'liso', [0, 0, Math.PI / 2]);
  for (const x of [-l * 0.3, l * 0.3]) c.caixa(0.06, 0.42, p + 0.02, '#8c7a3a', x, 0.21, 0);
  c.caixa(0.1, 0.12, 0.03, '#e2c04f', 0, 0.36, p / 2);
};

const escrivaninha: Montar = (c, l, p, cor, rng) => {
  tampo(c, l, p, 0.76, cor);
  c.caixa(0.34, 0.005, 0.26, BRANCO, -0.15, 0.805, 0.05, 'liso', [0, 0.2, 0]);
  c.caixa(0.26, 0.005, 0.34, BRANCO, 0.14, 0.81, 0, 'liso', [0, -0.5, 0]);
  for (let i = 0; i < 4; i++) c.cil(0.014, 0.014, 0.2, sortear(rng), -0.4 + i * 0.05, 0.815, 0.1, 'liso', [Math.PI / 2, 0, i * 0.3]);
  lampada(c, l / 2 - 0.22, 0.8, -p / 4);
};

const cadeira: Montar = (c, l, p, cor) => {
  pernas(c, l, p, 0.44, cor.madeira);
  c.caixa(l, 0.07, p, cor.detalhe, 0, 0.47, 0);
  for (const lado of [-1, 1]) c.caixa(0.05, 0.55, 0.05, cor.madeira, lado * (l / 2 - 0.05), 0.78, -p / 2 + 0.04);
  c.caixa(l, 0.18, 0.05, cor.madeira, 0, 0.98, -p / 2 + 0.04);
};

const bancada: Montar = (c, l, p, cor) => {
  c.caixa(l, 0.86, p - 0.04, cor.tecido, 0, 0.43, -0.02);
  c.caixa(l + 0.02, 0.07, p, BRANCO, 0, 0.9, 0);
  portas(c, l, 0.7, p / 2 - 0.04, 4, 0.08);
  c.caixa(0.6, 0.01, p * 0.6, '#8a93a8', -l * 0.2, 0.94, 0);
  c.cil(0.02, 0.02, 0.24, METAL, -l * 0.2, 1.06, -p * 0.32);
  c.caixa(0.04, 0.04, 0.16, METAL, -l * 0.2, 1.18, -p * 0.22);
  c.cil(0.17, 0.15, 0.18, '#d8574f', l * 0.27, 1.03, 0);
  c.cil(0.18, 0.18, 0.02, '#b8433c', l * 0.27, 1.13, 0);
};

const geladeira: Montar = (c, l, p, _cor, rng) => {
  c.caixa(l, 1.9, p, '#dff1ee', 0, 0.95, 0);
  c.caixa(l, 0.02, 0.01, ESCURO, 0, 1.3, p / 2);
  for (const y of [1.55, 0.9]) c.caixa(0.05, 0.4, 0.05, METAL, l * 0.3, y, p / 2 + 0.03);
  for (let i = 0; i < 6; i++) c.caixa(0.08, 0.08, 0.02, sortear(rng), (rng() - 0.6) * l * 0.6, 1.4 + rng() * 0.4, p / 2 + 0.01);
};

const mesa: Montar = (c, l, p, cor, rng) => {
  tampo(c, l, p, 0.76, cor);
  c.caixa(l * 0.55, 0.008, p + 0.02, cor.tecido, 0, 0.806, 0);
  for (const dx of [-1, 1]) c.cil(0.16, 0.13, 0.03, BRANCO, dx * l * 0.28, 0.82, 0);
  c.cil(0.18, 0.11, 0.1, cor.detalhe, 0, 0.86, 0);
  for (let i = 0; i < 4; i++) c.bola(0.07, sortear(rng), (rng() - 0.5) * 0.18, 0.93, (rng() - 0.5) * 0.18);
  xicara(c, l * 0.1, 0.8, p * 0.35);
};

const armario: Montar = (c, l, p, cor) => {
  c.caixa(l, 0.9, p, cor.madeira, 0, 0.45, 0);
  portas(c, l, 0.75, p / 2, 3, 0.08);
  c.caixa(l, 1.1, 0.05, cor.madeira, 0, 1.5, -p / 2 + 0.03);
  for (const y of [1.35, 1.75, 2.1]) c.caixa(l, 0.05, p * 0.8, cor.madeira, 0, y, -p * 0.1);
  for (const y of [1.45, 1.85]) {
    for (let x = -l / 2 + 0.25; x < l / 2 - 0.1; x += 0.35) c.cil(0.13, 0.13, 0.02, BRANCO, x, y + 0.04, -p * 0.2, 'liso', [Math.PI / 2 - 0.15, 0, 0]);
  }
};

const cavalinho: Montar = (c, _l, _p, cor) => {
  for (const lado of [-1, 1]) {
    c.caixa(0.06, 0.06, 0.8, cor.detalhe, lado * 0.18, 0.07, 0);
    for (const dz of [-1, 1]) c.caixa(0.06, 0.06, 0.26, cor.detalhe, lado * 0.18, 0.12, dz * 0.48, 'liso', [-dz * 0.4, 0, 0]);
    for (const dz of [-0.26, 0.26]) c.caixa(0.07, 0.42, 0.07, BRANCO, lado * 0.14, 0.32, dz);
  }
  c.caixa(0.34, 0.26, 0.74, BRANCO, 0, 0.62, 0);
  c.caixa(0.2, 0.42, 0.18, BRANCO, 0, 0.9, 0.32, 'liso', [0.35, 0, 0]);
  c.caixa(0.22, 0.2, 0.36, BRANCO, 0, 1.12, 0.46);
  c.caixa(0.08, 0.46, 0.08, '#e86a7a', 0, 1.02, 0.24, 'liso', [0.35, 0, 0]);
  c.caixa(0.36, 0.05, 0.3, '#e86a7a', 0, 0.77, -0.02);
  c.caixa(0.08, 0.34, 0.08, '#e86a7a', 0, 0.55, -0.42, 'liso', [-0.5, 0, 0]);
  for (const lado of [-1, 1]) c.bola(0.025, ESCURO, lado * 0.115, 1.16, 0.55);
};

const blocos: Montar = (c, l, p, _cor, rng) => {
  const lado = 0.3;
  const pilhas: [number, number, number][] = [[-0.3, -0.25, 2], [0.08, -0.2, 3], [-0.1, 0.22, 1], [0.32, 0.25, 1]];
  for (const [x, z, altura] of pilhas) {
    for (let i = 0; i < altura; i++) c.caixa(lado, lado, lado, sortear(rng), x * l, lado / 2 + i * lado, z * p, 'liso', [0, rng() - 0.5, 0]);
  }
  c.bola(0.17, '#e86a7a', -l * 0.34, 0.17, p * 0.3);
};

const barraca: Montar = (c, l, _p, cor) => {
  const raio = l * 0.7;
  c.peca(new THREE.ConeGeometry(raio, 1.55, 4), cor.tecido, 0, 0.78, 0, 'liso', [0, Math.PI / 4, 0]);
  c.peca(new THREE.ConeGeometry(0.28, 0.85, 3), ESCURO, 0, 0.42, l * 0.42, 'liso', [-0.42, 0, 0]);
  c.cil(0.012, 0.012, 0.3, METAL, 0, 1.68, 0);
  c.caixa(0.22, 0.13, 0.01, '#f2c14e', 0.12, 1.76, 0);
};

const piano: Montar = (c, l, p, cor) => {
  c.caixa(l, 1.25, p * 0.6, cor.madeira, 0, 0.625, -p * 0.2);
  c.caixa(l, 0.12, p * 0.4, cor.madeira, 0, 0.72, p * 0.3);
  for (const lado of [-1, 1]) c.caixa(0.09, 0.66, 0.09, cor.madeira, lado * (l / 2 - 0.05), 0.33, p * 0.42);
  c.caixa(l - 0.2, 0.03, p * 0.24, BRANCO, 0, 0.8, p * 0.34);
  for (let i = 0; i < 14; i++) c.caixa(0.05, 0.03, p * 0.14, ESCURO, -l / 2 + 0.18 + i * ((l - 0.36) / 13), 0.82, p * 0.29);
  c.caixa(0.55, 0.36, 0.02, BRANCO, 0, 1.06, p * 0.11, 'liso', [-0.18, 0, 0]);
  lampada(c, l * 0.32, 1.25, -p * 0.2);
};

const banco: Montar = (c, l, p, cor) => {
  pernas(c, l, p, 0.44, cor.madeira);
  c.caixa(l, 0.1, p, cor.tecido, 0, 0.49, 0);
};

const vitrola: Montar = (c, l, p, cor) => {
  tampo(c, l, p, 0.6, cor);
  c.caixa(l * 0.8, 0.18, p * 0.8, '#6b3f2c', 0, 0.73, 0);
  c.cil(0.22, 0.22, 0.02, ESCURO, -0.05, 0.83, 0);
  c.cil(0.07, 0.07, 0.025, '#e86a7a', -0.05, 0.835, 0);
  c.peca(new THREE.ConeGeometry(0.26, 0.5, 10, 1, true), '#d9b45a', 0.16, 1.14, -0.08, 'liso', [Math.PI + 0.5, 0, -0.4]);
  c.cil(0.02, 0.02, 0.24, '#d9b45a', 0.2, 0.92, -0.14);
};

const globo: Montar = (c, _l, _p, cor) => {
  c.cil(0.2, 0.24, 0.06, cor.madeira, 0, 0.03, 0);
  c.cil(0.035, 0.035, 0.75, cor.madeira, 0, 0.42, 0);
  c.bola(0.27, '#4f86c6', 0, 1.02, 0);
  for (const [x, y, z] of [[0.16, 1.12, 0.14], [-0.18, 0.98, 0.13], [0.05, 0.86, -0.2]] as const) c.bola(0.1, '#6fbf73', x, y, z);
  c.peca(new THREE.TorusGeometry(0.31, 0.014, 6, 24), '#d9b45a', 0, 1.02, 0, 'liso', [0, 0, 0.4]);
};

export const MONTAR: Record<TipoDeMovel, Montar> = {
  sofa, mesinha, tv, estante, planta, abajur, cama, criado, guardaroupa, bau, escrivaninha, cadeira,
  bancada, geladeira, mesa, armario, cavalinho, blocos, barraca, piano, banco, vitrola, poltrona, globo,
};
