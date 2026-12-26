import * as THREE from 'three';
import { expect, test, vi } from 'vitest';
import { concluir } from '../src/core/fatias';
import { criarRng } from '../src/core/rng';
import { TRAJE_PADRAO } from '../src/core/traje';
import { v } from '../src/core/math';
import { criarArquitetura } from '../src/floors/kidcore/cena-arquitetura';
import { letraDoPonto, LUGARES, PONTOS } from '../src/floors/kidcore/layout';
import { RECADOS_5 } from '../src/floors/kidcore/recados';
import { Andar5 } from '../src/floors/kidcore/regras';

/** Canvas de mentira: as texturas de tinta não importam aqui, só malhas e contas de luz. */
const pincel: unknown = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pincel), set: () => true, apply: () => pincel });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pincel }) });

const { criarCenaKidcore } = await import('../src/floors/kidcore/cena');
const andar = new Andar5(criarRng(5));
const cena = criarCenaKidcore(andar, TRAJE_PADRAO);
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
const parede = (x: number, z: number): boolean => letraDoPonto(v(x, z)) === '#';

test('tudo cabe no orçamento, mesmo sem descartar o que está fora da tela', () => {
  const triangulos = pecas().reduce((soma, m) => {
    const g = m.geometry;
    return soma + ((g.index?.count ?? g.getAttribute('position').count) / 3) * (m instanceof THREE.InstancedMesh ? m.count : 1);
  }, 0);
  expect(pecas().length).toBeLessThan(200);
  expect(triangulos).toBeLessThan(300_000);
});

test('nenhuma medida saiu quebrada, nem depois de andar pela piscina', () => {
  const { pos } = andar.jogador;
  andar.jogador = { ...andar.jogador, pos: v(3, -20), altura: -0.48 };
  girar(0.5);
  for (const m of pecas()) {
    expect(m.geometry.getAttribute('position').array.every(Number.isFinite), m.name).toBe(true);
    if (m instanceof THREE.InstancedMesh) expect(m.instanceMatrix.array.every(Number.isFinite)).toBe(true);
  }
  andar.jogador = { ...andar.jogador, pos, altura: 0 };
});

test('o número de luzes nunca muda: nem nos Fundos, nem com ele perto', () => {
  girar(1);
  const antes = luzes();
  const { pos } = andar.jogador;
  andar.jogador = { ...andar.jogador, pos: v(200, 0) };
  andar.zona = 'fundos';
  girar(1);
  expect(luzes()).toBe(antes);
  andar.zona = 'fora';
  andar.jogador = { ...andar.jogador, pos };
  andar.entidade = { ...andar.entidade, modo: 'perseguindo', pos: v(-9, 5) };
  girar(1);
  expect(luzes()).toBe(antes);
  andar.entidade = { ...andar.entidade, modo: 'ausente' };
});

test('todo recado está colado numa parede e virado para o lado aberto', () => {
  for (const { pos, yaw, texto } of RECADOS_5) {
    const [nx, nz] = [Math.sin(yaw), Math.cos(yaw)];
    for (const lado of [-0.9, 0, 0.9]) {
      const [x, z] = [pos.x + nz * lado, pos.z - nx * lado];
      expect(parede(x - nx * 0.2, z - nz * 0.2), `sem parede: ${texto}`).toBe(true);
      expect(parede(x + nx * 0.2, z + nz * 0.2), `virado para dentro: ${texto}`).toBe(false);
    }
  }
});

test('nenhum lugar importante fica preto, nem com ele perto', () => {
  const arquitetura = concluir(criarArquitetura());
  const claros = [PONTOS.nascimento, v(5, 11), v(-27, -3), v(27, 4), v(13.5, -26), v(0, 5), v(-20, -16)];
  for (const modo of ['ausente', 'perseguindo'] as const) {
    for (const pos of [...claros, ...LUGARES.map((l) => l.pos)]) {
      andar.jogador = { ...andar.jogador, pos };
      andar.entidade = { ...andar.entidade, modo, pos };
      for (let i = 0; i < 60; i++) arquitetura.atualizar(1 / 30, i / 30, andar);
      const minimo = letraDoPonto(pos) === 'b' ? 0.008 : modo === 'ausente' ? 0.12 : 0.05;
      expect(arquitetura.luzNoJogador(), `${modo} ${JSON.stringify(pos)}`).toBeGreaterThan(minimo);
    }
  }
  andar.entidade = { ...andar.entidade, modo: 'ausente' };
});

test('onde a luz queimou, o jogo avisa que falta a lanterna', () => {
  andar.jogador = { ...andar.jogador, pos: v(21, -20) };
  expect(andar.noBreu).toBe(true);
  andar.jogador = { ...andar.jogador, pos: v(0, 5) };
  expect(andar.noBreu).toBe(false);
});

test('o Olho só existe na camada da câmera fotográfica', () => {
  expect(pecas().find((m) => m.name === 'olho')!.layers.mask).toBe(1 << 1);
});
