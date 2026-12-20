import { aproximar, degrauSuave, limitar } from '../core/math';

const PERTO = 4;
const LONGE = 30;
const TAU_SUBIDA = 0.26;
const TAU_QUEDA = 1.09;

/** 0 = calmo, 1 = a entidade está em cima. `distancia` é a do caminho, não a reta. */
export function medoAlvo(distancia: number): number {
  if (!Number.isFinite(distancia)) return 0;
  return limitar((LONGE - distancia) / (LONGE - PERTO), 0, 1);
}

export const suavizarMedo = (atual: number, alvo: number, dt: number): number =>
  aproximar(atual, alvo, dt, alvo > atual ? TAU_SUBIDA : TAU_QUEDA);

export interface Camadas {
  base: number;
  pulso: number;
  distorcao: number;
  volume: number;
}

export const camadasMusica = (medo: number): Camadas => ({
  base: 0.8 - 0.25 * medo,
  pulso: degrauSuave(0.15, 0.6, medo),
  distorcao: degrauSuave(0.5, 0.95, medo),
  volume: 0.7 + 0.3 * medo,
});
