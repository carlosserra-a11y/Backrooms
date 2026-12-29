import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';
import type { Limites } from '../../core/nav';
import type { LimitesDoComodo } from '../../render/obra';
import type { TipoDeMovel } from '../dreamcore/casas';
import { PAREDES_DOS_FUNDOS, type Planta } from '../comum/andar';

/**
 * Andar 6: uma casa de família numa rua onde todas as casas são a mesma. Norte = -z.
 * A rua corre de oeste a leste; a casa fica ao norte dela, com o quintal atrás.
 */
export const LIMITES: Limites = { minX: -38, maxX: 38, minZ: -25, maxZ: 23 };
export const RUA = { calcadaNorte: [7, 8.6], pista: [8.6, 16.4], calcadaSul: [16.4, 18], fimX: 37 } as const;
/** Fachada das casas: a nossa em z = 4, as da frente em z = 22. */
export const FACHADA = 4;
export const FACHADA_DA_FRENTE = 22;
export const CASA = { x0: -10, x1: 10, z0: -8, z1: 4 } as const;
/** De quantos em quantos metros a mesma casa se repete. */
export const REPETE = 26;
export const LOTE = { x0: -13, x1: 13, fundo: -24 } as const;
export const ALTURA = 3;
export const GROSSURA = 0.2;

export type NomeDoComodo = 'sala' | 'hall' | 'garagem' | 'jantar' | 'corredor' | 'crianca' | 'pais';
export interface Comodo { x0: number; z0: number; x1: number; z1: number }
export const COMODOS: Record<NomeDoComodo, Comodo> = {
  sala: { x0: -10, z0: -1.5, x1: 0, z1: 4 },
  hall: { x0: 0, z0: -1.5, x1: 3, z1: 4 },
  garagem: { x0: 3, z0: -1.5, x1: 10, z1: 4 },
  jantar: { x0: -10, z0: -8, x1: -1, z1: -1.5 },
  corredor: { x0: -1, z0: -3.5, x1: 10, z1: -1.5 },
  crianca: { x0: -1, z0: -8, x1: 4.5, z1: -3.5 },
  pais: { x0: 4.5, z0: -8, x1: 10, z1: -3.5 },
};
/** Centro e meias medidas por dentro das paredes: é com isto que os cantos escurecem. */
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

