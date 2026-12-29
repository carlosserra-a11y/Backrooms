import { criarEntidade, type Entidade } from '../../entity/entidade';
import { caixa, temLinhaDeVisao, type Caixa } from '../../core/colisao';
import { ENTIDADE, PARTIDA } from '../../core/config';
import { faro, pressa } from '../../core/dia';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../../core/math';
import { unir } from '../../core/uniao';
import { acharCaminho, comprimentoCaminho, criarGrade, estaLivre, pontoLivreAleatorio, type Grade } from '../../core/nav';
import { medoAlvo, suavizarMedo } from '../../fear/medo';
import { criarJogador, mirarJogador, passoJogador, type Intencao, type Jogador } from '../../player/jogador';
import type { Acao, AndarSim, Esconderijo, Evento, FotoTirada, Objetivo, PaginaDoDiario } from '../tipos';
import { interativosDoAndar4, type Interativo } from './acoes';
import { ehLadoNovo, lerEstado4, TOTAL_DE_FOTOS, type EstadoAndar4 } from './estado';
import { CAIXAS_DELE, CAIXAS_FIXAS, chaoEm, LIMITES, PONTOS, PULAVEIS, quadrados, RAIO_DO_PILAR, tetoEm } from './layout';
import { estaPreso, estaVisto, passoPassageiro, type Olhar } from './passageiro';
import { nomeDoLado, objetivo4, PISTAS_4, TEXTOS_4, type Leitura } from './textos';

/** A partir destas distâncias ele sai pequeno demais, ou nem aparece, na foto. */
export const FOTO = { alcance: 13, aparece: 34, desvio: 0.5 } as const;
/** Encarar sem parar cansa as lâmpadas: elas avisam, caem por um instante e ele anda. */
export const LUZ = { aguenta: 11, avisa: 1.6, cai: 1, longe: 22, depoisDaFoto: 0.55, quedaDaFoto: 1.7 } as const;
/** Onde ele reaparece: nem em cima de você, nem do outro lado do shopping. */
const VOLTA = { perto: 13, longe: 34, tentativas: 90 } as const;
/** Um pouco além da borda da tela: ninguém o vê começar a andar. */
const FOLGA_DO_OLHAR = 0.07;
/** Metade do campo de visão enquanto o jogo não informa o da tela. */
const MEIO_PADRAO = 0.8;
/** Na carência ele não chega mais perto que isto. */
const RESPEITO = 5;
const CORPO = 0.3;
/** De quanto em quanto tempo se confere por onde dá para dar a volta, e a que distâncias dele. */
const PAUSA_DA_LEITURA = 0.2;
const RODEIO = { passo: 0.12, raios: [3, 5, 7.5] } as const;

const PILARES: readonly Esconderijo[] = quadrados('P').map((q) => ({ tipo: 'quina', pos: q.centro, raio: RAIO_DO_PILAR }));

/** Andar 4: ele só anda quando ninguém olha. Três fotos, de três lados, e ele não tem mais onde ficar. */
export class Andar4 implements AndarSim {
  readonly id = 'liminal';
  readonly tema = 'liminal' as const;
  readonly assinatura = { som: 'mala', legenda: TEXTOS_4.legendaMala, pausa: 3.4 } as const;
  readonly temCamera = true;
  readonly tetoBaixo = false;
  readonly grade: Grade = criarGrade(LIMITES, CAIXAS_FIXAS);
  readonly gradeDele: Grade = criarGrade(LIMITES, CAIXAS_DELE);
  jogador: Jogador;
  entidade: Entidade = criarEntidade(PONTOS.partida);
  medo = 0;
  hora = 0;
  parceiro: { pos: Vec2; vendo: boolean } | null = null;
  estado: EstadoAndar4;
  zona: 'fora' | 'fundos' = 'fora';
  /** Ele está na sua tela agora: não mexe um dedo. */
  visto = false;
  /** Quem o vê é este jogador, e não o parceiro. */
  vendo = false;
  /** Segundos de luz caída que ainda faltam. */
  apagado = 0;
  /** As lâmpadas estão falhando: vão cair. */
  falhando = false;

