import { temLinhaDeVisao, type Caixa } from '../../core/colisao';
import { ENTIDADE, PARTIDA } from '../../core/config';
import { faro, pressa } from '../../core/dia';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../../core/math';
import { acharCaminho, comprimentoCaminho, criarGrade, pontoLivreAleatorio, type Grade, type Limites } from '../../core/nav';
import { unir } from '../../core/uniao';
import { capturou, criarEntidade, passoEntidade, type Entidade } from '../../entity/entidade';
import { medoAlvo, suavizarMedo } from '../../fear/medo';
import { criarJogador, mirarJogador, passoJogador, type Intencao, type Jogador } from '../../player/jogador';
import type { Acao, AndarSim, Esconderijo, Evento, FotoTirada, NomeSom, Objetivo, PaginaDoDiario } from '../tipos';
import { lerComum, objetoDe, type EstadoComum } from './estado';

export interface Interativo {
  id: string;
  rotulo: string;
  ponto: Vec2;
  raio: number;
  usar: () => Evento[];
}
export const item = (id: string, rotulo: string, ponto: Vec2, raio: number, usar: () => Evento[]): Interativo => ({ id, rotulo, ponto, raio, usar });
export const mensagem = (texto: string): Evento => ({ tipo: 'mensagem', texto });

/** Sala dos Fundos: a mesma em todos os andares, longe do mapa. */
export const FUNDOS = {
  chegada: v(200, 2.5),
  porta: v(200, 4),
  tv: v(204, -2.6),
  pistas: [v(198, -3.2), v(200, -3.2), v(202, -3.2)],
} as const;
export const PAREDES_DOS_FUNDOS: readonly Caixa[] = [
  { minX: 194.7, maxX: 205.3, minZ: -4.3, maxZ: -4, altura: 3 },
  { minX: 194.7, maxX: 205.3, minZ: 4, maxZ: 4.3, altura: 3 },
  { minX: 194.7, maxX: 195, minZ: -4, maxZ: 4, altura: 3 },
  { minX: 205, maxX: 205.3, minZ: -4, maxZ: 4, altura: 3 },
];

export interface Planta {
  limites: Limites;
  /** O que barra o jogador e a visão. */
  fixas: readonly Caixa[];
  /** Janelas abertas e móveis baixos que se transpõem com o pulo. */
  pulaveis: readonly Caixa[];
  /** O que barra a entidade. */
  dela: readonly Caixa[];
  nascimento: Vec2;
  saida: Vec2;
  telefone: Vec2;
  /** De onde se alcança o telefone. */
  juntoDoTelefone: Vec2;
  portaAmarela: Vec2;
  /** Onde se pisa ao voltar da Sala dos Fundos, e para onde se olha. */
  volta: Vec2;
  voltaYaw: number;
  /** Onde ela espera, antes de acordar. */
  espera: Vec2;
  olho: Vec2;
  /** Para onde ela vai se nada der certo no sorteio. */
  reserva: Vec2;
}

export interface FrasesComuns {
  chegada: string;
  volta: string;
  venceu: string;
  fundos: string;
  salvo: string;
  dicaDisponivel: string;
  fotoDoOlho: string;
  acordou: string;
  escondido: string;
  legendaPasso: string;
  legendaSurge: string;
  legendaTelefone: string;
  portaFechada: string;
  rotulos: { telefone: string; portaAmarela: string; sairFundos: string; porta: string; saida: string };
}

/** Escondido, só de muito perto ela acha. */
const TOCA = 2;
/** Vai ver um barulho por este tempo. */
const PROCURA = 4;
/** Onde ela reaparece: nem em cima de você, nem do outro lado do mapa. */
const VOLTA = { perto: 14, longe: 40, tentativas: 90 } as const;

/**
 * O que os andares têm igual: uma entidade que ronda, ouve, persegue e pega; a Sala dos Fundos, o
 * telefone, o save e o diário. Cada andar acrescenta o enigma e o que a entidade tem de só dela.
 */
