import * as THREE from 'three';
import { expect, test, vi } from 'vitest';
import { concluir } from '../src/core/fatias';
import { criarRng } from '../src/core/rng';
import { TRAJE_PADRAO } from '../src/core/traje';
import { v } from '../src/core/math';
import { criarArquitetura } from '../src/floors/liminal/cena-arquitetura';
import { CAIXAS_FIXAS, letraDoPonto, PONTOS } from '../src/floors/liminal/layout';
import { RECADOS_4 } from '../src/floors/liminal/recados';
import { Andar4 } from '../src/floors/liminal/regras';

/** Canvas de mentira: as texturas de tinta não importam aqui, só malhas e contas de luz. */
const pincel: unknown = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pincel), set: () => true, apply: () => pincel });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pincel }) });

const { criarCenaLiminal } = await import('../src/floors/liminal/cena');
const andar = new Andar4(criarRng(5));
const cena = criarCenaLiminal(andar, TRAJE_PADRAO);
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

test('nenhuma medida saiu quebrada', () => {
  for (const m of pecas()) expect(m.geometry.getAttribute('position').array.every(Number.isFinite), m.name).toBe(true);
});

test('o número de luzes nunca muda: nem nos Fundos, nem com ele perto, nem na queda de luz', () => {
  girar(1);
  const antes = luzes();
  const { pos } = andar.jogador;
  andar.jogador = { ...andar.jogador, pos: v(200, 0) };
  girar(1);
  expect(luzes()).toBe(antes);
  andar.jogador = { ...andar.jogador, pos };
  andar.entidade = { ...andar.entidade, modo: 'perseguindo', pos: v(-4, 1) };
  andar.apagado = 1;
  girar(1);
  expect(luzes()).toBe(antes);
  andar.apagado = 0;
  andar.entidade = { ...andar.entidade, modo: 'ausente' };
});

test('todo recado está colado numa parede e virado para o lado aberto', () => {
  for (const { pos, yaw, texto } of RECADOS_4) {
    const [nx, nz] = [Math.sin(yaw), Math.cos(yaw)];
    for (const lado of [-0.9, 0, 0.9]) {
      const [x, z] = [pos.x + nz * lado, pos.z - nx * lado];
      expect(parede(x - nx * 0.2, z - nz * 0.2), `sem parede: ${texto}`).toBe(true);
      expect(parede(x + nx * 0.2, z + nz * 0.2), `virado para dentro: ${texto}`).toBe(false);
    }
  }
});

test('nenhum lugar fica preto, nem com ele perto nem com a luz caída', () => {
  const arquitetura = concluir(criarArquitetura());
  const pontos = [PONTOS.nascimento, PONTOS.saida, PONTOS.telefone, PONTOS.peDaEscada, PONTOS.lembranca, v(-26, 1), v(20, 10), v(-25, -12), v(-6, 5)];
  for (const [modo, apagado] of [['ausente', 0], ['perseguindo', 0], ['perseguindo', 1]] as const) {
    for (const pos of pontos) {
      andar.jogador = { ...andar.jogador, pos };
      andar.entidade = { ...andar.entidade, modo, pos };
      andar.apagado = apagado;
      for (let i = 0; i < 90; i++) arquitetura.atualizar(1 / 30, i / 30, andar);
      expect(arquitetura.luzNoJogador(), `${modo} ${apagado} ${JSON.stringify(pos)}`).toBeGreaterThan(modo === 'ausente' ? 0.12 : apagado ? 0.004 : 0.04);
    }
  }
  andar.apagado = 0;
  andar.entidade = { ...andar.entidade, modo: 'ausente' };
});

test('visto, ele congela na tela também: a pose só muda sem ninguém olhando', () => {
  andar.jogador = { ...andar.jogador, pos: v(-6, 8) };
  andar.entidade = { ...andar.entidade, modo: 'perseguindo', pos: v(-6, 2) };
  andar.visto = false;
  girar(0.2);
  const foto = (): string => {
    const m: number[] = [];
    cena.scene.traverse((o) => o.type === 'Mesh' && (o as THREE.Mesh).morphTargetInfluences && m.push(...(o as THREE.Mesh).morphTargetInfluences!, ...o.parent!.parent!.matrix.elements));
    return JSON.stringify(m);
  };
  cena.scene.updateMatrixWorld();
  const antes = foto();
  andar.visto = true;
  andar.jogador = { ...andar.jogador, pos: v(-6, 3.4) };
  girar(1);
  cena.scene.updateMatrixWorld();
  expect(foto()).toBe(antes);
  andar.visto = false;
});

test('dá para ficar de pé perto de cada ponto importante', () => {
  const livre = (x: number, z: number): boolean => !'#vjn'.includes(letraDoPonto(v(x, z))) && CAIXAS_FIXAS.every((c) => Math.hypot(Math.max(c.minX - x, 0, x - c.maxX), Math.max(c.minZ - z, 0, z - c.maxZ)) >= 0.35);
  for (const p of [PONTOS.nascimento, PONTOS.saida, PONTOS.telefone, PONTOS.lembranca, PONTOS.cama, PONTOS.peDaEscada, ...PONTOS.mapas]) {
    expect(Array.from({ length: 24 }, (_, i) => i * 0.2618).some((a) => livre(p.x + Math.cos(a) * 1.4, p.z + Math.sin(a) * 1.4)), JSON.stringify(p)).toBe(true);
  }
});

test('o Olho só existe na camada da câmera fotográfica', () => {
  expect(pecas().find((m) => m.name === 'olho')!.layers.mask).toBe(1 << 1);
});
