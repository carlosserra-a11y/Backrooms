import { caixa, temLinhaDeVisao, type Caixa } from '../../core/colisao';
import { PARTIDA } from '../../core/config';
import { faro, pressa } from '../../core/dia';
import { diferencaAngular, dist, limitar, v, yawPara, type Vec2 } from '../../core/math';
import { unir } from '../../core/uniao';
import { acharCaminho, comprimentoCaminho, criarGrade, type Grade } from '../../core/nav';
import { capturou, criarEntidade, passoEntidade, type ContextoEntidade, type Entidade } from '../../entity/entidade';
import { medoAlvo, suavizarMedo } from '../../fear/medo';
import { criarJogador, mirarJogador, passoJogador, type Intencao, type Jogador } from '../../player/jogador';
import type { Acao, AndarSim, Esconderijo, Evento, FotoTirada, Objetivo, PaginaDoDiario } from '../tipos';
import { interativosDoAndar2, type Interativo } from './acoes';
import { horaDoDisjuntor, horaEscrita, lerEstado2, sortearOrdem, type EstadoAndar2 } from './estado';
import { BURACO, CAIXAS_FIXAS, letraDoPonto, LIMITES, PONTOS, PULAVEIS, quadrados, setorDe } from './layout';
import { ritmoDaPresenca } from './luz';
import { RECADOS } from './recados';
import { objetivoNaTela, primeiraFala, PISTAS_2, TEXTOS_2 } from './textos';

const PILARES: readonly Esconderijo[] = quadrados('P').map(({ centro }) => ({ tipo: 'quina', pos: centro, raio: 0.4 }));
const GRADE = criarGrade(LIMITES, CAIXAS_FIXAS);

/** Setor apagado vira parede só para a entidade; baixa, para não tapar a visão. */
const { minX, maxX, minZ, maxZ } = LIMITES;
const AREAS: readonly Caixa[] = [
  caixa(minX, minZ, 0, 1, 0.1), caixa(minX, 1, maxX, maxZ, 0.1), caixa(0, minZ, maxX, 1, 0.1),
];

/** Daqui para cima O Zumbido existe: vê, persegue e captura. */
export const PRESENCA_PLENA = 0.5;
/** Segundos existindo antes de poder capturar: ninguém é pego por algo que acabou de surgir. */
const TEMPO_DE_REACAO = 1.2;
const LENTO = 0.6;
/** Ao notar você ele para, encara e grita antes de correr: é o aviso para fugir. */
const ENCARA_POR = 1.1;
const PAUSA_DO_GRITO = 14;
/** De quão longe se lê a hora de um relógio parado. */
const VE_O_RELOGIO = 4;
const DURACAO_DA_ATRACAO = 30;
const ALCANCE_DO_OLHO = 3;
const PITCH_DO_OLHO = 0.45;
const CENTRO_DO_BURACO = v((BURACO.minX + BURACO.maxX) / 2, (BURACO.minZ + BURACO.maxZ) / 2);

/** Toda a simulação do andar 2, sem nada de tela: testável e determinística. */
export class Andar2 implements AndarSim {
  readonly id = 'backroom';
  readonly tema = 'backroom';
  readonly assinatura = { som: 'zumbido', legenda: 'zumbido elétrico', pausa: 4.5 } as const;
  readonly temCamera = true;
  jogador: Jogador;
  entidade: Entidade = criarEntidade(PONTOS.surgimentos[0]);
  medo = 0;
  hora = 0;
  parceiro: { pos: Vec2; vendo: boolean } | null = null;
  /** Segundos de andar: a mesma conta para a luz da cena e das regras. */
  relogio = 0;
  /** 0 a 1: o quanto O Zumbido existe agora (só onde a luz falha). */
  presenca = 0;
  estado: EstadoAndar2;
  zona: 'fora' | 'fundos' = 'fora';

  private avisou = false;
  private graca = 0;
  private surgeEm: number = PARTIDA.surgeAposSegundos;
  private existindo = 0;
  private legendaEm = 0;
  private atracao: { ponto: Vec2; resta: number } | null = null;
  private encarando = 0;
  private proximoGrito = 0;
  private distancia = Infinity;
  private medirEm = 0;
  private energia: { chave: number; apagados: readonly boolean[]; caixas: readonly Caixa[]; grade: Grade } | null = null;

