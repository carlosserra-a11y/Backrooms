import { caixa, type Caixa } from '../../core/colisao';
import { dist, v } from '../../core/math';
import { criarJogador, mirarJogador, passoJogador, type Intencao, type Jogador } from '../../player/jogador';
import { TEXTOS } from '../../textos';
import type { Acao, Evento, FaseSim } from '../tipos';

/** Sala vazia 6 x 8, uma porta ao norte e um corredor atrás dela. */
const PAREDES: readonly Caixa[] = [
  caixa(-3.15, -4, -2.85, 4),
  caixa(2.85, -4, 3.15, 4),
  caixa(-3, 3.85, 3, 4.15),
  caixa(-3, -4.15, -0.6, -3.85),
  caixa(0.6, -4.15, 3, -3.85),
  caixa(-1.15, -16, -0.85, -4.15),
  caixa(0.85, -16, 1.15, -4.15),
  caixa(-1, -16.15, 1, -15.85),
];
const PORTA_FECHADA = caixa(-0.6, -4.12, 0.6, -3.88);

export class SalaZero implements FaseSim {
  jogador: Jogador = criarJogador(v(0, 2.5));
  readonly medo = 0;
  readonly porta = v(0, -4);
  readonly fimDoCorredor = v(0, -14);
  aberta = false;
  private saiu = false;

  caixas(): readonly Caixa[] {
    return this.aberta ? PAREDES : [...PAREDES, PORTA_FECHADA];
  }

  mirar(yaw: number, pitch: number): void {
    this.jogador = mirarJogador(this.jogador, yaw, pitch);
  }

  atualizar(dt: number, intencao: Intencao): Evento[] {
    this.jogador = passoJogador(this.jogador, intencao, dt, this.caixas());
    if (this.saiu || this.jogador.pos.z > -13) return [];
    this.saiu = true;
    return [{ tipo: 'entrarNoAndar' }];
  }

  acaoDisponivel(): Acao | null {
    if (this.aberta || dist(this.jogador.pos, this.porta) > 1.8) return null;
    return { id: 'porta', rotulo: TEXTOS.rotulos.porta };
  }

  interagir(): Evento[] {
    if (!this.acaoDisponivel()) return [];
    this.aberta = true;
    return [{ tipo: 'som', nome: 'porta', pos: this.porta }];
  }
}
