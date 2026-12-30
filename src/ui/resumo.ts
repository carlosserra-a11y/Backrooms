import type { Save } from '../core/save';
import { lerEstado2, TOTAL_DE_RECADOS } from '../floors/backroom/estado';
import { CASAS } from '../floors/dreamcore/casas';
import { lerEstado } from '../floors/dreamcore/estado';
import { lerEstado5, TOTAL_DE_BALOES } from '../floors/kidcore/estado';
import { lerEstado6, TOTAL_DE_OBJETOS } from '../floors/nostalgia/estado';
import { espelhosCertos, lerEstado7, TOTAL_DE_ESPELHOS } from '../floors/surreal/estado';
import { despertadoresCertos, lerEstado8, TOTAL_DE_DESPERTADORES } from '../floors/softdream/estado';
import { lerEstado4, TOTAL_DE_FOTOS } from '../floors/liminal/estado';
import { lerEstado3 } from '../floors/poolroom/estado';
import { andarPendente, andarPorId, numeroDoAndar } from '../floors/registro';

export interface Resumo {
  vazio: boolean;
  /** Tudo que existe já foi vencido: entrar de novo recomeça. */
  vencido?: boolean;
  /** Andar com partida no meio. */
  emAndamento?: string;
  titulo: string;
  detalhe: string;
  /** Andar para onde "Continuar" leva, para a foto do cartão. */
  andar?: string;
  /** Andares vencidos neste arquivo. */
  concluidos?: readonly string[];
  recordes?: Readonly<Record<string, number>>;
}

/** 7:05 */
export const relogio = (segundos: number): string => `${Math.floor(segundos / 60)}:${String(Math.floor(segundos % 60)).padStart(2, '0')}`;

export function tempoLegivel(segundos = 0): string {
  const minutos = Math.floor(segundos / 60);
  if (minutos < 60) return `${minutos} min`;
  return `${Math.floor(minutos / 60)} h ${String(minutos % 60).padStart(2, '0')} min`;
}

/** Um duplo clique (ou tecla presa) não vale como "sim, apague". */
export const confirmaApagar = (armadoEm: number, agora: number): boolean => agora - armadoEm > 600;

/** O que já foi feito em cada andar, em poucas palavras. */
const PROGRESSO: Record<string, (estado: unknown) => string> = {
  dreamcore(bruto) {
    const e = lerEstado(bruto);
    return `luzes ${e.luzes.filter(Boolean).length}/3 · desenhos ${e.desenhos.length}/${CASAS.length}`;
  },
  backroom(bruto) {
    const e = lerEstado2(bruto);
    return `disjuntores ${e.desligados}/3 · recados ${e.recados.length}/${TOTAL_DE_RECADOS}`;
  },
  poolroom(bruto) {
    const e = lerEstado3(bruto);
    return `drenos ${e.valvulas.length}/3 · pistas ${e.pistas.length}/3`;
  },
  liminal(bruto) {
    const e = lerEstado4(bruto);
    return `fotos ${e.lados.length}/${TOTAL_DE_FOTOS} · pistas ${e.pistas.length}/3`;
  },
  kidcore(bruto) {
    const e = lerEstado5(bruto);
    return `balões ${e.estourados}/${TOTAL_DE_BALOES} · pistas ${e.pistas.length}/3`;
  },
  nostalgia(bruto) {
    const e = lerEstado6(bruto);
    return `objetos ${e.postos.filter(Boolean).length}/${TOTAL_DE_OBJETOS} · pistas ${e.pistas.length}/3`;
  },
  softdream(bruto) {
    const e = lerEstado8(bruto);
    return `despertadores ${despertadoresCertos(e)}/${TOTAL_DE_DESPERTADORES} · pistas ${e.pistas.length}/3`;
  },
  surreal(bruto) {
    const e = lerEstado7(bruto);
    return `espelhos ${espelhosCertos(e)}/${TOTAL_DE_ESPELHOS} · pistas ${e.pistas.length}/3`;
  },
};

const tituloDe = (id: string): string => `Andar ${numeroDoAndar(id)} · ${andarPorId(id)!.nome}`;

/** O resumo com o que os cartões do menu precisam: foto, vencidos e recordes. */
export function resumoCompleto(save: Save): Resumo {
  const r = resumoDoArquivo(save);
  const andar = r.emAndamento ?? andarPendente(save.concluidos)?.id;
  return { ...r, ...(andar ? { andar } : {}), concluidos: save.concluidos, ...(save.recordes ? { recordes: save.recordes } : {}) };
}

export function resumoDoArquivo(save: Save): Resumo {
  const id = save.andar?.id;
  // hasOwn: um save estragado pode trazer um id como "constructor".
  if (id && andarPorId(id)?.disponivel && Object.hasOwn(PROGRESSO, id)) {
    return { vazio: false, emAndamento: id, titulo: tituloDe(id), detalhe: `${PROGRESSO[id]!(save.andar!.estado)} · ${tempoLegivel(save.tempo)}` };
  }
  if (!save.concluidos.length) return { vazio: true, titulo: 'Vazio', detalhe: 'Começar do zero' };
  const pendente = andarPendente(save.concluidos);
  if (pendente) return { vazio: false, titulo: tituloDe(pendente.id), detalhe: `na porta de entrada · ${tempoLegivel(save.tempo)}` };
  return { vazio: false, vencido: true, titulo: 'Todos os andares vencidos', detalhe: tempoLegivel(save.tempo) };
}
