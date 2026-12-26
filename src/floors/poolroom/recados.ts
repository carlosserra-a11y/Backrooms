import { v } from '../../core/math';
import type { Recado } from '../backroom/recados';

const LESTE = Math.PI / 2;
const OESTE = -Math.PI / 2;
const NORTE = Math.PI;
const SUL = 0;

/** Escritos nas paredes do andar 3, na ordem do caminho. Quem chega olha para o norte. */
export const RECADOS_3: readonly Recado[] = [
  { texto: 'TRÊS DRENOS: OESTE e LESTE, lá no norte. O do SUL fica atrás de você.', pos: v(-10, 13), yaw: LESTE, altura: 1.75 },
  { texto: 'Ele é CEGO. Ele OUVE. Na água, só AGACHADO.', pos: v(10, 13), yaw: OESTE, altura: 1.75 },
  { texto: 'Porta amarela no canto SUDOESTE. Lá não entra água. Lá ele não entra.', pos: v(-10, 19), yaw: LESTE, altura: 1.75 },
  { texto: 'TRAVOU? Atenda o TELEFONE vermelho, na sala do sudeste.', pos: v(10, 19), yaw: OESTE, altura: 1.75 },
  { texto: 'BOIA: pegue uma, jogue longe, espere ele ir. Atravesse pelo OUTRO lado.', pos: v(-10, 6), yaw: LESTE, altura: 1.75 },
  { texto: 'Correu na água, ele ouve de longe. No piso seco ele não sobe.', pos: v(10, 6), yaw: OESTE, altura: 1.75 },
  { texto: 'DRENO OESTE: siga ao norte e entre no arco à ESQUERDA.', pos: v(-10, -7), yaw: LESTE, altura: 1.75 },
  { texto: 'DRENO LESTE: siga ao norte e entre no arco à DIREITA.', pos: v(10, -7), yaw: OESTE, altura: 1.75 },
  { texto: 'Abriu este? Ainda há o LESTE e o SUL. O lado seco já é seguro.', pos: v(-20, -16), yaw: LESTE, altura: 1.75 },
  { texto: 'Com os TRÊS abertos o tanque seca. A saída fica no fundo dele, ao norte.', pos: v(20, -16), yaw: OESTE, altura: 1.75 },
  { texto: 'O armário 11 não existe. Eu tenho a chave dele.', pos: v(20, 6), yaw: OESTE, altura: 1.75 },
  { texto: 'DRENO SUL: por aqui, no alto da ESCADA BRANCA.', pos: v(-4, 20), yaw: NORTE, altura: 1.75 },
  { texto: 'A escada branca começa deste lado. Lá em cima ele não alcança. Para descer, PULE.', pos: v(-4.6, 22), yaw: SUL, altura: 1.9 },
  { texto: 'Nos túneis a água não acaba. AGACHE e vá até o fim.', pos: v(8, 23), yaw: OESTE, altura: 1.75 },
  { texto: 'Ande só pela faixa SECA e PULE os vãos: dá para cruzar sem molhar o pé.', pos: v(-22, -8), yaw: OESTE, altura: 1.75 },
  { texto: 'De vez em quando os canos cospem bolinhas. Ninguém nunca veio buscar.', pos: v(-32, -18), yaw: LESTE, altura: 1.75 },
  { texto: 'TOBOGÃS: suba a escada. A queda faz BARULHO, e ele vem ver.', pos: v(22, -8), yaw: LESTE, altura: 1.75 },
];
