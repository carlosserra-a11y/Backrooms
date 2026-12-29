import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';
import type { Limites } from '../../core/nav';

/**
 * Planta do andar 5, em quadrados de 2 m. A imagem e as regras leem daqui.
 * # parede · . salão da festa · o piscina de bolinhas · c escritório · d baia de escritório
 * h corredor · g sala de giz · b setor apagado · B torre de espuma · P coluna · T mesa do bolo
 * S chegada · D telefone
 * No meio, a festa; ao norte, a piscina; a oeste, o escritório; a leste, o setor apagado e a sala de giz.
 */
export const MAPA = [
  '##############################',
  '#cccccccccc#ooooooooooo#bbbbb#',
  '#cddccddccc#ooooooooooo#bBbBb#',
  '#cccccccccc#ooooooooooo#bbbbb#',
  '#cddccddccccooooooooooo#bBbBb#',
  '#ccccccccccccooooooooooobbbbb#',
  '#cddccddccc#ooooooooooobbBbBb#',
  '#cccccccccc#ooooooooooo#bbbbb#',
  '#cccccccccc#...........#bBbBb#',
  '####cc######...........#bbbbb#',
  '#hhhhh#................#bBbBb#',
  '#hhhhhh................#bbbbb#',
  '#hhhhhh..P...P..P...P..##bb###',
  '#Dhhhh#................#ggggg#',
  '#hhhhh#......TTTT......gggggg#',
  '#hhhhh#..P...TTTT...P..gggggg#',
  '#hhhhh#................#ggggg#',
  '#hhhhh#................#ggggg#',
  '#hhhhhh..P...P..P...P..#ggggg#',
  '#hhhhhh................#ggggg#',
  '#hhhhh#................gggggg#',
  '###hh#####hh##################',
  '#hhhhhhhhhhh##################',
  '#hhhhhhhShhh##################',
  '#hhhhhhhhhhh##################',
  '##############################',
] as const;

export const QUADRADO = 2;
const X0 = -30;
const Z0 = -30;
export const LIMITES: Limites = { minX: X0, maxX: X0 + MAPA[0].length * QUADRADO, minZ: Z0, maxZ: Z0 + MAPA.length * QUADRADO };
export const colunaDe = (x: number): number => Math.floor((x - X0) / QUADRADO);
export const linhaDe = (z: number): number => Math.floor((z - Z0) / QUADRADO);
export const letraEm = (coluna: number, linha: number): string => MAPA[linha]?.[coluna] ?? '#';
export const centroDe = (coluna: number, linha: number): Vec2 => v((coluna + 0.5) * QUADRADO + X0, (linha + 0.5) * QUADRADO + Z0);
export const letraDoPonto = (p: Vec2): string => letraEm(colunaDe(p.x), linhaDe(p.z));

export function quadrados(letras: string): { coluna: number; linha: number; centro: Vec2 }[] {
  return MAPA.flatMap((texto, linha) =>
    [...texto].flatMap((letra, coluna) => (letras.includes(letra) ? [{ coluna, linha, centro: centroDe(coluna, linha) }] : [])),
  );
}
const lugar = (letra: string): Vec2 => quadrados(letra)[0]!.centro;

/** As partes da festa, para luz, névoa, altura do teto e som dos passos. */
export type Zona = 'festa' | 'piscina' | 'escritorio' | 'corredor' | 'giz' | 'apagado';
export function zonaDe(p: Vec2): Zona {
  const [c, l] = [colunaDe(p.x), linhaDe(p.z)];
  if (c >= 23) return l <= 12 ? 'apagado' : 'giz';
  if (c >= 12) return l <= 7 ? 'piscina' : 'festa';
  if (l <= 9) return 'escritorio';
  return c >= 7 && l <= 20 ? 'festa' : 'corredor';
}
/** Pé-direito de cada parte, em metros. */
export const PE_DIREITO: Record<Zona, number> = { festa: 5.6, piscina: 5.6, escritorio: 2.9, corredor: 3, giz: 3.2, apagado: 3.2 };

/** Fundo da piscina: as bolinhas batem na cintura. */
export const FUNDO = -0.48;
export const PISCINA = { x0: -6, x1: 16, z0: -28, z1: -14 } as const;
export const naPiscina = (p: Vec2): boolean => p.x > PISCINA.x0 && p.x < PISCINA.x1 && p.z > PISCINA.z0 && p.z < PISCINA.z1;
/** Brinquedão no canto da piscina: escada pelo norte, plataforma e escorregador que desce para o sul. */
export const CASTELO = { x0: 7, x1: 12, x2: 15.4, z0: -28, zEscada: -26, z1: -24.6, zFim: -19.4, rampa: [12.8, 14.6], topo: 1.5, degraus: 9 } as const;

export function chaoEm(p: Vec2): number {
  if (!naPiscina(p)) return 0;
  const { x0, x1, x2, zEscada, z1, zFim, rampa, topo } = CASTELO;
  if (p.x >= x1 && p.x <= x2 && p.z <= z1) return topo;
  if (p.x >= x0 && p.x < x1 && p.z <= zEscada) return FUNDO + ((topo - FUNDO) * (p.x - x0)) / (x1 - x0);
  if (p.x >= rampa[0] && p.x <= rampa[1] && p.z > z1 && p.z < zFim) return FUNDO + ((topo - FUNDO) * (zFim - p.z)) / (zFim - z1);
  return FUNDO;
}
export const tetoEm = (p: Vec2): number => PE_DIREITO[zonaDe(p)];

