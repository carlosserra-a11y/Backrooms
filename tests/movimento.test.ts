import { describe, expect, test } from 'vitest';
import { caixa, moverComColisao, type Caixa } from '../src/core/colisao';
import { ENTIDADE, JOGADOR } from '../src/core/config';
import { definirDificuldade, faro, pressa } from '../src/core/dia';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../src/core/math';
import { criarGrade } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade, passoEntidade, type ContextoEntidade, type Entidade } from '../src/entity/entidade';
import { CASAS, janelaAbertaDe } from '../src/floors/dreamcore/casas';
import { PULAVEIS as PULA1 } from '../src/floors/dreamcore/layout';
import { Andar1 } from '../src/floors/dreamcore/regras';
import { PLANTA as PLANTA6, JANELAS_ABERTAS as JANELAS6 } from '../src/floors/nostalgia/layout';
import { PLANTA as PLANTA7, JANELAS_ABERTAS as JANELAS7 } from '../src/floors/surreal/layout';
import { criarJogador, passoJogador, travessiaDaqui, type Jogador } from '../src/player/jogador';

const parado = { frente: 0, lado: 0, correr: false, agachar: false };
const PASSO = 1 / 60;

/** Aperta o pulo e solta; devolve onde o corpo parou. */
function pular(j: Jogador, caixas: readonly Caixa[], pulaveis: readonly Caixa[]): Jogador {
  j = passoJogador(j, { ...parado, pular: true }, PASSO, caixas, 0, { pulaveis });
  for (let i = 0; i < 120; i++) j = passoJogador(j, parado, PASSO, caixas, 0, { pulaveis });
  return j;
}

/** Diante do meio da janela, dos dois lados. */
function lados(c: Caixa): { de: Vec2; para: Vec2 }[] {
  const meio = v((c.minX + c.maxX) / 2, (c.minZ + c.maxZ) / 2);
  const emX = c.maxX - c.minX < c.maxZ - c.minZ;
  const d = 0.75;
  const [a, b] = emX ? [v(c.minX - d, meio.z), v(c.maxX + d, meio.z)] : [v(meio.x, c.minZ - d), v(meio.x, c.maxZ + d)];
  return [{ de: a, para: b }, { de: b, para: a }];
}

describe('pular janelas e muretas', () => {
  const mureta = caixa(-3, -1.2, 3, -0.9, 0.9);

  test('com o pulo passa por cima e cai em pé do outro lado', () => {
    const j = pular(criarJogador(v(0, -0.4)), [mureta], [mureta]);
    expect(j.pos.z).toBeLessThan(-1.2 - JOGADOR.raio);
    expect([j.travessia, j.noAr, j.altura]).toEqual([null, false, 0]);
  });

  test('de costas, longe ou com parede do outro lado, é só um pulo', () => {
    expect(travessiaDaqui({ ...criarJogador(v(0, -0.4)), yaw: Math.PI }, [mureta], { pulaveis: [mureta] })).toBeNull();
    expect(travessiaDaqui(criarJogador(v(0, 2)), [mureta], { pulaveis: [mureta] })).toBeNull();
    const parede = caixa(-3, -2, 3, -1.4);
    expect(travessiaDaqui(criarJogador(v(0, -0.4)), [mureta, parede], { pulaveis: [mureta] })).toBeNull();
  });

  test('sem estar na lista, nada se transpõe: portões continuam fechados', () => {
    expect(pular(criarJogador(v(0, -0.4)), [mureta], []).pos.z).toBeCloseTo(-0.4, 1);
  });

  test('a janela aberta de cada casa da vila leva para dentro e para fora', () => {
    const sim = new Andar1(criarRng(1));
    for (const casa of CASAS) {
      for (const { de, para } of lados(janelaAbertaDe(casa))) {
        const livre = moverComColisao(de, v(0, 0), JOGADOR.raio, sim.caixas());
        expect(dist(livre, de), `${casa.tema}: lugar para ficar diante da janela`).toBeLessThan(0.4);
        const j = pular({ ...criarJogador(livre), yaw: yawPara(livre, para) }, sim.caixas(), PULA1);
        expect(dist(j.pos, para), casa.tema).toBeLessThan(0.7);
      }
    }
  });

  test.each([['nostalgia', PLANTA6, JANELAS6], ['surreal', PLANTA7, JANELAS7]] as const)('%s: as janelas abertas passam nos dois sentidos', (_n, planta, janelas) => {
    expect(janelas.length).toBeGreaterThan(1);
    for (const janela of janelas) {
      for (const { de, para } of lados(janela)) {
        const j = pular({ ...criarJogador(de), yaw: yawPara(de, para) }, planta.fixas, planta.pulaveis);
        expect(dist(j.pos, para), `${de.x},${de.z}`).toBeLessThan(0.7);
      }
    }
  });
});

