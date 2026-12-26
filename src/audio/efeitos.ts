import type { Vec2 } from '../core/math';
import type { NomeSom } from '../floors/tipos';
import type { Canal, Motor } from './motor';

interface Nota {
  freq: number;
  dur: number;
  vol: number;
  atraso?: number;
  forma?: OscillatorType;
  ate?: number;
}

interface Chiado {
  dur: number;
  vol: number;
  filtro: number;
  atraso?: number;
  ate?: number;
}

/** Todos os efeitos são sintetizados na hora: nenhum arquivo de áudio. */
export class Efeitos {
  constructor(private readonly motor: Motor) {}

  private envelope(dur: number, vol: number, atraso: number, destino: AudioNode): GainNode {
    const ctx = this.motor.ctx!;
    const g = ctx.createGain();
    const t = ctx.currentTime + atraso;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(destino);
    return g;
  }

  private nota(n: Nota, destino: AudioNode): void {
    const ctx = this.motor.ctx!;
    const t = ctx.currentTime + (n.atraso ?? 0);
    const osc = ctx.createOscillator();
    osc.type = n.forma ?? 'sine';
    osc.frequency.setValueAtTime(n.freq, t);
    if (n.ate) osc.frequency.exponentialRampToValueAtTime(n.ate, t + n.dur);
    osc.connect(this.envelope(n.dur, n.vol, n.atraso ?? 0, destino));
    osc.start(t);
    osc.stop(t + n.dur + 0.05);
  }

  private chiado(c: Chiado, destino: AudioNode): void {
    const ctx = this.motor.ctx!;
    const t = ctx.currentTime + (c.atraso ?? 0);
    const fonte = ctx.createBufferSource();
    fonte.buffer = this.motor.ruido();
    fonte.loop = true;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.setValueAtTime(c.filtro, t);
    if (c.ate) filtro.frequency.exponentialRampToValueAtTime(c.ate, t + c.dur);
    fonte.connect(filtro).connect(this.envelope(c.dur, c.vol, c.atraso ?? 0, destino));
    fonte.start(t);
    fonte.stop(t + c.dur + 0.05);
  }

  private tocarEm(canal: Canal, pos: Vec2 | undefined, notas: Nota[], chiados: Chiado[] = []): void {
    const destino = this.motor.destino(canal, pos);
    if (!destino) return;
    for (const n of notas) this.nota(n, destino);
    for (const c of chiados) this.chiado(c, destino);
  }

