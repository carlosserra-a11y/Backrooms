import { describe, expect, test } from 'vitest';
import { PARTIDA } from '../src/core/config';
import { dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { centroDe, MAPA, PONTOS, temAgua } from '../src/floors/poolroom/layout';
import { Andar3 } from '../src/floors/poolroom/regras';
import type { Evento } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };
type Jeito = Partial<typeof parado>;
const tipos = (eventos: Evento[]) => eventos.map((e) => e.tipo);
const novo = (semente = 1, salvo?: unknown) => new Andar3(criarRng(semente), salvo);
const por = (a: Andar3, pos: Vec2) => void (a.jogador = { ...a.jogador, pos });

function esperar(a: Andar3, segundos: number, jeito: Jeito = {}): Evento[] {
  return Array.from({ length: Math.round(segundos / DT) }, () => a.atualizar(DT, { ...parado, ...jeito })).flat();
}

function irAte(a: Andar3, alvo: Vec2, perto = 1, jeito: Jeito = {}): Evento[] {
  const eventos: Evento[] = [];
  const { zona } = a;
  let caminho: Vec2[] = [];
  for (let i = 0; i < 120 / DT && dist(a.jogador.pos, alvo) > perto && a.zona === zona; i++) {
    if (i % 15 === 0) caminho = (zona === 'fora' && acharCaminho(a.grade, a.jogador.pos, alvo)) || [alvo];
    while (caminho.length > 1 && dist(a.jogador.pos, caminho[0]!) < 0.4) caminho.shift();
    a.mirar(yawPara(a.jogador.pos, caminho[0] ?? alvo), 0);
    eventos.push(...a.atualizar(DT, { ...parado, frente: 1, agachar: a.naAgua, ...jeito }));
  }
  return eventos;
}

const AGUA = centroDe(4, 10);

/** O Banhista a `metros` do jogador, que está na água, já sem carência. */
function cena(metros: number): Andar3 {
  const a = novo();
  a.estado.entidadeAtiva = true;
  por(a, AGUA);
  a.entidade = { ...criarEntidade(v(AGUA.x + metros, AGUA.z)), modo: 'rondando' };
  return a;
}

