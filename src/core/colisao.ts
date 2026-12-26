import { limitar, v, type Vec2 } from './math';

/** Obstáculo alinhado aos eixos. A altura decide se ele também tapa a visão. */
export interface Caixa {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
  readonly altura: number;
}

export const ALTURA_QUE_TAPA = 1.6;

export const caixa = (x0: number, z0: number, x1: number, z1: number, altura = 3): Caixa => ({
  minX: Math.min(x0, x1),
  maxX: Math.max(x0, x1),
  minZ: Math.min(z0, z1),
  maxZ: Math.max(z0, z1),
  altura,
});

function empurrarParaFora(p: Vec2, raio: number, c: Caixa): Vec2 {
  // Quase todas estão longe: descarta antes de fazer conta.
  if (p.x - c.maxX >= raio || c.minX - p.x >= raio || p.z - c.maxZ >= raio || c.minZ - p.z >= raio) return p;
  const px = limitar(p.x, c.minX, c.maxX);
  const pz = limitar(p.z, c.minZ, c.maxZ);
  const d = Math.hypot(p.x - px, p.z - pz);
  if (d >= raio) return p;
  if (d > 1e-9) return v(px + ((p.x - px) / d) * raio, pz + ((p.z - pz) / d) * raio);
  // Centro dentro da caixa: sai pelo lado mais próximo.
  const saidas: [number, Vec2][] = [
    [p.x - c.minX, v(c.minX - raio, p.z)],
    [c.maxX - p.x, v(c.maxX + raio, p.z)],
    [p.z - c.minZ, v(p.x, c.minZ - raio)],
    [c.maxZ - p.z, v(p.x, c.maxZ + raio)],
  ];
  return saidas.reduce((menor, s) => (s[0] < menor[0] ? s : menor))[1];
}

/** Move um círculo em passos curtos, para nunca atravessar parede. */
export function moverComColisao(pos: Vec2, delta: Vec2, raio: number, caixas: readonly Caixa[]): Vec2 {
  const passos = Math.max(1, Math.ceil(Math.hypot(delta.x, delta.z) / (raio * 0.5)));
  let p = pos;
  for (let i = 0; i < passos; i++) {
    p = v(p.x + delta.x / passos, p.z + delta.z / passos);
    for (let volta = 0; volta < 2; volta++) {
      for (const c of caixas) p = empurrarParaFora(p, raio, c);
    }
  }
  return p;
}

/** Fração do segmento a→b em que ele entra na caixa, ou 1 se não toca. */
function fracaoDeEntrada(a: Vec2, b: Vec2, c: Caixa): number {
  let entra = 0;
  let sai = 1;
  const eixos = [
    [a.x, b.x - a.x, c.minX, c.maxX],
    [a.z, b.z - a.z, c.minZ, c.maxZ],
  ] as const;
  for (const [origem, direcao, min, max] of eixos) {
    if (Math.abs(direcao) < 1e-9) {
      if (origem < min || origem > max) return 1;
      continue;
    }
    const t1 = (min - origem) / direcao;
    const t2 = (max - origem) / direcao;
    entra = Math.max(entra, Math.min(t1, t2));
    sai = Math.min(sai, Math.max(t1, t2));
    if (entra > sai) return 1;
  }
  return entra;
}

export function primeiraBatida(a: Vec2, b: Vec2, caixas: readonly Caixa[], alturaMinima: number): number {
  let menor = 1;
  for (const c of caixas) {
    if (c.altura >= alturaMinima) menor = Math.min(menor, fracaoDeEntrada(a, b, c));
  }
  return menor;
}

export const temLinhaDeVisao = (
  a: Vec2,
  b: Vec2,
  caixas: readonly Caixa[],
  alturaMinima = ALTURA_QUE_TAPA,
): boolean => primeiraBatida(a, b, caixas, alturaMinima) >= 1;
