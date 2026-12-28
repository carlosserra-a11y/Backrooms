import * as THREE from 'three';
import type { EmFatias } from '../../core/fatias';
import type { Vec2 } from '../../core/math';
import { criarRng } from '../../core/rng';
import { criarBosque } from '../../render/arvore';
import { fio } from '../../render/chefes';
import { desgastar } from '../../render/desgaste';
import { criarObra, type Canto } from '../../render/obra';
import { globo, olhoVivo } from '../../render/pele';
import { acabado } from '../../render/superficies';
import { portaNaObra } from '../backroom/cena-fundos';
import { relva } from '../dreamcore/cena-vegetacao';
import { construirCasca } from './cena-casa';
import { ARVORES, CADEIRAS, CAMPO, CASA, CAVALETES, CIRCULO, ESCADAS, ESPELHOS, FONTE, MEIA_CADEIRA, PONTOS } from './layout';

const OURO = '#c89a3c';
const PEDRA = '#cfcad6';
const OSSO = '#e9e4ea';

const naTerra = ({ x, z }: Vec2): boolean =>
  x > CAMPO.x0 + 0.4 && x < CAMPO.x1 - 0.4 && z > CAMPO.z0 + 0.4 && z < CAMPO.z1 - 0.4 &&
  !(x > CASA.x0 - 0.3 && x < CASA.x1 + 0.3 && z > CASA.z0 - 0.3 && z < CASA.z1 + 0.6) &&
  Math.hypot(x - CIRCULO.x, z - CIRCULO.z) > 3.1 && !(Math.abs(x) < 1.1 && z > 3 && z < 26) &&
  ESPELHOS.every(({ pos }) => Math.hypot(x - pos.x, z - pos.z) > 2.4);

/** O campo é uma tela: a moldura dourada tem o tamanho de um muro, e depois dela não há nada. */
function moldura(em: (x: number, z: number, giro?: number) => Canto): void {
  const [lx, lz] = [CAMPO.x1 - CAMPO.x0, CAMPO.z1 - CAMPO.z0];
  const lados = [[0, CAMPO.z0, 0, lx], [0, CAMPO.z1, Math.PI, lx], [CAMPO.x0, -3, Math.PI / 2, lz], [CAMPO.x1, -3, -Math.PI / 2, lz]] as const;
  for (const [x, z, giro, l] of lados) {
    const c = em(x, z, giro);
    // Perfil de talha: degraus, um bocel e um filete escuro.
    c.caixa(l + 4.2, 0.55, 2.1, '#a87f30', 0, 0.27, -1.05);
    c.caixa(l + 3.2, 0.3, 1.5, OURO, 0, 0.7, -1.25);
    c.caixa(l + 2.4, 0.26, 1, '#dcb154', 0, 0.96, -1.45);
    c.cil(0.16, 0.16, l + 1.2, '#e6bf66', 0, 0.62, -0.42, 'liso', [0, 0, Math.PI / 2]);
    c.cil(0.09, 0.09, l + 1.8, '#8a6524', 0, 1.1, -1, 'liso', [0, 0, Math.PI / 2]);
    for (let i = -l / 2 + 1; i < l / 2; i += 2) c.peca(new THREE.SphereGeometry(0.2, 10, 6).scale(1.5, 0.7, 1), '#efcd7c', i, 0.86, -0.72);
  }
  for (const x of [-1, 1]) for (const z of [CAMPO.z0, CAMPO.z1]) {
    const c = em((x * lx) / 2, z);
    c.caixa(3.2, 1.35, 3.2, '#b88b36', x * 0.9, 0.67, Math.sign(z) * 0.9);
    c.peca(new THREE.SphereGeometry(0.9, 18, 10).scale(1, 0.5, 1), '#e6bf66', x * 0.9, 1.35, Math.sign(z) * 0.9);
  }
}

function escada(em: (x: number, z: number, giro?: number) => Canto, { pos, giro, degraus }: (typeof ESCADAS)[number], porta: boolean): void {
  const c = em(pos.x, pos.z, giro);
  for (let i = 0; i < degraus; i++) {
    const [y, z] = [0.26 * (i + 1), -i * 0.42];
    c.caixa(1.15, 0.07, 0.48, OSSO, 0, y, z);
    // Só os primeiros degraus tocam o chão; o resto se segura em nada.
    if (i < 5) c.caixa(1.05, y, 0.4, PEDRA, 0, y / 2, z);
    for (const s of [-1, 1]) c.cil(0.013, 0.013, 0.86, '#3b3350', s * 0.53, y + 0.43, z);
  }
  const [l, sobe] = [Math.hypot(0.42 * (degraus - 1), 0.26 * (degraus - 1)), Math.atan2(0.26, 0.42)];
  for (const s of [-1, 1]) c.cil(0.028, 0.028, l, '#3b3350', s * 0.53, 0.26 + 0.88 + (0.26 * (degraus - 1)) / 2, (-0.42 * (degraus - 1)) / 2, 'liso', [Math.PI / 2 + sobe, 0, 0]);
  if (!porta) return;
  const [y, z] = [0.26 * degraus, -0.42 * degraus];
  c.caixa(1.7, 0.12, 1.4, OSSO, 0, y - 0.03, z - 0.4);
  portaNaObra(em(pos.x - Math.sin(giro) * (0.42 * degraus + 0.7), pos.z - Math.cos(giro) * (0.42 * degraus + 0.7), giro), '#7a3f52', '#e9e4ea', y + 0.03);
}

