/** Parte salva do andar 4. Tudo que vem do armazenamento é validado aqui. */
export interface EstadoAndar4 {
  /** Lado do mundo (radianos) de onde saiu cada foto que valeu. */
  lados: number[];
  pistas: number[];
  lembranca: boolean;
  achouFundos: boolean;
  capturas: number;
  olho: boolean;
  entidadeAtiva: boolean;
}

export const TOTAL_DE_FOTOS = 3;
/** Duas fotos só contam como lados diferentes a partir deste ângulo. */
export const ANGULO_ENTRE_FOTOS = Math.PI / 3;
export const separacao = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
export const ehLadoNovo = (lados: readonly number[], lado: number): boolean => lados.every((l) => separacao(l, lado) >= ANGULO_ENTRE_FOTOS - 1e-6);

function lerLados(bruto: unknown): number[] {
  if (!Array.isArray(bruto)) return [];
  const bons: number[] = [];
  for (const n of bruto) if (typeof n === 'number' && Number.isFinite(n) && bons.length < TOTAL_DE_FOTOS && ehLadoNovo(bons, n)) bons.push(n);
  return bons;
}

export function lerEstado4(bruto: unknown): EstadoAndar4 {
  const o = (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>;
  const capturas = typeof o.capturas === 'number' && Number.isFinite(o.capturas) ? Math.floor(o.capturas) : 0;
  return {
    lados: lerLados(o.lados),
    pistas: Array.isArray(o.pistas) ? [...new Set(o.pistas.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 3))] : [],
    lembranca: o.lembranca === true,
    achouFundos: o.achouFundos === true,
    capturas: Math.max(0, capturas),
    olho: o.olho === true,
    entidadeAtiva: o.entidadeAtiva === true,
  };
}
