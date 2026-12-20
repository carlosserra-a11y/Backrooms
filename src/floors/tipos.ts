import type { Caixa } from '../core/colisao';
import type { Vec2 } from '../core/math';
import type { Intencao, Jogador } from '../player/jogador';

export type NomeSom =
  | 'porta'
  | 'estrondo'
  | 'interruptor'
  | 'pegar'
  | 'telefone'
  | 'janela'
  | 'vitoria'
  | 'obturador' | 'batidas' | 'vulto';

/** O que a simulação conta para a interface, o áudio e o save. */
export type Evento =
  | { tipo: 'mensagem'; texto: string }
  | { tipo: 'legenda'; texto: string; pos?: Vec2 }
  | { tipo: 'som'; nome: NomeSom; pos?: Vec2 }
  | { tipo: 'pista'; indice: number }
  | { tipo: 'salvar' }
  | { tipo: 'entidadeSurgiu' }
  | { tipo: 'capturado' }
  | { tipo: 'resolvido' }
  | { tipo: 'andarConcluido' }
  | { tipo: 'entrarNoAndar' };

export interface Acao {
  id: string;
  rotulo: string;
}

export interface FaseSim {
  jogador: Jogador;
  readonly medo: number;
  atualizar(dt: number, intencao: Intencao): Evento[];
  acaoDisponivel(): Acao | null;
  interagir(): Evento[];
  mirar(yaw: number, pitch: number): void;
  caixas(): readonly Caixa[];
}
