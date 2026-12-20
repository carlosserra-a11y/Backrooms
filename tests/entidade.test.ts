import { describe, expect, test } from 'vitest';
import { caixa, type Caixa } from '../src/core/colisao';
import { dist, v, type Vec2 } from '../src/core/math';
import { criarGrade } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { capturou, criarEntidade, passoEntidade, type ContextoEntidade, type Entidade } from '../src/entity/entidade';
import { CASAS, pontosDaCasa } from '../src/floors/dreamcore/casas';
import { Andar1 } from '../src/floors/dreamcore/regras';

const limites = { minX: -20, maxX: 20, minZ: -20, maxZ: 20 };

function contexto(pos: Vec2, caixas: Caixa[] = [], extra: Partial<ContextoEntidade> = {}): ContextoEntidade {
  return {
    jogador: { pos, agachado: false, correndo: false, movendo: false },
    caixas,
    grade: criarGrade(limites, caixas),
    rng: criarRng(7),
    protegido: false,
    isca: null,
    fatorVelocidade: 1,
    ...extra,
  };
}

/** Entidade em (0,0) olhando para -z. */
const rondando = (): Entidade => ({ ...criarEntidade(v(0, 0)), modo: 'rondando', yaw: 0 });

function avancar(e: Entidade, ctx: ContextoEntidade, segundos: number): Entidade {
  for (let i = 0; i < segundos * 30; i++) e = passoEntidade(e, ctx, 1 / 30);
  return e;
}

describe('entidade', () => {
  test('ausente não se mexe', () => {
    const e = avancar(criarEntidade(v(0, 0)), contexto(v(0, -5)), 3);
    expect(e.modo).toBe('ausente');
    expect(e.pos).toEqual(v(0, 0));
  });

  test('rondando ela anda sozinha', () => {
    const e = avancar(rondando(), contexto(v(19, 19), [], { protegido: true }), 4);
    expect(dist(e.pos, v(0, 0))).toBeGreaterThan(1);
  });

  test('persegue quem ela vê', () => {
    const e = passoEntidade(rondando(), contexto(v(0, -8)), 1 / 30);
    expect(e.modo).toBe('perseguindo');
  });

  test('não vê através de parede', () => {
    const e = passoEntidade(rondando(), contexto(v(0, -8), [caixa(-10, -4.2, 10, -3.8)]), 1 / 30);
    expect(e.modo).not.toBe('perseguindo');
  });

  test('ouve quem corre pelas costas e vai investigar', () => {
    const ctx = contexto(v(0, 10));
    const e = passoEntidade(rondando(), { ...ctx, jogador: { ...ctx.jogador, correndo: true, movendo: true } }, 1 / 30);
    expect(e.modo).toBe('desconfiada');
  });

  test('desiste depois de 5 s sem ver nem ouvir', () => {
    const chegando = passoEntidade(rondando(), contexto(v(0, -8)), 1 / 30);
    const e = avancar(chegando, contexto(v(0, -18), [caixa(-20, -12.2, 20, -11.8)]), 5.5);
    expect(e.modo).toBe('rondando');
  });

  test('sala segura faz desistir na hora', () => {
    const chegando = passoEntidade(rondando(), contexto(v(0, -8)), 1 / 30);
    const e = passoEntidade(chegando, contexto(v(0, -8), [], { protegido: true }), 1 / 30);
    expect(e.modo).toBe('rondando');
  });

  test('a isca leva até a casa e ela fica parada lá dentro', () => {
    const isca = { ponto: v(0, -10), area: caixa(-4, -14, 4, -6) };
    const e = avancar(rondando(), contexto(v(15, 15), [], { isca }), 9);
    expect(e.modo).toBe('na_casa');
  });

  test('captura só de perto e sem parede no meio', () => {
    expect(capturou(rondando(), v(0, -1), [])).toBe(true);
    expect(capturou(rondando(), v(0, -3), [])).toBe(false);
    expect(capturou(rondando(), v(0, -1), [caixa(-2, -0.6, 2, -0.4)])).toBe(false);
    expect(capturou(criarEntidade(v(0, 0)), v(0, -1), [])).toBe(false);
  });
});

describe('casas e cantos apertados', () => {
  test('não ouve quem está dentro de casa fechada', () => {
    const ctx = contexto(v(0, -8), [caixa(-10, -4.2, 10, -3.8)], { proibido: (p) => p.z < -4 });
    const e = passoEntidade(rondando(), { ...ctx, jogador: { ...ctx.jogador, correndo: true, movendo: true } }, 1 / 30);
    expect(e.modo).toBe('rondando');
  });

  test('alcança quem está num vão estreito demais para a grade', () => {
    const paredes = [caixa(-3, -3.4, -0.38, -2), caixa(0.38, -3.4, 3, -2), caixa(-3, -3.8, 3, -3.4)];
    const ctx = contexto(v(0, -2.9), paredes);
    let e: Entidade = { ...rondando(), pos: v(0, -1.4) };
    for (let i = 0; i < 150 && !capturou(e, ctx.jogador.pos, paredes); i++) e = passoEntidade(e, ctx, 1 / 30);
    expect(capturou(e, ctx.jogador.pos, paredes)).toBe(true);
  });

  test.each([
    ['atrás da barraca', 3, v(-9.45, -19.1)],
    ['atrás do globo', 5, v(24.6, 6.75)],
  ] as const)('pega quem se encosta %s', (_nome, indice, onde) => {
    const sim = new Andar1(criarRng(1));
    sim.portas = sim.portas.map(() => true);
    const caixas = sim.caixas();
    const entrada = pontosDaCasa(CASAS[indice]!).dentroDaPorta;
    const ctx = contexto(onde, [...caixas], { grade: sim.grade });
    const jogador = { ...ctx.jogador, agachado: true };
    let e: Entidade = { ...criarEntidade(entrada), modo: 'rondando', yaw: Math.atan2(entrada.x - onde.x, entrada.z - onde.z) };
    for (let i = 0; i < 300 && !capturou(e, onde, caixas); i++) e = passoEntidade(e, { ...ctx, jogador }, 1 / 30);
    expect(capturou(e, onde, caixas)).toBe(true);
  });
});
