import * as THREE from 'three';
import type { EmFatias } from '../../core/fatias';
import { criarRng } from '../../core/rng';
import { criarObra, type Canto } from '../../render/obra';
import { olhoVivo } from '../../render/pele';
import { mesinha } from '../backroom/cena-fundos';
import { telefone } from '../backroom/cena-objetos';
import { comMaterialDeVerdade } from '../dreamcore/cena-casas';
import { MONTAR, type Paleta } from '../dreamcore/cena-moveis';
import type { TipoDeMovel } from '../dreamcore/casas';
import { clarao } from '../nostalgia/cena-rua';
import { ALTURA, CASA, COMODOS, GROSSURA, limitesDe, PAREDES, PONTOS, type NomeDoComodo, type Parede } from './layout';

type Obra = ReturnType<typeof criarObra>;
const BRANCO = '#ece7f0';
const FORA = '#cdbfd6';
const TELHA = '#4b3f6b';
const PAPEL: Record<NomeDoComodo, string> = { sala: '#a9a2cc', olhos: '#7d5a78', nuvens: '#93a9d6' };
const PALETA: Paleta = { madeira: '#6d4b52', tecido: '#5a4a8a', detalhe: '#c9a24a' };

function trechos({ de, ate, vaos }: Parede): [number, number, number, number][] {
  const saida: [number, number, number, number][] = [];
  let cursor = de;
  for (const v of [...vaos].sort((a, b) => a.em - b.em)) {
    const [a, b] = [v.em - v.largura / 2, v.em + v.largura / 2];
    saida.push([cursor, a, 0, ALTURA], [a, b, 0, v.base], [a, b, v.topo, ALTURA]);
    cursor = b;
  }
  saida.push([cursor, ate, 0, ALTURA]);
  return saida.filter(([a, b, y0, y1]) => b - a > 0.01 && y1 - y0 > 0.01);
}
type NaParede = (l: number, a: number, p: number, cor: string, ao: number, y: number, fora: number, balde?: Parameters<Canto['caixa']>[7]) => void;
const naParede = (c: Canto, { eixo, plano }: Parede): NaParede => (l, a, p, cor, ao, y, fora, balde) =>
  eixo === 'x' ? c.caixa(l, a, p, cor, ao, y, plano + fora, balde) : c.caixa(p, a, l, cor, plano + fora, y, ao, balde);

