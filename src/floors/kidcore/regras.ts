import { temLinhaDeVisao, type Caixa } from '../../core/colisao';
import { ENTIDADE, PARTIDA } from '../../core/config';
import { faro, pressa } from '../../core/dia';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../../core/math';
import { unir } from '../../core/uniao';
import { acharCaminho, comprimentoCaminho, criarGrade, pontoLivreAleatorio, type Grade } from '../../core/nav';
import { capturou, criarEntidade, passoEntidade, type Entidade } from '../../entity/entidade';
import { medoAlvo, suavizarMedo } from '../../fear/medo';
import { criarJogador, mirarJogador, passoJogador, type Intencao, type Jogador } from '../../player/jogador';
import type { Acao, AndarSim, Esconderijo, Evento, FotoTirada, Objetivo, PaginaDoDiario } from '../tipos';
import { interativosDoAndar5, type Interativo } from './acoes';
import { lerEstado5, TOTAL_DE_BALOES, type EstadoAndar5 } from './estado';
import { CAIXAS_DELE, CAIXAS_FIXAS, chaoEm, LIMITES, LUGARES, naPiscina, PONTOS, PULAVEIS, quadrados, RAIO_DA_COLUNA, RAIO_DA_TORRE, tetoEm, zonaDe } from './layout';
import { nomeDaCor, objetivo5, ordemEscrita, PISTAS_5, TEXTOS_5 } from './textos';

/** As bolinhas seguram os dois do mesmo jeito. */
export const NAS_BOLINHAS = 0.6;
/** Um pedaço dele murchou: fica se contorcendo este tempo, e é a hora de sair. */
export const CONTORCE = 4;
/** Balão errado some por este tempo e se enche de novo no mesmo lugar. */
export const ENCHE_DE_NOVO = 5;
/** Vai ver o barulho mais depressa do que ronda. */
const CURIOSO = 1.3;
/** Fica procurando onde estourou por este tempo. */
const PROCURA = 4;
/** Agachado nas bolinhas, só de muito perto ele acha. */
const TOCA = 2;
const PAUSA_DO_RISO = 12;
const ENCARA_POR = 0.9;
/** Onde ele reaparece: nem em cima de você, nem do outro lado da festa. */
const VOLTA = { perto: 14, longe: 36, tentativas: 90 } as const;

const QUINAS: readonly Esconderijo[] = [
  ...quadrados('P').map((q) => ({ tipo: 'quina' as const, pos: q.centro, raio: RAIO_DA_COLUNA })),
  ...quadrados('B').map((q) => ({ tipo: 'quina' as const, pos: q.centro, raio: RAIO_DA_TORRE })),
];

/** Andar 5: cinco pedaços dele, em cinco balões, na ordem do desenho de uma criança. */
export class Andar5 implements AndarSim {
  readonly id = 'kidcore';
  readonly tema = 'kidcore' as const;
  readonly assinatura = { som: 'balao', legenda: TEXTOS_5.legendaPasso, pausa: 3.2 } as const;
  readonly temCamera = true;
  readonly tetoBaixo = false;
  readonly grade: Grade = criarGrade(LIMITES, CAIXAS_FIXAS);
  readonly gradeDele: Grade = criarGrade(LIMITES, CAIXAS_DELE);
  jogador: Jogador;
  entidade: Entidade = criarEntidade(PONTOS.trono);
  medo = 0;
  hora = 0;
  parceiro: { pos: Vec2; vendo: boolean } | null = null;
  estado: EstadoAndar5;
  zona: 'fora' | 'fundos' = 'fora';
  /** Segundos que ele ainda passa se contorcendo. */
  contorcendo = 0;
  /** O último balão estourado, para a cena soltar os pedaços: cor e idade em segundos. */
  estouro: { cor: number; pos: Vec2; idade: number } | null = null;
  /** Balão errado, vazio por enquanto. */
  vazio: { cor: number; resta: number } | null = null;

  /** Onde um balão estourou: ele larga tudo e vem, mesmo com você escondido. */
  private barulho: Vec2 | null = null;
  private avisou = false;
  private avisouToca = false;
  private graca = 0;
  private encarando = 0;
  private proximoRiso = 0;
  private surgeEm: number = PARTIDA.surgeAposSegundos;

  constructor(
    private readonly rng: () => number,
    salvo?: unknown,
  ) {
    this.estado = lerEstado5(salvo, rng);
    this.zona = this.estado.achouFundos && !this.resolvido ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    if (this.resolvido) this.entidade = { ...this.entidade, modo: 'vencida' };
    else if (this.estado.entidadeAtiva) this.surgir([], this.lugarParaSurgir());
  }

