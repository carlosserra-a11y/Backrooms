import * as THREE from 'three';
import type { EmFatias } from '../../core/fatias';
import { criarObra, type Canto } from '../../render/obra';
import { estatica } from '../../render/texturas';
import { criarFundos, mesinha, portaNaObra, unir } from '../backroom/cena-fundos';
import { telefone } from '../backroom/cena-objetos';
import { atlasDeRecados, recortar } from '../backroom/texturas';
import { criarPortaDeSaida } from '../comum/cena-porta';
import type { LuzDaHora } from '../dreamcore/hora';
import { CORES_DO_COMODO } from './cena-casa';
import { clarao, criarPanos } from './cena-rua';
import { ALTURA, COMODOS, ESCONDERIJOS, limitesDe, LUGARES, MESA, PAREDES, PONTOS, TV, type NomeDoComodo } from './layout';
import type { Andar6 } from './regras';
import { RECADOS_6 } from './recados';
import { atlasDaCasa, ATLAS_6 } from './texturas';

const LOUCA = '#f4ead6';
const PRATA = '#b9b6ac';

function cadeiraDeJantar(c: Canto): void {
  const pau = CORES_DO_COMODO.jantar.madeira;
  c.caixa(0.46, 0.05, 0.44, pau, 0, 0.46, 0, 'madeira');
  c.caixa(0.41, 0.04, 0.39, '#a8683f', 0, 0.5, 0.01, 'estofado');
  for (const x of [-0.2, 0.2]) {
    c.cil(0.022, 0.017, 0.45, pau, x, 0.23, 0.18, 'madeira');
    c.cil(0.022, 0.02, 1.02, pau, x, 0.51, -0.2, 'madeira', [-0.05, 0, 0]);
  }
  for (const [y, a] of [[0.98, 0.1], [0.78, 0.05]] as const) c.caixa(0.4, a, 0.025, pau, 0, y, -0.225, 'madeira');
  for (const x of [-0.11, 0, 0.11]) c.cil(0.009, 0.009, 0.4, pau, x, 0.78, -0.22, 'madeira');
}

