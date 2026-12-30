import { describe, expect, test } from 'vitest';
import { PARTIDA } from '../src/core/config';
import { dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho, estaLivre } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { adiante, lerEstado8, lugarDe } from '../src/floors/softdream/estado';
import { AGUAS, CABANAS, PONTOS, RELOGIO, todosOsLugares } from '../src/floors/softdream/layout';
import { Andar8, SONO } from '../src/floors/softdream/regras';
import type { Evento } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };
const tipos = (eventos: Evento[]) => eventos.map((e) => e.tipo);
const novo = (semente = 1, salvo?: unknown) => new Andar8(criarRng(semente), salvo);
const por = (a: Andar8, pos: Vec2) => void (a.jogador = { ...a.jogador, pos, altura: 0, noAr: false });
const esperar = (a: Andar8, segundos: number, jeito: Partial<typeof parado> = {}): Evento[] =>
  Array.from({ length: Math.round(segundos / DT) }, () => a.atualizar(DT, { ...parado, ...jeito })).flat();
/** Ele para onde o teste mandar, caçando. */
const trazer = (a: Andar8, pos: Vec2): void => {
  esperar(a, PARTIDA.graca + 0.2);
  a.entidade = { ...criarEntidade(pos), modo: 'perseguindo', yaw: yawPara(pos, a.jogador.pos) };
};

/** Anda até o alvo como gente: corre quando ele vem e dá a volta quando ele está no caminho. */
function buscar(a: Andar8, alvo: Vec2, acao: string, limite = 90): boolean {
  const { capturas } = a.estado;
  let caminho: Vec2[] = [];
  for (let i = 0; i < limite / DT && a.estado.capturas === capturas; i++) {
    if (a.acaoDisponivel()?.id === acao) return true;
    if (a.acaoDisponivel()?.id === 'agua' && a.sono > 0.4) a.interagir();
    if (i % 12 === 0) caminho = acharCaminho(a.grade, a.jogador.pos, alvo) ?? [alvo];
    while (caminho.length > 1 && dist(a.jogador.pos, caminho[0]!) < 0.3) caminho.shift();
    a.mirar(yawPara(a.jogador.pos, caminho[0] ?? alvo), 0);
    a.atualizar(DT, { ...parado, frente: 1, correr: a.entidade.modo === 'perseguindo' });
  }
  return false;
}
/** Joga o andar inteiro só com o objetivo, o alvo e o botão da tela. */
function jogar(semente: number): { venceu: boolean; capturas: number; segundos: number } {
  const a = novo(semente);
  for (let voltas = 0; voltas < 60 && !a.resolvido; voltas++) {
    if (a.aSalvo) a.irPara('fora');
    const acao = a.estado.viu ? 'despertador' : 'relogio';
    if (!buscar(a, a.objetivo().linhas[0]!.alvo!, acao)) continue;
    const { capturas } = a.estado;
    for (let i = 0; i < 12 && a.acaoDisponivel()?.id === acao && a.estado.capturas === capturas; i++) {
      a.interagir();
      esperar(a, 0.35);
      if (acao === 'relogio') break;
    }
  }
  return { venceu: a.resolvido, capturas: a.estado.capturas, segundos: 0 };
}

describe('o mapa do andar 8', () => {
  test('tudo que importa se alcança a pé, com ele ou sem ele', () => {
    const a = novo();
    const pontos = [...todosOsLugares, ...AGUAS.map((x) => x.pos), ...CABANAS.map((c) => c.pos), RELOGIO.junto, PONTOS.lembranca, a.planta.saida, a.planta.volta, a.planta.juntoDoTelefone];
    for (const p of pontos) expect(dist(acharCaminho(a.grade, PONTOS.nascimento, p)!.at(-1)!, p), JSON.stringify(p)).toBeLessThan(1.3);
    for (const p of [PONTOS.nascimento, PONTOS.espera, a.planta.volta, a.planta.reserva, a.planta.saida, RELOGIO.junto, ...CABANAS.map((c) => c.pos)]) expect(estaLivre(a.grade, p), JSON.stringify(p)).toBe(true);
    for (const p of todosOsLugares) expect(dist(acharCaminho(a.gradeDela, PONTOS.espera, p)!.at(-1)!, p)).toBeLessThan(1.6);
    for (const c of CABANAS) expect(estaLivre(a.gradeDela, c.pos)).toBe(false);
  });

  test('de cada ponto o botão certo aparece', () => {
    const a = novo(2);
    const acao = (p: Vec2): string | undefined => (por(a, acharCaminho(a.grade, PONTOS.nascimento, p)!.at(-1)!), a.acaoDisponivel()?.id);
    a.estado.marca.forEach((_, i) => expect(acao(lugarDe(a.estado, i).pos)).toBe('despertador'));
    for (const x of AGUAS) expect(acao(x.pos)).toBe('agua');
    expect(acao(RELOGIO.junto)).toBe('relogio');
    expect(acao(a.planta.juntoDoTelefone)).toBe('telefone');
    expect(acao(a.planta.volta)).toBe('portaAmarela');
    expect(acao(PONTOS.lembranca)).toBe('lembranca');
    expect(acao(a.planta.saida)).toBe('porta');
  });

  test('a foto mostra que a lua do móbile é um olho', () => {
    const a = novo();
    por(a, v(12, -17));
    a.mirar(yawPara(a.jogador.pos, PONTOS.olho), 0);
    expect(a.fotografar().aviso).toContain('lua');
  });
});

