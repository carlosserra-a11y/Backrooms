import * as THREE from 'three';
import type { EmFatias } from '../../core/fatias';
import { limitar } from '../../core/math';
import { algodao, gomos } from '../../render/nuvem';
import { criarObra } from '../../render/obra';
import { clarao } from '../nostalgia/cena-rua';
import { cama } from './cena-quartos';
import { BACIA, CABANAS, CAMAS, CAMPO, MONTES, PIAS, PONTOS, todosOsLugares } from './layout';

const NO_CAMINHO = [...PIAS, BACIA, PONTOS.telefone, PONTOS.portaAmarela, ...todosOsLugares, ...CAMAS.map((c) => c.pos)];

/** Distância até o que se pisa: os cômodos e o campo. Negativa por dentro. */
function foraDoChao(x: number, z: number): number {
  const ate = (x0: number, z0: number, x1: number, z1: number): number => {
    const [dx, dz] = [Math.max(x0 - x, x - x1), Math.max(z0 - z, z - z1)];
    return dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz);
  };
  return Math.min(ate(-17, -15, 17, 22), ate(-3.5, 20, 3.5, 27.9), ate(CAMPO.x0, CAMPO.z0, CAMPO.x1, CAMPO.z1));
}
const noCampo = (x: number, z: number): boolean => x > CAMPO.x0 - 1 && x < CAMPO.x1 + 1 && z < CAMPO.z1 + 0.15 && z > CAMPO.z0 - 1;

/** Altura da nuvem em cada ponto: chão macio no campo, um banco fofo em volta, e depois o mar. */
function alturaEm(x: number, z: number): { y: number; vinco: number } {
  const d = foraDoChao(x, z);
  const grande = gomos(x * 0.16, 3.7, z * 0.16, 4);
  const miudo = gomos(x * 0.55 + 9, 1.3, z * 0.55, 3);
  const vinco = Math.max(0, 1 - (grande * 0.5 + miudo * 0.6) * 1.5);
  if (d < 0.01) {
    if (!noCampo(x, z)) {
      // Nos quartos ela entra pelas janelas e se acumula ao pé das paredes de fora.
      const daParede = Math.min(17 - Math.abs(x), z > 6 ? 22 - z : 99, z + 15);
      if (Math.abs(x) < 3 || daParede < -0.01 || daParede > 2.2) return { y: -0.5, vinco: 0 };
      // Abre espaço em volta do que se usa: pias, telefone, mesinhas e a porta amarela.
      const livre = limitar((Math.min(...NO_CAMINHO.map((p) => Math.hypot(x - p.x, z - p.z))) - 0.9) / 0.8, 0, 1);
      return { y: 0.62 * Math.exp(-((daParede / 0.95) ** 2)) * (0.35 + miudo) * livre - 0.09, vinco };
    }
    // No campo se anda: só ondula de leve, e os montes sobem dela.
    let y = -0.1 + miudo * 0.13;
    const beira = limitar(1 + d / 1.4, 0, 1);
    if (z < CAMPO.z1 - 1.2) y += beira * beira * (0.5 + miudo * 0.5);
    for (const { pos, r } of MONTES) y += Math.exp(-((Math.hypot(x - pos.x, z - pos.z) / (r * 0.86)) ** 4)) * r * (0.75 + miudo * 0.55);
    const livre = Math.min(...CABANAS.map((c) => Math.hypot(x - c.pos.x, z - c.pos.z) - 1.6), Math.hypot(x - PONTOS.saida.x, z - PONTOS.saida.z - 0.8) - 1.5, Math.hypot(x - PONTOS.lembranca.x, z - PONTOS.lembranca.z) - 0.8);
    return { y: livre < 0 ? Math.min(y, 0) : y, vinco };
  }
  // Rente aos quartos a nuvem fica abaixo da janela; no campo, faz um muro.
  const alto = noCampo(x, z) || z < CAMPO.z1 ? 1.25 : 0.35;
  const banco = Math.exp(-(((d - 2.2) / 3.4) ** 2)) * alto;
  const cai = limitar((d - 4) / 26, 0, 1);
  return { y: banco - 0.15 + (grande - 0.3) * (1.1 + cai * 5) + miudo * 0.55 - cai * 4.2, vinco };
}

