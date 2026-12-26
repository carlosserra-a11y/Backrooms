import { describe, expect, test } from 'vitest';
import { PARTIDA } from '../src/core/config';
import { temLinhaDeVisao } from '../src/core/colisao';
import { dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { ANGULO_ENTRE_FOTOS, ehLadoNovo, lerEstado4, separacao } from '../src/floors/liminal/estado';
import { CAIXAS_FIXAS, chaoEm, ESCADA, MAPA, PONTOS, QUADRADO, quadrados } from '../src/floors/liminal/layout';
import { estaVisto } from '../src/floors/liminal/passageiro';
import { Andar4, LUZ } from '../src/floors/liminal/regras';
import { nomeDoLado } from '../src/floors/liminal/textos';
import type { Evento } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };
type Jeito = Partial<typeof parado>;
const tipos = (eventos: Evento[]) => eventos.map((e) => e.tipo);
const novo = (semente = 1, salvo?: unknown) => new Andar4(criarRng(semente), salvo);
const por = (a: Andar4, pos: Vec2, olhando?: Vec2) => void (a.jogador = { ...a.jogador, pos, altura: chaoEm(pos), yaw: olhando ? yawPara(pos, olhando) : a.jogador.yaw });
const esperar = (a: Andar4, segundos: number, jeito: Jeito = {}): Evento[] =>
  Array.from({ length: Math.round(segundos / DT) }, () => a.atualizar(DT, { ...parado, ...jeito })).flat();

/** Ele no meio do átrio aberto, o jogador ao sul, já sem carência. */
function cena(metros = 6, semente = 1): Andar4 {
  const a = novo(semente);
  esperar(a, 0.1);
  a.estado.entidadeAtiva = true;
  a.entidade = { ...criarEntidade(v(-6, 2)), modo: 'rondando' };
  por(a, v(-6, 2 + metros), a.entidade.pos);
  return a;
}

function irAte(a: Andar4, alvo: Vec2, perto = 0.5, jeito: Jeito = {}): Evento[] {
  const eventos: Evento[] = [];
  const capturas = a.estado.capturas;
  let caminho: Vec2[] = [];
  for (let i = 0; i < 90 / DT && dist(a.jogador.pos, alvo) > perto && a.estado.capturas === capturas; i++) {
    if (i % 15 === 0) caminho = acharCaminho(a.grade, a.jogador.pos, alvo) ?? [alvo];
    while (caminho.length > 1 && dist(a.jogador.pos, caminho[0]!) < 0.3) caminho.shift();
    a.mirar(yawPara(a.jogador.pos, caminho[0] ?? alvo), 0);
    eventos.push(...a.atualizar(DT, { ...parado, frente: 1, ...jeito }));
  }
  return eventos;
}

