/** O que todo andar guarda, além do enigma dele. Tudo que vem do armazenamento ou da rede é validado aqui. */
export interface EstadoComum {
  pistas: number[];
  lembranca: boolean;
  achouFundos: boolean;
  capturas: number;
  olho: boolean;
  entidadeAtiva: boolean;
}

export const objetoDe = (bruto: unknown): Record<string, unknown> => (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>;
export const inteiro = (n: unknown, max: number): number => (typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : 0);

/** `quantos` números diferentes de 0 a `total` - 1. */
export function sortear(rng: () => number, total: number, quantos: number): number[] {
  const todos = Array.from({ length: total }, (_, i) => i);
  for (let i = 0; i < quantos; i++) {
    const j = i + Math.min(total - i - 1, Math.floor(rng() * (total - i)));
    [todos[i], todos[j]] = [todos[j]!, todos[i]!];
  }
  return todos.slice(0, quantos);
}

/** Lista de `quantos` números diferentes, todos de 0 a `total` - 1. */
export const distintos = (bruto: unknown, total: number, quantos: number): bruto is number[] =>
  Array.isArray(bruto) && bruto.length === quantos && new Set(bruto).size === quantos && bruto.every((n) => Number.isInteger(n) && n >= 0 && n < total);

export function lerComum(o: Record<string, unknown>): EstadoComum {
  return {
    pistas: Array.isArray(o.pistas) ? [...new Set(o.pistas.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 3))] : [],
    lembranca: o.lembranca === true,
    achouFundos: o.achouFundos === true,
    capturas: inteiro(o.capturas, 9999),
    olho: o.olho === true,
    entidadeAtiva: o.entidadeAtiva === true,
  };
}
