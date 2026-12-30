import * as THREE from 'three';
import { expect, test, vi } from 'vitest';
import { v } from '../src/core/math';
import { criarRng } from '../src/core/rng';
import { TRAJE_PADRAO } from '../src/core/traje';
import { PAREDES, PONTOS } from '../src/floors/softdream/layout';
import { RECADOS_8 } from '../src/floors/softdream/recados';
import { Andar8 } from '../src/floors/softdream/regras';

/** Canvas de mentira: aqui só importam malhas e luzes. */
const pincel: unknown = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pincel), set: () => true, apply: () => pincel });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pincel }) });

const { criarCenaSoftdream } = await import('../src/floors/softdream/cena');
const { sono } = await import('../src/render/sono');
const andar = new Andar8(criarRng(8));
const camera = new THREE.PerspectiveCamera();
const cena = criarCenaSoftdream(andar, camera, TRAJE_PADRAO);
const girar = (segundos: number): void => {
  for (let i = 0; i < segundos * 30; i++) cena.atualizar(1 / 30, i / 30);
};
const pecas = (raiz: THREE.Object3D = cena.scene): THREE.Mesh[] => {
  const lista: THREE.Mesh[] = [];
  raiz.traverse((o) => o instanceof THREE.Mesh && lista.push(o));
  return lista;
};
const luzes = (): number => {
  let n = 0;
  cena.scene.traverseVisible((o) => o instanceof THREE.Light && n++);
  return n;
};
const triangulos = (lista: THREE.Mesh[]): number =>
  lista.reduce((soma, m) => soma + ((m.geometry.index?.count ?? m.geometry.getAttribute('position').count) / 3) * (m instanceof THREE.InstancedMesh ? (m.userData.porQualidade?.[2] ?? m.count) : 1), 0);

test('tudo cabe no orçamento, mesmo sem descartar o que está fora da tela', () => {
  expect(pecas().length).toBeLessThan(200);
  expect(triangulos(pecas())).toBeLessThan(300_000);
});

test('nenhuma medida saiu quebrada', () => {
  girar(0.5);
  for (const m of pecas()) {
    expect(m.geometry.getAttribute('position').array.every(Number.isFinite), m.name).toBe(true);
    if (m instanceof THREE.InstancedMesh) expect(m.instanceMatrix.array.every(Number.isFinite)).toBe(true);
  }
});

test('o número de luzes nunca muda: nem de cômodo em cômodo, nem nos Fundos, nem com ele vencido', () => {
  girar(1);
  const antes = luzes();
  for (const p of [v(-10, 14), v(-8, -2), v(8, 17), v(8, -10), v(6, -20)]) {
    andar.jogador = { ...andar.jogador, pos: p };
    girar(0.6);
    expect(luzes()).toBe(antes);
  }
  andar.zona = 'fundos';
  girar(0.3);
  expect(luzes()).toBe(antes);
  andar.zona = 'fora';
  for (const modo of ['perseguindo', 'vencida', 'ausente'] as const) {
    andar.entidade = { ...andar.entidade, modo, pos: v(0, 0) };
    girar(0.6);
    expect(luzes(), modo).toBe(antes);
  }
});

test('todo recado está inteiro numa parede, sem cair em porta ou janela', () => {
  for (const { pos, yaw, texto, altura } of RECADOS_8) {
    const deLado = Math.abs(Math.sin(yaw)) > 0.5;
    const [plano, ao] = deLado ? [pos.x, pos.z] : [pos.z, pos.x];
    const parede = PAREDES.find((p) => (p.eixo === 'z') === deLado && Math.abs(p.plano - plano) < 0.2 && ao - 0.62 >= p.de && ao + 0.62 <= p.ate);
    expect(parede, `sem parede: ${texto}`).toBeDefined();
    for (const vao of parede!.vaos) {
      const sobrepoe = Math.abs(vao.em - ao) < vao.largura / 2 + 0.6 && altura - 0.3 < vao.topo && altura + 0.3 > vao.base;
      expect(sobrepoe, `em cima de um vão: ${texto}`).toBe(false);
    }
  }
});

test('o Olho só existe na camada da câmera fotográfica, no lugar da lua', () => {
  const olho = pecas().find((m) => m.name === 'olho')!;
  expect(olho.layers.mask).toBe(1 << 1);
  expect([olho.position.x, olho.position.z]).toEqual([PONTOS.olho.x, PONTOS.olho.z]);
});

test('O Sono: olhos fechados ao dormir, abertos no susto, e some ao se desmanchar', () => {
  const m = sono();
  const inclinacao = (): number => {
    let maior = 0;
    m.cabeca!.traverse((o) => (maior = Math.max(maior, o.rotation.x)));
    return maior;
  };
  m.dormir(true);
  m.animar(1, 0);
  const fechado = inclinacao();
  m.escancarar!();
  m.animar(1, 1);
  expect(inclinacao()).toBeGreaterThan(fechado + 0.6);
  m.desmanchar(0.8);
  m.animar(2, 0);
  expect(pecas(m.grupo).length).toBeGreaterThan(5);
  expect(pecas(m.grupo).filter((p) => { let o: THREE.Object3D | null = p; while (o) { if (!o.visible) return false; o = o.parent; } return true; }).length).toBeLessThanOrEqual(2);
});