export abstract class AndarComum<E extends EstadoComum> implements AndarSim {
  abstract readonly id: string;
  abstract readonly tema: AndarSim['tema'];
  abstract readonly assinatura: { som: NomeSom; legenda: string; pausa: number };
  readonly temCamera = true;
  readonly tetoBaixo: boolean = false;
  readonly grade: Grade;
  readonly gradeDela: Grade;
  jogador: Jogador;
  entidade: Entidade;
  medo = 0;
  hora = 0;
  parceiro: { pos: Vec2; vendo: boolean } | null = null;
  zona: 'fora' | 'fundos' = 'fora';
  /** Segundos que ela ainda passa imóvel, atordoada pelo que você fez. */
  imovel = 0;
  protected graca = 0;
  /** Onde algo fez barulho: ela larga tudo e vai ver. */
  protected barulho: Vec2 | null = null;
  private avisou = false;
  private avisouToca = false;
  private surgeEm: number = PARTIDA.surgeAposSegundos;
  private proximaFala = 0;

  protected constructor(
    protected readonly rng: () => number,
    public estado: E,
    readonly planta: Planta,
    protected readonly frases: FrasesComuns,
    private readonly pistas: readonly string[],
  ) {
    this.grade = criarGrade(planta.limites, planta.fixas);
    this.gradeDela = criarGrade(planta.limites, planta.dela);
    this.entidade = criarEntidade(planta.espera);
    // Quem herda decide o que é resolver; aqui só se pergunta.
    const pronto = this.jaResolvido();
    this.zona = estado.achouFundos && !pronto ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    if (pronto) this.acalmar();
    else if (estado.entidadeAtiva) this.surgir([], this.lugarParaSurgir());
  }

  // ---------- O que cada andar define ----------
  protected abstract jaResolvido(): boolean;
  protected abstract interativosDaqui(): Interativo[];
  protected abstract dicaDoTelefone(insistir: boolean): string;
  abstract objetivo(): Objetivo;
  protected abstract achados(): PaginaDoDiario['achados'];
  protected abstract nomeDaLembranca(): string;
  protected abstract juntarEnigma(bruto: unknown): void;
  /** Lugares onde se agachar faz sumir da vista dela. */
  protected naToca(_p: Vec2): boolean { return false; }
  /** O que só esta entidade faz. `true`: hoje ela não dá um passo. */
  protected antesDeMover(_dt: number, _eventos: Evento[]): boolean { return false; }
  protected passoDoEnigma(_dt: number, _eventos: Evento[]): void {}
  protected aoCapturar(_eventos: Evento[]): void {}
  protected get ritmo(): number { return 1; }
  /** Quanto ela anda em relação às outras. */
  protected get passada(): number { return 1; }
  /** Pegou você agora? O comum é encostar; pular por cima dela escapa. */
  protected pegou(): boolean {
    return !this.protegido && this.jogador.altura < 0.9 && capturou(this.entidade, this.jogador.pos, this.planta.fixas);
  }
  /** Quem está parado por ordem dela não anda. */
  protected get preso(): boolean { return false; }

  // ---------- Leituras ----------
  get resolvido(): boolean { return this.jaResolvido(); }
  get lembranca(): boolean { return this.estado.lembranca; }
  get olho(): boolean { return this.estado.olho; }
  get aSalvo(): boolean { return this.zona === 'fundos'; }
  get calada(): boolean { return this.imovel > 0; }
  get ativa(): boolean { return this.entidade.modo !== 'ausente' && this.entidade.modo !== 'vencida'; }
  protected get protegido(): boolean { return this.aSalvo || this.graca > 0 || this.escondido; }
  private get acordarEm(): Vec2 { return this.zona === 'fundos' ? FUNDOS.chegada : this.planta.nascimento; }
  get escondido(): boolean {
    const j = this.jogador;
    return !this.aSalvo && j.agachado && this.naToca(j.pos) && dist(j.pos, this.entidade.pos) > TOCA;
  }

