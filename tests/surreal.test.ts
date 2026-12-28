import { describe, expect, test } from 'vitest';
import { temLinhaDeVisao } from '../src/core/colisao';
import { PARTIDA } from '../src/core/config';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho, estaLivre } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { lerEstado7, PASSOS } from '../src/floors/surreal/estado';
import { CADEIRAS, CAIXAS_FIXAS, CAMINHO_DA_LUZ, CAVALETES, ESPELHOS, PONTOS, rumoDe } from '../src/floors/surreal/layout';
import { TELAS } from '../src/floors/surreal/recados';
import { Andar7, OLHAR } from '../src/floors/surreal/regras';
import type { Evento } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };
const tipos = (eventos: Evento[]) => eventos.map((e) => e.tipo);
const novo = (semente = 1, salvo?: unknown) => new Andar7(criarRng(semente), salvo);
const por = (a: Andar7, pos: Vec2) => void (a.jogador = { ...a.jogador, pos, altura: 0, noAr: false });
const esperar = (a: Andar7, segundos: number, jeito: Partial<typeof parado> = {}): Evento[] =>
  Array.from({ length: Math.round(segundos / DT) }, () => a.atualizar(DT, { ...parado, ...jeito })).flat();
/** Só o cone importa: ela fica parada olhando para `alvo`. */
const encarar = (a: Andar7, pos: Vec2, alvo: Vec2): void => {
  esperar(a, PARTIDA.graca + 0.2);
  a.entidade = { ...criarEntidade(pos), modo: 'rondando', yaw: yawPara(pos, alvo) };
};

function buscar(a: Andar7, alvo: Vec2, limite = 90): boolean {
  const { capturas } = a.estado;
  let caminho: Vec2[] = [];
  for (let i = 0; i < limite / DT && a.estado.capturas === capturas; i++) {
    if (a.acaoDisponivel()?.id === 'espelho' && dist(a.jogador.pos, alvo) < 2.2) return true;
    if (i % 12 === 0) caminho = acharCaminho(a.grade, a.jogador.pos, alvo) ?? [alvo];
    while (caminho.length > 1 && dist(a.jogador.pos, caminho[0]!) < 0.3) caminho.shift();
    a.mirar(yawPara(a.jogador.pos, caminho[0] ?? alvo), 0);
    a.atualizar(DT, { ...parado, frente: 1, correr: a.entidade.modo === 'perseguindo' });
  }
  return false;
}
/** Joga o andar inteiro só com o objetivo, o alvo e o botão da tela. */
function jogar(semente: number): { venceu: boolean; capturas: number; voltas: number } {
  const a = novo(semente);
  let voltas = 0;
  for (; voltas < 60 && !a.resolvido; voltas++) {
    if (a.aSalvo) a.irPara('fora');
    const alvo = a.objetivo().linhas.find((l) => l.alvo)!.alvo!;
    if (!buscar(a, alvo)) continue;
    for (let i = 0; i < PASSOS && a.acaoDisponivel()?.id === 'espelho'; i++) {
      a.interagir();
      esperar(a, 0.4);
    }
  }
  return { venceu: a.resolvido, capturas: a.estado.capturas, voltas };
}

describe('o campo do andar 7', () => {
  test('tudo que importa se alcança a pé, com ele ou sem ele', () => {
    const a = novo();
    const pontos = [...ESPELHOS.map((e) => e.pos), ...CADEIRAS.map((c) => c.pos), PONTOS.lembranca, PONTOS.saida, a.planta.volta, a.planta.juntoDoTelefone, v(3, -16.5), v(-3, -16.5)];
    for (const p of pontos) expect(dist(acharCaminho(a.grade, PONTOS.nascimento, p)!.at(-1)!, p), JSON.stringify(p)).toBeLessThan(1.6);
    for (const p of [PONTOS.nascimento, PONTOS.espera, a.planta.volta, a.planta.reserva, PONTOS.saida]) expect(estaLivre(a.grade, p), JSON.stringify(p)).toBe(true);
    for (const e of ESPELHOS) expect(acharCaminho(a.gradeDela, PONTOS.espera, v(e.pos.x, e.pos.z + 1.2))).not.toBeNull();
    expect(TELAS).toHaveLength(CAVALETES.length);
  });

  test('a luz passa livre de um espelho ao outro, e a seta aponta para lá', () => {
    CAMINHO_DA_LUZ.slice(1).forEach((p, i) => {
      const de = CAMINHO_DA_LUZ[i]!;
      // Tira as pontas: o próprio espelho e a janela barram.
      const d = dist(de, p);
      const perto = (q: Vec2, r: Vec2): Vec2 => v(q.x + ((r.x - q.x) * 1.3) / d, q.z + ((r.z - q.z) * 1.3) / d);
      expect(temLinhaDeVisao(perto(de, p), perto(p, de), CAIXAS_FIXAS), `trecho ${i}`).toBe(true);
      if (i > 0) expect(Math.abs(diferencaAngular(rumoDe(ESPELHOS[i - 1]!.certo), yawPara(de, p)))).toBeLessThan(0.01);
    });
  });

  test('a foto mostra quem está atrás da porta que flutua', () => {
    const a = novo();
    a.mirar(yawPara(PONTOS.nascimento, PONTOS.olho), 0);
    expect(a.fotografar().aviso).toContain('olho');
  });
});

