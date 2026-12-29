import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';
import type { Limites } from '../../core/nav';

/**
 * Planta do andar 3, em quadrados de 2 m. A imagem e as regras leem daqui.
 * # parede · . piso seco · ~ água rasa (dá para andar) · T tanque fundo (só O Banhista) · P pilar
 * C escada em caracol · 1 2 válvulas · b pilha de boias · E saída, atrás do tanque · S chegada · D telefone
 * F porta amarela · L Lembrança · A plataforma dos tobogãs · e escada até ela
 * No meio, o prédio antigo. A oeste, o salão de colunas; a leste, os tobogãs; ao sul, a escada branca e os túneis.
 */
export const MAPA = [
  '##################################',
  '#.....#.1..#...#EE#...#..2.#AAAAA#',
  '#.....#....#..TTTTTT..#....#AAAAA#',
  '#~~.~~#.P..#..TTTTTT..#..P.#e~~~~#',
  '#~P.P~#.......TTTTTT.......#e~~~~#',
  '#~~.....b..#..TTTTTT..#..b...~~~~#',
  '#~P.P~##~~##..TTTTTT..##~~##.~~~~#',
  '#~~~~~#~~~~#....~~....#~~~~#.~~~~#',
  '#~P.P~#~~~~#.P..~~..P.#~~~~#.~~~~#',
  '#~~.~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~.~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~#~~P~#~~~P~~P~~~#~P~~#.~~~~#',
  '#~P.P~##..##~~~~~~~~~~##..##.~~P~#',
  '#~~.~~#....#..........#....#.~~~~#',
  '#~P.P~#.b..#.P......P.#..L.#.~~~~#',
  '#~~..........................~~~~#',
  '#~P.P~######....bb....######.~~~~#',
  '#~~~~~#F...#..........#...D#.~~~~#',
  '#~P.P~#....................#.~~P~#',
  '#~~.~~#....#.C..S...P.#....#.~~~~#',
  '#~P.P~#....#..........#....#.~~~~#',
  '#~~~~~##########..##########.~~~~#',
  '#~P~P~#######........#######.~~~~#',
  '#~~~~~#######~~~~~~~~#######.~~~~#',
  '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~#######~~~~~~~~#######~~~~~#',
  '##################################',
] as const;

export const QUADRADO = 2;
const X0 = -34;
const Z0 = -22;
export const LIMITES: Limites = { minX: X0, maxX: X0 + MAPA[0].length * QUADRADO, minZ: Z0, maxZ: Z0 + MAPA.length * QUADRADO };
const colunaDe = (x: number): number => Math.floor((x - X0) / QUADRADO);
const linhaDe = (z: number): number => Math.floor((z - Z0) / QUADRADO);

export const letraEm = (coluna: number, linha: number): string => MAPA[linha]?.[coluna] ?? '#';
export const centroDe = (coluna: number, linha: number): Vec2 => v((coluna + 0.5) * QUADRADO + X0, (linha + 0.5) * QUADRADO + Z0);
export const letraDoPonto = (p: Vec2): string => letraEm(colunaDe(p.x), linhaDe(p.z));

export function quadrados(letras: string): { coluna: number; linha: number; centro: Vec2 }[] {
  return MAPA.flatMap((texto, linha) =>
    [...texto].flatMap((letra, coluna) => (letras.includes(letra) ? [{ coluna, linha, centro: centroDe(coluna, linha) }] : [])),
  );
}

const lugar = (letra: string): Vec2 => quadrados(letra)[0]!.centro;
const junto = (letra: string, dx: number, dz: number): Vec2 => v(lugar(letra).x + dx, lugar(letra).z + dz);

/** A escada branca: sobe três quartos de volta em torno da coluna, da água até o patamar do dreno sul. */
export const ESPIRAL = { x: 0, z: 28, dentro: 0.72, fora: 2.3, volta: Math.PI * 1.5, patamar: Math.PI / 3, topo: 2.4 } as const;
/** Ângulo em volta da escada: 0 ao norte, crescendo para o leste. */
const anguloNaEspiral = (p: Vec2): number => (Math.atan2(p.x - ESPIRAL.x, ESPIRAL.z - p.z) + Math.PI * 2) % (Math.PI * 2);
export const pontoNaEspiral = (angulo: number, raio: number): Vec2 => v(ESPIRAL.x + Math.sin(angulo) * raio, ESPIRAL.z - Math.cos(angulo) * raio);
const naEscadaBranca = (p: Vec2): boolean => Math.hypot(p.x - ESPIRAL.x, p.z - ESPIRAL.z) <= ESPIRAL.fora;
export const ANGULO_DO_DRENO = ESPIRAL.volta - 0.5;

/** Plataforma dos tobogãs e a escada reta que sobe até ela (z do pé e do alto). */
export const ALTO = { altura: 2.2, pe: -12, alto: -16 } as const;

