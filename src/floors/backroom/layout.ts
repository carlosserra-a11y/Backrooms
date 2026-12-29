import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';
import { CAIXAS_DOS_MOVEIS } from './mobilia';

/**
 * Planta do andar 2. A cena 3D e as regras leem daqui.
 * Cada letra é um quadrado de 2 m; a linha 0 é o norte (z negativo).
 *   #  parede        .  piso            P  pilar no meio do quadrado
 *   b  forro rebaixado (2,2 m)          H  buraco no chão com cadeiras
 *   S  chegada       M  monitor         1 2 3  disjuntores
 *   T  telefone      F  porta amarela   L  Lembrança      E  saída
 */
export const MAPA = [
  '########################',
  '#1....#....E.....#....3#',
  '#.....#..P...P...#.P...#',
  '#..P..#..........#.....#',
  '#........P...P.........#',
  '#.....###..####..###...#',
  '###.###..........###.###',
  '#.....#..bbbbbb..#.....#',
  '#.P...#..b####b..#...P.#',
  '#........b#M.bb........#',
  '#.P...#..b####b..#...P.#',
  '#.....#..bbbbbb..#.....#',
  '####.###........###.####',
  '#......#..HHHH..#......#',
  '#.P..P.#..HHHH..#.P..P.#',
  '#.........HHHH.........#',
  '#.P..P.#........#.P..P.#',
  '#......#..P..P..#......#',
  '##.#####........#####.##',
  '#T....#..........#....L#',
  '#.....#...#..#...#.....#',
  '#.........#..#.........#',
  '#..F..#...#S.#...#..2..#',
  '########################',
] as const;

export const QUADRADO = 2;
export const ALTURA_DO_FORRO = 2.8;
export const ALTURA_REBAIXADA = 2.2;
export const LADO_DO_PILAR = 0.8;
const MEIO = (MAPA.length * QUADRADO) / 2;
export const LIMITES = { minX: -MEIO, maxX: MEIO, minZ: -MEIO, maxZ: MEIO };

export const letraEm = (coluna: number, linha: number): string => MAPA[linha]?.[coluna] ?? '#';
export const centroDe = (coluna: number, linha: number): Vec2 => v((coluna + 0.5) * QUADRADO - MEIO, (linha + 0.5) * QUADRADO - MEIO);
export const letraDoPonto = (p: Vec2): string => letraEm(Math.floor((p.x + MEIO) / QUADRADO), Math.floor((p.z + MEIO) / QUADRADO));

/** Todos os quadrados com uma das letras. */
export function quadrados(letras: string): { coluna: number; linha: number; centro: Vec2 }[] {
  return MAPA.flatMap((texto, linha) =>
    [...texto].flatMap((letra, coluna) => (letras.includes(letra) ? [{ coluna, linha, centro: centroDe(coluna, linha) }] : [])),
  );
}

const lugar = (letra: string): Vec2 => quadrados(letra)[0]!.centro;
const junto = (letra: string, dx: number, dz: number): Vec2 => v(lugar(letra).x + dx, lugar(letra).z + dz);

/** Onde as coisas ficam (encostadas na parede). Quem está no norte do quadrado olha para o sul. */
export const PONTOS = {
  nascimento: lugar('S'),
  monitor: junto('M', -0.6, 0),
  disjuntores: [junto('1', 0, -0.9), junto('2', 0, 0.9), junto('3', 0, -0.9)],
  /** Relógio de parede ao lado de cada disjuntor, na face da parede. */
  relogios: [junto('1', 2, -1), junto('2', 2, 1), junto('3', -2, -1)],
  telefone: junto('T', 0, -0.6),
  portaAmarela: junto('F', 0, 1),
  lembranca: junto('L', 0.4, -0.4),
  saida: junto('E', 0, -1),
  /** Sala dos Fundos: 10 x 8 m, longe do mapa, com a porta ao sul. */
  chegadaFundos: v(200, 2.5),
  portaFundos: v(200, 4),
  tvFundos: v(204, -2.6),
  pistasFundos: [v(198, -3.2), v(200, -3.2), v(202, -3.2)],
  surgimentos: [centroDe(3, 9), centroDe(20, 9), centroDe(4, 15), centroDe(19, 15), centroDe(11, 4)],
} as const;

/** Setores de luz: cada disjuntor apaga o seu. 0 = noroeste, 1 = sul, 2 = nordeste. */
export type Setor = 0 | 1 | 2;
export const setorDe = (p: Vec2): Setor => (p.z > 1 ? 1 : p.x < 0 ? 0 : 2);

export interface Lampada extends Vec2 {
  setor: Setor;
  /** Lâmpada ruim: pisca, e é onde O Zumbido consegue existir. */
  ruim: boolean;
}

/** Fluorescentes espalhadas sem regularidade, como no filme: umas juntas, outras faltando. */
export const LAMPADAS: readonly Lampada[] = quadrados('.b13S2TFLE').flatMap(({ coluna, linha, centro }) => {
  const sorte = (coluna * 7 + linha * 13 + ((coluna * linha) % 5)) % 11;
  if ((coluna + linha * 2) % 4 !== 0 || sorte === 3) return [];
  return [{ ...centro, setor: setorDe(centro), ruim: sorte % 4 === 1 }];
});

const paredes: Caixa[] = MAPA.flatMap((texto, linha) =>
  [...texto.matchAll(/#+/g)].map((trecho) => {
    const a = centroDe(trecho.index, linha);
    const b = centroDe(trecho.index + trecho[0].length - 1, linha);
    return caixa(a.x - 1, a.z - 1, b.x + 1, b.z + 1);
  }),
);
const meioPilar = LADO_DO_PILAR / 2;
const pilares = quadrados('P').map(({ centro: c }) => caixa(c.x - meioPilar, c.z - meioPilar, c.x + meioPilar, c.z + meioPilar));
/** O buraco: não se cai, há um guarda-corpo baixo em volta. */
export const BURACO = (() => {
  const q = quadrados('H');
  const primeiro = q[0]!.centro;
  const ultimo = q[q.length - 1]!.centro;
  return caixa(primeiro.x - 1, primeiro.z - 1, ultimo.x + 1, ultimo.z + 1, 0.9);
})();

const fundos: Caixa[] = [
  caixa(194.7, -4.3, 205.3, -4), caixa(194.7, 4, 205.3, 4.3), caixa(194.7, -4, 195, 4), caixa(205, -4, 205.3, 4),
];
const mesas = [PONTOS.telefone, v(PONTOS.tvFundos.x, PONTOS.tvFundos.z - 0.7)].map((p) => caixa(p.x - 0.43, p.z - 0.31, p.x + 0.43, p.z + 0.31, 0.7));
const mesaDoMonitor = caixa(PONTOS.monitor.x - 0.35, PONTOS.monitor.z - 0.6, PONTOS.monitor.x + 0.35, PONTOS.monitor.z + 0.6, 0.75);

/** Arquivo e caixas de papelão dos Fundos, e o abajur da Lembrança. */
const objetos: Caixa[] = [
  caixa(195, -4, 195.55, -3.45, 1.35), caixa(204.4, 2.9, 205, 4, 0.75), caixa(21.2, 14.4, 21.6, 14.8, 1.5),
];

export const PULAVEIS: readonly Caixa[] = [...mesas, mesaDoMonitor, ...CAIXAS_DOS_MOVEIS].filter((c) => c.altura <= 1);
export const CAIXAS_FIXAS: readonly Caixa[] = [...paredes, ...pilares, BURACO, ...fundos, ...mesas, mesaDoMonitor, ...objetos, ...CAIXAS_DOS_MOVEIS];
