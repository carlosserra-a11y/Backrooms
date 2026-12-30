import { camadasMusica } from '../fear/medo';
import type { Motor } from './motor';

export type Tema = 'zumbido' | 'dreamcore' | 'backroom' | 'poolroom' | 'liminal' | 'kidcore' | 'nostalgia' | 'surreal' | 'softdream' | 'terror' | 'silencio';

/** Melodia original do menu: caixinha quebrada em ré menor, com o trítono rondando. */
const TERROR = [0, null, 6, 5, null, 1, 0, null, 8, null, 7, 6, null, null, 1, null, 12, null, 11, 6, null, 5, 3, null, 1, null, 0, null, -6, null, null, null];
const PASSO_DO_TERROR = 0.46;
const RE_HZ = 293.66;

const BATIDA = 60 / 70;
/** Melodia original em lá menor pentatônico (graus em semitons; null = pausa). */
const MELODIA = [0, 7, 3, null, 10, 7, 12, null, 3, 5, 7, 3, 0, null, -2, null];
const BASE_HZ = 440;

/** 60 BPM: uma batida por segundo, notas de meio em meio segundo. */
const PASSO_DO_BACKROOM = 0.5;
/** Uma oitava acima dos 60 Hz da rede: a melodia nasce afinada com o zumbido. */
const REDE_HZ = 120;
/** Melodia original, cheia de vazio: a lâmpada tentando lembrar uma cantiga (semitons; null = pausa). */
const CORRENTE = [
  12, null, null, 15, null, null, 14, null, 10, null, null, null, 7, null, null, null,
  12, null, null, 15, null, 19, 18, null, 14, null, null, null, 11, null, null, null,
];
/** 66 BPM em colcheias. Quatro acordes suspensos que nunca resolvem e gotas soltas por cima (semitons a partir de sol). */
const PASSO_DA_PISCINA = 60 / 66 / 2;
const SOL_HZ = 98;
const ONDAS = [[0, 7, 14, 21], [-4, 8, 15, 19], [-7, 5, 12, 21], [-2, 5, 10, 17]] as const;
const GOTAS = [31, null, null, 38, null, null, null, 33, null, 26, null, null, 36, null, null, null, 29, null, null, 40, null, 38, null, null, null, null, 32, null, null, 25, null, null];
/** 72 BPM em colcheias. Bossa de elevador que alguém deixou tocando em rotação baixa: acordes de sétima e uma melodia que esquece o fim (semitons a partir de dó). */
const PASSO_DO_ELEVADOR = 60 / 72 / 2;
const DO_HZ = 130.81;
const ACORDES = [[0, 16, 19, 23], [-3, 12, 16, 19], [2, 17, 21, 24], [-5, 14, 17, 23]] as const;
/** 100 BPM em semicolcheias. Tecladinho de festa: melodia original, alegre demais (semitons a partir de dó). */
const PASSO_DO_BRINQUEDO = 60 / 100 / 4;
const CANTIGA = [
  24, null, 28, null, 31, null, 28, null, 33, null, 31, 28, 26, null, null, null,
  26, null, 29, null, 33, null, 29, null, 31, null, 29, 26, 24, null, null, null,
  24, 24, 28, null, 31, 31, 36, null, 35, null, 33, 31, 33, null, null, null,
  31, null, 29, 28, 26, null, 23, null, 24, null, null, 31, 24, null, null, null,
];
const BAIXOS = [0, 5, 0, 7] as const;
/** Passos de uma carga de pilha: no fim dela a música desafina e se arrasta. */
const CARGA = 256;
const LEVADA = [0, 3, 6, 10, 13];
const ASSOBIO = [
  28, null, null, 26, 23, null, null, null, 24, null, 23, null, 19, null, null, null,
  26, null, null, 24, 21, null, null, null, 23, null, null, null, null, null, 22, null,
];
/** 58 BPM em colcheias. Piano de armário gravado em fita: valsa de ninar original, que tropeça na mesma nota (semitons a partir de fá). */
const PASSO_DA_FITA = 60 / 58 / 2;
const FA_HZ = 174.61;
const ACALANTO = [
  16, null, 14, 12, null, 7, 9, null, null, 12, null, null,
  14, null, 12, 9, null, 5, 7, null, null, null, null, null,
  16, null, 14, 12, null, 7, 9, null, 12, 17, null, null,
  16, null, 12, 14, null, 11, 12, null, null, null, 12, null,
];
const ESQUERDA = [[-12, 4, 7], [-15, 4, 9], [-19, 5, 9], [-17, 2, 7]] as const;
/** 63 BPM em colcheias. Tudo ao contrário: a nota nasce do nada, cresce e é cortada (semitons a partir de mi bemol). */
const PASSO_DO_AVESSO = 60 / 63 / 2;
const MIB_HZ = 155.56;
const CORO = [[0, 7, 14, 18], [1, 8, 13, 20], [-3, 6, 11, 18], [-5, 7, 13, 16]] as const;
const AVESSO = [null, 26, null, null, 30, null, 25, null, null, null, 32, null, null, 23, null, null, 27, null, null, 33, null, null, null, 24];
/** 54 BPM em tercinas de colcheia. Cantiga de ninar original em coro de boca fechada: o fim de cada frase nunca chega (semitons a partir de sol). */
const PASSO_DO_NINAR = 60 / 54 / 3;
const SOL_DO_NINAR = 196;
const NINAR = [
  12, null, null, 16, null, 14, 12, null, null, 7, null, null,
  9, null, null, 12, null, 11, 7, null, null, null, null, null,
  12, null, null, 16, null, 19, 17, null, null, 14, null, null,
  16, null, 14, 11, null, null, 13, null, null, null, null, null,
];
const EMBALO = [[0, 7, 16], [-3, 7, 12], [-7, 5, 14], [-5, 6, 14]] as const;
const TEMAS_DE_ANDAR: ReadonlySet<Tema> = new Set(['backroom', 'poolroom', 'liminal', 'kidcore', 'nostalgia', 'surreal', 'softdream']);
/** Em quantos passos o zumbido vira melodia (cerca de 40 s). */
const PASSOS_ATE_CANTAR = 80;