export interface Vao { em: number; largura: number; base: number; topo: number; tipo: 'porta' | 'arco' | 'portao' | 'janela'; /** Folha levantada: dá para passar por ela. */ aberta?: boolean }
/** Trecho de parede entre dois lugares. `a` fica do lado de menor x (ou z); null é a rua. */
export interface Parede { eixo: 'x' | 'z'; plano: number; de: number; ate: number; a: NomeDoComodo | null; b: NomeDoComodo | null; vaos: readonly Vao[] }
const janela = (em: number, largura: number, base = 0.95, topo = 2.25): Vao => ({ em, largura, base, topo, tipo: 'janela' });
const aberta = (em: number, largura: number): Vao => ({ ...janela(em, largura), aberta: true });
const porta = (em: number): Vao => ({ em, largura: 1.5, base: 0, topo: 2.25, tipo: 'porta' });
const arco = (em: number, largura: number): Vao => ({ em, largura, base: 0, topo: 2.4, tipo: 'arco' });
/** eixo 'x': a parede corre ao longo de x, com z = plano. */
export const PAREDES: readonly Parede[] = [
  { eixo: 'x', plano: 4, de: -10, ate: 0, a: 'sala', b: null, vaos: [aberta(-7, 2), janela(-3, 2)] },
  { eixo: 'x', plano: 4, de: 0, ate: 3, a: 'hall', b: null, vaos: [porta(1.5)] },
  { eixo: 'x', plano: 4, de: 3, ate: 10, a: 'garagem', b: null, vaos: [{ em: 6.5, largura: 4.4, base: 0, topo: 2.4, tipo: 'portao' }] },
  { eixo: 'x', plano: -8, de: -10, ate: -1, a: null, b: 'jantar', vaos: [janela(-8, 1.6), porta(-4.5), janela(-2.35, 1.3, 1.25)] },
  { eixo: 'x', plano: -8, de: -1, ate: 4.5, a: null, b: 'crianca', vaos: [aberta(1.6, 1.8)] },
  { eixo: 'x', plano: -8, de: 4.5, ate: 10, a: null, b: 'pais', vaos: [janela(7.2, 1.8, 1.2)] },
  { eixo: 'z', plano: -10, de: -8, ate: -1.5, a: null, b: 'jantar', vaos: [janela(-4.8, 2.4, 0.85)] },
  { eixo: 'z', plano: -10, de: -1.5, ate: 4, a: null, b: 'sala', vaos: [janela(1.2, 1.8)] },
  { eixo: 'z', plano: 10, de: -8, ate: -3.5, a: 'pais', b: null, vaos: [aberta(-6.2, 1.5)] },
  { eixo: 'z', plano: 10, de: -3.5, ate: -1.5, a: 'corredor', b: null, vaos: [] },
  { eixo: 'z', plano: 10, de: -1.5, ate: 4, a: 'garagem', b: null, vaos: [janela(1.2, 1.2, 1.6, 2.2)] },
  { eixo: 'x', plano: -1.5, de: -10, ate: -1, a: 'jantar', b: 'sala', vaos: [arco(-6, 3)] },
  { eixo: 'x', plano: -1.5, de: -1, ate: 0, a: 'corredor', b: 'sala', vaos: [] },
  { eixo: 'x', plano: -1.5, de: 0, ate: 3, a: 'corredor', b: 'hall', vaos: [arco(1.5, 2)] },
  { eixo: 'x', plano: -1.5, de: 3, ate: 10, a: 'corredor', b: 'garagem', vaos: [] },
  { eixo: 'z', plano: 0, de: -1.5, ate: 4, a: 'sala', b: 'hall', vaos: [arco(1.5, 2)] },
  { eixo: 'z', plano: 3, de: -1.5, ate: 4, a: 'hall', b: 'garagem', vaos: [porta(0.5)] },
  { eixo: 'z', plano: -1, de: -3.5, ate: -1.5, a: 'jantar', b: 'corredor', vaos: [porta(-2.5)] },
  { eixo: 'z', plano: -1, de: -8, ate: -3.5, a: 'jantar', b: 'crianca', vaos: [] },
  { eixo: 'x', plano: -3.5, de: -1, ate: 4.5, a: 'crianca', b: 'corredor', vaos: [porta(1.5)] },
  { eixo: 'x', plano: -3.5, de: 4.5, ate: 10, a: 'pais', b: 'corredor', vaos: [porta(7)] },
  { eixo: 'z', plano: 4.5, de: -8, ate: -3.5, a: 'crianca', b: 'pais', vaos: [] },
];

/** O que sobra de parede no chão, tirando as passagens. */
function solidas(): Caixa[] {
  const g = GROSSURA / 2;
  return PAREDES.flatMap(({ eixo, plano, de, ate, vaos }) => {
    const trechos: [number, number][] = [];
    let cursor = de;
    for (const vao of vaos.filter((x) => x.base === 0)) {
      trechos.push([cursor, vao.em - vao.largura / 2]);
      cursor = vao.em + vao.largura / 2;
    }
    trechos.push([cursor, ate]);
    return trechos.map(([a, b]) => (eixo === 'x' ? caixa(a, plano - g, b, plano + g) : caixa(plano - g, a, plano + g, b)));
  });
}