  constructor(
    private readonly rng: () => number,
    salvo?: unknown,
  ) {
    this.estado = lerEstado2(salvo);
    if (!this.estado.ordem.length) this.estado.ordem = sortearOrdem(rng);
    this.zona = this.estado.achouFundos ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    if (this.resolvido) this.entidade = { ...this.entidade, modo: 'vencida' };
    else if (this.estado.entidadeAtiva) this.surgir([]);
  }

  get resolvido(): boolean { return this.estado.resolvido; }
  get lembranca(): boolean { return this.estado.lembranca; }
  get olho(): boolean { return this.estado.olho; }
  get tetoBaixo(): boolean { return true; }
  /** Sob o forro rebaixado as vigas ficam a 2 m. */
  tetoEm(p: Vec2): number { return letraDoPonto(p) === 'b' ? 1.95 : 2.7; }
  get aSalvo(): boolean { return this.zona === 'fundos'; }
  /** Setores já sem luz: a cena e a lanterna leem daqui. */
  get apagados(): readonly boolean[] { return this.rede().apagados; }
  get noBreu(): boolean { return this.zona === 'fora' && this.noEscuro(this.jogador.pos); }
  objetivo(): Objetivo { return objetivoNaTela(this.estado, this.zona, this.apagados); }
  /** Por onde o jogador anda. */
  get grade(): Grade { return GRADE; }
  private get acordarEm(): Vec2 { return this.estado.achouFundos ? PONTOS.chegadaFundos : PONTOS.nascimento; }

  /** O que muda com a energia, refeito só quando um disjuntor muda. */
  private rede() {
    const { ordem, desligados } = this.estado;
    const chave = ordem.reduce((n, d) => n * 10 + d, desligados + 1);
    if (this.energia?.chave !== chave) {
      const apagados = [0, 1, 2].map((s) => ordem.indexOf(s) < desligados);
      const caixas = [...CAIXAS_FIXAS, ...AREAS.filter((_, s) => apagados[s])];
      this.energia = { chave, apagados, caixas, grade: criarGrade(LIMITES, caixas) };
    }
    return this.energia;
  }

  private noEscuro(p: Vec2): boolean { return this.apagados[setorDe(p)] === true; }

  /** Fundos, carência ou setor sem eletricidade: O Zumbido não alcança. */
  private get protegido(): boolean {
    return this.aSalvo || this.graca > 0 || this.noEscuro(this.jogador.pos);
  }

