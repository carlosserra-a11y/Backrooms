import { describe, expect, test } from 'vitest';
import { estadoNovo } from '../src/app/nivel';
import { criarRng } from '../src/core/rng';
import { v, dist } from '../src/core/math';
import { criarEntidade } from '../src/entity/entidade';
import { Andar1 } from '../src/floors/dreamcore/regras';
import { Andar2 } from '../src/floors/backroom/regras';
import { Andar3 } from '../src/floors/poolroom/regras';
import { Andar4 } from '../src/floors/liminal/regras';
import { Andar5 } from '../src/floors/kidcore/regras';
import { Andar6 } from '../src/floors/nostalgia/regras';
import { Andar8 } from '../src/floors/softdream/regras';
import { Andar7 } from '../src/floors/surreal/regras';
import type { AndarSim, Evento } from '../src/floors/tipos';
import { criarDupla, lerEntidade } from '../src/rede/dupla';
import { lerMensagem, limparCodigo, type Mensagem } from '../src/rede/ligacao';

const PARADO = { frente: 0, lado: 0, correr: false, agachar: false };
const FABRICAS = {
  dreamcore: (s: unknown, n: number) => new Andar1(criarRng(n), s),
  backroom: (s: unknown, n: number) => new Andar2(criarRng(n), s),
  poolroom: (s: unknown, n: number) => new Andar3(criarRng(n), s),
  liminal: (s: unknown, n: number) => new Andar4(criarRng(n), s),
  kidcore: (s: unknown, n: number) => new Andar5(criarRng(n), s),
  nostalgia: (s: unknown, n: number) => new Andar6(criarRng(n), s),
  surreal: (s: unknown, n: number) => new Andar7(criarRng(n), s),
  softdream: (s: unknown, n: number) => new Andar8(criarRng(n), s),
} as const;
type Id = keyof typeof FABRICAS;
const IDS = Object.keys(FABRICAS) as Id[];

/** Dois aparelhos de mentira, com atraso de alguns quadros entre um e outro. */
function doisAparelhos<K extends Id>(id: K, extra: object = {}, atraso = 6) {
  const salvo = { ...JSON.parse(JSON.stringify(estadoNovo(id))), ...extra };
  const fila: { em: number; para: 0 | 1; m: Mensagem }[] = [];
  let agora = 0;
  const lado = (i: 0 | 1) => {
    const sim = FABRICAS[id](structuredClone(salvo), 5 + i) as ReturnType<(typeof FABRICAS)[K]>;
    const dupla = criarDupla(i === 0, (m) => fila.push({ em: agora + atraso, para: i === 0 ? 1 : 0, m: JSON.parse(JSON.stringify(m)) }));
    return { sim: sim as ReturnType<(typeof FABRICAS)[K]> & AndarSim, dupla, eventos: [] as Evento[], parado: false };
  };
  const lados = [lado(0), lado(1)] as const;
  for (const l of lados) l.dupla.sair(1);
  for (const l of lados) l.dupla.entrar(l.sim);
  const passar = (segundos: number, cada?: () => void): void => {
    for (let k = 0; k < segundos * 60; k++) {
      agora++;
      while (fila.length && fila[0]!.em <= agora) {
        const { para, m } = fila.shift()!;
        lados[para].eventos.push(...lados[para].dupla.receber(m));
      }
      for (const l of lados) {
        if (!l.parado) {
          const antes = l.sim.entidade;
          const e = l.sim.atualizar(1 / 60, PARADO);
          l.dupla.depois(1 / 60, antes, e);
          l.eventos.push(...e);
        }
        l.dupla.pulso(1 / 60, l.parado);
      }
      cada?.();
    }
  };
  const agir = (i: 0 | 1, acao: () => Evento[]): Evento[] => {
    const antes = lados[i].sim.entidade;
    const e = acao();
    lados[i].dupla.agiu(antes, e);
    return e;
  };
  return { a: lados[0], b: lados[1], passar, agir };
}

