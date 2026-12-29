import type { Caixa } from '../../core/colisao';
import { PARTIDA } from '../../core/config';
import { faro, pressa } from '../../core/dia';
import { dist, v, type Vec2 } from '../../core/math';
import { unir } from '../../core/uniao';
import { acharCaminho, comprimentoCaminho, criarGrade, type Grade } from '../../core/nav';
import { capturou, criarEntidade, passoEntidade, type ContextoEntidade, type Entidade } from '../../entity/entidade';
import { medoAlvo, suavizarMedo } from '../../fear/medo';
import { comecarTravessia, criarJogador, mirarJogador, passoJogador, type Intencao, type Jogador } from '../../player/jogador';
import { DESENHOS, PISTAS, TEXTOS } from '../../textos';
import type { Acao, AndarSim, Esconderijo, Evento, FotoTirada, Fresta, Objetivo, PaginaDoDiario } from '../tipos';
import { interativosDoAndar1, recadoDoAndar1, type Interativo } from './acoes';
import { objetivo1 } from './objetivo';
import { CASAS, dentroDe, naSoleira, pontosDaCasa, portaDe } from './casas';
import { fotografar, type Foto } from './foto';
import { ARVORES, CAIXAS_FIXAS, CASA, dentroDaCasa, LIMITES, PONTOS, PORTA_DA_CASA, PORTAO_FECHADO, PULAVEIS } from './layout';
import { fraseDoRecado, RECADOS, type IdDeRecado } from './recados';
import { lerEstado, type EstadoAndar1, type Zona } from './estado';

const TRONCOS: readonly Esconderijo[] = ARVORES.map(({ x, z, tamanho }) => ({ tipo: 'quina', pos: v(x, z), raio: 0.25 * tamanho }));

/** Toda a simulação do andar 1, sem nada de tela: testável e determinística. */
export class Andar1 implements AndarSim {
  readonly id = 'dreamcore';
  readonly tema = 'dreamcore';
  readonly assinatura = { som: 'batidasLonge', legenda: TEXTOS.legendaBatidas, pausa: 4.5 } as const;
  /** Porta que um vulto está abrindo: só a cena usa. */
  fresta: Fresta | null = null;
  jogador: Jogador;
  entidade: Entidade = criarEntidade(PONTOS.surgimentos[0]);
  medo = 0;
  hora = 0;
  parceiro: { pos: Vec2; vendo: boolean } | null = null;
  zona: Zona = 'fora';
  temCamera: boolean;
  luzes: boolean[];
  pistas: number[];
  lembranca: boolean;
  achouFundos: boolean;
  capturas: number;
  olho: boolean;
  portaAberta = true;
  resolvido = false;
  /** Só o menu liga: céu de pesadelo. */
  noite = 0;
  /** Portas das outras casas: abertas ou fechadas. */
  portas: boolean[] = CASAS.map(() => false);
  desenhos: number[];
  recados: IdDeRecado[];
  private proximaBatida = 0;
  private encarando = 0;
  private proximoGrito = 0;

  private graca = 0;
  /** Espera a tela clarear antes de dizer o que fazer. */
  private objetivoEm = 1;
  private surgeEm: number = PARTIDA.surgeAposSegundos;
  private distancia = Infinity;
  private medirEm = 0;
  private gradeEmCache: { chave: string; grade: Grade } | null = null;

  constructor(
    private readonly rng: () => number,
    salvo?: unknown,
  ) {
    const estado = lerEstado(salvo);
    this.temCamera = estado.temCamera;
    this.luzes = [...estado.luzes];
    this.pistas = [...estado.pistas];
    this.lembranca = estado.lembranca;
    this.achouFundos = estado.achouFundos;
    this.capturas = estado.capturas;
    this.olho = estado.olho;
    this.desenhos = [...estado.desenhos];
    this.recados = [...estado.recados];
    this.zona = estado.temCamera && estado.achouFundos ? 'fundos' : 'fora';
    const inicio = this.zona === 'fundos' ? PONTOS.chegadaFundos : estado.temCamera ? PONTOS.entrada : PONTOS.nascimento;
    this.jogador = criarJogador(inicio);
    if (estado.resolvido) this.manterVitoria();
    else if (estado.entidadeAtiva) this.surgir([]);
  }

  private manterVitoria(): void {
    this.resolvido = true;
    this.portaAberta = false;
    this.entidade = { ...criarEntidade(PONTOS.centroCasa), modo: 'vencida' };
  }

  objetivo(): Objetivo {
    return objetivo1(this);
  }