/** Três camadas sincronizadas: base (caixinha), pulso e distorção, dosadas pelo medo. */
export class Musica {
  private tema: Tema = 'silencio';
  private nos: AudioNode[] = [];
  private ganhos: Partial<Record<'volume' | 'base' | 'pulso' | 'distorcao' | 'rede', GainNode>> = {};
  private eco: AudioNode | null = null;
  private proxima = 0;
  private passo = 0;

  constructor(private readonly motor: Motor) {}

  usarTema(tema: Tema): void {
    if (tema === this.tema) return;
    if (TEMAS_DE_ANDAR.has(this.tema)) this.emudecer();
    this.parar();
    const ctx = this.motor.ctx;
    const saida = this.motor.saida('musica');
    if (!ctx || !saida) return;
    this.tema = tema;
    if (tema === 'silencio') return;
    const volume = this.ganho(saida, 0.7);
    this.ganhos = { volume, base: this.ganho(volume, 0.8), pulso: this.ganho(volume, 0), distorcao: this.ganho(volume, 0) };
    this.proxima = ctx.currentTime + 0.1;
    this.passo = 0;
    if (tema === 'terror') this.abrirTerror(volume);
    else if (tema === 'backroom') this.abrirBackroom();
    else if (tema === 'poolroom') this.abrirPiscina();
    else if (tema === 'liminal') this.abrirElevador();
    else if (tema === 'kidcore') this.abrirBrinquedo();
    else if (tema === 'nostalgia') this.abrirFita();
    else if (tema === 'surreal') this.abrirAvesso();
    else if (tema === 'softdream') this.abrirNinar();
    else if (tema === 'zumbido') this.zumbido([60, 120, 182], this.ganhos.base!, 0.05);
    else this.zumbido([55, 58.3, 82.4], this.ganhos.distorcao!, 0.09, 'sawtooth');
  }

  private ganho(destino: AudioNode, valor: number): GainNode {
    const g = this.motor.ctx!.createGain();
    g.gain.value = valor;
    g.connect(destino);
    this.nos.push(g);
    return g;
  }

  private zumbido(freqs: number[], destino: AudioNode, vol: number, forma: OscillatorType = 'sine'): void {
    const ctx = this.motor.ctx!;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 520;
    filtro.connect(this.ganho(destino, vol));
    for (const freq of freqs) {
      const osc = ctx.createOscillator();
      osc.type = forma;
      osc.frequency.value = freq;
      osc.connect(filtro);
      osc.start();
      this.nos.push(osc);
    }
    this.nos.push(filtro);
  }

