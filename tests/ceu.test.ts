import { describe, expect, test } from 'vitest';
import { aberturaDoOlho, aproximarOlho, olhinhosAbertos } from '../src/floors/dreamcore/olho-regras';
import { PONTOS, terrenoLivre } from '../src/floors/dreamcore/layout';
import { CASAS } from '../src/floors/dreamcore/casas';

describe('o Olho', () => {
  test('quase sempre aberto, mas pisca', () => {
    const amostras = Array.from({ length: 2000 }, (_, i) => aberturaDoOlho(i * 0.02, 0));
    expect(amostras.filter((a) => a > 0.95).length).toBeGreaterThan(1800);
    expect(Math.min(...amostras)).toBeLessThan(0.15);
    expect(amostras.every((a) => a >= 0 && a <= 1)).toBe(true);
  });

  test('chega mais perto enquanto você olha e recua quando desvia', () => {
    let perto = 0;
    for (let i = 0; i < 600; i++) perto = aproximarOlho(perto, true, 1 / 30);
    expect(perto).toBe(1);
    for (let i = 0; i < 600; i++) perto = aproximarOlho(perto, false, 1 / 30);
    expect(perto).toBe(0);
  });

  test('mais olhos abrem a cada luz acesa', () => {
    expect(olhinhosAbertos([false, false, false])).toBe(0);
    expect(olhinhosAbertos([true, false, false])).toBe(2);
    expect(olhinhosAbertos([true, true, true])).toBe(6);
  });
});

describe('grama e flores', () => {
  test('não nascem dentro de casa nem no meio do caminho', () => {
    for (const casa of CASAS) expect(terrenoLivre(casa.centro)).toBe(false);
    expect(terrenoLivre(PONTOS.centroCasa)).toBe(false);
    expect(terrenoLivre(PONTOS.nascimento)).toBe(false);
    expect(terrenoLivre({ x: -34, z: -10 })).toBe(true);
  });
});