/** Mesa posta para dois. Os pratos estão quentes desde antes de você chegar. */
function jantar(obra: ReturnType<typeof criarObra>): void {
  obra.dentroDe(limitesDe('jantar'));
  const c = obra.em(MESA.x, MESA.z, 0, 0.03);
  const { l, p } = MESA;
  c.caixa(l, 0.05, p, CORES_DO_COMODO.jantar.madeira, 0, 0.72, 0, 'madeira');
  for (const x of [-1, 1]) for (const z of [-1, 1]) c.cil(0.045, 0.03, 0.7, CORES_DO_COMODO.jantar.madeira, x * (l / 2 - 0.12), 0.35, z * (p / 2 - 0.12), 'madeira');
  c.caixa(l - 0.2, 0.012, p + 0.02, '#e9dcbd', 0, 0.75, 0, 'estofado');
  for (const s of [-1, 1]) c.caixa(l - 0.2, 0.2, 0.012, '#e9dcbd', 0, 0.65, s * (p / 2 + 0.01), 'estofado');
  c.caixa(l * 0.5, 0.006, 0.34, '#b5623e', 0, 0.76, 0, 'estofado');
  for (const s of [-1, 1]) {
    const x = s * (l / 2 - 0.3);
    c.cil(0.15, 0.1, 0.016, LOUCA, x, 0.768, 0);
    c.cil(0.105, 0.08, 0.02, '#e6d8bb', x, 0.78, 0);
    c.peca(new THREE.SphereGeometry(0.07, 12, 8).scale(1, 0.45, 1), '#8a5a30', x, 0.795, 0.015);
    c.bola(0.028, '#5f7d3c', x - 0.05, 0.795, -0.03);
    for (const [z, a] of [[-0.21, 0.19], [0.21, 0.21]] as const) c.caixa(a, 0.006, 0.018, PRATA, x, 0.762, z);
    c.cil(0.032, 0.026, 0.12, '#cfe0dc', x - s * 0.17, 0.82, -0.27, 'vidro');
  }
  // Travessa com tampa e o molho.
  c.cil(0.13, 0.11, 0.11, '#a23f33', 0.5, 0.815, -0.22);
  c.cil(0.135, 0.135, 0.016, '#7d2f26', 0.5, 0.878, -0.22);
  c.bola(0.022, PRATA, 0.5, 0.9, -0.22);
  c.cil(0.045, 0.05, 0.1, LOUCA, -0.45, 0.81, 0.26);
  c.caixa(0.26, 0.05, 0.12, '#b98246', 0.1, 0.785, 0.34, 'liso', [0, 0.3, 0]);
  for (const [x, z, giro] of [[-1.75, 0, Math.PI / 2], [1.72, 0, -Math.PI / 2], [-0.6, -0.82, 0], [0.55, -0.82, 0], [-0.55, 0.82, Math.PI], [0.62, 0.86, Math.PI - 0.25]] as const) cadeiraDeJantar(obra.em(MESA.x + x, MESA.z + z, giro, 0.03));
  // Aparador.
  const a = obra.em(-8.7, -1.88, Math.PI, 0.03);
  const pau = CORES_DO_COMODO.jantar.madeira;
  a.caixa(1.6, 0.78, 0.5, pau, 0, 0.47, 0, 'madeira');
  a.caixa(1.68, 0.045, 0.56, '#5c361e', 0, 0.875, 0, 'madeira');
  for (const x of [-0.52, 0, 0.52]) {
    a.caixa(0.48, 0.6, 0.02, '#7c4e2e', x, 0.46, 0.255, 'madeira');
    a.bola(0.018, '#b08d45', x + 0.18, 0.5, 0.275);
  }
  for (const s of [-1, 1]) a.caixa(0.06, 0.1, 0.4, '#5c361e', s * 0.7, 0.05, 0, 'madeira');
  for (const x of [-0.62, 0.62]) {
    a.cil(0.05, 0.07, 0.02, '#b08d45', x, 0.91, 0);
    a.cil(0.014, 0.014, 0.16, '#b08d45', x, 0.99, 0);
    a.cil(0.013, 0.013, 0.13, '#efe3c4', x, 1.13, 0);
  }
}

function cozinha(obra: ReturnType<typeof criarObra>): void {
  obra.dentroDe(limitesDe('jantar'));
  const c = obra.em(-2.35, -7.9, 0, 0.03);
  // Azulejo com um aqui e outro ali faltando.
  for (let i = 0; i < 14; i++) for (let k = 0; k < 2; k++) if ((i * 7 + k * 5) % 11 !== 3) c.caixa(0.155, 0.12, 0.012, (i + k) % 4 === 0 ? '#b8764e' : '#e6d9bb', -1.1 + i * 0.165, 1 + k * 0.128, 0.01);
  for (const y of [2.45, 2.75]) c.caixa(2.3, 0.03, 0.26, '#7a4c2e', 0, y, 0.16, 'madeira');
  for (let i = 0; i < 9; i++) c.cil(0.045, 0.04, 0.12, ['#b5623e', '#d9b45a', LOUCA][i % 3]!, -0.95 + i * 0.23, 2.53, 0.16);
  // Relógio parado às seis.
  obra.em(-1.12, -3.95, -Math.PI / 2).cil(0.17, 0.17, 0.05, '#6d4327', 0, 2.5, 0.03, 'liso', [Math.PI / 2, 0, 0]);
  const r = obra.em(-1.12, -3.95, -Math.PI / 2);
  r.cil(0.145, 0.145, 0.055, '#f4ead2', 0, 2.5, 0.032, 'liso', [Math.PI / 2, 0, 0]);
  r.caixa(0.012, 0.11, 0.008, '#1d1712', 0, 2.555, 0.064);
  r.caixa(0.014, 0.08, 0.008, '#1d1712', 0, 2.46, 0.064);
}

