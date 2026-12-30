import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';
import type { Limites } from '../../core/nav';
import type { LimitesDoComodo } from '../../render/obra';
import { PAREDES_DOS_FUNDOS, type Planta } from '../comum/andar';

/**
 * Andar 8: cômodos sem teto em cima das nuvens. Norte = -z.
 * Um corredor de flores azuis no meio, dois quartos a oeste, dois a leste e um campo de nuvens ao norte,
 * onde uma nuvem maior que as outras dorme.
 */
export const LIMITES: Limites = { minX: -25, maxX: 25, minZ: -29, maxZ: 28 };
export const ALTURA = 3.3;
export const GROSSURA = 0.3;

export type NomeDoComodo = 'corredor' | 'dormitorio' | 'varal' | 'banho' | 'berco';
export const COMODOS: Record<NomeDoComodo, { x0: number; z0: number; x1: number; z1: number }> = {
  corredor: { x0: -2.6, z0: -15, x1: 2.6, z1: 27 },
  dormitorio: { x0: -17, z0: 6, x1: -2.6, z1: 22 },
  varal: { x0: -17, z0: -15, x1: -2.6, z1: 6 },
  banho: { x0: 2.6, z0: 10, x1: 17, z1: 22 },
  berco: { x0: 2.6, z0: -15, x1: 17, z1: 10 },
};
/** O campo aberto, entre os bancos de nuvem. */
export const CAMPO = { x0: -24, z0: -28, x1: 24, z1: -15 } as const;