  /** Chão grave que ondula devagar e um eco comprido por cima da melodia. */
  private abrirTerror(volume: GainNode): void {
    const ctx = this.motor.ctx!;
    volume.gain.setValueAtTime(0.0001, ctx.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.8, ctx.currentTime + 2.5);
    const atraso = ctx.createDelay(2);
    atraso.delayTime.value = PASSO_DO_TERROR * 1.5;
    const volta = ctx.createGain();
    volta.gain.value = 0.55;
    const abafado = ctx.createBiquadFilter();
    abafado.type = 'lowpass';
    abafado.frequency.value = 1700;
    atraso.connect(abafado).connect(volta).connect(atraso);
    abafado.connect(volume);
    this.nos.push(atraso, volta, abafado);
    this.eco = atraso;

    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 320;
    filtro.Q.value = 9;
    const mare = ctx.createOscillator();
    mare.frequency.value = 0.07;
    const alcance = ctx.createGain();
    alcance.gain.value = 210;
    mare.connect(alcance).connect(filtro.frequency);
    filtro.connect(this.ganho(volume, 0.11));
    // Ré, quase ré e a quinta diminuta: batimento lento e desconforto.
    for (const freq of [36.7, 37.1, 51.9, 73.9]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      osc.connect(filtro);
      osc.start();
      this.nos.push(osc);
    }
    mare.start();
    this.nos.push(mare, alcance, filtro);
  }

  private passoDoTerror(quando: number): void {
    const volume = this.ganhos.volume!;
    const i = this.passo % TERROR.length;
    const grau = TERROR[i];
    const bambo = Math.sin(this.passo * 0.61) * 30;
    if (grau !== null && grau !== undefined) {
      const freq = RE_HZ * 2 ** (grau / 12);
      for (const destino of [volume, this.eco!]) {
        this.tom(destino, freq, quando, 1.6, 0.1, bambo);
        this.tom(destino, freq * 3.02, quando, 0.5, 0.025, -bambo);
      }
    }
    // Coração: duas batidas graves.
    if (i % 4 === 0) {
      this.tom(volume, 52, quando, 0.3, 0.5);
      this.tom(volume, 46, quando + 0.21, 0.3, 0.35);
    }
    // De tempos em tempos, um lamento agudo que cresce.
    if (i === 14 || i === 30) {
      for (const freq of [1174.7, 1244.5]) this.lamento(this.eco!, freq, quando);
    }
  }

  private lamento(destino: AudioNode, freq: number, quando: number): void {
    const ctx = this.motor.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(freq, quando);
    osc.frequency.linearRampToValueAtTime(freq * 0.94, quando + 3);
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.exponentialRampToValueAtTime(0.03, quando + 2);
    g.gain.exponentialRampToValueAtTime(0.0001, quando + 3.2);
    osc.connect(g).connect(destino);
    osc.start(quando);
    osc.stop(quando + 3.3);
  }

  private tom(destino: AudioNode, freq: number, quando: number, dur: number, vol: number, desafino = 0): void {
    const ctx = this.motor.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.detune.value = desafino;
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.exponentialRampToValueAtTime(vol, quando + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, quando + dur);
    osc.connect(g).connect(destino);
    osc.start(quando);
    osc.stop(quando + dur + 0.05);
  }

  private tocarPasso(quando: number): void {
    const { base, pulso } = this.ganhos;
    const grau = MELODIA[this.passo % MELODIA.length];
    // Fita velha: o tom "bambeia" devagar.
    const fita = Math.sin(this.passo * 0.37) * 14;
    if (grau !== null && grau !== undefined) {
      const freq = BASE_HZ * 2 ** (grau / 12);
      this.tom(base!, freq, quando, 1.4, 0.14, fita);
      this.tom(base!, freq * 2.01, quando, 0.6, 0.04, fita);
    }
    if (this.passo % 8 === 0) for (const freq of [110, 164.8]) this.tom(base!, freq, quando, BATIDA * 4, 0.07, fita);
    if (this.passo % 2 === 0) this.tom(pulso!, 64, quando, 0.28, 0.55);
  }

