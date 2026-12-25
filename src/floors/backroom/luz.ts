import { dist, type Vec2 } from '../../core/math';
import { LAMPADAS, type Lampada } from './layout';

/** Lâmpada ruim: apagões lentos (sempre bem abaixo de 3 piscadas por segundo). 0 a 1. */
export function brilhoDaLampada(l: Lampada, indice: number, tempo: number, apagados: readonly boolean[]): number {
  if (apagados[l.setor]) return 0;
  if (!l.ruim) return 1;
  const onda = Math.sin(tempo * 1.1 + indice * 2.3) + 0.5 * Math.sin(tempo * 2.7 + indice);
  return onda > 0.9 ? 0.12 : onda > 0.6 ? 0.55 : 1;
}

const ALCANCE_DA_FALHA = 5;
const ALCANCE_FIRME = 3;

/** Segundos até sumir ou aparecer por completo são o inverso destes valores. */
const SOBE = 1.2;
const CAI = 0.25;
const CAI_NA_LUZ_FIRME = 0.6;

/** Quanto a presença d'O Zumbido muda por segundo neste ponto: positivo só junto de lâmpada em queda. */
export function ritmoDaPresenca(p: Vec2, tempo: number, apagados: readonly boolean[]): number {
  let firme = false;
  for (let i = 0; i < LAMPADAS.length; i++) {
    const l = LAMPADAS[i]!;
    if (apagados[l.setor]) continue;
    const d = dist(p, l);
    if (l.ruim && d < ALCANCE_DA_FALHA && brilhoDaLampada(l, i, tempo, apagados) < 1) return SOBE;
    if (!l.ruim && d < ALCANCE_FIRME) firme = true;
  }
  return firme ? -CAI_NA_LUZ_FIRME : -CAI;
}
