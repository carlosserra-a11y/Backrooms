/** Parte salva do andar 2. Tudo que vem do armazenamento é validado aqui. */
export interface EstadoAndar2 {
  /** Ordem certa dos disjuntores (índices 0 a 2), sorteada no começo do andar. */
  ordem: number[];
  /** Quantos já foram desligados na ordem certa. */
  desligados: number;
  viuMonitor: boolean;
  pistas: number[];
  recados: number[];
  lembranca: boolean;
  achouFundos: boolean;
  capturas: number;
  olho: boolean;
  entidadeAtiva: boolean;
  resolvido: boolean;
}

const indices = (bruto: unknown, total: number): number[] =>
  Array.isArray(bruto) ? [...new Set(bruto.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < total))] : [];

export const TOTAL_DE_RECADOS = 8;

export function lerEstado2(bruto: unknown): EstadoAndar2 {
  const o = (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>;
  const ordem = indices(o.ordem, 3);
  const valida = ordem.length === 3;
  const resolvido = valida && o.resolvido === true;
  const n = typeof o.desligados === 'number' ? Math.floor(o.desligados) : 0;
  return {
    ordem: valida ? ordem : [],
    desligados: resolvido ? 3 : valida ? Math.min(2, Math.max(0, n)) : 0,
    viuMonitor: o.viuMonitor === true,
    pistas: indices(o.pistas, 3),
    recados: indices(o.recados, TOTAL_DE_RECADOS),
    lembranca: o.lembranca === true,
    achouFundos: o.achouFundos === true,
    capturas: typeof o.capturas === 'number' && o.capturas > 0 ? Math.floor(o.capturas) : 0,
    olho: o.olho === true,
    entidadeAtiva: o.entidadeAtiva === true,
    resolvido,
  };
}
