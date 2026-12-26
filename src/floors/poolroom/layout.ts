import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';
import type { Limites } from '../../core/nav';

/**
 * Planta do andar 3, em quadrados de 2 m. A imagem e as regras leem daqui.
 * # parede · . piso seco · ~ água rasa (dá para andar) · T tanque fundo (só O Banhista) · P pilar
 * C escada em caracol · 1 2 válvulas · b pilha de boias · E saída, atrás do tanque · S chegada · D telefone
 * F porta amarela · L Lembrança
 */
export const MAPA = [
  '######################',
  '#.1..#...#EE#...#..2.#',
  '#....#..TTTTTT..#....#',
  '#.P..#..TTTTTT..#..P.#',
  '#.......TTTTTT.......#',
  '#.b..#..TTTTTT..#..b.#',
  '##~~##..TTTTTT..##~~##',
  '#~~~~#....~~....#~~~~#',
  '#~~~~#.P..~~..P.#~~~~#',
  '#~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~~~#',
  '#~~P~#~~~P~~P~~~#~P~~#',
  '##..##~~~~~~~~~~##..##',
  '#....#..........#....#',
  '#.b..#.P......P.#..L.#',
  '#....................#',
  '######....bb....######',
  '#F...#..........#...D#',
  '#....................#',
  '#....#.C..S...P.#....#',
  '#....#..........#....#',
  '######################',
] as const;

export const QUADRADO = 2;
const MEIO = (MAPA.length * QUADRADO) / 2;
export const LIMITES: Limites = { minX: -MEIO, maxX: MEIO, minZ: -MEIO, maxZ: MEIO };

export const letraEm = (coluna: number, linha: number): string => MAPA[linha]?.[coluna] ?? '#';
export const centroDe = (coluna: number, linha: number): Vec2 => v((coluna + 0.5) * QUADRADO - MEIO, (linha + 0.5) * QUADRADO - MEIO);
export const letraDoPonto = (p: Vec2): string => letraEm(Math.floor((p.x + MEIO) / QUADRADO), Math.floor((p.z + MEIO) / QUADRADO));

export function quadrados(letras: string): { coluna: number; linha: number; centro: Vec2 }[] {
  return MAPA.flatMap((texto, linha) =>
    [...texto].flatMap((letra, coluna) => (letras.includes(letra) ? [{ coluna, linha, centro: centroDe(coluna, linha) }] : [])),
  );
}

const lugar = (letra: string): Vec2 => quadrados(letra)[0]!.centro;
const junto = (letra: string, dx: number, dz: number): Vec2 => v(lugar(letra).x + dx, lugar(letra).z + dz);

export const PONTOS = {
  nascimento: lugar('S'),
  valvulas: [junto('1', 0, -0.8), junto('2', 0, -0.8)],
  boias: [lugar('b'), ...quadrados('b').slice(1).map((q) => q.centro)],
  saida: v(0, centroDe(10, 1).z - 0.6),
  telefone: junto('D', 0, -0.6),
  portaAmarela: junto('F', -0.9, 0),
  lembranca: lugar('L'),
  /** No fundo do tanque: é daqui que ele sai e para cá que ele foge. */
  toca: v(0, centroDe(10, 3).z),
  /** Sala dos Fundos: 10 x 8 m, longe do mapa, com a porta ao sul. */
  chegadaFundos: v(200, 2.5),
  portaFundos: v(200, 4),
  tvFundos: v(204, -2.6),
  pistasFundos: [v(198, -3.2), v(200, -3.2), v(202, -3.2)],
} as const;

/** Pilares dentro da água também contam como água em volta. */
const PILARES_NA_AGUA = new Set(['3,11', '9,11', '12,11', '18,11']);

/** Cada válvula seca uma metade da água rasa: 0 = oeste, 1 = leste. */
export type Lado = 0 | 1;
export const ladoDe = (p: Vec2): Lado => (p.x < 0 ? 0 : 1);

const faixas = (serve: (letra: string, coluna: number) => boolean, altura: number): Caixa[] =>
  MAPA.flatMap((texto, linha) => {
    const saida: Caixa[] = [];
    for (let inicio = 0; inicio < texto.length; inicio++) {
      if (!serve(texto[inicio]!, inicio)) continue;
      let fim = inicio;
      while (fim + 1 < texto.length && serve(texto[fim + 1]!, fim + 1)) fim++;
      const a = centroDe(inicio, linha);
      const b = centroDe(fim, linha);
      saida.push(caixa(a.x - 1, a.z - 1, b.x + 1, b.z + 1, altura));
      inicio = fim;
    }
    return saida;
  });

/** Fundo da água rasa e do tanque, em metros. */
export const RASO = -0.4;
export const FUNDO = -1.7;
/** Lados do tanque e onde a rampa e a escada dele começam (z). */
export const TANQUE_AREA = { minX: -6, maxX: 6, minZ: -18, maxZ: -8, rampa: -11, escada: -14.4, topo: -17.6 } as const;