  get aSalvo(): boolean {
    return this.zona === 'fundos';
  }

  /** Dentro da casa e nos fundos a câmera não pode subir acima do teto. */
  get tetoBaixo(): boolean {
    const emCasa = dentroDaCasa(this.jogador.pos) || CASAS.some((c) => dentroDe(c, this.jogador.pos));
    return this.zona === 'fundos' || emCasa;
  }

  /** Do lado de fora da porta fechada atrás da qual o jogador está. */
  private esconderijo(): Vec2 | null {
    if (this.zona !== 'fora' || this.graca > 0) return null;
    if (!this.portaAberta && dentroDaCasa(this.jogador.pos)) return PONTOS.portaCasa;
    const casa = CASAS.find((c, i) => !this.portas[i] && dentroDe(c, this.jogador.pos));
    return casa ? pontosDaCasa(casa).frente : null;
  }

  private dentroDeCasaFechada(p: Vec2): boolean {
    return (!this.portaAberta && dentroDaCasa(p)) || CASAS.some((c, i) => !this.portas[i] && dentroDe(c, p));
  }

  /** Saída de emergência do menu: volta à entrada sem contar como descoberta. */
  destravar(): Evento[] {
    this.zona = 'fora';
    this.jogador = criarJogador(this.temCamera ? PONTOS.entrada : PONTOS.nascimento);
    this.graca = PARTIDA.graca;
    return [];
  }

  salvar(): EstadoAndar1 {
    return {
      temCamera: this.temCamera,
      luzes: [...this.luzes],
      pistas: [...this.pistas],
      lembranca: this.lembranca,
      achouFundos: this.achouFundos,
      capturas: this.capturas,
      olho: this.olho,
      entidadeAtiva: this.entidade.modo !== 'ausente',
      resolvido: this.resolvido,
      desenhos: [...this.desenhos],
      recados: [...this.recados],
    };
  }

  juntar(remoto: unknown): void {
    const r = lerEstado(remoto);
    this.temCamera ||= r.temCamera;
    this.luzes = this.luzes.map((acesa, i) => acesa || r.luzes[i] === true);
    this.pistas = unir(this.pistas, r.pistas);
    this.desenhos = unir(this.desenhos, r.desenhos);
    this.recados = RECADOS.map((x) => x.id).filter((id) => this.recados.includes(id) || r.recados.includes(id));
    this.lembranca ||= r.lembranca;
    this.olho ||= r.olho;
    if (r.resolvido && !this.resolvido) this.manterVitoria();
  }

  vivo(): unknown {
    return { casa: this.portaAberta, portas: this.portas };
  }

  /** Porta fechada pelo parceiro não prende quem está na soleira: fica aberta aqui e lá. */
  porVivo(remoto: unknown): void {
    const o = (remoto && typeof remoto === 'object' ? remoto : {}) as { casa?: unknown; portas?: unknown };
    if (typeof o.casa === 'boolean' && (o.casa || !naPorta(this.jogador.pos))) this.portaAberta = o.casa;
    if (!Array.isArray(o.portas)) return;
    const portas = o.portas as unknown[];
    this.portas = this.portas.map((aberta, i) => (portas[i] === true || (portas[i] === false && !naSoleira(CASAS[i]!, this.jogador.pos)) ? portas[i] === true : aberta));
  }

  caixas(): readonly Caixa[] {
    const extras = [
      ...(this.temCamera ? [] : [PORTAO_FECHADO]),
      ...(this.portaAberta ? [] : [PORTA_DA_CASA]),
      ...CASAS.filter((_, i) => !this.portas[i]).map(portaDe),
    ];
    return extras.length ? [...CAIXAS_FIXAS, ...extras] : CAIXAS_FIXAS;
  }

  /** Grade de caminhos, refeita só quando o portão ou a porta mudam. */
  get grade(): Grade {
    const chave = `${this.temCamera}|${this.portaAberta}|${this.portas.join()}`;
    if (this.gradeEmCache?.chave !== chave) {
      this.gradeEmCache = { chave, grade: criarGrade(LIMITES, this.caixas()) };
    }
    return this.gradeEmCache.grade;
  }

  readonly pulaveis = PULAVEIS;

  mirar(yaw: number, pitch: number): void {
    this.jogador = mirarJogador(this.jogador, yaw, pitch);
  }