describe('pulo tolerante', () => {
  test('o pulo pedido um instante antes de pousar vale', () => {
    let j = criarJogador(v(0, 0));
    j = passoJogador(j, { ...parado, pular: true }, PASSO, []);
    while (j.noAr && !(j.subindo < 0 && j.altura < 0.2)) j = passoJogador(j, parado, PASSO, []);
    j = passoJogador(j, { ...parado, pular: true }, PASSO, []);
    let subiu = false;
    for (let i = 0; i < 12; i++) subiu ||= (j = passoJogador(j, parado, PASSO, [])).subindo > 1;
    expect(subiu).toBe(true);
  });
});

describe('chefe mais esperto', () => {
  const limites = { minX: -20, maxX: 20, minZ: -20, maxZ: 20 };
  const contexto = (pos: Vec2, caixas: Caixa[] = [], extra: Partial<ContextoEntidade> = {}): ContextoEntidade => ({
    jogador: { pos, agachado: false, correndo: false, movendo: false },
    caixas, grade: criarGrade(limites, caixas), rng: criarRng(7), protegido: false, isca: null, fatorVelocidade: 1, ...extra,
  });
  const caçando = (z = 0): Entidade => ({ ...criarEntidade(v(0, z)), modo: 'perseguindo', yaw: 0 });

  test('vira aos poucos, nunca de um quadro para o outro', () => {
    let e: Entidade = { ...criarEntidade(v(0, 0)), modo: 'rondando', yaw: 0 };
    const ctx = contexto(v(2, 2));
    for (let i = 0; i < 240; i++) {
      const antes = e.yaw;
      e = passoEntidade(e, ctx, PASSO);
      if (e.investida === 0) expect(Math.abs(diferencaAngular(e.yaw, antes))).toBeLessThan(ENTIDADE.giro.caca * PASSO + 0.01);
    }
  });

  test('avisa antes do bote; quem sai de lado escapa e quem fica parado não', () => {
    const correr = (foge: boolean): number => {
      let e = caçando();
      let pos = v(0, -4);
      let menor = Infinity;
      let avisou = 0;
      for (let i = 0; i < 70; i++) {
        if (foge && e.investida > ENTIDADE.investida.aviso * 0.5) pos = v(pos.x + JOGADOR.correr * PASSO, pos.z);
        e = passoEntidade(e, contexto(pos), PASSO);
        if (e.investida > 0 && !e.rumo) avisou += PASSO;
        if (e.rumo) menor = Math.min(menor, dist(e.pos, pos));
      }
      expect(avisou).toBeGreaterThan(0.4);
      return menor;
    };
    expect(correr(false)).toBeLessThan(ENTIDADE.alcanceCaptura);
    expect(correr(true)).toBeGreaterThan(ENTIDADE.alcanceCaptura);
  });

  test('o bote não atravessa parede', () => {
    const caixas = [caixa(-5, -3.2, 5, -3)];
    let e: Entidade = { ...caçando(), investida: ENTIDADE.investida.aviso, rumo: v(0, -1) };
    for (let i = 0; i < 40; i++) e = passoEntidade(e, contexto(v(0, -4), caixas), PASSO);
    expect(e.pos.z).toBeGreaterThan(-3);
  });

  test('perdeu de vista: vasculha perto de onde te viu', () => {
    let e: Entidade = { ...caçando(), rastro: v(8, 8), cantos: 3, semContato: ENTIDADE.desisteApos };
    e = passoEntidade(e, contexto(v(-19, -19), [caixa(-20, -15, 20, -14.6)]), PASSO);
    expect(e.modo).toBe('rondando');
    expect(dist(e.alvo!, v(8, 8))).toBeLessThanOrEqual(ENTIDADE.procura.raio);
  });

  test('em qualquer dificuldade e hora, correndo se escapa dele', () => {
    for (const d of ['tranquilo', 'normal', 'pesadelo'] as const) {
      definirDificuldade(d);
      for (const hora of [0, 720, 900]) expect(ENTIDADE.perseguir * pressa(hora), d).toBeLessThan(JOGADOR.correr);
    }
    const dificil = faro(0);
    definirDificuldade('normal');
    expect(dificil).toBeGreaterThan(faro(0));
  });
});
