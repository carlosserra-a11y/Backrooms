import * as THREE from 'three';
import type { EmFatias } from '../../core/fatias';
import type { Vec2 } from '../../core/math';
import { criarRng } from '../../core/rng';
import { criarBosque, folhagem, type Pe } from '../../render/arvore';
import { desgastar } from '../../render/desgaste';
import { criarObra, type Canto } from '../../render/obra';
import { acabado } from '../../render/superficies';
import { grao } from '../../render/texturas';
import { relva } from '../dreamcore/cena-vegetacao';
import type { LuzDaHora } from '../dreamcore/hora';
import { portasDosVizinhos, vizinhanca } from './cena-casa';
import { ARVORES, BALANCO, CABANAS, CARRO, CASA, comodoDe, FACHADA, LIMITES, LOTE, MOVEIS, POSTES, REPETE, RUA, VARAL } from './layout';

const FERRO = '#6f6a62';

/** Asfalto e cimento: o grão vira pedrinha, e a umidade desenha remendos. */
function pavimento(cor: string, repetir: readonly [number, number], umido: number): THREE.MeshStandardMaterial {
  const mapa = grao();
  mapa.repeat.set(...repetir);
  mapa.colorSpace = THREE.SRGBColorSpace;
  return desgastar(new THREE.MeshStandardMaterial({ color: cor, map: mapa, bumpMap: mapa, bumpScale: 0.8, roughness: 0.94 }), { umido });
}

function plano(l: number, p: number, x: number, z: number, y: number, m: THREE.Material): THREE.Mesh {
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(l, p).rotateX(-Math.PI / 2).translate(x, y, z), m);
  malha.receiveShadow = true;
  return malha;
}

function chaoDaRua(c: Canto): THREE.Mesh[] {
  const [n, r, s] = [RUA.calcadaNorte, RUA.pista, RUA.calcadaSul];
  const asfalto = pavimento('#85807a', [70, 4], 0.55);
  const cimento = pavimento('#d8cbb6', [90, 1.4], 0.3);
  // Faixa do meio, apagada em pedaços, e as juntas da calçada.
  for (let x = -76; x < 76; x += 3.4) c.caixa(1.7, 0.006, 0.13, x % 5 < 2 ? '#b08f3f' : '#c29e45', x, 0.018, (r[0] + r[1]) / 2);
  for (let x = -60; x <= 60; x += 1.6) for (const z of [(n[0] + n[1]) / 2, (s[0] + s[1]) / 2]) c.caixa(0.025, 0.006, 1.6, '#8f8676', x, 0.032, z);
  for (const z of [r[0], r[1]]) c.caixa(150, 0.06, 0.16, '#b3a995', 0, 0.02, z);
  // Entrada do carro e o caminho até a porta, em todas as casas.
  for (const k of [-2, -1, 0, 1, 2]) {
    c.caixa(4.6, 0.03, n[0] - FACHADA, '#bdb19d', k * REPETE + 6.5, 0.012, (n[0] + FACHADA) / 2);
    c.caixa(4.6, 0.03, 22 - s[1], '#bdb19d', k * REPETE - 6.5, 0.012, (22 + s[1]) / 2);
    for (let i = 0; i < 3; i++) {
      c.caixa(1.2, 0.03, 0.62, '#c9bda6', k * REPETE + 1.5, 0.014, 5.95 + i * 0.4 - 0.3 * (i === 0 ? 1 : 0), 'liso', [0, i * 0.03, 0]);
      c.caixa(1.2, 0.03, 0.9, '#c9bda6', k * REPETE - 1.5, 0.014, 18.6 + i * 1.1);
    }
  }
  // Bueiro e remendos de piche.
  c.cil(0.36, 0.36, 0.02, '#4b4843', -7.5, 0.016, 10.2);
  c.caixa(1.9, 0.01, 1.2, '#4c4945', 5.2, 0.012, 14.2, 'liso', [0, 0.2, 0]);
  return [plano(150, r[1] - r[0], 0, (r[0] + r[1]) / 2, 0.01, asfalto), plano(150, n[1] - n[0], 0, (n[0] + n[1]) / 2, 0.028, cimento), plano(150, s[1] - s[0], 0, (s[0] + s[1]) / 2, 0.028, cimento)];
}

