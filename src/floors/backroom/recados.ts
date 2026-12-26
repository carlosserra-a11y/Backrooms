import { v, type Vec2 } from '../../core/math';

/** Escritos nas paredes do andar 2: pistas para quem presta atenção. */
export interface Recado {
  texto: string;
  /** Ponto na face da parede e para onde o texto olha (yaw do plano; 0 = +z). */
  pos: Vec2;
  yaw: number;
  altura: number;
}

const SUL = 0;
const LESTE = Math.PI / 2;
const OESTE = -Math.PI / 2;

/** Na ordem do caminho. Quem chega olha para o norte. São TOTAL_DE_RECADOS. */
export const RECADOS: readonly Recado[] = [
  { texto: 'PRIMEIRO: ache o MONITOR. Siga em frente, para o norte, e passe o buraco.', pos: v(2, 17.2), yaw: OESTE, altura: 1.6 },
  { texto: 'Porta amarela no canto SUDOESTE. Lá dentro ele não entra. Dormi. Acho que dormi.', pos: v(-10, 16), yaw: LESTE, altura: 1.6 },
  { texto: 'Medi de novo: luz firme, nada. Luz falhando, ELE. Não pare perto das que falham.', pos: v(8, 10), yaw: OESTE, altura: 1.6 },
  { texto: 'MONITOR atrás desta parede. Dê a volta pela direita, a leste.', pos: v(-1.5, -2), yaw: SUL, altura: 1.6 },
  { texto: 'A ORDEM IMPORTA. Errei uma vez: tudo religou e ele veio até mim.', pos: v(1.5, -6), yaw: SUL, altura: 1.6 },
  { texto: 'Disjuntor 1: NOROESTE, à esquerda. 3: NORDESTE, à direita. 2: SUL, lá atrás, no canto sudeste.', pos: v(2, -12), yaw: SUL, altura: 1.6 },
  { texto: 'Setor desligado, zumbido nenhum. Ele não entra no escuro. O escuro é meu.', pos: v(-17, -22), yaw: SUL, altura: 1.6 },
  { texto: 'Depois do segundo, só com LANTERNA. A saída é ao norte, no meio. Meu traje não serve mais.', pos: v(17, -22), yaw: SUL, altura: 1.6 },
];