  get resolvido(): boolean { return this.estado.estourados >= TOTAL_DE_BALOES; }
  get lembranca(): boolean { return this.estado.lembranca; }
  get olho(): boolean { return this.estado.olho; }
  get aSalvo(): boolean { return this.zona === 'fundos'; }
  /** Contorcendo, ele grita: não range. */
  get calada(): boolean { return this.contorcendo > 0; }
  get noBreu(): boolean { return this.zona === 'fora' && zonaDe(this.jogador.pos) === 'apagado'; }
  private get ativa(): boolean { return this.entidade.modo !== 'ausente' && this.entidade.modo !== 'vencida'; }
  private get acordarEm(): Vec2 { return this.zona === 'fundos' ? PONTOS.chegadaFundos : PONTOS.nascimento; }
  /** Cores que ainda estão penduradas por aí, cheias. */
  get presos(): readonly number[] {
    return this.estado.ordem.slice(this.estado.estourados).filter((c) => c !== this.vazio?.cor);
  }
  /** Agachado dentro das bolinhas, longe do alcance dele. */
  get escondido(): boolean {
    const j = this.jogador;
    return !this.aSalvo && j.agachado && j.altura < -0.3 && naPiscina(j.pos) && dist(j.pos, this.entidade.pos) > TOCA;
  }

