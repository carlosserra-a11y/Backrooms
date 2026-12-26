/** Lista dos andares. Andar novo = pasta nova + uma linha aqui com `disponivel`. */
export interface Andar {
  id: string;
  nome: string;
  disponivel: boolean;
}

export const ANDARES: readonly Andar[] = [
  { id: 'dreamcore', nome: 'Dream Core', disponivel: true },
  { id: 'backroom', nome: 'Backroom', disponivel: true },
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

export const andarPorId = (id: string): Andar | undefined => ANDARES.find((a) => a.id === id);
export const numeroDoAndar = (id: string): number => ANDARES.findIndex((a) => a.id === id) + 1;

/** O andar de cima, se já existir. */
export function proximoAndar(id: string): Andar | null {
  const numero = numeroDoAndar(id);
  if (!numero) return null;
  const proximo = ANDARES[numero];
  return proximo?.disponivel ? proximo : null;
}

/** Para onde vai quem já venceu alguma coisa: o primeiro andar pronto ainda não vencido. */
export function andarPendente(concluidos: readonly string[]): Andar | null {
  if (!concluidos.length) return null;
  return ANDARES.find((a) => a.disponivel && !concluidos.includes(a.id)) ?? null;
}
