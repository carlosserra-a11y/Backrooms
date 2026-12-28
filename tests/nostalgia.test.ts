import { describe, expect, test } from 'vitest';
import { temLinhaDeVisao } from '../src/core/colisao';
import { PARTIDA } from '../src/core/config';
import { dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho, estaLivre } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { lerEstado6, TOTAL_DE_ESCONDERIJOS, TOTAL_DE_OBJETOS } from '../src/floors/nostalgia/estado';
import { CABANAS, CAIXAS_FIXAS, ESCONDERIJOS, LUGARES, PONTOS } from '../src/floors/nostalgia/layout';
import { Andar6, OLHA_A_MESA } from '../src/floors/nostalgia/regras';
import { OBJETOS } from '../src/floors/nostalgia/textos';
import type { Evento } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };
const tipos = (eventos: Evento[]) => eventos.map((e) => e.tipo);
const novo = (semente = 1, salvo?: unknown) => new Andar6(criarRng(semente), salvo);
const por = (a: Andar6, pos: Vec2) => void (a.jogador = { ...a.jogador, pos, altura: 0, noAr: false });
const esperar = (a: Andar6, segundos: number, jeito: Partial<typeof parado> = {}): Evento[] =>
  Array.from({ length: Math.round(segundos / DT) }, () => a.atualizar(DT, { ...parado, ...jeito })).flat();

/** Anda até a ação aparecer no botão, como quem joga; se for pego, para. */
function buscar(a: Andar6, alvo: Vec2, id: string, nome: string, limite = 90): boolean {
  const { capturas } = a.estado;
  let caminho: Vec2[] = [];
  for (let i = 0; i < limite / DT && a.estado.capturas === capturas; i++) {
    const acao = a.acaoDisponivel();
    if (acao?.id === id && acao.rotulo.includes(nome)) return true;
    if (i % 12 === 0) caminho = acharCaminho(a.grade, a.jogador.pos, alvo) ?? [alvo];
    while (caminho.length > 1 && dist(a.jogador.pos, caminho[0]!) < 0.3) caminho.shift();
    a.mirar(yawPara(a.jogador.pos, caminho[0] ?? alvo), 0);
    a.atualizar(DT, { ...parado, frente: 1, correr: a.entidade.modo === 'perseguindo' });
  }
  return false;
}

/** Joga o andar inteiro só com o que a tela diz: objetivo, alvo e botão. */
function jogar(semente: number): { venceu: boolean; capturas: number; segundos: number } {
  const a = novo(semente);
  a.atualizar(DT, parado);
  let voltas = 0;
  for (; voltas < 60 && !a.resolvido; voltas++) {
    if (a.aSalvo) a.irPara('fora');
    const linha = a.objetivo().linhas.find((l) => l.alvo)!;
    const id = linha.alvo === PONTOS.foto ? 'foto' : a.maos === null ? 'objeto' : 'lugar';
    const lugar = LUGARES.find((l) => l.pos === linha.alvo);
    if (buscar(a, linha.alvo!, id, lugar?.nome ?? '')) a.interagir();
    else if (voltas > 40) throw new Error(JSON.stringify([id, linha, a.jogador.pos, a.acaoDisponivel(), a.estado]));
  }
  return { venceu: a.resolvido, capturas: a.estado.capturas, segundos: voltas };
}

describe('a casa do andar 6', () => {
  test('tudo que importa se alcança a pé, e o botão aparece', () => {
    const a = novo();
    const pontos = [...ESCONDERIJOS.map((e) => e.pos), ...LUGARES.map((l) => l.pos), PONTOS.foto, PONTOS.lembranca, a.planta.saida, a.planta.volta, a.planta.juntoDoTelefone, ...CABANAS.map((c) => c.pos), v(-30, 12), v(30, 12)];
    for (const p of pontos) {
      const fim = acharCaminho(a.grade, PONTOS.nascimento, p)?.at(-1);
      expect(fim && dist(fim, p), JSON.stringify(p)).toBeLessThan(1.9);
    }
    expect(ESCONDERIJOS).toHaveLength(TOTAL_DE_ESCONDERIJOS);
    expect(OBJETOS).toHaveLength(TOTAL_DE_OBJETOS);
  });

  test('ninguém nasce dentro de uma parede ou de um móvel', () => {
    const a = novo();
    for (const p of [PONTOS.nascimento, PONTOS.espera, a.planta.volta, a.planta.reserva, ...CABANAS.map((c) => c.pos)]) expect(estaLivre(a.grade, p), JSON.stringify(p)).toBe(true);
  });

  test('da rua se enxerga a porta da casa da frente, e a janela do Olho', () => {
    expect(temLinhaDeVisao(PONTOS.nascimento, v(PONTOS.saida.x, PONTOS.saida.z - 0.6), CAIXAS_FIXAS)).toBe(true);
    const a = novo();
    a.mirar(yawPara(PONTOS.nascimento, PONTOS.olho), 0);
    expect(a.fotografar().aviso).toContain('olho');
    expect(a.olho).toBe(true);
    a.mirar(0, 0);
    expect(a.fotografar().aviso).toBeNull();
  });
});

