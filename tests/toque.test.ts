import { describe, expect, test, vi } from 'vitest';
import { fovParaTela, limiteDeResolucao, modoDeToque, nivelInicial, vetorDoJoystick } from '../src/core/toque';
import { barrasRecolhidas, medidasDoPalco, pontoNoPalco } from '../src/core/palco';
import { lerOpcoesParaTeste } from './auxiliar-opcoes';

describe('joystick virtual', () => {
  test('dentro da zona morta não anda', () => {
    expect(vetorDoJoystick(3, -4, 60)).toEqual({ frente: 0, lado: 0, correr: false });
  });

  test('empurrar para cima anda para a frente; para a direita, para o lado', () => {
    const cima = vetorDoJoystick(0, -40, 60);
    expect(cima.frente).toBeCloseTo(40 / 60);
    expect(cima.lado).toBe(0);
    expect(vetorDoJoystick(40, 0, 60).lado).toBeGreaterThan(0.6);
    expect(vetorDoJoystick(0, 40, 60).frente).toBeLessThan(0);
  });

  test('o vetor nunca passa de 1, mesmo arrastando longe', () => {
    const v = vetorDoJoystick(300, -400, 60);
    expect(Math.hypot(v.frente, v.lado)).toBeCloseTo(1);
  });

  test('só corre passando da borda; encostar nela ainda é andar', () => {
    expect(vetorDoJoystick(0, -40, 60).correr).toBe(false);
    expect(vetorDoJoystick(0, -60, 60).correr).toBe(false);
    expect(vetorDoJoystick(0, -80, 60).correr).toBe(true);
  });
});

describe('modo de toque', () => {
  test('automático segue o aparelho; ligado e desligado mandam', () => {
    expect(modoDeToque('auto', true)).toBe(true);
    expect(modoDeToque('auto', false)).toBe(false);
    expect(modoDeToque('sim', false)).toBe(true);
    expect(modoDeToque('nao', true)).toBe(false);
  });
});

describe('desempenho no celular', () => {
  test('celular começa na qualidade média e o computador na alta', () => {
    expect(nivelInicial(true)).toBe('medio');
    expect(nivelInicial(true, 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0)')).toBe('alto');
    expect(nivelInicial(false)).toBe('alto');
  });

  test('a resolução interna é limitada no celular', () => {
    expect(limiteDeResolucao(3, true)).toBe(2);
    expect(limiteDeResolucao(3, false)).toBe(1.5);
    expect(limiteDeResolucao(1, true)).toBe(1);
  });
});

test('a opção de toque vem em automático e rejeita lixo', () => {
  expect(lerOpcoesParaTeste(null).toque).toBe('auto');
  expect(lerOpcoesParaTeste('{"toque":"sim"}').toque).toBe('sim');
  expect(lerOpcoesParaTeste('{"toque":"x"}').toque).toBe('auto');
  expect(lerOpcoesParaTeste('{"tamanhoToque":9}').tamanhoToque).toBe(1.5);
});

describe('campo de visão em tela estreita', () => {
  test('tela larga mantém o campo de visão escolhido', () => {
    expect(fovParaTela(75, 16 / 9)).toBe(75);
    expect(fovParaTela(75, 1)).toBe(75);
  });

  test('tela em pé abre o campo vertical, para não ver só um corredor estreito', () => {
    const emPe = fovParaTela(75, 9 / 19.5);
    expect(emPe).toBeGreaterThan(75);
    expect(emPe).toBeLessThanOrEqual(100);
  });

  test('nunca passa do limite, mesmo em tela absurdamente estreita', () => {
    expect(fovParaTela(100, 0.1)).toBe(100);
  });
});

describe('palco sempre deitado', () => {
  test('celular em pé vira o palco; computador nunca', () => {
    expect(medidasDoPalco(390, 844, true)).toEqual({ largura: 844, altura: 390, virado: true });
    expect(medidasDoPalco(844, 390, true)).toEqual({ largura: 844, altura: 390, virado: false });
    expect(medidasDoPalco(390, 844, false).virado).toBe(false);
  });

  test('com o palco virado, o dedo continua apontando o lugar certo', () => {
    // O alto do vidro é a esquerda de quem joga; a direita do vidro é o alto.
    expect(pontoNoPalco(390, 0, 390, true)).toEqual({ x: 0, y: 0 });
    expect(pontoNoPalco(0, 844, 390, true)).toEqual({ x: 844, y: 390 });
    expect(pontoNoPalco(12, 34, 390, false)).toEqual({ x: 12, y: 34 });
  });

  test('sabe quando o Safari recolheu as barras', () => {
    expect(barrasRecolhidas(844, 300, 390, 844)).toBe(false);
    expect(barrasRecolhidas(844, 390, 390, 844)).toBe(true);
    expect(barrasRecolhidas(390, 664, 390, 844)).toBe(false);
    expect(barrasRecolhidas(390, 797, 390, 844)).toBe(true);
  });
});

describe('ajustes do celular', () => {
  test('quem já tinha mexido na sensibilidade não perde o ajuste do dedo', () => {
    expect(lerOpcoesParaTeste('{"sensibilidade":2}').sensibilidadeToque).toBe(2);
    expect(lerOpcoesParaTeste('{"sensibilidade":2,"sensibilidadeToque":0.5}').sensibilidadeToque).toBe(0.5);
  });

  test('os lugares dos botões voltam do save, dentro da tela, e lixo é ignorado', () => {
    const { lugaresToque } = lerOpcoesParaTeste('{"lugaresToque":{"pular":[0.5,9],"correr":["x",1],"nada":[0,0],"foto":[0.2]}}');
    expect(lugaresToque).toEqual({ pular: [0.5, 0.98] });
    expect(lerOpcoesParaTeste('{"lugaresToque":[1]}').lugaresToque).toEqual({});
  });

  test('a qualidade mínima existe e a nitidez não zera a imagem', () => {
    expect(lerOpcoesParaTeste('{"qualidade":"minimo"}').qualidade).toBe('minimo');
    expect(lerOpcoesParaTeste('{"nitidez":0}').nitidez).toBe(0.5);
  });
});

test('correndo sozinho, o analógico escolhe a direção; solto, segue em frente', async () => {
  vi.stubGlobal('window', { addEventListener: () => {} });
  const { criarEntrada } = await import('../src/core/entrada');
  const entrada = criarEntrada({ addEventListener: () => {} } as unknown as HTMLCanvasElement, () => true, () => false);
  entrada.soltarCorrida(true);
  expect(entrada.intencao()).toMatchObject({ frente: 1, lado: 0, correr: true });
  entrada.definirMovimento(vetorDoJoystick(30, 0, 60));
  expect(entrada.intencao()).toMatchObject({ lado: 1, correr: true });
  expect(entrada.intencao().frente).toBeCloseTo(0);
  entrada.definirMovimento(vetorDoJoystick(0, 40, 60));
  expect(entrada.intencao().frente).toBeCloseTo(-1);
  entrada.definirMovimento({ frente: 0, lado: 0, correr: false });
  expect(entrada.intencao()).toMatchObject({ frente: 1, lado: 0, correr: true });
  expect(entrada.corridaSolta).toBe(true);
  vi.unstubAllGlobals();
});