export const PONTOS = {
  nascimento: lugar('S'),
  valvulas: [junto('1', 0, -0.8), junto('2', 0, -0.8), pontoNaEspiral(ANGULO_DO_DRENO, 1.1)],
  /** Altura do piso diante de cada válvula. */
  alturas: [0, 0, ESPIRAL.topo],
  boias: [lugar('b'), ...quadrados('b').slice(1).map((q) => q.centro)],
  saida: v(0, centroDe(0, 1).z - 0.6),
  telefone: junto('D', 0, -0.6),
  portaAmarela: junto('F', -0.9, 0),
  lembranca: lugar('L'),
  /** No fundo do tanque: é daqui que ele sai e para cá que ele foge. */
  toca: v(0, centroDe(0, 3).z),
  /** Com o meio já seco, só resta a ele a água do sul. */
  tocaDoSul: v(-27, 30),
  /** Sala dos Fundos: 10 x 8 m, longe do mapa, com a porta ao sul. */
  chegadaFundos: v(200, 2.5),
  portaFundos: v(200, 4),
  tvFundos: v(204, -2.6),
  pistasFundos: [v(198, -3.2), v(200, -3.2), v(202, -3.2)],
} as const;

/** Pilares dentro da água também contam como água em volta. */
const PILARES_SECOS = new Set(['8,3', '25,3', '13,8', '20,8', '13,14', '20,14', '20,19']);

/** Cada válvula seca uma parte da água rasa: 0 = oeste, 1 = leste, 2 = sul. */
export type Lado = 0 | 1 | 2;
export const SUL = 20;
export const ladoDe = (p: Vec2): Lado => (p.z > SUL ? 2 : p.x < 0 ? 0 : 1);

