import { describe, expect, test } from 'vitest';
import { PerspectiveCamera } from 'three';
import type { Caixa } from '../src/core/colisao';
import { CameraJogo } from '../src/render/camera';
import { SEGUNDOS_PARA_BAIXAR, contarLentidao } from '../src/render/renderizador';
import { caixa, moverComColisao, primeiraBatida, temLinhaDeVisao } from '../src/core/colisao';
import { dist, v, yawPara, frenteDe } from '../src/core/math';
import { acharCaminho, comprimentoCaminho, criarGrade } from '../src/core/nav';
import { camadasMusica, medoAlvo, suavizarMedo } from '../src/fear/medo';
import { criarJogador, passoJogador } from '../src/player/jogador';

const parado = { frente: 0, lado: 0, correr: false, agachar: false };
const andando = { ...parado, frente: 1 };

function simular(segundos: number, intencao = andando) {
  let j = criarJogador(v(0, 0));
  for (let i = 0; i < segundos * 60; i++) j = passoJogador(j, intencao, 1 / 60, []);
  return j;
}

describe('matemática', () => {
  test('yawPara aponta a frente para o alvo', () => {
    const f = frenteDe(yawPara(v(0, 0), v(3, 4)));
    expect(f.x).toBeCloseTo(0.6);
    expect(f.z).toBeCloseTo(0.8);
  });
});

describe('colisão', () => {
  const parede = caixa(-5, -2.2, 5, -1.8);

  test('parede segura mesmo em um passo enorme', () => {
    const fim = moverComColisao(v(0, 0), v(0, -20), 0.35, [parede]);
    expect(fim.z).toBeGreaterThanOrEqual(-1.8 + 0.35 - 0.001);
  });

  test('desliza ao longo da parede', () => {
    const fim = moverComColisao(v(0, -1.4), v(2, -1), 0.35, [parede]);
    expect(fim.x).toBeCloseTo(2);
  });

  test('parede alta corta a visão e cerca baixa não', () => {
    expect(temLinhaDeVisao(v(0, 0), v(0, -4), [parede])).toBe(false);
    expect(temLinhaDeVisao(v(0, 0), v(0, -4), [caixa(-5, -2.2, 5, -1.8, 1.1)])).toBe(true);
  });

  test('primeiraBatida devolve a fração do trajeto até a parede', () => {
    expect(primeiraBatida(v(0, 0), v(0, -4), [parede], 0)).toBeCloseTo(0.45);
    expect(primeiraBatida(v(0, 0), v(0, 4), [parede], 0)).toBe(1);
  });
});

describe('caminhos', () => {
  const limites = { minX: -10, maxX: 10, minZ: -10, maxZ: 10 };

  test('contorna uma parede', () => {
    const paredes = [caixa(-6, -0.2, 6, 0.2)];
    const caminho = acharCaminho(criarGrade(limites, paredes), v(0, 4), v(0, -4))!;
    expect(comprimentoCaminho(v(0, 4), caminho)).toBeGreaterThan(12);
    expect(dist(caminho.at(-1)!, v(0, -4))).toBeLessThan(0.01);
  });

  test('sem saída devolve null', () => {
    const jaula = [caixa(-2, -2.2, 2, -1.8), caixa(-2, 1.8, 2, 2.2), caixa(-2.2, -2, -1.8, 2), caixa(1.8, -2, 2.2, 2)];
    expect(acharCaminho(criarGrade(limites, jaula), v(0, 0), v(8, 8))).toBeNull();
  });
});

describe('medo', () => {
  test('é máximo a 4 m ou menos e zero a 30 m ou mais', () => {
    expect(medoAlvo(2)).toBe(1);
    expect(medoAlvo(30)).toBe(0);
    expect(medoAlvo(17)).toBeCloseTo(0.5);
    expect(medoAlvo(Infinity)).toBe(0);
  });

  test('sobe mais rápido do que desce', () => {
    const subida = suavizarMedo(0, 1, 0.5);
    const queda = 1 - suavizarMedo(1, 0, 0.5);
    expect(subida).toBeGreaterThan(queda);
  });

  test('a música ganha camadas e volume com o medo', () => {
    const calma = camadasMusica(0);
    const tensa = camadasMusica(1);
    expect(calma.pulso).toBe(0);
    expect(calma.distorcao).toBe(0);
    expect(tensa.pulso).toBeGreaterThan(0.9);
    expect(tensa.distorcao).toBeGreaterThan(0.9);
    expect(tensa.volume).toBeGreaterThan(calma.volume);
  });
});

