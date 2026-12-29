import { temLinhaDeVisao, type Caixa } from '../../core/colisao';
import { PARTIDA } from '../../core/config';
import { faro, pressa } from '../../core/dia';
import { diferencaAngular, dist, frenteDe, v, yawPara, type Vec2 } from '../../core/math';
import { unir } from '../../core/uniao';
import { acharCaminho, criarGrade, type Grade } from '../../core/nav';
import { criarEntidade, type Entidade } from '../../entity/entidade';
import { medoAlvo, suavizarMedo } from '../../fear/medo';
import { criarJogador, mirarJogador, passoJogador, type Intencao, type Jogador } from '../../player/jogador';
import type { Acao, AndarSim, Esconderijo, Evento, FotoTirada, Objetivo, PaginaDoDiario } from '../tipos';
import { interativosDoAndar3, type Interativo } from './acoes';
import { agarrou, FORA_DO_ALCANCE, passoBanhista, type Ruido } from './banhista';
import { lerEstado3, type EstadoAndar3 } from './estado';
import { CAIXAS_FIXAS, CANOS, chaoEm, comprimentoDo, LIMITES, lugarNoTrilho, margens, PONTOS, PULAVEIS, quadrados, QUEDAS, TANQUE, temAgua, TOBOGAS } from './layout';
import { LADOS, objetivo3, PISTAS_3, TEXTOS_3, TOTAL_DE_DRENOS } from './textos';

const PILARES: readonly Esconderijo[] = quadrados('P').filter((q) => chaoEm(q.centro) === 0).map(({ centro }) => ({ tipo: 'quina', pos: centro, raio: 0.4 }));

/** Andar com água nas canelas cansa e atrasa. */
const NA_AGUA = 0.7;
/** De quão longe O Banhista ouve cada jeito de andar, em metros. */
const BARULHO = { caindoNaAgua: 22, correndoNaAgua: 22, andandoNaAgua: 7, correndoNoSeco: 9 } as const;
const DURACAO_DA_BOIA = 12;
const DURACAO_DO_DRENO = 9;
const ARREMESSO = 9;
const ENCARA_POR = 1;
const PAUSA_DO_GRITO = 14;
/** Pés abaixo disto estão dentro da água. */
const LINHA_DA_AGUA = -0.15;
/** De quanto em quanto tempo um cano cospe bolinhas, e quando vem a primeira. */
const PAUSA_DAS_BOLAS = 26;
const PRIMEIRAS_BOLAS = 12;

/** Toda a simulação do andar 3, sem nada de tela: testável e determinística. */
export class Andar3 implements AndarSim {
  readonly id = 'poolroom';
  readonly tema = 'poolroom';
  readonly assinatura = { som: 'borbulha', legenda: 'algo se mexe na água', pausa: 5 } as const;
  readonly temCamera = true;
  readonly tetoBaixo = false;
  jogador: Jogador;
  entidade: Entidade = criarEntidade(PONTOS.toca);
  medo = 0;
  hora = 0;
  parceiro: { pos: Vec2; vendo: boolean } | null = null;
  estado: EstadoAndar3;
  zona: 'fora' | 'fundos' = 'fora';
  /** Boia flutuando: a cena a desenha e O Banhista vai até ela. */
  boia: Vec2 | null = null;

  /** Tobogã em que o jogador desce: qual, quantos metros e a que velocidade. */
  descida: { trilho: number; metros: number; ritmo: number } | null = null;
  /** A última leva de bolinhas: de que cano saiu e há quanto tempo. */
  bolas: { cano: number; idade: number } | null = null;

  private proximasBolas = PRIMEIRAS_BOLAS;
  private levas = 0;
  /** Segundos em que o tombo na água ainda se ouve. */
  private estrondo = 0;
  private isca: { ponto: Vec2; resta: number } | null = null;
  private avisou = false;
  private graca = 0;
  private surgeEm: number = PARTIDA.surgeAposSegundos;
  private encarando = 0;
  private proximoGrito = 0;
  private nivel: { chave: string; secos: readonly boolean[]; margens: readonly Caixa[]; agua: Grade; caixas: readonly Caixa[]; grade: Grade } | null = null;

  constructor(
    private readonly rng: () => number,
    salvo?: unknown,
  ) {
    this.estado = lerEstado3(salvo);
    this.zona = this.estado.achouFundos ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    if (this.resolvido) this.entidade = { ...this.entidade, modo: 'vencida' };
    else if (this.estado.entidadeAtiva) this.surgir([]);
  }

