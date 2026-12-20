import { describe, expect, test } from 'vitest';
import { dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { LIMITES, PONTOS, colinasDoAndar1, dentroDaCasa } from '../src/floors/dreamcore/layout';
import { Andar1 } from '../src/floors/dreamcore/regras';
import { SalaZero } from '../src/floors/salazero/regras';
import type { Evento, FaseSim } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };

/** Anda de verdade (teclas + colisão) seguindo o caminho até o alvo. */
function irAte(fase: FaseSim, alvo: Vec2, perto = 0.7, maxSegundos = 90): Evento[] {
  const eventos: Evento[] = [];
  let caminho: Vec2[] = [];
  for (let i = 0; i < maxSegundos / DT && dist(fase.jogador.pos, alvo) > perto; i++) {
    if (i % 15 === 0) {
      const grade = fase instanceof Andar1 ? fase.grade : null;
      caminho = (grade && acharCaminho(grade, fase.jogador.pos, alvo)) || [alvo];
    }
    while (caminho.length > 1 && dist(fase.jogador.pos, caminho[0]!) < 0.4) caminho.shift();
    fase.mirar(yawPara(fase.jogador.pos, caminho[0] ?? alvo), 0);
    eventos.push(...fase.atualizar(DT, { ...parado, frente: 1 }));
  }
  return eventos;
}

function esperar(andar: Andar1, ate: () => boolean, maxSegundos: number): void {
  for (let i = 0; i < maxSegundos / DT && !ate(); i++) andar.atualizar(DT, parado);
}

function teleportar(andar: Andar1, pos: Vec2): void {
  andar.jogador = { ...andar.jogador, pos };
}

function comCamera(): Andar1 {
  const andar = new Andar1(criarRng(1));
  irAte(andar, PONTOS.cadeira, 1.4);
  andar.interagir();
  return andar;
}

function colocarEntidade(andar: Andar1, pos: Vec2): void {
  andar.entidade = { ...criarEntidade(pos), modo: 'na_casa', paradaPor: 12 };
}

describe('sala zero', () => {
  test('abrir a porta e atravessar o corredor começa o andar', () => {
    const sala = new SalaZero();
    irAte(sala, sala.porta, 1.4);
    expect(sala.acaoDisponivel()?.id).toBe('porta');
    sala.interagir();
    const eventos = irAte(sala, sala.fimDoCorredor, 0.5);
    expect(eventos.filter((e) => e.tipo === 'entrarNoAndar')).toHaveLength(1);
  });

  test('a porta fechada não deixa passar', () => {
    const sala = new SalaZero();
    irAte(sala, sala.fimDoCorredor, 0.5, 8);
    expect(sala.jogador.pos.z).toBeGreaterThan(sala.porta.z);
  });
});

