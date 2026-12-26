import { describe, expect, test } from 'vitest';
import { PARTIDA } from '../src/core/config';
import { dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { ALTO, CANOS, CAIXAS_FIXAS, centroDe, chaoEm, comprimentoDo, ESPIRAL, letraDoPonto, lugarNoTrilho, MAPA, pontoNaEspiral, PONTOS, QUEDAS, RASO, temAgua, TOBOGAS } from '../src/floors/poolroom/layout';
import { Andar3 } from '../src/floors/poolroom/regras';
import type { Evento } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };
type Jeito = Partial<typeof parado> & { pular?: boolean };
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

/** Vai até a escada branca e sobe por ela, como um jogador faria. */
function subirEspiral(a: Andar3): Evento[] {
  const eventos = irAte(a, pontoNaEspiral(-0.35, 2.7), 0.5);
  for (let g = 0.25; g <= 4.2; g += 0.35) eventos.push(...irReto(a, pontoNaEspiral(g, 1.65)));
  return eventos;
}
function irReto(a: Andar3, alvo: Vec2, perto = 0.35, jeito: Jeito = {}): Evento[] {
  const eventos: Evento[] = [];
  for (let i = 0; i < 12 / DT && dist(a.jogador.pos, alvo) > perto; i++) {
    a.mirar(yawPara(a.jogador.pos, alvo), 0);
    eventos.push(...a.atualizar(DT, { ...parado, frente: 1, agachar: a.naAgua, ...jeito }));
  }
  return eventos;
}

const AGUA = centroDe(10, 10);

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
    for (const linha of MAPA) expect(linha).toHaveLength(MAPA[0].length);
    expect(MAPA[0]).toMatch(/^#+$/);
    expect(MAPA.at(-1)).toMatch(/^#+$/);
    for (const linha of MAPA) expect(linha).toMatch(/^#.*#$/);
  });

  test('tudo que importa tem caminho a pé; a saída, só com o tanque seco', () => {
    const a = novo();
    const lugares = [PONTOS.valvulas[0]!, PONTOS.valvulas[1]!, pontoNaEspiral(0, 2.7), v(-27, -19), v(23, -10.5), v(-27, 25), v(27, 25), ...PONTOS.boias, PONTOS.telefone, PONTOS.portaAmarela, PONTOS.lembranca];
    for (const p of lugares) expect(a.alcanca(PONTOS.nascimento, p), JSON.stringify(p)).toBe(true);
    expect(a.alcanca(PONTOS.nascimento, PONTOS.saida)).toBe(false);
    a.abrir(0);
    expect(a.alcanca(PONTOS.nascimento, PONTOS.saida)).toBe(false);
    a.abrir(1);
    expect(a.alcanca(PONTOS.nascimento, PONTOS.saida)).toBe(false);
    a.abrir(2);
    expect(a.alcanca(PONTOS.nascimento, PONTOS.saida)).toBe(true);
  });
});