export function limitesDe(nome: NomeDoComodo): LimitesDoComodo {
  const c = COMODOS[nome];
  const g = GROSSURA / 2;
  return [(c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2, (c.x1 - c.x0) / 2 - g, (c.z1 - c.z0) / 2 - g];
}
export function comodoDe(p: Vec2): NomeDoComodo | null {
  for (const nome of Object.keys(COMODOS) as NomeDoComodo[]) {
    const c = COMODOS[nome];
    if (p.x > c.x0 && p.x < c.x1 && p.z > c.z0 && p.z < c.z1) return nome;
  }
  return null;
}

export interface Vao { em: number; largura: number; base: number; topo: number; janela: boolean }
export interface Parede { eixo: 'x' | 'z'; plano: number; de: number; ate: number; a: NomeDoComodo | null; b: NomeDoComodo | null; vaos: readonly Vao[] }
/** Todo vão acaba em arco: `topo` é o alto do arco. */
const janela = (em: number, largura = 1.7): Vao => ({ em, largura, base: 1.05, topo: 2.7, janela: true });
const arco = (em: number, largura = 2.2, topo = 2.85): Vao => ({ em, largura, base: 0, topo, janela: false });
/** `a` é o lado de coordenada menor; `b`, o maior. */
export const PAREDES: readonly Parede[] = [
  { eixo: 'z', plano: -2.6, de: -15, ate: 6, a: 'varal', b: 'corredor', vaos: [arco(-8)] },
  { eixo: 'z', plano: -2.6, de: 6, ate: 22, a: 'dormitorio', b: 'corredor', vaos: [arco(14)] },
  { eixo: 'z', plano: -2.6, de: 22, ate: 27, a: null, b: 'corredor', vaos: [] },
  { eixo: 'z', plano: 2.6, de: -15, ate: 10, a: 'corredor', b: 'berco', vaos: [arco(0)] },
  { eixo: 'z', plano: 2.6, de: 10, ate: 22, a: 'corredor', b: 'banho', vaos: [arco(17)] },
  { eixo: 'z', plano: 2.6, de: 22, ate: 27, a: 'corredor', b: null, vaos: [] },
  { eixo: 'x', plano: 27, de: -2.6, ate: 2.6, a: 'corredor', b: null, vaos: [janela(0)] },
  { eixo: 'x', plano: -15, de: -17, ate: -2.6, a: null, b: 'varal', vaos: [arco(-10)] },
  { eixo: 'x', plano: -15, de: -2.6, ate: 2.6, a: null, b: 'corredor', vaos: [arco(0, 3, 3)] },
  { eixo: 'x', plano: -15, de: 2.6, ate: 17, a: null, b: 'berco', vaos: [arco(10)] },
  { eixo: 'z', plano: -17, de: -15, ate: 6, a: null, b: 'varal', vaos: [janela(-5), janela(1)] },
  { eixo: 'z', plano: -17, de: 6, ate: 22, a: null, b: 'dormitorio', vaos: [janela(10), janela(14), janela(18)] },
  { eixo: 'x', plano: 22, de: -17, ate: -2.6, a: 'dormitorio', b: null, vaos: [] },
  { eixo: 'x', plano: 22, de: 2.6, ate: 17, a: 'banho', b: null, vaos: [janela(12.6)] },
  { eixo: 'x', plano: 6, de: -17, ate: -2.6, a: 'varal', b: 'dormitorio', vaos: [arco(-11.5)] },
  { eixo: 'x', plano: 10, de: 2.6, ate: 17, a: 'berco', b: 'banho', vaos: [arco(12)] },
  { eixo: 'z', plano: 17, de: -15, ate: 10, a: 'berco', b: null, vaos: [janela(-7), janela(4)] },
  { eixo: 'z', plano: 17, de: 10, ate: 22, a: 'banho', b: null, vaos: [janela(16)] },
];

/** O relógio de pé que parou: mostra a hora em que todos dormiram. */
export const RELOGIO = { pos: v(2.12, 8), giro: -Math.PI / 2, junto: v(1.2, 8) } as const;

/** Cada despertador está num de dois lugares, sorteado. `junto`: de onde se alcança. */
export const DESPERTADORES = [
  { nome: 'do dormitório', lugares: [{ pos: v(-16.2, 21.2), perto: 'no canto do fundo, a oeste' }, { pos: v(-3.5, 6.9), perto: 'no canto ao lado do corredor' }] },
  { nome: 'dos lençóis ou da pia', lugares: [{ pos: v(-3.5, -14.2), perto: 'atrás dos lençóis, a nordeste do varal' }, { pos: v(16.2, 21.2), perto: 'no canto do banheiro, a leste' }] },
  { nome: 'do berço ou das nuvens', lugares: [{ pos: v(3.5, -14.2), perto: 'no canto do quarto do berço' }, { pos: v(21.4, -19), perto: 'no campo de nuvens, a leste' }] },
] as const;
export const todosOsLugares = DESPERTADORES.flatMap((d) => d.lugares.map((l) => l.pos));

/** Camas comuns: barram ele, mas você passa por cima com o pulo. `giro` em quartos de volta (0 = cabeceira ao sul). */
export const CAMAS = [
  { pos: v(-13.8, 20.6), giro: 0 }, { pos: v(-11.2, 20.6), giro: 0 }, { pos: v(-8.6, 20.6), giro: 0 }, { pos: v(-6, 20.6), giro: 0 },
  { pos: v(-15.4, 7.5), giro: 2 }, { pos: v(-8.2, 7.5), giro: 2 }, { pos: v(-5.6, 7.5), giro: 2 },
  { pos: v(-9.4, 14), giro: 1 }, { pos: v(-9.4, 16.2), giro: 1 },
] as const;
/** Cabanas de lençol: agachado lá dentro, ele não acha você. `giro`: para onde a entrada olha (0 = norte). */
export const CABANAS = [
  { pos: v(-14.6, 13.6), giro: 3 },
  { pos: v(14.6, 6.4), giro: 0 },
  { pos: v(-16.5, -22.5), giro: 3 },
] as const;
export const naCabana = (p: Vec2): boolean => CABANAS.some(({ pos }) => Math.max(Math.abs(p.x - pos.x), Math.abs(p.z - pos.z)) < 1.05);

/** Lençóis no varal, todos de leste a oeste: tapam a vista. */
export const LENCOIS = [
  v(-14.4, 3), v(-6.2, 3),
  v(-11.6, -0.4), v(-7.2, -0.4),
  v(-14.6, -3.8), v(-10.2, -3.8), v(-5.6, -3.8),
  v(-12, -7.4), v(-7.6, -7.4),
  v(-13.4, -11.6), v(-6.4, -11.6),
] as const;
export const LARGURA_DO_LENCOL = 2.6;

/** Água fria: lava o rosto e o sono vai embora. */
export const PIAS = [v(5, 21.45), v(6.7, 21.45), v(8.4, 21.45)] as const;
export const BACIA = v(-16.2, 5.2);
export const AGUAS: readonly { pos: Vec2; perto: string }[] = [{ pos: v(6.7, 20.7), perto: 'nas pias do banheiro' }, { pos: v(-15.7, 4.7), perto: 'na bacia do varal' }];
export const BANHEIRA = v(9.2, 14);
export const BERCO = v(10.4, -3.6);
/** Cubos de letra do tamanho de uma mesa. */
export const CUBOS = [
  { pos: v(5.6, 7.2), giro: 0.3, letra: 0 }, { pos: v(6.9, 8), giro: -0.2, letra: 1 }, { pos: v(15.6, -2), giro: 0.5, letra: 2 },
  { pos: v(6, -9.6), giro: 0.1, letra: 3 }, { pos: v(13.6, -10.6), giro: -0.4, letra: 4 },
] as const;
/** Montes de travesseiro e nuvem baixa no campo. */
export const MONTES = [
  { pos: v(-9, -20), r: 1.1 }, { pos: v(7.5, -19.4), r: 0.95 }, { pos: v(13.5, -24), r: 1.35 }, { pos: v(-7.4, -25.4), r: 1.2 }, { pos: v(17.6, -19.6), r: 0.8 },
] as const;

export const PONTOS = {
  nascimento: v(0, 22.5),
  /** Uma porta em pé no fim das nuvens. */
  saida: v(0, -26.4),
  telefone: v(16.45, -12.6),
  portaAmarela: v(-16.85, -9.4),
  lembranca: v(-22, -26),
  /** No fim do corredor, à vista desde a chegada: uma nuvem que respira. */
  espera: v(0, -20.5),
  /** A lua do móbile: só a foto mostra o que ela é. */
  olho: v(20.5, -25.4),
} as const;

const emVolta = (p: Vec2, meio: number, altura: number, meioZ = meio): Caixa => caixa(p.x - meio, p.z - meioZ, p.x + meio, p.z + meioZ, altura);
function solidas(): Caixa[] {
  const g = GROSSURA / 2;
  return PAREDES.flatMap(({ eixo, plano, de, ate, vaos }) => {
    const pos = (a: number, b: number, altura: number): Caixa => (eixo === 'x' ? caixa(a, plano - g, b, plano + g, altura) : caixa(plano - g, a, plano + g, b, altura));
    const saida: Caixa[] = [];
    let cursor = de - g;
    for (const vao of [...vaos].sort((a, b) => a.em - b.em)) {
      const [a, b] = [vao.em - vao.largura / 2, vao.em + vao.largura / 2];
      saida.push(pos(cursor, a, ALTURA));
      if (vao.janela) saida.push(pos(a, b, vao.base));
      cursor = b;
    }
    saida.push(pos(cursor, ate + g, ALTURA));
    return saida;
  });
}
/** Meio comprimento e meia largura de uma cama, já com a cabeceira. */
export const CAMA = { meia: 0.52, meio: 1.06, altura: 0.72 } as const;
const camas = CAMAS.map(({ pos, giro }) => (giro % 2 ? emVolta(pos, CAMA.meio, CAMA.altura, CAMA.meia) : emVolta(pos, CAMA.meia, CAMA.altura, CAMA.meio)));
/** Três panos: o do fundo e os dois do lado. A frente fica aberta. */
const cabanas = CABANAS.flatMap(({ pos, giro }) => {
  const [m, g] = [1.2, 0.08];
  const lados: [number, number, number, number][] = [[-m, -m, m, -m], [m, -m, m, m], [-m, m, m, m], [-m, -m, -m, m]];
  // Entrada: 0 = norte, 1 = oeste, 2 = sul, 3 = leste.
  const aberto = [0, 3, 2, 1][giro]!;
  return lados.filter((_, i) => i !== aberto).map(([a, b, c, d]) => caixa(pos.x + a - g, pos.z + b - g, pos.x + c + g, pos.z + d + g, 1.4));
});
const { x0, x1, z0, z1 } = CAMPO;
const mesinhas = todosOsLugares.map((p) => emVolta(p, 0.3, 0.62));
const moveis: readonly Caixa[] = [...camas, ...PIAS.map((p) => emVolta(p, 0.36, 0.86, 0.3)), emVolta(BACIA, 0.32, 0.8), emVolta(BANHEIRA, 1, 0.66, 0.5), ...CUBOS.map((c) => emVolta(c.pos, 0.5, 0.9))];

export const CAIXAS_FIXAS: readonly Caixa[] = [
  ...solidas(), ...cabanas, ...moveis, ...mesinhas,
  // Os bancos de nuvem em volta do campo.
  caixa(LIMITES.minX - 2, LIMITES.minZ - 2, x0, LIMITES.maxZ + 2, 1.3), caixa(x1, LIMITES.minZ - 2, LIMITES.maxX + 2, LIMITES.maxZ + 2, 1.3),
  caixa(LIMITES.minX - 2, LIMITES.minZ - 2, LIMITES.maxX + 2, z0, 1.3),
  caixa(LIMITES.minX - 2, z1, -17.1, LIMITES.maxZ + 2, 1.3), caixa(17.1, z1, LIMITES.maxX + 2, LIMITES.maxZ + 2, 1.3),
  caixa(-17.1, 22.1, -2.7, LIMITES.maxZ + 2, 1.3), caixa(2.7, 22.1, 17.1, LIMITES.maxZ + 2, 1.3), caixa(-2.7, 27.1, 2.7, LIMITES.maxZ + 2, 1.3),
  ...LENCOIS.map((p) => emVolta(p, LARGURA_DO_LENCOL / 2, 2.2, 0.07)),
  ...MONTES.map((m) => emVolta(m.pos, m.r * 0.8, 1.1)),
  emVolta(BERCO, 2.1, 1.5, 1.3),
  emVolta(RELOGIO.pos, 0.28, 2.3, 0.36),
  emVolta(PONTOS.telefone, 0.3, 0.75, 0.42),
  emVolta(PONTOS.saida, 0.75, 2.3, 0.16),
  ...PAREDES_DOS_FUNDOS,
];

export const PLANTA: Planta = {
  pulaveis: [...moveis, ...mesinhas, emVolta(PONTOS.telefone, 0.3, 0.75, 0.42)],
  limites: LIMITES,
  fixas: CAIXAS_FIXAS,
  // Nuvem não cabe embaixo do lençol.
  dela: [...CAIXAS_FIXAS, ...CABANAS.map((c) => emVolta(c.pos, 1.3, 1.4))],
  nascimento: PONTOS.nascimento,
  saida: v(0, -25.4),
  telefone: PONTOS.telefone,
  juntoDoTelefone: v(15.7, -12.6),
  portaAmarela: PONTOS.portaAmarela,
  volta: v(-16, -9.4),
  voltaYaw: -Math.PI / 2,
  espera: PONTOS.espera,
  olho: PONTOS.olho,
  reserva: v(-13, -17.4),
};
