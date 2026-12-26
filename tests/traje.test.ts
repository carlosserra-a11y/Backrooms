import * as THREE from 'three';
import { describe, expect, test } from 'vitest';
import { criarGaleria, FICHAS } from '../src/app/galeria';
import { CORES_DO_TRAJE, hexDoTraje } from '../src/core/traje';
import { criarJogador, type Jogador } from '../src/player/jogador';
import { criarProtagonista } from '../src/render/personagens';
import { alturaNoChao, cadencia, pose } from '../src/render/pose';
import { contraste, corDaBorracha } from '../src/render/traje';

const JOGADOR = criarJogador({ x: 0, z: 0 });
type Boneco = ReturnType<typeof criarProtagonista>;

const pecas = (b: Boneco): THREE.SkinnedMesh[] => {
  const lista: THREE.SkinnedMesh[] = [];
  b.grupo.traverse((o) => void (o instanceof THREE.SkinnedMesh && lista.push(o)));
  return lista;
};
const cores = (b: Boneco) => pecas(b).map((p) => '#' + (p.material as THREE.MeshStandardMaterial).color.getHexString());

/** Ponto mais baixo e mais alto do boneco vestido na pose, vértice a vértice. */
function extremos(b: Boneco): { min: number; max: number } {
  b.grupo.updateMatrixWorld(true);
  const q = new THREE.Vector3();
  let [min, max] = [Infinity, -Infinity];
  for (const p of pecas(b)) {
    p.skeleton.update();
    for (let i = 0; i < p.geometry.getAttribute('position').count; i++) {
      p.getVertexPosition(i, q);
      min = Math.min(min, q.y);
      max = Math.max(max, q.y);
    }
  }
  return { min, max };
}

function posar(b: Boneco, j: Partial<Jogador>, segundos: number): void {
  for (let i = 0; i < segundos * 60; i++) b.atualizar({ ...JOGADOR, ...j }, 1 / 60, 0, i / 60);
}

describe('traje de proteção', () => {
  test('as 10 cores criam o boneco com a cor pedida', () => {
    for (const { id, cor } of CORES_DO_TRAJE) expect(cores(criarProtagonista(id)).slice(0, 2)).toEqual([cor, corDaBorracha(id)]);
  });

  test('trocar a cor reaproveita geometria e material', () => {
    const b = criarProtagonista('amarelo');
    const antes = pecas(b).map((p) => [p.geometry, p.material]);
    b.trocarCor('azul');
    expect(cores(b)[0]).toBe(hexDoTraje('azul'));
    expect(pecas(b).map((p) => [p.geometry, p.material])).toEqual(antes);
  });

  test('na galeria, escolher outra cor não refaz o boneco', () => {
    expect(FICHAS[0]!.nome).toBe('Quem abriu a porta');
    const galeria = criarGaleria();
    galeria.mostrar(0, 'amarelo');
    const boneco = galeria.cena.scene.children.at(-1)!;
    galeria.mostrar(0, 'roxo');
    expect(galeria.cena.scene.children.at(-1)).toBe(boneco);
    const macacao = boneco.getObjectByProperty('isSkinnedMesh', true) as THREE.SkinnedMesh;
    expect((macacao.material as THREE.MeshStandardMaterial).color.getHexString()).toBe(hexDoTraje('roxo').slice(1));
    galeria.cena.atualizar(1 / 60, 7);
  });

  test('luvas e botas contrastam com o traje em todas as cores', () => {
    for (const { id, cor } of CORES_DO_TRAJE) expect(contraste(cor, corDaBorracha(id)), id).toBeGreaterThan(3);
  });

  test('cabe no orçamento de triângulos e desenhos', () => {
    const lista = pecas(criarProtagonista());
    expect(lista.length).toBeLessThanOrEqual(9);
    expect(lista.reduce((s, p) => s + p.geometry.index!.count / 3, 0)).toBeLessThanOrEqual(14000);
  });

  test('todo vértice é finito e tem pesos que somam 1', () => {
    for (const { geometry: g } of pecas(criarProtagonista())) {
      expect(g.getAttribute('position').array.every(Number.isFinite)).toBe(true);
      expect(g.getAttribute('normal').array.every(Number.isFinite)).toBe(true);
      const w = g.getAttribute('skinWeight');
      for (let i = 0; i < w.count; i++) expect(Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) - 1)).toBeLessThan(1e-4);
    }
  });

  test('em pé tem cerca de 1,78 m e agachado encolhe', () => {
    const b = criarProtagonista();
    posar(b, {}, 1);
    const emPe = extremos(b);
    expect(emPe.max - emPe.min).toBeGreaterThan(1.74);
    expect(emPe.max - emPe.min).toBeLessThan(1.83);
    posar(b, { agachado: true }, 1);
    expect(extremos(b).max).toBeLessThan(1.5);
  });

  test('a bota de apoio fica no chão andando, agachado e na troca de pose', () => {
    const b = criarProtagonista();
    const modos: Partial<Jogador>[] = [{}, { movendo: true, velocidade: 2.5 }, { agachado: true }, { movendo: true, agachado: true, velocidade: 1.4 }];
    for (const modo of modos) {
      for (let i = 0; i < 6; i++) {
        posar(b, modo, 0.08);
        expect(Math.abs(extremos(b).min), JSON.stringify(modo)).toBeLessThan(0.02);
      }
    }
  });

  test('correndo sai do chão, mas pouco, e nunca afunda', () => {
    const b = criarProtagonista();
    for (let i = 0; i < 16; i++) {
      posar(b, { movendo: true, correndo: true, velocidade: 4.5 }, 0.05);
      const { min } = extremos(b);
      expect(min).toBeGreaterThan(-0.02);
      expect(min).toBeLessThan(0.08);
    }
  });

  test('andando, o pé de apoio recua no ritmo do corpo e quase não patina', () => {
    const base = { movendo: true, correndo: false, agachado: false, tempo: 0, pitch: 0 };
    const pe = (fase: number): number => {
      const p = pose({ ...base, fase });
      return 0.42 * Math.sin(p.quadrilE) + 0.42 * Math.sin(p.quadrilE + p.joelhoE);
    };
    // Apoio da esquerda: a perna vai da frente para trás, de π/2 a 3π/2.
    const andado = Math.PI / cadencia(false, false);
    expect(Math.abs(pe(Math.PI / 2) - pe((Math.PI * 3) / 2) - andado) / andado).toBeLessThan(0.1);
    expect(alturaNoChao(pose({ ...base, fase: 0 }))).toBeGreaterThan(-0.12);
  });
});
