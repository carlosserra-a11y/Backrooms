import { inteiro, lerComum, objetoDe, type EstadoComum } from '../comum/estado';
import { ESPELHOS } from './layout';

export const TOTAL_DE_ESPELHOS = 3;
/** Passos numa volta inteira: 45 graus cada. */
export const PASSOS = 8;

export interface EstadoAndar7 extends EstadoComum {
  /** Para onde cada espelho manda a luz, em oitavos de volta. */
  giros: number[];
}
export const certo = (e: EstadoAndar7, i: number): boolean => e.giros[i] === ESPELHOS[i]!.certo;
export const espelhosCertos = (e: EstadoAndar7): number => ESPELHOS.filter((_, i) => certo(e, i)).length;

export function lerEstado7(bruto: unknown, rng: () => number = () => 0): EstadoAndar7 {
  const o = objetoDe(bruto);
  const giros = Array.isArray(o.giros) && o.giros.length === TOTAL_DE_ESPELHOS && o.giros.every((n) => Number.isInteger(n) && n >= 0 && n < PASSOS) ? (o.giros as number[]) : null;
  return {
    ...lerComum(o),
    // Começam de dois a seis passos longe do certo: nenhum já vem resolvido.
    giros: giros ? [...giros] : ESPELHOS.map((e) => (e.certo + 2 + inteiro(rng() * 5, 4)) % PASSOS),
  };
}
