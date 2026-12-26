import { v } from '../../core/math';
import type { Recado } from '../backroom/recados';

const LESTE = Math.PI / 2;
const OESTE = -Math.PI / 2;

/** Escritos nas paredes do andar 3, na ordem do caminho. Quem chega olha para o norte. */
export const RECADOS_3: readonly Recado[] = [
  { texto: 'DOIS DRENOS, lá no norte: OESTE à esquerda, LESTE à direita. Abra os dois.', pos: v(-10, 13), yaw: LESTE, altura: 1.75 },
  { texto: 'Ele é CEGO. Ele OUVE. Na água, só AGACHADO.', pos: v(10, 13), yaw: OESTE, altura: 1.75 },
  { texto: 'Porta amarela no canto SUDOESTE. Lá não entra água. Lá ele não entra.', pos: v(-10, 19), yaw: LESTE, altura: 1.75 },
  { texto: 'TRAVOU? Atenda o TELEFONE vermelho, na sala do sudeste.', pos: v(10, 19), yaw: OESTE, altura: 1.75 },
  { texto: 'BOIA: pegue uma, jogue longe, espere ele ir. Atravesse pelo OUTRO lado.', pos: v(-10, 6), yaw: LESTE, altura: 1.75 },
  { texto: 'Correu na água, ele ouve de longe. No piso seco ele não sobe.', pos: v(10, 6), yaw: OESTE, altura: 1.75 },
  { texto: 'DRENO OESTE: siga ao norte e entre no arco à ESQUERDA.', pos: v(-10, -7), yaw: LESTE, altura: 1.75 },
  { texto: 'DRENO LESTE: siga ao norte e entre no arco à DIREITA.', pos: v(10, -7), yaw: OESTE, altura: 1.75 },
  { texto: 'Abriu este? Agora o do outro lado. O lado seco já é seguro.', pos: v(-20, -16), yaw: LESTE, altura: 1.75 },
  { texto: 'Com os DOIS abertos o tanque seca. A saída fica no fundo dele, ao norte.', pos: v(20, -16), yaw: OESTE, altura: 1.75 },
  { texto: 'O armário 11 não existe. Eu tenho a chave dele.', pos: v(20, 6), yaw: OESTE, altura: 1.75 },
];