  /** Zumbido da rede (60 Hz e harmônicos) e, para o medo, a mesma corrente fora do tom. */
  private abrirBackroom(): void {
    const ctx = this.motor.ctx!;
    const { volume, base, distorcao } = this.ganhos;
    volume!.gain.setValueAtTime(0.0001, ctx.currentTime);
    const rede = this.ganho(base!, 1);
    this.ganhos.rede = rede;
    this.zumbido([60, 120, 120.4, 180, 240.7], rede, 0.05);
    this.zumbido([120, 240.3], rede, 0.012, 'sawtooth');
    // A camada do medo treme uma vez e pouco por segundo, sem estourar.
    const tremor = this.ganho(distorcao!, 0.7);
    this.zumbido([60, 63.6, 127.1, 169.7], tremor, 0.075, 'sawtooth');
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 1.3;
    const alcance = ctx.createGain();
    alcance.gain.value = 0.3;
    lfo.connect(alcance).connect(tremor.gain);
    lfo.start();
    this.nos.push(lfo, alcance);
  }

  /** Eco comprido de sala azulejada e, para o medo, um grave que ondula debaixo d'água. */
  private abrirPiscina(): void {
    const ctx = this.motor.ctx!;
    const { volume, base, distorcao } = this.ganhos;
    volume!.gain.setValueAtTime(0.0001, ctx.currentTime);
    const atraso = ctx.createDelay(2);
    atraso.delayTime.value = PASSO_DA_PISCINA * 1.5;
    const volta = ctx.createGain();
    volta.gain.value = 0.62;
    const abafado = ctx.createBiquadFilter();
    abafado.type = 'lowpass';
    abafado.frequency.value = 2300;
    atraso.connect(abafado).connect(volta).connect(atraso);
    abafado.connect(base!);
    this.nos.push(atraso, volta, abafado);
    this.eco = atraso;
    this.zumbido([49, 49.6, 69.3, 73.4], distorcao!, 0.12, 'sawtooth');
  }

  /** Acorde que enche e esvazia como maré. */
  private onda(freq: number, quando: number, desafino: number): void {
    const ctx = this.motor.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.linearRampToValueAtTime(0.045, quando + 2.4);
    g.gain.linearRampToValueAtTime(0.0001, quando + 8.4);
    g.connect(this.ganhos.base!);
    for (const afino of [desafino, desafino - 9]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = afino;
      osc.connect(g);
      osc.start(quando);
      osc.stop(quando + 8.5);
    }
  }

  private passoDaPiscina(quando: number): void {
    const { base, pulso } = this.ganhos;
    const bambo = Math.sin(this.passo * 0.21) * 9;
    if (this.passo % 16 === 0) for (const grau of ONDAS[(this.passo / 16) % ONDAS.length]!) this.onda(SOL_HZ * 2 ** (grau / 12), quando, bambo);
    const gota = GOTAS[this.passo % GOTAS.length];
    if (gota !== null && gota !== undefined) {
      const freq = SOL_HZ * 2 ** (gota / 12);
      for (const [destino, vol] of [[base!, 0.05], [this.eco!, 0.09]] as const) this.tom(destino, freq, quando, 0.5, vol, bambo);
    }
    if (this.passo % 2 === 0) this.tom(pulso!, 49, quando, 0.4, 0.5);
    if (this.passo % 4 === 3) this.tom(pulso!, 73, quando, 0.18, 0.16);
  }

  /** Alto-falante de teto num salão vazio: sem graves, sem agudos e com um eco que não acaba. */
  private abrirElevador(): void {
    const ctx = this.motor.ctx!;
    const { volume, base, distorcao } = this.ganhos;
    volume!.gain.setValueAtTime(0.0001, ctx.currentTime);
    const atraso = ctx.createDelay(2);
    atraso.delayTime.value = PASSO_DO_ELEVADOR * 3;
    const volta = ctx.createGain();
    volta.gain.value = 0.66;
    const falante = ctx.createBiquadFilter();
    falante.type = 'bandpass';
    falante.frequency.value = 760;
    falante.Q.value = 0.45;
    atraso.connect(falante).connect(volta).connect(atraso);
    falante.connect(base!);
    this.nos.push(atraso, volta, falante);
    this.eco = atraso;
    this.zumbido([60, 120.3], base!, 0.012);
    this.zumbido([65.4, 69.3, 98.4, 92.5], distorcao!, 0.12, 'sawtooth');
  }

  /** De 0 (pilha cheia) a 1 (acabando). Alguém sempre dá um tapa no brinquedo e ela volta. */
  private semPilha(): number {
    const gasto = (this.passo % CARGA) / CARGA;
    return Math.max(0, (gasto - 0.45) / 0.55) ** 1.6;
  }