describe('planta do andar 4', () => {
  test('as linhas têm a mesma largura e a borda é toda parede', () => {
    for (const linha of MAPA) expect(linha).toHaveLength(MAPA[0].length);
    for (const linha of MAPA) expect(linha).toMatch(/^#.*#$/);
    expect(MAPA[0]).toMatch(/^#+$/);
    expect(MAPA.at(-1)).toMatch(/^#+$/);
  });

  test('tudo que importa tem caminho a pé, e todo canto tem mais de uma saída', () => {
    const a = novo();
    const lugares = [v(6, -19.5), v(6, -22.5), v(-3, -15), PONTOS.peDaEscada, v(PONTOS.lembranca.x - 1.2, PONTOS.lembranca.z), v(PONTOS.telefone.x, 20), v(-26, 1), v(-27, -11), v(20, 10), ...PONTOS.mapas.map((m) => v(m.x, m.z - 1))];
    for (const p of lugares) expect(a.alcanca(PONTOS.nascimento, p), JSON.stringify(p)).toBe(true);
    // Fechar qualquer passagem do átrio não isola o gramado, a estação nem o parquinho: sempre dá para fugir.
    for (const de of [v(20, 10), v(-26, 1), v(0, -15)]) expect(a.alcanca(de, PONTOS.nascimento)).toBe(true);
  });

  test('a escada do muro sobe até a porta amarela, só O Passageiro não', () => {
    const a = novo();
    por(a, PONTOS.peDaEscada);
    for (const p of [v(-9, -27), v(-4, -27)]) {
      for (let i = 0; i < 8 / DT && dist(a.jogador.pos, p) > 0.4; i++) {
        a.mirar(yawPara(a.jogador.pos, p), 0);
        a.atualizar(DT, { ...parado, frente: 1 });
      }
    }
    expect(a.jogador.altura).toBeCloseTo(ESCADA.topo, 1);
    expect(a.acaoDisponivel()?.id).toBe('portaAmarela');
    a.interagir();
    expect(a.aSalvo).toBe(true);
    for (const p of quadrados('eA')) {
      const fim = acharCaminho(a.gradeDele, v(0, -15), p.centro)?.at(-1);
      expect(fim && fim.x > ESCADA.x0 && fim.x < ESCADA.x2 && fim.z < ESCADA.z1).toBeFalsy();
    }
  });
});

describe('O Passageiro', () => {
  test('olhado não mexe um dedo; de costas, vem', () => {
    const a = cena(8);
    const { pos } = a.entidade;
    esperar(a, 5);
    expect(a.visto).toBe(true);
    expect(a.entidade.pos).toEqual(pos);
    a.mirar(a.jogador.yaw + Math.PI, 0);
    esperar(a, 1.5);
    expect(dist(a.entidade.pos, a.jogador.pos)).toBeLessThan(5.5);
  });

  test('um ombro à mostra já conta; atrás do pilar inteiro, não', () => {
    const pilar = quadrados('P')[0]!.centro;
    const olhar = { pos: v(pilar.x, pilar.z + 4), yaw: 0, meio: 0.8 };
    expect(estaVisto(olhar, v(pilar.x, pilar.z - 1.2), CAIXAS_FIXAS)).toBe(false);
    expect(estaVisto(olhar, v(pilar.x + 1.2, pilar.z - 1.2), CAIXAS_FIXAS)).toBe(true);
  });

  test('na 3ª pessoa vale de onde a câmera vê', () => {
    const a = cena(3);
    // De costas para ele, mas com a câmera recuada para trás dele: aparece na tela.
    a.mirar(a.jogador.yaw + Math.PI, 0);
    a.enxergarDe(v(a.jogador.pos.x, a.jogador.pos.z - 5), 0.8);
    a.atualizar(DT, parado);
    expect(a.visto).toBe(true);
  });

  test('pega quem não olha, e a captura não tira nenhuma foto', () => {
    const a = cena(6);
    a.estado.lados = [2];
    a.mirar(a.jogador.yaw + Math.PI, 0);
    expect(tipos(esperar(a, 4))).toContain('capturado');
    expect(a.estado.lados).toEqual([2]);
    expect(a.jogador.pos).toEqual(PONTOS.nascimento);
    expect(dist(a.entidade.pos, a.jogador.pos)).toBeGreaterThan(12);
  });

  test('nunca surge à vista, por muitas sementes', () => {
    for (let s = 0; s < 40; s++) {
      const a = novo(s, { entidadeAtiva: true });
      expect(temLinhaDeVisao(a.jogador.pos, a.entidade.pos, CAIXAS_FIXAS)).toBe(false);
      expect(acharCaminho(a.gradeDele, a.entidade.pos, a.jogador.pos)).not.toBeNull();
    }
  });

  test('encarar demais avisa, derruba a luz por um instante e ele anda', () => {
    const a = cena(9);
    const { pos } = a.entidade;
    const antes = esperar(a, LUZ.aguenta + 0.2);
    expect(a.falhando).toBe(true);
    expect(antes.some((e) => e.tipo === 'legenda')).toBe(true);
    expect(a.entidade.pos).toEqual(pos);
    esperar(a, LUZ.avisa + LUZ.cai);
    expect(dist(a.entidade.pos, a.jogador.pos)).toBeLessThan(8.5);
    expect(a.estado.capturas).toBe(0);
  });

  test('nunca atravessa nada nem se perde, com o jogador andando por tudo', () => {
    const a = novo(9, { entidadeAtiva: true });
    const roda = [v(-26, 1), v(20, 10), v(0, -15), v(10, 20), v(-27, -11), v(25, -10)];
    let antes = a.entidade.pos;
    for (const p of roda) {
      por(a, p);
      for (let i = 0; i < 12 / DT; i++) {
        a.jogador = { ...a.jogador, pos: p, yaw: i / 40 };
        const capturas = a.estado.capturas;
        a.atualizar(DT, parado);
        const agora = a.entidade.pos;
        if (a.estado.capturas === capturas) expect(dist(antes, agora)).toBeLessThan(0.2);
        for (const c of CAIXAS_FIXAS) expect(agora.x > c.minX && agora.x < c.maxX && agora.z > c.minZ && agora.z < c.maxZ).toBe(false);
        antes = agora;
      }
    }
  });
});

describe('as três fotos', () => {
  const rodear = (a: Andar4, graus: number, raio = 6): void => {
    const { x, z } = a.entidade.pos;
    const r = (graus * Math.PI) / 180;
    por(a, v(x + Math.sin(r) * raio, z + Math.cos(r) * raio), a.entidade.pos);
    a.atualizar(DT, parado);
  };

  test('o lado é medido no mundo, com 60° entre as fotos, e o jogo diz para onde ir', () => {
    const a = cena();
    rodear(a, 0, 5);
    expect(a.fotografar().aviso).toContain('SUL');
    expect(a.estado.lados).toHaveLength(1);
    // A queda de luz muda ele de lugar; aqui o devolvemos ao meio.
    esperar(a, 3);
    a.entidade = { ...a.entidade, pos: v(-6, 2), yaw: 2 };
    a.atualizar(DT, parado);
    rodear(a, 40, 4);
    expect(a.fotografar().aviso).toContain('DIREITA');
    rodear(a, -40, 4);
    esperar(a, 0.3);
    expect(a.fotografar().aviso).toContain('ESQUERDA');
    expect(a.estado.lados).toHaveLength(1);
    expect(a.objetivo().linhas[0]!.texto).toContain('ESQUERDA');
    rodear(a, 62, 4);
    esperar(a, 0.3);
    expect(a.objetivo().linhas[0]!.texto).toContain('LADO NOVO');
    a.fotografar();
    expect(a.estado.lados).toHaveLength(2);
  });

  test('não vale através de parede, de longe, nem no escuro da queda', () => {
    const a = cena();
    a.entidade = { ...a.entidade, pos: v(-26, -5) };
    por(a, v(-14, -5.5), a.entidade.pos);
    a.fotografar();
    expect(a.estado.lados).toHaveLength(0);
    const b = cena();
    b.apagado = 1;
    b.fotografar();
    expect(b.estado.lados).toHaveLength(0);
  });

  test('sem limite de fotos: cinquenta erradas não atrapalham a certa', () => {
    const a = cena();
    a.mirar(a.jogador.yaw + Math.PI, 0);
    for (let i = 0; i < 50; i++) a.fotografar();
    a.mirar(a.jogador.yaw + Math.PI, 0);
    a.fotografar();
    expect(a.estado.lados).toHaveLength(1);
  });

  test('a vitória vence a captura no mesmo instante', () => {
    const a = cena(1.1);
    a.estado.lados = [Math.PI / 2, -Math.PI / 2 - 0.4];
    a.fotografar();
    a.mirar(a.jogador.yaw + Math.PI, 0);
    const eventos = esperar(a, 2);
    expect(tipos(eventos)).toContain('resolvido');
    expect(tipos(eventos)).not.toContain('capturado');
  });

  test('com duas fotos quaisquer sempre sobra um lado novo', () => {
    for (let i = 0; i < 60; i++) {
      const segundo = ANGULO_ENTRE_FOTOS + (i / 60) * (Math.PI - ANGULO_ENTRE_FOTOS);
      expect(Array.from({ length: 360 }, (_, g) => (g * Math.PI) / 180).some((l) => ehLadoNovo([0, segundo], l))).toBe(true);
    }
    expect(separacao(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2);
    expect([0, Math.PI / 2, Math.PI, -Math.PI / 2].map(nomeDoLado)).toEqual(['SUL', 'LESTE', 'NORTE', 'OESTE']);
  });
});

describe('andar 4 do começo ao fim', () => {
  test.each([1, 2, 3, 4, 5, 6])('dá para zerar andando de verdade (semente %i)', (semente) => {
    const a = novo(semente);
    esperar(a, PARTIDA.surgeAposSegundos + PARTIDA.graca + 1);
    expect(a.estado.entidadeAtiva).toBe(true);
    // Um jogador que segue a linha do objetivo: olha, chega perto, dá a volta de lado e fotografa.
    // Empacou num móvel ou num canto? Vai para um lugar aberto e espera ele vir.
    const abertos = [v(-6, 5), v(6, -5), v(0, -15), v(-26, 0), v(6, 12)];
    let [empacado, ultimo, destino] = [0, a.jogador.pos, 0];
    for (let i = 0; i < 900 / DT && !a.resolvido; i++) {
      empacado = dist(a.jogador.pos, ultimo) > 0.01 ? Math.max(0, empacado - DT / 2) : empacado + DT;
      ultimo = a.jogador.pos;
      if (empacado > 6 || a.objetivo().linhas[0]!.texto.includes('não há outro lado')) {
        irAte(a, abertos[destino++ % abertos.length]!, 1);
        empacado = 0;
      }
      const e = a.entidade.pos;
      const j = a.jogador.pos;
      a.mirar(yawPara(j, e), 0);
      const texto = a.objetivo().linhas[0]!.texto;
      const perto = dist(j, e);
      const jeito: Jeito = texto.includes('longe') ? { frente: 1 } : texto.includes('DIREITA') ? { lado: 1, frente: perto > 7 ? 0.4 : perto < 5 ? -0.5 : 0 } : texto.includes('ESQUERDA') ? { lado: -1, frente: perto > 7 ? 0.4 : perto < 5 ? -0.5 : 0 } : {};
      a.atualizar(DT, { ...parado, ...jeito });
      if (texto.includes('LADO NOVO')) a.fotografar();
    }
    expect(a.resolvido).toBe(true);
    expect(tipos(esperar(a, 0.1))).toContain('resolvido');
    irAte(a, v(PONTOS.saida.x, PONTOS.saida.z + 1.2));
    expect(a.acaoDisponivel()?.id).toBe('saida');
    expect(tipos(a.interagir())).toEqual(['andarConcluido']);
  });
});

describe('save do andar 4', () => {
  test('vai e volta, e lixo não derruba', () => {
    const a = novo(1, { lados: [0, 2, 'x', 2.1, Number.NaN, -2], pistas: [0, 9, 2], capturas: -3, lembranca: true });
    expect(a.salvar()).toMatchObject({ lados: [0, 2, -2], pistas: [0, 2], capturas: 0, lembranca: true });
    expect(a.resolvido).toBe(true);
    expect(lerEstado4(a.salvar())).toEqual(a.salvar());
    for (const lixo of [null, 3, 'a', [], { lados: {} }]) expect(lerEstado4(lixo).lados).toEqual([]);
  });

  test('o Olho só aparece para quem fotografa o teto do átrio', () => {
    const a = novo();
    por(a, PONTOS.olho);
    a.mirar(0, 0.8);
    expect(a.fotografar().aviso).toContain('pupila');
    expect(a.olho).toBe(true);
    expect(QUADRADO).toBe(2);
  });
});
