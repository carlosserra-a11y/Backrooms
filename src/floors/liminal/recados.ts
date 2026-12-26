import { v } from '../../core/math';
import type { Recado } from '../backroom/recados';

const LESTE = Math.PI / 2;
const OESTE = -Math.PI / 2;
const NORTE = Math.PI;
const SUL = 0;

/** Escritos nas paredes do andar 4, na ordem do caminho. Quem chega olha para o norte. */
export const RECADOS_4: readonly Recado[] = [
  { texto: 'Ele SÓ ANDA quando você NÃO OLHA.', pos: v(-6, 16), yaw: SUL, altura: 1.75 },
  { texto: 'Três FOTOS, de três LADOS diferentes. Botão direito mira, esquerdo fotografa.', pos: v(4, 20), yaw: OESTE, altura: 1.75 },
  { texto: 'TRAVOU? Telefone vermelho na LOJA ACESA.', pos: v(6, 14), yaw: NORTE, altura: 1.75 },
  { texto: 'O MAPA do shopping mostra onde ELE está.', pos: v(-5, 14), yaw: NORTE, altura: 1.75 },
  { texto: 'Depois de cada foto a luz CAI. Encoste as costas numa parede.', pos: v(-10, 14), yaw: NORTE, altura: 1.75 },
  { texto: 'Se a lâmpada falhar enquanto você olha, AFASTE-SE. Ele vai andar.', pos: v(-16, -6), yaw: LESTE, altura: 1.75 },
  { texto: 'Dê a volta nele SEM virar as costas. Ande de lado.', pos: v(16, 2), yaw: OESTE, altura: 1.75 },
  { texto: 'GRAMADO por aqui. A PORTA PRETA é a saída, mas só abre com as três fotos.', pos: v(-7, -8), yaw: SUL, altura: 1.75 },
  { texto: 'O chão é de verdade. O céu, não.', pos: v(7, -8), yaw: SUL, altura: 1.75 },
  { texto: 'PORTA AMARELA no alto da escada. Ele não sobe. Lá explicam tudo.', pos: v(-14, -21), yaw: LESTE, altura: 1.75 },
  { texto: 'ESTAÇÃO: o trem não sai. Ninguém desceu.', pos: v(14, -24), yaw: OESTE, altura: 1.75 },
  { texto: 'Alguém esqueceu um bilhete no fim do vagão.', pos: v(18, -13), yaw: LESTE, altura: 1.75 },
  { texto: 'Ouviu RODINHAS? Vire. Agora.', pos: v(18, 1), yaw: LESTE, altura: 1.75 },
  { texto: 'A cidade ali dentro tem uma janela acesa. É a sua casa.', pos: v(-20, -10), yaw: NORTE, altura: 1.75 },
  { texto: 'Escondi seis vezes. Ele nunca me procurou. Só esperou eu piscar.', pos: v(-32, 1), yaw: LESTE, altura: 1.6 },
  { texto: 'Por aqui se volta ao começo. Sempre se volta.', pos: v(-32, 21), yaw: LESTE, altura: 1.75 },
];
