/** Geometria no plano do chão (x, z). yaw 0 olha para -z, como a câmera do Three.js. */
export interface Vec2 {
  readonly x: number;
  readonly z: number;
}

export const v = (x: number, z: number): Vec2 => ({ x, z });
export const dist = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.z - b.z);
export const limitar = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

export function degrauSuave(inicio: number, fim: number, n: number): number {
  const t = limitar((n - inicio) / (fim - inicio), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Aproximação exponencial, independente da taxa de quadros. */
export const aproximar = (atual: number, alvo: number, dt: number, tau: number): number =>
  alvo + (atual - alvo) * Math.exp(-dt / tau);

export const yawPara = (de: Vec2, para: Vec2): number => Math.atan2(de.x - para.x, de.z - para.z);
export const frenteDe = (yaw: number): Vec2 => v(-Math.sin(yaw), -Math.cos(yaw));
export const direitaDe = (yaw: number): Vec2 => v(Math.cos(yaw), -Math.sin(yaw));
export const diferencaAngular = (a: number, b: number): number => Math.atan2(Math.sin(a - b), Math.cos(a - b));
