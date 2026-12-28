import { v } from '../../core/math';
import type { Recado } from '../backroom/recados';
import { GROSSURA } from './layout';

const g = GROSSURA / 2;
/** Escritos nas paredes da casa. */
export const RECADOS_7: readonly Recado[] = [
  { texto: 'ELE NÃO CABE AQUI. O OLHAR CABE.', pos: v(-1.75, -10 + g), yaw: 0, altura: 2.75 },
  { texto: 'Porta amarela, sozinha no campo, a leste. Lá dentro ninguém olha.', pos: v(5, -14 + g), yaw: 0, altura: 1.65 },
  { texto: 'A luz dá a volta na casa: norte, leste, círculo.', pos: v(-5, -14 + g), yaw: 0, altura: 1.65 },
  { texto: 'O chão é o teto. O teto é ontem.', pos: v(1.05, -14 + g), yaw: 0, altura: 1.7 },
  { texto: 'Eu tentei fechar os olhos. Ele não.', pos: v(4.9, -19 + g), yaw: 0, altura: 1.75 },
];
/** Pintados nas telas dos cavaletes, na ordem de `CAVALETES`. */
export const TELAS: readonly string[] = [
  'A LUZ entra pela janela sem parede, a oeste. Leve-a até o CÍRCULO.',
  'Espelho 1: gire até a luz seguir a SETA no chão.',
  'Espelho 2: a luz deve ir para o LESTE.',
  'Espelho 3: devolva a luz ao CÍRCULO, na frente da casa.',
  'Embaixo da cadeira, AGACHADO, ele não vê.',
];
