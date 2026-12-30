import type { Vec2 } from '../core/math';
import type { NomeSom } from '../floors/tipos';
import type { Canal, Motor } from './motor';
import type { Amostra, VozDoChefe } from './receitas';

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

  /** Toca um som pronto. Devolve falso se ele ainda não chegou da oficina. */
  private pronta(nome: Amostra, pos: Vec2 | undefined, vol: number, ritmo = 1, canal: Canal = 'efeitos'): boolean {
    const buffer = this.motor.amostra(nome);
    const destino = buffer && this.motor.destino(canal, pos);
    if (!buffer || !destino) return false;
    const ctx = this.motor.ctx!;
    const fonte = ctx.createBufferSource();
    fonte.buffer = buffer;
    fonte.playbackRate.value = ritmo;
    const ganho = ctx.createGain();
    ganho.gain.value = vol;
    fonte.connect(ganho).connect(destino);
    fonte.start();
    return true;
  }

  /** Vozes que não param: duas quedas-d'água, as mais perto, e a marola da piscina em volta. */
  private vozes: { ganho: GainNode; lugar: PannerNode | null; onde: Vec2 | null }[] | null = null;

  private abrirVozes(): typeof this.vozes {
    const [jorro, marola] = [this.motor.amostra('jorro'), this.motor.amostra('marola')];
    if (!jorro || !marola) return null;
    const ctx = this.motor.ctx!;
    return [jorro, jorro, marola].map((buffer, i) => {
      const destino = this.motor.destino('efeitos', i < 2 ? { x: 0, z: 0 } : undefined)!;
      const fonte = ctx.createBufferSource();
      fonte.buffer = buffer;
      fonte.loop = true;
      fonte.playbackRate.value = [1, 0.88, 1][i]!;
      const ganho = ctx.createGain();
      ganho.gain.value = 0;
      fonte.connect(ganho).connect(destino);
      fonte.start(0, i * 1.7);
      const lugar = destino instanceof PannerNode ? destino : null;
      if (lugar) {
        lugar.refDistance = 2.2;
        lugar.rolloffFactor = 1.5;
      }
      return { ganho, lugar, onde: null };
    });
  }

  /** Chamado a cada quadro. `null` = andar sem água: tudo se cala. */
  ambiente(cascatas: readonly Vec2[] | null, ouvinte: Vec2): void {
    this.motor.ecoar(cascatas ? 0.34 : 0);
    if (!this.vozes && cascatas) this.vozes = this.abrirVozes();
    if (!this.vozes) return;
    const agora = this.motor.ctx!.currentTime;
    const longe = (p: Vec2): number => Math.hypot(p.x - ouvinte.x, p.z - ouvinte.z);
    const perto = [...(cascatas ?? [])].sort((a, b) => longe(a) - longe(b)).slice(0, 2);
    const livres = perto.filter((p) => !this.vozes!.some((voz) => voz.onde === p));
    this.vozes.forEach((voz, i) => {
      if (i === 2) return void voz.ganho.gain.setTargetAtTime(cascatas ? 0.13 : 0, agora, 0.6);
      if (voz.onde && !perto.includes(voz.onde)) {
        // Baixa antes de mudar de lugar: o som não pula de um lado para o outro.
        voz.ganho.gain.setTargetAtTime(0, agora, 0.15);
        if (voz.ganho.gain.value < 0.01) voz.onde = null;
        return;
      }
      if (!voz.onde) {
        const p = livres.shift();
        if (!p) return;
        voz.onde = p;
        voz.lugar!.positionX.value = p.x;
        voz.lugar!.positionZ.value = p.z;
      }
      voz.ganho.gain.setTargetAtTime(0.5, agora, 0.4);
    });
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
      // Rodinhas de mala passando nas juntas do piso, com uma que range.
      mala: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            ...[0, 0.17, 0.34, 0.52, 0.7].map((atraso, i) => ({ freq: 176 - (i % 2) * 22, ate: 92, dur: 0.06, vol: 0.32, atraso })),
            { freq: 1240, ate: 1410, dur: 0.16, vol: 0.035, forma: 'triangle' as const, atraso: 0.3 },
          ],
          [{ filtro: 420, ate: 360, dur: 0.85, vol: 0.3 }, ...[0, 0.17, 0.34, 0.52, 0.7].map((atraso) => ({ filtro: 1900, dur: 0.03, vol: 0.28, atraso }))],
        ),
      // Borracha contra borracha: três guinchos curtos, cada um torcendo para um lado.
      balao: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [0, 0.24, 0.41].flatMap((atraso, i) => [
            { freq: 520 + i * 90, ate: 760 - i * 130, dur: 0.15, vol: 0.09, forma: 'sawtooth' as const, atraso },
            { freq: 538 + i * 94, ate: 735 - i * 118, dur: 0.15, vol: 0.07, forma: 'square' as const, atraso },
          ]),
          [{ filtro: 1500, ate: 900, dur: 0.55, vol: 0.09 }],
        ),
      // Boneco que ri com a pilha acabando: cada "ha" sai mais grave e mais atrasado.
      risada: () =>
        this.tocarEm(
          'voz',
          pos,
          [0, 0.17, 0.36, 0.58, 0.84, 1.16, 1.56].flatMap((atraso, i) => [
            { freq: 430 - i * 46, ate: 330 - i * 40, dur: 0.13 + i * 0.03, vol: 0.2, forma: 'square' as const, atraso },
            { freq: 652 - i * 71, ate: 480 - i * 58, dur: 0.11 + i * 0.03, vol: 0.1, forma: 'sawtooth' as const, atraso },
          ]),
          [{ filtro: 900, ate: 300, dur: 1.9, vol: 0.06 }],
        ),
      // Estalo seco e, atrás dele, o ar que some.
      estouro: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [{ freq: 210, ate: 48, dur: 0.16, vol: 0.9 }, { freq: 940, ate: 260, dur: 0.05, vol: 0.4, forma: 'square' }],
          [{ filtro: 4200, ate: 1500, dur: 0.07, vol: 1 }, { filtro: 1800, ate: 380, dur: 0.6, vol: 0.2, atraso: 0.05 }],
        ),
      // Ar passando por um bico apertado, subindo.
      encher: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [{ freq: 330, ate: 940, dur: 1.1, vol: 0.09, forma: 'sawtooth' }, { freq: 341, ate: 1010, dur: 1.1, vol: 0.07, forma: 'square' }],
          [{ filtro: 1200, ate: 3400, dur: 1.2, vol: 0.26 }],
        ),
      // Alguém chama de outro cômodo: duas sílabas cantadas, a segunda caindo, abafadas pela parede.
      chamado: () =>
        this.tocarEm(
          'voz',
          pos,
          [
            { freq: 392, ate: 440, dur: 0.42, vol: 0.2, forma: 'triangle' },
            { freq: 784, ate: 872, dur: 0.38, vol: 0.05 },
            { freq: 440, ate: 318, dur: 1.15, vol: 0.24, forma: 'triangle', atraso: 0.46 },
            { freq: 447, ate: 309, dur: 1.15, vol: 0.12, forma: 'sawtooth', atraso: 0.46 },
            { freq: 872, ate: 620, dur: 0.9, vol: 0.05, atraso: 0.5 },
          ],
          [{ filtro: 1100, ate: 700, dur: 1.5, vol: 0.05 }],
        ),
      // Louça assentando na madeira e uma caixinha que concorda.
      lugar: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 180, ate: 96, dur: 0.12, vol: 0.5 },
            ...[698, 880, 1047].map((freq, i) => ({ freq, dur: 1.2, vol: 0.13, atraso: 0.16 + i * 0.16 })),
          ],
          [{ filtro: 1600, dur: 0.04, vol: 0.3 }],
        ),
      // Pernas compridas e finas batendo na terra, uma de cada vez, com a junta estalando.
      pernas: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [0, 0.19, 0.45, 0.62].flatMap((atraso, i) => [
            { freq: 260 - i * 18, ate: 70, dur: 0.07, vol: 0.4, atraso },
            { freq: 1900 + i * 160, ate: 900, dur: 0.03, vol: 0.09, forma: 'square' as const, atraso: atraso + 0.06 },
          ]),
          [0, 0.19, 0.45, 0.62].map((atraso) => ({ filtro: 1300, dur: 0.05, vol: 0.24, atraso })),
        ),
      // O olhar te segura: o som some para dentro e sobra um agudo parado no ouvido.
      olhar: () =>
        this.tocarEm(
          'efeitos',
          undefined,
          [
            { freq: 90, ate: 34, dur: 1.5, vol: 0.7 },
            { freq: 1480, ate: 1473, dur: 1.4, vol: 0.06 },
            { freq: 1555, ate: 1562, dur: 1.4, vol: 0.05 },
            { freq: 240, ate: 980, dur: 0.4, vol: 0.11, forma: 'sawtooth' },
          ],
          [{ filtro: 400, ate: 2600, dur: 0.4, vol: 0.3 }],
        ),
      // Moldura de ferro girando no pino, com o vidro cantando no fim.
      espelho: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 142, ate: 118, dur: 0.4, vol: 0.13, forma: 'sawtooth' },
            { freq: 96, ate: 52, dur: 0.14, vol: 0.45, atraso: 0.38 },
            { freq: 2093, dur: 0.9, vol: 0.05, atraso: 0.4 },
          ],
          [{ filtro: 900, ate: 500, dur: 0.4, vol: 0.16 }],
        ),
      // A luz encontra o próximo espelho: vidro que acende.
      clarao: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [622, 932, 1245, 1865].map((freq, i) => ({ freq, ate: freq * 1.01, dur: 1.5, vol: 0.12 - i * 0.02, atraso: i * 0.07 })),
          [{ filtro: 1800, ate: 5200, dur: 0.6, vol: 0.12 }],
        ),
      // Bocejo de uma garganta grande demais: puxa o ar, sobe, e solta descendo até sumir.
      bocejo: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            { freq: 118, ate: 236, dur: 0.9, vol: 0.1, forma: 'sawtooth' },
            { freq: 240, ate: 74, dur: 2.1, vol: 0.2, atraso: 0.8, forma: 'sawtooth' },
            { freq: 243, ate: 71, dur: 2.2, vol: 0.3, atraso: 0.8, forma: 'triangle' },
            { freq: 62, ate: 38, dur: 2.2, vol: 0.4, atraso: 0.9 },
          ],
          [
            { filtro: 380, ate: 1500, dur: 0.9, vol: 0.2 },
            { filtro: 1300, ate: 260, dur: 2.2, vol: 0.32, atraso: 0.85 },
          ],
        ),
      // Corda de relógio: três dentes da catraca e a mola que geme.
      corda: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [
            ...[0, 0.07, 0.14].map((atraso, i) => ({ freq: 1500 + i * 130, ate: 700, dur: 0.035, vol: 0.16, forma: 'square' as const, atraso })),
            { freq: 310, ate: 350, dur: 0.22, vol: 0.05, forma: 'sawtooth' },
          ],
          [0, 0.07, 0.14].map((atraso) => ({ filtro: 2600, dur: 0.03, vol: 0.24, atraso })),
        ),
      // Martelinho entre duas campainhas, e o tique-taque que volta.
      despertar: () =>
        this.tocarEm('efeitos', pos, [
          ...Array.from({ length: 16 }, (_, i) => ({ freq: i % 2 ? 2093 : 1865, dur: 0.16, vol: 0.13, atraso: i * 0.055 })),
          ...[1.2, 1.5, 1.8, 2.1].map((atraso, i) => ({ freq: i % 2 ? 1250 : 1650, ate: 800, dur: 0.03, vol: 0.16, forma: 'square' as const, atraso })),
        ]),
      agua: () =>
        this.tocarEm(
          'efeitos',
          pos,
          [0.35, 0.62, 0.85, 1.1].map((atraso, i) => ({ freq: 520 + i * 110, ate: 980, dur: 0.09, vol: 0.12, atraso })),
          [
            { filtro: 2100, ate: 1300, dur: 1.1, vol: 0.3 },
            { filtro: 900, ate: 2600, dur: 0.4, vol: 0.4, atraso: 0.3 },
            { filtro: 1200, ate: 500, dur: 0.5, vol: 0.3, atraso: 0.7 },
          ],
        ),
      tobogan: () => void this.pronta('descida', pos, 0.6),
      bolinhas: () => void this.pronta('bolinhas', pos, 1.1),
      mergulho: () =>
        this.pronta('queda', pos, pos ? 1 : 0.75, 0.94 + Math.random() * 0.12) || this.tocarEm('efeitos', pos, [{ freq: 210, ate: 62, dur: 0.22, vol: 0.5 }, { freq: 190, ate: 470, dur: 0.14, vol: 0.2, atraso: 0.2 }], [{ filtro: 1400, ate: 520, dur: 0.5, vol: 0.6 }]),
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

  private passada = 0;

  /** Sapato que sai do chão e volta: no seco, um baque; na água quem fala é o mergulho. */
  pulo(): void {
    this.tocarEm('efeitos', undefined, [], [{ filtro: 700, ate: 1500, dur: 0.14, vol: 0.07 }]);
  }

  /** Mãos na borda, pano raspando e o corpo passando. */
  travessia(): void {
    this.tocarEm('efeitos', undefined, [{ freq: 150, ate: 90, dur: 0.09, vol: 0.28 }], [{ filtro: 900, ate: 420, dur: 0.32, vol: 0.16 }, { filtro: 2600, dur: 0.06, vol: 0.1 }]);
  }

  /** O aviso do bote: o ar entra pela garganta e a voz desce até o ronco. */
  investida(pos: Vec2): void {
    this.tocarEm('efeitos', pos, [{ freq: 210, ate: 58, dur: 0.5, vol: 0.3, forma: 'sawtooth' }, { freq: 223, ate: 61, dur: 0.5, vol: 0.24, forma: 'sawtooth' }], [{ filtro: 500, ate: 2400, dur: 0.48, vol: 0.4 }, { filtro: 900, ate: 260, dur: 0.5, vol: 0.5, atraso: 0.5 }]);
  }

  pouso(naAgua: boolean): void {
    if (naAgua) return;
    this.tocarEm('efeitos', undefined, [{ freq: 105, ate: 52, dur: 0.14, vol: 0.4 }], [{ filtro: 420, dur: 0.1, vol: 0.3 }]);
  }

  passo(correndo: boolean, agachado: boolean, naAgua = false): void {
    const vol = correndo ? 0.3 : agachado ? 0.05 : 0.14;
    if (naAgua) {
      const jeito = correndo ? 'correr' : agachado ? 'agachar' : 'andar';
      this.passada = (this.passada + 1 + Math.floor(Math.random() * 2)) % (jeito === 'andar' ? 4 : 3);
      // Nunca o mesmo passo duas vezes: outra gravação, outro tom e outra força.
      const forca = { andar: 0.42, correr: 0.68, agachar: 0.15 }[jeito] * (0.85 + Math.random() * 0.3);
      if (this.pronta(`${jeito}${this.passada}` as Amostra, undefined, forca, 0.9 + Math.random() * 0.22)) return;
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

  /** O bote: o grito na cara de quem foi pego, com uma pancada grave por baixo. `voz`: qual garganta. */
  captura(voz: VozDoChefe | null = 0): void {
    if (voz !== null && this.pronta(`grito${voz}`, undefined, 1.15)) {
      this.pronta(`grito${voz}`, undefined, 0.5, 0.52);
      return this.tocarEm('efeitos', undefined, [{ freq: 88, ate: 30, dur: 1.1, vol: 0.9 }], [{ filtro: 300, dur: 0.3, vol: 0.7 }]);
    }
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