  juntar(remoto: unknown): void {
    const [e, r] = [this.estado, lerEstado5(remoto)];
    const venceu = this.resolvido;
    this.estado = { ...e, pistas: unir(e.pistas, r.pistas), lembranca: e.lembranca || r.lembranca, olho: e.olho || r.olho, viuDesenho: e.viuDesenho || r.viuDesenho, estourados: Math.max(e.estourados, r.estourados) };
    if (this.resolvido && !venceu) this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [] };
    // O balão que o parceiro estourou se desfaz aqui também.
    if (this.estado.estourados > e.estourados) {
      const cor = this.estado.ordem[this.estado.estourados - 1]!;
      this.estouro = { cor, pos: LUGARES[this.estado.lugares[cor]!]!.pos, idade: 0 };
    }
  }

  caixas(): readonly Caixa[] { return CAIXAS_FIXAS; }
  readonly pulaveis = PULAVEIS;
  chaoEm(p: Vec2): number { return chaoEm(p); }
  tetoEm(p: Vec2): number { return tetoEm(p) - 0.3; }
  mirar(yaw: number, pitch: number): void { this.jogador = mirarJogador(this.jogador, yaw, pitch); }
  objetivo(): Objetivo { return objetivo5(this.estado, this.zona); }

  atualizar(dt: number, intencao: Intencao): Evento[] {
    const eventos: Evento[] = [];
    if (!this.avisou) eventos.push({ tipo: 'mensagem', texto: this.resolvido ? TEXTOS_5.venceu : this.estado.estourados ? TEXTOS_5.volta : TEXTOS_5.chegada });
    this.avisou = true;
    const nasBolinhas = this.jogador.altura < -0.3;
    this.jogador = passoJogador(this.jogador, intencao, dt, CAIXAS_FIXAS, this.medo, { chao: chaoEm, ritmo: nasBolinhas ? NAS_BOLINHAS : 1, pulaveis: PULAVEIS });
    if (this.jogador.altura < -0.3 && !nasBolinhas) eventos.push({ tipo: 'som', nome: 'bolinhas' });
    if (this.escondido && !this.avisouToca) {
      this.avisouToca = true;
      eventos.push({ tipo: 'mensagem', texto: TEXTOS_5.escondido });
    }
    this.graca = Math.max(0, this.graca - dt);
    if (this.estouro && (this.estouro.idade += dt) > 6) this.estouro = null;
    if (this.vazio && (this.vazio.resta -= dt) <= 0) {
      eventos.push({ tipo: 'som', nome: 'encher', pos: LUGARES[this.estado.lugares[this.vazio.cor]!]!.pos });
      this.vazio = null;
    }
    if (!this.resolvido && this.entidade.modo === 'ausente' && (this.surgeEm -= dt) <= 0) this.acordar(eventos);
    this.moverEntidade(dt, eventos);
    this.medo = suavizarMedo(this.medo, medoAlvo(this.ativa && !this.aSalvo ? dist(this.entidade.pos, this.jogador.pos) * 1.2 : Infinity), dt);
    return eventos;
  }

  /** Larga a cabeceira da mesa, onde estava desde antes de você. */
  private acordar(eventos: Evento[]): void {
    this.surgir(eventos, PONTOS.trono);
    eventos.push({ tipo: 'mensagem', texto: TEXTOS_5.acordou });
  }

  /** Longe, fora da sua vista e com caminho até você. */
  private lugarParaSurgir(): Vec2 {
    const pos = this.aSalvo ? PONTOS.nascimento : this.jogador.pos;
    let reserva: Vec2 = dist(pos, PONTOS.trono) > VOLTA.perto ? PONTOS.trono : v(-20, 9);
    let maior = 0;
    for (let i = 0; i < VOLTA.tentativas; i++) {
      const p = pontoLivreAleatorio(this.gradeDele, this.rng);
      const reta = dist(p, pos);
      if (reta < VOLTA.perto || temLinhaDeVisao(pos, p, CAIXAS_FIXAS)) continue;
      const caminho = acharCaminho(this.gradeDele, p, PONTOS.nascimento) && acharCaminho(this.gradeDele, p, pos);
      if (!caminho) continue;
      if (comprimentoCaminho(p, caminho) <= VOLTA.longe) return p;
      if (reta > maior) [reserva, maior] = [p, reta];
    }
    return reserva;
  }

  private surgir(eventos: Evento[], pos: Vec2): void {
    this.entidade = { ...criarEntidade(pos), modo: 'rondando', yaw: yawPara(pos, this.jogador.pos) };
    this.graca = PARTIDA.graca;
    this.contorcendo = 0;
    this.barulho = null;
    this.estado.entidadeAtiva = true;
    eventos.push({ tipo: 'entidadeSurgiu' }, { tipo: 'legenda', texto: TEXTOS_5.legendaRiso, pos });
  }

  private moverEntidade(dt: number, eventos: Evento[]): void {
    if (!this.ativa) return;
    this.proximoRiso -= dt;
    this.encarando = Math.max(0, this.encarando - dt);
    if (this.contorcendo > 0) {
      this.contorcendo = Math.max(0, this.contorcendo - dt);
      return;
    }
    if (this.encarando > 0) return;
    const antes = this.entidade.modo;
    const cansado = this.estado.capturas >= PARTIDA.capturasParaDica ? PARTIDA.fatorAposDica : 1;
    const fator = cansado * (naPiscina(this.entidade.pos) ? NAS_BOLINHAS : 1) * (antes === 'indo_casa' ? CURIOSO : 1);
    this.entidade = passoEntidade(
      this.entidade,
      {
        jogador: this.jogador,
        caixas: CAIXAS_DELE,
        grade: this.gradeDele,
        rng: this.rng,
        protegido: this.aSalvo || this.graca > 0 || this.escondido || this.jogador.altura > 0.9,
        isca: this.barulho && { ponto: this.barulho, area: { minX: this.barulho.x - 1, maxX: this.barulho.x + 1, minZ: this.barulho.z - 1, maxZ: this.barulho.z + 1, altura: 1 } },
        fatorVelocidade: fator * pressa(this.hora),
        faro: faro(this.hora),
      },
      dt,
    );
    const { pos, modo, paradaPor } = this.entidade;
    if (modo === 'perseguindo' || (modo === 'na_casa' && paradaPor < ENTIDADE.ficaNaCasa - PROCURA)) this.barulho = null;
    if (antes !== 'perseguindo' && modo === 'perseguindo' && this.proximoRiso <= 0) {
      this.encarando = ENCARA_POR;
      this.proximoRiso = PAUSA_DO_RISO;
      eventos.push({ tipo: 'som', nome: 'risada', pos }, { tipo: 'legenda', texto: TEXTOS_5.legendaRiso, pos });
    }
    const alcancavel = !this.aSalvo && this.graca <= 0 && this.jogador.altura < 0.9 && !this.escondido;
    if (alcancavel && this.encarando <= 0 && capturou(this.entidade, this.jogador.pos, CAIXAS_FIXAS)) this.capturar(eventos);
  }

  private capturar(eventos: Evento[]): void {
    this.estado.capturas++;
    this.zona = this.estado.achouFundos ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    this.surgir([], this.lugarParaSurgir());
    this.medo = 0;
    eventos.push({ tipo: 'capturado' }, { tipo: 'salvar' });
    if (this.estado.capturas !== PARTIDA.capturasParaDica) return;
    eventos.push(
      { tipo: 'som', nome: 'telefone', pos: PONTOS.telefone },
      { tipo: 'legenda', texto: TEXTOS_5.legendaTelefone },
      { tipo: 'mensagem', texto: TEXTOS_5.dicaDisponivel },
    );
  }

  /** Estoura um balão. O da vez leva um pedaço dele; o errado se enche de novo. Os dois fazem barulho. */
  estourar(cor: number): Evento[] {
    if (!this.presos.includes(cor)) return [];
    const { pos } = LUGARES[this.estado.lugares[cor]!]!;
    const eventos: Evento[] = [{ tipo: 'som', nome: 'estouro', pos }];
    this.estouro = { cor, pos, idade: 0 };
    const certo = this.estado.ordem[this.estado.estourados] === cor;
    if (!certo) this.vazio = { cor, resta: ENCHE_DE_NOVO };
    else this.estado.estourados++;
    if (this.resolvido) {
      this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [] };
      this.contorcendo = this.encarando = 0;
      eventos.push({ tipo: 'resolvido' }, { tipo: 'som', nome: 'vitoria' }, { tipo: 'mensagem', texto: TEXTOS_5.venceu }, { tipo: 'salvar' });
      return eventos;
    }
    if (!this.ativa) this.acordar(eventos);
    else if (certo) {
      this.contorcendo = CONTORCE;
      eventos.push({ tipo: 'som', nome: 'encher', pos: this.entidade.pos });
    }
    // Vem ver o que estourou.
    if (this.entidade.modo !== 'perseguindo') {
      this.barulho = pos;
      this.entidade = { ...this.entidade, modo: 'indo_casa', alvo: pos, caminho: [], recalcularEm: 0, esperaIsca: 0 };
    }
    const nome = nomeDaCor(cor);
    const texto = certo ? TEXTOS_5.estourou(nome, TOTAL_DE_BALOES - this.estado.estourados) : TEXTOS_5.errado(nome) + (this.estado.viuDesenho ? '' : TEXTOS_5.semDesenho);
    eventos.push({ tipo: 'mensagem', texto }, { tipo: 'salvar' });
    return eventos;
  }

  fotografar(): FotoTirada {
    const { pos, yaw } = this.jogador;
    const olhaOOlho = !this.aSalvo && dist(pos, PONTOS.olho) < 14 && Math.abs(diferencaAngular(yaw, yawPara(pos, PONTOS.olho))) < 0.45 && temLinhaDeVisao(pos, v(PONTOS.olho.x, PONTOS.olho.z + 0.2), CAIXAS_FIXAS);
    if (!olhaOOlho) return { aviso: null };
    this.estado.olho = true;
    return { aviso: TEXTOS_5.fotoDoOlho };
  }

  irPara(zona: 'fora' | 'fundos'): Evento[] {
    const chegando = zona === 'fundos';
    this.zona = zona;
    this.estado.achouFundos ||= chegando;
    const pos = chegando ? PONTOS.chegadaFundos : v(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z + 1);
    this.jogador = { ...this.jogador, pos, yaw: chegando ? 0 : Math.PI, pitch: 0, altura: 0, noAr: false };
    if (!chegando) {
      this.graca = PARTIDA.graca;
      if (this.ativa && dist(this.entidade.pos, pos) < VOLTA.perto) this.surgir([], this.lugarParaSurgir());
    }
    const eventos: Evento[] = [{ tipo: 'som', nome: 'porta' }];
    if (chegando) eventos.push({ tipo: 'mensagem', texto: TEXTOS_5.fundos }, { tipo: 'salvar' });
    return eventos;
  }

  private interativoPerto(): Interativo | null {
    let melhor: Interativo | null = null;
    let menor = Infinity;
    for (const item of interativosDoAndar5(this)) {
      const d = dist(this.jogador.pos, item.ponto);
      if (Math.abs(this.jogador.altura - item.altura) > 0.8 || d > item.raio || d >= menor) continue;
      if (temLinhaDeVisao(this.jogador.pos, item.ponto, CAIXAS_FIXAS)) [melhor, menor] = [item, d];
    }
    return melhor;
  }
  acaoDisponivel(): Acao | null {
    const item = this.interativoPerto();
    return item && { id: item.id, rotulo: item.rotulo };
  }
  interagir(): Evento[] { return this.interativoPerto()?.usar() ?? []; }
  esconderijos(): readonly Esconderijo[] { return this.aSalvo ? [] : QUINAS; }
  salvar(): EstadoAndar5 { return structuredClone(this.estado); }

  /** Saída de emergência do menu: volta à chegada sem perder nada. */
  destravar(): Evento[] {
    this.zona = 'fora';
    this.jogador = criarJogador(PONTOS.nascimento);
    if (this.ativa) this.surgir([], this.lugarParaSurgir());
    return [];
  }

  diario(): PaginaDoDiario {
    const e = this.estado;
    return {
      pistas: PISTAS_5.map((texto, i) => (e.pistas.includes(i) ? texto : null)),
      achados: {
        titulo: 'Balões',
        frases: [...(e.viuDesenho ? [`O desenho: ${ordemEscrita(e.ordem)}`] : []), ...e.ordem.slice(0, e.estourados).map((c) => `Estourado: ${nomeDaCor(c)}`)],
        vazio: 'Nenhum ainda.',
      },
      lembranca: this.lembranca ? 'o chapéu de festa' : null,
    };
  }

  /** Para os testes: há caminho a pé de um ponto a outro? */
  alcanca(de: Vec2, para: Vec2): boolean {
    const fim = acharCaminho(this.grade, de, para)?.at(-1);
    return fim !== undefined && dist(fim, para) < 1;
  }
}
