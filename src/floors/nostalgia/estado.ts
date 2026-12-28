import { distintos, lerComum, objetoDe, sortear, type EstadoComum } from '../comum/estado';

export const TOTAL_DE_OBJETOS = 4;
export const TOTAL_DE_ESCONDERIJOS = 8;

export interface EstadoAndar6 extends EstadoComum {
  /** Em que esconderijo está cada objeto. */
  onde: number[];
  /** Em que lugar da fotografia cada objeto aparece. */
  foto: number[];
  /** Quais objetos já voltaram para o lugar. */
  postos: boolean[];
  viuFoto: boolean;
}

export function lerEstado6(bruto: unknown, rng: () => number = () => 0): EstadoAndar6 {
  const o = objetoDe(bruto);
  const postos = Array.isArray(o.postos) ? o.postos : [];
  return {
    ...lerComum(o),
    onde: distintos(o.onde, TOTAL_DE_ESCONDERIJOS, TOTAL_DE_OBJETOS) ? [...o.onde] : sortear(rng, TOTAL_DE_ESCONDERIJOS, TOTAL_DE_OBJETOS),
    foto: distintos(o.foto, TOTAL_DE_OBJETOS, TOTAL_DE_OBJETOS) ? [...o.foto] : sortear(rng, TOTAL_DE_OBJETOS, TOTAL_DE_OBJETOS),
    postos: Array.from({ length: TOTAL_DE_OBJETOS }, (_, i) => postos[i] === true),
    viuFoto: o.viuFoto === true,
  };
}