  atualizar(dt: number, intencao: Intencao): Evento[] {
    const eventos: Evento[] = [];
    this.jogador = passoJogador(this.jogador, intencao, dt, this.caixas(), this.medo, { pulaveis: PULAVEIS });
    this.graca = Math.max(0, this.graca - dt);
    this.dizerObjetivo(dt, eventos);
    this.contarSurgimento(dt, eventos);
    if (!this.resolvido) this.moverEntidade(dt, eventos);
    this.atualizarMedo(dt);
    return eventos;
  }

  private dizerObjetivo(dt: number, eventos: Evento[]): void {
    if (this.temCamera || this.objetivoEm <= 0) return;
    this.objetivoEm -= dt;
    if (this.objetivoEm <= 0) eventos.push({ tipo: 'mensagem', texto: TEXTOS.objetivo });
  }

  private contarSurgimento(dt: number, eventos: Evento[]): void {
    if (!this.temCamera || this.resolvido || this.entidade.modo !== 'ausente') return;
    this.surgeEm -= dt;
    if (this.surgeEm <= 0) this.surgir(eventos);
  }

  private pontoMaisLonge(de: Vec2): Vec2 {
    return PONTOS.surgimentos.reduce<Vec2>((a, b) => (dist(b, de) > dist(a, de) ? b : a), PONTOS.surgimentos[0]);
  }

  private surgir(eventos: Evento[]): void {
    const pos = this.pontoMaisLonge(this.zona === 'fundos' ? PONTOS.portaAmarela : this.jogador.pos);
    this.entidade = { ...criarEntidade(pos), modo: 'rondando' };
    this.graca = PARTIDA.graca;
    eventos.push({ tipo: 'entidadeSurgiu' }, { tipo: 'legenda', texto: TEXTOS.legendaSurgiu, pos });
  }

  private contexto(): ContextoEntidade {
    const casaAcesa = this.luzes.every(Boolean) && this.portaAberta;
    return {
      jogador: this.jogador,
      caixas: this.caixas(),
      grade: this.grade,
      rng: this.rng,
      protegido: this.zona === 'fundos' || this.graca > 0,
      isca: casaAcesa ? { ponto: PONTOS.centroCasa, area: CASA } : null,
      fatorVelocidade: this.encarando > 0 ? 0.02 : (this.capturas >= PARTIDA.capturasParaDica ? PARTIDA.fatorAposDica : 1) * pressa(this.hora),
      faro: faro(this.hora),
      batida: this.esconderijo(),
      proibido: (p) => this.dentroDeCasaFechada(p),
    };
  }

  private moverEntidade(dt: number, eventos: Evento[]): void {
    if (this.entidade.modo === 'ausente') return;
    const contexto = this.contexto();
    const cacava = this.entidade.modo === 'perseguindo';
    this.encarando = Math.max(0, this.encarando - dt);
    this.proximoGrito -= dt;
    this.entidade = passoEntidade(this.entidade, contexto, dt);
    if (!cacava && this.entidade.modo === 'perseguindo' && this.proximoGrito <= 0) this.gritar(eventos);
    const exposto = this.zona === 'fora' && this.graca <= 0;
    if (exposto && capturou(this.entidade, this.jogador.pos, contexto.caixas)) this.capturar(eventos);
    this.baterNaPorta(dt, eventos);
  }

  /** Ao ver você ele para, a porta da cabeça se abre e o rosto grita. Só então corre. */
  private gritar(eventos: Evento[]): void {
    const { pos } = this.entidade;
    this.encarando = 0.9;
    this.proximoGrito = 14;
    eventos.push({ tipo: 'som', nome: 'grito', pos }, { tipo: 'legenda', texto: TEXTOS.legendaGrito, pos });
  }

  private baterNaPorta(dt: number, eventos: Evento[]): void {
    const batendo = this.entidade.modo === 'batendo' && this.entidade.paradaPor > 0;
    if (!batendo) {
      this.proximaBatida = 0;
      return;
    }
    const primeira = this.proximaBatida === 0;
    this.proximaBatida -= dt;
    if (!primeira && this.proximaBatida > 0) return;
    this.proximaBatida = 2.8;
    const { pos } = this.entidade;
    eventos.push({ tipo: 'som', nome: 'batidas', pos }, { tipo: 'legenda', texto: TEXTOS.legendaNaPorta, pos });
    if (primeira) eventos.push({ tipo: 'mensagem', texto: TEXTOS.estaBatendo });
  }