  caixas(): readonly Caixa[] { return this.planta.fixas; }
  get pulaveis(): readonly Caixa[] { return this.planta.pulaveis; }
  mirar(yaw: number, pitch: number): void { this.jogador = mirarJogador(this.jogador, yaw, pitch); }

  juntar(remoto: unknown): void {
    const [e, r] = [this.estado, lerComum(objetoDe(remoto))];
    const venceu = this.resolvido;
    e.pistas = unir(e.pistas, r.pistas);
    e.lembranca ||= r.lembranca;
    e.olho ||= r.olho;
    this.juntarEnigma(remoto);
    if (this.resolvido && !venceu) this.acalmar();
  }
  protected acalmar(): void {
    this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [] };
    this.imovel = 0;
    this.barulho = null;
  }

  // ---------- Passo ----------
  atualizar(dt: number, intencao: Intencao): Evento[] {
    const eventos: Evento[] = [];
    if (!this.avisou) eventos.push(mensagem(this.resolvido ? this.frases.venceu : this.comecou ? this.frases.volta : this.frases.chegada));
    this.avisou = true;
    const quer = this.preso ? { ...intencao, frente: 0, lado: 0, correr: false, pular: false } : intencao;
    this.jogador = passoJogador(this.jogador, quer, dt, this.planta.fixas, this.medo, { ritmo: this.ritmo, pulaveis: this.pulaveis });
    if (this.escondido && !this.avisouToca) {
      this.avisouToca = true;
      eventos.push(mensagem(this.frases.escondido));
    }
    this.graca = Math.max(0, this.graca - dt);
    this.passoDoEnigma(dt, eventos);
    if (!this.resolvido && this.entidade.modo === 'ausente' && (this.surgeEm -= dt) <= 0) this.acordar(eventos);
    this.moverEntidade(dt, eventos);
    this.medo = suavizarMedo(this.medo, medoAlvo(this.ativa && !this.aSalvo ? dist(this.entidade.pos, this.jogador.pos) * 1.2 : Infinity), dt);
    return eventos;
  }
  /** Já fez alguma coisa neste andar? */
  protected get comecou(): boolean { return this.estado.entidadeAtiva; }

  protected acordar(eventos: Evento[]): void {
    const longe = dist(this.planta.espera, this.jogador.pos) > 6 || this.aSalvo;
    this.surgir(eventos, longe ? this.planta.espera : this.lugarParaSurgir());
    eventos.push(mensagem(this.frases.acordou));
  }

  /** Longe, fora da sua vista e com caminho até você. */
  protected lugarParaSurgir(): Vec2 {
    const { planta } = this;
    const pos = this.aSalvo ? planta.nascimento : this.jogador.pos;
    let reserva = planta.reserva;
    let maior = dist(reserva, pos) > VOLTA.perto ? dist(reserva, pos) : 0;
    for (let i = 0; i < VOLTA.tentativas; i++) {
      const p = pontoLivreAleatorio(this.gradeDela, this.rng);
      const reta = dist(p, pos);
      if (reta < VOLTA.perto || temLinhaDeVisao(pos, p, planta.fixas)) continue;
      const caminho = acharCaminho(this.gradeDela, p, planta.nascimento) && acharCaminho(this.gradeDela, p, pos);
      if (!caminho) continue;
      if (comprimentoCaminho(p, caminho) <= VOLTA.longe) return p;
      if (reta > maior) [reserva, maior] = [p, reta];
    }
    return reserva;
  }

  protected surgir(eventos: Evento[], pos: Vec2): void {
    this.entidade = { ...criarEntidade(pos), modo: 'rondando', yaw: yawPara(pos, this.jogador.pos) };
    this.graca = PARTIDA.graca;
    this.imovel = 0;
    this.barulho = null;
    this.estado.entidadeAtiva = true;
    eventos.push({ tipo: 'entidadeSurgiu' }, { tipo: 'legenda', texto: this.frases.legendaSurge, pos });
  }

  /** Um barulho: se ela não estiver em cima de você, vai ver o que foi. */
  protected chamarPara(pos: Vec2): void {
    if (!this.ativa || this.entidade.modo === 'perseguindo') return;
    this.barulho = pos;
    this.entidade = { ...this.entidade, modo: 'indo_casa', alvo: pos, caminho: [], recalcularEm: 0, esperaIsca: 0 };
  }

  private moverEntidade(dt: number, eventos: Evento[]): void {
    if (!this.ativa) return;
    this.proximaFala -= dt;
    if (this.imovel > 0) {
      this.imovel = Math.max(0, this.imovel - dt);
      return;
    }
    if (this.antesDeMover(dt, eventos)) return;
    const antes = this.entidade.modo;
    const cansada = this.estado.capturas >= PARTIDA.capturasParaDica ? PARTIDA.fatorAposDica : 1;
    this.entidade = passoEntidade(
      this.entidade,
      {
        jogador: this.jogador,
        caixas: this.planta.dela,
        grade: this.gradeDela,
        rng: this.rng,
        protegido: this.protegido,
        isca: this.barulho && { ponto: this.barulho, area: { minX: this.barulho.x - 1, maxX: this.barulho.x + 1, minZ: this.barulho.z - 1, maxZ: this.barulho.z + 1, altura: 1 } },
        fatorVelocidade: cansada * pressa(this.hora) * this.passada,
        faro: faro(this.hora),
      },
      dt,
    );
    const { pos, modo, paradaPor } = this.entidade;
    if (modo === 'perseguindo' || (modo === 'na_casa' && paradaPor < ENTIDADE.ficaNaCasa - PROCURA)) this.barulho = null;
    if (antes !== 'perseguindo' && modo === 'perseguindo' && this.proximaFala <= 0) {
      this.proximaFala = 12;
      eventos.push({ tipo: 'som', nome: this.assinatura.som, pos }, { tipo: 'legenda', texto: this.frases.legendaSurge, pos });
    }
    if (this.pegou()) this.capturar(eventos);
  }

  private capturar(eventos: Evento[]): void {
    this.estado.capturas++;
    this.aoCapturar(eventos);
    this.zona = this.estado.achouFundos ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    this.surgir([], this.lugarParaSurgir());
    this.medo = 0;
    eventos.push({ tipo: 'capturado' }, { tipo: 'salvar' });
    if (this.estado.capturas !== PARTIDA.capturasParaDica) return;
    eventos.push(
      { tipo: 'som', nome: 'telefone', pos: this.planta.telefone },
      { tipo: 'legenda', texto: this.frases.legendaTelefone },
      mensagem(this.frases.dicaDisponivel),
    );
  }

  /** O enigma acabou: quem chama já marcou o estado como resolvido. */
  protected vencer(): Evento[] {
    this.acalmar();
    return [{ tipo: 'resolvido' }, { tipo: 'som', nome: 'vitoria' }, mensagem(this.frases.venceu), { tipo: 'salvar' }];
  }

  fotografar(): FotoTirada {
    const { pos, yaw } = this.jogador;
    const { olho } = this.planta;
    const olha = !this.aSalvo && dist(pos, olho) < 26 && Math.abs(diferencaAngular(yaw, yawPara(pos, olho))) < 0.45 && this.veOOlho(pos);
    if (!olha) return { aviso: null };
    this.estado.olho = true;
    return { aviso: this.frases.fotoDoOlho };
  }
  protected veOOlho(pos: Vec2): boolean {
    const { olho, fixas } = this.planta;
    const d = dist(pos, olho);
    // Para um pouco antes: o Olho mora na própria parede.
    return temLinhaDeVisao(pos, v(olho.x + ((pos.x - olho.x) / d) * 0.6, olho.z + ((pos.z - olho.z) / d) * 0.6), fixas);
  }

  irPara(zona: 'fora' | 'fundos'): Evento[] {
    const chegando = zona === 'fundos';
    this.zona = zona;
    this.estado.achouFundos ||= chegando;
    const pos = chegando ? FUNDOS.chegada : this.planta.volta;
    this.jogador = { ...this.jogador, pos, yaw: chegando ? 0 : this.planta.voltaYaw, pitch: 0, altura: 0, noAr: false };
    if (!chegando) {
      this.graca = PARTIDA.graca;
      if (this.ativa && dist(this.entidade.pos, pos) < VOLTA.perto) this.surgir([], this.lugarParaSurgir());
    }
    const eventos: Evento[] = [{ tipo: 'som', nome: 'porta' }];
    if (chegando) eventos.push(mensagem(this.frases.fundos), { tipo: 'salvar' });
    return eventos;
  }

  private lerPista(i: number): Evento[] {
    this.estado.pistas = [...new Set([...this.estado.pistas, i])].sort((a, b) => a - b);
    return [{ tipo: 'pista', indice: i }, mensagem(this.pistas[i]!), { tipo: 'salvar' }];
  }

  private interativos(): Interativo[] {
    const { frases, planta } = this;
    const r = frases.rotulos;
    if (this.aSalvo) {
      return [
        item('sairFundos', r.sairFundos, FUNDOS.porta, 1.4, () => this.irPara('fora')),
        item('tv', 'Salvar na televisão', FUNDOS.tv, 1.3, () => [mensagem(frases.salvo), { tipo: 'salvar' }]),
        ...FUNDOS.pistas.map((ponto, i) => item('pista', 'Ler o papel', ponto, 1, () => this.lerPista(i))),
      ];
    }
    const insistir = this.estado.capturas >= PARTIDA.capturasParaDica;
    return [
      item('telefone', r.telefone, planta.juntoDoTelefone, 1.6, () => [{ tipo: 'som', nome: 'telefone', pos: planta.telefone }, mensagem(this.dicaDoTelefone(insistir))]),
      item('portaAmarela', r.portaAmarela, planta.volta, 1.4, () => this.irPara('fundos')),
      this.resolvido
        ? item('saida', r.saida, planta.saida, 1.8, () => [{ tipo: 'andarConcluido' }])
        : item('porta', r.porta, planta.saida, 1.8, () => [{ tipo: 'som', nome: 'batidasLonge', pos: planta.saida }, mensagem(frases.portaFechada)]),
      ...this.interativosDaqui(),
    ];
  }
  private interativoPerto(): Interativo | null {
    let melhor: Interativo | null = null;
    let menor = Infinity;
    for (const i of this.interativos()) {
      const d = dist(this.jogador.pos, i.ponto);
      if (d > i.raio || d >= menor) continue;
      if (temLinhaDeVisao(this.jogador.pos, i.ponto, this.planta.fixas)) [melhor, menor] = [i, d];
    }
    return melhor;
  }
  acaoDisponivel(): Acao | null {
    const i = this.interativoPerto();
    return i && { id: i.id, rotulo: i.rotulo };
  }
  interagir(): Evento[] { return this.interativoPerto()?.usar() ?? []; }
  esconderijos(): readonly Esconderijo[] { return this.aSalvo ? [] : this.quinas(); }
  protected quinas(): readonly Esconderijo[] { return []; }
  salvar(): E { return structuredClone(this.estado); }

  /** Saída de emergência do menu: volta à chegada sem perder nada. */
  destravar(): Evento[] {
    this.zona = 'fora';
    this.jogador = criarJogador(this.planta.nascimento);
    if (this.ativa) this.surgir([], this.lugarParaSurgir());
    return [];
  }

  diario(): PaginaDoDiario {
    return {
      pistas: this.pistas.map((texto, i) => (this.estado.pistas.includes(i) ? texto : null)),
      achados: this.achados(),
      lembranca: this.lembranca ? this.nomeDaLembranca() : null,
    };
  }

  /** Para os testes: há caminho a pé de um ponto a outro? */
  alcanca(de: Vec2, para: Vec2, grade = this.grade): boolean {
    const fim = acharCaminho(grade, de, para)?.at(-1);
    return fim !== undefined && dist(fim, para) < 1.3;
  }
}