/** Sedã quadrado dos anos 80, estacionado há tempo demais. */
function carro(c: Canto): void {
  const cor = '#8a3d30';
  const { l, p } = CARRO;
  const perfil = (pontos: readonly (readonly [number, number])[], largura: number, tinta: string, balde?: 'vidro'): void => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pontos.map(([x, y]) => new THREE.Vector2(x, y))), { depth: largura - 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
    c.peca(g.translate(0, 0, -(largura - 0.08) / 2), tinta, 0, 0, 0, balde);
  };
  perfil([[-l / 2, 0.36], [-l / 2, 0.78], [-l / 2 + 0.1, 0.86], [-0.95, 0.9], [1.3, 0.92], [l / 2 - 0.06, 0.86], [l / 2, 0.76], [l / 2, 0.36], [1.72, 0.3], [-1.72, 0.3]], p, cor);
  perfil([[-0.86, 0.9], [-0.38, 1.33], [0.98, 1.34], [1.36, 0.92]], p - 0.24, '#1d1f22');
  perfil([[-0.36, 1.32], [-0.3, 1.375], [0.93, 1.38], [0.99, 1.33]], p - 0.18, cor);
  for (const s of [-1, 1]) {
    for (const x of [-0.62, 0.3, 1.2]) c.caixa(0.06, 0.45, 0.03, cor, x + (x > 1 ? 0 : 0), 1.11, s * (p / 2 - 0.1), 'liso', [0, 0, x < 0 ? -0.82 : x > 1 ? 0.7 : 0]);
    c.caixa(l - 0.2, 0.05, 0.03, '#c9c3b4', 0, 0.62, s * (p / 2 + 0.01));
    for (const x of [-0.1, 0.72]) c.caixa(0.16, 0.03, 0.03, '#c9c3b4', x, 0.8, s * (p / 2 + 0.012));
    for (const x of [-1.32, 1.3]) {
      c.cil(0.31, 0.31, 0.2, '#191817', x, 0.31, s * (p / 2 - 0.11), 'liso', [Math.PI / 2, 0, 0]);
      c.cil(0.17, 0.17, 0.21, '#a9a497', x, 0.31, s * (p / 2 - 0.105), 'liso', [Math.PI / 2, 0, 0]);
    }
    c.caixa(0.05, 0.14, 0.34, '#efe3bd', -l / 2 - 0.02, 0.66, s * 0.6);
    c.caixa(0.05, 0.14, 0.36, '#7c1f1b', l / 2 + 0.02, 0.68, s * 0.6);
  }
  for (const s of [-1, 1]) c.caixa(0.12, 0.13, p, '#b5afa1', (s * l) / 2 + s * 0.05, 0.42, 0);
  c.caixa(0.03, 0.13, 0.72, '#26241f', -l / 2 - 0.02, 0.66, 0);
  c.caixa(0.02, 0.11, 0.4, '#e6dfc8', l / 2 + 0.12, 0.46, 0);
}

function poste(c: Canto): void {
  c.cil(0.09, 0.13, 7.2, '#7d6a54', 0, 3.6, 0, 'casca');
  c.caixa(1.5, 0.1, 0.1, '#6d5a45', 0, 6.7, 0, 'madeira');
  for (const x of [-0.6, 0, 0.6]) c.cil(0.035, 0.045, 0.12, '#cfd6cf', x, 6.81, 0);
  c.cil(0.03, 0.03, 1.5, FERRO, 0, 5.55, 0.7, 'liso', [Math.PI / 2 - 0.12, 0, 0]);
  c.caixa(0.2, 0.09, 0.46, '#8e897c', 0, 5.6, 1.55);
}