describe('código da sala e mensagens', () => {
  test('aceita o código digitado de qualquer jeito', () => {
    expect(limparCodigo(' ab-c 23 ')).toBe('ABC23');
    expect(limparCodigo('<script>')).toBe('SCRPT');
    expect(limparCodigo('')).toBe('');
  });
  test('o que não é mensagem é jogado fora', () => {
    for (const lixo of [null, 7, '', '[]', '{}', '{"t":1}', '{', 'null', `{"t":"p","x":"${'a'.repeat(30_000)}"}`]) expect(lerMensagem(lixo)).toBeNull();
    expect(lerMensagem('{"t":"p"}')).toEqual({ t: 'p' });
  });
  test('entidade adulterada não entra', () => {
    for (const e of [null, {}, { m: 1 }, { m: 99, p: [0, 0] }, { m: 1, p: [NaN, 0] }, { m: 1, p: [1e9, 0] }, { m: '__proto__', p: [0, 0] }]) expect(lerEntidade(e)).toBeNull();
    expect(lerEntidade({ m: 1, p: [1, 2], s: ['x', null] })).toMatchObject({ modo: 'rondando', pos: { x: 1, z: 2 }, semContato: 0, paradaPor: 0 });
  });
});

describe.each(IDS)('dupla no andar %s', (id) => {
  test('os dois se veem e o chefe tem um dono só', () => {
    const { a, b, passar } = doisAparelhos(id);
    passar(1);
    expect(a.dupla.parceiro).not.toBeNull();
    expect(dist(b.dupla.parceiro!.jogador.pos, a.sim.jogador.pos)).toBeLessThan(0.1);
    expect(a.dupla.mandoNoChefe).not.toBe(b.dupla.mandoNoChefe);
  });

  test('o chefe está no mesmo lugar nos dois aparelhos', () => {
    const { a, b, passar } = doisAparelhos(id, { temCamera: true, entidadeAtiva: true });
    passar(3);
    let maior = 0;
    let vivos = 0;
    passar(20, () => {
      if (a.sim.entidade.modo === 'ausente' || b.sim.entidade.modo === 'ausente') return;
      vivos++;
      const d = dist(a.sim.entidade.pos, b.sim.entidade.pos);
      // Na hora em que ele volta para longe há uns quadros de diferença.
      if (d < 4) maior = Math.max(maior, d);
      else vivos--;
    });
    expect(vivos).toBeGreaterThan(900);
    expect(maior).toBeLessThan(2.5);
  }, 30_000);

  test('mensagem estranha não derruba nem estraga o andar', () => {
    const { a, passar } = doisAparelhos(id);
    passar(0.5);
    const antes = JSON.stringify(a.sim.salvar());
    for (const lixo of [null, 7, 'x', [], {}, { luzes: 9 }, { __proto__: { resolvido: true } }]) {
      expect(() => a.dupla.receber({ t: 'estado', s: 1, o: lixo, v: Infinity, x: lixo })).not.toThrow();
      expect(() => a.dupla.receber({ t: 'p', s: 1, p: lixo, e: lixo, f: lixo, h: lixo, n: lixo })).not.toThrow();
      expect(() => a.dupla.receber({ t: 'dono', s: 1, n: 1, e: lixo })).not.toThrow();
    }
    expect(JSON.stringify(a.sim.salvar())).toBe(antes);
    passar(0.5);
  });

  test('mensagem do andar anterior é ignorada', () => {
    const { a } = doisAparelhos(id);
    expect(a.dupla.receber({ t: 'p', s: 0, p: [1, 1, 0, 0, 0, 0] })).toEqual([]);
    expect(a.dupla.parceiro).toBeNull();
  });
});