/** Móveis de dentro. `giro` 0 olha para o sul; `l` é a largura vista de frente. */
export interface Movel { tipo: TipoDeMovel; x: number; z: number; l: number; p: number; giro: number; altura: number; comodo: NomeDoComodo }
const [SUL, NORTE, LESTE, OESTE] = [0, Math.PI, Math.PI / 2, -Math.PI / 2];
export const MOVEIS: readonly Movel[] = [
  { tipo: 'sofa', x: -2.6, z: 2.5, l: 2.2, p: 0.95, giro: NORTE, altura: 1, comodo: 'sala' },
  { tipo: 'poltrona', x: -5.4, z: 2.9, l: 1, p: 0.95, giro: NORTE, altura: 1, comodo: 'sala' },
  { tipo: 'estante', x: -9.68, z: 3.05, l: 1.5, p: 0.42, giro: LESTE, altura: 2.1, comodo: 'sala' },
  { tipo: 'piano', x: -9.45, z: -0.6, l: 1.5, p: 0.75, giro: LESTE, altura: 1.25, comodo: 'sala' },
  { tipo: 'abajur', x: -0.55, z: 3.4, l: 0.5, p: 0.5, giro: SUL, altura: 1.5, comodo: 'sala' },
  { tipo: 'planta', x: -7.9, z: 3.45, l: 0.6, p: 0.6, giro: SUL, altura: 1.2, comodo: 'sala' },
  { tipo: 'bancada', x: -2.35, z: -7.55, l: 2.3, p: 0.7, giro: SUL, altura: 0.95, comodo: 'jantar' },
  { tipo: 'geladeira', x: -1.48, z: -5.85, l: 0.8, p: 0.72, giro: OESTE, altura: 1.9, comodo: 'jantar' },
  { tipo: 'armario', x: -1.34, z: -4.35, l: 1.4, p: 0.45, giro: OESTE, altura: 2.1, comodo: 'jantar' },
  { tipo: 'cama', x: -0.25, z: -6.85, l: 1.1, p: 2, giro: SUL, altura: 0.7, comodo: 'crianca' },
  { tipo: 'blocos', x: 3.7, z: -4.25, l: 1, p: 0.9, giro: SUL, altura: 0.9, comodo: 'crianca' },
  { tipo: 'cavalinho', x: -0.35, z: -4.4, l: 0.6, p: 1.1, giro: SUL, altura: 1.1, comodo: 'crianca' },
  { tipo: 'cama', x: 7.2, z: -6.75, l: 1.7, p: 2.1, giro: SUL, altura: 0.7, comodo: 'pais' },
  { tipo: 'criado', x: 5.95, z: -7.6, l: 0.5, p: 0.5, giro: SUL, altura: 1, comodo: 'pais' },
  { tipo: 'guardaroupa', x: 4.95, z: -5.3, l: 1.6, p: 0.62, giro: LESTE, altura: 2.2, comodo: 'pais' },
  { tipo: 'escrivaninha', x: 9.6, z: -4.6, l: 1.3, p: 0.55, giro: OESTE, altura: 0.8, comodo: 'pais' },
];
const caixaDoMovel = ({ x, z, l, p, giro, altura }: Movel): Caixa => {
  const [a, b] = Math.abs(Math.sin(giro)) > 0.5 ? [p / 2, l / 2] : [l / 2, p / 2];
  return caixa(x - a, z - b, x + a, z + b, altura);
};

/** Mesa de jantar com as cadeiras: o centro da fotografia. */
export const MESA = { x: -6.35, z: -4.9, l: 2.5, p: 1.15, altura: 0.76 } as const;
export const TV = { x: -2.6, z: -1.05 } as const;
export const CARRO = { x: 12.6, z: 10, l: 4.4, p: 1.75 } as const;
export const BALANCO = { x: 7.2, z: -18.4 } as const;
export const VARAL = { x: -9.6, z: -17.5, meia: 2.6 } as const;
/** Onde quem se agacha some: a cabana de lençol no quarto e a barraca no quintal. */
export const CABANAS: readonly { pos: Vec2; meia: number }[] = [
  { pos: v(3.5, -6.95), meia: 0.8 },
  { pos: v(-10.6, -10.4), meia: 0.9 },
];
export const naCabana = (p: Vec2): boolean => CABANAS.some(({ pos, meia }) => Math.abs(p.x - pos.x) < meia && Math.abs(p.z - pos.z) < meia);

