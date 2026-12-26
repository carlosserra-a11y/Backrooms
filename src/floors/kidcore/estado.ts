/** Parte salva do andar 5. Tudo que vem do armazenamento é validado aqui. */
export interface EstadoAndar5 {
  /** As cinco cores, na ordem do desenho. */
  ordem: number[];
  /** Em que lugar está o balão de cada cor. */
  lugares: number[];
  /** Quantos já foram estourados, sempre na ordem. */
  estourados: number;
  viuDesenho: boolean;
  pistas: number[];
  lembranca: boolean;
  achouFundos: boolean;
  capturas: number;
  olho: boolean;
  entidadeAtiva: boolean;
}

export const TOTAL_DE_BALOES = 5;
export const TOTAL_DE_LUGARES = 8;

/** `quantos` números diferentes de 0 a `total` - 1. */
function sortear(rng: () => number, total: number, quantos: number): number[] {
  const todos = Array.from({ length: total }, (_, i) => i);
  for (let i = 0; i < quantos; i++) {
    const j = i + Math.min(total - i - 1, Math.floor(rng() * (total - i)));
    [todos[i], todos[j]] = [todos[j]!, todos[i]!];
  }
  return todos.slice(0, quantos);
}
function distintos(bruto: unknown, total: number): bruto is number[] {
  return Array.isArray(bruto) && bruto.length === TOTAL_DE_BALOES && new Set(bruto).size === TOTAL_DE_BALOES && bruto.every((n) => Number.isInteger(n) && n >= 0 && n < total);
}
const inteiro = (n: unknown, max: number): number => (typeof n === 'number' && Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : 0);

export function lerEstado5(bruto: unknown, rng: () => number = () => 0): EstadoAndar5 {
  const o = (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>;
  return {
    ordem: distintos(o.ordem, TOTAL_DE_BALOES) ? [...o.ordem] : sortear(rng, TOTAL_DE_BALOES, TOTAL_DE_BALOES),
    lugares: distintos(o.lugares, TOTAL_DE_LUGARES) ? [...o.lugares] : sortear(rng, TOTAL_DE_LUGARES, TOTAL_DE_BALOES),
    estourados: inteiro(o.estourados, TOTAL_DE_BALOES),
    viuDesenho: o.viuDesenho === true,
    pistas: Array.isArray(o.pistas) ? [...new Set(o.pistas.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < 3))] : [],
    lembranca: o.lembranca === true,
    achouFundos: o.achouFundos === true,
    capturas: inteiro(o.capturas, 9999),
    olho: o.olho === true,
    entidadeAtiva: o.entidadeAtiva === true,
  };
}