  alternarPortaDaCasa(indice: number): Evento[] {
    const casa = CASAS[indice]!;
    const som: Evento = { tipo: 'som', nome: 'porta', pos: pontosDaCasa(casa).porta };
    if (this.portas[indice]) {
      const e = this.entidade;
      const elaAli = e.modo !== 'ausente' && e.modo !== 'vencida' && (dentroDe(casa, e.pos) || naSoleira(casa, e.pos));
      if (elaAli) return [{ tipo: 'mensagem', texto: TEXTOS.algoSegura }];
      if (naSoleira(casa, this.jogador.pos) || (this.parceiro && naSoleira(casa, this.parceiro.pos))) return [{ tipo: 'mensagem', texto: TEXTOS.saiaDaSoleira }];
    }
    this.portas = this.portas.map((aberta, i) => (i === indice ? !aberta : aberta));
    return [som];
  }

  pegarDesenho(indice: number): Evento[] {
    if (this.desenhos.includes(indice)) return [];
    this.desenhos = [...this.desenhos, indice].sort((a, b) => a - b);
    const todos = this.desenhos.length === CASAS.length;
    const texto = TEXTOS.achouDesenho(this.desenhos.length, CASAS.length, DESENHOS[indice]!);
    return [
      { tipo: 'som', nome: 'pegar' },
      { tipo: 'mensagem', texto: todos ? `${texto} ${TEXTOS.todosDesenhos}` : texto },
      { tipo: 'salvar' },
    ];
  }

  lerRecado(id: IdDeRecado): Evento[] {
    const frase = fraseDoRecado(id);
    if (this.recados.includes(id)) return [{ tipo: 'mensagem', texto: `"${frase}"` }];
    this.recados = RECADOS.map((r) => r.id).filter((outro) => outro === id || this.recados.includes(outro));
    return [{ tipo: 'mensagem', texto: TEXTOS.achouRecado(this.recados.length, RECADOS.length, frase) }, { tipo: 'salvar' }];
  }

  private capturar(eventos: Evento[]): void {
    this.capturas++;
    this.zona = this.achouFundos ? 'fundos' : 'fora';
    this.jogador = criarJogador(this.achouFundos ? PONTOS.chegadaFundos : PONTOS.entrada);
    const longe = this.pontoMaisLonge(this.achouFundos ? PONTOS.portaAmarela : PONTOS.entrada);
    this.entidade = { ...criarEntidade(longe), modo: 'rondando' };
    this.graca = PARTIDA.graca;
    this.portaAberta = true;
    this.medo = 0;
    this.distancia = Infinity;
    eventos.push({ tipo: 'capturado' }, { tipo: 'salvar' });
    if (this.capturas === PARTIDA.capturasParaDica) eventos.push({ tipo: 'mensagem', texto: TEXTOS.dicaDisponivel });
  }

  private atualizarMedo(dt: number): void {
    const ameaca = !this.resolvido && this.zona === 'fora' && this.entidade.modo !== 'ausente';
    this.medirEm -= dt;
    if (!ameaca) this.distancia = Infinity;
    else if (this.medirEm <= 0) {
      // Em casa fechada não há caminho: nem vale a pena procurar.
      const caminho = this.dentroDeCasaFechada(this.jogador.pos) ? null : acharCaminho(this.grade, this.entidade.pos, this.jogador.pos);
      this.distancia = caminho
        ? comprimentoCaminho(this.entidade.pos, caminho)
        : dist(this.entidade.pos, this.jogador.pos) * 1.5;
      this.medirEm = 0.25;
    }
    this.medo = suavizarMedo(this.medo, medoAlvo(this.distancia), dt);
  }

  private interativoPerto(): Interativo | null {
    let melhor: Interativo | null = null;
    let menor = Infinity;
    for (const item of interativosDoAndar1(this)) {
      const d = dist(this.jogador.pos, item.ponto);
      if (d <= item.raio && d < menor) [melhor, menor] = [item, d];
    }
    return melhor ?? recadoDoAndar1(this);
  }

  acaoDisponivel(): Acao | null {
    const item = this.interativoPerto();
    return item && { id: item.id, rotulo: item.rotulo };
  }

  interagir(): Evento[] {
    return this.interativoPerto()?.usar() ?? [];
  }

  /** Acende uma luz; a segunda já chama a entidade. */
  acender(indice: number): Evento[] {
    this.luzes = this.luzes.map((acesa, i) => acesa || i === indice);
    const acesas = this.luzes.filter(Boolean).length;
    const eventos: Evento[] = [
      { tipo: 'som', nome: 'interruptor' },
      { tipo: 'mensagem', texto: acesas === 3 ? TEXTOS.todasAcesas : TEXTOS.luzAcesa(acesas) },
    ];
    if (acesas >= 2 && this.entidade.modo === 'ausente') this.surgir(eventos);
    return [...eventos, { tipo: 'salvar' }];
  }