  private olhar: Pick<Olhar, 'meio'> & { recuo: Vec2 } = { meio: MEIO_PADRAO, recuo: v(0, 0) };
  private leitura: Leitura = 'nada';
  private releituraEm = 0;
  private encarado = 0;
  /** Contagem até a luz cair depois de uma foto boa; null = nenhuma. */
  private quedaEm: number | null = null;
  private pendentes: Evento[] = [];
  private avisou = false;
  private graca = 0;
  private surgeEm: number = PARTIDA.surgeAposSegundos;
  private comCorpo: { pos: Vec2; lista: readonly Caixa[] } | null = null;

  constructor(
    private readonly rng: () => number,
    salvo?: unknown,
  ) {
    this.estado = lerEstado4(salvo);
    this.zona = this.estado.achouFundos && !this.resolvido ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    if (this.resolvido) this.entidade = { ...this.entidade, modo: 'vencida' };
    else if (this.estado.entidadeAtiva) this.surgir([]);
  }

  get resolvido(): boolean { return this.estado.lados.length >= TOTAL_DE_FOTOS; }
  get lembranca(): boolean { return this.estado.lembranca; }
  get olho(): boolean { return this.estado.olho; }
  get aSalvo(): boolean { return this.zona === 'fundos'; }
  /** Imóvel não faz som. */
  get calada(): boolean { return this.visto || this.graca > 0; }
  private get ativa(): boolean { return this.entidade.modo !== 'ausente' && this.entidade.modo !== 'vencida'; }
  private get acordarEm(): Vec2 { return this.zona === 'fundos' ? PONTOS.chegadaFundos : PONTOS.nascimento; }