  /** Alto-falante de plástico, do tamanho de uma moeda, num salão grande. */
  private abrirBrinquedo(): void {
    const ctx = this.motor.ctx!;
    const { volume, base, distorcao } = this.ganhos;
    volume!.gain.setValueAtTime(0.0001, ctx.currentTime);
    const atraso = ctx.createDelay(2);
    atraso.delayTime.value = PASSO_DO_BRINQUEDO * 3;
    const volta = ctx.createGain();
    volta.gain.value = 0.42;
    const falante = ctx.createBiquadFilter();
    falante.type = 'bandpass';
    falante.frequency.value = 1500;
    falante.Q.value = 0.7;
    atraso.connect(falante).connect(volta).connect(atraso);
    falante.connect(base!);
    this.nos.push(atraso, volta, falante);
    this.eco = atraso;
    this.zumbido([60, 119.6], base!, 0.012);
    this.zumbido([65.4, 69.3, 77.8, 92.5], distorcao!, 0.12, 'sawtooth');
  }

  private passoDoBrinquedo(quando: number): void {
    const { base, pulso } = this.ganhos;
    const gasto = this.semPilha();
    // A pilha cai: a afinação escorre quase uma quinta e treme.
    const bambo = -640 * gasto + Math.sin(this.passo * 0.9) * 40 * gasto;
    const hz = (grau: number): number => DO_HZ * 2 ** (grau / 12);
    const i = this.passo % CANTIGA.length;
    const nota = CANTIGA[i];
    // Sem força, algumas notas nem saem.
    const falha = gasto > 0.5 && (this.passo * 7) % 5 === 0;
    if (nota !== null && nota !== undefined && !falha) for (const [destino, vol] of [[base!, 0.055], [this.eco!, 0.08]] as const) this.tom(destino, hz(nota), quando, 0.26 + gasto * 0.5, vol, bambo);
    const baixo = BAIXOS[Math.floor(i / 16)]!;
    if (i % 4 === 0) this.tom(base!, hz(baixo + (i % 8 ? 7 : 0)), quando, 0.2, 0.05, bambo);
    if (i % 4 === 2) for (const grau of [16, 19]) this.tom(this.eco!, hz(baixo + grau), quando, 0.12, 0.03, bambo);
    if (this.passo % 4 === 0) this.tom(pulso!, 58, quando, 0.28, 0.5);
    if (this.passo % 4 === 1) this.tom(pulso!, 54, quando, 0.2, 0.28);
  }

  /** Eco com filtro no caminho da volta: cada repetição sai mais gasta que a outra. */
  private salaDeEco(segundos: number, volta: number, tipo: BiquadFilterType, freq: number, q = 0.7): void {
    const ctx = this.motor.ctx!;
    const atraso = ctx.createDelay(2);
    atraso.delayTime.value = segundos;
    const retorno = ctx.createGain();
    retorno.gain.value = volta;
    const filtro = ctx.createBiquadFilter();
    filtro.type = tipo;
    filtro.frequency.value = freq;
    filtro.Q.value = q;
    atraso.connect(filtro).connect(retorno).connect(atraso);
    filtro.connect(this.ganhos.base!);
    this.nos.push(atraso, retorno, filtro);
    this.eco = atraso;
  }

  /** Fita cassete velha: sem agudos, com o motorzinho do gravador por baixo. */
  private abrirFita(): void {
    this.ganhos.volume!.gain.setValueAtTime(0.0001, this.motor.ctx!.currentTime);
    this.salaDeEco(PASSO_DA_FITA * 0.75, 0.34, 'lowpass', 880);
    this.zumbido([100, 100.7, 201], this.ganhos.base!, 0.008);
    this.zumbido([43.6, 46.2, 61.7, 65.4], this.ganhos.distorcao!, 0.12, 'sawtooth');
  }

  private tecla(grau: number, quando: number, dur: number, vol: number, afino: number): void {
    const freq = FA_HZ * 2 ** (grau / 12);
    this.tom(this.eco!, freq, quando, dur, vol, afino);
    this.tom(this.eco!, freq * 2.003, quando, dur * 0.55, vol * 0.36, afino);
    this.tom(this.eco!, freq * 3.01, quando, dur * 0.3, vol * 0.13, afino);
  }