describe('os despertadores', () => {
  test('nenhum começa certo, e todos chegam à hora em no máximo seis toques', () => {
    for (let s = 1; s < 40; s++) {
      const a = novo(s);
      expect(a.estado.hora).toBeGreaterThanOrEqual(1);
      expect(a.estado.hora).toBeLessThanOrEqual(12);
      a.estado.marca.forEach((_, i) => {
        let toques = 0;
        while (a.adiantar(i).length && a.estado.marca[i] !== a.estado.hora) toques++;
        expect(toques + 1).toBeGreaterThanOrEqual(3);
        expect(toques + 1).toBeLessThanOrEqual(6);
      });
      expect(a.resolvido).toBe(true);
    }
    expect(adiante(12)).toBe(1);
  });

  test('certo, ele trava e chama; o terceiro resolve e a porta abre', () => {
    const a = novo(3);
    a.estado.marca = [11, 11, 11].map(() => adiante(a.estado.hora, 11));
    expect(tipos(a.adiantar(0))).toContain('salvar');
    expect(a.ativa).toBe(true);
    expect(a.adiantar(0)).toEqual([]);
    a.adiantar(1);
    expect(tipos(a.adiantar(2))).toContain('resolvido');
    expect(a.entidade.modo).toBe('vencida');
    por(a, a.planta.saida);
    expect(tipos(a.interagir())).toEqual(['andarConcluido']);
  });

  test('jogando só pelo que a tela mostra, o andar sempre acaba', () => {
    for (let s = 1; s <= 8; s++) {
      const r = jogar(s);
      expect(r.venceu, `semente ${s}: ${JSON.stringify(r)}`).toBe(true);
      expect(r.capturas, `semente ${s}`).toBeLessThan(8);
    }
  });
});

describe('o sono', () => {
  test('perto dele a tela fecha; fechou de vez, pegou', () => {
    const a = novo(4);
    por(a, v(0, 20));
    trazer(a, v(0, 18));
    const eventos = esperar(a, 2.6);
    expect(a.sono).toBeGreaterThan(0.45);
    expect(eventos.some((e) => e.tipo === 'mensagem' && e.texto.includes('pálpebras'))).toBe(true);
    expect(a.estado.capturas).toBe(0);
    expect(tipos(esperar(a, 3))).toContain('capturado');
    expect(a.estado.capturas).toBe(1);
    expect(a.sono).toBe(0);
  });

  test('encostar não pega na hora, e ele nunca dá bote', () => {
    const a = novo(5);
    por(a, v(0, 20));
    trazer(a, v(0, 19.4));
    expect(tipos(esperar(a, 1))).not.toContain('capturado');
    expect(a.entidade.investida).toBe(0);
  });

  test('parede no meio, distância e água fria mandam o sono embora', () => {
    const parede = novo(6);
    por(parede, v(1.5, 5));
    trazer(parede, v(4, 5));
    expect(parede.embala).toBe(false);
    const agua = novo(7);
    por(agua, AGUAS[0]!.pos);
    esperar(agua, 0.1);
    agua.sono = 0.8;
    expect(agua.acaoDisponivel()?.id).toBe('agua');
    agua.interagir();
    expect(agua.sono).toBe(0);
    expect(agua.acaoDisponivel()?.id).not.toBe('agua');
    agua.entidade = { ...criarEntidade(v(6.7, 18.5)), modo: 'perseguindo' };
    esperar(agua, SONO.desperto - 1);
    expect(agua.sono).toBe(0);
  });

  test('agachado na cabana de lençol ele não acha você', () => {
    const a = novo(8);
    por(a, CABANAS[0]!.pos);
    esperar(a, PARTIDA.graca + 0.5, { agachar: true });
    a.entidade = { ...criarEntidade(v(-10.8, 11)), modo: 'rondando', yaw: Math.PI / 2 };
    expect(a.escondido).toBe(true);
    esperar(a, 6, { agachar: true });
    expect(a.estado.capturas).toBe(0);
    expect(a.sono).toBeLessThan(0.3);
  });
});

describe('o que é igual nos outros andares', () => {
  test('ele acorda sozinho; estado estragado vira um que dá para jogar', () => {
    expect(tipos(esperar(novo(9), PARTIDA.surgeAposSegundos + 1))).toContain('entidadeSurgiu');
    for (const lixo of [null, 7, { hora: 99 }, { hora: 3, marca: [3, 'x', 2] }, { hora: 0, marca: [1, 1, 1], lugares: [4, 0, 0] }, { marca: [5, 5, 5], capturas: -3 }]) {
      const e = lerEstado8(lixo, criarRng(1));
      expect(e.marca).toHaveLength(3);
      e.marca.forEach((m) => expect(m).not.toBe(e.hora));
      e.lugares.forEach((l) => expect([0, 1]).toContain(l));
      expect(e.capturas).toBe(0);
    }
    const a = novo(10);
    expect(lerEstado8(a.salvar())).toEqual(a.estado);
  });

  test('em dupla, o que o outro acertou aparece aqui e não destrava', () => {
    const a = novo(11);
    const b = novo(12, a.salvar());
    expect(b.estado).toEqual(a.estado);
    while (b.estado.marca[0] !== b.estado.hora) b.adiantar(0);
    a.porVivo(b.vivo());
    expect(a.estado.marca[0]).toBe(a.estado.hora);
    a.porVivo([adiante(a.estado.hora), 1, 1]);
    expect(a.estado.marca[0]).toBe(a.estado.hora);
    a.porVivo('lixo');
    a.porVivo([99, 'a', null]);
    a.juntar({ hora: adiante(a.estado.hora), marca: [1, 1, 1] });
    expect(a.resolvido).toBe(false);
    const { hora } = a.estado;
    a.juntar({ hora, viu: true, marca: [hora, hora, hora] });
    expect(a.estado.viu).toBe(true);
    expect(a.resolvido).toBe(true);
    expect(a.entidade.modo).toBe('vencida');
  });
});