describe('o progresso dos dois se soma', () => {
  test('andar 1: câmera, luzes e portas; vencer vale para os dois', () => {
    const { a, b, passar, agir } = doisAparelhos('dreamcore');
    passar(0.3);
    a.sim.temCamera = true;
    agir(0, () => a.sim.acender(0));
    agir(1, () => b.sim.acender(1));
    passar(0.5);
    expect(b.sim.temCamera).toBe(true);
    expect([a.sim.luzes, b.sim.luzes]).toEqual([[true, true, false], [true, true, false]]);
    agir(1, () => b.sim.alternarPortaDaCasa(2));
    passar(0.5);
    expect(a.sim.portas[2]).toBe(true);
    agir(0, () => a.sim.alternarPortaDaCasa(2));
    passar(0.5);
    expect(b.sim.portas[2]).toBe(false);
    a.sim.resolvido = true;
    agir(0, () => [{ tipo: 'salvar' }]);
    passar(0.5);
    expect(b.sim.resolvido).toBe(true);
    expect(b.sim.entidade.modo).toBe('vencida');
    expect(b.eventos.some((e) => e.tipo === 'resolvido')).toBe(true);
  });

  test('andar 2: a mesma ordem nos dois; acertar e errar valem para ambos', () => {
    const { a, b, passar, agir } = doisAparelhos('backroom');
    expect(a.sim.estado.ordem).toEqual(b.sim.estado.ordem);
    const [p, s, t] = a.sim.estado.ordem as [number, number, number];
    passar(0.3);
    agir(0, () => a.sim.desligar(p));
    passar(0.5);
    expect(b.sim.estado.desligados).toBe(1);
    agir(1, () => b.sim.desligar(t));
    passar(0.5);
    expect([a.sim.estado.desligados, b.sim.estado.desligados]).toEqual([0, 0]);
    agir(1, () => b.sim.desligar(p));
    passar(0.5);
    agir(0, () => a.sim.desligar(s));
    passar(0.5);
    agir(1, () => b.sim.desligar(t));
    passar(0.5);
    expect([a.sim.resolvido, b.sim.resolvido]).toEqual([true, true]);
  });

  test('andar 3: drenos somam', () => {
    const { a, b, passar, agir } = doisAparelhos('poolroom');
    passar(0.3);
    agir(0, () => a.sim.abrir(0));
    agir(1, () => b.sim.abrir(1));
    passar(0.5);
    expect([a.sim.secos, b.sim.secos]).toEqual([[true, true, false], [true, true, false]]);
    agir(1, () => b.sim.abrir(2));
    passar(0.5);
    expect(a.sim.resolvido).toBe(true);
  });

  test('andar 4: fotos de lados diferentes somam, e basta um olhar para ele parar', () => {
    const { a, b, passar } = doisAparelhos('liminal');
    a.sim.juntar({ lados: [0] });
    a.sim.juntar({ lados: [0.1, 2] });
    expect(a.sim.estado.lados).toEqual([0, 2]);
    a.sim.juntar({ lados: [4] });
    expect(a.sim.resolvido).toBe(true);
    b.sim.entidade = { ...criarEntidade(v(b.sim.jogador.pos.x, b.sim.jogador.pos.z + 9)), modo: 'rondando' };
    b.sim.parceiro = { pos: v(0, 0), vendo: true };
    const { pos } = b.sim.entidade;
    b.sim.atualizar(1 / 60, PARADO);
    expect(b.sim.entidade.pos).toEqual(pos);
    passar(0.1);
  });

  test('andar 5: balões somam na mesma ordem', () => {
    const { a, b, passar, agir } = doisAparelhos('kidcore');
    expect(a.sim.estado.lugares).toEqual(b.sim.estado.lugares);
    passar(0.3);
    a.sim.estado.ordem.forEach((cor, i) => {
      const lado = i % 2 ? b : a;
      agir(i % 2 ? 1 : 0, () => lado.sim.estourar(cor));
      passar(0.5);
    });
    expect([a.sim.resolvido, b.sim.resolvido]).toEqual([true, true]);
  });
});

test('o chefe passa a obedecer a quem está mais perto, e não persegue quem pausou', () => {
  const { a, b, passar } = doisAparelhos('backroom');
  passar(0.5);
  const perto = b.sim.jogador.pos;
  a.sim.jogador = { ...a.sim.jogador, pos: v(perto.x, perto.z) };
  for (const l of [a, b]) l.sim.entidade = { ...criarEntidade(v(perto.x + 6, perto.z)), modo: 'rondando' };
  // O parceiro parado perto dele não vira alvo.
  b.parado = true;
  passar(1);
  expect(a.dupla.mandoNoChefe).toBe(true);
  // Quem mandava pausou: o outro assume.
  b.parado = false;
  a.parado = true;
  passar(1);
  expect(b.dupla.mandoNoChefe).toBe(true);
  expect(a.dupla.mandoNoChefe).toBe(false);
});

test('a hora do andar é a do aparelho mais adiantado', () => {
  const { a, b, passar } = doisAparelhos('dreamcore');
  a.sim.hora = 300;
  passar(0.3);
  expect(b.dupla.hora).toBe(300);
});
