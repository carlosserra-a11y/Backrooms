import { expect, test } from 'vitest';
import { acharCaminho, criarGrade } from '../src/core/nav';
import { CAIXAS_FIXAS, centroDe, LAMPADAS, LIMITES, MAPA, PONTOS } from '../src/floors/backroom/layout';

test('a planta é quadrada e fechada', () => {
  for (const linha of MAPA) {
    expect(linha).toHaveLength(MAPA.length);
    expect(linha.startsWith('#') && linha.endsWith('#')).toBe(true);
  }
});

test('dá para chegar a tudo a partir da entrada', () => {
  const grade = criarGrade(LIMITES, CAIXAS_FIXAS);
  const { nascimento, saida, portaAmarela, lembranca, disjuntores, surgimentos } = PONTOS;
  const monitor = centroDe(12, 9);
  const telefone = centroDe(1, 20);
  for (const p of [saida, portaAmarela, lembranca, monitor, telefone, ...disjuntores, ...surgimentos]) {
    expect(acharCaminho(grade, nascimento, p), JSON.stringify(p)).not.toBeNull();
  }
});

test('os três setores têm luz, e cada um tem lâmpada ruim', () => {
  for (const s of [0, 1, 2]) {
    const doSetor = LAMPADAS.filter((l) => l.setor === s);
    expect(doSetor.length).toBeGreaterThan(8);
    expect(doSetor.some((l) => l.ruim)).toBe(true);
  }
});
