import { v } from '../../core/math';
import type { Recado } from '../backroom/recados';
import { GROSSURA } from './layout';

const SUL = 0;
const NORTE = Math.PI;
const LESTE = Math.PI / 2;
const OESTE = -Math.PI / 2;
const g = GROSSURA / 2;

/** Escritos nas paredes, na ordem do caminho. `yaw` diz para onde o texto olha. */
export const RECADOS_6: readonly Recado[] = [
  { texto: 'ENTRE. A porta está aberta. Ela sempre está.', pos: v(-0.9, 4 + g), yaw: SUL, altura: 1.55 },
  { texto: 'A FOTO na sala mostra onde fica cada coisa. São 4.', pos: v(-3.6, -1.5 + g), yaw: SUL, altura: 1.6 },
  { texto: 'Leve UM objeto de cada vez. Igual à foto. Igual àquele dia.', pos: v(-9, -1.5 - g), yaw: NORTE, altura: 1.95 },
  { texto: 'Ela tem a voz da mãe. NÃO É A MÃE.', pos: v(4.4, -1.5 - g), yaw: NORTE, altura: 1.6 },
  { texto: 'Debaixo do lençol, AGACHADO, ela não procura.', pos: v(3.2, -8 + g), yaw: SUL, altura: 2.05 },
  { texto: 'Porta amarela, na garagem. Lá dentro ela não entra.', pos: v(5.5, -1.5 + g), yaw: SUL, altura: 1.6 },
  { texto: 'Quando tudo ficar no lugar, atravesse a rua.', pos: v(10 - g, 3), yaw: OESTE, altura: 1.6 },
  { texto: 'Cansei de fugir. O jantar cheira bem.', pos: v(-1 + g, -7.2), yaw: LESTE, altura: 1.9 },
];
