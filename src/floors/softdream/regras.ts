import { temLinhaDeVisao } from '../../core/colisao';
import { dist, limitar, yawPara, type Vec2 } from '../../core/math';
import { virarPara } from '../../entity/entidade';
import { AndarComum, item, mensagem, type Interativo } from '../comum/andar';
import { objetoDe } from '../comum/estado';
import type { Esconderijo, Evento, Objetivo, PaginaDoDiario } from '../tipos';
import { adiante, certo, despertadoresCertos, ehHora, lerEstado8, lugarDe, porExtenso, TOTAL_DE_DESPERTADORES, type EstadoAndar8 } from './estado';
import { AGUAS, DESPERTADORES, LENCOIS, MONTES, naCabana, PLANTA, PONTOS, RELOGIO } from './layout';
import { dicaDoTelefone8, FRASES_8, objetivo8, PISTAS_8, TEXTOS_8 } from './textos';

/** `colado` e `longe`: segundos até dormir junto dele e no limite do alcance. `passa`: segundos para o sono ir embora. */
export const SONO = { alcance: 7.5, colado: 3.2, longe: 10, passa: 7, avisa: 0.45, desperto: 7, pausaDaAgua: 16, encosta: 1.4, passada: 0.86 } as const;
const QUINAS: readonly Esconderijo[] = [...MONTES.map((m) => ({ tipo: 'quina' as const, pos: m.pos, raio: m.r })), ...LENCOIS.map((pos) => ({ tipo: 'quina' as const, pos, raio: 0.5 }))];

/** Andar 8: três despertadores, uma hora parada e uma nuvem que dá sono. */
export class Andar8 extends AndarComum<EstadoAndar8> {
  readonly id = 'softdream';
  readonly tema = 'softdream' as const;
  readonly assinatura = { som: 'bocejo', legenda: FRASES_8.legendaPasso, pausa: 5 } as const;
  /** De 0 (desperto) a 1 (dormiu: ele pegou você). */
  sono = 0;
  /** Segundos que a água fria ainda protege. */
  desperto = 0;
  private esperaDaAgua = 0;
  private avisado = false;

  constructor(rng: () => number, salvo?: unknown) {
    super(rng, lerEstado8(salvo, rng), PLANTA, FRASES_8, PISTAS_8);
  }

  protected jaResolvido(): boolean { return despertadoresCertos(this.estado) === TOTAL_DE_DESPERTADORES; }
  protected override get comecou(): boolean { return this.estado.viu || despertadoresCertos(this.estado) > 0; }
  protected override naToca(p: Vec2): boolean { return naCabana(p); }
  protected override quinas(): readonly Esconderijo[] { return QUINAS; }
  /** Com sono, o corpo pesa um pouco. */
  protected override get ritmo(): number { return 1 - 0.14 * limitar((this.sono - 0.5) * 2, 0, 1); }
  protected override get passada(): number { return SONO.passada; }
  /** Encostar não pega: quem pega é o sono. */
  protected override pegou(): boolean { return !this.aSalvo && this.sono >= 1; }
  /** Os quartos não têm teto. */
  tetoEm(): number { return 30; }
  objetivo(): Objetivo { return objetivo8(this.estado, this.zona, this.sono); }
  protected dicaDoTelefone(insistir: boolean): string { return dicaDoTelefone8(this.estado, insistir); }
  protected nomeDaLembranca(): string { return 'um dente de leite'; }

  vivo(): unknown { return this.estado.marca; }
  porVivo(remoto: unknown): void {
    if (!Array.isArray(remoto) || remoto.length !== TOTAL_DE_DESPERTADORES || !remoto.every(ehHora)) return;
    // O que já travou aqui não destrava por causa de um pacote atrasado.
    this.estado.marca = this.estado.marca.map((m, i) => (certo(this.estado, i) ? m : remoto[i]!));
    if (this.resolvido && this.entidade.modo !== 'vencida') this.acalmar();
  }
  protected juntarEnigma(bruto: unknown): void {
    const o = objetoDe(bruto);
    // Outra hora é outra partida: não mistura.
    if (o.hora !== this.estado.hora) return;
    this.estado.viu ||= o.viu === true;
    if (!Array.isArray(o.marca)) return;
    const { marca } = o;
    this.estado.marca = this.estado.marca.map((m, i) => (marca[i] === this.estado.hora ? this.estado.hora : m));
  }

  protected achados(): PaginaDoDiario['achados'] {
    const e = this.estado;
    return {
      titulo: 'Os despertadores',
      frases: [
        ...(e.viu ? [`O relógio do corredor parou às ${porExtenso(e.hora)}.`] : []),
        ...DESPERTADORES.flatMap((_, i) => (certo(e, i) ? [`Já acordou: o despertador ${lugarDe(e, i).perto}.`] : [])),
      ],
      vazio: 'Você ainda não sabe que horas são aqui.',
    };
  }

