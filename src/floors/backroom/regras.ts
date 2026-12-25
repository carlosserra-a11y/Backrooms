import type { Caixa } from '../../core/colisao';
import { dist } from '../../core/math';
import { criarEntidade, type Entidade } from '../../entity/entidade';
import { criarJogador, mirarJogador, passoJogador, type Intencao, type Jogador } from '../../player/jogador';
import type { Acao, AndarSim, Esconderijo, Evento, FotoTirada, PaginaDoDiario } from '../tipos';
import { lerEstado2, type EstadoAndar2 } from './estado';
import { CAIXAS_FIXAS, PONTOS, quadrados } from './layout';
import { PISTAS_2 } from './textos';

const PILARES: readonly Esconderijo[] = quadrados('P').map(({ centro }) => ({ tipo: 'quina', pos: centro, raio: 0.4 }));

/** Toda a simulação do andar 2, sem nada de tela: testável e determinística. */
export class Andar2 implements AndarSim {
  readonly id = 'backroom';
  readonly tema = 'backroom';
  readonly assinatura = { som: 'zumbido', legenda: 'zumbido elétrico', pausa: 4.5 } as const;
  readonly temCamera = true;
  jogador: Jogador;
  entidade: Entidade = criarEntidade(PONTOS.surgimentos[0]);
  medo = 0;
  /** Segundos de andar: a mesma conta para a luz da cena e das regras. */
  relogio = 0;
  /** 0 a 1: o quanto O Zumbido existe agora (só onde a luz falha). */
  presenca = 0;
  estado: EstadoAndar2;
  zona: 'fora' | 'fundos' = 'fora';

  constructor(
    protected readonly rng: () => number,
    salvo?: unknown,
  ) {
    this.estado = lerEstado2(salvo);
    if (!this.estado.ordem.length) this.estado.ordem = [1, 0, 2];
    this.jogador = criarJogador(PONTOS.nascimento);
  }

  get resolvido(): boolean { return this.estado.resolvido; }
  get lembranca(): boolean { return this.estado.lembranca; }
  get olho(): boolean { return this.estado.olho; }
  get tetoBaixo(): boolean { return true; }
  get aSalvo(): boolean { return this.zona === 'fundos'; }
  /** Setores já sem luz: a cena e a lanterna leem daqui. */
  get apagados(): readonly boolean[] {
    return [0, 1, 2].map((s) => this.estado.ordem.slice(0, this.estado.desligados).includes(s));
  }

  caixas(): readonly Caixa[] { return CAIXAS_FIXAS; }
  mirar(yaw: number, pitch: number): void { this.jogador = mirarJogador(this.jogador, yaw, pitch); }
  atualizar(dt: number, intencao: Intencao): Evento[] {
    this.relogio += dt;
    this.jogador = passoJogador(this.jogador, intencao, dt, this.caixas(), this.medo);
    return [];
  }
  acaoDisponivel(): Acao | null {
    return dist(this.jogador.pos, PONTOS.saida) < 1.8 ? { id: 'saida', rotulo: 'Ir para o próximo andar' } : null;
  }
  esconderijos(): readonly Esconderijo[] { return this.aSalvo ? [] : PILARES; }
  interagir(): Evento[] { return this.acaoDisponivel() ? [{ tipo: 'andarConcluido' }] : []; }
  salvar(): EstadoAndar2 { return structuredClone(this.estado); }
  destravar(): Evento[] { this.jogador = criarJogador(PONTOS.nascimento); return []; }
  fotografar(): FotoTirada { return { aviso: null }; }
  diario(): PaginaDoDiario {
    return {
      pistas: PISTAS_2.map((texto, i) => (this.estado.pistas.includes(i) ? texto : null)),
      achados: { titulo: 'Recados encontrados', frases: [], vazio: 'Nenhum ainda. Olhe as paredes.' },
      lembranca: this.lembranca ? 'a etiqueta de preço' : null,
    };
  }
}