  juntar(remoto: unknown): void {
    const [e, r] = [this.estado, lerEstado2(remoto)];
    const venceu = this.resolvido;
    this.estado = { ...e, relogios: unir(e.relogios, r.relogios), pistas: unir(e.pistas, r.pistas), recados: unir(e.recados, r.recados), lembranca: e.lembranca || r.lembranca, olho: e.olho || r.olho, viuMonitor: e.viuMonitor || r.viuMonitor, resolvido: e.resolvido || r.resolvido, desligados: r.resolvido ? 3 : e.desligados };
    if (this.resolvido && !venceu) this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [] };
  }
  /** Errar um disjuntor zera a conta: não dá para somar, vale a mais nova. */
  vivo(): unknown { return this.estado.desligados; }
  porVivo(remoto: unknown): void { this.estado.desligados = lerEstado2({ ordem: this.estado.ordem, desligados: remoto }).desligados; }

  caixas(): readonly Caixa[] { return CAIXAS_FIXAS; }
  readonly pulaveis = PULAVEIS;
  mirar(yaw: number, pitch: number): void { this.jogador = mirarJogador(this.jogador, yaw, pitch); }

  atualizar(dt: number, intencao: Intencao): Evento[] {
    const eventos: Evento[] = [];
    if (!this.avisou) eventos.push({ tipo: 'mensagem', texto: primeiraFala(this.estado) });
    this.avisou = true;
    this.relogio += dt;
    this.jogador = passoJogador(this.jogador, intencao, dt, this.caixas(), this.medo, { pulaveis: PULAVEIS });
    this.graca = Math.max(0, this.graca - dt);
    this.olharRelogios(eventos);
    this.contarSurgimento(dt, eventos);
    this.atualizarPresenca(dt, eventos);
    this.moverEntidade(dt, eventos);
    this.atualizarMedo(dt);
    return eventos;
  }

  /** Chegar perto e olhar já basta para anotar a hora no Diário. */
  private olharRelogios(eventos: Evento[]): void {
    if (this.aSalvo || this.resolvido || this.estado.relogios.length === 3) return;
    const { pos, yaw } = this.jogador;
    PONTOS.relogios.forEach((r, i) => {
      if (this.estado.relogios.includes(i) || dist(pos, r) > VE_O_RELOGIO) return;
      if (Math.abs(diferencaAngular(yaw, yawPara(pos, r))) > 0.8) return;
      // Mira um palmo antes da parede: a face dela não pode contar como obstáculo.
      const diante = v(r.x, r.z - Math.sign(r.z) * 0.15);
      if (!temLinhaDeVisao(pos, diante, CAIXAS_FIXAS)) return;
      this.estado.relogios = [...this.estado.relogios, i].sort((a, b) => a - b);
      const hora = horaEscrita(horaDoDisjuntor(this.estado.ordem, i));
      eventos.push({ tipo: 'som', nome: 'pegar' }, { tipo: 'mensagem', texto: TEXTOS_2.viuRelogio(i, hora, this.estado.relogios.length) }, { tipo: 'salvar' });
    });
  }

  private contarSurgimento(dt: number, eventos: Evento[]): void {
    if (this.resolvido || this.entidade.modo !== 'ausente') return;
    this.surgeEm -= dt;
    if (this.surgeEm <= 0) this.surgir(eventos);
  }

  /** O ponto com luz mais distante do jogador (ou da porta por onde ele vai sair). */
  private pontoLonge(): Vec2 {
    const de = this.aSalvo ? PONTOS.portaAmarela : this.jogador.pos;
    const acesos = PONTOS.surgimentos.filter((p) => !this.noEscuro(p));
    return acesos.reduce<Vec2>((a, b) => (dist(b, de) > dist(a, de) ? b : a), acesos[0] ?? PONTOS.surgimentos[0]);
  }

  private porLonge(): void {
    this.entidade = { ...criarEntidade(this.pontoLonge()), modo: 'rondando' };
    this.presenca = 0;
    this.existindo = 0;
    this.encarando = 0;
    this.atracao = null;
    this.distancia = Infinity;
    this.medirEm = 0;
  }

  private surgir(eventos: Evento[]): void {
    this.porLonge();
    this.graca = PARTIDA.graca;
    this.estado.entidadeAtiva = true;
    eventos.push({ tipo: 'entidadeSurgiu' }, { tipo: 'legenda', texto: TEXTOS_2.legendaSurgiu, pos: this.entidade.pos });
  }

  private atualizarPresenca(dt: number, eventos: Evento[]): void {
    const { modo, pos } = this.entidade;
    const ativa = modo !== 'ausente' && modo !== 'vencida';
    // Caçando, ele leva a falha junto e não some no meio do caminho.
    const caca = modo === 'perseguindo' ? 2 : ritmoDaPresenca(pos, this.relogio, this.apagados);
    const ritmo = ativa && !this.noEscuro(pos) ? caca : -1.5;
    this.presenca = limitar(this.presenca + ritmo * dt, 0, 1);
    this.legendaEm -= dt;
    const antes = this.existindo;
    this.existindo = this.presenca >= PRESENCA_PLENA ? antes + dt : 0;
    const apareceuPerto = antes === 0 && this.existindo > 0 && !this.protegido && dist(pos, this.jogador.pos) < 15;
    if (!apareceuPerto || this.legendaEm > 0) return;
    this.legendaEm = 8;
    eventos.push({ tipo: 'legenda', texto: TEXTOS_2.legendaPerto, pos });
  }

  private contexto(): ContextoEntidade {
    const existe = this.existindo > 0;
    const { caixas, grade } = this.rede();
    const ponto = this.atracao?.ponto;
    const cansada = this.estado.capturas >= PARTIDA.capturasParaDica ? PARTIDA.fatorAposDica : 1;
    return {
      jogador: this.jogador,
      caixas,
      grade,
      rng: this.rng,
      // Quem não existe não vê nem ouve: só vagueia.
      protegido: this.protegido || !existe,
      isca: ponto ? { ponto, area: caixa(ponto.x - 1, ponto.z - 1, ponto.x + 1, ponto.z + 1) } : null,
      fatorVelocidade: this.encarando > 0 ? 0.02 : (existe || ponto ? 1 : LENTO) * cansada * pressa(this.hora),
      faro: faro(this.hora),
    };
  }

  private moverEntidade(dt: number, eventos: Evento[]): void {
    const { modo } = this.entidade;
    if (modo === 'ausente' || modo === 'vencida') return;
    if (this.atracao && (this.atracao.resta -= dt) <= 0) this.atracao = null;
    const contexto = this.contexto();
    this.encarando = Math.max(0, this.encarando - dt);
    this.proximoGrito -= dt;
    this.entidade = passoEntidade(this.entidade, contexto, dt);
    if (modo !== 'perseguindo' && this.entidade.modo === 'perseguindo' && this.proximoGrito <= 0) this.gritar(eventos);
    const podePegar = !this.protegido && this.existindo > TEMPO_DE_REACAO && this.encarando <= 0;
    if (podePegar && capturou(this.entidade, this.jogador.pos, contexto.caixas)) this.capturar(eventos);
  }

  private gritar(eventos: Evento[]): void {
    const { pos } = this.entidade;
    this.encarando = ENCARA_POR;
    this.proximoGrito = PAUSA_DO_GRITO;
    eventos.push({ tipo: 'som', nome: 'guincho', pos }, { tipo: 'legenda', texto: TEXTOS_2.legendaGrito, pos });
  }

  private capturar(eventos: Evento[]): void {
    this.estado.capturas++;
    this.zona = this.estado.achouFundos ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    this.porLonge();
    this.graca = PARTIDA.graca;
    this.medo = 0;
    eventos.push({ tipo: 'capturado' }, { tipo: 'salvar' });
    if (this.estado.capturas !== PARTIDA.capturasParaDica) return;
    eventos.push(
      { tipo: 'som', nome: 'telefone', pos: PONTOS.telefone },
      { tipo: 'legenda', texto: TEXTOS_2.legendaTelefone },
      { tipo: 'mensagem', texto: TEXTOS_2.dicaDisponivel },
    );
  }

  private atualizarMedo(dt: number): void {
    const { modo, pos } = this.entidade;
    const ameaca = modo !== 'ausente' && modo !== 'vencida' && !this.aSalvo && !this.noEscuro(this.jogador.pos);
    this.medirEm -= dt;
    if (!ameaca) this.distancia = Infinity;
    else if (this.medirEm <= 0) {
      const caminho = acharCaminho(this.rede().grade, pos, this.jogador.pos);
      this.distancia = caminho ? comprimentoCaminho(pos, caminho) : dist(pos, this.jogador.pos) * 1.5;
      this.medirEm = 0.4;
    }
    // Invisível ela ainda incomoda, mas o pavor vem quando existe.
    this.medo = suavizarMedo(this.medo, medoAlvo(this.distancia) * (0.35 + 0.65 * this.presenca), dt);
  }

  /** Desliga um disjuntor. Na ordem errada, tudo religa e O Zumbido vem ver. */
  desligar(indice: number): Evento[] {
    if (this.resolvido || this.apagados[indice]) return [];
    const eventos: Evento[] = [];
    if (this.entidade.modo === 'ausente') this.surgir(eventos);
    if (this.estado.ordem[this.estado.desligados] !== indice) return [...eventos, ...this.errar(indice)];
    this.estado.desligados++;
    this.atracao = null;
    eventos.push({ tipo: 'som', nome: 'disjuntor', pos: PONTOS.disjuntores[indice]! });
    if (this.estado.desligados === 3) return [...eventos, ...this.vencer()];
    if (this.noEscuro(this.entidade.pos)) this.porLonge();
    const texto = this.estado.desligados === 2 ? TEXTOS_2.segundo(indice) : TEXTOS_2.desligou(indice);
    return [...eventos, { tipo: 'mensagem', texto }, { tipo: 'salvar' }];
  }

  private errar(indice: number): Evento[] {
    const pos = PONTOS.disjuntores[indice]!;
    this.estado.desligados = 0;
    this.atracao = { ponto: quadrados(String(indice + 1))[0]!.centro, resta: DURACAO_DA_ATRACAO };
    this.entidade = { ...this.entidade, esperaIsca: 0 };
    return [
      { tipo: 'som', nome: 'erro', pos },
      { tipo: 'legenda', texto: TEXTOS_2.legendaErro },
      { tipo: 'mensagem', texto: TEXTOS_2.errou },
      { tipo: 'salvar' },
    ];
  }

  private vencer(): Evento[] {
    this.estado.resolvido = true;
    this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [] };
    return [
      { tipo: 'som', nome: 'apagao' },
      { tipo: 'legenda', texto: TEXTOS_2.legendaApagao },
      { tipo: 'mensagem', texto: TEXTOS_2.venceu },
      { tipo: 'resolvido' },
      { tipo: 'salvar' },
    ];
  }

  irPara(zona: 'fora' | 'fundos'): Evento[] {
    this.zona = zona;
    const chegando = zona === 'fundos';
    this.estado.achouFundos ||= chegando;
    if (!chegando) this.graca = PARTIDA.graca;
    const pos = chegando ? PONTOS.chegadaFundos : v(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z - 1);
    this.jogador = { ...this.jogador, pos, yaw: 0, pitch: 0 };
    const eventos: Evento[] = [{ tipo: 'som', nome: 'porta' }];
    if (chegando) eventos.push({ tipo: 'mensagem', texto: TEXTOS_2.fundos }, { tipo: 'salvar' });
    return eventos;
  }

  private interativoPerto(): Interativo | null {
    let melhor: Interativo | null = null;
    let menor = Infinity;
    for (const item of interativosDoAndar2(this)) {
      const d = dist(this.jogador.pos, item.ponto);
      if (d <= item.raio && d < menor) [melhor, menor] = [item, d];
    }
    return melhor;
  }

  acaoDisponivel(): Acao | null {
    const item = this.interativoPerto();
    return item && { id: item.id, rotulo: item.rotulo };
  }
  interagir(): Evento[] { return this.interativoPerto()?.usar() ?? []; }
  esconderijos(): readonly Esconderijo[] { return this.aSalvo ? [] : PILARES; }
  salvar(): EstadoAndar2 { return structuredClone(this.estado); }

  /** Saída de emergência do menu: volta à chegada sem perder nada. */
  destravar(): Evento[] {
    this.zona = 'fora';
    this.jogador = criarJogador(PONTOS.nascimento);
    this.graca = PARTIDA.graca;
    return [];
  }

  fotografar(): FotoTirada {
    if (this.aSalvo) return { aviso: null };
    if (this.ceuNoQuadro()) {
      this.estado.olho = true;
      return { aviso: TEXTOS_2.fotoDoOlho };
    }
    return { aviso: this.zumbidoNoQuadro() ? TEXTOS_2.fotoDoZumbido : null };
  }

  /** O céu só aparece pela abertura do forro, em cima do buraco. */
  private ceuNoQuadro(): boolean {
    const { pos, yaw, pitch } = this.jogador;
    const dx = Math.max(BURACO.minX - pos.x, 0, pos.x - BURACO.maxX);
    const dz = Math.max(BURACO.minZ - pos.z, 0, pos.z - BURACO.maxZ);
    return (
      pitch > PITCH_DO_OLHO &&
      Math.hypot(dx, dz) < ALCANCE_DO_OLHO &&
      Math.abs(diferencaAngular(yaw, yawPara(pos, CENTRO_DO_BURACO))) < 1 &&
      temLinhaDeVisao(pos, CENTRO_DO_BURACO, CAIXAS_FIXAS)
    );
  }

  private zumbidoNoQuadro(): boolean {
    const { pos, yaw, pitch } = this.jogador;
    const e = this.entidade;
    return (
      e.modo !== 'ausente' && e.modo !== 'vencida' &&
      this.presenca >= PRESENCA_PLENA &&
      dist(pos, e.pos) < 25 &&
      Math.abs(pitch) < 0.6 &&
      Math.abs(diferencaAngular(yaw, yawPara(pos, e.pos))) < 0.5 &&
      temLinhaDeVisao(pos, e.pos, CAIXAS_FIXAS)
    );
  }

  diario(): PaginaDoDiario {
    const { pistas, recados, viuMonitor, relogios, ordem } = this.estado;
    const lidos = recados.map((i) => RECADOS[i]!.texto);
    return {
      pistas: PISTAS_2.map((texto, i) => (pistas.includes(i) ? texto : null)),
      achados: {
        titulo: 'Anotações e recados',
        frases: [
          ...(viuMonitor ? [TEXTOS_2.monitor] : []),
          ...relogios.map((i) => TEXTOS_2.relogioNoDiario(i, horaEscrita(horaDoDisjuntor(ordem, i)))),
          ...lidos,
        ],
        vazio: 'Nenhum ainda. Olhe as paredes.',
      },
      lembranca: this.lembranca ? 'a etiqueta de preço' : null,
    };
  }
}