/** Altura do chão: a água rasa é um degrau; o tanque desce em rampa e sobe em escada até a saída. */
export function chaoEm(p: Vec2): number {
  const coluna = Math.floor((p.x + MEIO) / QUADRADO);
  const linha = Math.floor((p.z + MEIO) / QUADRADO);
  const letra = letraEm(coluna, linha);
  if (letra === '~' || PILARES_NA_AGUA.has(`${coluna},${linha}`)) return RASO;
  if (letra !== 'T') return 0;
  const { maxZ, rampa, escada, topo } = TANQUE_AREA;
  if (p.z > rampa) return RASO + ((FUNDO - RASO) * (maxZ - p.z)) / (maxZ - rampa);
  if (p.z > escada) return FUNDO;
  return Math.min(0, FUNDO - (FUNDO * (escada - p.z)) / (escada - topo));
}

/** Escorregadores em caracol, em volta dos dois pilares da piscina central. */
export const ESCORREGADORES = quadrados('P').filter((q) => q.linha === 11 && Math.abs(q.centro.x) < 10).map((q) => q.centro);
export const CARACOL = lugar('C');
/** Pilares do meio da arcada, entre a chegada e a piscina. */
export const ARCADA = { z: 11, xs: [-6, -2, 2, 6] } as const;
const emVolta = (c: Vec2, meio: number, altura: number): Caixa => caixa(c.x - meio, c.z - meio, c.x + meio, c.z + meio, altura);
/** O que há dentro da água barra também O Banhista. */
const NA_AGUA: Caixa[] = ESCORREGADORES.map((c) => emVolta(c, 1, 1.4));
/** Armários e banco do vestiário, no canto sudeste. */
export const VESTIARIO = { armarios: caixa(12.2, 19.5, 19.8, 20, 1.9), banco: caixa(14, 16.2, 18, 16.6, 0.45) } as const;
const mureta = (x0: number, z0: number, x1: number, z1: number): Caixa => caixa(x0 - 0.08, z0 - 0.08, x1 + 0.08, z1 + 0.08, 0.9);
/** Mureta em volta do tanque: só se entra pelo sul e se sai pelo norte, no meio. */
export const MURETAS: readonly Caixa[] = (({ minX, maxX, minZ, maxZ }) => [
  mureta(minX, minZ, minX, maxZ), mureta(maxX, minZ, maxX, maxZ),
  ...[minZ, maxZ].flatMap((z) => [mureta(minX, z, -2, z), mureta(2, z, maxX, z)]),
])(TANQUE_AREA);
const SOLTOS: Caixa[] = [
  emVolta(CARACOL, 0.95, 3), VESTIARIO.armarios, VESTIARIO.banco, ...MURETAS,
  ...ARCADA.xs.map((x) => caixa(x - 0.25, ARCADA.z - 1, x + 0.25, ARCADA.z + 1)),
  ...PONTOS.boias.map((c) => emVolta(c, 0.3, 0.8)),
];

const PILAR = 0.4;
const paredes = faixas((letra) => letra === '#', 3);
const pilares = quadrados('P').map(({ centro: c }) => caixa(c.x - PILAR, c.z - PILAR, c.x + PILAR, c.z + PILAR));
const fundos: Caixa[] = [
  caixa(194.7, -4.3, 205.3, -4), caixa(194.7, 4, 205.3, 4.3), caixa(194.7, -4, 195, 4), caixa(205, -4, 205.3, 4),
];

export const CAIXAS_FIXAS: readonly Caixa[] = [...paredes, ...pilares, ...NA_AGUA, ...SOLTOS, ...fundos];
/** O tanque cheio: ninguém entra. Baixo, para não tapar a visão. */
export const TANQUE: readonly Caixa[] = faixas((letra) => letra === 'T', 0.1);

const ehAgua = (coluna: number, linha: number, secos: readonly boolean[]): boolean => {
  const letra = letraEm(coluna, linha);
  if (letra === 'T') return !(secos[0] && secos[1]);
  if (letra !== '~' && !PILARES_NA_AGUA.has(`${coluna},${linha}`)) return false;
  return !secos[ladoDe(centroDe(coluna, linha))];
};

export const temAgua = (p: Vec2, secos: readonly boolean[]): boolean =>
  ehAgua(Math.floor((p.x + MEIO) / QUADRADO), Math.floor((p.z + MEIO) / QUADRADO), secos);

/** Tudo o que não é água vira parede só para O Banhista; baixo, para não tapar a visão. */
export function margens(secos: readonly boolean[]): readonly Caixa[] {
  const seco = MAPA.flatMap((texto, linha) => {
    const saida: Caixa[] = [];
    for (let coluna = 0; coluna < texto.length; coluna++) {
      if (ehAgua(coluna, linha, secos)) continue;
      const c = centroDe(coluna, linha);
      saida.push(caixa(c.x - 1, c.z - 1, c.x + 1, c.z + 1, 0.1));
    }
    return saida;
  });
  return [...paredes, ...pilares, ...NA_AGUA, ...seco];
}
