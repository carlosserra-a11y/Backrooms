import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';
import type { Limites } from '../../core/nav';

/**
 * Planta do andar 4, em quadrados de 2 m. A imagem e as regras leem daqui.
 * # parede · . piso polido · g gramado · k carpete do parquinho · p plataforma · t vagão · l loja acesa
 * v prédio com a cidade em miniatura · j janela que dá para ela · n vazio com nuvens (não se entra)
 * e escada do muro · A patamar no alto dela · P pilar · X escada rolante parada · Q quiosque · y vaso
 * b banco · m mapa do shopping · S chegada · D telefone · L Lembrança
 * No meio, o átrio; ao norte, o gramado; a leste, a estação; a oeste, o parquinho.
 */
export const MAPA = [
  '##################################',
  '#vvvvvvv##geeeAAgggggggg##pppnnnn#',
  '#vvvvvvv##gggggggggggggg##pppnnnn#',
  '#vvvvvvv##gggggggggggggg##pppnnnn#',
  '#vvvvvvv##gggggggggggggg##pppnnnn#',
  '#vvvvvvv##gggggggggggggg..pppttnn#',
  '#vvvvvvv##gggggggggggggg..pppttnn#',
  '#jjjjjjj##gggggggggggggg##pppttnn#',
  '#.........gggggggggggggg##pppttnn#',
  '#.........gggggggggggggg##pbpttnn#',
  '###..##########....#######pppttnn#',
  '#kkkkkkk#................#pppttnn#',
  '#kkkkkkk#..P..P....P..P...pppttnn#',
  '#kkkkkkk..................pbpttnn#',
  '#kkkkkkk.....y..XX..y....#pppttnn#',
  '#kkkkkkk#..P....XX....P..#pppttnn#',
  '#kkkkkkk#.......XX.......#ppptLnn#',
  '#kkkkkkk#.Q.....XX.....Q.#pppnnnn#',
  '#kkkkkkk#..P....XX....P...pppnnnn#',
  '#kkkkkkk......y....y......pppnnnn#',
  '#kkkkkkk...b..P....P..b..#pppnnnn#',
  '#kkkkkkk#....m...........#pppnnnn#',
  '####..#########....##....#########',
  '####..#######......#llllll########',
  '#............m.....#llllll########',
  '#...............S..#lllllD########',
  '#...######.........#llllll########',
  '##################################',
] as const;

export const QUADRADO = 2;
const X0 = -34;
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

/** As partes do shopping, para luz, névoa, altura do teto e som dos passos. */
export type Zona = 'atrio' | 'gramado' | 'estacao' | 'parquinho' | 'loja' | 'corredor';
export function zonaDe(p: Vec2): Zona {
  const [c, l] = [colunaDe(p.x), linhaDe(p.z)];
  if (c >= 26) return 'estacao';
  if (l <= 9) return c >= 10 && c <= 23 ? 'gramado' : 'corredor';
  if (l >= 11 && l <= 21) return c <= 7 ? 'parquinho' : c === 8 || c === 25 ? 'corredor' : 'atrio';
  return l >= 23 && c >= 20 ? 'loja' : 'corredor';
}
/** Pé-direito de cada parte, em metros. */
export const PE_DIREITO: Record<Zona, number> = { atrio: 7, gramado: 7, estacao: 4.4, parquinho: 3.4, loja: 3.4, corredor: 3.4 };
/** Dentro do vagão o teto é baixo. */
export const VAGAO = { x0: 24, x1: 28, z0: -20, z1: 4, teto: 2.6, portas: [-16, -8, 0], largura: 1.6 } as const;
export const tetoEm = (p: Vec2): number => (p.x > VAGAO.x0 && p.z > VAGAO.z0 && p.z < VAGAO.z1 ? VAGAO.teto : PE_DIREITO[zonaDe(p)]);

/** A escada encostada no muro do norte: sobe para o leste até o patamar da porta amarela. */
export const ESCADA = { x0: -12, x1: -6, x2: -2, z0: -28, z1: -26, topo: 2.4, degraus: 12 } as const;
export function chaoEm(p: Vec2): number {
  const { x0, x1, x2, z1, topo } = ESCADA;
  if (p.z > z1 || p.x < x0 || p.x > x2) return 0;
  return topo * Math.min(1, (p.x - x0) / (x1 - x0));
}

export const PONTOS = {
  nascimento: lugar('S'),
  /** A porta preta, sozinha no gramado: olha para o sul. */
  saida: v(6, -21),
  cama: v(-3, -17),
  telefone: v(lugar('D').x + 0.3, lugar('D').z),
  portaAmarela: v(-4, ESCADA.z0),
  peDaEscada: v(-13, -26.6),
  lembranca: v(27.3, lugar('L').z),
  mapas: quadrados('m').map((q) => q.centro),
  /** Olhando para o teto deste ponto, a câmera encontra o Olho. */
  olho: v(0, 6.5),
  /** De onde O Passageiro sai pela primeira vez: a ponta do vagão. */
  partida: v(25.6, -18),
  /** Sala dos Fundos: a mesma dos andares de baixo, longe do mapa. */
  chegadaFundos: v(200, 2.5),
  portaFundos: v(200, 4),
  tvFundos: v(204, -2.6),
  pistasFundos: [v(198, -3.2), v(200, -3.2), v(202, -3.2)],
} as const;