  get resolvido(): boolean { return this.estado.valvulas.length === TOTAL_DE_DRENOS; }
  get lembranca(): boolean { return this.estado.lembranca; }
  get olho(): boolean { return this.estado.olho; }
  get aSalvo(): boolean { return this.zona === 'fundos'; }
  /** Partes já sem água (oeste, leste, sul): a cena lê daqui. */
  get secos(): readonly boolean[] { return this.agua().secos; }
  get grade(): Grade { return this.agua().grade; }
  get naAgua(): boolean { return this.zona === 'fora' && this.jogador.altura < LINHA_DA_AGUA && !this.descida && temAgua(this.jogador.pos, this.secos); }
  /** Cascatas com água correndo: o som delas sai daqui. */
  get cascatas(): readonly Vec2[] { return this.aSalvo ? [] : QUEDAS.filter((q) => temAgua(v(q.x + q.nx, q.z + q.nz), this.secos)); }
  /** De onde ele sai e para onde volta: o tanque, ou o sul quando o meio já secou. */
  private get toca(): Vec2 { return this.secos[0] && this.secos[1] && !this.secos[2] ? PONTOS.tocaDoSul : PONTOS.toca; }
  private get acordarEm(): Vec2 { return this.estado.achouFundos ? PONTOS.chegadaFundos : PONTOS.nascimento; }

  /** O que muda com o nível da água, refeito só quando um dreno abre. */
  private agua() {
    const chave = [...this.estado.valvulas].sort().join('');
    if (this.nivel?.chave !== chave) {
      const secos = LADOS.map((_, i) => i).map((i) => this.estado.valvulas.includes(i));
      const beira = margens(secos);
      const caixas = secos.every(Boolean) ? CAIXAS_FIXAS : [...CAIXAS_FIXAS, ...TANQUE];
      this.nivel = { chave, secos, margens: beira, agua: criarGrade(LIMITES, beira), caixas, grade: criarGrade(LIMITES, caixas) };
    }
    return this.nivel;
  }