/** Paredes de fora e um telhado alto demais, como num desenho que cresceu. */
export function construirCasca(obra: Obra): void {
  const c = obra.em();
  obra.dentroDe(null);
  const g = GROSSURA / 2;
  for (const p of PAREDES) {
    const pos = naParede(c, p);
    if (p.a === null || p.b === null) {
      const s = p.b === null ? 1 : -1;
      for (const [a, b, y0, y1] of trechos(p)) pos(b - a, y1 - y0, g, FORA, (a + b) / 2, (y0 + y1) / 2, (s * g) / 2, 'fachada');
    }
    for (const v of p.vaos) {
      const [meio, alto] = [(v.base + v.topo) / 2, v.topo - v.base];
      for (const l of [-1, 1]) pos(0.11, alto + 0.14, GROSSURA + 0.1, BRANCO, v.em + l * (v.largura / 2 + 0.02), meio + 0.04, 0);
      pos(v.largura + 0.3, 0.12, GROSSURA + 0.14, BRANCO, v.em, v.topo + 0.05, 0);
      if (!v.janela) continue;
      if (v.aberta) {
        pos(v.largura + 0.34, 0.07, GROSSURA + 0.26, BRANCO, v.em, v.base - 0.02, 0);
        continue;
      }
      pos(v.largura + 0.34, 0.07, GROSSURA + 0.26, BRANCO, v.em, v.base - 0.02, 0);
      pos(0.045, alto, 0.05, BRANCO, v.em, meio, 0);
      pos(v.largura, 0.045, 0.05, BRANCO, v.em, meio, 0);
      pos(v.largura - 0.06, alto - 0.06, 0.012, '#cfd8f2', v.em, meio, 0, 'vidro');
    }
  }
  const { x0, x1, z0, z1 } = CASA;
  const [zz, fundo, alto] = [(z0 + z1) / 2, z1 - z0, 5.2];
  const meia = (x1 - x0) / 2 + 0.55;
  const ang = Math.atan(alto / ((x1 - x0) / 2));
  for (const s of [-1, 1]) c.caixa(meia / Math.cos(ang), 0.16, fundo + 1.1, TELHA, (s * meia) / 2, ALTURA + 0.16 + alto - (meia / 2) * Math.tan(ang), zz, 'telha', [0, 0, -s * ang]);
  c.caixa(0.26, 0.16, fundo + 1.16, '#382e54', 0, ALTURA + alto + 0.24, zz);
  const empena = new THREE.Shape([[x0, 0], [x1, 0], [0, alto]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const z of [z0, z1 - 0.14]) c.peca(new THREE.ExtrudeGeometry(empena, { depth: 0.14, bevelEnabled: false }), FORA, 0, ALTURA, z, 'fachada');
  c.caixa(x1 - x0 - 0.02, 0.1, fundo - 0.02, '#b7aecb', 0, ALTURA + 0.1, zz);
  for (const x of [x0, x1]) for (const z of [z0, z1]) c.caixa(0.24, ALTURA, 0.24, BRANCO, x, ALTURA / 2, z);
  // Uma janela alta e estreita no sótão, e a chaminé torta que solta nuvem.
  c.caixa(0.9, 2, 0.1, BRANCO, 0, ALTURA + 1.7, z1 + 0.03);
  c.caixa(0.7, 1.8, 0.12, '#17121f', 0, ALTURA + 1.7, z1 + 0.04);
  c.caixa(0.05, 1.8, 0.05, BRANCO, 0, ALTURA + 1.7, z1 + 0.11);
  c.caixa(0.7, 2.8, 0.7, '#8d6f8f', 3, ALTURA + 3.4, zz - 2, 'casca', [0, 0.2, -0.13]);
}

function interior(obra: Obra): void {
  const c = obra.em();
  const g = GROSSURA / 2;
  for (const p of PAREDES) {
    const pos = naParede(c, p);
    for (const [nome, s] of [[p.a, -1], [p.b, 1]] as const) {
      if (!nome) continue;
      obra.dentroDe(limitesDe(nome));
      for (const [a, b, y0, y1] of trechos(p)) {
        pos(b - a, y1 - y0, g, PAPEL[nome], (a + b) / 2, (y0 + y1) / 2, (s * g) / 2, 'parede');
        // O rodapé fica em cima: aqui dentro o chão é o teto.
        if (y1 === ALTURA && y1 - y0 > 0.3) pos(b - a, 0.2, 0.035, BRANCO, (a + b) / 2, ALTURA - 0.11, s * (g + 0.012));
        if (y0 === 0) pos(b - a, 0.08, 0.05, BRANCO, (a + b) / 2, 0.05, s * (g + 0.02));
      }
    }
  }
  for (const nome of Object.keys(COMODOS) as NomeDoComodo[]) {
    const { x0, z0, x1, z1 } = COMODOS[nome];
    const [l, f, x, z] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2];
    obra.dentroDe(limitesDe(nome));
    c.caixa(l, 0.05, f, nome === 'sala' ? '#8d6a62' : '#cfc8dc', x, ALTURA + 0.025, z, nome === 'sala' ? 'piso' : 'liso');
    if (nome === 'sala') for (let i = 0; i < l; i++) for (let k = 0; k < f; k++) c.caixa(0.995, 0.03, 0.995, (i + k) % 2 ? '#e4dfea' : '#2d2638', x0 + i + 0.5, 0.012, z0 + k + 0.5);
    else c.caixa(l, 0.03, f, nome === 'olhos' ? '#7a4a58' : '#8f7f96', x, 0.012, z, 'piso');
  }
  // O lustre nasce do chão, como uma flor.
  obra.dentroDe(limitesDe('sala'));
  const u = obra.em(-2, -12);
  u.cil(0.16, 0.2, 0.05, '#b08d45', 0, 0.05, 0);
  u.cil(0.014, 0.014, 0.9, '#3a3048', 0, 0.5, 0);
  u.cil(0.3, 0.12, 0.24, '#d8a25e', 0, 1.05, 0, 'estofado');
  u.bola(0.08, '#ffdca8', 0, 1.12, 0, 'brilho');
  obra.dentroDe(limitesDe('olhos'));
  const t = obra.em(PONTOS.telefone.x, PONTOS.telefone.z, Math.PI / 2, 0.03);
  mesinha(t, '#5a3b4a');
  telefone(t);
}

/** A mobília inteira grudada no teto. O grupo vira ao contrário depois de pronto. */
function noTeto(): THREE.Group {
  const obra = criarObra();
  const rng = criarRng(707);
  obra.dentroDe(limitesDe('sala'));
  const por = (tipo: TipoDeMovel, x: number, z: number, l: number, p: number, giro: number): void => MONTAR[tipo](comMaterialDeVerdade(obra.em(x, -z, Math.PI - giro, 0.02), PALETA), l, p, PALETA, rng);
  por('sofa', -4.4, -13.2, 2, 0.85, 0);
  por('mesa', 1.6, -12, 1.7, 1, 0);
  por('cadeira', 0.4, -12, 0.5, 0.5, Math.PI / 2);
  por('cadeira', 2.8, -12, 0.5, 0.5, -Math.PI / 2);
  por('estante', 5.4, -12.2, 1.5, 0.45, -Math.PI / 2);
  por('abajur', -5.4, -10.8, 0.5, 0.5, 0);
  por('mesinha', -4.4, -11.8, 1, 0.55, 0);
  const g = obra.construir();
  g.rotation.x = Math.PI;
  g.position.y = ALTURA - 0.01;
  return g;
}

