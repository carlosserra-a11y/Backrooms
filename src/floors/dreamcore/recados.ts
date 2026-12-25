import { diferencaAngular, dist, frenteDe, v, yawPara, type Vec2 } from '../../core/math';
import { RECADOS_DA_VILA } from '../../textos';
import { CASAS, MEIA_LARGURA, MEIO_FUNDO, PAREDE } from './casas';

export type IdDeRecado = keyof typeof RECADOS_DA_VILA;
export type Seta = 'direita' | 'esquerda' | 'cima';

export interface Recado {
  id: IdDeRecado;
  /** Centro, na face da parede. */
  pos: Vec2;
  /** Para onde olha quem lê: a parede está nessa direção. */
  yaw: number;
  /** Altura do centro, em metros. */
  y: number;
  largura: number;
  altura: number;
  estilo: 'carvao' | 'giz' | 'tinta' | 'papel';
  /** Do ponto de vista de quem lê. */
  seta?: Seta;
}

type Medidas = Pick<Recado, 'y' | 'largura' | 'altura' | 'estilo' | 'seta'>;

const NORTE = 0;
const SUL = Math.PI;
const LESTE = -Math.PI / 2;
const OESTE = Math.PI / 2;

/** Parede do fundo de uma casa; `dx` desvia do desenho, que fica no centro. */
function noFundo(id: IdDeRecado, casa: number, dx: number, medidas: Medidas): Recado {
  const { x, z } = CASAS[casa]!.centro;
  return { id, pos: v(x + dx, z - MEIO_FUNDO + PAREDE), yaw: NORTE, ...medidas };
}

function naDireita(id: IdDeRecado, casa: number, dz: number, medidas: Medidas): Recado {
  const { x, z } = CASAS[casa]!.centro;
  return { id, pos: v(x + MEIA_LARGURA - PAREDE, z + dz), yaw: LESTE, ...medidas };
}

/** Na ordem em que ajudam: do óbvio, no portão, ao enigma da saída. */
export const RECADOS: readonly Recado[] = [
  // As ripas da cerca ficam um pouco para dentro da caixa que colide.
  { id: 'camera', pos: v(-2.92, 32.2), yaw: OESTE, y: 0.74, largura: 1.7, altura: 0.64, estilo: 'papel', seta: 'direita' },
  { id: 'portaAberta', pos: v(-9, 7.25), yaw: OESTE, y: 1.6, largura: 2.4, altura: 1, estilo: 'tinta', seta: 'direita' },
  noFundo('abajures', 2, -1.75, { y: 1.65, largura: 1.6, altura: 0.9, estilo: 'carvao' }),
  naDireita('batidas', 1, -0.2, { y: 1.6, largura: 1.2, altura: 0.85, estilo: 'papel' }),
  noFundo('rosto', 6, 1.75, { y: 1.7, largura: 1.6, altura: 0.9, estilo: 'carvao' }),
  noFundo('contagem', 5, -1.9, { y: 1.6, largura: 1.8, altura: 1.05, estilo: 'papel' }),
  noFundo('cansaco', 8, -1.75, { y: 1.75, largura: 1.6, altura: 0.9, estilo: 'carvao' }),
  noFundo('ninguemAbriu', 4, 2.1, { y: 1.65, largura: 1.9, altura: 0.9, estilo: 'giz' }),
  noFundo('amarela', 7, 1.65, { y: 1.65, largura: 1.5, altura: 1, estilo: 'giz', seta: 'cima' }),
  noFundo('nosDois', 0, 1.65, { y: 1.7, largura: 1.5, altura: 0.9, estilo: 'carvao' }),
  { id: 'estaCasa', pos: v(7.35, -7.4), yaw: LESTE, y: 1.6, largura: 2, altura: 1, estilo: 'carvao', seta: 'direita' },
  { id: 'janela', pos: v(14.25, -13.85), yaw: NORTE, y: 1.65, largura: 1.7, altura: 0.9, estilo: 'tinta', seta: 'esquerda' },
  { id: 'porFora', pos: v(9.5, -14.15), yaw: SUL, y: 1.6, largura: 2, altura: 1, estilo: 'tinta', seta: 'direita' },
  noFundo('trilha', 3, 1.75, { y: 1.65, largura: 1.7, altura: 0.95, estilo: 'giz', seta: 'direita' }),
];

const ALCANCE = 2.4;
const ABERTURA = 0.7;

/** A frase corrida, sem as quebras de linha da parede. */
export const fraseDoRecado = (id: IdDeRecado): string => RECADOS_DA_VILA[id].replaceAll('\n', ' ');

/** O recado que o jogador está lendo: perto, do lado certo da parede e olhando para ele. */
export function recadoNaFrente(pos: Vec2, yaw: number): Recado | null {
  let melhor: Recado | null = null;
  let menor = ALCANCE;
  for (const r of RECADOS) {
    const d = dist(pos, r.pos);
    if (d > menor) continue;
    const f = frenteDe(r.yaw);
    const deFrente = (r.pos.x - pos.x) * f.x + (r.pos.z - pos.z) * f.z > 0.2;
    if (deFrente && Math.abs(diferencaAngular(yawPara(pos, r.pos), yaw)) < ABERTURA) [melhor, menor] = [r, d];
  }
  return melhor;
}
