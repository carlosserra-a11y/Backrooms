import * as THREE from 'three';
import { expect, test, vi } from 'vitest';
import { concluir } from '../src/core/fatias';
import { criarRng } from '../src/core/rng';
import { TRAJE_PADRAO } from '../src/core/traje';
import type { Caixa } from '../src/core/colisao';
import type { Vec2 } from '../src/core/math';
import { criarArquitetura } from '../src/floors/poolroom/cena-arquitetura';
import { chaoEm, FUNDO, letraEm, LIMITES, PONTOS, QUADRADO, RASO } from '../src/floors/poolroom/layout';
import { RECADOS_3 } from '../src/floors/poolroom/recados';
import { Andar3 } from '../src/floors/poolroom/regras';

/** Existe, a menos de 1,2 m do ponto, um lugar onde o jogador cabe? */
const circuloLivre = (p: Vec2, caixas: readonly Caixa[]): boolean =>
  Array.from({ length: 16 }, (_, i) => ({ x: p.x + Math.cos(i * 0.393) * 1.1, z: p.z + Math.sin(i * 0.393) * 1.1 })).some((q) =>
    !parede(q.x, q.z) && caixas.every((c) => Math.hypot(Math.max(c.minX - q.x, 0, q.x - c.maxX), Math.max(c.minZ - q.z, 0, q.z - c.maxZ)) >= 0.35));

/** Canvas de mentira: as texturas de tinta não importam aqui, só malhas e contas de luz. */
const pincel: unknown = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pincel), set: () => true, apply: () => pincel });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pincel }) });

const { criarCenaPoolroom } = await import('../src/floors/poolroom/cena');
const andar = new Andar3(criarRng(5));
const cena = criarCenaPoolroom(andar, TRAJE_PADRAO);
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
const parede = (x: number, z: number): boolean => letraEm(Math.floor((x - LIMITES.minX) / QUADRADO), Math.floor((z - LIMITES.minZ) / QUADRADO)) === '#';

test('tudo cabe no orçamento, mesmo sem descartar o que está fora da tela', () => {
  const triangulos = pecas().reduce((soma, m) => {
    const g = m.geometry;
    return soma + ((g.index?.count ?? g.getAttribute('position').count) / 3) * (m instanceof THREE.InstancedMesh ? m.count : 1);
  }, 0);
  expect(pecas().length).toBeLessThan(200);
  expect(triangulos).toBeLessThan(300_000);
});

test('nenhuma medida saiu quebrada', () => {
  for (const m of pecas()) expect(m.geometry.getAttribute('position').array.every(Number.isFinite), m.name).toBe(true);
});

test('o número de luzes nunca muda, nem na Sala dos Fundos nem na caçada', () => {
  girar(1);
  const antes = luzes();
  const { pos } = andar.jogador;
  andar.jogador = { ...andar.jogador, pos: { x: 200, z: 0 } };
  girar(1);
  expect(luzes()).toBe(antes);
  andar.jogador = { ...andar.jogador, pos };
  andar.entidade = { ...andar.entidade, modo: 'perseguindo', pos: { x: -4, z: 1 } };
  girar(1);
  expect(luzes()).toBe(antes);
  andar.entidade = { ...andar.entidade, modo: 'ausente' };
});

test('todo recado está colado numa parede e virado para o lado aberto', () => {
  for (const { pos, yaw, texto } of RECADOS_3) {
    const [nx, nz] = [Math.sin(yaw), Math.cos(yaw)];
    for (const lado of [-0.9, 0, 0.9]) {
      const [x, z] = [pos.x + nz * lado, pos.z - nx * lado];
      expect(parede(x - nx * 0.2, z - nz * 0.2), `sem parede: ${texto}`).toBe(true);
      expect(parede(x + nx * 0.2, z + nz * 0.2), `virado para dentro: ${texto}`).toBe(false);
    }
  }
});

test('o chão desce na água e no tanque, e sobe de volta até a saída', () => {
  expect(chaoEm(PONTOS.nascimento)).toBe(0);
  expect(chaoEm({ x: 5, z: -1 })).toBe(RASO);
  expect(chaoEm({ x: 0, z: -12.6 })).toBe(FUNDO);
  expect(chaoEm(PONTOS.saida)).toBe(0);
  // De um passo ao outro, no caminho até a saída, nunca há mais que um degrau.
  for (let z = 4; z > PONTOS.saida.z; z -= 0.1) expect(Math.abs(chaoEm({ x: 0, z }) - chaoEm({ x: 0, z: z - 0.1 }))).toBeLessThanOrEqual(0.41);
});

test('todo lugar iluminado o bastante para enxergar, mesmo na caçada', () => {
  const arquitetura = concluir(criarArquitetura());
  const pontos = [PONTOS.nascimento, ...PONTOS.valvulas, PONTOS.saida, PONTOS.telefone, PONTOS.portaAmarela, { x: 15, z: -4 }, { x: -15, z: -4 }, { x: 0, z: 0 }];
  for (const modo of ['ausente', 'perseguindo'] as const) {
    for (const pos of pontos) {
      andar.jogador = { ...andar.jogador, pos };
      andar.entidade = { ...andar.entidade, modo, pos };
      for (let i = 0; i < 90; i++) arquitetura.atualizar(1 / 30, i / 30, andar, []);
      expect(arquitetura.luzNoJogador(), `${modo} ${JSON.stringify(pos)}`).toBeGreaterThan(modo === 'ausente' ? 0.15 : 0.03);
    }
  }
  andar.entidade = { ...andar.entidade, modo: 'ausente' };
});

test('dá para ficar de pé perto de cada ponto importante', () => {
  const pontos = [PONTOS.nascimento, ...PONTOS.valvulas, PONTOS.saida, PONTOS.telefone, PONTOS.portaAmarela, ...PONTOS.boias, PONTOS.lembranca];
  for (const p of pontos) expect(circuloLivre(p, andar.caixas()), JSON.stringify(p)).toBe(true);
});

test('o Olho só existe na camada da câmera fotográfica', () => {
  expect(pecas().find((m) => m.name === 'olho')!.layers.mask).toBe(1 << 1);
});