  protected override acalmar(): void {
    super.acalmar();
    this.sono = 0;
  }
  protected override aoCapturar(): void {
    this.sono = this.desperto = this.esperaDaAgua = 0;
    this.avisado = false;
  }

  /** Ele alcança você daqui? De perto, sem parede e sem lençol no meio. */
  get embala(): boolean {
    const { pos } = this.entidade;
    return this.ativa && !this.protegido && dist(pos, this.jogador.pos) < SONO.alcance && temLinhaDeVisao(pos, this.jogador.pos, this.planta.fixas);
  }

  protected override passoDoEnigma(dt: number, eventos: Evento[]): void {
    this.desperto = Math.max(0, this.desperto - dt);
    this.esperaDaAgua = Math.max(0, this.esperaDaAgua - dt);
    // Ele não dá bote: chega devagar e fica.
    if (this.ativa) this.entidade = { ...this.entidade, esperaInvestida: 9 };
    const d = dist(this.entidade.pos, this.jogador.pos);
    const sobe = this.embala && this.desperto === 0;
    const passo = sobe ? dt / (SONO.colado + (SONO.longe - SONO.colado) * (d / SONO.alcance)) : -dt / SONO.passa;
    this.sono = limitar(this.sono + passo, 0, 1);
    if (this.sono > SONO.avisa && sobe && !this.avisado) {
      this.avisado = true;
      eventos.push({ tipo: 'som', nome: 'bocejo', pos: this.entidade.pos }, { tipo: 'legenda', texto: 'você boceja sem querer' }, mensagem(TEXTOS_8.pesou));
    } else if (this.sono < 0.1) this.avisado = false;
  }

  /** Perto o bastante, ele para e fica olhando de olhos fechados. */
  protected override antesDeMover(dt: number): boolean {
    const { pos, yaw, modo } = this.entidade;
    if (modo !== 'perseguindo' || this.sono >= 1 || this.protegido || dist(pos, this.jogador.pos) > SONO.encosta) return false;
    this.entidade = { ...this.entidade, yaw: virarPara(yaw, yawPara(pos, this.jogador.pos), dt) };
    return true;
  }

  adiantar(i: number): Evento[] {
    const e = this.estado;
    if (certo(e, i)) return [];
    const { pos } = lugarDe(e, i);
    e.marca[i] = adiante(e.marca[i]!);
    if (!certo(e, i)) return [{ tipo: 'som', nome: 'corda', pos }, mensagem(TEXTOS_8.adiantou(e.marca[i]!))];
    const eventos: Evento[] = [{ tipo: 'som', nome: 'despertar', pos }, { tipo: 'legenda', texto: 'um despertador volta a bater', pos }];
    if (this.resolvido) return [...eventos, ...this.vencer()];
    if (this.entidade.modo === 'ausente') this.acordar(eventos);
    this.chamarPara(pos);
    eventos.push(mensagem(TEXTOS_8.acertou(TOTAL_DE_DESPERTADORES - despertadoresCertos(e))), { tipo: 'salvar' });
    return eventos;
  }

  lavarORosto(pos: Vec2): Evento[] {
    this.sono = 0;
    this.avisado = false;
    this.desperto = SONO.desperto;
    this.esperaDaAgua = SONO.pausaDaAgua;
    return [{ tipo: 'som', nome: 'agua', pos }, mensagem(TEXTOS_8.lavou)];
  }

  protected interativosDaqui(): Interativo[] {
    const e = this.estado;
    const itens = DESPERTADORES.flatMap((_, i) => (certo(e, i) ? [] : [item('despertador', `Adiantar o despertador (marca ${porExtenso(e.marca[i]!)})`, lugarDe(e, i).pos, 1.7, () => this.adiantar(i))]));
    itens.push(item('relogio', 'Ver a hora do relógio grande', RELOGIO.junto, 1.5, () => {
      e.viu = true;
      return [mensagem(TEXTOS_8.relogio(e.hora)), { tipo: 'salvar' }];
    }));
    if (this.esperaDaAgua === 0) itens.push(...AGUAS.map(({ pos }, i) => item('agua', 'Lavar o rosto com água fria', pos, i ? 1.5 : 2.4, () => this.lavarORosto(pos))));
    if (!this.lembranca) itens.push(item('lembranca', 'Pegar a caixinha', PONTOS.lembranca, 1.6, () => {
      e.lembranca = true;
      return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_8.lembranca), { tipo: 'salvar' }];
    }));
    return itens;
  }
}