/** Pés das árvores: colidem e servem de quina para os vultos. */
export const ARVORES: readonly { x: number; z: number; tamanho: number; especie: 'olmo' | 'bordo' | 'jacaranda' | 'cerejeira' }[] = [
  { x: 2.6, z: -14.2, tamanho: 1.35, especie: 'bordo' },
  { x: -7.4, z: -22.4, tamanho: 1.05, especie: 'olmo' },
  { x: 11.4, z: -11.6, tamanho: 0.9, especie: 'cerejeira' },
  { x: -10.8, z: 5.9, tamanho: 1.1, especie: 'olmo' },
  { x: 14.6, z: 6, tamanho: 1.15, especie: 'bordo' },
  { x: -21, z: 19.6, tamanho: 1.15, especie: 'bordo' },
  { x: 8.4, z: 19.8, tamanho: 1.1, especie: 'olmo' },
  { x: 27, z: 19.8, tamanho: 1, especie: 'jacaranda' },
  { x: -29, z: 5.8, tamanho: 1, especie: 'jacaranda' },
];
export const POSTES: readonly Vec2[] = [v(-24, 8), v(-4.6, 8), v(20.4, 8), v(-14, 17), v(12.6, 17), v(33, 17)];

/** Onde um objeto pode estar perdido. `y`: altura em que ele repousa. */
export const ESCONDERIJOS: readonly { pos: Vec2; y: number; nome: string }[] = [
  { pos: v(-4.7, -13), y: 0.46, nome: 'no quintal, na cadeira de plástico' },
  { pos: v(BALANCO.x - 0.55, BALANCO.z), y: 0.5, nome: 'no quintal, no balanço' },
  { pos: v(-0.25, -5.95), y: 0.6, nome: 'no quarto de criança, na cama' },
  { pos: v(9.55, -4.6), y: 0.8, nome: 'no quarto dos pais, na penteadeira' },
  { pos: v(9.5, 1.2), y: 0.92, nome: 'na garagem, na bancada' },
  { pos: v(-18, 17.3), y: 0.47, nome: 'na rua, no banco do ponto de ônibus' },
  { pos: v(CARRO.x + 1.25, CARRO.z), y: 0.98, nome: 'na rua, em cima do carro' },
  { pos: v(10.6, -20.6), y: 0.34, nome: 'no fundo do quintal, na caixa de areia' },
];

/** Os quatro lugares da fotografia, todos na sala de jantar. */
export const LUGARES: readonly { pos: Vec2; y: number; nome: string }[] = [
  { pos: v(MESA.x, MESA.z), y: 0.8, nome: 'no meio da mesa' },
  { pos: v(MESA.x - 1.75, MESA.z), y: 0.51, nome: 'na cadeira da cabeceira' },
  { pos: v(-8.7, -1.88), y: 0.93, nome: 'em cima do aparador' },
  { pos: v(-9.86, -4.8), y: 0.88, nome: 'no parapeito da janela' },
];

export const PONTOS = {
  nascimento: v(1.5, 13.2),
  saida: v(-1.5, FACHADA_DA_FRENTE),
  foto: v(-0.1, -0.45),
  telefone: v(9.5, -2.5),
  portaAmarela: v(7.6, -1.4),
  lembranca: v(-12, -22.8),
  /** Na pia da cozinha, de costas, desde antes de você. */
  espera: v(-2.4, -6.75),
  /** Onde ela se senta quando a cena fica igual à foto. */
  cadeiraDela: v(MESA.x + 1.72, MESA.z),
  /** Janela redonda do sótão da casa da frente. */
  olho: v(0, FACHADA_DA_FRENTE),
} as const;

