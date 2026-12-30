import { bolinhas, descidaMolhada, ecoDePiscina, grito, jorro, marola, passoNaAgua, quedaNaAgua } from './agua';

/** Sons prontos, feitos uma vez por sessão. Os primeiros da lista ficam prontos antes. */
export const RECEITAS = {
  grito0: () => grito(11, 1),
  grito1: () => grito(23, 0.86),
  grito2: () => grito(37, 1.28),
  grito3: () => grito(53, 0.72),
  grito4: () => grito(71, 1.12),
  grito5: () => grito(97, 0.8),
  grito6: () => grito(113, 1.42),
  grito7: () => grito(131, 0.64),
  andar0: () => passoNaAgua(1, 'andar'),
  correr0: () => passoNaAgua(2, 'correr'),
  agachar0: () => passoNaAgua(3, 'agachar'),
  queda: () => quedaNaAgua(4),
  andar1: () => passoNaAgua(21, 'andar'),
  andar2: () => passoNaAgua(31, 'andar'),
  andar3: () => passoNaAgua(41, 'andar'),
  correr1: () => passoNaAgua(22, 'correr'),
  correr2: () => passoNaAgua(32, 'correr'),
  agachar1: () => passoNaAgua(23, 'agachar'),
  agachar2: () => passoNaAgua(33, 'agachar'),
  jorro: () => jorro(5),
  marola: () => marola(6),
  bolinhas: () => bolinhas(7),
  descida: () => descidaMolhada(8, 3),
  ecoE: () => ecoDePiscina(9, 0),
  ecoD: () => ecoDePiscina(9, 1),
} as const;
export type Amostra = keyof typeof RECEITAS;
/** Cada chefe tem a sua garganta. */
export type VozDoChefe = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