  alternarPorta(): Evento[] {
    const som: Evento = { tipo: 'som', nome: 'porta', pos: PONTOS.portaCasaCentro };
    if (!this.portaAberta) {
      this.portaAberta = true;
      return [som];
    }
    const elaDentro = this.entidade.modo !== 'ausente' && dentroDaCasa(this.entidade.pos);
    if (elaDentro) return this.fecharComElaDentro();
    const noVao = [this.jogador.pos, this.entidade.pos, ...(this.parceiro ? [this.parceiro.pos] : [])].some((p) => naPorta(p));
    if (noVao) return [{ tipo: 'mensagem', texto: TEXTOS.vaoOcupado }];
    this.portaAberta = false;
    return [som];
  }

  private fecharComElaDentro(): Evento[] {
    const voceDentro = [this.jogador.pos, ...(this.parceiro ? [this.parceiro.pos] : [])].some((p) => dentroDaCasa(p) || naPorta(p));
    if (!this.luzes.every(Boolean) || voceDentro) {
      return [
        { tipo: 'som', nome: 'estrondo', pos: PONTOS.portaCasaCentro },
        { tipo: 'legenda', texto: TEXTOS.legendaEstrondo, pos: PONTOS.portaCasaCentro },
        { tipo: 'mensagem', texto: voceDentro ? TEXTOS.voceDentro : TEXTOS.naoPrende },
      ];
    }
    this.portaAberta = false;
    this.resolvido = true;
    this.entidade = { ...this.entidade, modo: 'vencida', alvo: null, caminho: [] };
    return [
      { tipo: 'som', nome: 'vitoria' },
      { tipo: 'mensagem', texto: TEXTOS.venceu },
      { tipo: 'resolvido' },
      { tipo: 'salvar' },
    ];
  }

  irPara(zona: Zona): Evento[] {
    this.zona = zona;
    const chegando = zona === 'fundos';
    this.achouFundos ||= chegando;
    if (!chegando) this.graca = PARTIDA.graca;
    const pos = chegando ? PONTOS.chegadaFundos : PONTOS.portaAmarela;
    this.jogador = { ...this.jogador, pos: v(pos.x, pos.z), yaw: chegando ? 0 : Math.PI, pitch: 0 };
    const eventos: Evento[] = [{ tipo: 'som', nome: 'porta' }];
    if (chegando) eventos.push({ tipo: 'mensagem', texto: TEXTOS.fundos }, { tipo: 'salvar' });
    return eventos;
  }

  pularJanela(): Evento[] {
    const { pos } = this.jogador;
    this.jogador = comecarTravessia({ ...this.jogador, yaw: 0, pitch: 0 }, { de: pos, para: PONTOS.janelaFora, alturaDe: 0, alturaPara: 0, borda: 1.05, t: 0, dura: 0.8, fina: true });
    return [{ tipo: 'som', nome: 'janela' }];
  }

  fotografar(): Foto & FotoTirada {
    const foto = fotografar(this);
    if (foto.olho) this.olho = true;
    return { ...foto, aviso: foto.olho ? TEXTOS.fotoDoOlho : foto.escrita ? TEXTOS.fotoDaEscrita : null };
  }

  diario(): PaginaDoDiario {
    return {
      pistas: PISTAS.map((texto, i) => (this.pistas.includes(i) ? texto : null)),
      achados: {
        titulo: TEXTOS.tituloAchados(this.desenhos.length, CASAS.length, this.recados.length, RECADOS.length),
        frases: [...this.desenhos.map((i) => DESENHOS[i]!), ...this.recados.map(fraseDoRecado)],
        vazio: TEXTOS.semAchados,
      },
      lembranca: this.lembranca ? 'a caixinha de música' : null,
    };
  }

  /** De onde um vulto pode espiar: troncos e portas fechadas das casas. */
  esconderijos(): readonly Esconderijo[] {
    if (this.zona !== 'fora') return [];
    const portas = CASAS.flatMap((casa, indice): Esconderijo[] =>
      this.portas[indice] || dentroDe(casa, this.jogador.pos) ? [] : [{ tipo: 'porta', pos: pontosDaCasa(casa).porta, fora: v(0, 1), indice }],
    );
    return [...TRONCOS, ...portas];
  }
}

const naPorta = (p: Vec2): boolean => p.x > 10.65 && p.x < 13.35 && Math.abs(p.z + 6) < 0.5;
