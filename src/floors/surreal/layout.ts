import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';
import type { Limites } from '../../core/nav';
import type { LimitesDoComodo } from '../../render/obra';
import type { Pe } from '../../render/arvore';
import { PAREDES_DOS_FUNDOS, type Planta } from '../comum/andar';

/**
 * Andar 7: um campo vazio dentro de uma moldura dourada. No meio, uma casa. Norte = -z.
 * A luz entra por uma janela sem parede, a oeste, e dá a volta na casa de espelho em espelho.
 */
export const LIMITES: Limites = { minX: -35, maxX: 35, minZ: -37, maxZ: 31 };
/** Por dentro da moldura. */
export const CAMPO = { x0: -34, x1: 34, z0: -36, z1: 30 } as const;
export const ALTURA = 3.4;
export const GROSSURA = 0.24;

export type NomeDoComodo = 'sala' | 'olhos' | 'nuvens';
export const CASA = { x0: -6, x1: 6, z0: -19, z1: -10 } as const;
export const COMODOS: Record<NomeDoComodo, { x0: number; z0: number; x1: number; z1: number }> = {
  sala: { x0: -6, z0: -14, x1: 6, z1: -10 },
  olhos: { x0: -6, z0: -19, x1: 0, z1: -14 },
  nuvens: { x0: 0, z0: -19, x1: 6, z1: -14 },
};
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
export interface Vao { em: number; largura: number; base: number; topo: number; janela: boolean; /** Sem vidro: dá para passar por ela. */ aberta?: boolean }
export interface Parede { eixo: 'x' | 'z'; plano: number; de: number; ate: number; a: NomeDoComodo | null; b: NomeDoComodo | null; vaos: readonly Vao[] }
const janela = (em: number, largura = 1.5): Vao => ({ em, largura, base: 0.95, topo: 2.4, janela: true });
const passagem = (em: number, largura = 1.8, topo = 2.4): Vao => ({ em, largura, base: 0, topo, janela: false });
export const PAREDES: readonly Parede[] = [
  { eixo: 'x', plano: -10, de: -6, ate: 6, a: 'sala', b: null, vaos: [{ ...janela(-3.6), aberta: true }, passagem(0), { ...janela(3.6), aberta: true }] },
  { eixo: 'x', plano: -19, de: -6, ate: 0, a: null, b: 'olhos', vaos: [] },
  { eixo: 'x', plano: -19, de: 0, ate: 6, a: null, b: 'nuvens', vaos: [passagem(3)] },
  { eixo: 'z', plano: -6, de: -14, ate: -10, a: null, b: 'sala', vaos: [janela(-12)] },
  { eixo: 'z', plano: -6, de: -19, ate: -14, a: null, b: 'olhos', vaos: [] },
  { eixo: 'z', plano: 6, de: -14, ate: -10, a: 'sala', b: null, vaos: [janela(-12)] },
  { eixo: 'z', plano: 6, de: -19, ate: -14, a: 'nuvens', b: null, vaos: [janela(-16.5)] },
  { eixo: 'x', plano: -14, de: -6, ate: 0, a: 'olhos', b: 'sala', vaos: [passagem(-3)] },
  { eixo: 'x', plano: -14, de: 0, ate: 6, a: 'nuvens', b: 'sala', vaos: [passagem(3)] },
  { eixo: 'z', plano: 0, de: -19, ate: -14, a: 'olhos', b: 'nuvens', vaos: [passagem(-16.6)] },
];

/** De onde vem a luz: uma janela em pé no campo, sem parede em volta. */
export const FONTE = v(-32.5, 12);
/** Onde o olhar dele tem de cair: o círculo de pedra na frente da casa. */
export const CIRCULO = v(0, 0);
/** `certo`: o oitavo de volta que manda a luz para o próximo ponto (0 = norte, 2 = oeste, 4 = sul, 6 = leste). */
export const ESPELHOS = [
  { pos: v(-20, 12), certo: 0, nome: 'primeiro', perto: 'junto da janela sem parede' },
  { pos: v(-20, -24), certo: 6, nome: 'segundo', perto: 'atrás da casa, a oeste' },
  { pos: v(24, -24), certo: 3, nome: 'terceiro', perto: 'atrás da casa, a leste' },
] as const;
/** Os pontos por onde a luz passa, na ordem. */
export const CAMINHO_DA_LUZ: readonly Vec2[] = [FONTE, ...ESPELHOS.map((e) => e.pos), CIRCULO];
export const rumoDe = (giro: number): number => (giro * Math.PI) / 4;

/** Cadeiras do tamanho de casas: embaixo do assento, agachado, o olho dele não alcança. */
export const CADEIRAS = [
  { pos: v(-28, -8), giro: 0.4 },
  { pos: v(28, -6), giro: -0.7 },
  { pos: v(11, 19), giro: 2.6 },
] as const;
export const MEIA_CADEIRA = 1.5;
export const naSombra = (p: Vec2): boolean => CADEIRAS.some(({ pos }) => Math.max(Math.abs(p.x - pos.x), Math.abs(p.z - pos.z)) < 1.25);