/** Fios frouxos de poste a poste. */
function fios(): THREE.LineSegments {
  const pontos: number[] = [];
  const ligar = (a: THREE.Vector3, b: THREE.Vector3): void => {
    for (let i = 0; i < 12; i++) for (const t of [i / 12, (i + 1) / 12]) pontos.push(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - 0.8 * 4 * t * (1 - t), a.z + (b.z - a.z) * t);
  };
  for (const z of [8, 17]) {
    const xs = [-70, ...POSTES.filter((p) => p.z === z).map((p) => p.x), 70];
    for (let i = 1; i < xs.length; i++) for (const d of [-0.6, 0, 0.6]) ligar(new THREE.Vector3(xs[i - 1]! + d, 6.86, z), new THREE.Vector3(xs[i]! + d, 6.86, z));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pontos, 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#2a2622' }));
}

function cadeiraDePlastico(c: Canto): void {
  const branco = '#eee7da';
  c.caixa(0.5, 0.04, 0.48, branco, 0, 0.43, 0);
  for (const x of [-0.22, 0.22]) for (const z of [-0.2, 0.2]) c.caixa(0.055, 0.44, 0.055, branco, x, 0.21, z, 'liso', [z * 0.3, 0, -x * 0.3]);
  for (let i = -2; i <= 2; i++) c.caixa(0.065, 0.46, 0.022, branco, i * 0.095, 0.7, -0.25, 'liso', [-0.16, 0, 0]);
  c.caixa(0.54, 0.09, 0.03, branco, 0, 0.93, -0.29, 'liso', [-0.16, 0, 0]);
  for (const s of [-1, 1]) {
    c.caixa(0.06, 0.03, 0.46, branco, s * 0.27, 0.66, -0.02);
    c.caixa(0.05, 0.24, 0.05, branco, s * 0.27, 0.54, 0.19);
  }
}

function quintal(em: (x: number, z: number, giro?: number) => Canto): void {
  cadeiraDePlastico(em(-4.7, -13, 0.5));
  // Uma segunda cadeira, caída.
  const caida = em(-3.5, -11.6, 2.1);
  caida.caixa(0.5, 0.48, 0.04, '#e6dfd2', 0, 0.26, 0);
  for (const x of [-0.22, 0.22]) for (const y of [0.06, 0.46]) caida.caixa(0.05, 0.05, 0.44, '#e6dfd2', x, y, 0.22);
  // Balanço: um assento ainda se mexe (cena), o outro está quebrado.
  const b = em(BALANCO.x, BALANCO.z);
  for (const s of [-1, 1]) for (const k of [-1, 1]) b.cil(0.035, 0.035, 2.5, '#9a5a3a', s * 1.7, 1.16, k * 0.4, 'liso', [-k * 0.34, 0, 0]);
  b.cil(0.04, 0.04, 3.5, '#9a5a3a', 0, 2.33, 0, 'liso', [0, 0, Math.PI / 2]);
  for (const x of [-0.8, -0.3]) b.cil(0.008, 0.008, 1.85, FERRO, x, 1.4, 0);
  b.caixa(0.6, 0.04, 0.26, '#7d4a30', -0.55, 0.47, 0, 'madeira');
  // Varal.
  const v = em(VARAL.x, VARAL.z);
  for (const s of [-1, 1]) {
    v.cil(0.045, 0.05, 2.1, '#8d8574', s * VARAL.meia, 1.05, 0);
    v.caixa(0.05, 0.05, 1.1, '#8d8574', s * VARAL.meia, 2.05, 0);
  }
  for (const z of [-0.45, 0.45]) v.cil(0.006, 0.006, VARAL.meia * 2, '#d8d2c2', 0, 2.07, z, 'liso', [0, 0, Math.PI / 2]);
  // Piscininha de plástico com água velha.
  const p = em(5.2, -10.4);
  for (const [r, cor] of [[1, '#5f94a8'], [0.98, '#d9765a'], [0.96, '#5f94a8']] as const) p.peca(new THREE.TorusGeometry(r, 0.075, 8, 28), cor, 0, 0.09 + (1 - r) * 5.5, 0, 'liso', [Math.PI / 2, 0, 0]);
  p.cil(0.95, 0.95, 0.03, '#3f5f5c', 0, 0.16, 0, 'vidro');
  p.cil(0.96, 0.96, 0.02, '#4f7f86', 0, 0.03, 0);
  p.bola(0.11, '#e0b03c', 0.35, 0.22, -0.2);
  // Casa de cachorro. O nome foi raspado.
  const k = em(-12.2, -14.4, Math.PI / 2);
  k.caixa(1, 0.62, 0.84, '#9c4d38', 0, 0.32, 0, 'madeira');
  for (const s of [-1, 1]) k.caixa(0.72, 0.05, 1, '#6f4538', s * 0.27, 0.8, 0, 'telha', [0, 0, -s * 0.72]);
  k.caixa(0.42, 0.44, 0.02, '#120d0b', 0, 0.26, 0.425);
  k.cil(0.16, 0.13, 0.07, '#8d99a0', 0.62, 0.06, 0.75);
  // Caixa de areia com um castelo que ninguém desmanchou.
  const a = em(10.6, -20.6);
  for (const s of [-1, 1]) {
    a.caixa(1.7, 0.24, 0.1, '#8d6a48', 0, 0.12, s * 0.8, 'madeira');
    a.caixa(0.1, 0.24, 1.7, '#8d6a48', s * 0.8, 0.12, 0, 'madeira');
  }
  a.caixa(1.6, 0.14, 1.6, '#d3b683', 0, 0.09, 0);
  a.peca(new THREE.CylinderGeometry(0.12, 0.17, 0.22, 10), '#c9aa76', -0.42, 0.26, 0.3);
  a.peca(new THREE.CylinderGeometry(0.09, 0.13, 0.16, 10), '#c9aa76', -0.18, 0.23, 0.42);
  a.caixa(0.14, 0.02, 0.2, '#c4472f', 0.45, 0.17, 0.42, 'liso', [0, 0.5, 0]);
  // Triciclo tombado no caminho e uma bola murcha.
  const t = em(-0.6, -10.6, 0.7);
  t.peca(new THREE.TorusGeometry(0.2, 0.03, 8, 20), '#2a2724', 0, 0.2, 0.42);
  for (const s of [-1, 1]) t.peca(new THREE.TorusGeometry(0.11, 0.026, 8, 16), '#2a2724', s * 0.2, 0.12, -0.3, 'liso', [0, Math.PI / 2, 0]);
  t.cil(0.022, 0.022, 0.8, '#b13a2c', 0, 0.3, 0.05, 'liso', [Math.PI / 2 - 0.2, 0, 0]);
  t.caixa(0.2, 0.04, 0.22, '#3a3430', 0, 0.42, -0.16);
  t.cil(0.016, 0.016, 0.42, '#c9c3b4', 0, 0.56, 0.36, 'liso', [0, 0, Math.PI / 2]);
  em(1.2, -18.2).peca(new THREE.SphereGeometry(0.15, 16, 12).scale(1, 0.72, 1), '#c95a3a', 0, 0.1, 0);
  // Mangueira enrolada na parede dos fundos.
  for (let i = 0; i < 4; i++) em(0.2, CASA.z0 - 0.24).peca(new THREE.TorusGeometry(0.2 + i * 0.026, 0.018, 6, 22), '#4d7a4a', 0, 0.9, i % 2 ? 0 : -0.03);
}

function frente(em: (x: number, z: number, giro?: number) => Canto): void {
  carro(em(CARRO.x, CARRO.z));
  for (const p of POSTES) poste(em(p.x, p.z, p.z < 12 ? 0 : Math.PI));
  // Caixa de correio cheia de cartas iguais.
  const cx = em(-1.1, 8);
  cx.caixa(0.1, 1.05, 0.1, '#8d6a48', 0, 0.52, 0, 'madeira');
  cx.caixa(0.24, 0.22, 0.46, '#7f8d8a', 0, 1.14, 0);
  cx.peca(new THREE.CylinderGeometry(0.12, 0.12, 0.46, 16, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), '#7f8d8a', 0, 1.25, 0);
  cx.caixa(0.02, 0.18, 0.06, '#b13a2c', 0.13, 1.32, 0.1);
  for (let i = 0; i < 5; i++) cx.caixa(0.16, 0.012, 0.22, '#efe5cb', 0, 1.09 + i * 0.03, 0.2, 'liso', [0, (i % 3) * 0.09 - 0.09, 0]);
  // Ponto de ônibus: o banco, a placa e ninguém.
  const b = em(-18, 17.45, Math.PI);
  for (let i = 0; i < 3; i++) b.caixa(1.8, 0.04, 0.13, '#8d6a48', 0, 0.45, -0.16 + i * 0.15, 'madeira');
  for (let i = 0; i < 2; i++) b.caixa(1.8, 0.12, 0.03, '#8d6a48', 0, 0.64 + i * 0.17, -0.24, 'madeira');
  for (const s of [-1, 1]) b.caixa(0.06, 0.8, 0.42, FERRO, s * 0.78, 0.36, -0.04);
  const p = em(-19.4, 17.45);
  p.cil(0.03, 0.03, 2.4, '#8f8a7e', 0, 1.2, 0);
  p.caixa(0.42, 0.56, 0.03, '#d9b45a', 0, 2.2, 0);
  p.caixa(0.32, 0.2, 0.04, '#3a3a40', 0, 2.27, 0);
  // Cavaletes nas pontas: a rua continua, mas é a mesma.
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const k = em(s * (RUA.fimX + 0.35), 5 + i * 3.1, Math.PI / 2);
    for (const y of [0.55, 0.95]) for (let q = 0; q < 6; q++) k.caixa(0.45, 0.2, 0.04, q % 2 ? '#c9572f' : '#e9e0cc', -1.12 + q * 0.45, y, 0, 'madeira');
    for (const x of [-1.1, 1.1]) for (const z of [-0.2, 0.2]) k.caixa(0.06, 1.15, 0.06, '#8d7a5e', x, 0.55, z, 'madeira', [z * 1.6, 0, 0]);
    k.bola(0.09, '#ff9a3a', 1.1, 1.22, 0, i % 2 ? 'brilho' : 'liso');
  }
  // Floreiras embaixo das janelas da sala.
  const rng = criarRng(62);
  for (const x of [-7, -3]) {
    const f = em(x, FACHADA + 0.32);
    f.caixa(1.9, 0.2, 0.26, '#7c4a34', 0, 0.76, 0, 'madeira');
    for (let i = 0; i < 16; i++) {
      f.bola(0.075, i % 2 ? '#5b7a3c' : '#6f8d45', -0.85 + i * 0.113, 0.9 + rng() * 0.05, (rng() - 0.5) * 0.12);
      f.bola(0.042, ['#c9503a', '#e6b24a', '#efe3cf'][i % 3]!, -0.85 + i * 0.113, 1 + rng() * 0.08, (rng() - 0.3) * 0.16);
    }
  }
}