  /** Olhado, ele é um corpo no caminho: dá para contornar, não para atravessar. */
  caixas(): readonly Caixa[] {
    const { pos } = this.entidade;
    if (!this.ativa || dist(pos, this.jogador.pos) < 0.8) return CAIXAS_FIXAS;
    if (this.comCorpo?.pos !== pos) this.comCorpo = { pos, lista: [...CAIXAS_FIXAS, caixa(pos.x - CORPO, pos.z - CORPO, pos.x + CORPO, pos.z + CORPO, 1.5)] };
    return this.comCorpo.lista;
  }
  /** Cada foto de um lado novo conta, seja de quem for. */
  juntar(remoto: unknown): void {
    const [e, r] = [this.estado, lerEstado4(remoto)];
    const venceu = this.resolvido;
    this.estado = { ...e, lados: lerEstado4({ lados: [...e.lados, ...r.lados] }).lados, pistas: unir(e.pistas, r.pistas), lembranca: e.lembranca || r.lembranca, olho: e.olho || r.olho };
    if (!this.resolvido || venceu) return;
    this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [] };
    this.falhando = this.visto = this.vendo = false;
  }
  readonly pulaveis = PULAVEIS;
  chaoEm(p: Vec2): number { return chaoEm(p); }
  tetoEm(p: Vec2): number { return tetoEm(p) - 0.3; }
  mirar(yaw: number, pitch: number): void { this.jogador = mirarJogador(this.jogador, yaw, pitch); }
  objetivo(): Objetivo { return objetivo4(this.estado, this.zona, this.leitura); }
  /** A câmera do jogo conta de onde se vê e quanto cabe na tela: na 3ª pessoa vale o que aparece. */
  enxergarDe(pos: Vec2, meio: number): void {
    this.olhar = { recuo: v(pos.x - this.jogador.pos.x, pos.z - this.jogador.pos.z), meio };
  }

  atualizar(dt: number, intencao: Intencao): Evento[] {
    const eventos = this.pendentes;
    this.pendentes = [];
    if (!this.avisou) eventos.push({ tipo: 'mensagem', texto: this.resolvido ? TEXTOS_4.venceu : this.estado.lados.length ? TEXTOS_4.volta : TEXTOS_4.chegada });
    this.avisou = true;
    this.jogador = passoJogador(this.jogador, intencao, dt, this.caixas(), this.medo, { chao: chaoEm, pulaveis: PULAVEIS });
    this.graca = Math.max(0, this.graca - dt);
    if (!this.resolvido && this.entidade.modo === 'ausente' && (this.surgeEm -= dt) <= 0) this.surgir(eventos);
    this.cuidarDaLuz(dt, eventos);
    this.moverEntidade(dt, eventos);
    if ((this.releituraEm -= dt) <= 0) {
      this.releituraEm = PAUSA_DA_LEITURA;
      this.leitura = this.ler();
    }
    const longe = this.ativa && !this.aSalvo ? Math.max(dist(this.entidade.pos, this.jogador.pos) * 1.2, this.visto ? 9 : 0) : Infinity;
    this.medo = suavizarMedo(this.medo, medoAlvo(longe), dt);
    return eventos;
  }

  /** Longe, fora da sua vista e com caminho até você. */
  private lugarParaSurgir(): Vec2 {
    const { pos } = this.jogador;
    let reserva: Vec2 = PONTOS.partida;
    let maior = 0;
    for (let i = 0; i < VOLTA.tentativas; i++) {
      const p = pontoLivreAleatorio(this.gradeDele, this.rng);
      const reta = dist(p, pos);
      if (reta < VOLTA.perto || temLinhaDeVisao(pos, p, CAIXAS_FIXAS)) continue;
      const caminho = acharCaminho(this.gradeDele, p, this.aSalvo ? PONTOS.peDaEscada : pos) ?? acharCaminho(this.gradeDele, p, PONTOS.peDaEscada);
      if (!caminho) continue;
      if (comprimentoCaminho(p, caminho) <= VOLTA.longe) return p;
      if (reta > maior) [reserva, maior] = [p, reta];
    }
    return reserva;
  }

  private surgir(eventos: Evento[], pos = this.lugarParaSurgir()): void {
    this.entidade = { ...criarEntidade(pos), modo: 'rondando', yaw: yawPara(pos, this.jogador.pos) };
    this.graca = PARTIDA.graca;
    this.encarado = 0;
    this.estado.entidadeAtiva = true;
    eventos.push({ tipo: 'entidadeSurgiu' }, { tipo: 'legenda', texto: TEXTOS_4.legendaSurgiu, pos });
  }

  /** Quedas de luz: a que segue cada foto e a de quem encara tempo demais. Nunca some tudo. */
  private cuidarDaLuz(dt: number, eventos: Evento[]): void {
    this.apagado = Math.max(0, this.apagado - dt);
    if (!this.ativa || this.aSalvo) {
      this.falhando = false;
      return;
    }
    if (this.quedaEm !== null && (this.quedaEm -= dt) <= 0) {
      this.quedaEm = null;
      this.apagado = LUZ.quedaDaFoto;
      this.falhando = false;
      this.surgir([]);
      eventos.push({ tipo: 'som', nome: 'apagao' });
      return;
    }
    if (this.apagado > 0 || this.quedaEm !== null) return;
    const encara = this.vendo && this.graca <= 0 && dist(this.entidade.pos, this.jogador.pos) < LUZ.longe;
    this.encarado = Math.max(0, this.encarado + (encara ? dt : -dt * 2));
    // Perto do fim as lâmpadas cansam mais cedo.
    const aguenta = LUZ.aguenta / faro(this.hora);
    const falha = this.encarado > aguenta;
    if (falha && !this.falhando) eventos.push({ tipo: 'som', nome: 'zumbido' }, { tipo: 'legenda', texto: TEXTOS_4.legendaLuz });
    this.falhando = falha;
    if (this.encarado < aguenta + LUZ.avisa) return;
    this.encarado = 0;
    this.falhando = false;
    this.apagado = LUZ.cai;
    eventos.push({ tipo: 'som', nome: 'interruptor' });
  }

  private olharAgora(): Olhar {
    const { pos, yaw } = this.jogador;
    return { pos: v(pos.x + this.olhar.recuo.x, pos.z + this.olhar.recuo.z), yaw, meio: this.olhar.meio + FOLGA_DO_OLHAR };
  }

  private moverEntidade(dt: number, eventos: Evento[]): void {
    this.vendo = this.ativa && !this.aSalvo && this.apagado <= 0 && estaVisto(this.olharAgora(), this.entidade.pos, CAIXAS_FIXAS);
    // Basta um dos dois olhar para ele ficar parado.
    this.visto = this.vendo || (this.ativa && this.parceiro?.vendo === true);
    if (!this.ativa || this.aSalvo || this.visto) return;
    const { pos } = this.jogador;
    if (this.graca > 0 && dist(this.entidade.pos, pos) < RESPEITO) return;
    this.entidade = passoPassageiro(
      this.entidade,
      { jogador: pos, caixas: CAIXAS_DELE, grade: this.gradeDele, reserva: PONTOS.peDaEscada, fatorVelocidade: (this.estado.capturas >= PARTIDA.capturasParaDica ? PARTIDA.fatorAposDica : 1) * pressa(this.hora) },
      dt,
    );
    if (estaPreso(this.entidade)) this.entidade = { ...criarEntidade(this.lugarParaSurgir()), modo: 'rondando' };
    const alcanca = dist(this.entidade.pos, pos) < ENTIDADE.alcanceCaptura && this.jogador.altura < 0.9 && temLinhaDeVisao(this.entidade.pos, pos, CAIXAS_FIXAS);
    if (alcanca && this.graca <= 0) this.capturar(eventos);
  }

  private capturar(eventos: Evento[]): void {
    this.estado.capturas++;
    this.zona = this.estado.achouFundos ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.acordarEm);
    this.apagado = 0;
    this.quedaEm = null;
    this.surgir([]);
    this.medo = 0;
    eventos.push({ tipo: 'capturado' }, { tipo: 'salvar' });
    if (this.estado.capturas !== PARTIDA.capturasParaDica) return;
    eventos.push(
      { tipo: 'som', nome: 'telefone', pos: PONTOS.telefone },
      { tipo: 'legenda', texto: TEXTOS_4.legendaTelefone },
      { tipo: 'mensagem', texto: TEXTOS_4.dicaDisponivel },
    );
  }

  /** De que lado do mundo ele está sendo visto: 0 = do sul, crescendo para o leste. Não depende de para onde ele olha. */
  private ladoAtual(): number {
    const [e, j] = [this.entidade.pos, this.jogador.pos];
    return Math.atan2(j.x - e.x, j.z - e.z);
  }

  /** Está no quadro da câmera, sem nada na frente? */
  private noQuadro(alcance: number): boolean {
    const { pos, yaw, pitch } = this.jogador;
    const e = this.entidade.pos;
    return this.ativa && !this.aSalvo && this.apagado <= 0 && dist(pos, e) <= alcance && Math.abs(pitch) < 0.7 &&
      Math.abs(diferencaAngular(yaw, yawPara(pos, e))) < FOTO.desvio && temLinhaDeVisao(pos, e, CAIXAS_FIXAS);
  }

  private ler(): Leitura {
    if (!this.noQuadro(FOTO.aparece)) return 'nada';
    const lado = this.ladoAtual();
    if (ehLadoNovo(this.estado.lados, lado)) return dist(this.jogador.pos, this.entidade.pos) > FOTO.alcance ? 'longe' : 'novo';
    // O caminho mais curto até um lado que ainda não foi fotografado.
    for (let giro = RODEIO.passo; giro < Math.PI; giro += RODEIO.passo) {
      if (this.cabeAlguem(lado + giro)) return 'direita';
      if (this.cabeAlguem(lado - giro)) return 'esquerda';
    }
    return 'encostado';
  }

  /** Desse lado dele há um lugar de pé, à vista e ainda não fotografado? */
  private cabeAlguem(lado: number): boolean {
    if (!ehLadoNovo(this.estado.lados, lado)) return false;
    const e = this.entidade.pos;
    return RODEIO.raios.some((r) => {
      const p = v(e.x + Math.sin(lado) * r, e.z + Math.cos(lado) * r);
      return estaLivre(this.grade, p) && temLinhaDeVisao(e, p, CAIXAS_FIXAS);
    });
  }

  fotografar(): FotoTirada {
    if (this.aSalvo) return { aviso: null };
    if (this.jogador.pitch > 0.45 && dist(this.jogador.pos, PONTOS.olho) < 9) {
      this.estado.olho = true;
      return { aviso: TEXTOS_4.fotoDoOlho };
    }
    const leitura = this.ler();
    // Enquanto a luz não cai, a mesma pose não vale outra foto.
    if (leitura === 'nada' || this.quedaEm !== null) return { aviso: null };
    if (leitura === 'longe') return { aviso: TEXTOS_4.longe };
    if (leitura === 'encostado') return { aviso: TEXTOS_4.encostado };
    if (leitura !== 'novo') return { aviso: TEXTOS_4.repetida(leitura.toUpperCase()) };
    const lado = this.ladoAtual();
    this.estado.lados = [...this.estado.lados, lado];
    if (this.resolvido) {
      this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [] };
      this.falhando = this.visto = false;
      this.leitura = 'nada';
      this.pendentes.push({ tipo: 'resolvido' }, { tipo: 'som', nome: 'vitoria' }, { tipo: 'salvar' });
      return { aviso: TEXTOS_4.venceu };
    }
    this.quedaEm = LUZ.depoisDaFoto;
    return { aviso: TEXTOS_4.foto(nomeDoLado(lado), TOTAL_DE_FOTOS - this.estado.lados.length) };
  }

  irPara(zona: 'fora' | 'fundos'): Evento[] {
    const chegando = zona === 'fundos';
    this.zona = zona;
    this.estado.achouFundos ||= chegando;
    const pos = chegando ? PONTOS.chegadaFundos : v(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z + 1);
    this.jogador = { ...this.jogador, pos, yaw: chegando ? 0 : Math.PI, pitch: 0, altura: chaoEm(pos), noAr: false };
    if (!chegando) this.graca = PARTIDA.graca;
    const eventos: Evento[] = [{ tipo: 'som', nome: 'porta' }];
    if (chegando) eventos.push({ tipo: 'mensagem', texto: TEXTOS_4.fundos }, { tipo: 'salvar' });
    return eventos;
  }

  private interativoPerto(): Interativo | null {
    let melhor: Interativo | null = null;
    let menor = Infinity;
    for (const item of interativosDoAndar4(this)) {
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
  esconderijos(): readonly Esconderijo[] { return this.aSalvo ? [] : PILARES; }
  salvar(): EstadoAndar4 { return structuredClone(this.estado); }

  /** Saída de emergência do menu: volta à chegada sem perder nada. */
  destravar(): Evento[] {
    this.zona = 'fora';
    this.jogador = criarJogador(PONTOS.nascimento);
    if (this.ativa) this.surgir([]);
    return [];
  }

  diario(): PaginaDoDiario {
    return {
      pistas: PISTAS_4.map((texto, i) => (this.estado.pistas.includes(i) ? texto : null)),
      achados: { titulo: 'Fotos do Passageiro', frases: this.estado.lados.map((l) => `Lado ${nomeDoLado(l)}`), vazio: 'Nenhuma ainda.' },
      lembranca: this.lembranca ? 'o bilhete só de ida' : null,
    };
  }

  /** Para os testes: há caminho a pé de um ponto a outro? */
  alcanca(de: Vec2, para: Vec2): boolean {
    const fim = acharCaminho(this.grade, de, para)?.at(-1);
    return fim !== undefined && dist(fim, para) < 1;
  }
}
