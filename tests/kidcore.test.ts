import { describe, expect, test } from 'vitest';
import { temLinhaDeVisao } from '../src/core/colisao';
import { PARTIDA } from '../src/core/config';
import { dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { lerEstado5, TOTAL_DE_BALOES, TOTAL_DE_LUGARES } from '../src/floors/kidcore/estado';
import { CAIXAS_DELE, CAIXAS_FIXAS, CASTELO, chaoEm, FUNDO, letraDoPonto, LUGARES, MAPA, PONTOS } from '../src/floors/kidcore/layout';
import { Andar5, CONTORCE, ENCHE_DE_NOVO } from '../src/floors/kidcore/regras';
import { CORES } from '../src/floors/kidcore/textos';
import type { Evento } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };
type Jeito = Partial<typeof parado>;
const tipos = (eventos: Evento[]) => eventos.map((e) => e.tipo);
const novo = (semente = 1, salvo?: unknown) => new Andar5(criarRng(semente), salvo);
const por = (a: Andar5, pos: Vec2) => void (a.jogador = { ...a.jogador, pos, altura: chaoEm(pos), noAr: false });
const esperar = (a: Andar5, segundos: number, jeito: Jeito = {}): Evento[] =>
  Array.from({ length: Math.round(segundos / DT) }, () => a.atualizar(DT, { ...parado, ...jeito })).flat();
const daVez = (a: Andar5): number => a.estado.ordem[a.estado.estourados]!;
const lugarDe = (a: Andar5, cor: number): Vec2 => LUGARES[a.estado.lugares[cor]!]!.pos;

/** Um jogador que corre, para se for pego e desvia dele quando dá. */
function irAte(a: Andar5, alvo: Vec2, perto = 1, limite = 80): Evento[] {
  const eventos: Evento[] = [];
  const capturas = a.estado.capturas;
  let caminho: Vec2[] = [];
  for (let i = 0; i < limite / DT && dist(a.jogador.pos, alvo) > perto && a.estado.capturas === capturas; i++) {
    if (i % 15 === 0) caminho = acharCaminho(a.grade, a.jogador.pos, alvo) ?? [alvo];
    while (caminho.length > 1 && dist(a.jogador.pos, caminho[0]!) < 0.3) caminho.shift();
    a.mirar(yawPara(a.jogador.pos, caminho[0] ?? alvo), 0);
    const cacado = a.entidade.modo === 'perseguindo';
    eventos.push(...a.atualizar(DT, { ...parado, frente: 1, correr: cacado }));
  }
  return eventos;
}