const faixas = (letras: string, altura: number): Caixa[] =>
  MAPA.flatMap((texto, linha) =>
    [...texto.matchAll(new RegExp(`[${letras}]+`, 'g'))].map((m) => {
      const [a, b] = [centroDe(m.index, linha), centroDe(m.index + m[0].length - 1, linha)];
      return caixa(a.x - 1, a.z - 1, b.x + 1, b.z + 1, altura);
    }),
  );
const emVolta = (c: Vec2, meioX: number, altura: number, meioZ = meioX): Caixa => caixa(c.x - meioX, c.z - meioZ, c.x + meioX, c.z + meioZ, altura);

export const RAIO_DO_PILAR = 0.6;
/** Lateral do vagão, com três portas abertas. */
const beiras = [VAGAO.z0, ...VAGAO.portas.flatMap((z) => [z - VAGAO.largura / 2, z + VAGAO.largura / 2]), VAGAO.z1];
export const LATERAIS: readonly Caixa[] = Array.from({ length: beiras.length / 2 }, (_, i) => caixa(VAGAO.x0 - 0.08, beiras[i * 2]!, VAGAO.x0 + 0.08, beiras[i * 2 + 1]!, 2.6));
/** Bancos do vagão, encostados na janela do lado das nuvens. */
export const BANCOS_DO_VAGAO = [-18, -13, -8, -3] as const;

/** Brinquedos do parquinho: a imagem desenha cada um em cima da própria caixa. */
export const BRINQUEDOS = {
  casinha: caixa(-31.4, -6.4, -28.6, -3.6, 2.6),
  piscina: caixa(-24, 5.4, -19.4, 10, 0.6),
  tunel: caixa(-30.6, 3, -27.2, 4.8, 1.5),
  carrossel: caixa(-23.2, -3.4, -20.4, -0.6, 1.9),
  cogumelo: caixa(-30.6, 9.2, -29.4, 10.4, 1.7),
} as const;
/** Gôndolas da loja acesa. */
export const GONDOLAS: readonly Caixa[] = [caixa(8.4, 19.4, 9.4, 21.8, 1.35), caixa(12.4, 19.4, 13.4, 21.8, 1.35)];
export const BALCAO = caixa(14.6, 22.6, 16, 24, 1);
/** Lixeiras de lata, sempre encostadas em alguma coisa. */
export const LIXEIRAS: readonly Caixa[] = ([[-15.6, 2.8], [15.6, 6.6], [-7.6, 17.6], [18.4, -7.4], [18.4, 6]] as const).map(([x, z]) => caixa(x - 0.24, z - 0.24, x + 0.24, z + 0.24, 0.78));
const MESA_DO_TELEFONE = caixa(17.2, 20.5, 18, 21.5, 0.75);

const moveis: Caixa[] = [
  ...quadrados('P').map((q) => emVolta(q.centro, RAIO_DO_PILAR, 3)),
  ...quadrados('Q').map((q) => emVolta(q.centro, 0.95, 2.5)),
  ...quadrados('y').map((q) => emVolta(q.centro, 0.55, 2.2)),
  ...quadrados('b').map((q) => emVolta(q.centro, 0.9, 0.45, 0.3)),
  ...PONTOS.mapas.map((c) => emVolta(c, 0.55, 2.1, 0.14)),
  ...faixas('X', 3),
  emVolta(PONTOS.cama, 0.75, 0.55, 1.1),
  // A porta preta tapa a vista, mas só a largura dela.
  emVolta(PONTOS.saida, 0.62, 2.2, 0.1),
  ...LATERAIS,
  ...BANCOS_DO_VAGAO.map((z) => caixa(27.25, z - 1, 28, z + 1, 0.5)),
  ...Object.values(BRINQUEDOS), ...GONDOLAS, BALCAO, MESA_DO_TELEFONE, ...LIXEIRAS,
];
const fundos: Caixa[] = [
  caixa(194.7, -4.3, 205.3, -4), caixa(194.7, 4, 205.3, 4.3), caixa(194.7, -4, 195, 4), caixa(205, -4, 205.3, 4),
];
/** Bancos, lixeiras, balcão e a cama. O vazio e a cidade não: ali é o fim do mundo. */
export const PULAVEIS: readonly Caixa[] = moveis.filter((c) => c.altura <= 1);
/** O que barra o jogador e a visão. O vazio e a cidade são barreiras baixas: dá para ver por cima. */
export const CAIXAS_FIXAS: readonly Caixa[] = [...faixas('#', 7), ...faixas('vjn', 1), ...moveis, ...fundos];
/** O Passageiro não sobe a escada do muro: quem está lá em cima respira. */
export const CAIXAS_DELE: readonly Caixa[] = [...CAIXAS_FIXAS, caixa(ESCADA.x0, ESCADA.z0, ESCADA.x2, ESCADA.z1, 0.1)];
