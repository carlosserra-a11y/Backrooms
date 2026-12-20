import { describe, expect, test } from 'vitest';
import { pose, QUADRIL, COXA, CANELA, type EntradaDaPose } from '../src/render/pose';

const parado: EntradaDaPose = { fase: 0, movendo: false, correndo: false, agachado: false, tempo: 0, pitch: 0 };
const ciclo = (base: Partial<EntradaDaPose>) => Array.from({ length: 64 }, (_, i) => pose({ ...parado, ...base, fase: (i / 64) * Math.PI * 2 }));
const alturaDoPe = (p: ReturnType<typeof pose>) => QUADRIL + p.altura - COXA * Math.cos(p.quadrilE) - CANELA * Math.cos(p.quadrilE + p.joelhoE);
const maior = (n: number[]) => Math.max(...n);

describe('articulações do personagem', () => {
  test('parado, fica de pé com as pernas quase retas', () => {
    const p = pose(parado);
    expect(Math.abs(p.quadrilE)).toBeLessThan(0.05);
    expect(Math.abs(p.joelhoE)).toBeLessThan(0.12);
  });

  test('andando, pernas alternadas e braço contrário à perna do mesmo lado', () => {
    for (const p of ciclo({ movendo: true })) {
      expect(p.quadrilE).toBeCloseTo(-p.quadrilD, 5);
      expect(p.quadrilE * p.ombroE).toBeLessThanOrEqual(1e-9);
    }
  });

  test('joelho e cotovelo nunca dobram para o lado errado', () => {
    for (const base of [{ movendo: true }, { movendo: true, correndo: true }, { agachado: true }]) {
      for (const p of ciclo(base)) {
        expect(Math.max(p.joelhoE, p.joelhoD)).toBeLessThanOrEqual(0);
        expect(Math.min(p.cotoveloE, p.cotoveloD)).toBeGreaterThanOrEqual(0);
      }
    }
  });

  test('correr abre mais a passada, dobra os cotovelos e inclina o corpo', () => {
    const andando = ciclo({ movendo: true });
    const correndo = ciclo({ movendo: true, correndo: true });
    expect(maior(correndo.map((p) => p.quadrilE))).toBeGreaterThan(maior(andando.map((p) => p.quadrilE)));
    expect(correndo[0]!.cotoveloE).toBeGreaterThan(andando[0]!.cotoveloE);
    expect(correndo[0]!.tronco).toBeLessThan(andando[0]!.tronco);
  });

  test('agachado, o quadril desce e os pés continuam no chão', () => {
    const p = pose({ ...parado, agachado: true });
    expect(p.altura).toBeLessThan(-0.2);
    expect(Math.abs(alturaDoPe(p) - alturaDoPe(pose(parado)))).toBeLessThan(0.07);
  });
});
