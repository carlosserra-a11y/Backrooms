import type { Vec2 } from '../../core/math';

/** Escritos nas paredes do andar 2: pistas para quem presta atenção. */
export interface Recado {
  texto: string;
  /** Ponto na face da parede e para onde o texto olha (yaw do plano; 0 = +z). */
  pos: Vec2;
  yaw: number;
  altura: number;
}

export const RECADOS: readonly Recado[] = [];