/** Cerca alta de tábuas em volta dos quintais, com frestas e alturas diferentes. */
function cerca(): THREE.InstancedMesh {
  const rng = criarRng(83);
  const tabuas: [number, number, number][] = [];
  const linha = (x0: number, z0: number, x1: number, z1: number): void => {
    const d = Math.hypot(x1 - x0, z1 - z0);
    for (let i = 0; i * 0.17 < d; i++) tabuas.push([x0 + ((x1 - x0) * i * 0.17) / d, z0 + ((z1 - z0) * i * 0.17) / d, x0 === x1 ? 1 : 0]);
  };
  const { x0, x1, fundo } = LOTE;
  linha(x0, 3, x0, fundo);
  linha(x1, 3, x1, fundo);
  linha(x0, fundo, x1, fundo);
  linha(x0 - 3, 3, x0, 3);
  linha(x1, 3, x1 + 3, 3);
  for (const k of [-1, 0]) linha(k * REPETE + 10, 22.9, k * REPETE + 16, 22.9);
  const malha = new THREE.InstancedMesh(new THREE.BoxGeometry(0.155, 1.95, 0.03).translate(0, 0.97, 0), acabado('madeira', { color: '#c2a27c' }), tabuas.length);
  const [m, q, e, cor] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Color()];
  tabuas.forEach(([x, z, lado], i) => {
    q.setFromEuler(e.set(0, lado ? Math.PI / 2 : 0, (rng() - 0.5) * 0.03, 'YXZ'));
    malha.setMatrixAt(i, m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, 0.95 + rng() * 0.09, 1)));
    malha.setColorAt(i, cor.setScalar(0.74 + rng() * 0.26));
  });
  malha.castShadow = malha.receiveShadow = true;
  malha.computeBoundingSphere();
  return malha;
}