describe('planta do andar 5', () => {
  test('as linhas têm a mesma largura e a borda é toda parede', () => {
    for (const linha of MAPA) expect(linha).toHaveLength(MAPA[0].length);
    for (const linha of MAPA) expect(linha).toMatch(/^#.*#$/);
    expect(MAPA[0]).toMatch(/^#+$/);
    expect(MAPA.at(-1)).toMatch(/^#+$/);
  });

  test('tudo que importa tem caminho a pé, para você e para ele', () => {
    const a = novo();
    const lugares = [...LUGARES.map((l) => l.pos), v(5, 11), v(-26.4, -3), v(-25, -27), v(27, 4), v(CASTELO.x0 - 0.8, -27)];
    for (const p of lugares) {
      expect(a.alcanca(PONTOS.nascimento, p), JSON.stringify(p)).toBe(true);
      const fim = acharCaminho(a.gradeDele, PONTOS.trono, p)?.at(-1);
      expect(fim && dist(fim, p) < 1, JSON.stringify(p)).toBe(true);
    }
    expect(LUGARES).toHaveLength(TOTAL_DE_LUGARES);
  });

  test('sobe-se a escada do brinquedão, pega-se a Lembrança e desce-se pelo escorregador', () => {
    const a = novo();
    por(a, v(CASTELO.x0 - 0.6, -27));
    for (const p of [v(13, -27)]) for (let i = 0; i < 12 / DT && dist(a.jogador.pos, p) > 0.3; i++) {
      a.mirar(yawPara(a.jogador.pos, p), 0);
      a.atualizar(DT, { ...parado, frente: 1 });
    }
    expect(a.jogador.altura).toBeCloseTo(CASTELO.topo, 1);
    expect(a.acaoDisponivel()?.id).toBe('lembranca');
    a.interagir();
    expect(a.lembranca).toBe(true);
    const fundo = v(13.7, CASTELO.zFim + 0.8);
    por(a, v(13.7, -25.4));
    for (let i = 0; i < 12 / DT && dist(a.jogador.pos, fundo) > 0.3; i++) {
      a.mirar(yawPara(a.jogador.pos, fundo), 0);
      a.atualizar(DT, { ...parado, frente: 1 });
    }
    expect(a.jogador.altura).toBeCloseTo(FUNDO, 2);
  });

  test('dá para entrar e sair da piscina andando', () => {
    const a = novo();
    por(a, v(2, -12.5));
    a.mirar(0, 0);
    const entrou = esperar(a, 2, { frente: 1 });
    expect(a.jogador.altura).toBeCloseTo(FUNDO, 2);
    expect(entrou.some((e) => e.tipo === 'som' && e.nome === 'bolinhas')).toBe(true);
    a.mirar(Math.PI, 0);
    esperar(a, 3, { frente: 1 });
    expect(a.jogador.altura).toBe(0);
  });
});

describe('os balões', () => {
  test('na ordem, cada um leva um pedaço dele; o último resolve', () => {
    const a = novo(3);
    for (let i = 0; i < TOTAL_DE_BALOES; i++) {
      expect(a.estado.estourados).toBe(i);
      const eventos = a.estourar(daVez(a));
      expect(tipos(eventos)).toContain(i === TOTAL_DE_BALOES - 1 ? 'resolvido' : 'mensagem');
    }
    expect(a.resolvido).toBe(true);
    expect(a.entidade.modo).toBe('vencida');
    expect(a.presos).toEqual([]);
  });

  test('fora de ordem, o balão volta e nada se perde', () => {
    const a = novo(4);
    a.estourar(daVez(a));
    const errado = a.estado.ordem[3]!;
    a.estourar(errado);
    expect(a.estado.estourados).toBe(1);
    expect(a.presos).not.toContain(errado);
    // Estourar de novo o que está vazio não faz nada.
    expect(a.estourar(errado)).toEqual([]);
    por(a, v(200, 0));
    a.zona = 'fundos';
    esperar(a, ENCHE_DE_NOVO + 0.2);
    expect(a.presos).toContain(errado);
  });

  test('de qualquer ordem errada ainda se vence', () => {
    const a = novo(5);
    a.zona = 'fundos';
    for (let volta = 0; volta < 40 && !a.resolvido; volta++) {
      for (let c = 0; c < TOTAL_DE_BALOES && !a.resolvido; c++) a.estourar(c);
      esperar(a, ENCHE_DE_NOVO + 0.2);
    }
    expect(a.resolvido).toBe(true);
  });

  test('todo balão se alcança a pé, e o botão diz a cor e o desenho', () => {
    for (let s = 0; s < 6; s++) {
      const a = novo(s);
      for (const cor of a.presos) {
        por(a, v(lugarDe(a, cor).x, lugarDe(a, cor).z + 0.6));
        const acao = a.acaoDisponivel();
        expect(acao?.id).toBe('balao');
        expect(acao?.rotulo).toContain(CORES[cor]!.nome);
        expect(acao?.rotulo).toContain(CORES[cor]!.simbolo);
      }
    }
  });

  test('o objetivo aponta primeiro o desenho e depois o balão da vez', () => {
    const a = novo(6);
    expect(a.objetivo().linhas[0]!.alvo).toEqual(PONTOS.desenho);
    por(a, v(27, 4));
    expect(a.acaoDisponivel()?.id).toBe('desenho');
    a.interagir();
    expect(a.objetivo().linhas[0]!.texto).toContain(CORES[daVez(a)]!.nome);
    expect(a.objetivo().linhas[0]!.alvo).toEqual(lugarDe(a, daVez(a)));
  });
});

describe('O Animador', () => {
  test('espera na cabeceira da mesa e só levanta depois de um tempo ou do primeiro balão', () => {
    const a = novo(1);
    esperar(a, PARTIDA.surgeAposSegundos - 2);
    expect(a.entidade.modo).toBe('ausente');
    esperar(a, 3);
    expect(a.entidade.modo).not.toBe('ausente');
    const b = novo(2);
    b.estourar(daVez(b));
    expect(b.entidade.modo).toBe('indo_casa');
  });

  test('um balão certo o contorce por uns segundos, e depois ele vem ver', () => {
    const a = novo(7, { entidadeAtiva: true });
    por(a, v(200, 0));
    a.zona = 'fundos';
    const cor = daVez(a);
    const { pos } = a.entidade;
    a.estourar(cor);
    esperar(a, CONTORCE - 0.2);
    expect(a.entidade.pos).toEqual(pos);
    let perto = Infinity;
    for (let i = 0; i < 40 / DT; i++) {
      a.atualizar(DT, parado);
      perto = Math.min(perto, dist(a.entidade.pos, lugarDe(a, cor)));
    }
    expect(perto).toBeLessThan(1);
  });

  test('pega quem fica parado, e nada do progresso se perde', () => {
    const a = novo(8, { entidadeAtiva: true, estourados: 2 });
    esperar(a, PARTIDA.graca + 0.1);
    por(a, v(-1, 6));
    a.entidade = { ...criarEntidade(v(6, 6)), modo: 'perseguindo', alvo: v(-1, 6) };
    expect(tipos(esperar(a, 6))).toContain('capturado');
    expect(a.estado.estourados).toBe(2);
    expect(a.jogador.pos).toEqual(PONTOS.nascimento);
    expect(dist(a.entidade.pos, a.jogador.pos)).toBeGreaterThan(12);
  });

  test('agachado nas bolinhas ele perde você; de pé, não', () => {
    for (const agachar of [true, false]) {
      const a = novo(9, { entidadeAtiva: true });
      esperar(a, PARTIDA.graca + 0.1);
      por(a, v(-2, -26));
      a.entidade = { ...criarEntidade(v(4, -17)), modo: 'perseguindo', alvo: v(-2, -26) };
      const eventos = esperar(a, 2, { agachar });
      expect(a.entidade.modo === 'perseguindo', String(agachar)).toBe(!agachar);
      expect(eventos.some((e) => e.tipo === 'mensagem' && e.texto.includes('bolinhas'))).toBe(agachar);
    }
  });

  test('no alto do brinquedão ele não alcança', () => {
    const a = novo(10, { entidadeAtiva: true });
    esperar(a, PARTIDA.graca + 0.1);
    por(a, v(13.5, -26.5));
    a.entidade = { ...criarEntidade(v(13.7, -18.5)), modo: 'perseguindo', alvo: v(13.5, -26.5) };
    expect(tipos(esperar(a, 20))).not.toContain('capturado');
  });

  test('nunca surge à vista, por muitas sementes', () => {
    for (let s = 0; s < 40; s++) {
      const a = novo(s, { entidadeAtiva: true });
      expect(temLinhaDeVisao(a.jogador.pos, a.entidade.pos, CAIXAS_FIXAS)).toBe(false);
      expect(acharCaminho(a.gradeDele, a.entidade.pos, a.jogador.pos)).not.toBeNull();
    }
  });

  test('nunca atravessa nada nem some, com o jogador em cada canto', () => {
    const a = novo(11, { entidadeAtiva: true });
    let antes = a.entidade.pos;
    for (const p of [...LUGARES.map((l) => l.pos), v(13.5, -26.5), v(-25, 18)]) {
      por(a, p);
      for (let i = 0; i < 14 / DT; i++) {
        const capturas = a.estado.capturas;
        a.jogador = { ...a.jogador, pos: p, altura: chaoEm(p) };
        a.atualizar(DT, parado);
        const agora = a.entidade.pos;
        if (a.estado.capturas === capturas && dist(antes, agora) >= 0.25) expect.fail(`pulou de ${JSON.stringify(antes)} para ${JSON.stringify(agora)}`);
        const dentro = CAIXAS_DELE.find((c) => agora.x > c.minX && agora.x < c.maxX && agora.z > c.minZ && agora.z < c.maxZ);
        if (dentro) expect.fail(`dentro de ${JSON.stringify(dentro)} em ${JSON.stringify(agora)}`);
        antes = agora;
      }
    }
  });
});

describe('andar 5 do começo ao fim', () => {
  test.each([1, 2, 3, 4, 5, 6, 7, 8])('dá para zerar andando de verdade (semente %i)', (semente) => {
    const a = novo(semente);
    for (let volta = 0; volta < 60 && !a.resolvido; volta++) {
      const linha = a.objetivo().linhas[0]!;
      irAte(a, linha.alvo!, a.estado.viuDesenho ? 1.1 : 1.6);
      const acao = a.acaoDisponivel()?.id;
      if (acao === 'balao' || acao === 'desenho') a.interagir();
    }
    expect(a.resolvido).toBe(true);
    irAte(a, v(PONTOS.saida.x, PONTOS.saida.z - 1));
    expect(a.acaoDisponivel()?.id).toBe('saida');
    expect(tipos(a.interagir())).toEqual(['andarConcluido']);
  });
});

describe('save do andar 5', () => {
  test('a ordem e os lugares continuam os mesmos depois de salvar e voltar', () => {
    const a = novo(12);
    a.estourar(daVez(a));
    const b = novo(99, a.salvar());
    expect(b.salvar()).toEqual(a.salvar());
  });

  test('lixo não derruba', () => {
    for (const lixo of [null, 3, 'a', [], { ordem: [1, 1, 2, 3, 4], lugares: [9, 0, 1, 2, 3], estourados: Number.NaN, capturas: -4, pistas: [7, 1] }]) {
      const e = lerEstado5(lixo, criarRng(1));
      expect(new Set(e.ordem).size).toBe(TOTAL_DE_BALOES);
      expect(new Set(e.lugares).size).toBe(TOTAL_DE_BALOES);
      expect(e).toMatchObject({ estourados: 0, capturas: 0 });
    }
  });

  test('o Olho só aparece para quem fotografa a girafa da piscina', () => {
    const a = novo();
    por(a, v(3, -17));
    a.mirar(yawPara(a.jogador.pos, PONTOS.olho), 0);
    expect(a.fotografar().aviso).toContain('girafa');
    expect(a.olho).toBe(true);
    expect(letraDoPonto(v(PONTOS.olho.x, PONTOS.olho.z - 0.5))).toBe('#');
  });
});