const QUANTOS_OLHOS = 74;
/** Parede de olhos: cada um pisca no seu tempo, e todos seguem você. */
function paredeDeOlhos() {
  const rng = criarRng(771);
  const g = GROSSURA / 2;
  const lugares: { pos: THREE.Vector3; r: number; normal: THREE.Vector3; fase: number }[] = [];
  for (let t = 0; t < 4000 && lugares.length < QUANTOS_OLHOS; t++) {
    const r = 0.07 + rng() ** 2 * 0.14;
    const norte = rng() < 0.62;
    const y = 0.45 + rng() * 2.6;
    const pos = norte ? new THREE.Vector3(-5.6 + rng() * 5.2, y, CASA.z0 + g - r * 0.25) : new THREE.Vector3(CASA.x0 + g - r * 0.25, y, -18.6 + rng() * 4.2);
    // Longe do telefone, para ninguém ter de encostar neles.
    if (!norte && Math.abs(pos.z - PONTOS.telefone.z) < 0.7 && y < 1.4) continue;
    if (lugares.some((o) => o.pos.distanceTo(pos) < (o.r + r) * 1.28)) continue;
    lugares.push({ pos, r, normal: norte ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0), fase: rng() * 9 });
  }
  const bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 12).rotateX(-Math.PI / 2), olhoVivo('#5a3d86', 0.18, '#dcd2d8', 0.16), lugares.length);
  const pele = new THREE.MeshStandardMaterial({ color: '#8a5f72', roughness: 0.6 });
  const beiras = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.24, 8, 22), pele, lugares.length);
  const [m, q, alvo, tam, Z, mz] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)];
  bolas.frustumCulled = beiras.frustumCulled = false;
  return {
    malhas: [bolas, beiras],
    atualizar(tempo: number, olhos: THREE.Vector3): void {
      lugares.forEach(({ pos, r, normal, fase }, i) => {
        const f = (tempo + fase) % (4 + fase * 0.5);
        const abre = 1 - (f < 0.24 ? Math.sin((f / 0.24) * Math.PI) : 0) * 0.94;
        alvo.copy(olhos).sub(pos).normalize().lerp(normal, 0.35).normalize();
        bolas.setMatrixAt(i, m.compose(pos, q.setFromUnitVectors(mz, alvo), tam.set(r * abre + 0.001, r * abre + 0.001, r * abre + 0.001)));
        // A pálpebra é um anel que se achata até virar um risco.
        beiras.setMatrixAt(i, m.compose(alvo.copy(pos).addScaledVector(normal, r * 0.3), q.setFromUnitVectors(Z, normal), tam.set(r * 1.02, r * (0.14 + 0.72 * abre), r)));
      });
      bolas.instanceMatrix.needsUpdate = beiras.instanceMatrix.needsUpdate = true;
    },
  };
}

function nuvens() {
  const rng = criarRng(72);
  const pontos: number[] = [];
  for (const [cx, cy, cz, r] of [[1.6, 1.9, -17.4, 0.9], [4.6, 2.3, -15.4, 1], [3.2, 0.9, -18, 0.6], [5, 1, -18.2, 0.7], [1.2, 2.7, -14.8, 0.7]] as const) {
    for (let i = 0; i < 34; i++) {
      const [a, b, d] = [rng() * 6.28, rng() * 2 - 1, Math.cbrt(rng())];
      const s = Math.sqrt(1 - b * b);
      pontos.push(cx + Math.cos(a) * s * d * r * 1.35, cy + b * d * r * 0.5, cz + Math.sin(a) * s * d * r);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pontos, 3));
  const material = new THREE.PointsMaterial({ map: clarao(), alphaMap: clarao(), color: '#b9bfe6', size: 1.9, transparent: true, opacity: 0.17, depthWrite: false });
  return new THREE.Points(g, material);
}

export function* criarCasa(): EmFatias<{ grupo: THREE.Group; atualizar(tempo: number, olhos: THREE.Vector3, dentro: boolean, cor: THREE.Color): void }> {
  const grupo = new THREE.Group();
  const obra = criarObra();
  construirCasca(obra);
  yield;
  interior(obra);
  yield;
  grupo.add(obra.construir(), noTeto());
  yield;
  const olhos = paredeDeOlhos();
  const vapor = nuvens();
  grupo.add(...olhos.malhas, vapor);
  return {
    grupo,
    atualizar(tempo, onde, dentro, cor) {
      vapor.position.set(Math.sin(tempo * 0.17) * 0.25, Math.sin(tempo * 0.31) * 0.08, Math.cos(tempo * 0.13) * 0.2);
      vapor.material.color.copy(cor).multiplyScalar(0.62);
      // De longe a parede de olhos não existe: cada um deles custa caro.
      const perto = Math.hypot(onde.x, onde.z + 14) < 16;
      for (const m of olhos.malhas) m.visible = perto;
      if (dentro) olhos.atualizar(tempo, onde);
      else if (tempo < 0.1) olhos.atualizar(0, onde);
    },
  };
}