/** Cadeira de cozinha do tamanho de uma casa: o assento passa bem acima da sua cabeça. */
function cadeira(c: Canto): void {
  const pau = '#8d6b52';
  const m = MEIA_CADEIRA;
  for (const x of [-m, m]) {
    c.caixa(0.26, 3.1, 0.26, pau, x, 1.55, m, 'madeira');
    c.caixa(0.26, 6.6, 0.26, pau, x, 3.3, -m, 'madeira');
    c.caixa(0.14, 0.2, m * 2, pau, x, 2.35, 0, 'madeira');
  }
  c.caixa(m * 2 + 0.55, 0.26, m * 2 + 0.55, '#a07c5f', 0, 3.2, 0, 'madeira');
  c.caixa(m * 2 + 0.2, 0.2, m * 2 + 0.2, '#6a4a78', 0, 3.42, 0, 'estofado');
  c.caixa(m * 2, 0.2, 0.14, pau, 0, 2.35, m, 'madeira');
  for (const [y, a] of [[6.3, 0.62], [5.3, 0.4], [4.4, 0.4]] as const) c.caixa(m * 2, a, 0.16, pau, 0, y, -m, 'madeira');
  // Uma xícara do seu tamanho, esquecida na beira.
  c.cil(0.34, 0.24, 0.5, '#efeaf2', 0.7, 3.78, 0.5);
  c.cil(0.3, 0.3, 0.02, '#3a2418', 0.7, 4.02, 0.5);
}

function cavalete(c: Canto): void {
  const pau = '#7d6450';
  for (const s of [-1, 1]) c.cil(0.022, 0.026, 1.75, pau, s * 0.34, 0.85, -0.02, 'madeira', [0.12, 0, s * 0.12]);
  c.cil(0.022, 0.026, 1.7, pau, 0, 0.82, -0.36, 'madeira', [-0.36, 0, 0]);
  c.caixa(0.9, 0.05, 0.12, pau, 0, 0.8, 0.09, 'madeira');
  c.caixa(1.5, 0.79, 0.035, '#efe9dc', 0, 1.22, 0.075, 'liso', [-0.1, 0, 0]);
}

/** Relógio que amoleceu e escorre do galho. */
function relogioMole(c: Canto, y: number): void {
  const disco = new THREE.PlaneGeometry(1.24, 1.24, 24, 24);
  const p = disco.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [u, w] = [p.getX(i), p.getY(i)];
    const r = Math.max(Math.abs(u), Math.abs(w)) / (Math.hypot(u, w) || 1);
    const [x, z] = [u * r, w * r];
    // Dobra por cima do galho e pinga.
    const cai = Math.max(0, z + 0.1);
    p.setXYZ(i, x * (1 - cai * 0.25), -(cai ** 1.35) * 1.5 - Math.max(0, -z - 0.25) * 0.5 - Math.abs(x) * 0.12, z * (1 - cai * 0.62));
  }
  disco.computeVertexNormals();
  c.peca(disco, '#e8dfc6', 0, y, 0);
  c.peca(disco.clone().scale(1.07, 1.02, 1.07), '#b98f3a', 0, y - 0.025, 0);
  c.caixa(0.03, 0.01, 0.3, '#1d1722', 0.02, y + 0.012, -0.1, 'liso', [0, 0.4, 0]);
}

function pedras(): THREE.InstancedMesh {
  const rng = criarRng(717);
  const malha = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#a7a2b6', roughness: 0.95 }), 64);
  const [m, q, e] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler()];
  for (let i = 0; i < 64; i++) {
    const [a, r] = [rng() * 6.28, 9 + rng() * 26];
    const t = 0.06 + rng() ** 3 * 0.5;
    malha.setMatrixAt(i, m.compose(new THREE.Vector3(Math.cos(a) * r, 2.6 + rng() * 11, Math.sin(a) * r - 4), q.setFromEuler(e.set(rng() * 6, rng() * 6, 0)), new THREE.Vector3(t, t * (0.6 + rng() * 0.5), t)));
  }
  malha.castShadow = true;
  malha.frustumCulled = false;
  return malha;
}