function resto(obra: ReturnType<typeof criarObra>): void {
  // Sala: tapete, mesa de centro e a TV de tubo no móvel dela.
  obra.dentroDe(limitesDe('sala'));
  const s = obra.em(-3, 1, 0, 0.03);
  s.caixa(3.6, 0.012, 2.6, '#a0603c', 0, 0.006, 0, 'estofado');
  s.caixa(3.2, 0.014, 2.2, '#c99a62', 0, 0.008, 0, 'estofado');
  s.caixa(2.5, 0.016, 1.5, '#7c4a34', 0, 0.01, 0, 'estofado');
  const m = obra.em(-2.6, 0.75, 0, 0.03);
  m.caixa(1.06, 0.045, 0.56, '#7a4c2e', 0, 0.4, 0, 'madeira');
  for (const x of [-0.46, 0.46]) for (const z of [-0.21, 0.21]) m.cil(0.025, 0.018, 0.38, '#7a4c2e', x, 0.19, z, 'madeira');
  for (let i = 0; i < 3; i++) m.caixa(0.21, 0.012, 0.29, ['#b5623e', '#d8c79c', '#5f7f94'][i]!, -0.22 + i * 0.03, 0.43 + i * 0.012, 0.03, 'liso', [0, 0.2 - i * 0.24, 0]);
  m.cil(0.036, 0.03, 0.08, LOUCA, 0.28, 0.465, 0.05);
  m.cil(0.11, 0.09, 0.03, '#7d6a50', 0.1, 0.44, -0.14);
  const t = obra.em(TV.x, TV.z, 0, 0.03);
  t.caixa(1.15, 0.5, 0.56, '#6a4128', 0, 0.27, 0, 'madeira');
  t.caixa(0.84, 0.6, 0.42, '#4b2e1c', 0, 0.83, 0, 'madeira');
  t.caixa(0.58, 0.48, 0.03, '#15120f', -0.09, 0.84, 0.215);
  t.caixa(0.15, 0.5, 0.02, '#8d7a55', 0.31, 0.84, 0.215);
  for (const y of [1, 0.88]) t.cil(0.032, 0.036, 0.03, '#d8ceb4', 0.31, y, 0.235, 'liso', [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 7; i++) t.caixa(0.1, 0.008, 0.01, '#2a2018', 0.31, 0.64 + i * 0.022, 0.228);
  for (const d of [-1, 1]) t.cil(0.004, 0.006, 0.55, PRATA, d * 0.14, 1.38, -0.05, 'liso', [0, 0, -d * 0.5]);
  t.caixa(0.44, 0.09, 0.3, '#2a2723', 0.1, 0.1, 0.14);
  // Corredor: mesinha do telefone. Quarto: tapete e carrinhos. Garagem: bancada, bicicleta e caixas.
  obra.dentroDe(limitesDe('corredor'));
  const tel = obra.em(PONTOS.telefone.x + 0.1, PONTOS.telefone.z, -Math.PI / 2, 0.03);
  mesinha(tel, '#7a4c2e');
  telefone(tel);
  obra.em(2.6, -2.5, 0, 0.03).caixa(6.4, 0.012, 0.8, '#8c4a38', 0, 0.006, 0, 'estofado');
  obra.dentroDe(limitesDe('crianca'));
  const q = obra.em(1.7, -5.4, 0, 0.03);
  q.cil(0.95, 0.95, 0.014, '#5f7f94', 0, 0.007, 0, 'estofado');
  q.cil(0.62, 0.62, 0.016, '#d8c79c', 0, 0.009, 0, 'estofado');
  for (const [x, z, cor, g] of [[-0.3, 0.2, '#b5402f', 0.4], [0.35, -0.15, '#d9a53a', 2.1], [0.1, 0.5, '#3f6f8a', 1.2]] as const) {
    const k = obra.em(1.7 + x, -5.4 + z, g, 0.05);
    k.caixa(0.2, 0.045, 0.09, cor, 0, 0.04, 0);
    k.caixa(0.1, 0.035, 0.08, cor, -0.01, 0.075, 0);
    for (const a of [-0.06, 0.06]) for (const b of [-0.045, 0.045]) k.cil(0.02, 0.02, 0.012, '#1c1a18', a, 0.02, b, 'liso', [Math.PI / 2, 0, 0]);
  }
  obra.dentroDe(limitesDe('garagem'));
  const b = obra.em(9.5, 1.2, -Math.PI / 2, 0.03);
  b.caixa(2.1, 0.06, 0.62, '#8d6a48', 0, 0.87, 0, 'madeira');
  for (const x of [-0.95, 0.95]) for (const z of [-0.24, 0.24]) b.caixa(0.08, 0.85, 0.08, '#7d5c3e', x, 0.42, z, 'madeira');
  b.caixa(2, 0.04, 0.5, '#7d5c3e', 0, 0.2, 0, 'madeira');
  b.caixa(0.5, 0.2, 0.24, '#a23f2f', -0.6, 1, -0.06);
  b.caixa(1.7, 0.85, 0.03, '#a58a64', 0, 1.75, -0.3, 'madeira');
  for (let i = 0; i < 6; i++) b.caixa(0.05, 0.26 + (i % 3) * 0.08, 0.02, i % 2 ? '#8d8778' : '#a2492f', -0.65 + i * 0.26, 1.75, -0.27, 'liso', [0, 0, (i % 3) * 0.1 - 0.1]);
  for (const [x, z, y, g] of [[3.5, 3.45, 0.24, 0.1], [3.5, 3.05, 0.24, -0.15], [3.5, 3.3, 0.68, 0.3]] as const) {
    const k = obra.em(x, z, g, 0.02);
    k.caixa(0.6, 0.42, 0.44, '#b08a58', 0, y, 0);
    k.caixa(0.1, 0.43, 0.45, '#d3bd8c', 0, y, 0);
  }
  const amarela = obra.em(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z, 0, 0.02);
  portaNaObra(amarela, '#d9b42c', '#6d5320');
  // Lustres em todos os cômodos.
  for (const nome of Object.keys(COMODOS) as NomeDoComodo[]) {
    const [x, z] = limitesDe(nome);
    obra.dentroDe(limitesDe(nome));
    const u = obra.em(x, z);
    u.cil(0.07, 0.07, 0.03, '#b08d45', 0, ALTURA - 0.015, 0);
    u.cil(0.008, 0.008, 0.4, '#3a3026', 0, ALTURA - 0.22, 0);
    u.cil(0.1, 0.24, 0.17, '#cf9d5e', 0, ALTURA - 0.48, 0, 'estofado');
    u.bola(0.06, '#ffdca0', 0, ALTURA - 0.55, 0, 'brilho');
  }
  obra.dentroDe(null);
}

/** Ursinho, rádio, vaso e despertador: os quatro que faltam na sala de jantar. */
function objeto(i: number): THREE.Group {
  const obra = criarObra();
  const c = obra.em();
  if (i === 0) {
    const pelo = '#9a6338';
    c.peca(new THREE.SphereGeometry(0.1, 14, 10).scale(1, 1.15, 0.9), pelo, 0, 0.12, 0, 'estofado');
    c.bola(0.082, pelo, 0, 0.275, 0.01, 'estofado');
    c.bola(0.036, '#c99a68', 0, 0.258, 0.08, 'estofado');
    c.peca(new THREE.SphereGeometry(0.062, 12, 8).scale(1, 1.1, 0.5), '#c99a68', 0, 0.12, 0.065, 'estofado');
    for (const s of [-1, 1]) {
      c.bola(0.032, pelo, s * 0.062, 0.34, 0, 'estofado');
      c.peca(new THREE.CapsuleGeometry(0.034, 0.09, 4, 10), pelo, s * 0.105, 0.15, 0.04, 'estofado', [0.9, 0, s * 0.5]);
      c.peca(new THREE.CapsuleGeometry(0.04, 0.08, 4, 10), pelo, s * 0.06, 0.04, 0.09, 'estofado', [Math.PI / 2, 0, s * 0.25]);
      c.bola(0.01, '#120c08', s * 0.03, 0.292, 0.083);
    }
    c.bola(0.012, '#120c08', 0, 0.27, 0.114);
    c.caixa(0.07, 0.04, 0.02, '#a4342a', 0, 0.2, 0.085);
  } else if (i === 1) {
    c.caixa(0.34, 0.2, 0.1, '#8c2f26', 0, 0.105, 0);
    c.cil(0.066, 0.066, 0.01, '#e6d6aa', -0.08, 0.1, 0.052, 'liso', [Math.PI / 2, 0, 0]);
    for (let k = 0; k < 5; k++) c.caixa(0.1, 0.006, 0.012, '#5c4a30', -0.08, 0.065 + k * 0.018, 0.057);
    c.caixa(0.12, 0.05, 0.01, '#f1e6c4', 0.085, 0.15, 0.052);
    c.caixa(0.004, 0.04, 0.012, '#b3122a', 0.1, 0.15, 0.056);
    for (const x of [0.05, 0.12]) c.cil(0.018, 0.02, 0.016, '#d8ceb4', x, 0.075, 0.058, 'liso', [Math.PI / 2, 0, 0]);
    c.cil(0.004, 0.004, 0.3, PRATA, 0.2, 0.32, -0.03, 'liso', [0, 0, -0.45]);
    c.peca(new THREE.TorusGeometry(0.11, 0.009, 6, 18, Math.PI), '#2a2320', 0, 0.205, 0);
  } else if (i === 2) {
    c.peca(new THREE.LatheGeometry([[0.001, 0], [0.05, 0], [0.085, 0.07], [0.07, 0.14], [0.035, 0.18], [0.045, 0.2]].map(([r, y]) => new THREE.Vector2(r, y)), 20), '#3f7096', 0, 0, 0);
    c.peca(new THREE.TorusGeometry(0.083, 0.005, 6, 24), '#f0e6cc', 0, 0.09, 0, 'liso', [Math.PI / 2, 0, 0]);
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05;
      const [x, z, y] = [Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.31 + (k % 3) * 0.045];
      c.cil(0.003, 0.003, y - 0.17, '#55753a', x * 0.55, (y + 0.17) / 2, z * 0.55, 'liso', [z * 2.2, 0, -x * 2.2]);
      for (let p = 0; p < 8; p++) c.peca(new THREE.SphereGeometry(0.016, 6, 4).scale(1.3, 0.3, 0.6), '#fdf8ea', x + Math.cos(p * 0.785) * 0.024, y, z + Math.sin(p * 0.785) * 0.024, 'liso', [0, -p * 0.785, 0]);
      c.bola(0.014, '#dfa02a', x, y + 0.004, z);
    }
  } else {
    c.cil(0.095, 0.095, 0.06, '#2f6e60', 0, 0.115, 0, 'liso', [Math.PI / 2, 0, 0]);
    c.cil(0.08, 0.08, 0.066, '#f6ebcf', 0, 0.115, 0, 'liso', [Math.PI / 2, 0, 0]);
    c.caixa(0.007, 0.055, 0.004, '#1d1712', 0, 0.142, 0.036);
    c.caixa(0.008, 0.04, 0.004, '#1d1712', 0, 0.096, 0.036);
    for (let k = 0; k < 12; k++) c.caixa(0.005, 0.012, 0.003, '#1d1712', Math.sin(k * 0.5236) * 0.067, 0.115 + Math.cos(k * 0.5236) * 0.067, 0.0345);
    for (const s of [-1, 1]) {
      c.peca(new THREE.SphereGeometry(0.04, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#b98f3a', s * 0.055, 0.21, 0, 'liso', [0, 0, -s * 0.45]);
      c.cil(0.008, 0.012, 0.04, '#b98f3a', s * 0.055, 0.02, 0, 'liso', [0, 0, s * 0.35]);
    }
    c.peca(new THREE.TorusGeometry(0.03, 0.005, 6, 14, Math.PI), '#b98f3a', 0, 0.235, 0);
  }
  return obra.construir();
}

/** Raios de sol que entram pelas janelas: a ponta de cada um corre com o sol, no próprio desenho. */
function raios(luz: LuzDaHora): THREE.Mesh {
  const [posicoes, soltos]: [number[], number[]] = [[], []];
  for (const { eixo, plano, a, b, vaos } of PAREDES) {
    if (a !== null && b !== null) continue;
    // Só as janelas viradas para o sul e para o oeste recebem o sol da tarde.
    if (!(eixo === 'x' && b === null) && !(eixo === 'z' && a === null)) continue;
    for (const v of vaos) {
      if (v.tipo !== 'janela') continue;
      for (let i = 0; i < 4; i++) {
        const ao = v.em + v.largura * (-0.42 + i * 0.28);
        const ponto = (y: number): [number, number, number] => (eixo === 'x' ? [ao, y, plano - 0.12] : [plano + 0.12, y, ao]);
        const [alto, baixo] = [ponto(v.topo - 0.06), ponto(v.base + 0.06)];
        for (const [p, s] of [[alto, 0], [baixo, 0], [alto, 1], [alto, 1], [baixo, 0], [baixo, 1]] as const) {
          posicoes.push(...p);
          soltos.push(s);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  g.setAttribute('solto', new THREE.Float32BufferAttribute(soltos, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { sol: { value: luz.direcao }, cor: { value: luz.astro }, forca: { value: 0 }, tempo: { value: 0 } },
    vertexShader: `uniform vec3 sol; attribute float solto; varying float vLonge; varying vec3 vPonto;
      void main(){ float anda = min(4.6, (position.y - 0.04) / max(0.12, sol.y)); vec3 p = position - sol * anda * solto; vLonge = solto; vPonto = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 cor; uniform float forca; uniform float tempo; varying float vLonge; varying vec3 vPonto;
      float r(vec3 p){ return fract(sin(dot(floor(p), vec3(12.9, 78.2, 37.7))) * 43758.5); }
      void main(){ float po = step(0.985, r(vPonto * 38.0 + vec3(tempo * 0.6, tempo * -0.9, 0.0))) * 0.9; gl_FragColor = vec4(cor * (0.105 + po * 0.12) * pow(1.0 - vLonge, 1.3) * forca, 1.0); }`,
  });
  const malha = new THREE.Mesh(g, m);
  malha.frustumCulled = false;
  malha.renderOrder = 2;
  return malha;
}

export function* criarObjetos(andar: Andar6, luz: LuzDaHora): EmFatias<{
  /** O que some quando você está na Sala dos Fundos. */
  casa: THREE.Group;
  fundos: THREE.Group;
  atualizar(dt: number, tempo: number, a: Andar6, camera: THREE.Camera, terceira: boolean): void;
}> {
  const casa = new THREE.Group();
  const obra = criarObra();
  jantar(obra);
  cozinha(obra);
  resto(obra);
  // Molduras: a foto grande e os retratos sem rosto.
  obra.dentroDe(limitesDe('sala'));
  const m = obra.em(PONTOS.foto.x, PONTOS.foto.z, -Math.PI / 2);
  for (const s of [-1, 1]) {
    m.caixa(0.05, 0.72, 0.045, '#8d6430', s * 0.505, 1.62, 0.02, 'madeira');
    m.caixa(1.06, 0.05, 0.045, '#8d6430', 0, 1.62 + s * 0.36, 0.02, 'madeira');
  }
  m.cil(0.02, 0.02, 0.5, '#b08d45', 0, 2.08, 0.1, 'liso', [0, 0, Math.PI / 2]);
  yield;
  casa.add(obra.construir());
  yield;

  const atlas = atlasDaCasa(andar.estado.foto);
  const papel = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.6, emissive: '#ffffff', emissiveMap: atlas, emissiveIntensity: 0.22 });
  const [T, A] = [ATLAS_6.tamanho, ATLAS_6];
  const quadros: THREE.BufferGeometry[] = [recortar(0.96, 0.66, A.foto, T).rotateY(-Math.PI / 2).translate(PONTOS.foto.x - 0.012, 1.62, PONTOS.foto.z)];
  for (const [i, x, y] of [[0, 3.6, 1.75], [1, 4.15, 1.6], [2, 8.9, 1.72]] as const) quadros.push(recortar(0.3, 0.38, A.retrato(i), T).translate(x, y, -3.38));
  quadros.push(recortar(0.36, 0.46, A.retrato(3), T).rotateY(Math.PI / 2).translate(-9.885, 1.75, 2.35 - 0.25), recortar(0.34, 0.45, A.calendario, T).rotateY(-Math.PI / 2).translate(-1.115, 1.62, -7.35));
  quadros.push(recortar(0.62, 0.46, A.desenho, T).rotateY(Math.PI / 2).translate(-0.885, 1.5, -5.3), recortar(0.19, 0.25, A.carta, T).rotateY(-Math.PI / 2).translate(-1.86, 1.5, -5.7));
  quadros.push(recortar(0.42, 0.42, A.placa, T).translate(-4.6, 3, 8.14), recortar(0.42, 0.42, A.placa, T).rotateY(Math.PI).translate(-14, 3, 16.86));
  const { mapa, tamanho, recorte } = atlasDeRecados(RECADOS_6);
  yield;
  const recados = new THREE.Mesh(
    unir(RECADOS_6.map((r, i) => recortar(1.36, 0.68, recorte(i), tamanho).rotateY(r.yaw).translate(r.pos.x + Math.sin(r.yaw) * 0.012, r.altura, r.pos.z + Math.cos(r.yaw) * 0.012))),
    new THREE.MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  // O Olho na janela do sótão: só a câmera fotográfica enxerga (camada 1).
  const olho = new THREE.Mesh(recortar(0.86, 0.86, A.olho, T).rotateY(Math.PI).translate(PONTOS.olho.x, 3.72, PONTOS.olho.z - 0.13), new THREE.MeshBasicMaterial({ map: atlas, transparent: true, fog: false }));
  olho.name = 'olho';
  olho.layers.set(1);

  const chiado = estatica();
  const tela = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 12, Math.PI / 2 - 0.3, 0.6, Math.PI / 2 - 0.25, 0.5), new THREE.MeshBasicMaterial({ map: chiado, color: new THREE.Color(0.75, 0.86, 0.95) }));
  tela.position.set(TV.x - 0.09, 0.87, TV.z + 0.225 - 0.835);

  const { pecas, material, tempo: vento } = criarPanos();
  const panos = new THREE.Mesh(unir(pecas), material);
  panos.castShadow = panos.receiveShadow = true;
  yield;

  const coisas = [0, 1, 2, 3].map(objeto);
  casa.add(...coisas);
  yield;
  // Anel de pó em cada lugar vazio da foto e um brilho em volta do que falta achar.
  const marcas = LUGARES.map(({ pos, y }) => {
    const anel = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.15, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe2a8', transparent: true, depthWrite: false, opacity: 0.4 }));
    anel.position.set(pos.x, y + 0.008, pos.z);
    return anel;
  });
  const brilhos = coisas.map(() => new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), color: '#ffc46a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4 })));
  const dobra = new THREE.BufferGeometry();
  dobra.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.2, 0, 0.02, -0.14, -0.13, 0.05, -0.14, 0, 0, 0.2, 0.13, 0.05, -0.14, 0, 0.02, -0.14, 0, 0, 0.2, 0, -0.06, -0.12, 0, 0.02, -0.14], 3));
  dobra.computeVertexNormals();
  const aviaozinho = new THREE.Mesh(dobra, new THREE.MeshStandardMaterial({ color: '#f7f0de', side: THREE.DoubleSide, roughness: 0.8, emissive: '#f7e6bd', emissiveIntensity: 0.3 }));
  aviaozinho.position.set(PONTOS.lembranca.x, 0.2, PONTOS.lembranca.z);
  aviaozinho.rotation.set(-0.2, 2.2, 0.2);
  const facho = raios(luz);
  const saida = criarPortaDeSaida('#6d4327', PONTOS.saida.x, PONTOS.saida.z - 0.04, Math.PI, '#ffe0a8');
  casa.add(new THREE.Mesh(unir(quadros), papel), recados, olho, tela, panos, ...marcas, ...brilhos, aviaozinho, facho, saida.grupo);
  yield;
  const fundos = criarFundos();
  const [frente, lado, cima] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const uniformes = (facho.material as THREE.ShaderMaterial).uniforms;

  return {
    casa,
    fundos: fundos.grupo,
    atualizar(dt, tempo, a, camera, terceira) {
      const nosFundos = a.zona === 'fundos';
      casa.visible = !nosFundos;
      fundos.grupo.visible = nosFundos;
      if (nosFundos) return fundos.atualizar(tempo);
      vento.value = tempo;
      uniformes.forca!.value = Math.min(1, luz.forca / 3) * (1 - luz.noite);
      uniformes.tempo!.value = tempo;
      const quadro = Math.floor(tempo * 12);
      chiado.offset.set((quadro * 0.37) % 1, (quadro * 0.61) % 1);
      saida.atualizar(dt, a.resolvido);
      aviaozinho.visible = !a.lembranca;
      const pulsa = 0.5 + 0.5 * Math.sin(tempo * 2.4);
      const e = a.estado;
      coisas.forEach((g, i) => {
        const [posto, naMao] = [e.postos[i]!, a.maos === i];
        const onde = posto ? LUGARES[e.foto[i]!]! : ESCONDERIJOS[e.onde[i]!]!;
        g.position.set(onde.pos.x, onde.y, onde.pos.z);
        g.rotation.set(0, posto ? (e.foto[i] === 1 || e.foto[i] === 3 ? Math.PI / 2 : e.foto[i] === 2 ? Math.PI : 0) : i * 1.3 + 0.4, 0);
        g.scale.setScalar(1);
        if (naMao && terceira) {
          const { pos, yaw, altura } = a.jogador;
          g.position.set(pos.x - Math.sin(yaw) * 0.42, altura + 1.02, pos.z - Math.cos(yaw) * 0.42);
          g.rotation.y = yaw + Math.PI;
        } else if (naMao) {
          camera.getWorldDirection(frente);
          lado.crossVectors(frente, camera.up).normalize();
          cima.crossVectors(lado, frente);
          g.position.copy(camera.position).addScaledVector(frente, 0.62).addScaledVector(lado, 0.27).addScaledVector(cima, -0.36 + Math.sin(tempo * 1.8) * 0.006);
          g.rotation.y = a.jogador.yaw + Math.PI - 0.25;
          g.scale.setScalar(0.82);
        }
        const b = brilhos[i]!;
        b.visible = !posto && !naMao;
        b.position.set(onde.pos.x, onde.y + 0.16, onde.pos.z);
        b.scale.setScalar(0.85 + pulsa * 0.2);
        b.material.opacity = 0.2 + pulsa * 0.2;
      });
      marcas.forEach((anel, k) => {
        anel.visible = !e.postos.some((p, i) => p && e.foto[i] === k);
        const certo = a.maos !== null && e.viuFoto && e.foto[a.maos] === k;
        anel.material.opacity = certo ? 0.6 + pulsa * 0.4 : 0.2;
        anel.scale.setScalar(certo ? 1.1 + pulsa * 0.25 : 1);
      });
    },
  };
}
