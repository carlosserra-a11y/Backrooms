/** Parte salva do andar 2. Tudo que vem do armazenamento é validado aqui. */
export interface EstadoAndar2 {
  /** Ordem certa dos disjuntores (índices 0 a 2), sorteada no começo do andar. */
  ordem: number[];
  /** Quantos já foram desligados na ordem certa. */
  desligados: number;
  viuMonitor: boolean;
  /** Relógios já vistos, pelo número do disjuntor (0 a 2). */
  relogios: number[];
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

const inteiro = (bruto: unknown): number => (typeof bruto === 'number' && Number.isFinite(bruto) ? Math.floor(bruto) : 0);

export const TOTAL_DE_RECADOS = 12;

export function lerEstado2(bruto: unknown): EstadoAndar2 {
  const o = (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>;
  const ordem = indices(o.ordem, 3);
  const valida = ordem.length === 3;
  const resolvido = valida && o.resolvido === true;
  const n = inteiro(o.desligados);
  return {
    ordem: valida ? ordem : [],
    desligados: resolvido ? 3 : valida ? Math.min(2, Math.max(0, n)) : 0,
    viuMonitor: o.viuMonitor === true,
    relogios: indices(o.relogios, 3),
    pistas: indices(o.pistas, 3),
    recados: indices(o.recados, TOTAL_DE_RECADOS),
    lembranca: o.lembranca === true,
    achouFundos: o.achouFundos === true,
    capturas: Math.max(0, inteiro(o.capturas)),
    olho: o.olho === true,
    entidadeAtiva: o.entidadeAtiva === true,
    resolvido,
  };
}

const ORDENS = [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] as const;

/** Sorteia a ordem. 1-2-3 fica de fora: seria o primeiro palpite de quem não leu o monitor. */
export const sortearOrdem = (rng: () => number): number[] => [...ORDENS[Math.floor(rng() * ORDENS.length)]!];

/** Hora em que cada relógio parou, na ordem certa de desligar. */
const HORAS = [[2, 10], [5, 40], [9, 25]] as const;
/** Hora do relógio ao lado do disjuntor `i`: o mais cedo é o primeiro a desligar. */
export const horaDoDisjuntor = (ordem: readonly number[], i: number): readonly [number, number] => HORAS[Math.max(0, ordem.indexOf(i))]!;
export const horaEscrita = ([h, m]: readonly [number, number]): string => `${h}h${String(m).padStart(2, '0')}`;
