import { moverComColisao, type Caixa } from '../core/colisao';
import { JOGADOR } from '../core/config';
import { direitaDe, frenteDe, limitar, v, type Vec2 } from '../core/math';

export interface Intencao {
  frente: number;
  lado: number;
  correr: boolean;
  agachar: boolean;
}

export interface Jogador {
  readonly pos: Vec2;
  readonly yaw: number;
  readonly pitch: number;
  readonly folego: number;
  readonly exausto: boolean;
  readonly agachado: boolean;
  readonly correndo: boolean;
  readonly movendo: boolean;
  readonly velocidade: number;
}

export const criarJogador = (pos: Vec2, yaw = 0): Jogador => ({
  pos,
  yaw,
  pitch: 0,
  folego: JOGADOR.folego,
  exausto: false,
  agachado: false,
  correndo: false,
  movendo: false,
  velocidade: 0,
});

export const mirarJogador = (j: Jogador, yaw: number, pitch: number): Jogador => ({
  ...j,
  yaw,
  pitch: limitar(pitch, -JOGADOR.pitchMaximo, JOGADOR.pitchMaximo),
});

function folegoNovo(j: Jogador, correndo: boolean, dt: number): { folego: number; exausto: boolean } {
  const folego = limitar(j.folego + (correndo ? -dt : JOGADOR.recuperaPorSegundo * dt), 0, JOGADOR.folego);
  const exausto = folego <= 0 || (j.exausto && folego < JOGADOR.folegoMinimo);
  return { folego, exausto };
}

export function passoJogador(
  j: Jogador,
  intencao: Intencao,
  dt: number,
  caixas: readonly Caixa[],
  medo = 0,
): Jogador {
  const tamanho = Math.hypot(intencao.frente, intencao.lado);
  const movendo = tamanho > 0.01;
  const agachado = intencao.agachar;
  const correndo = intencao.correr && movendo && !agachado && !j.exausto && j.folego > 0;
  const bonus = medo >= JOGADOR.medoDoBonus ? JOGADOR.bonusMedo : 1;
  const base = correndo ? JOGADOR.correr : agachado ? JOGADOR.agachado : JOGADOR.andar;
  const cheia = movendo ? base * bonus : 0;
  // Joystick pela metade anda mais devagar: passos e pernas acompanham.
  const velocidade = cheia * Math.min(1, tamanho);

  const f = frenteDe(j.yaw);
  const d = direitaDe(j.yaw);
  const passo = (cheia * dt) / Math.max(1, tamanho);
  const delta = v(
    (f.x * intencao.frente + d.x * intencao.lado) * passo,
    (f.z * intencao.frente + d.z * intencao.lado) * passo,
  );
  const pos = movendo ? moverComColisao(j.pos, delta, JOGADOR.raio, caixas) : j.pos;
  return { ...j, pos, agachado, correndo, movendo, velocidade, ...folegoNovo(j, correndo, dt) };
}
