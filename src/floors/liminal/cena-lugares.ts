import * as THREE from 'three';
import type { Caixa } from '../../core/colisao';
import { criarRng } from '../../core/rng';
import { fosco } from '../../render/malhas';
import type { criarObra } from '../../render/obra';
import { unir } from '../backroom/cena-fundos';
import { tufo } from '../dreamcore/cena-vegetacao';
import { BANCOS_DO_VAGAO, BRINQUEDOS, ESCADA, LATERAIS, PONTOS, quadrados, VAGAO } from './layout';
import { fachadas } from './materiais';

type Obra = ReturnType<typeof criarObra>;
const meio = (c: Caixa): readonly [number, number] => [(c.minX + c.maxX) / 2, (c.minZ + c.maxZ) / 2];
const MUDAS = 2100;

/** Vagão parado sobre as nuvens. */
export function vagao(obra: Obra): void {
  const { x0, x1, z0, z1, teto } = VAGAO;
  const [comprido, cx, cz] = [z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2];
  const c = obra.em(cx, cz);
  const [aco, faixa, dentro] = ['#aeb8b6', '#2f6f78', '#d5d2c0'];
  c.caixa(x1 - x0, 0.08, comprido, '#6d7672', 0, -0.04, 0);
  c.caixa(x1 - x0 + 0.1, 0.7, comprido, '#30383a', 0, -0.45, 0);
  c.caixa(x1 - x0 + 0.16, 0.16, comprido + 0.1, aco, 0, teto + 0.08, 0);
  for (const l of LATERAIS) {
    const [, z] = meio(l);
    const p = l.maxZ - l.minZ;
    const v = obra.em(x0, z);
    v.caixa(0.1, 0.95, p, dentro, 0, 0.475, 0);
    v.caixa(0.104, 0.16, p, faixa, -0.004, 0.72, 0);
    v.caixa(0.1, 0.55, p, dentro, 0, teto - 0.275, 0);
    v.caixa(0.02, 1.1, p, '#9fc0c8', 0, 1.5, 0, 'vidro');
    for (const s of [-1, 1]) v.caixa(0.12, teto, 0.1, aco, 0, teto / 2, s * (p / 2 - 0.05));
  }
  for (const z of VAGAO.portas) {
    const v = obra.em(x0, z);
    v.caixa(0.12, 0.3, VAGAO.largura, aco, 0, teto - 0.15, 0);
    v.caixa(0.4, 0.02, VAGAO.largura, '#d8a92c', 0, 0.012, 0);
    // Folhas recolhidas: o trem está com as portas abertas há muito tempo.
    for (const s of [-1, 1]) v.caixa(0.05, 2.2, 0.16, faixa, -0.07, 1.1, s * (VAGAO.largura / 2 + 0.02));
  }
  // Lado das nuvens: janelão inteiro.
  c.caixa(0.1, 0.85, comprido, dentro, 1.98, 0.425, 0);
  c.caixa(0.1, 0.5, comprido, dentro, 1.98, teto - 0.25, 0);
  for (let i = 0; i <= 8; i++) c.caixa(0.12, teto, 0.14, aco, 1.98, teto / 2, -comprido / 2 + 0.07 + (i * (comprido - 0.14)) / 8);
  for (const s of [-1, 1]) {
    c.caixa(1.3, teto, 0.1, dentro, -1.35, teto / 2, s * (comprido / 2 - 0.05));
    c.caixa(1.3, teto, 0.1, dentro, 1.35, teto / 2, s * (comprido / 2 - 0.05));
    c.caixa(1.4, 0.9, 0.08, faixa, 0, 0.45, s * (comprido / 2 - 0.05));
    c.caixa(1.4, 0.5, 0.08, dentro, 0, teto - 0.25, s * (comprido / 2 - 0.05));
  }
  for (const z of BANCOS_DO_VAGAO) {
    const v = obra.em(27.62, z, -Math.PI / 2);
    v.caixa(2, 0.12, 0.56, '#2f6f78', 0, 0.42, 0.06, 'estofado');
    v.caixa(2, 0.6, 0.12, '#2f6f78', 0, 0.78, -0.24, 'estofado', [-0.12, 0, 0]);
    v.caixa(1.9, 0.34, 0.4, '#4c5654', 0, 0.18, 0);
  }
  c.cil(0.02, 0.02, comprido - 0.4, '#c9ccc2', -0.7, 2.15, 0, 'liso', [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 14; i++) {
    const z = -comprido / 2 + 1.4 + i * 1.6;
    c.caixa(0.03, 0.2, 0.02, '#e8dfc8', -0.7, 2.04, z);
    c.peca(new THREE.TorusGeometry(0.075, 0.012, 6, 16), '#e8dfc8', -0.7, 1.88, z, 'liso', [0, Math.PI / 2, 0]);
  }
  for (const z of VAGAO.portas) c.cil(0.02, 0.02, teto, '#c9ccc2', -0.7, teto / 2, z - cz + 1.4);
  // A mala esquecida no fim, com o bilhete em cima.
  const m = obra.em(PONTOS.lembranca.x, PONTOS.lembranca.z);
  m.caixa(0.6, 0.42, 0.26, '#5a3a22', 0, 0.21, 0.1, 'estofado');
  m.caixa(0.18, 0.04, 0.03, '#2a1a10', 0, 0.44, 0.16);
  // Trilho do outro lado: não chega a lugar nenhum.
  for (const x of [-0.8, 0.8]) c.caixa(0.08, 0.12, 60, '#3c4446', x, -1, 0);
}

/** Plataforma: bancos, relógio parado e colunas finas. */
export function estacao(obra: Obra): void {
  for (const z of [-22, -12.5, -3.5, 5.6]) {
    const c = obra.em(23.7, z);
    c.cil(0.09, 0.11, 4.4, '#274b57', 0, 2.2, 0);
    c.cil(0.2, 0.09, 0.4, '#274b57', 0, 4.2, 0);
  }
  const r = obra.em(18, -6, Math.PI / 2);
  r.cil(0.36, 0.36, 0.08, '#22292b', 0, 2.9, 0.06, 'liso', [Math.PI / 2, 0, 0]);
  r.cil(0.32, 0.32, 0.02, '#efe9d6', 0, 2.9, 0.11, 'liso', [Math.PI / 2, 0, 0]);
  r.caixa(0.022, 0.2, 0.01, '#111', 0.03, 2.98, 0.125, 'liso', [0, 0, -0.35]);
  r.caixa(0.016, 0.27, 0.01, '#111', -0.09, 2.97, 0.13, 'liso', [0, 0, 0.9]);
}

export function parquinho(obra: Obra): THREE.Mesh {
  const [ax, az] = meio(BRINQUEDOS.casinha);
  const casa = obra.em(ax, az);
  casa.caixa(2.6, 1.6, 2.6, '#d9a441', 0, 0.8, 0);
  casa.caixa(0.8, 1.2, 0.04, '#120c18', 0, 0.6, 1.31);
  casa.caixa(0.5, 0.5, 0.04, '#120c18', 0.85, 1, 1.31);
  for (const s of [-1, 1]) casa.caixa(1.75, 0.12, 2.8, '#b5344a', s * 0.72, 2.06, 0, 'liso', [0, 0, -s * 0.62]);
  casa.caixa(1.5, 0.7, 2.5, '#d9a441', 0, 1.75, 0);
  for (const s of [-1, 1]) casa.cil(0.05, 0.05, 1.6, '#f0e6cc', s * 1.3, 0.8, 1.3);

  const p = BRINQUEDOS.piscina;
  const [px, pz] = meio(p);
  const beira = obra.em(px, pz);
  const [lx, lz] = [p.maxX - p.minX, p.maxZ - p.minZ];
  for (const s of [-1, 1]) {
    beira.caixa(lx, 0.6, 0.24, '#38b6a8', 0, 0.3, s * (lz / 2 - 0.12), 'estofado');
    beira.caixa(0.24, 0.6, lz, '#e4713a', s * (lx / 2 - 0.12), 0.3, 0, 'estofado');
  }
  const [tx, tz] = meio(BRINQUEDOS.tunel);
  const tunel = obra.em(tx, tz);
  ['#6b5bd6', '#e2b43a', '#d8447c', '#38b6a8'].forEach((cor, i) =>
    tunel.peca(new THREE.CylinderGeometry(0.76, 0.76, 0.86, 28, 1, true), cor, -1.27 + i * 0.85, 0.74, 0, 'liso', [0, 0, Math.PI / 2]));
  for (const s of [-1, 1]) {
    tunel.peca(new THREE.TorusGeometry(0.76, 0.07, 10, 32), '#f0e6cc', s * 1.66, 0.76, 0, 'liso', [0, Math.PI / 2, 0]);
    // Escuro por dentro: não dá para ver se tem alguém.
    tunel.peca(new THREE.CircleGeometry(0.72, 24), '#07050a', s * 1.5, 0.74, 0, 'liso', [0, (s * Math.PI) / 2, 0]);
  }
  const [cx, cz] = meio(BRINQUEDOS.carrossel);
  const roda = obra.em(cx, cz);
  roda.cil(1.35, 1.35, 0.14, '#d8447c', 0, 0.12, 0);
  roda.cil(0.06, 0.06, 1.8, '#f0e6cc', 0, 0.95, 0);
  roda.peca(new THREE.ConeGeometry(1.35, 0.5, 20), '#e2b43a', 0, 1.7, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.5;
    const cavalo = obra.em(cx + Math.sin(a) * 0.95, cz + Math.cos(a) * 0.95, a + Math.PI / 2);
    cavalo.cil(0.02, 0.02, 1.4, '#c9a354', 0, 0.8, 0);
    cavalo.peca(new THREE.CapsuleGeometry(0.13, 0.38, 6, 12), ['#ece4d2', '#6b5bd6', '#38b6a8', '#ece4d2'][i]!, 0, 0.75, 0, 'liso', [Math.PI / 2, 0, 0]);
    cavalo.peca(new THREE.CapsuleGeometry(0.075, 0.26, 6, 10), '#ece4d2', 0, 0.98, 0.27, 'liso', [0.6, 0, 0]);
    cavalo.peca(new THREE.CapsuleGeometry(0.06, 0.15, 6, 10), '#ece4d2', 0, 1.14, 0.42, 'liso', [1.8, 0, 0]);
    for (const [x, z] of [[-0.08, -0.2], [0.08, -0.2], [-0.08, 0.2], [0.08, 0.2]] as const) cavalo.cil(0.03, 0.02, 0.34, '#ece4d2', x, 0.5, z, 'liso', [z * 2, 0, 0]);
  }
  const [gx, gz] = meio(BRINQUEDOS.cogumelo);
  const cogumelo = obra.em(gx, gz);
  cogumelo.cil(0.2, 0.3, 1.1, '#ece4d2', 0, 0.55, 0);
  cogumelo.peca(new THREE.SphereGeometry(0.62, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1), '#c23b3b', 0, 1.1, 0);
  cogumelo.peca(new THREE.CircleGeometry(0.62, 26), '#d8c9ae', 0, 1.1, 0, 'liso', [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 7; i++) {
    const [a, h] = [i * 2.4, 0.35 + (i % 3) * 0.3];
    cogumelo.bola(0.085, '#f4ecd8', Math.sin(a) * 0.6 * Math.cos(h), 1.1 + 0.57 * Math.sin(h), Math.cos(a) * 0.6 * Math.cos(h));
  }
  // Bolinhas: a de cima tem uma cova, como se alguém tivesse acabado de sair.
  const rng = criarRng(411);
  const quantas = 620;
  const bolinhas = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.105, 1), fosco('#ffffff', { roughness: 0.35 }), quantas);
  const [lugar, cor] = [new THREE.Matrix4(), new THREE.Color()];
  for (let i = 0; i < quantas; i++) {
    const [x, z] = [px + (rng() - 0.5) * (lx - 0.7), pz + (rng() - 0.5) * (lz - 0.7)];
    const cova = 0.22 * Math.exp(-((x - px - 0.7) ** 2 + (z - pz + 0.5) ** 2) * 2);
    bolinhas.setMatrixAt(i, lugar.makeTranslation(x, 0.36 + rng() * 0.12 - cova, z));
    bolinhas.setColorAt(i, cor.set(['#d8447c', '#38b6a8', '#e2b43a', '#6b5bd6', '#e4713a'][Math.floor(rng() * 5)]!));
  }
  beira.caixa(lx - 0.4, 0.1, lz - 0.4, '#241a3a', 0, 0.18, 0);
  return bolinhas;
}