/** Lençóis no varal e as duas cabanas: pano que respira. */
function panos() {
  const tempo = { value: 0 };
  const m = acabado('estofado', { color: '#e9dcc4', side: THREE.DoubleSide, vertexColors: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.tempo = tempo;
    s.vertexShader = `uniform float tempo;\nattribute float solto;\n${s.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      transformed.z += solto * (sin(tempo * 1.7 + position.x * 1.9) * 0.16 + sin(tempo * 2.9 + position.y * 3.1 + position.x) * 0.07);`,
    );
  };
  m.customProgramCacheKey = () => 'pano-do-varal';
  const pecas: THREE.BufferGeometry[] = [];
  const tingir = (g: THREE.BufferGeometry, cor: string, solto: (x: number, y: number) => number): THREE.BufferGeometry => {
    const n = g.getAttribute('position').count;
    const p = g.getAttribute('position');
    const c = new THREE.Color(cor);
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
    g.setAttribute('solto', new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => solto(p.getX(i), p.getY(i))), 1));
    return g;
  };
  const doVaral = (x: number, l: number, a: number, z: number, cor: string) =>
    pecas.push(tingir(new THREE.PlaneGeometry(l, a, 12, 10).translate(0, -a / 2, 0), cor, (_, y) => (-y / a) ** 1.4).translate(VARAL.x + x, 2.06, VARAL.z + z));
  doVaral(-1.35, 1.9, 1.55, -0.45, '#fff6e6');
  doVaral(0.95, 2, 1.5, -0.45, '#d9b48c');
  doVaral(-1.75, 0.6, 0.8, 0.45, '#b8c6c2');
  doVaral(-0.7, 0.55, 1.15, 0.45, '#c98a74');
  doVaral(0.6, 0.9, 1.25, 0.45, '#f3e6cc');
  // Cabana: quatro panos caindo de um pico, com a entrada aberta.
  for (const [i, { pos, meia }] of CABANAS.entries()) {
    const alto = i ? 1.5 : 1.3;
    for (let k = 0; k < 4; k++) {
      const g = new THREE.PlaneGeometry(1, 1, 10, 8);
      const p = g.getAttribute('position');
      for (let v = 0; v < p.count; v++) {
        const [u, h] = [p.getX(v), p.getY(v) + 0.5];
        const abre = k === (i ? 1 : 3) ? 1 : 0;
        const largo = meia * (1 - h * 0.97);
        // Barriga do pano entre o pico e o chão, e a fenda da entrada.
        const x = u * 2 * largo + abre * Math.sign(u || 1) * largo * 0.42 * (1 - h) * (1 - Math.abs(u) * 2);
        p.setXYZ(v, x, h * alto + 0.02, largo - Math.sin(h * Math.PI) * 0.09);
      }
      g.computeVertexNormals();
      pecas.push(tingir(g.rotateY((k * Math.PI) / 2), i ? '#a9623f' : k % 2 ? '#dfd0ae' : '#c9b48e', () => 0).translate(pos.x, 0, pos.z));
    }
  }
  return { pecas, material: m, tempo };
}

