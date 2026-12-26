import { expect, test } from 'vitest';
import { temLinhaDeVisao } from '../src/core/colisao';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho, criarGrade } from '../src/core/nav';
import { TOTAL_DE_RECADOS } from '../src/floors/backroom/estado';
import { CAIXAS_FIXAS, centroDe, LAMPADAS, letraDoPonto, LIMITES, MAPA, PONTOS, setorDe } from '../src/floors/backroom/layout';
import { brilhoDaLampada } from '../src/floors/backroom/luz';
import { RECADOS } from '../src/floors/backroom/recados';

const TUDO_ACESO = [false, false, false];
const grade = criarGrade(LIMITES, CAIXAS_FIXAS);

/** Ponto a `frente` metros da parede e `lado` metros ao longo dela. */
const diante = ({ pos, yaw }: { pos: Vec2; yaw: number }, frente: number, lado = 0): Vec2 =>
  v(pos.x + Math.sin(yaw) * frente + Math.cos(yaw) * lado, pos.z + Math.cos(yaw) * frente - Math.sin(yaw) * lado);

test('a planta é quadrada e fechada', () => {
  for (const linha of MAPA) {
    expect(linha).toHaveLength(MAPA.length);
    expect(linha.startsWith('#') && linha.endsWith('#')).toBe(true);
  }
});

test('dá para chegar a tudo a partir da entrada', () => {
  const { nascimento, saida, portaAmarela, lembranca, disjuntores, surgimentos } = PONTOS;
  const monitor = centroDe(12, 9);
  const telefone = centroDe(1, 20);
  for (const p of [saida, portaAmarela, lembranca, monitor, telefone, ...disjuntores, ...surgimentos]) {
    expect(acharCaminho(grade, nascimento, p), JSON.stringify(p)).not.toBeNull();
  }
});

test('os três setores têm luz, e cada um tem lâmpada ruim', () => {
  for (const s of [0, 1, 2]) {
    const doSetor = LAMPADAS.filter((l) => l.setor === s);
    expect(doSetor.length).toBeGreaterThan(8);
    expect(doSetor.some((l) => l.ruim)).toBe(true);
  }
});

test('cada disjuntor fica no setor que ele apaga', () => {
  expect(PONTOS.disjuntores.map(setorDe)).toEqual([0, 1, 2]);
});

test('nenhuma lâmpada muda de brilho mais de 3 vezes por segundo', () => {
  LAMPADAS.forEach((l, i) => {
    const mudancas: number[] = [];
    for (let t = 1 / 60; t < 120; t += 1 / 60) {
      if (brilhoDaLampada(l, i, t, TUDO_ACESO) !== brilhoDaLampada(l, i, t - 1 / 60, TUDO_ACESO)) mudancas.push(t);
    }
    // Um clarão é uma queda e uma volta: no pior caso, menos de 6 mudanças por segundo.
    mudancas.forEach((t, n) => expect((mudancas[n + 6] ?? Infinity) - t).toBeGreaterThan(1));
  });
});

test('quem nasce está longe do perigo', () => {
  for (const l of LAMPADAS.filter((l) => l.ruim)) expect(dist(l, PONTOS.nascimento)).toBeGreaterThan(5);
  const longe = Math.max(...PONTOS.surgimentos.map((p) => dist(p, PONTOS.nascimento)));
  expect(longe).toBeGreaterThan(20);
});

test('os recados estão em faces reais de parede, livres e alcançáveis', () => {
  expect(RECADOS).toHaveLength(TOTAL_DE_RECADOS);
  RECADOS.forEach((r, i) => {
    for (const lado of [-1, 0, 1]) {
      expect(letraDoPonto(diante(r, -0.1, lado)), `atrás do recado ${i}`).toBe('#');
      expect(letraDoPonto(diante(r, 0.1, lado)), `diante do recado ${i}`).not.toBe('#');
    }
    const leitor = diante(r, 1);
    for (const lado of [-0.9, 0, 0.9]) {
      // Altura de móvel, não de parede: nem cômoda pode ficar na frente do texto.
      expect(temLinhaDeVisao(leitor, diante(r, 0.05, lado), CAIXAS_FIXAS, 1.2), `recado ${i} tapado`).toBe(true);
    }
    const fim = acharCaminho(grade, PONTOS.nascimento, leitor)?.at(-1);
    expect(fim && dist(fim, leitor), `recado ${i} alcançável`).toBeLessThan(0.6);
  });
});

test('o primeiro recado está à vista de quem nasce', () => {
  const alvo = diante(RECADOS[0]!, 0.05);
  expect(temLinhaDeVisao(PONTOS.nascimento, alvo, CAIXAS_FIXAS)).toBe(true);
  expect(Math.abs(diferencaAngular(yawPara(PONTOS.nascimento, alvo), 0))).toBeLessThan(0.75);
});
