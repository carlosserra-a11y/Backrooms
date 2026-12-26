import { v } from '../../core/math';
import type { Recado } from '../backroom/recados';

const LESTE = Math.PI / 2;
const OESTE = -Math.PI / 2;
const NORTE = Math.PI;
const SUL = 0;

/** Escritos nas paredes do andar 5, na ordem do caminho. Quem chega olha para o norte. */
export const RECADOS_5: readonly Recado[] = [
  { texto: 'A festa é por ali. NÃO ACEITE BALÃO.', pos: v(-15, 14), yaw: SUL, altura: 1.75 },
  { texto: 'Primeiro ache o DESENHO. Sala de GIZ, do outro lado do salão.', pos: v(-18.4, 14), yaw: SUL, altura: 1.75 },
  { texto: 'Cinco balões. UMA ordem só. A do desenho.', pos: v(-16, 1.2), yaw: LESTE, altura: 1.75 },
  { texto: 'Estourou? CORRA. Ele sempre vem ver quem foi.', pos: v(16, 6), yaw: OESTE, altura: 1.75 },
  { texto: 'Sala de GIZ →', pos: v(16, 2.9), yaw: OESTE, altura: 1.75 },
  { texto: 'AGACHE dentro das BOLINHAS. Ele perde você.', pos: v(16, -11.8), yaw: OESTE, altura: 1.75 },
  { texto: 'No alto do ESCORREGADOR ele não sobe.', pos: v(-6, -16), yaw: LESTE, altura: 1.75 },
  { texto: 'TRAVOU? Telefone vermelho no fim deste corredor.', pos: v(-28, 3), yaw: LESTE, altura: 1.75 },
  { texto: 'PORTA AMARELA no fundo do escritório. Lá explicam tudo.', pos: v(-28, -15.2), yaw: LESTE, altura: 1.6 },
  { texto: 'Todo balão tem um DESENHO. Se não vê as cores, siga o desenho.', pos: v(16, 8.6), yaw: OESTE, altura: 1.75 },
  { texto: 'Errou a cor? O balão VOLTA. Ele também.', pos: v(16, -5), yaw: OESTE, altura: 1.75 },
  { texto: 'Aqui a luz queimou. Acenda a sua LANTERNA.', pos: v(18, -23), yaw: LESTE, altura: 1.7 },
  { texto: 'A PORTA DE GIZ é a saída. Só abre quando ele murchar.', pos: v(1, 12), yaw: NORTE, altura: 1.75 },
  { texto: 'Contei os convidados. Um a mais. É o que não come.', pos: v(10.4, 12), yaw: NORTE, altura: 1.75 },
  { texto: 'Reunião de segunda cancelada. Motivo: aniversário.', pos: v(-8, -24.5), yaw: OESTE, altura: 1.6 },
  { texto: 'Tem um rosto do lado de dentro do balão.', pos: v(-18, 3.5), yaw: OESTE, altura: 1.75 },
];