describe('os espelhos', () => {
  test('nenhum começa certo, e todo espelho chega ao certo em menos de uma volta', () => {
    for (let s = 1; s < 40; s++) {
      const a = novo(s);
      ESPELHOS.forEach((e, i) => {
        expect(a.estado.giros[i]).not.toBe(e.certo);
        let voltas = 0;
        while (a.estado.giros[i] !== e.certo && voltas++ < PASSOS) a.girar(i);
        expect(voltas).toBeLessThan(PASSOS);
      });
      expect(a.resolvido).toBe(true);
    }
  });

  test('certo, o espelho trava; o terceiro resolve e a porta desce', () => {
    const a = novo(2);
    a.estado.giros = ESPELHOS.map((e) => (e.certo + PASSOS - 1) % PASSOS);
    expect(tipos(a.girar(0))).toContain('salvar');
    expect(a.girar(0)).toEqual([]);
    a.girar(1);
    expect(tipos(a.girar(2))).toContain('resolvido');
    expect(a.entidade.modo).toBe('vencida');
    expect(a.objetivo().linhas[0]!.alvo).toEqual(PONTOS.saida);
    por(a, v(0, 8));
    expect(tipos(a.interagir())).toEqual(['andarConcluido']);
  });

  test('jogando só pelo que a tela mostra, o andar sempre acaba', () => {
    for (let s = 1; s <= 8; s++) {
      const r = jogar(s);
      expect(r.venceu, `semente ${s}: ${JSON.stringify(r)}`).toBe(true);
      expect(r.capturas).toBeLessThan(12);
    }
  });
});

describe('o olhar', () => {
  test('prende por um segundo e meio, e depois dá descanso', () => {
    const a = novo(3);
    por(a, v(0, 20));
    encarar(a, v(0, 12), v(0, 20));
    const eventos = esperar(a, OLHAR.demora + 0.1);
    expect(eventos.some((e) => e.tipo === 'som' && e.nome === 'olhar')).toBe(true);
    const { pos } = a.jogador;
    const dele = a.entidade.pos;
    esperar(a, 0.8, { frente: 1 });
    expect(a.jogador.pos).toEqual(pos);
    expect(dist(a.entidade.pos, dele)).toBeLessThan(0.2);
    esperar(a, 0.8, { frente: 1 });
    expect(a.parado).toBe(0);
    a.entidade = { ...criarEntidade(v(0, 12)), modo: 'rondando', yaw: Math.PI };
    expect(esperar(a, 1).some((e) => e.tipo === 'som' && e.nome === 'olhar')).toBe(false);
  });

  test('fora do cone, atrás da casa ou embaixo da cadeira, ele não alcança', () => {
    const a = novo(4);
    por(a, v(0, 20));
    encarar(a, v(0, 12), v(10, 12));
    expect(a.noOlhar(a.jogador.pos)).toBe(false);
    expect(a.noOlhar(v(8, 12))).toBe(true);
    expect(a.noOlhar(v(12, 12))).toBe(false);
    const casa = novo(5);
    casa.entidade = { ...criarEntidade(v(-9, -16)), modo: 'rondando', yaw: yawPara(v(-9, -16), v(-3, -16)) };
    expect(casa.noOlhar(v(-3, -16))).toBe(false);
    const toca = novo(6);
    por(toca, CADEIRAS[0]!.pos);
    esperar(toca, PARTIDA.graca + 0.3, { agachar: true });
    const { x, z } = CADEIRAS[0]!.pos;
    toca.entidade = { ...criarEntidade(v(x + 6, z)), modo: 'rondando', yaw: Math.PI / 2 };
    expect(toca.escondido).toBe(true);
    expect(esperar(toca, 1.2, { agachar: true }).some((e) => e.tipo === 'som' && e.nome === 'olhar')).toBe(false);
  });

  test('dentro da casa ele desiste, e não trava na porta', () => {
    const a = novo(7);
    por(a, v(3, -16.5));
    esperar(a, PARTIDA.graca + 0.3);
    a.entidade = { ...criarEntidade(v(0, -5)), modo: 'perseguindo', yaw: 0 };
    let maior = 0;
    for (let i = 0; i < 25; i++) {
      esperar(a, 1);
      maior = Math.max(maior, dist(a.entidade.pos, v(0, -5)));
    }
    expect(a.estado.capturas).toBe(0);
    expect(maior).toBeGreaterThan(6);
  });
});

describe('o que é igual nos outros andares', () => {
  test('ele acorda sozinho; estado estragado vira um que dá para jogar', () => {
    expect(tipos(esperar(novo(8), PARTIDA.surgeAposSegundos + 1))).toContain('entidadeSurgiu');
    for (const lixo of [null, 7, { giros: [9, 1, 1] }, { giros: [1, 2] }, { giros: 'x', capturas: -3 }]) {
      const e = lerEstado7(lixo, criarRng(1));
      expect(e.giros).toHaveLength(3);
      e.giros.forEach((g, i) => expect(g).not.toBe(ESPELHOS[i]!.certo));
      expect(e.capturas).toBe(0);
    }
    const a = novo(9);
    expect(lerEstado7(a.salvar())).toEqual(a.estado);
  });

  test('em dupla, o giro do outro aparece aqui e o que travou não destrava', () => {
    const a = novo(10);
    const b = novo(11, a.salvar());
    while (b.girar(0).length && b.estado.giros[0] !== ESPELHOS[0].certo);
    a.porVivo(b.vivo());
    expect(a.estado.giros[0]).toBe(ESPELHOS[0].certo);
    a.porVivo([0 + ((ESPELHOS[0].certo + 1) % PASSOS), 1, 1]);
    expect(a.estado.giros[0]).toBe(ESPELHOS[0].certo);
    a.porVivo('lixo');
    a.porVivo([99, 'a', null]);
    a.juntar({ giros: ESPELHOS.map((e) => e.certo) });
    expect(a.resolvido).toBe(true);
    expect(a.entidade.modo).toBe('vencida');
  });
});
