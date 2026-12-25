import { camadasMusica } from '../fear/medo';
import type { Motor } from './motor';

export type Tema = 'zumbido' | 'dreamcore' | 'backroom' | 'terror' | 'silencio';

/** Melodia original do menu: caixinha quebrada em ré menor, com o trítono rondando. */
const TERROR = [0, null, 6, 5, null, 1, 0, null, 8, null, 7, 6, null, null, 1, null, 12, null, 11, 6, null, 5, 3, null, 1, null, 0, null, -6, null, null, null];
const PASSO_DO_TERROR = 0.46;
const RE_HZ = 293.66;

const BATIDA = 60 / 70;
/** Melodia original em lá menor pentatônico (graus em semitons; null = pausa). */
const MELODIA = [0, 7, 3, null, 10, 7, 12, null, 3, 5, 7, 3, 0, null, -2, null];
const BASE_HZ = 440;

/** Três camadas sincronizadas: base (caixinha), pulso e distorção, dosadas pelo medo. */
export class Musica {
  private tema: Tema = 'silencio';
  private nos: AudioNode[] = [];
  private ganhos: Partial<Record<'volume' | 'base' | 'pulso' | 'distorcao', GainNode>> = {};
  private eco: AudioNode | null = null;
  private proxima = 0;
  private passo = 0;

  constructor(private readonly motor: Motor) {}

  usarTema(tema: Tema): void {
    if (tema === this.tema) return;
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

  /** Chamado a cada quadro: agenda as próximas notas e ajusta as camadas. */
  atualizar(medo: number, psicodelia: number): void {
    const ctx = this.motor.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    if (this.tema === 'terror') {
      this.agendar(t, PASSO_DO_TERROR, (quando) => this.passoDoTerror(quando));
      return;
    }
    if (this.tema !== 'dreamcore') return;
    const c = camadasMusica(medo);
    this.ganhos.volume!.gain.setTargetAtTime(c.volume, t, 0.1);
    this.ganhos.base!.gain.setTargetAtTime(c.base, t, 0.1);
    this.ganhos.pulso!.gain.setTargetAtTime(c.pulso, t, 0.1);
    this.ganhos.distorcao!.gain.setTargetAtTime(c.distorcao * (0.4 + 0.6 * psicodelia), t, 0.1);
    this.agendar(t, BATIDA / 2, (quando) => this.tocarPasso(quando));
  }

  private agendar(agora: number, intervalo: number, tocar: (quando: number) => void): void {
    if (this.proxima < agora) this.proxima = agora + 0.05; // Voltou de uma pausa: não despeja notas atrasadas.
    while (this.proxima < agora + 0.3) {
      tocar(this.proxima);
      this.proxima += intervalo;
      this.passo++;
    }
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