export function gramado(obra: Obra): THREE.Object3D[] {
  const { x, z } = PONTOS.cama;
  const c = obra.em(x, z, 0.0);
  const ferro = '#e6e0d0';
  c.caixa(1.4, 0.2, 2, '#efe9da', 0, 0.42, 0, 'estofado');
  c.caixa(1.46, 0.12, 1.25, '#7f9fc0', 0, 0.5, 0.34, 'estofado');
  c.caixa(1.46, 0.07, 0.34, '#f5f0e4', 0, 0.55, -0.32, 'estofado', [0.08, 0, 0]);
  for (const s of [-1, 1]) c.caixa(0.58, 0.13, 0.36, '#f7f3e8', s * 0.33, 0.57, -0.74, 'estofado', [0.16, s * 0.12, 0]);
  for (const [dz, h] of [[-1.04, 1.15], [1.04, 0.78]] as const) {
    for (const s of [-1, 1]) {
      c.cil(0.028, 0.028, h, ferro, s * 0.7, h / 2, dz);
      c.bola(0.045, '#c9a354', s * 0.7, h + 0.02, dz);
    }
    c.cil(0.02, 0.02, 1.4, ferro, 0, h - 0.06, dz, 'liso', [0, 0, Math.PI / 2]);
    for (let i = -2; i <= 2; i++) c.cil(0.012, 0.012, h - 0.42, ferro, i * 0.23, 0.36 + (h - 0.42) / 2, dz);
  }
  // Corrimão da escada do muro.
  const { x0, x1, x2, z1, topo } = ESCADA;
  const fora = obra.em(0, z1 - 0.06);
  const inclina = Math.atan2(topo, x1 - x0);
  fora.cil(0.028, 0.028, Math.hypot(topo, x1 - x0), '#5b4a35', (x0 + x1) / 2, topo / 2 + 0.95, 0, 'liso', [0, 0, inclina - Math.PI / 2]);
  fora.cil(0.028, 0.028, x2 - x1, '#5b4a35', (x1 + x2) / 2, topo + 0.95, 0, 'liso', [0, 0, Math.PI / 2]);
  for (let i = 0; i <= 14; i++) {
    const px = x0 + 0.1 + (i * (x2 - x0 - 0.2)) / 14;
    const y = topo * Math.min(1, (px - x0) / (x1 - x0));
    fora.cil(0.014, 0.014, 0.95, '#5b4a35', px, y + 0.475, 0);
  }
  for (let i = 0; i <= 3; i++) obra.em(x2 - 0.06, z1 - 0.1 - i * 0.6).cil(0.014, 0.014, 0.95, '#5b4a35', 0, topo + 0.475, 0);

  const rng = criarRng(412);
  const chao = quadrados('g').map((q) => q.centro);
  const relva = new THREE.InstancedMesh(tufo(), fosco('#8f8262', { vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 }), MUDAS);
  const [lugar, giro, vira, tamanho, onde] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < MUDAS; i++) {
    const q = chao[i % chao.length]!;
    const [gx, gz] = [q.x + (rng() - 0.5) * 2, q.z + (rng() - 0.5) * 2];
    giro.setFromEuler(vira.set(0, rng() * 6.28, 0));
    relva.setMatrixAt(i, lugar.compose(onde.set(gx, 0, gz), giro, tamanho.setScalar(0.65 + rng() * 0.6)));
  }
  return [relva];
}