const faixas = (serve: (letra: string, coluna: number, linha: number) => boolean, altura: number): Caixa[] =>
  MAPA.flatMap((texto, linha) => {
    const saida: Caixa[] = [];
    for (let inicio = 0; inicio < texto.length; inicio++) {
      if (!serve(texto[inicio]!, inicio, linha)) continue;
      let fim = inicio;
      while (fim + 1 < texto.length && serve(texto[fim + 1]!, fim + 1, linha)) fim++;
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

/** Pilares dentro da água também contam como água em volta. */
const letraDeAgua = (coluna: number, linha: number): boolean => {
  const letra = letraEm(coluna, linha);
  return letra === '~' || (letra === 'P' && !PILARES_SECOS.has(`${coluna},${linha}`));
};

function alturaDaEspiral(p: Vec2): number | null {
  if (!naEscadaBranca(p)) return null;
  const a = anguloNaEspiral(p);
  if (a > ESPIRAL.volta) return null;
  return RASO + (ESPIRAL.topo - RASO) * Math.min(1, a / (ESPIRAL.volta - ESPIRAL.patamar));
}

/** Altura do chão: a água rasa é um degrau; o tanque desce em rampa e sobe em escada até a saída. */
export function chaoEm(p: Vec2): number {
  const [coluna, linha] = [colunaDe(p.x), linhaDe(p.z)];
  const letra = letraEm(coluna, linha);
  if (letraDeAgua(coluna, linha)) return alturaDaEspiral(p) ?? RASO;
  if (letra === 'A') return ALTO.altura;
  if (letra === 'e') return (ALTO.altura * (ALTO.pe - p.z)) / (ALTO.pe - ALTO.alto);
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
const NA_AGUA: Caixa[] = [
  ...ESCORREGADORES.map((c) => emVolta(c, 1, 1.4)),
  // Debaixo dos tobogãs não se passa.
  caixa(25.3, -16, 31.8, -6.7, 1.3),
];
/** Coluna da escada branca, em três fatias para ficar quase redonda. */
const COLUNA: Caixa[] = [[0.7, 0.28], [0.5, 0.5], [0.28, 0.7]].map(([a, b]) => caixa(ESPIRAL.x - a!, ESPIRAL.z - b!, ESPIRAL.x + a!, ESPIRAL.z + b!, 6));
/** Túneis redondos do sul: no pé da curva o piso é mais estreito que o vão. */
export const TUNEIS = [{ x0: -22, x1: -8 }, { x0: 8, x1: 22 }] as const;
export const TUNEL = { z: 28, y: 1.15, raio: 2, meiaLargura: 1.3 } as const;
const BEIRAS_DO_TUNEL: Caixa[] = TUNEIS.flatMap(({ x0, x1 }) => [
  caixa(x0, TUNEL.z - 2, x1, TUNEL.z - TUNEL.meiaLargura), caixa(x0, TUNEL.z + TUNEL.meiaLargura, x1, TUNEL.z + 2),
]);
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

/** Colunas do salão oeste são grossas; as do prédio antigo, finas. */
export const raioDoPilar = (p: Vec2): number => (p.x < -22 ? 0.55 : 0.38);
const paredes = faixas((letra) => letra === '#', 3);
const pilares = quadrados('P').map(({ centro: c }) => emVolta(c, raioDoPilar(c) + 0.02, 3));
const fundos: Caixa[] = [
  caixa(194.7, -4.3, 205.3, -4), caixa(194.7, 4, 205.3, 4.3), caixa(194.7, -4, 195, 4), caixa(205, -4, 205.3, 4),
];

export const CAIXAS_FIXAS: readonly Caixa[] = [...paredes, ...pilares, ...NA_AGUA, ...COLUNA, ...BEIRAS_DO_TUNEL, ...SOLTOS, ...fundos];
export const PULAVEIS: readonly Caixa[] = [VESTIARIO.banco];
/** O tanque cheio: ninguém entra. Baixo, para não tapar a visão. */
export const TANQUE: readonly Caixa[] = faixas((letra) => letra === 'T', 0.1);

const ehAgua = (coluna: number, linha: number, secos: readonly boolean[]): boolean => {
  if (letraEm(coluna, linha) === 'T') return !secos.every(Boolean);
  if (!letraDeAgua(coluna, linha)) return false;
  return !secos[ladoDe(centroDe(coluna, linha))];
};

export const temAgua = (p: Vec2, secos: readonly boolean[]): boolean =>
  ehAgua(colunaDe(p.x), linhaDe(p.z), secos);

/** Tudo o que não é água vira parede só para O Banhista; baixo, para não tapar a visão. */
export function margens(secos: readonly boolean[]): readonly Caixa[] {
  const seco = faixas((_, coluna, linha) => !ehAgua(coluna, linha, secos), 0.1);
  return [...paredes, ...pilares, ...NA_AGUA, ...BEIRAS_DO_TUNEL, emVolta(v(ESPIRAL.x, ESPIRAL.z), ESPIRAL.fora, 0.1), ...seco];
}

/** Trilhos dos tobogãs: x, altura e z, da plataforma até a água. */
const TRILHOS: readonly (readonly (readonly [number, number, number])[])[] = [
  [[26.5, 2.2, -16.3], [26.5, 2.05, -14.8], [25.9, 1.55, -12.7], [27, 1, -10.6], [26.1, 0.5, -8.6], [26.5, 0.16, -7], [26.5, -0.02, -5.7]],
  [[30.8, 2.2, -16.3], [31.1, 2.02, -14.4], [31.2, 1.8, -12], [29.8, 1.52, -10.5], [28.4, 1.27, -11.9], [29.7, 1.02, -13.3], [31.1, 0.74, -11.8], [30.8, 0.36, -9], [30, 0.12, -7.2], [29.8, -0.02, -5.7]],
];
export interface Trilho { readonly pontos: readonly (readonly [number, number, number])[]; readonly metros: readonly number[] }
/** Curva suave (Catmull-Rom) por todos os pontos, com a distância andada até cada um. */
export const TOBOGAS: readonly Trilho[] = TRILHOS.map((p) => {
  const pontos: [number, number, number][] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)]!, p[i]!, p[i + 1]!, p[Math.min(p.length - 1, i + 2)]!];
    for (let k = 0; k < 12; k++) {
      const t = k / 12;
      pontos.push([0, 1, 2].map((e) => 0.5 * (2 * b[e]! + (c[e]! - a[e]!) * t + (2 * a[e]! - 5 * b[e]! + 4 * c[e]! - d[e]!) * t * t + (3 * b[e]! - a[e]! - 3 * c[e]! + d[e]!) * t ** 3)) as [number, number, number]);
    }
  }
  pontos.push([...p.at(-1)!]);
  const metros = [0];
  for (let i = 1; i < pontos.length; i++) metros.push(metros[i - 1]! + Math.hypot(...[0, 1, 2].map((e) => pontos[i]![e]! - pontos[i - 1]![e]!)));
  return { pontos, metros };
});
export const comprimentoDo = (t: Trilho): number => t.metros.at(-1)!;
/** Lugar no trilho a `s` metros do alto. */
export function lugarNoTrilho(t: Trilho, s: number): { pos: Vec2; altura: number } {
  let i = 1;
  while (i < t.metros.length - 1 && t.metros[i]! < s) i++;
  const [a, b] = [t.pontos[i - 1]!, t.pontos[i]!];
  const k = Math.min(1, Math.max(0, (s - t.metros[i - 1]!) / (t.metros[i]! - t.metros[i - 1]!)));
  return { pos: v(a[0] + (b[0] - a[0]) * k, a[2] + (b[2] - a[2]) * k), altura: a[1] + (b[1] - a[1]) * k };
}

/** Água que entra pela parede e enche a piscina. (nx, nz) aponta para dentro do salão. */
export const QUEDAS = [
  { x: -10, z: 3, nx: 1, nz: 0, y: 1.9 }, { x: 10, z: 3, nx: -1, nz: 0, y: 1.9 },
  { x: -32, z: -4, nx: 1, nz: 0, y: 2.3 }, { x: -32, z: 14, nx: 1, nz: 0, y: 2.3 }, { x: 32, z: 11, nx: -1, nz: 0, y: 2.3 },
  { x: -8, z: 25, nx: 1, nz: 0, y: 2.6 }, { x: 8, z: 31.2, nx: -1, nz: 0, y: 2.6 },
] as const;
/** Canos que, de tempos em tempos, cospem bolinhas coloridas. */
export const CANOS = [
  { x: 32, z: 1, nx: -1, nz: 0, y: 2.7 }, { x: -4.5, z: 32, nx: 0, nz: -1, y: 3 }, { x: -32, z: 5, nx: 1, nz: 0, y: 2.7 },
] as const;
