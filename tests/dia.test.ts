import { describe, expect, test } from 'vitest';
import { avisosEntre, ceuDaHora, faro, LIMITE_DO_ANDAR, periodoDe, pressa, quantoFalta } from '../src/core/dia';
import { ENTIDADE, JOGADOR } from '../src/core/config';
import { savePadrao, criarDeposito } from '../src/core/save';

describe('o dia de 15 minutos', () => {
  test('manhã, tarde e noite dividem o tempo por igual', () => {
    expect([0, 299, 300, 599, 600, 900].map(periodoDe)).toEqual(['manha', 'manha', 'tarde', 'tarde', 'noite', 'noite']);
    expect([quantoFalta(0), quantoFalta(895.2), quantoFalta(999)]).toEqual(['15:00', '0:05', '0:00']);
  });

  test('o céu anda sempre para a frente, do amanhecer à noite', () => {
    const horas = Array.from({ length: 91 }, (_, i) => ceuDaHora(i * 10));
    expect(horas[0]).toBe(0);
    expect(horas.at(-1)).toBeCloseTo(2);
    expect(horas.every((h, i) => i === 0 || h >= horas[i - 1]!)).toBe(true);
  });

  test('o chefe só muda nos últimos 3 minutos, e correndo ainda dá para fugir', () => {
    expect([pressa(719), faro(719)]).toEqual([1, 1]);
    expect(pressa(720)).toBeGreaterThan(1);
    expect(pressa(900)).toBeGreaterThan(pressa(760));
    expect(ENTIDADE.perseguir * pressa(900)).toBeLessThan(JOGADOR.correr);
  });

  test('cada aviso sai uma vez', () => {
    let ditos = 0;
    for (let t = 0; t < LIMITE_DO_ANDAR; t += 1 / 60) ditos += avisosEntre(t, t + 1 / 60).length;
    expect(ditos).toBe(4);
  });

  test('a hora do andar fica no save; lixo volta para a manhã', () => {
    const guardado = new Map<string, string>();
    const deposito = criarDeposito({ getItem: (k) => guardado.get(k) ?? null, setItem: (k, t) => void guardado.set(k, t), removeItem: (k) => void guardado.delete(k) });
    deposito.gravar({ ...savePadrao(), andar: { id: 'dreamcore', estado: {}, hora: 431.7 } });
    expect(deposito.carregar().andar?.hora).toBe(431);
    deposito.gravar({ ...savePadrao(), andar: { id: 'dreamcore', estado: {}, hora: -8 } });
    expect(deposito.carregar().andar?.hora).toBeUndefined();
  });
});