/** Atrás da janela: uma cidade inteira de noite, na altura do joelho. */
export function cidade(): THREE.Object3D[] {
  const rng = criarRng(413);
  const [cx, cz, chao] = [-25, -22, 0.1];
  const caixaDaNoite = new THREE.BoxGeometry(14.1, 8, 11.96);
  const p = caixaDaNoite.getAttribute('position');
  const tons = new Float32Array(p.count * 3);
  const [baixo, alto] = [new THREE.Color('#3a2c3f'), new THREE.Color('#070b18')];
  for (let i = 0; i < p.count; i++) (p.getY(i) > 0 ? alto : baixo).toArray(tons, i * 3);
  caixaDaNoite.setAttribute('color', new THREE.BufferAttribute(tons, 3));
  const noite = new THREE.Mesh(caixaDaNoite, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
  noite.position.set(cx, chao + 4, cz);
  const lua = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), new THREE.MeshBasicMaterial({ color: '#f6eed2', fog: false }));
  lua.position.set(-21.5, 3.7, -27);

  const quantos = 150;
  const caixa = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  // Telhados sem janelas: as faces de cima leem um canto escuro.
  const [uv, n] = [caixa.getAttribute('uv'), caixa.getAttribute('normal')];
  for (let i = 0; i < uv.count; i++) if (Math.abs(n.getY(i)) > 0.5) uv.setXY(i, 0.005, 0.005);
  const predios = new THREE.InstancedMesh(caixa, new THREE.MeshBasicMaterial({ map: fachadas(), fog: false }), quantos);
  const [lugar, cor] = [new THREE.Matrix4(), new THREE.Color()];
  let i = 0;
  for (let a = 0; a < 15; a++) for (let b = 0; b < 10; b++) {
    const fundo = 1 - b / 9;
    const alturas = 0.25 + rng() * 0.5 + fundo * rng() * 2.1;
    const [x, z] = [cx - 6.3 + a * 0.9 + (rng() - 0.5) * 0.15, cz - 5.2 + b * 1.02];
    // Um quarteirão vazio, com uma casa só.
    const vaga = a === 8 && b === 8;
    lugar.makeScale(0.42 + rng() * 0.22, vaga ? 0.001 : alturas, 0.42 + rng() * 0.22).setPosition(x, chao, z);
    predios.setMatrixAt(i, lugar);
    predios.setColorAt(i++, cor.setScalar(0.7 + rng() * 0.5));
  }
  const [hx, hz] = [cx - 6.3 + 8 * 0.9, cz - 5.2 + 8 * 1.02];
  const pintar = (g: THREE.BufferGeometry, c: string): THREE.BufferGeometry => {
    const t = new THREE.Color(c);
    g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.getAttribute('position').count }, () => [t.r, t.g, t.b]).flat(), 3));
    return g.index ? g.toNonIndexed() : g;
  };
  const casa = new THREE.Mesh(unir([
    pintar(new THREE.BoxGeometry(0.34, 0.2, 0.28).translate(hx, chao + 0.1, hz), '#5d5148'),
    pintar(new THREE.ConeGeometry(0.29, 0.17, 4).rotateY(Math.PI / 4).translate(hx, chao + 0.285, hz), '#3a2020'),
    pintar(new THREE.PlaneGeometry(0.09, 0.09).translate(hx + 0.07, chao + 0.11, hz + 0.142), '#ffd98a'),
  ]), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  const rua = new THREE.Mesh(new THREE.PlaneGeometry(14.1, 11.96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#10131c', fog: false }));
  rua.position.set(cx, chao, cz);
  const postes = new THREE.BufferGeometry();
  postes.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 180 }, (_, k) => [cx - 6.75 + (k % 16) * 0.9, chao + 0.13, cz - 5.6 + Math.floor(k / 16) * 1.02]).flat(), 3));
  return [noite, lua, rua, predios, casa, new THREE.Points(postes, new THREE.PointsMaterial({ color: '#ffb765', size: 0.045, fog: false }))];
}
