import { caixa, type Caixa } from '../../core/colisao';

export type TipoDeMovel =
  | 'sofa' | 'poltrona' | 'luminaria' | 'criados' | 'mesa' | 'colchaoEmPe' | 'colchao' | 'comoda' | 'torre'
  | 'cadeira' | 'pilha' | 'cadeiraNaParede' | 'batente' | 'degraus' | 'divisoria';

/** Largura, fundo e altura de cada peça (m). A frente olha para +z quando o giro é 0. */
export const MEDIDAS: Readonly<Record<TipoDeMovel, readonly [number, number, number]>> = {
  sofa: [2, 0.9, 0.85],
  poltrona: [0.95, 0.9, 0.95],
  luminaria: [0.42, 0.42, 1.65],
  criados: [0.52, 0.46, 1.7],
  mesa: [1.4, 0.7, 0.76],
  colchaoEmPe: [1.4, 0.5, 1.9],
  colchao: [1.4, 1.9, 0.24],
  comoda: [1.1, 0.5, 1.3],
  torre: [1.5, 1.4, 2.6],
  cadeira: [0.46, 0.46, 0.9],
  pilha: [0.56, 0.6, 1.7],
  cadeiraNaParede: [0.5, 0.42, 1.7],
  batente: [1.5, 0.16, 2.2],
  degraus: [1.6, 1.8, 0.8],
  divisoria: [1.8, 0.75, 1.9],
};

export interface Movel {
  tipo: TipoDeMovel;
  x: number;
  z: number;
  /** Quartos de volta: 0 olha para +z, 1 para +x, 2 para -z, 3 para -x. */
  giro: 0 | 1 | 2 | 3;
  /** Muda cor e desgaste entre peças do mesmo modelo. */
  variante: number;
}

const m = (tipo: TipoDeMovel, x: number, z: number, giro: Movel['giro'], variante = 0): Movel => ({ tipo, x, z, giro, variante });

/**
 * Móveis de liquidação largados sem lógica, sempre encostados: poucos modelos, muitas vezes.
 * Cada setor tem um marco só dele: noroeste a plateia de cadeiras, nordeste a torre de
 * móveis e sul o buraco.
 */
export const MOVEIS: readonly Movel[] = [
  // Sala noroeste e sala do norte (janela interna).
  m('sofa', -21.55, -15, 1), m('luminaria', -21.75, -13.6, 1), m('poltrona', -12.45, -20.4, 3, 1), m('criados', -12.28, -12.3, 3),
  m('mesa', 8.8, -21.6, 0), m('sofa', -9.55, -18.6, 1, 1), m('comoda', 9.7, -17.4, 3),
  m('cadeira', 4.1, -18.1, 2), m('cadeira', 5, -18.2, 2), m('cadeira', 5.9, -18.1, 2), m('cadeira', 6.8, -18.2, 2),
  // Sala nordeste.
  m('batente', 18.4, -17, 0), m('colchaoEmPe', 21.75, -14.6, 3), m('poltrona', 12.5, -20.8, 1), m('luminaria', 12.25, -19.7, 1, 1),
  // Salas do meio.
  m('sofa', -20.6, -9.55, 0, 2), m('comoda', -21.7, -0.9, 1, 1), m('mesa', -12.4, -1.1, 3, 1), m('pilha', -12.35, -9.6, 0),
  m('torre', 21.25, -0.9, 3), m('poltrona', 12.5, -8.9, 1, 2), m('poltrona', 12.5, -7.7, 1, 2), m('criados', 12.28, -0.3, 1, 1),
  m('cadeiraNaParede', 1, -1.79, 0),
  // Volta do buraco.
  m('divisoria', -7.62, 1, 1), m('sofa', 7.55, 3, 3, 1), m('pilha', -7.6, 3.6, 1), m('pilha', -7.6, 4.4, 1, 1),
  // Salas do oeste e do leste.
  m('sofa', -16, 11.55, 2), m('poltrona', -21.45, 2.6, 1, 1), m('luminaria', -20.5, 2.25, 0), m('pilha', -10.3, 11.6, 3),
  m('degraus', 21.1, 10.9, 3), m('mesa', 10.4, 3.4, 1), m('comoda', 16.6, 2.3, 0), m('colchaoEmPe', 21.75, 3.4, 3, 1),
  // Pontas do sul.
  m('colchao', -9.2, 21, 0), m('criados', -4.3, 21.7, 2), m('luminaria', -9.7, 19.4, 1, 1), m('comoda', -4.3, 18.3, 3),
  m('mesa', 8.8, 21.6, 2), m('sofa', 9.55, 18.4, 3, 2), m('pilha', 4.4, 21.6, 0, 1), m('cadeira', 4.4, 18, 1),
  m('poltrona', -12.5, 15, 3), m('comoda', -12.3, 21.2, 3, 1), m('sofa', 12.45, 16, 1), m('mesa', 21.6, 19.6, 3, 1), m('criados', 12.3, 21.7, 1),
];

/** Só os montantes do batente batem: o vão continua sendo um vão. */
function caixasDe({ tipo, x, z, giro }: Movel): Caixa[] {
  const [largura, fundo, altura] = MEDIDAS[tipo];
  const [l, f] = giro % 2 ? [fundo / 2, largura / 2] : [largura / 2, fundo / 2];
  if (tipo !== 'batente') return [caixa(x - l, z - f, x + l, z + f, altura)];
  const meio = largura / 2 - 0.08;
  return [-meio, meio].map((d) => {
    const [cx, cz] = giro % 2 ? [x, z + d] : [x + d, z];
    return caixa(cx - 0.08, cz - 0.08, cx + 0.08, cz + 0.08, altura);
  });
}

/** Colisão dos móveis e entulhos do andar 2. A cena desenha a partir da mesma lista. */
export const CAIXAS_DOS_MOVEIS: readonly Caixa[] = MOVEIS.flatMap(caixasDe);