describe('a fotografia', () => {
  test('cada objeto no lugar da foto; o quarto resolve e ela se senta', () => {
    const a = novo(3);
    a.estado.viuFoto = true;
    for (let i = 0; i < TOTAL_DE_OBJETOS; i++) {
      a.maos = i;
      expect(tipos(a.colocar(a.estado.foto[i]!))).toContain(i === TOTAL_DE_OBJETOS - 1 ? 'resolvido' : 'salvar');
    }
    expect(a.entidade.modo).toBe('vencida');
    expect(a.entidade.pos).toEqual(PONTOS.cadeiraDela);
    expect(a.objetivo().linhas[0]!.alvo).toEqual(PONTOS.saida);
    por(a, v(PONTOS.saida.x, PONTOS.saida.z - 1));
    expect(tipos(a.interagir())).toEqual(['andarConcluido']);
  });

  test('no lugar errado o objeto continua com você, e ela vai ver', () => {
    const a = novo(4);
    a.entidade = { ...criarEntidade(v(-25, 12)), modo: 'rondando' };
    a.maos = 0;
    const errado = [0, 1, 2, 3].find((l) => l !== a.estado.foto[0])!;
    a.colocar(errado);
    expect(a.maos).toBe(0);
    expect(a.estado.postos).toEqual([false, false, false, false]);
    expect(a.entidade.modo).toBe('indo_casa');
  });

  test('acertar faz ela parar por uns segundos', () => {
    const a = novo(5);
    a.entidade = { ...criarEntidade(v(-20, 12)), modo: 'rondando' };
    a.maos = 1;
    a.colocar(a.estado.foto[1]!);
    esperar(a, OLHA_A_MESA - 0.5);
    expect(a.entidade.pos).toEqual(v(-20, 12));
    expect(a.calada).toBe(true);
    esperar(a, 4);
    expect(dist(a.entidade.pos, v(-20, 12))).toBeGreaterThan(0.5);
  });

  test('ser pego devolve o objeto ao esconderijo e guarda o que já está no lugar', () => {
    const a = novo(6);
    a.maos = 0;
    a.colocar(a.estado.foto[0]!);
    a.maos = 1;
    esperar(a, PARTIDA.graca + 0.5);
    a.imovel = 0;
    a.entidade = { ...criarEntidade(v(a.jogador.pos.x, a.jogador.pos.z - 0.8)), modo: 'perseguindo' };
    expect(tipos(esperar(a, 9))).toContain('capturado');
    expect(a.maos).toBeNull();
    expect(a.estado.postos).toEqual([true, false, false, false]);
  });

  test('debaixo do lençol, agachado, ela não acha', () => {
    const a = novo(7);
    por(a, CABANAS[0]!.pos);
    esperar(a, 0.5, { agachar: true });
    expect(a.escondido).toBe(true);
    a.entidade = { ...criarEntidade(v(1.4, -4.6)), modo: 'rondando' };
    esperar(a, 12, { agachar: true });
    expect(a.estado.capturas).toBe(0);
  });

  test('jogando só pelo que a tela mostra, o andar sempre acaba', () => {
    for (let s = 1; s <= 8; s++) {
      const r = jogar(s);
      expect(r.venceu, `semente ${s}: ${JSON.stringify(r)}`).toBe(true);
      expect(r.capturas).toBeLessThan(12);
    }
  });
});

describe('o que é igual nos outros andares', () => {
  test('ela acorda sozinha, longe de você, e a terceira captura faz o telefone tocar', () => {
    const a = novo(8);
    expect(tipos(esperar(a, PARTIDA.surgeAposSegundos + 1))).toContain('entidadeSurgiu');
    esperar(a, PARTIDA.graca);
    a.estado.capturas = PARTIDA.capturasParaDica - 1;
    a.entidade = { ...criarEntidade(v(a.jogador.pos.x + 0.6, a.jogador.pos.z)), modo: 'perseguindo' };
    const eventos = esperar(a, 9);
    expect(eventos.some((e) => e.tipo === 'som' && e.nome === 'telefone')).toBe(true);
  });

  test('a Sala dos Fundos guarda, salva e devolve para a garagem', () => {
    const a = novo(9);
    por(a, a.planta.volta);
    expect(a.acaoDisponivel()?.id).toBe('portaAmarela');
    a.interagir();
    expect(a.aSalvo).toBe(true);
    por(a, v(200, -3));
    expect(tipos(a.interagir())).toEqual(['pista', 'mensagem', 'salvar']);
    por(a, v(200, 3.4));
    a.interagir();
    expect(a.jogador.pos).toEqual(a.planta.volta);
  });

  test('estado estragado vira um estado que dá para jogar', () => {
    for (const lixo of [null, 7, 'x', { onde: [1, 1, 2, 3], foto: [9], postos: 'sim', capturas: -4, pistas: [8, 'a'] }]) {
      const e = lerEstado6(lixo, criarRng(1));
      expect(new Set(e.onde).size).toBe(TOTAL_DE_OBJETOS);
      expect(new Set(e.foto).size).toBe(TOTAL_DE_OBJETOS);
      expect(e.postos).toEqual([false, false, false, false]);
      expect(e.capturas).toBe(0);
    }
    const a = novo(10);
    expect(lerEstado6(a.salvar())).toEqual(a.estado);
  });

  test('em dupla, o que o outro pôs no lugar vale para os dois', () => {
    const a = novo(11);
    const b = novo(12, a.salvar());
    b.maos = 2;
    b.colocar(b.estado.foto[2]!);
    a.maos = 2;
    a.juntar(b.salvar());
    expect(a.estado.postos[2]).toBe(true);
    expect(a.maos).toBeNull();
    a.juntar({ postos: [true, true, true, true], onde: 'lixo' });
    expect(a.resolvido).toBe(true);
    expect(a.entidade.modo).toBe('vencida');
  });
});
