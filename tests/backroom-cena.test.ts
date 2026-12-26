import * as THREE from 'three';
import { expect, test, vi } from 'vitest';
import { concluir } from '../src/core/fatias';
import { criarRng } from '../src/core/rng';
import { criarArquitetura } from '../src/floors/backroom/cena-arquitetura';
import { criarMobilia } from '../src/floors/backroom/cena-mobilia';
import { Andar2 } from '../src/floors/backroom/regras';
import { CAIXAS_FIXAS, letraEm, LIMITES, PONTOS, QUADRADO } from '../src/floors/backroom/layout';
import { CAIXAS_DOS_MOVEIS } from '../src/floors/backroom/mobilia';
import type { Caixa } from '../src/core/colisao';
import type { Vec2 } from '../src/core/math';

const distancia = (c: Caixa, p: Vec2): number =>
  Math.hypot(Math.max(c.minX - p.x, 0, p.x - c.maxX), Math.max(c.minZ - p.z, 0, p.z - c.maxZ));
const pontos: Vec2[] = Object.values(PONTOS).flat().filter((p) => p.x < 100);

test('nenhum móvel entra na parede nem em outro móvel', () => {
  const cruza = (a: Caixa, b: Caixa): boolean =>
    Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX) > 0.03 && Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ) > 0.03;
  for (const c of CAIXAS_DOS_MOVEIS) {
    const batidas = CAIXAS_FIXAS.filter((f) => f !== c && cruza(c, f));
    expect(batidas, JSON.stringify(c)).toEqual([]);
  }
});

test('todo ponto importante tem 1,2 m livre de móveis', () => {
  for (const p of pontos) {
    for (const c of CAIXAS_DOS_MOVEIS) expect(distancia(c, p), `${JSON.stringify(c)} perto de ${JSON.stringify(p)}`).toBeGreaterThanOrEqual(1.2);
  }
});

test('nenhum móvel tampa um vão: sobra 1 m para passar em toda porta da planta', () => {
  const [colunas, metade] = [Math.round((LIMITES.maxX - LIMITES.minX) / QUADRADO), QUADRADO / 2];
  for (let l = 1; l < colunas - 1; l++) {
    for (let c = 1; c < colunas - 1; c++) {
      if (letraEm(c, l) === '#') continue;
      const deLado = letraEm(c - 1, l) === '#' && letraEm(c + 1, l) === '#';
      const deFrente = letraEm(c, l - 1) === '#' && letraEm(c, l + 1) === '#';
      if (!deLado && !deFrente) continue;
      const [x, z] = [LIMITES.minX + (c + 0.5) * QUADRADO, LIMITES.minZ + (l + 0.5) * QUADRADO];
      const vao = { minX: x - metade, maxX: x + metade, minZ: z - metade, maxZ: z + metade };
      for (const m of CAIXAS_DOS_MOVEIS) {
        const largura = deLado ? Math.min(m.maxX, vao.maxX) - Math.max(m.minX, vao.minX) : Math.min(m.maxZ, vao.maxZ) - Math.max(m.minZ, vao.minZ);
        const fundo = deLado ? Math.min(m.maxZ, vao.maxZ) - Math.max(m.minZ, vao.minZ) : Math.min(m.maxX, vao.maxX) - Math.max(m.minX, vao.minX);
        if (largura > 0 && fundo > 0) expect(QUADRADO - largura, JSON.stringify(m)).toBeGreaterThanOrEqual(1);
      }
    }
  }
});

/** Canvas de mentira: as texturas de tinta não importam aqui, só malhas e contas de luz. */
const pincel: unknown = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pincel), set: () => true, apply: () => pincel });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pincel }) });

const andar = new Andar2(criarRng(5));
const arquitetura = concluir(criarArquitetura());
const mobilia = concluir(criarMobilia(arquitetura.luz));
const cena = new THREE.Group().add(arquitetura.grupo, mobilia.grupo);
const girar = (segundos: number): void => {
  for (let i = 0; i < segundos * 30; i++) arquitetura.atualizar(1 / 30, i / 30, andar);
};
const pecas = (): THREE.Mesh[] => {
  const lista: THREE.Mesh[] = [];
  cena.traverse((o) => o instanceof THREE.Mesh && lista.push(o));
  return lista;
};

test('tudo cabe no orçamento, mesmo sem descartar o que está fora da tela', () => {
  const triangulos = pecas().reduce((soma, m) => {
    const g = m.geometry;
    return soma + ((g.index?.count ?? g.getAttribute('position').count) / 3) * (m instanceof THREE.InstancedMesh ? m.count : 1);
  }, 0);
  expect(pecas().length).toBeLessThan(150);
  expect(triangulos).toBeLessThan(200_000);
  let luzes = 0;
  cena.traverse((o) => o instanceof THREE.PointLight && luzes++);
  expect(luzes).toBeLessThanOrEqual(3);
});

test('nenhuma medida saiu quebrada', () => {
  for (const m of pecas()) expect(m.geometry.getAttribute('position').array.every(Number.isFinite), m.name).toBe(true);
});

test('as paredes só têm faces viradas para um lugar aberto', () => {
  const aberto = (x: number, z: number): boolean => letraEm(Math.floor((x - LIMITES.minX) / QUADRADO), Math.floor((z - LIMITES.minZ) / QUADRADO)) !== '#';
  let faces = 0;
  for (const m of pecas().filter((p) => p.name === 'papel')) {
    const [p, n] = [m.geometry.getAttribute('position'), m.geometry.getAttribute('normal')];
    for (let i = 0; i < p.count; i += 3) {
      const [x, y, z] = [0, 1, 2].map((k) => (p.getComponent(i, k) + p.getComponent(i + 1, k) + p.getComponent(i + 2, k)) / 3) as [number, number, number];
      // Fora do mapa ficam só o fim dos corredores e a sala da janela.
      if (Math.abs(x) > LIMITES.maxX - QUADRADO - 0.01 || Math.abs(z) > LIMITES.maxZ - QUADRADO - 0.01 || y < 0) continue;
      faces++;
      expect(aberto(x + n.getX(i) * 0.05, z + n.getZ(i) * 0.05), `${x} ${y} ${z}`).toBe(true);
    }
  }
  expect(faces).toBeGreaterThan(200);
});

test('aceso é claro; apagar um setor escurece só ele', () => {
  andar.jogador = { ...andar.jogador, pos: PONTOS.surgimentos[0] };
  girar(4);
  const claro = arquitetura.luzNoJogador();
  expect(claro).toBeGreaterThan(0.15);
  andar.estado = { ...andar.estado, ordem: [0, 1, 2], desligados: 1 };
  girar(4);
  expect(arquitetura.luzNoJogador()).toBeLessThan(claro * 0.4);
  andar.jogador = { ...andar.jogador, pos: PONTOS.surgimentos[1] };
  girar(4);
  expect(arquitetura.luzNoJogador()).toBeGreaterThan(0.15);
  andar.estado = { ...andar.estado, desligados: 3 };
  girar(4);
  expect(arquitetura.luzNoJogador()).toBeLessThan(0.01);
  andar.estado = { ...andar.estado, desligados: 0 };
});

test('o Olho só existe na camada da câmera fotográfica', () => {
  const olho = pecas().find((m) => m.name === 'olho')!;
  expect(olho.layers.mask).toBe(1 << 1);
});
