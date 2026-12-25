import type { Lampada } from './layout';

/** Lâmpada ruim: apagões lentos (sempre bem abaixo de 3 piscadas por segundo). 0 a 1. */
export function brilhoDaLampada(l: Lampada, indice: number, tempo: number, apagados: readonly boolean[]): number {
  if (apagados[l.setor]) return 0;
  if (!l.ruim) return 1;
  const onda = Math.sin(tempo * 1.1 + indice * 2.3) + 0.5 * Math.sin(tempo * 2.7 + indice);
  return onda > 0.9 ? 0.12 : onda > 0.6 ? 0.55 : 1;
}