/** Avião pequeno e alto, com o rastro: passa, some, e é sempre o mesmo voo. */
function aviao() {
  const obra = criarObra();
  const c = obra.em();
  c.cil(0.9, 0.9, 13, '#efe8dc', 0, 0, 0, 'liso', [0, 0, Math.PI / 2]);
  c.peca(new THREE.SphereGeometry(0.9, 12, 8).scale(1.8, 1, 1), '#efe8dc', 6.5, 0, 0);
  c.peca(new THREE.ConeGeometry(0.9, 3.4, 12).rotateZ(Math.PI / 2), '#efe8dc', -8.1, 0.15, 0);
  for (const s of [-1, 1]) {
    c.caixa(2.3, 0.16, 8, '#d8cfc0', -0.6, -0.3, s * 4.2, 'liso', [0, s * 0.42, 0]);
    c.caixa(1.1, 0.12, 2.6, '#d8cfc0', -8.4, 0.5, s * 1.5, 'liso', [0, s * 0.4, 0]);
    c.cil(0.42, 0.36, 1.8, '#8d8778', 0.4, -0.95, s * 3, 'liso', [0, 0, Math.PI / 2]);
  }
  c.caixa(1.8, 2.6, 0.14, '#b5563a', -8.7, 1.6, 0, 'liso', [0, 0, 0.45]);
  const grupo = obra.construir();
  grupo.traverse((o) => (o.castShadow = o.receiveShadow = false));
  const rastro = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 3.2).rotateX(-Math.PI / 2).translate(-86, 0, 0),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      uniforms: { cor: { value: new THREE.Color('#fff0dc') } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 cor; varying vec2 vUv; void main(){ float d = abs(vUv.y - 0.5) * 2.0; float l = mix(1.0, 0.28, vUv.x); gl_FragColor = vec4(cor, (1.0 - smoothstep(l * 0.3, l, d)) * vUv.x * 0.62); }',
    }),
  );
  grupo.add(rastro);
  return {
    grupo,
    atualizar(tempo: number, luz: LuzDaHora): void {
      const volta = (tempo * 0.0105 + 0.32) % 1;
      grupo.position.set(-330 + volta * 660, 105, -92 + volta * 60);
      grupo.rotation.y = -Math.atan2(60, 660);
      ((rastro.material as THREE.ShaderMaterial).uniforms.cor as THREE.IUniform<THREE.Color>).value.copy(luz.nuvemClara);
    },
  };
}

