import { v } from '../../core/math';
import type { Recado } from '../backroom/recados';
import { GROSSURA } from './layout';

const g = GROSSURA / 2;
const LESTE = Math.PI / 2;
const OESTE = -Math.PI / 2;
/** Escritos nas paredes, em giz de cera. */
export const RECADOS_8: readonly Recado[] = [
  { texto: 'O RELÓGIO parou na hora em que todo mundo dormiu. Acorde os TRÊS despertadores nessa hora.', pos: v(2.6 - g, 11.4), yaw: OESTE, altura: 1.65 },
  { texto: 'A nuvem no fim do corredor está RESPIRANDO.', pos: v(-2.6 + g, 18.4), yaw: LESTE, altura: 1.65 },
  { texto: 'PIAS: água fria no rosto. O sono vai embora.', pos: v(2.6 - g, 14.2), yaw: OESTE, altura: 1.65 },
  { texto: 'Embaixo do lençol, AGACHADO, ele não acha você.', pos: v(-17 + g, 12), yaw: LESTE, altura: 1.65 },
  { texto: 'Se a tela fechar, saia de perto. Uma parede no meio já ajuda.', pos: v(-2.6 + g, 2), yaw: LESTE, altura: 1.65 },
  { texto: 'Porta amarela atrás dos lençóis, a oeste. Lá ninguém sente sono.', pos: v(-2.6 + g, -4.6), yaw: LESTE, altura: 1.65 },
  { texto: 'Pule as camas. Ele tem de dar a volta.', pos: v(-10, 22 - g), yaw: Math.PI, altura: 2.1 },
  { texto: 'Dormi só um pouquinho. Faz nove anos.', pos: v(17 - g, -2), yaw: OESTE, altura: 1.65 },
  { texto: 'Não olhe para a lua com a câmera.', pos: v(6.4, -15 + g), yaw: 0, altura: 1.65 },
];