export const PONTOS = {
  nascimento: lugar('S'),
  /** A porta desenhada a giz na parede do salão: olha para o norte. */
  saida: v(5, 12),
  telefone: v(-27.6, -3),
  portaAmarela: v(-25, -28),
  /** O desenho da criança, na parede do fundo da sala de giz. */
  desenho: v(28, 4),
  /** Em cima do brinquedão, um chapéu de festa com um nome. */
  lembranca: v(14.7, -27.3),
  /** Cabeceira da mesa: é onde ele espera, parado, desde antes de você. */
  trono: v(6, 0),
  /** Na parede norte da piscina, um bichinho pintado com um olho a mais. */
  olho: v(0, -28),
  /** Sala dos Fundos: a mesma dos andares de baixo, longe do mapa. */
  chegadaFundos: v(200, 2.5),
  portaFundos: v(200, 4),
  tvFundos: v(204, -2.6),
  pistasFundos: [v(198, -3.2), v(200, -3.2), v(202, -3.2)],
} as const;

/** Onde um balão pode estar preso. O nome aparece no objetivo. */
export const LUGARES: readonly { pos: Vec2; nome: string }[] = [
  { pos: v(-9.2, -27), nome: 'no escritório, ao fundo' },
  { pos: v(-27, -13.2), nome: 'no escritório, na entrada' },
  { pos: v(3, -22), nome: 'no meio das bolinhas' },
  { pos: v(27, -27), nome: 'no fundo do setor apagado' },
  { pos: v(19, -10.8), nome: 'no setor apagado, perto do giz' },
  { pos: v(26.8, 10.8), nome: 'na sala de giz' },
  { pos: v(14.6, 10.6), nome: 'no salão da festa' },
  { pos: v(-27, 10.6), nome: 'no fim do corredor' },
];

const faixas = (letras: string, altura: number): Caixa[] =>
  MAPA.flatMap((texto, linha) =>
    [...texto.matchAll(new RegExp(`[${letras}]+`, 'g'))].map((m) => {
      const [a, b] = [centroDe(m.index, linha), centroDe(m.index + m[0].length - 1, linha)];
      return caixa(a.x - 1, a.z - 1, b.x + 1, b.z + 1, altura);
    }),
  );
const emVolta = (c: Vec2, meioX: number, altura: number, meioZ = meioX): Caixa => caixa(c.x - meioX, c.z - meioZ, c.x + meioX, c.z + meioZ, altura);

/** Pés dos três arcos entre o salão e a piscina. */
export const PES_DOS_ARCOS = [-5.6, 1.45, 8.55, 15.6] as const;
export const RAIO_DA_COLUNA = 0.42;
export const RAIO_DA_TORRE = 0.72;
/** Mesa comprida da festa, com as cadeirinhas em volta. */
export const MESA = caixa(-3.4, -1, 3.4, 1, 0.8);
export const MESA_DO_TELEFONE = caixa(-28.1, -3.45, -27.3, -2.55, 0.75);
/** Cada par de baias vira uma ilha com quatro mesas e divisórias que tapam a vista. */
export const ILHAS: readonly Caixa[] = [2, 4, 6].flatMap((l) => [2, 6].map((c) => {
  const p = centroDe(c, l);
  return caixa(p.x - 0.9, p.z - 0.85, p.x + 2.9, p.z + 0.85, 1.65);
}));
/** Pilhas de caixas e móveis encostados. */
export const PILHAS: readonly Caixa[] = [caixa(-9.4, -13.6, -8, -12, 1.5), caixa(-27.9, -21.5, -27.2, -18.6, 1.9), caixa(-12, 18, -10.4, 19.8, 1.2), caixa(-19.4, 4.6, -18.1, 6.8, 1.3)];

const moveis: Caixa[] = [
  ...quadrados('P').map((q) => emVolta(q.centro, RAIO_DA_COLUNA, 3)),
  ...quadrados('B').map((q) => emVolta(q.centro, RAIO_DA_TORRE, 2.4)),
  ...PES_DOS_ARCOS.map((x) => emVolta(v(x, -13.7), 0.36, 4)),
  MESA, MESA_DO_TELEFONE, ...ILHAS, ...PILHAS,
];
const fundos: Caixa[] = [
  caixa(194.7, -4.3, 205.3, -4), caixa(194.7, 4, 205.3, 4.3), caixa(194.7, -4, 195, 4), caixa(205, -4, 205.3, 4),
];
/** A mesa da festa, a do telefone e as pilhas baixas. */
export const PULAVEIS: readonly Caixa[] = moveis.filter((c) => c.altura <= 1.3);
/** O que barra o jogador e a visão. */
export const CAIXAS_FIXAS: readonly Caixa[] = [...faixas('#', 6), ...moveis, ...fundos];
const C = CASTELO;
/** O Animador não sobe no brinquedão: quem está lá em cima respira. */
export const CAIXAS_DELE: readonly Caixa[] = [
  ...CAIXAS_FIXAS, caixa(C.x0, C.z0, C.x1, C.zEscada, 0.1), caixa(C.x1, C.z0, C.x2, C.z1, 0.1), caixa(C.rampa[0], C.z1, C.rampa[1], C.zFim, 0.1),
];