  juntar(remoto: unknown): void {
    const [e, r] = [this.estado, lerEstado3(remoto)];
    const venceu = this.resolvido;
    this.estado = { ...e, valvulas: unir(e.valvulas, r.valvulas), pistas: unir(e.pistas, r.pistas), lembranca: e.lembranca || r.lembranca, olho: e.olho || r.olho };
    if (this.resolvido && !venceu) this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [] };
    else if (this.entidade.modo !== 'ausente' && !this.resolvido && !temAgua(this.entidade.pos, this.secos)) this.entidade = { ...this.entidade, pos: this.toca, alvo: null, caminho: [] };
    if (this.resolvido || (this.boia && !temAgua(this.boia, this.secos))) this.boia = this.isca = null;
  }

  caixas(): readonly Caixa[] { return this.agua().caixas; }
  readonly pulaveis = PULAVEIS;
  chaoEm(p: Vec2): number { return chaoEm(p); }
  tetoEm(p: Vec2): number { return p.z > 22 && Math.abs(p.x) < 8 ? 5.8 : 4; }
  mirar(yaw: number, pitch: number): void { this.jogador = mirarJogador(this.jogador, yaw, pitch); }
  objetivo(): Objetivo { return objetivo3(this.estado, this.zona, this.resolvido); }

  atualizar(dt: number, intencao: Intencao): Evento[] {
    const eventos: Evento[] = [];
    if (!this.avisou) {
      const texto = this.resolvido ? TEXTOS_3.venceu : this.estado.valvulas.length ? TEXTOS_3.volta : TEXTOS_3.chegada;
      eventos.push({ tipo: 'mensagem', texto });
    }
    this.avisou = true;
    this.moverJogador(dt, intencao, eventos);
    this.soltarBolas(dt, eventos);
    this.graca = Math.max(0, this.graca - dt);
    if (!this.resolvido && this.entidade.modo === 'ausente' && (this.surgeEm -= dt) <= 0) this.surgir(eventos);
    if (this.isca && (this.isca.resta -= dt) <= 0) this.isca = this.boia = null;
    this.moverEntidade(dt, eventos);
    const ativa = this.entidade.modo !== 'ausente' && this.entidade.modo !== 'vencida' && !this.aSalvo;
    this.medo = suavizarMedo(this.medo, medoAlvo(ativa ? dist(this.entidade.pos, this.jogador.pos) * 1.3 : Infinity), dt);
    return eventos;
  }

  private moverJogador(dt: number, intencao: Intencao, eventos: Evento[]): void {
    this.estrondo = Math.max(0, this.estrondo - dt);
    const voava = this.jogador.noAr;
    if (this.descida) this.escorregar(dt);
    else this.jogador = passoJogador(this.jogador, intencao, dt, this.caixas(), this.medo, { chao: chaoEm, ritmo: this.naAgua ? NA_AGUA : 1, pulaveis: PULAVEIS });
    if (!voava || this.jogador.noAr || !this.naAgua) return;
    // Caiu na água: espirra, e ele ouve de longe.
    this.estrondo = 0.3;
    eventos.push({ tipo: 'som', nome: 'mergulho' });
  }

  /** Senta na boca do tobogã e vai. No fim, a queda na água. */
  descer(trilho: number): Evento[] {
    if (this.descida) return [];
    this.descida = { trilho, metros: 0, ritmo: 1.6 };
    return [{ tipo: 'som', nome: 'tobogan' }, { tipo: 'mensagem', texto: TEXTOS_3.desceu }];
  }

  private escorregar(dt: number): void {
    const d = this.descida!;
    const trilho = TOBOGAS[d.trilho]!;
    d.ritmo = Math.min(5.2, d.ritmo + dt * 1.9);
    d.metros += d.ritmo * dt;
    const { pos, altura } = lugarNoTrilho(trilho, d.metros);
    const fim = d.metros >= comprimentoDo(trilho);
    // O corpo e a vista acompanham a curva; quem quiser ainda olha em volta.
    const adiante = lugarNoTrilho(trilho, d.metros + 0.5).pos;
    const desvio = fim ? 0 : yawPara(pos, adiante) - this.jogador.yaw;
    const yaw = this.jogador.yaw + Math.atan2(Math.sin(desvio), Math.cos(desvio)) * Math.min(1, dt * 5);
    this.jogador = { ...this.jogador, pos, altura, yaw, noAr: true, subindo: 0, sentado: !fim, movendo: false, correndo: false, agachado: false, velocidade: 0 };
    if (fim) this.descida = null;
  }

  /** De vez em quando um dos canos cospe uma leva de bolinhas de piscina. */
  private soltarBolas(dt: number, eventos: Evento[]): void {
    if (this.bolas) this.bolas.idade += dt;
    if (this.aSalvo || (this.proximasBolas -= dt) > 0) return;
    this.proximasBolas = PAUSA_DAS_BOLAS;
    this.bolas = { cano: this.levas++ % CANOS.length, idade: 0 };
    const pos = v(CANOS[this.bolas.cano]!.x, CANOS[this.bolas.cano]!.z);
    eventos.push({ tipo: 'som', nome: 'bolinhas', pos });
    if (dist(pos, this.jogador.pos) < 22) eventos.push({ tipo: 'legenda', texto: TEXTOS_3.legendaBolas, pos });
  }

  /** O barulho dos passos. Agachado, nem a água denuncia. */
  private passos(): Ruido | null {
    const { pos, movendo, correndo, agachado } = this.jogador;
    if (this.aSalvo || this.graca > 0) return null;
    if (this.estrondo > 0) return { ponto: pos, alcance: BARULHO.caindoNaAgua };
    if (!movendo || agachado || this.jogador.noAr) return null;
    if (this.naAgua) return { ponto: pos, alcance: correndo ? BARULHO.correndoNaAgua : BARULHO.andandoNaAgua };
    return correndo ? { ponto: pos, alcance: BARULHO.correndoNoSeco } : null;
  }

  /** Perto do fim, os mesmos passos chegam mais longe. */
  private ouvidos(): Ruido | null {
    const r = this.passos();
    return r && { ...r, alcance: r.alcance * faro(this.hora) };
  }

  private surgir(eventos: Evento[]): void {
    this.entidade = { ...criarEntidade(this.toca), modo: 'rondando' };
    this.graca = PARTIDA.graca;
    this.estado.entidadeAtiva = true;
    eventos.push({ tipo: 'entidadeSurgiu' }, { tipo: 'legenda', texto: TEXTOS_3.legendaSurgiu, pos: this.toca });
  }

  private moverEntidade(dt: number, eventos: Evento[]): void {
    const antes = this.entidade.modo;
    if (antes === 'ausente' || antes === 'vencida') return;
    const { margens: caixas, agua } = this.agua();
    const cansado = this.estado.capturas >= PARTIDA.capturasParaDica ? PARTIDA.fatorAposDica : 1;
    this.encarando = Math.max(0, this.encarando - dt);
    this.proximoGrito -= dt;
    this.entidade = passoBanhista(
      this.entidade,
      { passos: this.ouvidos(), isca: this.isca?.ponto ?? null, caixas, grade: agua, rng: this.rng, fatorVelocidade: this.encarando > 0 ? 0.02 : cansado * pressa(this.hora) },
      dt,
    );
    if (antes !== 'perseguindo' && this.entidade.modo === 'perseguindo' && this.proximoGrito <= 0) {
      this.encarando = ENCARA_POR;
      this.proximoGrito = PAUSA_DO_GRITO;
      const { pos } = this.entidade;
      eventos.push({ tipo: 'som', nome: 'urro', pos }, { tipo: 'legenda', texto: TEXTOS_3.legendaGrito, pos });
    }
    const podePegar = !this.aSalvo && this.graca <= 0 && this.encarando <= 0 && !this.descida && this.jogador.altura < FORA_DO_ALCANCE;
    if (podePegar && agarrou(this.entidade, this.jogador.pos, CAIXAS_FIXAS)) this.capturar(eventos);
  }

  private capturar(eventos: Evento[]): void {
    this.estado.capturas++;
    this.zona = this.estado.achouFundos ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    this.entidade = { ...criarEntidade(this.toca), modo: 'rondando' };
    this.graca = PARTIDA.graca;
    this.descida = null;
    this.isca = this.boia = null;
    this.medo = 0;
    eventos.push({ tipo: 'capturado' }, { tipo: 'salvar' });
    if (this.estado.capturas !== PARTIDA.capturasParaDica) return;
    eventos.push(
      { tipo: 'som', nome: 'telefone', pos: PONTOS.telefone },
      { tipo: 'legenda', texto: TEXTOS_3.legendaTelefone },
      { tipo: 'mensagem', texto: TEXTOS_3.dicaDisponivel },
    );
  }

  /** Abre um dreno: aquela parte seca e o ronco do ralo chama O Banhista. */
  abrir(i: number): Evento[] {
    if (this.estado.valvulas.includes(i)) return [];
    const eventos: Evento[] = [];
    if (this.entidade.modo === 'ausente') this.surgir(eventos);
    this.estado.valvulas = [...this.estado.valvulas, i];
    const pos = PONTOS.valvulas[i]!;
    eventos.push({ tipo: 'som', nome: 'dreno', pos }, { tipo: 'legenda', texto: TEXTOS_3.legendaDreno, pos });
    if (this.resolvido) {
      this.isca = this.boia = null;
      this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [], pos: PONTOS.toca };
      return [...eventos, { tipo: 'mensagem', texto: TEXTOS_3.venceu }, { tipo: 'resolvido' }, { tipo: 'salvar' }];
    }
    // Ficou no seco? Ele escorre de volta para o tanque.
    if (!temAgua(this.entidade.pos, this.secos)) this.entidade = { ...this.entidade, pos: this.toca, alvo: null, caminho: [] };
    if (this.boia && !temAgua(this.boia, this.secos)) this.boia = null;
    this.isca = { ponto: this.aguaMaisPerto(pos), resta: DURACAO_DO_DRENO };
    return [...eventos, { tipo: 'mensagem', texto: TEXTOS_3.dreno(i, TOTAL_DE_DRENOS - this.estado.valvulas.length) }, { tipo: 'salvar' }];
  }

  private aguaMaisPerto(p: Vec2): Vec2 {
    const cheias = quadrados('~T').map((q) => q.centro).filter((c) => temAgua(c, this.secos));
    return cheias.reduce((a, b) => (dist(b, p) < dist(a, p) ? b : a), this.toca);
  }

  pegarBoia(): Evento[] {
    this.estado.comBoia = true;
    return [{ tipo: 'som', nome: 'pegar' }, { tipo: 'mensagem', texto: TEXTOS_3.boia }, { tipo: 'salvar' }];
  }

  /** O ponto de água mais longe, até o alcance do braço, na direção do olhar. */
  alvoDoArremesso(): Vec2 | null {
    const { pos, yaw } = this.jogador;
    const f = frenteDe(yaw);
    for (let d = ARREMESSO; d >= 1.5; d -= 0.5) {
      const p = v(pos.x + f.x * d, pos.z + f.z * d);
      if (temAgua(p, this.secos) && temLinhaDeVisao(pos, p, CAIXAS_FIXAS)) return p;
    }
    return null;
  }

  jogarBoia(): Evento[] {
    const alvo = this.alvoDoArremesso();
    if (!alvo) return [{ tipo: 'mensagem', texto: TEXTOS_3.semAgua }];
    this.estado.comBoia = false;
    this.boia = alvo;
    this.isca = { ponto: alvo, resta: DURACAO_DA_BOIA };
    return [{ tipo: 'som', nome: 'mergulho', pos: alvo }, { tipo: 'mensagem', texto: TEXTOS_3.jogou }, { tipo: 'salvar' }];
  }

  irPara(zona: 'fora' | 'fundos'): Evento[] {
    const chegando = zona === 'fundos';
    this.zona = zona;
    this.estado.achouFundos ||= chegando;
    if (!chegando) this.graca = PARTIDA.graca;
    this.descida = null;
    const pos = chegando ? PONTOS.chegadaFundos : v(PONTOS.portaAmarela.x + 1.2, PONTOS.portaAmarela.z);
    this.jogador = { ...this.jogador, pos, yaw: 0, pitch: 0 };
    const eventos: Evento[] = [{ tipo: 'som', nome: 'porta' }];
    if (chegando) eventos.push({ tipo: 'mensagem', texto: TEXTOS_3.fundos }, { tipo: 'salvar' });
    return eventos;
  }

  private interativoPerto(): Interativo | null {
    if (this.descida) return null;
    let melhor: Interativo | null = null;
    let menor = Infinity;
    for (const item of interativosDoAndar3(this)) {
      const d = dist(this.jogador.pos, item.ponto);
      if (Math.abs(this.jogador.altura - (item.altura ?? Math.min(0, this.jogador.altura))) > 0.8) continue;
      if (d <= item.raio && d < menor && temLinhaDeVisao(this.jogador.pos, item.ponto, CAIXAS_FIXAS)) [melhor, menor] = [item, d];
    }
    if (melhor || !this.estado.comBoia || this.aSalvo || this.resolvido || !this.alvoDoArremesso()) return melhor;
    return { id: 'jogar', rotulo: TEXTOS_3.rotulos.jogar, ponto: this.jogador.pos, raio: 1, usar: () => this.jogarBoia() };
  }

  acaoDisponivel(): Acao | null {
    const item = this.interativoPerto();
    return item && { id: item.id, rotulo: item.rotulo };
  }
  interagir(): Evento[] { return this.interativoPerto()?.usar() ?? []; }
  esconderijos(): readonly Esconderijo[] { return this.aSalvo ? [] : PILARES; }
  salvar(): EstadoAndar3 { return structuredClone(this.estado); }

  /** Saída de emergência do menu: volta à chegada sem perder nada. */
  destravar(): Evento[] {
    this.zona = 'fora';
    this.descida = null;
    this.jogador = criarJogador(PONTOS.nascimento);
    this.graca = PARTIDA.graca;
    return [];
  }

  fotografar(): FotoTirada {
    if (this.aSalvo) return { aviso: null };
    const { pos, yaw, pitch } = this.jogador;
    const mirando = (p: Vec2, folga: number): boolean =>
      Math.abs(diferencaAngular(yaw, yawPara(pos, p))) < folga && temLinhaDeVisao(pos, p, CAIXAS_FIXAS);
    if (!this.resolvido && pitch < -0.35 && dist(pos, PONTOS.toca) < 9 && mirando(PONTOS.toca, 0.8)) {
      this.estado.olho = true;
      return { aviso: TEXTOS_3.fotoDoOlho };
    }
    const e = this.entidade;
    const aVista = e.modo !== 'ausente' && e.modo !== 'vencida' && dist(pos, e.pos) < 20 && mirando(e.pos, 0.5);
    return { aviso: aVista ? TEXTOS_3.fotoDoBanhista : null };
  }

  diario(): PaginaDoDiario {
    return {
      pistas: PISTAS_3.map((texto, i) => (this.estado.pistas.includes(i) ? texto : null)),
      achados: { titulo: 'Drenos abertos', frases: this.estado.valvulas.map((i) => TEXTOS_3.rotulos.valvula(i).replace('Abrir o dreno', 'Dreno')), vazio: 'Nenhum ainda.' },
      lembranca: this.lembranca ? 'a chave do armário 11' : null,
    };
  }

  /** Para os testes e para a cena: há caminho a pé de um ponto a outro? */
  alcanca(de: Vec2, para: Vec2): boolean {
    const fim = acharCaminho(this.grade, de, para)?.at(-1);
    return fim !== undefined && dist(fim, para) < 1;
  }
}