  tocar(nome: NomeSom, pos?: Vec2): void {
    const receitas: Record<NomeSom, () => void> = {
      porta: () => this.tocarEm('efeitos', pos, [{ freq: 90, ate: 55, dur: 0.3, vol: 0.5, atraso: 0.25 }], [{ filtro: 500, ate: 900, dur: 0.35, vol: 0.25 }]),
      estrondo: () => this.tocarEm('efeitos', pos, [{ freq: 70, ate: 30, dur: 0.6, vol: 1 }], [{ filtro: 300, dur: 0.4, vol: 0.9 }]),
      interruptor: () => this.tocarEm('efeitos', pos, [{ freq: 1800, dur: 0.04, vol: 0.3, forma: 'square' }], [{ filtro: 2500, dur: 0.05, vol: 0.4 }]),
      pegar: () => this.tocarEm('efeitos', pos, [{ freq: 660, dur: 0.25, vol: 0.3 }, { freq: 990, dur: 0.4, vol: 0.25, atraso: 0.12 }]),
      telefone: () => this.tocarEm('voz', pos, [0, 0.5].flatMap((atraso) => [440, 480].map((freq) => ({ freq, dur: 0.35, vol: 0.18, atraso })))),
      janela: () => this.tocarEm('efeitos', pos, [], [{ filtro: 1200, ate: 300, dur: 0.5, vol: 0.35 }]),
      vitoria: () => this.tocarEm('efeitos', pos, [523, 659, 784, 1047, 1319].map((freq, i) => ({ freq, dur: 1.4, vol: 0.22, atraso: i * 0.22 }))),
      batidas: () => this.batidas(pos, 0.9),
      batidasLonge: () => this.batidas(pos, 0.5),
      rangido: () => this.rangido(pos),
      // Corrente que falha: três trechos com buracos no meio e um estalo entre eles.
      zumbido: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 120, dur: 0.7, vol: 0.13, forma: 'sawtooth' },
            { freq: 121.3, dur: 0.7, vol: 0.1, forma: 'sawtooth' },
            { freq: 60, dur: 0.9, vol: 0.22 },
            { freq: 240, ate: 233, dur: 0.22, vol: 0.09, forma: 'square', atraso: 0.62 },
            { freq: 120, ate: 116, dur: 0.6, vol: 0.12, forma: 'sawtooth', atraso: 0.92 },
          ],
          [{ filtro: 3600, dur: 0.05, vol: 0.16, atraso: 0.6 }, { filtro: 2600, dur: 0.14, vol: 0.09, atraso: 0.88 }],
        ),
      // Alavanca pesada: estalo do metal, baque da caixa e a corrente que morre.
      disjuntor: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 95, ate: 38, dur: 0.32, vol: 0.6 },
            { freq: 740, ate: 510, dur: 0.09, vol: 0.09, forma: 'triangle' },
            { freq: 120, ate: 41, dur: 0.95, vol: 0.12, forma: 'sawtooth', atraso: 0.06 },
          ],
          [{ filtro: 2100, dur: 0.05, vol: 0.5 }, { filtro: 850, dur: 0.11, vol: 0.32, atraso: 0.04 }],
        ),
      erro: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 155, dur: 0.24, vol: 0.13, forma: 'square' },
            { freq: 116, dur: 0.45, vol: 0.14, forma: 'square', atraso: 0.27 },
            { freq: 58, dur: 0.55, vol: 0.28, atraso: 0.27 },
          ],
          [{ filtro: 2900, dur: 0.05, vol: 0.2, atraso: 0.25 }],
        ),
      // As lâmpadas caem em fileira, cada vez mais longe, e o zumbido escorre até sumir.
      apagao: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 120, ate: 27, dur: 2.4, vol: 0.34 },
            { freq: 240, ate: 48, dur: 1.9, vol: 0.07, forma: 'sawtooth' },
            ...[0, 0.36, 0.76, 1.22].map((atraso, i) => ({ freq: 84 - i * 7, ate: 36, dur: 0.3, vol: 0.42 - i * 0.09, atraso })),
          ],
          [0, 0.36, 0.76, 1.22].map((atraso, i) => ({ filtro: 1500 - i * 260, dur: 0.07, vol: 0.3 - i * 0.06, atraso })),
        ),
      // Um sopro que passa e duas cordas desafinadas: assusta sem estourar o ouvido.
      vulto: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 620, ate: 540, dur: 0.7, vol: 0.2, forma: 'sawtooth' },
            { freq: 657, ate: 590, dur: 0.7, vol: 0.18, forma: 'sawtooth' },
            { freq: 55, ate: 38, dur: 0.5, vol: 0.55 },
          ],
          [{ filtro: 500, ate: 3200, dur: 0.45, vol: 0.45 }],
        ),
      // O Vizinho escancara a porta: ar grosso saindo de um corpo oco, com duas vozes desafinadas.
      grito: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 196, ate: 82, dur: 1.5, vol: 0.34, forma: 'sawtooth' },
            { freq: 207, ate: 77, dur: 1.5, vol: 0.3, forma: 'sawtooth' },
            { freq: 740, ate: 390, dur: 1, vol: 0.1, forma: 'square', atraso: 0.08 },
            { freq: 46, ate: 31, dur: 1.7, vol: 0.7 },
          ],
          [{ filtro: 900, ate: 340, dur: 1.4, vol: 0.55 }, { filtro: 2600, ate: 1300, dur: 0.8, vol: 0.2, atraso: 0.1 }],
        ),
      // O Zumbido: a corrente sobe até virar voz.
      guincho: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 120, ate: 940, dur: 0.75, vol: 0.2, forma: 'sawtooth' },
            { freq: 127, ate: 1010, dur: 0.75, vol: 0.18, forma: 'sawtooth' },
            { freq: 980, ate: 410, dur: 0.9, vol: 0.17, forma: 'sawtooth', atraso: 0.7 },
            { freq: 1046, ate: 372, dur: 0.9, vol: 0.15, forma: 'square', atraso: 0.7 },
            { freq: 60, ate: 34, dur: 1.6, vol: 0.65 },
          ],
          [{ filtro: 3400, ate: 1100, dur: 1.3, vol: 0.4, atraso: 0.25 }],
        ),
      // Bolhas que sobem: cada uma é uma nota curta que escorrega para cima.
      borbulha: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [0, 0.13, 0.22, 0.4, 0.49, 0.71].map((atraso, i) => ({ freq: 150 + ((i * 53) % 110), ate: 390 + ((i * 97) % 210), dur: 0.12, vol: 0.2, atraso })),
          [{ filtro: 240, ate: 520, dur: 0.9, vol: 0.12 }],
        ),
      // O Banhista: um urro por dentro da água, que rompe a superfície no fim.
      urro: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 58, ate: 132, dur: 0.8, vol: 0.6, forma: 'sawtooth' },
            { freq: 174, ate: 71, dur: 1.2, vol: 0.3, forma: 'sawtooth', atraso: 0.45 },
            { freq: 185, ate: 66, dur: 1.2, vol: 0.28, forma: 'sawtooth', atraso: 0.45 },
            { freq: 612, ate: 244, dur: 0.9, vol: 0.1, forma: 'square', atraso: 0.5 },
          ],
          [{ filtro: 260, ate: 1500, dur: 0.7, vol: 0.5 }, { filtro: 1500, ate: 420, dur: 1.1, vol: 0.5, atraso: 0.5 }],
        ),
      mergulho: () =>
        this.tocarEm('efeitos', pos, [{ freq: 210, ate: 62, dur: 0.22, vol: 0.5 }, { freq: 190, ate: 470, dur: 0.14, vol: 0.2, atraso: 0.2 }], [{ filtro: 1400, ate: 520, dur: 0.5, vol: 0.6 }]),
      // Volante enferrujado, o tampo que solta e o ralo engolindo tudo.
      dreno: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 320, ate: 250, dur: 0.35, vol: 0.09, forma: 'sawtooth' },
            { freq: 78, ate: 40, dur: 0.5, vol: 0.7, atraso: 0.4 },
            ...[0.9, 1.25, 1.55, 2, 2.35].map((atraso, i) => ({ freq: 260 - i * 28, ate: 92, dur: 0.3, vol: 0.22, atraso })),
          ],
          [{ filtro: 620, ate: 210, dur: 2.6, vol: 0.5, atraso: 0.5 }],
        ),
      obturador: () => this.tocarEm('efeitos', pos, [], [{ filtro: 3000, dur: 0.06, vol: 0.6 }, { filtro: 1800, dur: 0.09, vol: 0.5, atraso: 0.1 }]),
    };
    receitas[nome]();
  }

  /** Porta de madeira abrindo bem devagar: a dobradiça prende, solta e prende de novo, por 3 s. */
  private rangido(pos?: Vec2): void {
    const destino = this.motor.destino('efeitos', pos);
    if (!destino) return;
    const ctx = this.motor.ctx!;
    const t = ctx.currentTime;
    const dur = 3;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    const volume = ctx.createGain();
    volume.gain.setValueAtTime(0, t);
    osc.frequency.setValueAtTime(74, t);
    for (let quando = 0.12; quando < dur - 0.4; ) {
      const trecho = 0.1 + Math.random() * 0.24;
      const andamento = quando / dur;
      // Sobe até o meio do caminho da porta e cai no fim.
      const forca = Math.sin(Math.PI * Math.min(1, andamento + 0.12)) * (0.55 + Math.random() * 0.45);
      osc.frequency.linearRampToValueAtTime(74 + 58 * Math.sin(Math.PI * andamento) + Math.random() * 16, t + quando + trecho);
      volume.gain.linearRampToValueAtTime(0.3 * forca, t + quando + trecho * 0.35);
      volume.gain.linearRampToValueAtTime(0.05 * forca, t + quando + trecho);
      quando += trecho;
    }
    volume.gain.linearRampToValueAtTime(0, t + dur);
    // Duas ressonâncias de madeira oca.
    for (const [freq, q] of [[310, 5], [820, 8]] as const) {
      const caixa = ctx.createBiquadFilter();
      caixa.type = 'bandpass';
      caixa.frequency.value = freq;
      caixa.Q.value = q;
      osc.connect(caixa).connect(volume);
    }
    volume.connect(destino);
    osc.start(t);
    osc.stop(t + dur + 0.05);
    this.chiado({ filtro: 260, ate: 420, dur, vol: 0.035 }, destino);
  }

  passo(correndo: boolean, agachado: boolean, naAgua = false): void {
    const vol = correndo ? 0.3 : agachado ? 0.05 : 0.14;
    if (naAgua) {
      const tom = 230 + Math.random() * 90;
      return this.tocarEm('efeitos', undefined, [{ freq: tom, ate: tom * 1.7, dur: 0.1, vol: vol * 0.5, atraso: 0.06 }], [{ filtro: 1100 + Math.random() * 400, ate: 480, dur: 0.24, vol: vol * 1.3 }]);
    }
    this.tocarEm('efeitos', undefined, [], [{ filtro: 380 + Math.random() * 120, dur: 0.09, vol }]);
  }

  /** Três batidas: a assinatura do Vizinho. */
  batidas(pos?: Vec2, vol = 0.8): void {
    this.tocarEm('efeitos', pos, [0, 0.42, 0.84].map((atraso) => ({ freq: 140, ate: 80, dur: 0.16, vol, atraso })));
  }

  coracao(medo: number): void {
    const vol = 0.15 + 0.45 * medo;
    this.tocarEm('efeitos', undefined, [0, 0.18].map((atraso) => ({ freq: 62, ate: 40, dur: 0.14, vol, atraso })));
  }

  respiracao(medo: number): void {
    this.tocarEm('voz', undefined, [], [{ filtro: 700, ate: 1100, dur: 0.5, vol: 0.05 + 0.1 * medo }]);
  }

  /** O bote: pancada grave, vozes que caem e o ar todo de uma vez. */
  captura(): void {
    this.tocarEm(
      'efeitos',
      undefined,
      [
        { freq: 88, ate: 30, dur: 1.1, vol: 0.85 },
        { freq: 880, ate: 210, dur: 1, vol: 0.26, forma: 'sawtooth' },
        { freq: 932, ate: 198, dur: 1, vol: 0.24, forma: 'sawtooth' },
        { freq: 1318, ate: 330, dur: 0.8, vol: 0.12, forma: 'square' },
      ],
      [{ filtro: 1800, ate: 400, dur: 1, vol: 0.6 }],
    );
  }
}
