import { criarRng } from '../../core/rng';
import { caixa, type Caixa } from '../../core/colisao';
import { dist, v, type Vec2 } from '../../core/math';
import { CASAS, janelaAbertaDe, moveisDe, paredesDe } from './casas';

/** Planta do andar 1 (Dream Core). A cena 3D e as regras leem daqui. */
export const LIMITES = { minX: -40, maxX: 40, minZ: -40, maxZ: 40 };
export const CASA = caixa(7.5, -14, 16.5, -6);

export const dentroDaCasa = (p: Vec2): boolean => p.x > 7.65 && p.x < 16.35 && p.z > -13.85 && p.z < -6.15;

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

/** Trilhas de terra rosa: a cena desenha, e as árvores não nascem em cima. */
export const CAMINHOS: readonly { largura: number; pontos: readonly (readonly [number, number])[] }[] = [
  { largura: 2.2, pontos: [[0, 39], [0, 28], [2.5, 18], [-3, 8], [1, 0], [6, -3], [12, -4.6]] },
  { largura: 1.4, pontos: [[-3, 8], [-8, 1], [-20, -3], [-24, -7]] },
  { largura: 1.4, pontos: [[1, 0], [-1, -12], [1, -22], [0, -31]] },
];

function distanciaAoTrecho(p: Vec2, [ax, az]: readonly [number, number], [bx, bz]: readonly [number, number]): number {
  const [dx, dz] = [bx - ax, bz - az];
  const t = Math.min(1, Math.max(0, ((p.x - ax) * dx + (p.z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - ax - dx * t, p.z - az - dz * t);
}

const noCaminho = (p: Vec2): boolean =>
  CAMINHOS.some(({ pontos }) => pontos.slice(1).some((b, i) => distanciaAoTrecho(p, pontos[i]!, b) < 3));

const AREAS_DAS_CASAS = [...CASAS.map((c) => ({ ...c.centro, mx: 4.7, mz: 4.2 })), { ...PONTOS.centroCasa, mx: 5.4, mz: 4.9 }];

/** Espelho d'água na beira da trilha. */
export const LAGOA = { x: 11.5, z: 10, raio: 2.5 } as const;
/** Varal de lençóis, no gramado da esquerda. */
export const VARAL = { x: -18, z: 19, meia: 2.4 } as const;

/** Onde pode nascer grama e flor: fora das casas e das trilhas. */
export function terrenoLivre(p: Vec2): boolean {
  const naCasa = AREAS_DAS_CASAS.some(
    (c) => Math.abs(p.x - c.x) < c.mx && p.z - c.z > -c.mz && p.z - c.z < c.mz + 1.2,
  );
  const naTrilha = CAMINHOS.some(({ largura, pontos }) =>
    pontos.slice(1).some((b, i) => distanciaAoTrecho(p, pontos[i]!, b) < largura / 2 + 0.45),
  );
  return !naCasa && !naTrilha && dist(p, LAGOA) > LAGOA.raio + 0.15;
}

const pertoDeConstrucao = (p: Vec2): boolean =>
  [...CASAS.map((c) => c.centro), PONTOS.centroCasa].some((c) => Math.abs(p.x - c.x) < 7 && p.z - c.z > -6.5 && p.z - c.z < 8);

const pertoDeInteresse = (p: Vec2): boolean =>
  [PONTOS.portaAmarela, PONTOS.placa, PONTOS.escada, PONTOS.lembranca, PONTOS.saidaAndar, ...PONTOS.surgimentos].some(
    (q) => dist(p, q) < 4,
  );

function plantarArvores(): { x: number; z: number; tamanho: number }[] {
  const rng = criarRng(17);
  const arvores: { x: number; z: number; tamanho: number }[] = [];
  for (let i = 0; i < 900 && arvores.length < 34; i++) {
    const p = v(rng() * 74 - 37, rng() * 74 - 37);
    const naCerca = Math.abs(p.x) < 6 && p.z > 22;
    const amontoada = arvores.some((a) => dist(p, a) < 5);
    if (naCerca || amontoada || noCaminho(p) || pertoDeConstrucao(p) || pertoDeInteresse(p)) continue;
    arvores.push({ x: p.x, z: p.z, tamanho: 0.8 + rng() * 0.6 });
  }
  return arvores;
}

/** O parquinho vazio, no gramado entre as casas. */
export const BALANCO = v(-12, -15.5);
export const ESCORREGADOR = v(-17, -13);
export const GANGORRA = v(-9, -11);
/** Postes na beira das trilhas: guiam quem se perde de noite. */
export const POSTES: readonly Vec2[] = [v(4.7, 18), v(-5.2, 9.2), v(2.6, -6), v(2.9, -21), v(-13.6, 1.2)];

/** Do portão, nada fica na frente do Olho; e nenhuma árvore nasce no parquinho. */
const atrapalha = (p: Vec2): boolean =>
  distanciaAoTrecho(p, [0, 32], [-12, -30]) < 2.4 ||
  [BALANCO, ESCORREGADOR, GANGORRA].some((q) => dist(p, q) < 3.4) ||
  POSTES.some((q) => dist(p, q) < 1.6);

export const ARVORES = plantarArvores().filter((p) => !atrapalha(p));

export const CAIXAS_FIXAS: readonly Caixa[] = [
  ...sala(-40, -40, 40, 40).map((c) => ({ ...c, altura: 1.2 })),
  ...sala(195, -4, 205, 4),
  ...CASAS.flatMap((c) => [...paredesDe(c), ...moveisDe(c)]),
  ...ARVORES.map(({ x, z }) => caixa(x - 0.25, z - 0.25, x + 0.25, z + 0.25, 3)),
  ...paredesDaCasa,
  ...[-1.9, 1.9].map((x) => caixa(BALANCO.x + x - 0.15, BALANCO.z - 0.75, BALANCO.x + x + 0.15, BALANCO.z + 0.75, 1)),
  caixa(ESCORREGADOR.x - 0.4, ESCORREGADOR.z - 1.6, ESCORREGADOR.x + 0.4, ESCORREGADOR.z + 2, 1),
  caixa(GANGORRA.x - 0.2, GANGORRA.z - 1.4, GANGORRA.x + 0.2, GANGORRA.z + 1.4, 0.5),
  ...POSTES.map(({ x, z }) => caixa(x - 0.15, z - 0.15, x + 0.15, z + 0.15, 3)),
  ...[-1, 1].map((s) => caixa(VARAL.x + s * VARAL.meia - 0.08, VARAL.z - 0.08, VARAL.x + s * VARAL.meia + 0.08, VARAL.z + 0.08, 2.2)),
  caixa(-3.15, 28, -2.85, 40, 1.1),
  caixa(2.85, 28, 3.15, 40, 1.1),
  caixa(-0.3, 30.7, 0.3, 31.3, 1),
  caixa(-24.7, -8.15, -23.3, -7.85, 2.4),
];

/** A cerca da entrada e o portão ficam de fora: sem a câmera ninguém sai dali. */
export const PULAVEIS: readonly Caixa[] = [
  ...CASAS.flatMap((c) => [janelaAbertaDe(c), ...moveisDe(c).filter((m) => m.altura <= 1)]),
  caixa(GANGORRA.x - 0.2, GANGORRA.z - 1.4, GANGORRA.x + 0.2, GANGORRA.z + 1.4, 0.5),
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
