import type { Save } from '../core/save';
import { CASAS } from '../floors/dreamcore/casas';
import { lerEstado } from '../floors/dreamcore/estado';

export interface Resumo {
  vazio: boolean;
  /** Andar já vencido: entrar de novo recomeça. */
  vencido?: boolean;
  titulo: string;
  detalhe: string;
}

export function tempoLegivel(segundos = 0): string {
  const minutos = Math.floor(segundos / 60);
  if (minutos < 60) return `${minutos} min`;
  return `${Math.floor(minutos / 60)} h ${String(minutos % 60).padStart(2, '0')} min`;
}

/** Um duplo clique (ou tecla presa) não vale como "sim, apague". */
export const confirmaApagar = (armadoEm: number, agora: number): boolean => agora - armadoEm > 600;

export function resumoDoArquivo(save: Save): Resumo {
  if (save.andar?.id === 'dreamcore') {
    const estado = lerEstado(save.andar.estado);
    const luzes = estado.luzes.filter(Boolean).length;
    const detalhe = `luzes ${luzes}/3 · desenhos ${estado.desenhos.length}/${CASAS.length} · ${tempoLegivel(save.tempo)}`;
    return { vazio: false, titulo: 'Andar 1 · Dream Core', detalhe };
  }
  if (save.concluidos.includes('dreamcore')) {
    return { vazio: false, vencido: true, titulo: 'Andar 1 vencido', detalhe: tempoLegivel(save.tempo) };
  }
  return { vazio: true, titulo: 'Vazio', detalhe: 'Começar do zero' };
}