export const naTerra = (p: Vec2): boolean => {
  if (comodoDe(p) || Math.abs(p.x) > LIMITES.maxX + 2) return false;
  const [n, s] = [RUA.calcadaNorte[0] - 0.1, RUA.calcadaSul[1] + 0.1];
  if (p.z > n && p.z < s) return false;
  const k = Math.round(p.x / REPETE) * REPETE;
  if (p.z >= FACHADA - 0.1 && p.z <= n) return !(Math.abs(p.x - k - 6.5) < 2.4 || Math.abs(p.x - k - 1.5) < 0.75 || (p.z < FACHADA + 1.7 && Math.abs(p.x - k - 1.5) < 1.6));
  if (p.z >= s) return p.z < 22 && !(Math.abs(p.x - k + 6.5) < 2.4 || Math.abs(p.x - k + 1.5) < 0.75);
  // Quintal: a trilha gasta da porta dos fundos até o balanço.
  if (p.x < LOTE.x0 || p.x > LOTE.x1) return false;
  return !(Math.abs(p.x + 4.5) < 0.6 && p.z > -11.5) && Math.hypot(p.x - 5.2, p.z + 10.4) > 1.05 && Math.hypot(p.x - 10.6, p.z + 20.6) > 1.2;
};

export function* criarRua(): EmFatias<{ grupo: THREE.Group; atualizar(tempo: number, camera: THREE.Camera, luz: LuzDaHora, noite: number): void }> {
  const grupo = new THREE.Group();
  const relvado = desgastar(acabado('grama', { color: '#cdb27c' }, [120, 120]), { gramado: 'mundo' });
  grupo.add(plano(280, 280, 0, 0, 0, relvado));
  yield;
  grupo.add(vizinhanca());
  yield;
  const obra = criarObra();
  const em = (x: number, z: number, giro = 0): Canto => obra.em(x, z, giro);
  grupo.add(...chaoDaRua(em(0, 0)));
  quintal(em);
  frente(em);
  portasDosVizinhos(em);
  yield;
  grupo.add(obra.construir(), fios(), cerca());
  yield;
  const { tronco, cartas } = yield* criarBosque([...ARVORES, ...MOVEIS.flatMap((m): Pe[] => (m.tipo === 'planta' ? [{ x: m.x, z: m.z, tamanho: 0.27, especie: 'olmo', y: 0.36 }] : []))], 66, false);
  yield;
  const copa = folhagem(cartas, 12);
  grupo.add(tronco, copa.malha);
  yield;
  const grama = relva(naTerra, ['#97904c', '#85843f', '#ac9a55', '#918a43', '#b59f5e'], 1.05, [1400, 2500, 3400, 7400]);
  const voo = aviao();
  // Halo dos postes: só existe quando a noite chega.
  const halos = POSTES.map((p) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), color: '#ffc27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    s.position.set(p.x, 5.5, p.z + (p.z < 12 ? 1.55 : -1.55));
    s.scale.setScalar(4.5);
    return s;
  });
  grupo.add(grama.malha, voo.grupo, ...halos);
  return {
    grupo,
    atualizar(tempo, camera, luz, noite) {
      copa.atualizar(tempo);
      grama.atualizar(tempo, camera);
      voo.atualizar(tempo, luz);
      for (const s of halos) s.material.opacity = noite * 0.85;
    },
  };
}

let mancha: THREE.Texture | null = null;
export function clarao(): THREE.Texture {
  if (mancha) return mancha;
  const lado = 64;
  const dados = new Uint8Array(lado * lado * 4);
  for (let i = 0; i < lado * lado; i++) {
    const d = Math.hypot((i % lado) - 31.5, Math.floor(i / lado) - 31.5) / 32;
    const f = Math.max(0, 1 - d) ** 2.4;
    dados.set([255 * f, 255 * f, 255 * f, 255], i * 4);
  }
  mancha = new THREE.DataTexture(dados, lado, lado);
  mancha.magFilter = mancha.minFilter = THREE.LinearFilter;
  mancha.needsUpdate = true;
  mancha.userData.compartilhada = true;
  return mancha;
}
export const criarPanos = panos;