describe('andar 1', () => {
  test('o portão só abre depois de pegar a câmera', () => {
    const andar = new Andar1(criarRng(1));
    irAte(andar, v(2, 20), 0.5, 12);
    expect(andar.jogador.pos.z).toBeGreaterThan(PONTOS.portao.z);
    irAte(andar, PONTOS.cadeira, 1.4);
    expect(andar.acaoDisponivel()?.id).toBe('camera');
    andar.interagir();
    irAte(andar, v(0, 20), 0.5);
    expect(andar.jogador.pos.z).toBeLessThan(PONTOS.portao.z);
  });

  test('a porta amarela leva à Sala dos Fundos e volta', () => {
    const andar = comCamera();
    teleportar(andar, PONTOS.portaAmarela);
    andar.interagir();
    expect(andar.zona).toBe('fundos');
    teleportar(andar, PONTOS.saidaFundos);
    andar.interagir();
    expect(andar.zona).toBe('fora');
  });

  test('ler uma pista guarda no diário', () => {
    const andar = comCamera();
    andar.zona = 'fundos';
    teleportar(andar, PONTOS.pistas[1]!);
    andar.interagir();
    expect(andar.pistas).toContain(1);
  });

  test('a segunda luz acesa faz a entidade surgir longe', () => {
    const andar = comCamera();
    for (const i of [0, 1]) {
      teleportar(andar, PONTOS.interruptores[i]!);
      andar.interagir();
    }
    expect(andar.entidade.modo).not.toBe('ausente');
    expect(dist(andar.entidade.pos, andar.jogador.pos)).toBeGreaterThan(20);
  });

  test('fechar sem as três luzes: a porta se abre com um estrondo', () => {
    const andar = comCamera();
    colocarEntidade(andar, PONTOS.centroCasa);
    teleportar(andar, PONTOS.portaCasa);
    andar.interagir();
    expect(andar.portaAberta).toBe(true);
    expect(andar.resolvido).toBe(false);
  });

  test('três luzes, ele dentro e porta fechada por fora vence', () => {
    const andar = comCamera();
    andar.luzes = [true, true, true];
    colocarEntidade(andar, PONTOS.centroCasa);
    teleportar(andar, PONTOS.portaCasa);
    const eventos = andar.interagir();
    expect(andar.resolvido).toBe(true);
    expect(andar.entidade.modo).toBe('vencida');
    expect(eventos.map((e) => e.tipo)).toContain('resolvido');
  });

  test('captura volta para a entrada, mantém as luzes e reabre a porta', () => {
    const andar = comCamera();
    andar.luzes = [true, false, false];
    andar.portaAberta = false;
    teleportar(andar, v(0, 0));
    andar.entidade = { ...criarEntidade(v(0, -1)), modo: 'rondando' };
    const eventos = andar.atualizar(DT, parado);
    expect(eventos.map((e) => e.tipo)).toContain('capturado');
    expect(andar.jogador.pos).toEqual(PONTOS.entrada);
    expect(andar.luzes).toEqual([true, false, false]);
    expect(andar.portaAberta).toBe(true);
    expect(dist(andar.entidade.pos, andar.jogador.pos)).toBeGreaterThan(20);
  });

  test('quem já achou a Sala dos Fundos acorda lá', () => {
    const andar = comCamera();
    andar.achouFundos = true;
    teleportar(andar, v(0, 0));
    andar.entidade = { ...criarEntidade(v(0, -1)), modo: 'rondando' };
    andar.atualizar(DT, parado);
    expect(andar.zona).toBe('fundos');
  });

  test('salvar e continuar mantém o progresso', () => {
    const andar = comCamera();
    andar.luzes = [true, false, true];
    andar.pistas = [0, 2];
    andar.lembranca = true;
    const volta = new Andar1(criarRng(1), andar.salvar());
    expect(volta.temCamera).toBe(true);
    expect(volta.luzes).toEqual([true, false, true]);
    expect(volta.pistas).toEqual([0, 2]);
    expect(volta.lembranca).toBe(true);
  });

  test('foto registra o Olho só quando ele está no quadro', () => {
    const andar = comCamera();
    teleportar(andar, v(0, 0));
    andar.mirar(yawPara(v(0, 0), PONTOS.olho), PONTOS.olhoElevacao);
    expect(andar.fotografar().olho).toBe(true);
    andar.mirar(yawPara(v(0, 0), PONTOS.olho) + Math.PI, 0);
    expect(andar.fotografar().olho).toBe(false);
  });

  test.each([1, 2, 3])('dá para zerar o andar andando de verdade (semente %i)', (semente) => {
    const andar = new Andar1(criarRng(semente));
    irAte(andar, PONTOS.cadeira, 1.4);
    andar.interagir();

    for (let tentativa = 0; tentativa < 20 && !andar.luzes.every(Boolean); tentativa++) {
      if (andar.zona === 'fundos') {
        irAte(andar, PONTOS.saidaFundos, 0.8);
        andar.interagir();
      }
      const i = andar.luzes.indexOf(false);
      irAte(andar, PONTOS.interruptores[i]!, 0.9);
      if (andar.acaoDisponivel()?.id === 'interruptor') andar.interagir();
    }
    expect(andar.luzes).toEqual([true, true, true]);

    for (let tentativa = 0; tentativa < 20 && !andar.resolvido; tentativa++) {
      if (andar.zona === 'fundos') {
        irAte(andar, PONTOS.saidaFundos, 0.8);
        andar.interagir();
      }
      if (!andar.portaAberta) {
        irAte(andar, PONTOS.portaCasa, 1.2);
        andar.interagir();
      }
      irAte(andar, PONTOS.janelaDentro, 0.6);
      esperar(andar, () => dentroDaCasa(andar.entidade.pos) || andar.zona === 'fundos', 80);
      if (andar.acaoDisponivel()?.id !== 'janela') continue;
      andar.interagir();
      irAte(andar, PONTOS.portaCasa, 1.2, 20);
      if (andar.acaoDisponivel()?.id === 'portaCasa') andar.interagir();
    }
    expect(andar.resolvido).toBe(true);

    irAte(andar, PONTOS.saidaAndar, 1.2);
    expect(andar.interagir().map((e) => e.tipo)).toContain('andarConcluido');
  });
});

