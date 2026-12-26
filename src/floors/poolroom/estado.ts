/** Parte salva do andar 3. Tudo que vem do armazenamento é validado aqui. */
export interface EstadoAndar3 {
  /** Válvulas já abertas (0 = oeste, 1 = leste). */
  valvulas: number[];
  comBoia: boolean;
  pistas: number[];
  lembranca: boolean;
  achouFundos: boolean;
  capturas: number;
  olho: boolean;
  entidadeAtiva: boolean;
}

const indices = (bruto: unknown, total: number): number[] =>
  Array.isArray(bruto) ? [...new Set(bruto.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < total))] : [];

export function lerEstado3(bruto: unknown): EstadoAndar3 {
  const o = (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>;
  const capturas = typeof o.capturas === 'number' && Number.isFinite(o.capturas) ? Math.floor(o.capturas) : 0;
  return {
    valvulas: indices(o.valvulas, 2),
    comBoia: o.comBoia === true,
    pistas: indices(o.pistas, 3),
    lembranca: o.lembranca === true,
    achouFundos: o.achouFundos === true,
    capturas: Math.max(0, capturas),
    olho: o.olho === true,
    entidadeAtiva: o.entidadeAtiva === true,
  };
}