describe('jogador', () => {
  /** Metros feitos no segundo depois de o corpo embalar. */
  const metros = (intencao = andando): number => dist(simular(1.5, intencao).pos, simular(0.5, intencao).pos);

  test('embalado, anda 2,5 m em um segundo', () => {
    expect(metros()).toBeCloseTo(2.5, 1);
  });

  test('tem peso: arranca e freia em até um quinto de segundo, sem escorregar', () => {
    expect(simular(0.05).velocidade).toBeLessThan(2);
    expect(simular(0.2, { ...andando, correr: true }).velocidade).toBeCloseTo(4.5, 1);
    let j = simular(1, { ...andando, correr: true });
    const { pos } = j;
    for (let i = 0; i < 15; i++) j = passoJogador(j, { ...andando, frente: 0 }, 1 / 60, []);
    expect(j.velocidade).toBe(0);
    expect(dist(pos, j.pos)).toBeLessThan(0.6);
  });

  test('corre mais rápido e agachado anda mais devagar', () => {
    expect(metros({ ...andando, correr: true })).toBeCloseTo(4.5, 1);
    expect(metros({ ...andando, agachar: true })).toBeCloseTo(1.4, 1);
  });

  test('o fôlego acaba depois de 6 s correndo', () => {
    const j = simular(6.5, { ...andando, correr: true });
    expect(j.exausto).toBe(true);
    expect(j.velocidade).toBeCloseTo(2.5);
  });

  test('diagonal não é mais rápida que reto', () => {
    expect(metros({ ...andando, lado: 1 })).toBeCloseTo(2.5, 1);
  });
});

describe('qualidade automática', () => {
  const rodar = (dt: number, segundos: number) => {
    let acumulado = 0;
    for (let t = 0; t < segundos; t += dt) acumulado = contarLentidao(acumulado, dt);
    return acumulado;
  };

  test('quadros lentos e seguidos somam até pedir um degrau abaixo', () => {
    expect(rodar(1 / 30, 6)).toBeGreaterThanOrEqual(SEGUNDOS_PARA_BAIXAR);
  });

  test('placa muito fraca, abaixo de 10 quadros por segundo, também baixa', () => {
    expect(rodar(0.1, 6)).toBeGreaterThanOrEqual(SEGUNDOS_PARA_BAIXAR);
  });

  test('engasgo solto de carregamento não baixa a qualidade', () => {
    let acumulado = 0;
    for (let s = 0; s < 30; s++) {
      acumulado = contarLentidao(acumulado, 0.1);
      for (let q = 0; q < 54; q++) acumulado = contarLentidao(acumulado, 1 / 60);
    }
    expect(acumulado).toBe(0);
  });

  test('a 60 quadros por segundo não acumula', () => {
    expect(rodar(1 / 60, 10)).toBe(0);
  });
});

describe('terceira pessoa', () => {
  const olhar = (caixas: Caixa[]) => {
    const cameraJogo = new CameraJogo();
    cameraJogo.aplicar(new PerspectiveCamera(), criarJogador(v(0, 0)), 1, {
      terceira: true,
      caixas,
      balanco: false,
      tremor: 0,
      tetoBaixo: false,
    });
    return cameraJogo.emTerceira;
  };

  test('mostra o boneco quando há espaço atrás', () => {
    expect(olhar([])).toBe(true);
  });

  test('de costas para a parede esconde o boneco em vez de entrar na cabeça dele', () => {
    expect(olhar([{ minX: -5, maxX: 5, minZ: 0.4, maxZ: 1, altura: 3 }])).toBe(false);
  });
});