describe('andar 1: correções da revisão', () => {
  function vencer(): Andar1 {
    const andar = comCamera();
    andar.luzes = [true, true, true];
    colocarEntidade(andar, PONTOS.centroCasa);
    teleportar(andar, PONTOS.portaCasa);
    andar.interagir();
    return andar;
  }

  test('destravar volta para antes do portão quando ainda não há câmera', () => {
    const andar = new Andar1(criarRng(1));
    teleportar(andar, v(5, 29));
    andar.destravar();
    expect(andar.jogador.pos).toEqual(PONTOS.nascimento);
    expect(andar.zona).toBe('fora');
    expect(andar.achouFundos).toBe(false);
  });

  test('destravar com câmera volta à entrada sem contar a Sala dos Fundos como achada', () => {
    const andar = comCamera();
    andar.zona = 'fundos';
    andar.destravar();
    expect(andar.jogador.pos).toEqual(PONTOS.entrada);
    expect(andar.zona).toBe('fora');
    expect(andar.achouFundos).toBe(false);
  });

  test('a vitória continua valendo depois de salvar e voltar', () => {
    const volta = new Andar1(criarRng(1), vencer().salvar());
    expect(volta.resolvido).toBe(true);
    expect(volta.portaAberta).toBe(false);
    expect(volta.entidade.modo).toBe('vencida');
    teleportar(volta, PONTOS.saidaAndar);
    expect(volta.interagir().map((e) => e.tipo)).toContain('andarConcluido');
  });

  test('sair da Sala dos Fundos dá alguns segundos de carência', () => {
    const andar = comCamera();
    andar.zona = 'fundos';
    andar.entidade = { ...criarEntidade(v(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z - 0.9)), modo: 'rondando' };
    andar.irPara('fora');
    expect(andar.atualizar(DT, parado).map((e) => e.tipo)).not.toContain('capturado');
  });

  test('o teto é baixo dentro da casa e na Sala dos Fundos, não no campo', () => {
    const andar = comCamera();
    expect(andar.tetoBaixo).toBe(false);
    teleportar(andar, PONTOS.centroCasa);
    expect(andar.tetoBaixo).toBe(true);
    teleportar(andar, v(0, 0));
    andar.zona = 'fundos';
    expect(andar.tetoBaixo).toBe(true);
  });
});

describe('cenário do andar 1', () => {
  test('nenhuma colina entra na área onde o jogador anda', () => {
    for (const { x, z, raio, altura } of colinasDoAndar1()) {
      const raioNoChao = Math.sqrt(raio * raio - altura * altura);
      const dx = Math.max(0, Math.abs(x) - LIMITES.maxX);
      const dz = Math.max(0, Math.abs(z) - LIMITES.maxZ);
      expect(Math.hypot(dx, dz)).toBeGreaterThan(raioNoChao);
    }
  });
});
