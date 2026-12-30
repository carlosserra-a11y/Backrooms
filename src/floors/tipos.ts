import type { Camera, Object3D } from 'three';
import type { Tema } from '../audio/musica';
import type { Caixa } from '../core/colisao';
import type { Vec2 } from '../core/math';
import type { Entidade } from '../entity/entidade';
import type { Intencao, Jogador } from '../player/jogador';
import type { Cena } from '../render/malhas';

export type NomeSom =
  | 'porta'
  | 'estrondo'
  | 'interruptor'
  | 'pegar'
  | 'telefone'
  | 'janela'
  | 'vitoria'
  | 'obturador' | 'batidas' | 'batidasLonge' | 'vulto' | 'rangido'
  | 'zumbido' | 'disjuntor' | 'erro' | 'apagao' | 'grito' | 'guincho'
  | 'borbulha' | 'urro' | 'mergulho' | 'dreno' | 'tobogan' | 'bolinhas' | 'mala'
  | 'balao' | 'risada' | 'estouro' | 'encher'
  | 'chamado' | 'lugar' | 'pernas' | 'olhar' | 'espelho' | 'clarao'
  | 'bocejo' | 'corda' | 'despertar' | 'agua';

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

/** Lugar de onde um vulto espia: atrás de um tronco/pilar ou por uma porta entreaberta. */
export type Esconderijo =
  | { tipo: 'quina'; pos: Vec2; raio: number }
  /** `fora`: direção (unitária) de dentro para fora; `indice`: qual porta abre. */
  | { tipo: 'porta'; pos: Vec2; fora: Vec2; indice: number };

/** Porta que um vulto está abrindo devagar (0 fechada, 1 aberta). Só visual. */
export interface Fresta {
  indice: number;
  abertura: number;
}

export interface FaseSim {
  jogador: Jogador;
  readonly medo: number;
  atualizar(dt: number, intencao: Intencao): Evento[];
  acaoDisponivel(): Acao | null;
  interagir(): Evento[];
  mirar(yaw: number, pitch: number): void;
  caixas(): readonly Caixa[];
  /** O que se transpõe com o pulo: janelas abertas, muretas e móveis baixos. A entidade tem de dar a volta. */
  readonly pulaveis?: readonly Caixa[];
  esconderijos?(): readonly Esconderijo[];
  fresta?: Fresta | null;
  /** Altura do chão num ponto, para andares que descem abaixo de zero. */
  chaoEm?(p: Vec2): number;
  /** De 0 a 1: as pálpebras de quem joga fecham por cima da tela. */
  readonly sono?: number;
  /** Com os pés na água: o passo chapinha. */
  readonly naAgua?: boolean;
  /** De onde a câmera vê e metade do campo de visão horizontal: para quem reage a ser olhado. */
  enxergarDe?(pos: Vec2, meio: number): void;
  /** Lugares onde cai água sem parar. */
  readonly cascatas?: readonly Vec2[];
}

/** O que fazer agora, sempre à vista. Cada linha pode apontar para um lugar. */
export interface Objetivo {
  titulo: string;
  linhas: readonly { texto: string; alvo?: Vec2 }[];
}

export interface FotoTirada {
  /** Frase mostrada quando a foto revela algo. */
  aviso: string | null;
}

/** O que o diário mostra, igual em todos os andares. */
export interface PaginaDoDiario {
  /** null = página ainda em branco. */
  pistas: readonly (string | null)[];
  achados: { titulo: string; frases: readonly string[]; vazio: string };
  /** Nome da Lembrança, se já foi achada. */
  lembranca: string | null;
}

/** Um andar de verdade: tem entidade, save, câmera e diário. O jogo só conhece isto. */
export interface AndarSim extends FaseSim {
  readonly id: string;
  readonly tema: Tema;
  /** O som que denuncia a entidade, de tempos em tempos. */
  readonly assinatura: { som: NomeSom; legenda: string; pausa: number };
  /** Gravável: em dupla, quem está mais perto do chefe manda nele. */
  entidade: Entidade;
  /** Segundos já jogados neste andar (dia.ts). O jogo conta; as regras só leem. */
  hora: number;
  /** A entidade está imóvel: a assinatura não toca. */
  readonly calada?: boolean;
  readonly temCamera: boolean;
  readonly resolvido: boolean;
  readonly lembranca: boolean;
  readonly olho: boolean;
  /** A câmera não pode subir acima do teto. */
  readonly tetoBaixo: boolean;
  /** Altura máxima da câmera num ponto, para andares com forro de alturas diferentes. */
  tetoEm?(p: Vec2): number;
  /** O jogador está num lugar sem luz nenhuma: a da câmera acende sozinha. */
  readonly noBreu?: boolean;
  objetivo?(): Objetivo;
  /** Na Sala dos Fundos: a entidade não entra. */
  readonly aSalvo: boolean;
  salvar(): unknown;
  destravar(): Evento[];
  /** Em dupla: soma o progresso que o parceiro mandou (vem da rede: cada andar valida). */
  juntar(remoto: unknown): void;
  /** Em dupla: o que vai e volta, como portas. Vale o mais novo, e não a soma. */
  vivo?(): unknown;
  porVivo?(remoto: unknown): void;
  /** Onde o parceiro está, e se ele vê a entidade agora. */
  parceiro?: { pos: Vec2; vendo: boolean } | null;
  /** A entidade está na tela deste jogador. */
  readonly vendo?: boolean;
  fotografar(): FotoTirada;
  diario(): PaginaDoDiario;
}

export const ehAndar = (sim: FaseSim): sim is AndarSim => 'salvar' in sim;

export interface CenaDeFase extends Cena {
  /** Mostra ou esconde o corpo do jogador. */
  terceira(ver: boolean): void;
  /** Dá a luz deste andar a um corpo que chegou depois, como o do parceiro. */
  iluminar?(grupo: Object3D): void;
  /** O bote da captura: o chefe encosta o rosto na câmera. `t` vai de 0 a 1. */
  bote?(camera: Camera, tempo: number, t: number, tremer: boolean): void;
}