  private passoDaFita(quando: number): void {
    const i = this.passo % ACALANTO.length;
    const volta = Math.floor(this.passo / ACALANTO.length);
    // O motor puxa a fita aos trancos; a cada três voltas ela quase para.
    const arrasto = volta % 3 === 2 && i > 30 ? -(i - 30) * 11 : 0;
    const bambo = Math.sin(this.passo * 0.53) * 17 + Math.sin(this.passo * 0.17) * 12 + arrasto;
    const nota = ACALANTO[i];
    if (nota !== null && nota !== undefined) this.tecla(nota, quando, 2.1, 0.13, bambo);
    const mao = ESQUERDA[Math.floor(i / 12)]!;
    if (i % 6 === 0) this.tecla(mao[0], quando, 2.6, 0.11, bambo);
    else if (i % 3 === 0) for (const grau of mao.slice(1)) this.tecla(grau, quando, 1.3, 0.05, bambo);
    if (this.passo % 2 === 0) this.tom(this.ganhos.pulso!, 50, quando, 0.34, 0.5);
    if (this.passo % 4 === 1) this.tom(this.ganhos.pulso!, 47, quando, 0.24, 0.28);
  }

  /** Campo aberto demais: um coro que não respira e um vento afinado. */
  private abrirAvesso(): void {
    this.ganhos.volume!.gain.setValueAtTime(0.0001, this.motor.ctx!.currentTime);
    this.salaDeEco(PASSO_DO_AVESSO * 1.5, 0.6, 'bandpass', 1150, 0.4);
    this.zumbido([77.8, 78.1, 155.9], this.ganhos.base!, 0.02);
    this.zumbido([55, 58.3, 77.8, 82.4], this.ganhos.distorcao!, 0.12, 'sawtooth');
  }