describe('planta do andar 3', () => {
  test('as linhas têm a mesma largura e a borda é toda parede', () => {
    for (const linha of MAPA) expect(linha).toHaveLength(MAPA.length);
    expect(MAPA[0]).toMatch(/^#+$/);
    expect(MAPA.at(-1)).toMatch(/^#+$/);
    for (const linha of MAPA) expect(linha).toMatch(/^#.*#$/);
  });

  test('tudo que importa tem caminho a pé; a saída, só com o tanque seco', () => {
    const a = novo();
    const lugares = [...PONTOS.valvulas, ...PONTOS.boias, PONTOS.telefone, PONTOS.portaAmarela, PONTOS.lembranca];
    for (const p of lugares) expect(a.alcanca(PONTOS.nascimento, p), JSON.stringify(p)).toBe(true);
    expect(a.alcanca(PONTOS.nascimento, PONTOS.saida)).toBe(false);
    a.abrir(0);
    expect(a.alcanca(PONTOS.nascimento, PONTOS.saida)).toBe(false);
    a.abrir(1);
    expect(a.alcanca(PONTOS.nascimento, PONTOS.saida)).toBe(true);
  });
});

describe('andar 3 do começo ao fim', () => {
  test.each([1, 2, 3, 4, 5, 6])('dá para zerar andando de verdade (semente %i)', (semente) => {
    const a = novo(semente);
    for (const i of [0, 1]) {
      for (let t = 0; t < 6 && !a.secos[i]; t++) {
        irAte(a, PONTOS.valvulas[i]!, 1);
        if (a.acaoDisponivel()?.id === 'valvula') a.interagir();
      }
    }
    expect(a.resolvido).toBe(true);
    expect(a.entidade.modo).toBe('vencida');
    irAte(a, PONTOS.saida, 1.2);
    expect(tipos(a.interagir())).toEqual(['andarConcluido']);
  });
});

describe('O Banhista', () => {
  test('ouve quem anda na água e não ouve quem atravessa agachado', () => {
    const barulho = cena(5);
    barulho.atualizar(DT, { ...parado, frente: 1 });
    expect(barulho.entidade.modo).toBe('perseguindo');
    const quieto = cena(5);
    quieto.atualizar(DT, { ...parado, frente: 1, agachar: true });
    expect(quieto.entidade.modo).toBe('rondando');
  });

  test('correr na água chama de longe', () => {
    const a = cena(15);
    a.atualizar(DT, { ...parado, frente: 1 });
    expect(a.entidade.modo).toBe('rondando');
    a.atualizar(DT, { ...parado, frente: 1, correr: true });
    expect(a.entidade.modo).toBe('desconfiada');
  });

  test('avisa com um grito e só depois agarra', () => {
    const a = cena(3);
    const eventos: Evento[] = [];
    let pegoEm = 0;
    for (let i = 1; i < 300 && !pegoEm; i++) {
      eventos.push(...a.atualizar(DT, { ...parado, frente: 0.01 + 0.05, lado: 0 }));
      if (a.estado.capturas) pegoEm = i * DT;
    }
    expect(eventos.some((e) => e.tipo === 'som' && e.nome === 'grito')).toBe(true);
    expect(pegoEm).toBeGreaterThan(1);
  });

  test('nunca sai da água, em nenhum nível dela', () => {
    for (const valvulas of [[], [0], [1]]) {
      const a = novo(5, { valvulas, entidadeAtiva: true });
      for (let i = 0; i < 60 / DT; i++) {
        por(a, centroDe(10, 15));
        a.atualizar(DT, { ...parado, frente: 1, correr: i % 300 < 150 });
        expect(temAgua(a.entidade.pos, a.secos)).toBe(true);
      }
    }
  });

  test('vai atrás da boia mesmo com gente fazendo barulho', () => {
    const a = cena(8);
    a.estado.comBoia = true;
    a.mirar(yawPara(AGUA, v(AGUA.x + 30, AGUA.z)), 0);
    const alvo = a.alvoDoArremesso()!;
    expect(a.acaoDisponivel()?.id).toBe('jogar');
    a.interagir();
    expect(a.estado.comBoia).toBe(false);
    expect(a.boia).toEqual(alvo);
    a.atualizar(DT, { ...parado, frente: 1 });
    expect(a.entidade.modo).toBe('indo_casa');
    esperar(a, 13);
    expect(a.boia).toBeNull();
  });

  test('não pega ninguém na carência nem na Sala dos Fundos', () => {
    const a = novo(1, { entidadeAtiva: true });
    a.irPara('fundos');
    esperar(a, 30, { frente: 1, correr: true });
    expect(a.estado.capturas).toBe(0);
    a.irPara('fora');
    por(a, AGUA);
    a.entidade = { ...criarEntidade(v(AGUA.x + 1, AGUA.z)), modo: 'rondando' };
    esperar(a, PARTIDA.graca - 1, { frente: 0.1 });
    expect(a.estado.capturas).toBe(0);
  });

  test('captura não perde os drenos já abertos', () => {
    const a = novo(1, { valvulas: [1], entidadeAtiva: true, capturas: 2 });
    esperar(a, PARTIDA.graca + 1);
    let eventos: Evento[] = [];
    for (let i = 0; i < 300 && a.estado.capturas < 3; i++) {
      por(a, AGUA);
      a.entidade = { ...a.entidade, pos: v(AGUA.x + 0.8, AGUA.z) };
      eventos = a.atualizar(DT, { ...parado, frente: 1 });
    }
    expect(tipos(eventos)).toContain('capturado');
    expect(eventos.some((e) => e.tipo === 'som' && e.nome === 'telefone')).toBe(true);
    expect(a.secos).toEqual([false, true]);
  });
});

describe('save, fotos e diário', () => {
  test('salvar e continuar mantém tudo', () => {
    const a = novo();
    a.abrir(1);
    a.pegarBoia();
    const volta = novo(9, JSON.parse(JSON.stringify(a.salvar())));
    expect(volta.estado).toEqual(a.estado);
    volta.abrir(0);
    expect(novo(3, volta.salvar()).entidade.modo).toBe('vencida');
  });

  test.each([null, 7, 'x', [], { valvulas: [0, 0, 5, 'a'], capturas: NaN }, { valvulas: {}, pistas: [9] }])('save corrompido vira um andar jogável (%j)', (bruto) => {
    const a = novo(1, bruto);
    expect(a.resolvido).toBe(false);
    expect(a.estado.capturas).toBe(0);
    a.abrir(0);
    a.abrir(1);
    expect(a.resolvido).toBe(true);
  });

  test('as três pistas são lidas na Sala dos Fundos', () => {
    const a = novo();
    irAte(a, PONTOS.portaAmarela, 1.4);
    a.interagir();
    expect(a.aSalvo).toBe(true);
    for (const p of PONTOS.pistasFundos) {
      irAte(a, p, 0.9);
      a.interagir();
    }
    expect(a.diario().pistas).not.toContain(null);
  });

  test('o Olho está no fundo do tanque', () => {
    const a = novo();
    por(a, centroDe(7, 4));
    a.mirar(yawPara(a.jogador.pos, PONTOS.toca), 0);
    expect(a.fotografar().aviso).toBeNull();
    a.mirar(a.jogador.yaw, -0.5);
    expect(a.fotografar().aviso).toContain('pupila');
    expect(a.olho).toBe(true);
  });

  test('o objetivo mostra só os drenos que faltam', () => {
    const a = novo();
    expect(a.objetivo().linhas).toHaveLength(2);
    a.abrir(0);
    expect(a.objetivo().linhas.map((l) => l.texto)).toEqual(['Dreno LESTE']);
  });
});