describe('andar 3 do começo ao fim', () => {
  test.each([[1, [0, 1, 2]], [2, [2, 0, 1]], [3, [1, 2, 0]], [4, [2, 1, 0]], [5, [0, 2, 1]], [6, [1, 0, 2]]])('dá para zerar andando de verdade (semente %i, ordem %j)', (semente, ordem) => {
    const a = novo(semente);
    for (const i of ordem) {
      for (let t = 0; t < 6 && !a.secos[i]; t++) {
        if (i === 2) subirEspiral(a);
        else irAte(a, PONTOS.valvulas[i]!, 1);
        if (a.acaoDisponivel()?.id === 'valvula') a.interagir();
        // Lá do alto se desce pulando.
        if (i === 2) irReto(a, pontoNaEspiral(4, 3.2), 0.35, { pular: true });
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
    expect(eventos.some((e) => e.tipo === 'som' && e.nome === 'urro')).toBe(true);
    expect(pegoEm).toBeGreaterThan(1);
  });

  test('nunca sai da água, em nenhum nível dela', () => {
    for (const valvulas of [[], [0], [1], [2], [0, 1], [0, 2], [1, 2]]) {
      const a = novo(5, { ampla: true, valvulas, entidadeAtiva: true });
      for (let i = 0; i < 40 / DT; i++) {
        por(a, centroDe(16, 15));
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
    expect(a.secos).toEqual([false, true, false]);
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
    expect(volta.resolvido).toBe(false);
    volta.abrir(2);
    expect(novo(3, volta.salvar()).entidade.modo).toBe('vencida');
  });

  test.each([null, 7, 'x', [], { valvulas: [0, 0, 5, 'a'], capturas: NaN }, { valvulas: {}, pistas: [9] }])('save corrompido vira um andar jogável (%j)', (bruto) => {
    const a = novo(1, bruto);
    expect(a.resolvido).toBe(false);
    expect(a.estado.capturas).toBe(0);
    a.abrir(0);
    a.abrir(1);
    a.abrir(2);
    expect(a.resolvido).toBe(true);
  });

  test('quem já tinha vencido com dois drenos continua vencedor; quem tinha um, segue com um', () => {
    expect(novo(1, { valvulas: [0, 1], entidadeAtiva: true }).resolvido).toBe(true);
    expect(novo(1, { valvulas: [1] }).estado.valvulas).toEqual([1]);
    const doNovo = novo();
    doNovo.abrir(0);
    doNovo.abrir(1);
    expect(novo(1, JSON.parse(JSON.stringify(doNovo.salvar()))).resolvido).toBe(false);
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
    por(a, centroDe(13, 4));
    a.mirar(yawPara(a.jogador.pos, PONTOS.toca), 0);
    expect(a.fotografar().aviso).toBeNull();
    a.mirar(a.jogador.yaw, -0.5);
    expect(a.fotografar().aviso).toContain('pupila');
    expect(a.olho).toBe(true);
  });

  test('o objetivo mostra só os drenos que faltam', () => {
    const a = novo();
    expect(a.objetivo().linhas).toHaveLength(3);
    a.abrir(0);
    expect(a.objetivo().linhas.map((l) => l.texto)).toEqual(['Dreno LESTE', 'Dreno SUL, no alto da escada branca']);
  });
});

describe('pular, subir e descer', () => {
  const pulando = (a: Andar3, jeito: Jeito & { pular?: boolean }, segundos: number): Evento[] =>
    Array.from({ length: Math.round(segundos / DT) }, () => a.atualizar(DT, { ...parado, pular: true, ...jeito })).flat();

  test('o pulo sobe, desce e não se repete com o botão preso', () => {
    const a = novo();
    let maior = 0;
    let saltos = 0;
    for (let i = 0; i < 3 / DT; i++) {
      const antes = a.jogador.noAr;
      a.atualizar(DT, { ...parado, pular: true });
      if (!antes && a.jogador.noAr) saltos++;
      maior = Math.max(maior, a.jogador.altura);
    }
    expect(saltos).toBe(1);
    expect(maior).toBeGreaterThan(0.5);
    expect(maior).toBeLessThan(1);
    expect(a.jogador.altura).toBe(0);
  });

  test('correndo, o pulo vence o vão de dois metros da passarela', () => {
    const a = novo();
    por(a, v(-27, -9));
    a.mirar(yawPara(v(0, 0), v(0, 1)), 0);
    let molhou = false;
    let pulou = false;
    for (let i = 0; i < 2 / DT && a.jogador.pos.z < -5; i++) {
      pulou ||= a.jogador.pos.z > -8.35;
      a.atualizar(DT, { ...parado, frente: 1, correr: true, ...(pulou ? { pular: true } : {}) });
      molhou ||= a.naAgua;
    }
    expect(a.jogador.pos.z).toBeGreaterThan(-6);
    expect(molhou).toBe(false);
  });

  test('a escada branca só se sobe pelo pé, e do alto não se cai andando', () => {
    const a = novo();
    subirEspiral(a);
    expect(a.jogador.altura).toBeCloseTo(ESPIRAL.topo);
    for (let g = 0; g < 6.3; g += 0.4) {
      a.mirar(g, 0);
      esperar(a, 0.7, { frente: 1 });
      expect(a.jogador.altura).toBeGreaterThan(0.1);
      subirReto(a);
    }
    a.mirar(yawPara(v(ESPIRAL.x, ESPIRAL.z), a.jogador.pos), 0);
    pulando(a, { frente: 1 }, 2);
    expect(a.jogador.altura).toBeCloseTo(RASO);
  });
  const subirReto = (a: Andar3): void => por(a, pontoNaEspiral(4, 1.6));

  test('o dreno do sul só se alcança lá de cima', () => {
    const a = novo();
    por(a, pontoNaEspiral(5.2, 2.0));
    a.atualizar(DT, parado);
    expect(a.jogador.altura).toBeCloseTo(RASO);
    expect(a.acaoDisponivel()?.id).not.toBe('valvula');
  });

  test('os tobogãs levam da plataforma até a água, com barulho', () => {
    TOBOGAS.forEach((t, i) => {
      const a = cena(9);
      por(a, v(23, -11));
      a.atualizar(DT, parado);
      irReto(a, v(23, -17));
      expect(a.jogador.altura).toBeCloseTo(ALTO.altura);
      irReto(a, v(t.pontos[0]![0], -17));
      expect(a.acaoDisponivel()?.id).toBe('tobogan');
      a.interagir();
      expect(a.descida?.trilho).toBe(i);
      const eventos = esperar(a, 6);
      expect(a.descida).toBeNull();
      expect(a.jogador.sentado).toBe(false);
      expect(eventos.some((e) => e.tipo === 'som' && e.nome === 'mergulho')).toBe(true);
      expect(temAgua(a.jogador.pos, a.secos)).toBe(true);
      // Dá para sair andando dali.
      irAte(a, v(23, 0), 1);
      expect(dist(a.jogador.pos, v(23, 0))).toBeLessThan(1.1);
      for (let s = 0; s < comprimentoDo(t); s += 0.2) expect(lugarNoTrilho(t, s + 0.2).altura).toBeLessThanOrEqual(lugarNoTrilho(t, s).altura + 0.02);
    });
  });

  test('no alto ele não pega ninguém', () => {
    const a = cena(3);
    por(a, pontoNaEspiral(4, 1.5));
    a.entidade = { ...a.entidade, modo: 'perseguindo', pos: pontoNaEspiral(4, 2.8) };
    esperar(a, 3);
    expect(a.estado.capturas).toBe(0);
  });

  test('com o meio seco, ele ainda ronda a água do sul e chega perto da escada', () => {
    const a = novo(3, { ampla: true, valvulas: [0, 1], entidadeAtiva: true });
    expect(temAgua(a.entidade.pos, a.secos)).toBe(true);
    por(a, pontoNaEspiral(-0.4, 3));
    let menor = Infinity;
    for (let i = 0; i < 60 / DT; i++) {
      a.mirar(i * 0.05, 0);
      a.atualizar(DT, { ...parado, frente: 1, correr: true });
      if (a.estado.capturas) break;
      menor = Math.min(menor, dist(a.entidade.pos, a.jogador.pos));
    }
    expect(a.estado.capturas).toBe(1);
  });

  test('quedas e canos ficam na parede, com água embaixo', () => {
    for (const q of [...QUEDAS, ...CANOS]) {
      expect(letraDoPonto(v(q.x - q.nx * 0.3, q.z - q.nz * 0.3)), JSON.stringify(q)).toBe('#');
      expect(temAgua(v(q.x + q.nx, q.z + q.nz), [false, false, false]), JSON.stringify(q)).toBe(true);
    }
  });

  test('as bolinhas saem de um cano de cada vez', () => {
    const a = novo();
    const eventos = esperar(a, 70);
    expect(eventos.filter((e) => e.tipo === 'som' && e.nome === 'bolinhas')).toHaveLength(3);
    expect(a.bolas?.cano).toBe(2);
  });

  test('passeando à toa por um bom tempo, ninguém entra em parede nem fica preso', () => {
    for (const semente of [1, 2, 3, 4]) {
      const a = novo(semente);
      const sorte = criarRng(semente * 77);
      let anda = 0;
      // Conta os erros em vez de conferir passo a passo: são milhares de passos.
      const erros: string[] = [];
      let antes = a.jogador.pos;
      for (let i = 0; i < 120 / DT; i++) {
        if (i % 20 === 0) a.mirar(a.jogador.yaw + (sorte() - 0.5) * 2.4, 0);
        a.atualizar(DT, { frente: 1, lado: sorte() - 0.5, correr: sorte() < 0.5, agachar: false, pular: sorte() < 0.06 });
        const { pos, altura, noAr } = a.jogador;
        const chao = chaoEm(pos);
        if (letraDoPonto(pos) === '#') erros.push(`parede ${pos.x} ${pos.z}`);
        if (altura < chao - 1e-6 || (!noAr && Math.abs(altura - chao) > 1e-5)) erros.push(`altura ${altura} em ${pos.x} ${pos.z}`);
        if (CAIXAS_FIXAS.some((c) => pos.x > c.minX && pos.x < c.maxX && pos.z > c.minZ && pos.z < c.maxZ)) erros.push(`caixa ${pos.x} ${pos.z}`);
        anda += dist(pos, antes) < 3 ? dist(pos, antes) : 0;
        antes = pos;
      }
      expect(erros).toEqual([]);
      expect(anda).toBeGreaterThan(80);
    }
  });
});