  /** Nota tocada de trás para a frente: cresce e some num corte seco. */
  private avesso(freq: number, quando: number, dur: number, vol: number, afino: number): void {
    const ctx = this.motor.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.exponentialRampToValueAtTime(vol, quando + dur);
    g.gain.linearRampToValueAtTime(0.0001, quando + dur + 0.03);
    g.connect(this.eco!);
    g.connect(this.ganhos.base!);
    for (const [vezes, forca] of [[1, 0], [2.01, 5]] as const) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq * vezes;
      osc.detune.value = afino + forca;
      osc.connect(g);
      osc.start(quando);
      osc.stop(quando + dur + 0.05);
    }
  }

  /** Vozes sintéticas: serra passando por dois formantes, como um "a" sem ninguém dentro. */
  private vozes(graus: readonly number[], quando: number, dur: number): void {
    const ctx = this.motor.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.linearRampToValueAtTime(0.055, quando + dur * 0.45);
    g.gain.linearRampToValueAtTime(0.0001, quando + dur);
    g.connect(this.ganhos.base!);
    const bocas = [700, 1080].map((freq) => {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(freq, quando);
      f.frequency.linearRampToValueAtTime(freq * 0.62, quando + dur);
      f.Q.value = 6;
      f.connect(g);
      return f;
    });
    graus.forEach((grau, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = MIB_HZ * 2 ** (grau / 12);
      osc.detune.value = Math.sin(this.passo + i * 2) * 11;
      for (const f of bocas) osc.connect(f);
      osc.start(quando);
      osc.stop(quando + dur + 0.05);
    });
  }

  private passoDoAvesso(quando: number): void {
    const { pulso } = this.ganhos;
    if (this.passo % 16 === 0) this.vozes(CORO[(this.passo / 16) % CORO.length]!, quando, PASSO_DO_AVESSO * 17);
    const nota = AVESSO[this.passo % AVESSO.length];
    if (nota !== null && nota !== undefined) this.avesso(MIB_HZ * 2 ** (nota / 12), quando, PASSO_DO_AVESSO * 1.9, 0.07, Math.sin(this.passo * 0.31) * 22);
    if (this.passo % 2 === 0) this.tom(pulso!, 58, quando, 0.32, 0.5);
    if (this.passo % 8 === 5) this.tom(pulso!, 41, quando, 0.7, 0.4);
  }

  /** Um quarto enorme e macio, sem agudo nenhum. Com o medo entra um ronco. */
  private abrirNinar(): void {
    this.ganhos.volume!.gain.setValueAtTime(0.0001, this.motor.ctx!.currentTime);
    this.salaDeEco(PASSO_DO_NINAR * 2, 0.58, 'lowpass', 1250);
    this.zumbido([98, 98.4, 146.9], this.ganhos.base!, 0.014);
    this.zumbido([49, 51.9, 73.4, 77.8], this.ganhos.distorcao!, 0.12, 'sawtooth');
  }

  /** Boca fechada: três cantores quase juntos, com um vibrato que demora a chegar. */
  private murmurio(freq: number, quando: number, dur: number, vol: number): void {
    const ctx = this.motor.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.linearRampToValueAtTime(vol, quando + Math.min(0.3, dur * 0.3));
    g.gain.linearRampToValueAtTime(vol * 0.7, quando + dur * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, quando + dur);
    const boca = ctx.createBiquadFilter();
    boca.type = 'lowpass';
    boca.frequency.value = Math.min(900, freq * 2.4);
    boca.connect(g);
    g.connect(this.ganhos.base!);
    g.connect(this.eco!);
    const [vibra, alcance] = [ctx.createOscillator(), ctx.createGain()];
    vibra.frequency.value = 4.6;
    alcance.gain.setValueAtTime(0, quando);
    alcance.gain.linearRampToValueAtTime(13, quando + dur);
    vibra.connect(alcance);
    vibra.start(quando);
    vibra.stop(quando + dur + 0.05);
    for (const afino of [-9, 0, 8]) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = afino;
      alcance.connect(osc.detune);
      osc.connect(boca);
      osc.start(quando);
      osc.stop(quando + dur + 0.05);
    }
  }

  private passoDoNinar(quando: number): void {
    const { pulso } = this.ganhos;
    const i = this.passo % NINAR.length;
    const hz = (grau: number): number => SOL_DO_NINAR * 2 ** (grau / 12);
    if (i % 12 === 0) for (const grau of EMBALO[i / 12]!) this.murmurio(hz(grau), quando, PASSO_DO_NINAR * 12.5, 0.032);
    const nota = NINAR[i];
    if (nota !== null && nota !== undefined) {
      let dura = 1;
      while (dura < 6 && NINAR[(i + dura) % NINAR.length] === null) dura++;
      this.murmurio(hz(nota), quando, PASSO_DO_NINAR * (dura + 0.4), 0.06);
      // Uma volta sim, outra não, a caixinha de música lembra a mesma cantiga.
      if (Math.floor(this.passo / NINAR.length) % 2) this.tom(this.eco!, hz(nota + 12), quando, 1.5, 0.045, Math.sin(this.passo) * 12);
    }
    if (this.passo % 3 === 0) this.tom(pulso!, 49, quando, 0.4, 0.5);
    if (this.passo % 6 === 1) this.tom(pulso!, 46, quando, 0.3, 0.28);
  }

  private passoDoElevador(quando: number): void {
    const { base, pulso } = this.ganhos;
    const i = this.passo % 16;
    const acorde = ACORDES[Math.floor(this.passo / 16) % ACORDES.length]!;
    // A fita está gasta: a afinação escorrega devagar para baixo e volta.
    const bambo = -22 + Math.sin(this.passo * 0.13) * 20;
    const hz = (grau: number): number => DO_HZ * 2 ** (grau / 12);
    if (LEVADA.includes(i)) for (const grau of acorde.slice(1)) for (const [destino, vol] of [[base!, 0.026], [this.eco!, 0.05]] as const) this.tom(destino, hz(grau), quando, 0.7, vol, bambo);
    if (i === 0 || i === 6 || i === 8 || i === 14) this.tom(base!, hz(acorde[0] + (i === 6 || i === 14 ? 7 : 0)) / 2, quando, 0.5, 0.13, bambo);
    const nota = ASSOBIO[this.passo % ASSOBIO.length];
    // De três voltas, uma a melodia não vem.
    if (nota !== null && nota !== undefined && Math.floor(this.passo / 32) % 3 !== 2) for (const [destino, vol] of [[base!, 0.05], [this.eco!, 0.1]] as const) this.tom(destino, hz(nota), quando, 0.9, vol, bambo);
    if (i % 4 === 0) this.tom(pulso!, 55, quando, 0.36, 0.5);
    if (i % 4 === 1) this.tom(pulso!, 52, quando, 0.24, 0.3);
  }

  /** Nota que cresce devagar, com timbre de reator: parece sair da própria lâmpada. */
  private corrente(destino: AudioNode, freq: number, quando: number, vol: number, desafino: number): void {
    const ctx = this.motor.ctx!;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = freq * 3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.linearRampToValueAtTime(vol, quando + 0.22);
    g.gain.setTargetAtTime(0, quando + 0.5, 0.55);
    filtro.connect(g).connect(destino);
    for (const [forma, afino] of [['triangle', desafino], ['sawtooth', desafino + 7]] as const) {
      const osc = ctx.createOscillator();
      osc.type = forma;
      osc.frequency.value = freq;
      osc.detune.value = afino;
      osc.connect(filtro);
      osc.start(quando);
      osc.stop(quando + 3.4);
    }
  }

  private passoDoBackroom(quando: number): void {
    const { base, pulso, rede } = this.ganhos;
    const canto = Math.min(1, this.passo / PASSOS_ATE_CANTAR);
    const i = this.passo % CORRENTE.length;
    const grau = CORRENTE[i];
    const bambo = Math.sin(this.passo * 0.29) * 12;
    rede!.gain.setTargetAtTime(1 - 0.55 * canto, quando, 1);
    if (grau !== null && grau !== undefined) this.corrente(base!, REDE_HZ * 2 ** (grau / 12), quando, 0.012 + 0.075 * canto, bambo);
    if (i % 16 === 0) this.corrente(base!, REDE_HZ * (i ? 2 ** (-2 / 12) : 1), quando, 0.05 * canto, -bambo);
    if (this.passo % 2 === 0) this.tom(pulso!, 60, quando, 0.34, 0.42);
    if (this.passo % 4 === 3) this.tom(pulso!, 90, quando, 0.16, 0.14);
  }

  /** Chamado a cada quadro: agenda as próximas notas e ajusta as camadas. */
  atualizar(medo: number, psicodelia: number): void {
    const ctx = this.motor.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    if (this.tema === 'terror') {
      this.agendar(t, PASSO_DO_TERROR, (quando) => this.passoDoTerror(quando));
      return;
    }
    if (this.tema !== 'dreamcore' && !TEMAS_DE_ANDAR.has(this.tema)) return;
    const c = camadasMusica(medo);
    this.ganhos.volume!.gain.setTargetAtTime(c.volume, t, 0.1);
    this.ganhos.base!.gain.setTargetAtTime(c.base, t, 0.1);
    this.ganhos.pulso!.gain.setTargetAtTime(c.pulso, t, 0.1);
    this.ganhos.distorcao!.gain.setTargetAtTime(c.distorcao * (0.4 + 0.6 * psicodelia), t, 0.1);
    if (this.tema === 'backroom') this.agendar(t, PASSO_DO_BACKROOM, (quando) => this.passoDoBackroom(quando));
    else if (this.tema === 'poolroom') this.agendar(t, PASSO_DA_PISCINA, (quando) => this.passoDaPiscina(quando));
    else if (this.tema === 'liminal') this.agendar(t, PASSO_DO_ELEVADOR, (quando) => this.passoDoElevador(quando));
    else if (this.tema === 'kidcore') this.agendar(t, PASSO_DO_BRINQUEDO * (1 + this.semPilha() * 0.75), (quando) => this.passoDoBrinquedo(quando));
    else if (this.tema === 'nostalgia') this.agendar(t, PASSO_DA_FITA, (quando) => this.passoDaFita(quando));
    else if (this.tema === 'softdream') this.agendar(t, PASSO_DO_NINAR, (quando) => this.passoDoNinar(quando));
    else if (this.tema === 'surreal') this.agendar(t, PASSO_DO_AVESSO, (quando) => this.passoDoAvesso(quando));
    else this.agendar(t, BATIDA / 2, (quando) => this.tocarPasso(quando));
  }

  private agendar(agora: number, intervalo: number, tocar: (quando: number) => void): void {
    if (this.proxima < agora) this.proxima = agora + 0.05; // Voltou de uma pausa: não despeja notas atrasadas.
    while (this.proxima < agora + 0.3) {
      tocar(this.proxima);
      this.proxima += intervalo;
      this.passo++;
    }
  }

  /** Larga os sons do andar sumindo por uns 4 s, em vez de cortar: o silêncio chega aos poucos. */
  private emudecer(): void {
    const t = this.motor.ctx!.currentTime;
    const { nos } = this;
    const volume = this.ganhos.volume!;
    volume.gain.cancelScheduledValues(t);
    volume.gain.setTargetAtTime(0, t, 0.9);
    const osciladores = nos.filter((no) => no instanceof OscillatorNode);
    osciladores.forEach((osc) => osc.stop(t + 5));
    osciladores[0]!.onended = () => nos.forEach((no) => no.disconnect());
    this.nos = [];
  }

  parar(): void {
    for (const no of this.nos) {
      if (no instanceof OscillatorNode) no.stop();
      no.disconnect();
    }
    this.nos = [];
    this.ganhos = {};
    this.eco = null;
    this.tema = 'silencio';
  }
}
