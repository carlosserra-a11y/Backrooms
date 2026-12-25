import { expect, test } from 'vitest';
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
