/** Parte salva do andar 3. Tudo que vem do armazenamento é validado aqui. */
export interface EstadoAndar3 {
  /** Válvulas já abertas (0 = oeste, 1 = leste, 2 = sul). */
  valvulas: number[];
  comBoia: boolean;
  pistas: number[];
  lembranca: boolean;
  achouFundos: boolean;
  capturas: number;
  olho: boolean;
  entidadeAtiva: boolean;
  /** Salvo já com a piscina ampliada, de três drenos. */
  ampla: true;
}

const indices = (bruto: unknown, total: number): number[] =>
  Array.isArray(bruto) ? [...new Set(bruto.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < total))] : [];

export function lerEstado3(bruto: unknown): EstadoAndar3 {
  const o = (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>;
  const capturas = typeof o.capturas === 'number' && Number.isFinite(o.capturas) ? Math.floor(o.capturas) : 0;
  let valvulas = indices(o.valvulas, 3);
  // Quem já tinha vencido a versão de dois drenos continua com o tanque seco.
  if (o.ampla !== true && valvulas.includes(0) && valvulas.includes(1)) valvulas = [0, 1, 2];
  return {
    ampla: true,
    valvulas,
    comBoia: o.comBoia === true,
    pistas: indices(o.pistas, 3),
    lembranca: o.lembranca === true,
    achouFundos: o.achouFundos === true,
    capturas: Math.max(0, capturas),
    olho: o.olho === true,
    entidadeAtiva: o.entidadeAtiva === true,
  };
}
