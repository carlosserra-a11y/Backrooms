import { temLinhaDeVisao } from '../../core/colisao';
import { dist, yawPara, type Vec2 } from '../../core/math';
import { PONTOS } from './layout';
import type { Andar1 } from './regras';

export interface Foto {
  olho: boolean;
  /** A escrita que só aparece em fotografia. */
  escrita: boolean;
  entidade: boolean;
}

/** Ângulo entre para onde a câmera olha e a direção do alvo. */
function desvio(a: Andar1, alvo: Vec2, elevacao: number): number {
  const { pos, yaw, pitch } = a.jogador;
  const yawAlvo = yawPara(pos, alvo);
  const cosseno =
    Math.cos(pitch) * Math.cos(elevacao) * Math.cos(yaw - yawAlvo) + Math.sin(pitch) * Math.sin(elevacao);
  return Math.acos(Math.min(1, Math.max(-1, cosseno)));
}

export function fotografar(a: Andar1): Foto {
  if (!a.temCamera || a.zona !== 'fora') return { olho: false, escrita: false, entidade: false };
  const { pos } = a.jogador;
  const olho = desvio(a, PONTOS.olho, PONTOS.olhoElevacao) < 0.35;
  const escrita = pos.x > PONTOS.escrita.x && dist(pos, PONTOS.escrita) < 9 && desvio(a, PONTOS.escrita, 0) < 0.6;
  const e = a.entidade;
  const entidade =
    e.modo !== 'ausente' &&
    e.modo !== 'vencida' &&
    dist(pos, e.pos) < 25 &&
    desvio(a, e.pos, 0) < 0.5 &&
    temLinhaDeVisao(pos, e.pos, a.caixas());
  return { olho, escrita, entidade };
}
