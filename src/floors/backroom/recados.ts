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
  { texto: 'Luz firme, nada. Luz falhando, ELE. Se guinchar, corra: ele para antes de vir.', pos: v(8, 10), yaw: OESTE, altura: 1.6 },
  { texto: 'MONITOR atrás desta parede. Dê a volta pela direita, a leste.', pos: v(-1.5, -2), yaw: SUL, altura: 1.6 },
  { texto: 'A ORDEM IMPORTA: do relógio mais CEDO ao mais TARDE. Errei, tudo religou e ele veio.', pos: v(1.5, -6), yaw: SUL, altura: 1.6 },
  { texto: 'Disjuntor 1: NOROESTE, à esquerda. 3: NORDESTE, à direita. 2: SUL, lá atrás, no canto sudeste.', pos: v(2, -12), yaw: SUL, altura: 1.6 },
  { texto: 'O relógio parou junto com o setor. Anote a hora. Setor apagado: ele não entra.', pos: v(-17, -22), yaw: SUL, altura: 1.6 },
  { texto: 'Olhou o relógio? São TRÊS. No escuro, a câmera dá luz. A saída é ao norte, no meio.', pos: v(17, -22), yaw: SUL, altura: 1.6 },
  { texto: 'DISJUNTOR 1 atrás desta parede. Passagem à esquerda.', pos: v(-10, -20), yaw: LESTE, altura: 1.6 },
  { texto: 'DISJUNTOR 3 atrás desta parede. Passagem à direita.', pos: v(10, -20), yaw: OESTE, altura: 1.6 },
  { texto: 'DISJUNTOR 2 atrás desta parede. Passagem à direita.', pos: v(10, 15), yaw: OESTE, altura: 1.6 },
  { texto: 'TRAVOU? Atenda o TELEFONE vermelho, na sala do sudoeste. Ele sabe.', pos: v(-8, 10), yaw: LESTE, altura: 1.6 },
];
