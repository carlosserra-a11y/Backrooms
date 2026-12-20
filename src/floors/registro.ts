/** Lista dos andares. Andar novo = pasta nova + uma linha aqui com `disponivel`. */
export interface Andar {
  id: string;
  nome: string;
  disponivel: boolean;
}

export const ANDARES: readonly Andar[] = [
  { id: 'dreamcore', nome: 'Dream Core', disponivel: true },
  { id: 'backroom', nome: 'Backroom', disponivel: false },
  { id: 'poolroom', nome: 'Pool Room', disponivel: false },
  { id: 'liminal', nome: 'Liminal Space', disponivel: false },
  { id: 'kidcore', nome: 'Kid Core', disponivel: false },
  { id: 'nostalgia', nome: 'Nostalgia Core', disponivel: false },
  { id: 'surreal', nome: 'Surreal Core', disponivel: false },
  { id: 'softdream', nome: 'Soft Dream Core', disponivel: false },
  { id: 'analog', nome: 'Analog Horror', disponivel: false },
  { id: 'weedcore', nome: 'Weed Core', disponivel: false },
  { id: 'darkfantasy', nome: 'Dark Fantasy', disponivel: false },
];