export function* criarCampo(): EmFatias<{ grupo: THREE.Group; atualizar(dt: number, tempo: number, camera: THREE.Camera, fechado: boolean): void }> {
  const grupo = new THREE.Group();
  const relvado = desgastar(acabado('grama', { color: '#8b98d8' }, [36, 36]), { gramado: 'mundo' });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(CAMPO.x1 - CAMPO.x0 + 1, CAMPO.z1 - CAMPO.z0 + 1).rotateX(-Math.PI / 2).translate(0, 0, (CAMPO.z0 + CAMPO.z1) / 2), relvado);
  chao.receiveShadow = true;
  grupo.add(chao);
  yield;
  const obra = criarObra();
  const em = (x: number, z: number, giro = 0): Canto => obra.em(x, z, giro);
  moldura(em);
  ESCADAS.forEach((e, i) => escada(em, e, i === 1));
  for (const { pos, giro } of CADEIRAS) cadeira(em(pos.x, pos.z, giro));
  for (const { pos, giro } of CAVALETES) cavalete(em(pos.x, pos.z, giro));
  relogioMole(em(CADEIRAS[1].pos.x - 1.72, CADEIRAS[1].pos.z + 0.4, CADEIRAS[1].giro - Math.PI / 2), 3.5);
  // A janela sem parede.
  const j = em(FONTE.x, FONTE.z, Math.PI / 2);
  for (const s of [-1, 1]) {
    j.caixa(0.14, 2.5, 0.16, OSSO, s * 0.95, 1.65, 0);
    j.caixa(2.04, 0.14, 0.18, OSSO, 0, 1.65 + s * 1.2, 0);
  }
  j.caixa(0.07, 2.3, 0.08, OSSO, 0, 1.65, 0);
  j.caixa(1.8, 0.07, 0.08, OSSO, 0, 1.65, 0);
  j.caixa(2.3, 0.1, 0.42, OSSO, 0, 0.4, 0.06);
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) j.caixa(0.09, 2.7, k % 2 ? 0.05 : 0.1, '#7a4a74', s * (1.02 + k * 0.08), 1.7, 0.14, 'estofado');
  j.cil(0.03, 0.03, 3.1, OURO, 0, 3.12, 0.14, 'liso', [0, 0, Math.PI / 2]);
  // Círculo de pedra: doze lajes e um olho de mosaico no meio.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    em(CIRCULO.x + Math.sin(a) * 2.45, CIRCULO.z + Math.cos(a) * 2.45, a).caixa(1.08, 0.09, 0.62, i % 2 ? PEDRA : '#b9b3c6', 0, 0.045, 0);
  }
  const o = em(CIRCULO.x, CIRCULO.z);
  o.cil(2.05, 2.05, 0.05, '#dcd6e2', 0, 0.025, 0);
  o.peca(new THREE.CylinderGeometry(1.05, 1.05, 0.06, 40).scale(1.7, 1, 0.8), '#f1ecf2', 0, 0.03, 0);
  o.cil(0.72, 0.72, 0.07, '#5d4a94', 0, 0.035, 0);
  o.cil(0.34, 0.34, 0.08, '#17121f', 0, 0.04, 0);
  // Caminho de xadrez que descola do chão conforme se afasta da casa.
  for (let i = 0; i < 22; i++) for (const s of [0, 1]) {
    const longe = Math.max(0, i - 9) / 12;
    em(-0.5 + s, 3.6 + i, longe * (s ? 0.25 : -0.2)).caixa(0.97 - longe * 0.12, 0.05, 0.97 - longe * 0.12, (i + s) % 2 ? '#e9e5ee' : '#2b2536', (s ? 1 : -1) * longe * 0.16, 0.028, 0);
  }
  // Porta amarela, em pé sozinha.
  const p = em(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z, -Math.PI / 2);
  portaNaObra(p, '#d9b42c', '#6d5320');
  portaNaObra(em(PONTOS.portaAmarela.x + 0.02, PONTOS.portaAmarela.z, Math.PI / 2), '#d9b42c', '#6d5320');
  yield;
  grupo.add(obra.construir());
  yield;

  const { tronco } = yield* criarBosque(ARVORES, 71, false);
  // Galhos caiados: ossos plantados no campo.
  const casca = (tronco.material as THREE.MeshStandardMaterial).clone();
  casca.color.setRGB(2.5, 2.45, 2.75);
  tronco.material = casca;
  grupo.add(tronco);
  yield;
  // Portas que flutuam: uma folha só, repetida em alturas diferentes.
  const deUma = criarObra();
  const d = deUma.em();
  portaNaObra(d, '#8e4a5e', OSSO);
  portaNaObra(deUma.em(0, 0.02, Math.PI), '#8e4a5e', OSSO);
  const molde = deUma.construir();
  const voando = [[PONTOS.olho.x, 3.6, PONTOS.olho.z, -2.4], [-14, 5.5, -3, 0.6], [-7, 9, -26, 1.4], [20, 7, -13, -0.9], [-24, 6.4, 21, 2.2], [5, 12, -9, 0.3], [30, 9.5, 2, 1.1]] as const;
  const portas = voando.map(([x, y, z, giro]) => {
    const g = molde.clone();
    g.position.set(x, y, z);
    g.rotation.y = giro;
    grupo.add(g);
    return g;
  });
  yield;
  // A mesma casa, de cabeça para baixo, longe, no meio do céu.
  const casa = criarObra();
  construirCasca(casa);
  const virada = casa.construir();
  virada.traverse((x) => (x.castShadow = x.receiveShadow = false));
  virada.rotation.set(Math.PI, 0.5, 0.12);
  virada.position.set(-46, 34, -88);
  virada.scale.setScalar(1.7);
  grupo.add(virada);
  yield;

  // O olho do tamanho do horizonte. Ele também acompanha você, bem devagar.
  const iris = olhoVivo('#5a45a8', 0.16, '#cfc6dc', 0.3);
  iris.fog = false;
  const gigante = new THREE.Group();
  const bola = globo(34, iris, 0, 0, 0);
  bola.castShadow = bola.receiveShadow = false;
  const pele = new THREE.MeshStandardMaterial({ color: '#7d6f9d', roughness: 0.85, fog: false, side: THREE.DoubleSide });
  const tampas = ([1, -1] as const).map((s) => {
    const g = new THREE.SphereGeometry(34 * (s > 0 ? 1.05 : 1.04), 48, 18, 0, Math.PI * 2, 0, Math.PI / 2);
    if (s < 0) g.rotateX(Math.PI);
    const t = new THREE.Mesh(g, pele);
    const borda = new THREE.Mesh(new THREE.TorusGeometry(34 * 1.045, 1.1, 8, 64).rotateX(Math.PI / 2), pele);
    const grupoDaTampa = new THREE.Group();
    grupoDaTampa.add(t, borda);
    gigante.add(grupoDaTampa);
    return grupoDaTampa;
  });
  const fios = new THREE.MeshBasicMaterial({ color: '#2a2140', fog: false });
  for (let i = 0; i < 19; i++) {
    const a = ((i / 18) * 2 - 1) * 1.1;
    const [x, z] = [Math.sin(a) * 35.5, -Math.cos(a) * 35.5];
    tampas[0]!.add(fio([[x, 0, z], [x * 1.14, 1.4, z * 1.14], [x * 1.22, 6 + 3 * Math.cos(a), z * 1.22]], 0.34, fios));
  }
  gigante.add(bola);
  gigante.position.set(58, 24, -176);
  gigante.rotation.y = 2.82;
  grupo.add(gigante);
  const soltas = pedras();
  const grama = relva(naTerra, ['#4a6664', '#587270', '#66788a', '#4d6a5c', '#7c80a6'], 0.95, [1200, 2400, 3600, 7000]);
  grupo.add(soltas, grama.malha);
  let aberto = -1;

  return {
    grupo,
    atualizar(dt, tempo, camera, fechado) {
      grama.atualizar(tempo, camera);
      soltas.position.y = Math.sin(tempo * 0.24) * 0.5;
      soltas.rotation.y = tempo * 0.006;
      portas.forEach((p, i) => {
        p.position.y = voando[i]![1] + Math.sin(tempo * 0.5 + i * 1.9) * 0.3;
        if (i) p.rotation.y = voando[i]![3] + Math.sin(tempo * 0.21 + i) * 0.35;
      });
      virada.rotation.y = 0.5 + tempo * 0.008;
      const alvo = fechado ? 0.02 : 0.62 + 0.05 * Math.sin(tempo * 0.4);
      aberto = aberto < 0 ? alvo : aberto + (alvo - aberto) * Math.min(1, dt * 0.7);
      const fase = tempo % 17;
      const pisca = fase < 0.9 ? Math.sin((fase / 0.9) * Math.PI) : 0;
      tampas[0]!.rotation.x = aberto * (1 - pisca);
      tampas[1]!.rotation.x = -aberto * 0.7 * (1 - pisca);
      const { x, z } = camera.position;
      bola.rotation.set(-0.1, Math.max(-0.35, Math.min(0.35, (x * -0.9 - z * 0.3) * 0.006)), 0);
    },
  };
}