/** Tudo que é fechado de fora: as outras casas, as cercas e as barreiras no fim da rua. */
const doLadoDeFora: Caixa[] = [
  caixa(LIMITES.minX, LIMITES.minZ, LOTE.x0, 3, 4),
  caixa(LOTE.x1, LIMITES.minZ, LIMITES.maxX, 3, 4),
  caixa(LIMITES.minX, 3, -REPETE + 10, FACHADA, 4),
  caixa(REPETE - 10, 3, LIMITES.maxX, FACHADA, 4),
  caixa(LOTE.x0, LIMITES.minZ, LOTE.x1, LOTE.fundo, 2.2),
  caixa(LIMITES.minX, FACHADA_DA_FRENTE, LIMITES.maxX, LIMITES.maxZ + 6, 4),
  caixa(LIMITES.minX, 3, -RUA.fimX, LIMITES.maxZ, 1.1),
  caixa(RUA.fimX, 3, LIMITES.maxX, LIMITES.maxZ, 1.1),
];
const emVolta = (p: Vec2, meio: number, altura: number, meioZ = meio): Caixa => caixa(p.x - meio, p.z - meioZ, p.x + meio, p.z + meioZ, altura);
const moveis: Caixa[] = [
  ...MOVEIS.map(caixaDoMovel),
  caixa(MESA.x - 2.05, MESA.z - 1.1, MESA.x + 2.05, MESA.z + 1.1, 0.95),
  emVolta(v(-2.6, 0.75), 0.55, 0.45, 0.3),
  emVolta(v(TV.x, TV.z), 0.6, 1.2, 0.32),
  caixa(-9.5, -2.15, -7.9, -1.6, 0.95),
  emVolta(v(9.5, 1.2), 0.38, 0.95, 1.1),
  emVolta(v(3.45, 3.3), 0.35, 1.2, 0.5),
  emVolta(v(9.62, -2.5), 0.3, 0.75, 0.42),
];
const quintal: Caixa[] = [
  ...ARVORES.map((a) => emVolta(v(a.x, a.z), 0.24 * a.tamanho, 3)),
  ...POSTES.map((p) => emVolta(p, 0.14, 1.5)),
  emVolta(v(CARRO.x, CARRO.z), CARRO.l / 2, 1.35, CARRO.p / 2),
  emVolta(v(-4.7, -13), 0.32, 0.8),
  emVolta(v(BALANCO.x - 0.55, BALANCO.z), 0.26, 0.5, 0.2),
  ...[-1.7, 1.7].map((d) => emVolta(v(BALANCO.x + d, BALANCO.z), 0.1, 2.2, 0.85)),
  emVolta(v(10.6, -20.6), 0.85, 0.3, 0.85),
  emVolta(v(-18, 17.45), 0.95, 0.8, 0.25),
  emVolta(v(-19.4, 17.45), 0.1, 2.3),
  emVolta(v(-1.1, 8), 0.14, 1.2),
  emVolta(v(5.2, -10.4), 1, 0.35, 1),
  emVolta(v(-12.2, -14.4), 0.5, 1.1, 0.6),
  ...[-1, 1].map((s) => emVolta(v(VARAL.x + s * VARAL.meia, VARAL.z), 0.07, 2)),
];
export const JANELAS_ABERTAS: readonly Caixa[] = PAREDES.flatMap(({ eixo, plano, vaos }) =>
  vaos.filter((x) => x.aberta).map(({ em, largura, base }) => {
    const [a, b, g] = [em - largura / 2, em + largura / 2, GROSSURA / 2];
    return eixo === 'x' ? caixa(a, plano - g, b, plano + g, base) : caixa(plano - g, a, plano + g, b, base);
  }));
const PULAVEIS: readonly Caixa[] = [...JANELAS_ABERTAS, ...[...moveis, ...quintal].filter((c) => c.altura <= 1)];
export const CAIXAS_FIXAS: readonly Caixa[] = [...solidas(), ...doLadoDeFora, ...moveis, ...quintal, ...PAREDES_DOS_FUNDOS];

export const PLANTA: Planta = {
  limites: LIMITES,
  fixas: CAIXAS_FIXAS,
  pulaveis: PULAVEIS,
  dela: CAIXAS_FIXAS,
  nascimento: PONTOS.nascimento,
  saida: v(PONTOS.saida.x, PONTOS.saida.z - 0.6),
  telefone: PONTOS.telefone,
  juntoDoTelefone: v(9.05, -2.5),
  portaAmarela: PONTOS.portaAmarela,
  volta: v(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z + 0.7),
  voltaYaw: Math.PI,
  espera: PONTOS.espera,
  olho: PONTOS.olho,
  reserva: v(-20, 12),
};
/** Dentro de casa há forro: a câmera de terceira pessoa não passa dele. */
export const tetoEm = (p: Vec2): number => (comodoDe(p) ? ALTURA - 0.3 : 30);
