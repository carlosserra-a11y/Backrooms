import { inteiro, lerComum, objetoDe, type EstadoComum } from '../comum/estado';
import { DESPERTADORES } from './layout';

export const TOTAL_DE_DESPERTADORES = DESPERTADORES.length;

export interface EstadoAndar8 extends EstadoComum {
  /** A hora em que o relógio grande parou, de 1 a 12. */
  hora: number;
  /** Já olhou o relógio grande? */
  viu: boolean;
  /** Em qual dos dois lugares cada despertador está. */
  lugares: number[];
  /** A hora que cada despertador marca. */
  marca: number[];
}
export const certo = (e: EstadoAndar8, i: number): boolean => e.marca[i] === e.hora;
export const despertadoresCertos = (e: EstadoAndar8): number => e.marca.filter((m) => m === e.hora).length;
export const lugarDe = (e: EstadoAndar8, i: number) => DESPERTADORES[i]!.lugares[e.lugares[i]!]!;
export const adiante = (hora: number, passos = 1): number => ((hora - 1 + passos) % 12) + 1;
export const porExtenso = (hora: number): string => (hora === 1 ? '1 hora' : `${hora} horas`);

const lista = (bruto: unknown, serve: (n: number) => boolean): bruto is number[] => Array.isArray(bruto) && bruto.length === TOTAL_DE_DESPERTADORES && bruto.every((n) => Number.isInteger(n) && serve(n));
export const ehHora = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 12;

export function lerEstado8(bruto: unknown, rng: () => number = () => 0): EstadoAndar8 {
  const o = objetoDe(bruto);
  const hora = ehHora(o.hora) ? o.hora : 1 + inteiro(rng() * 12, 11);
  return {
    ...lerComum(o),
    hora,
    viu: o.viu === true && ehHora(o.hora),
    lugares: lista(o.lugares, (n) => n === 0 || n === 1) ? [...o.lugares] : DESPERTADORES.map(() => (rng() < 0.5 ? 0 : 1)),
    // Faltam de três a seis horas para cada um: nenhum já vem certo.
    marca: ehHora(o.hora) && lista(o.marca, ehHora) ? [...o.marca] : DESPERTADORES.map(() => adiante(hora, 6 + inteiro(rng() * 4, 3))),
  };
}