function tecer(pontos: readonly (readonly [number, number])[], colunas: number): THREE.BufferGeometry {
  const [pos, cor, idx]: [number[], number[], number[]] = [[], [], []];
  for (const [x, z] of pontos) {
    const { y, vinco } = alturaEm(x, z);
    pos.push(x, y, z);
    const t = 1 - vinco * 0.62;
    cor.push(t, t * (1 - vinco * 0.14), t * (1 + vinco * 0.1));
  }
  const linhas = pontos.length / colunas;
  for (let j = 0; j < linhas - 1; j++) for (let i = 0; i < colunas - 1; i++) {
    const k = j * colunas + i;
    // Debaixo dos quartos não há nada para ver.
    if ([k, k + 1, k + colunas, k + colunas + 1].every((n) => pos[n * 3 + 1] === -0.5)) continue;
    idx.push(k, k + colunas, k + 1, k + 1, k + colunas, k + colunas + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Névoa rosa sobre o mar de nuvens. Só longe: perto, chão e parede a cortariam em linha reta. */
function nevoeiro(): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
  const pontos: number[] = [];
  for (let i = 0; i < 110; i++) {
    const a = i * 2.39996;
    const r = 24 + Math.sqrt(i / 110) * 34;
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r - 3];
    if (foraDoChao(x, z) > 7) pontos.push(x, 1.6 + ((i * 7) % 10) * 0.16, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pontos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: clarao(), alphaMap: clarao(), size: 7, transparent: true, opacity: 0.13, depthWrite: false }));
  p.frustumCulled = false;
  return p;
}

const VOANDO = [[-27, 7, -8, 0.5], [31, 10, 8, 2.1], [-12, 13, -40, 1.2], [26, 8.5, -38, -0.7], [-34, 15, 21, 2.7], [13, 17, 38, 0.2]] as const;

export function* criarNuvens(): EmFatias<{ grupo: THREE.Group; atualizar(tempo: number, clara: THREE.Color, sombra: THREE.Color): void }> {
  const grupo = new THREE.Group();
  const vapor = algodao({ cor: '#d8c4c8', miolo: '#5a4a63', metros: 0.8, solta: 0, ondula: 0.03 });
  const perto: [number, number][] = [];
  const passo = 0.7;
  const colunas = Math.round(66 / passo) + 1;
  for (let z = -40; z <= 36; z += passo) for (let i = 0; i < colunas; i++) perto.push([-33 + i * passo, z]);
  yield;
  const chao = new THREE.Mesh(tecer(perto, colunas), vapor.material);
  chao.receiveShadow = true;
  yield;
  // Longe, a malha abre em anéis: cada vez maior, cada vez mais grossa.
  const mar: [number, number][] = [];
  const voltas = 73;
  for (let j = 0; j < 31; j++) {
    const k = j / 30;
    for (let i = 0; i < voltas; i++) {
      const a = (i / (voltas - 1)) * Math.PI * 2;
      // Começa no retângulo de perto e vai virando círculo.
      const quadrado = Math.min(32 / Math.max(1e-6, Math.abs(Math.sin(a))), 37 / Math.max(1e-6, Math.abs(Math.cos(a))));
      const r = quadrado * (1 - k) + (quadrado * (1 - k) + 250 * k) * k ** 1.4;
      mar.push([Math.sin(a) * r, Math.cos(a) * r - 2]);
    }
  }
  const vaporLonge = algodao({ cor: '#dac5c9', miolo: '#5a4a63', metros: 4, solta: 0, ondula: 0.1 });
  const longe = new THREE.Mesh(tecer(mar, voltas), vaporLonge.material);
  longe.material.side = THREE.DoubleSide;
  yield;
  const bafo = nevoeiro();
  grupo.add(chao, longe, bafo);
  // Camas que se soltaram e foram embora com quem dormia nelas.
  const obra = criarObra();
  cama(obra.em(), '#c9d7f2', 3);
  const molde = obra.construir();
  const soltas = VOANDO.map(([x, y, z, giro]) => {
    const g = molde.clone();
    g.position.set(x, y, z);
    g.rotation.y = giro;
    g.scale.setScalar(1.6);
    grupo.add(g);
    return g;
  });
  return {
    grupo,
    atualizar(tempo, clara, sombra) {
      vapor.tempo.value = tempo * 0.5;
      vaporLonge.tempo.value = tempo * 0.3;
      for (const v of [vapor, vaporLonge]) v.miolo.copy(sombra).multiplyScalar(0.16);
      bafo.material.color.copy(clara);
      bafo.position.set(Math.sin(tempo * 0.07) * 1.6, 0, Math.cos(tempo * 0.05) * 1.6);
      soltas.forEach((g, i) => {
        g.position.y = VOANDO[i]![1] + Math.sin(tempo * 0.35 + i * 1.7) * 0.5;
        g.rotation.set(Math.sin(tempo * 0.23 + i) * 0.12, VOANDO[i]![3] + tempo * 0.02, Math.sin(tempo * 0.19 + i * 2) * 0.14);
      });
    },
  };
}
