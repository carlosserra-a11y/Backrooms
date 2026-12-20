import { limitar } from '../../core/math';

const PISCADA = 0.22;

/** 1 = olho aberto, 0 = fechado. Cada olho pisca no seu próprio ritmo. */
export function aberturaDoOlho(tempo: number, semente: number): number {
  const fase = (tempo + semente * 3.7) % (9 + semente);
  return fase < PISCADA ? limitar(Math.abs(fase - PISCADA / 2) / (PISCADA / 2), 0, 1) : 1;
}

/** 0 = longe, 1 = o mais perto. Chega devagar e recua um pouco mais depressa. */
export const aproximarOlho = (perto: number, olhando: boolean, dt: number): number =>
  limitar(perto + (olhando ? dt / 8 : -dt / 4), 0, 1);

export const olhinhosAbertos = (luzes: readonly boolean[]): number => luzes.filter(Boolean).length * 2;
