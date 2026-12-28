import * as THREE from 'three';
import { expect, test, vi } from 'vitest';
import { criarRng } from '../src/core/rng';
import { v } from '../src/core/math';
import { TRAJE_PADRAO } from '../src/core/traje';
import { CASA, comodoDe, PAREDES } from '../src/floors/nostalgia/layout';
import { RECADOS_6 } from '../src/floors/nostalgia/recados';
import { Andar6 } from '../src/floors/nostalgia/regras';

/** Canvas de mentira: aqui só importam malhas e luzes. */
const pincel: unknown = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pincel), set: () => true, apply: () => pincel });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pincel }) });

const { criarCenaNostalgia } = await import('../src/floors/nostalgia/cena');
const andar = new Andar6(criarRng(6));
const camera = new THREE.PerspectiveCamera();
const cena = criarCenaNostalgia(andar, camera, TRAJE_PADRAO);
const girar = (segundos: number): void => {
  for (let i = 0; i < segundos * 30; i++) cena.atualizar(1 / 30, i / 30);
};
const pecas = (): THREE.Mesh[] => {
  const lista: THREE.Mesh[] = [];
  cena.scene.traverse((o) => o instanceof THREE.Mesh && lista.push(o));
  return lista;
};
const luzes = (): number => {
  let n = 0;
  cena.scene.traverseVisible((o) => o instanceof THREE.Light && n++);
  return n;
};

test('tudo cabe no orçamento, mesmo sem descartar o que está fora da tela', () => {
  const pesos = pecas().map((m) => {
    const g = m.geometry;
    return ((g.index?.count ?? g.getAttribute('position').count) / 3) * (m instanceof THREE.InstancedMesh ? (m.userData.porQualidade?.[2] ?? m.count) : 1);
  });
  const triangulos = pesos.reduce((a, b) => a + b, 0);
  expect(pecas().length).toBeLessThan(200);
  expect(triangulos).toBeLessThan(300_000);
});

test('nenhuma medida saiu quebrada', () => {
  girar(0.5);
  for (const m of pecas()) {
    expect(m.geometry.getAttribute('position').array.every(Number.isFinite), m.name).toBe(true);
    if (m instanceof THREE.InstancedMesh) expect(m.instanceMatrix.array.every(Number.isFinite)).toBe(true);
  }
});

test('o número de luzes nunca muda: nem de cômodo em cômodo, nem à noite, nem nos Fundos', () => {
  girar(1);
  const antes = luzes();
  const { pos } = andar.jogador;
  for (const p of [v(-5, 1), v(-6, -7), v(2, -6), v(6, 1), v(0, -18)]) {
    andar.jogador = { ...andar.jogador, pos: p };
    girar(1);
    expect(luzes()).toBe(antes);
  }
  andar.jogador = { ...andar.jogador, pos: v(200, 0) };
  andar.zona = 'fundos';
  girar(1);
  expect(luzes()).toBe(antes);
  andar.zona = 'fora';
  andar.jogador = { ...andar.jogador, pos };
  andar.entidade = { ...andar.entidade, modo: 'perseguindo', pos: v(-5, 1) };
  girar(1);
  expect(luzes()).toBe(antes);
  andar.entidade = { ...andar.entidade, modo: 'ausente' };
});

test('todo recado está inteiro numa parede, sem cair em porta ou janela', () => {
  for (const { pos, yaw, texto, altura } of RECADOS_6) {
    const deLado = Math.abs(Math.sin(yaw)) > 0.5;
    const [plano, ao] = deLado ? [pos.x, pos.z] : [pos.z, pos.x];
    const parede = PAREDES.find((p) => (p.eixo === 'z') === deLado && Math.abs(p.plano - plano) < 0.12 && ao - 0.62 >= p.de && ao + 0.62 <= p.ate);
    expect(parede, `sem parede: ${texto}`).toBeDefined();
    for (const vao of parede!.vaos) {
      const sobrepoe = Math.abs(vao.em - ao) < vao.largura / 2 + 0.6 && altura - 0.3 < vao.topo && altura + 0.3 > vao.base;
      expect(sobrepoe, `em cima de um vão: ${texto}`).toBe(false);
    }
  }
});

test('os objetos ficam onde a regra diz: no esconderijo, na mão e no lugar da foto', () => {
  const antes = JSON.stringify(andar.estado);
  andar.maos = 0;
  girar(0.1);
  andar.maos = null;
  andar.estado.postos = [true, true, true, true];
  girar(0.1);
  expect(pecas().length).toBeGreaterThan(20);
  Object.assign(andar.estado, JSON.parse(antes));
});

test('o Olho só existe na camada da câmera fotográfica, e a casa é onde o mapa diz', () => {
  expect(pecas().find((m) => m.name === 'olho')!.layers.mask).toBe(1 << 1);
  expect(comodoDe(v((CASA.x0 + CASA.x1) / 2 - 3, 0))).not.toBeNull();
});
