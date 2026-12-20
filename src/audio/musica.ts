import { camadasMusica } from '../fear/medo';
import type { Motor } from './motor';

export type Tema = 'zumbido' | 'dreamcore' | 'silencio';

const BATIDA = 60 / 70;
/** Melodia original em lá menor pentatônico (graus em semitons; null = pausa). */
const MELODIA = [0, 7, 3, null, 10, 7, 12, null, 3, 5, 7, 3, 0, null, -2, null];
const BASE_HZ = 440;

/** Três camadas sincronizadas: base (caixinha), pulso e distorção, dosadas pelo medo. */
export class Musica {
  private tema: Tema = 'silencio';
  private nos: AudioNode[] = [];
  private ganhos: Partial<Record<'volume' | 'base' | 'pulso' | 'distorcao', GainNode>> = {};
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
    if (tema === 'zumbido') this.zumbido([60, 120, 182], this.ganhos.base!, 0.05);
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
    if (!ctx || this.tema !== 'dreamcore') return;
    const c = camadasMusica(medo);
    const t = ctx.currentTime;
    this.ganhos.volume!.gain.setTargetAtTime(c.volume, t, 0.1);
    this.ganhos.base!.gain.setTargetAtTime(c.base, t, 0.1);
    this.ganhos.pulso!.gain.setTargetAtTime(c.pulso, t, 0.1);
    this.ganhos.distorcao!.gain.setTargetAtTime(c.distorcao * (0.4 + 0.6 * psicodelia), t, 0.1);
    if (this.proxima < t) this.proxima = t + 0.05; // Voltou de uma pausa: não despeja notas atrasadas.
    while (this.proxima < t + 0.3) {
      this.tocarPasso(this.proxima);
      this.proxima += BATIDA / 2;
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
    this.tema = 'silencio';
  }
}
