import { CASAS } from './casas';
import { RECADOS, type IdDeRecado } from './recados';

/** Parte salva do andar 1. Tudo que vem do armazenamento é validado aqui. */
export type Zona = 'fora' | 'fundos';

export interface EstadoAndar1 {
  temCamera: boolean;
  luzes: boolean[];
  pistas: number[];
  lembranca: boolean;
  achouFundos: boolean;
  capturas: number;
  olho: boolean;
  entidadeAtiva: boolean;
  resolvido: boolean;
  desenhos: number[];
  /** Falta nos saves antigos: volta como lista vazia. */
  recados: IdDeRecado[];
}

export function lerEstado(bruto: unknown): EstadoAndar1 {
  const o = (bruto && typeof bruto === 'object' ? bruto : {}) as Record<string, unknown>;
  const luzes = Array.isArray(o.luzes) ? o.luzes : [];
  const pistas = Array.isArray(o.pistas) ? o.pistas : [];
  const temCamera = o.temCamera === true;
  const desenhos = Array.isArray(o.desenhos) ? o.desenhos : [];
  const recados: unknown[] = Array.isArray(o.recados) ? o.recados : [];
  return {
    temCamera,
    luzes: [0, 1, 2].map((i) => luzes[i] === true),
    pistas: pistas.filter((p): p is number => p === 0 || p === 1 || p === 2),
    lembranca: o.lembranca === true,
    achouFundos: o.achouFundos === true,
    capturas: typeof o.capturas === 'number' && o.capturas > 0 ? Math.floor(o.capturas) : 0,
    olho: o.olho === true,
    entidadeAtiva: temCamera && o.entidadeAtiva === true,
    resolvido: temCamera && o.resolvido === true,
    desenhos: CASAS.map((_, i) => i).filter((i) => desenhos.includes(i)),
    recados: RECADOS.map((r) => r.id).filter((id) => recados.includes(id)),
  };
}
