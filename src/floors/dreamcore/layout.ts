import { criarRng } from '../../core/rng';
import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';

/** Planta do andar 1 (Dream Core). A cena 3D e as regras leem daqui. */
export const LIMITES = { minX: -40, maxX: 40, minZ: -40, maxZ: 40 };
export const CASA = caixa(7.5, -14, 16.5, -6);

export const dentroDaCasa = (p: Vec2): boolean => p.x > 7.65 && p.x < 16.35 && p.z > -13.85 && p.z < -6.15;

export const CASAS_FECHADAS: readonly Vec2[] = [
  v(-18, -24), v(-28, 12), v(-12, 6), v(-6, -22), v(22, -28), v(28, 4), v(18, 18), v(-22, 28), v(26, 28),
];

export const PONTOS = {
  nascimento: v(0, 36),
  entrada: v(0, 34),
  cadeira: v(0, 31),
  portao: v(0, 28),
  portaCasa: v(12, -5.2),
  portaCasaCentro: v(12, -6),
  centroCasa: v(12, -10),
  janelaDentro: v(12, -13),
  janelaFora: v(12, -15.2),
  escrita: v(16.5, -10),
  interruptores: [v(8.5, -12.8), v(15.5, -12.8), v(8.5, -7.2)],
  portaAmarela: v(-24, -7),
  portaAmarelaCentro: v(-24, -8),
  chegadaFundos: v(200, 2.5),
  saidaFundos: v(200, 3.2),
  portaFundos: v(200, 4),
  telefone: v(196, -2.6),
  tv: v(204, -2.6),
  pistas: [v(198, -3.2), v(200, -3.2), v(202, -3.2)],
  placa: v(-8, 16),
  escada: v(30, -18),
  lembranca: v(-18, -29),
  saidaAndar: v(0, -30),
  olho: v(-30, -120),
  olhoElevacao: 0.33,
  surgimentos: [v(-34, -34), v(34, -34), v(-34, 34), v(34, 34), v(0, -36)],
} as const;

const paredesDaCasa: Caixa[] = [
  caixa(7.35, -14.15, 16.65, -13.85),
  caixa(7.35, -6.15, 11, -5.85),
  caixa(13, -6.15, 16.65, -5.85),
  caixa(7.35, -14, 7.65, -6),
  caixa(16.35, -14, 16.65, -6),
];

const sala = (x0: number, z0: number, x1: number, z1: number): Caixa[] => [
  caixa(x0 - 0.3, z0 - 0.3, x1 + 0.3, z0),
  caixa(x0 - 0.3, z1, x1 + 0.3, z1 + 0.3),
  caixa(x0 - 0.3, z0, x0, z1),
  caixa(x1, z0, x1 + 0.3, z1),
];

export const CAIXAS_FIXAS: readonly Caixa[] = [
  ...sala(-40, -40, 40, 40).map((c) => ({ ...c, altura: 1.2 })),
  ...sala(195, -4, 205, 4),
  ...CASAS_FECHADAS.map((c) => caixa(c.x - 3.5, c.z - 3, c.x + 3.5, c.z + 3)),
  ...paredesDaCasa,
  caixa(-3.15, 28, -2.85, 40, 1.1),
  caixa(2.85, 28, 3.15, 40, 1.1),
  caixa(-0.3, 30.7, 0.3, 31.3, 1),
  caixa(-24.7, -8.15, -23.3, -7.85, 2.4),
];

export const PORTAO_FECHADO = caixa(-3, 27.85, 3, 28.15, 1.1);
export const PORTA_DA_CASA = caixa(11, -6.12, 13, -5.88);

/** Colinas do horizonte: `altura` é o quanto o centro da esfera fica abaixo do chão. */
export function colinasDoAndar1() {
  const rng = criarRng(5);
  return Array.from({ length: 16 }, (_, i) => {
    const angulo = (i / 16) * Math.PI * 2;
    const raio = 16 + rng() * 14;
    const afastamento = 82 + rng() * 11;
    return { x: Math.cos(angulo) * afastamento, z: Math.sin(angulo) * afastamento, raio, altura: raio * 0.55 };
  });
}