/** Telas em cavaletes: as dicas ficam onde você precisa delas. */
export const CAVALETES = [
  { pos: v(2.6, 18), giro: -0.4 },
  { pos: v(-17.4, 14.2), giro: 0.9 },
  { pos: v(-17.2, -26.4), giro: -0.3 },
  { pos: v(21, -26.4), giro: -0.7 },
  { pos: v(-25.4, -8.4), giro: 0.4 },
] as const;
/** Escadas que sobem para nada. */
export const ESCADAS = [
  { pos: v(-10, 4), giro: 0.5, degraus: 15 },
  { pos: v(17, 3), giro: -2.2, degraus: 22 },
] as const;
export const ARVORES: readonly Pe[] = [
  { x: -13, z: 19, tamanho: 1.15, especie: 'seca' }, { x: -29, z: 3, tamanho: 0.9, especie: 'seca' }, { x: 27, z: 21, tamanho: 1.25, especie: 'seca' },
  { x: 13, z: -30, tamanho: 1.1, especie: 'seca' }, { x: -10, z: -30, tamanho: 0.85, especie: 'seca' }, { x: 30, z: -17, tamanho: 0.8, especie: 'seca' },
  { x: -28, z: -31, tamanho: 1.2, especie: 'seca' }, { x: 11, z: -4.5, tamanho: 0.9, especie: 'seca' },
];

export const PONTOS = {
  nascimento: v(0, 24),
  /** A porta que desce do céu quando ele fecha o olho. */
  saida: v(0, 9),
  telefone: v(-5.55, -17.2),
  portaAmarela: v(30, 10),
  lembranca: v(31, -32.5),
  /** Atrás da casa, de pálpebra fechada, imóvel feito um poste. */
  espera: v(1, -29),
  /** Porta flutuante: só a foto mostra quem está atrás dela. */
  olho: v(13.5, 9.5),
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
const pes = CADEIRAS.flatMap(({ pos, giro }) => [-1, 1].flatMap((x) => [-1, 1].map((z) => {
  const [a, b] = [x * MEIA_CADEIRA, z * MEIA_CADEIRA];
  return emVolta(v(pos.x + a * Math.cos(giro) + b * Math.sin(giro), pos.z - a * Math.sin(giro) + b * Math.cos(giro)), 0.16, 3.2);
})));
/** Só o que está perto do chão barra: por baixo do resto da escada se passa. */
const degraus = ESCADAS.flatMap(({ pos, giro }) => Array.from({ length: 6 }, (_, i) => emVolta(v(pos.x - Math.sin(giro) * i * 0.42, pos.z - Math.cos(giro) * i * 0.42), 0.55, 0.3 + i * 0.26)));
const { x0, x1, z0, z1 } = CAMPO;
export const CAIXAS_FIXAS: readonly Caixa[] = [
  ...solidas(), ...pes, ...degraus,
  caixa(LIMITES.minX - 2, LIMITES.minZ - 2, x0, LIMITES.maxZ + 2, 1.2), caixa(x1, LIMITES.minZ - 2, LIMITES.maxX + 2, LIMITES.maxZ + 2, 1.2),
  caixa(LIMITES.minX - 2, LIMITES.minZ - 2, LIMITES.maxX + 2, z0, 1.2), caixa(LIMITES.minX - 2, z1, LIMITES.maxX + 2, LIMITES.maxZ + 2, 1.2),
  ...ESPELHOS.map((e) => emVolta(e.pos, 0.55, 1.5)),
  ...CAVALETES.map((c) => emVolta(c.pos, 0.42, 1.5)),
  ...ARVORES.map((a) => emVolta(v(a.x, a.z), 0.24 * a.tamanho, 3)),
  emVolta(FONTE, 0.2, 3, 1.1),
  emVolta(PONTOS.portaAmarela, 0.12, 2.4, 0.75),
  emVolta(PONTOS.telefone, 0.32, 0.75, 0.42),
  ...PAREDES_DOS_FUNDOS,
];

export const JANELAS_ABERTAS: readonly Caixa[] = PAREDES.flatMap(({ eixo, plano, vaos }) =>
  vaos.filter((x) => x.aberta).map(({ em, largura, base }) => {
    const [a, b, g] = [em - largura / 2, em + largura / 2, GROSSURA / 2];
    return eixo === 'x' ? caixa(a, plano - g, b, plano + g, base) : caixa(plano - g, a, plano + g, b, base);
  }));

export const PLANTA: Planta = {
  pulaveis: [...JANELAS_ABERTAS, emVolta(PONTOS.telefone, 0.32, 0.75, 0.42)],
  limites: LIMITES,
  fixas: CAIXAS_FIXAS,
  // Ele é mais alto que as portas: a casa inteira o barra.
  dela: [...CAIXAS_FIXAS, caixa(CASA.x0 - 0.5, CASA.z0 - 0.5, CASA.x1 + 0.5, CASA.z1 + 0.5, 6)],
  nascimento: PONTOS.nascimento,
  saida: PONTOS.saida,
  telefone: PONTOS.telefone,
  juntoDoTelefone: v(-4.9, -17.2),
  portaAmarela: PONTOS.portaAmarela,
  volta: v(29.2, 10),
  voltaYaw: Math.PI / 2,
  espera: PONTOS.espera,
  olho: PONTOS.olho,
  reserva: v(-26, -20),
};
export const tetoEm = (p: Vec2): number => (comodoDe(p) ? ALTURA - 0.3 : 30);
