import { temLinhaDeVisao } from '../../core/colisao';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../../core/math';
import { AndarComum, item, mensagem, type Interativo } from '../comum/andar';
import { objetoDe } from '../comum/estado';
import type { Esconderijo, Evento, Objetivo, PaginaDoDiario } from '../tipos';
import { certo, espelhosCertos, lerEstado7, PASSOS, TOTAL_DE_ESPELHOS, type EstadoAndar7 } from './estado';
import { ARVORES, CIRCULO, comodoDe, ESPELHOS, naSombra, PLANTA, PONTOS, tetoEm } from './layout';
import { dicaDoTelefone7, FRASES_7, objetivo7, PISTAS_7, TEXTOS_7 } from './textos';

/** O cone do olhar, desenhado no chão. `demora`: quanto se pode ficar nele sem ser visto. */
export const OLHAR = { alcance: 11, meioAngulo: 0.34, demora: 0.4, prende: 1.5, encara: 1, descanso: 6 } as const;
const QUINAS: readonly Esconderijo[] = ARVORES.map((a) => ({ tipo: 'quina' as const, pos: v(a.x, a.z), raio: 0.24 * a.tamanho }));

/** Andar 7: três espelhos, uma luz e um olho que nunca se viu. */
export class Andar7 extends AndarComum<EstadoAndar7> {
  readonly id = 'surreal';
  readonly tema = 'surreal' as const;
  readonly assinatura = { som: 'pernas', legenda: FRASES_7.legendaPasso, pausa: 4 } as const;
  /** Segundos que faltam para o corpo voltar a obedecer. */
  parado = 0;
  /** Há quanto tempo você está no olhar dele, de 0 a 1. */
  exposto = 0;
  private descanso = 0;

  constructor(rng: () => number, salvo?: unknown) {
    super(rng, lerEstado7(salvo, rng), PLANTA, FRASES_7, PISTAS_7);
  }

  protected jaResolvido(): boolean { return espelhosCertos(this.estado) === TOTAL_DE_ESPELHOS; }
  protected override get comecou(): boolean { return espelhosCertos(this.estado) > 0; }
  protected override naToca(p: Vec2): boolean { return naSombra(p); }
  protected override quinas(): readonly Esconderijo[] { return QUINAS; }
  protected override get preso(): boolean { return this.parado > 0; }
  /** Dentro da casa ele não cabe, e desiste de procurar. */
  protected override get protegido(): boolean { return super.protegido || this.dentroDeCasa; }
  tetoEm(p: Vec2): number { return tetoEm(p); }
  get dentroDeCasa(): boolean { return comodoDe(this.jogador.pos) !== null; }
  objetivo(): Objetivo { return objetivo7(this.estado, this.zona); }
  protected dicaDoTelefone(insistir: boolean): string { return dicaDoTelefone7(this.estado, insistir); }
  protected nomeDaLembranca(): string { return 'a chave que não abre nada'; }

  vivo(): unknown { return this.estado.giros; }
  porVivo(remoto: unknown): void {
    const { giros } = lerEstado7({ giros: remoto });
    if (!Array.isArray(remoto) || giros.some((n, i) => n !== remoto[i])) return;
    // O que já travou aqui não destrava por causa de um pacote atrasado.
    this.estado.giros = this.estado.giros.map((n, i) => (certo(this.estado, i) ? n : giros[i]!));
    if (this.resolvido && this.entidade.modo !== 'vencida') this.acalmar();
  }
  protected juntarEnigma(bruto: unknown): void {
    if (Array.isArray(objetoDe(bruto).giros)) this.porVivo(objetoDe(bruto).giros);
  }

  protected achados(): PaginaDoDiario['achados'] {
    return {
      titulo: 'Os espelhos',
      frases: ESPELHOS.flatMap(({ nome, perto }, i) => (certo(this.estado, i) ? [`O ${nome} espelho, ${perto}, já manda a luz para o lugar certo.`] : [])),
      vazio: 'A luz ainda se perde no primeiro espelho.',
    };
  }

  protected override acalmar(): void {
    super.acalmar();
    // Ele vem até o círculo, de frente para o próprio olhar.
    this.entidade = { ...this.entidade, pos: v(CIRCULO.x, CIRCULO.z), yaw: yawPara(CIRCULO, ESPELHOS[2]!.pos) };
    this.parado = 0;
    this.exposto = 0;
  }
  protected override aoCapturar(): void {
    this.parado = 0;
    this.exposto = 0;
    this.descanso = 0;
  }

  /** O ponto está no desenho do olhar, sem nada na frente? */
  noOlhar(p: Vec2): boolean {
    const { pos, yaw } = this.entidade;
    const d = dist(pos, p);
    return d < OLHAR.alcance && d > 0.01 && Math.abs(diferencaAngular(yawPara(pos, p), yaw)) < OLHAR.meioAngulo && temLinhaDeVisao(pos, p, this.planta.fixas);
  }

  protected override passoDoEnigma(dt: number, eventos: Evento[]): void {
    this.parado = Math.max(0, this.parado - dt);
    this.descanso = Math.max(0, this.descanso - dt);
    const visto = this.ativa && this.descanso === 0 && this.imovel === 0 && !this.aSalvo && this.graca === 0 && !this.escondido && this.noOlhar(this.jogador.pos);
    this.exposto = Math.min(1, Math.max(0, this.exposto + (visto ? dt / OLHAR.demora : -dt * 2)));
    if (this.exposto < 1) return;
    this.exposto = 0;
    this.parado = OLHAR.prende;
    this.descanso = OLHAR.prende + OLHAR.descanso;
    eventos.push({ tipo: 'som', nome: 'olhar', pos: this.entidade.pos }, { tipo: 'legenda', texto: 'o olhar dele prende você' }, mensagem(TEXTOS_7.parou));
  }
  /** Para olhar fixo ele também para: é a sua chance quando estiver longe. */
  protected override antesDeMover(): boolean { return this.parado > OLHAR.prende - OLHAR.encara; }

  girar(i: number): Evento[] {
    const { pos } = ESPELHOS[i]!;
    if (certo(this.estado, i)) return [];
    this.estado.giros[i] = (this.estado.giros[i]! + 1) % PASSOS;
    const eventos: Evento[] = [{ tipo: 'som', nome: 'espelho', pos }];
    if (!certo(this.estado, i)) {
      if (this.entidade.modo === 'ausente') eventos.push(mensagem(TEXTOS_7.girou));
      return eventos;
    }
    eventos.push({ tipo: 'som', nome: 'clarao', pos });
    if (this.resolvido) return [...eventos, ...this.vencer()];
    if (this.entidade.modo === 'ausente') this.acordar(eventos);
    this.chamarPara(v(pos.x, pos.z + 1.2));
    eventos.push(mensagem(TEXTOS_7.acertou(TOTAL_DE_ESPELHOS - espelhosCertos(this.estado))), { tipo: 'salvar' });
    return eventos;
  }

  protected interativosDaqui(): Interativo[] {
    const itens = ESPELHOS.flatMap(({ pos, nome }, i) => (certo(this.estado, i) ? [] : [item('espelho', `Girar o ${nome} espelho`, pos, 2, () => this.girar(i))]));
    if (!this.lembranca) itens.push(item('lembranca', 'Pegar a chave', PONTOS.lembranca, 1.6, () => {
      this.estado.lembranca = true;
      return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_7.lembranca), { tipo: 'salvar' }];
    }));
    return itens;
  }
}
