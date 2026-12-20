import { frenteDe, type Vec2 } from '../core/math';
import type { Opcoes } from '../core/save';

export type Canal = 'musica' | 'efeitos' | 'voz';

/** Contexto de áudio e mixagem. Só nasce depois do primeiro clique do jogador. */
export class Motor {
  ctx: AudioContext | null = null;
  private mestre: GainNode | null = null;
  private canais: Partial<Record<Canal, GainNode>> = {};
  private bufferDeRuido: AudioBuffer | null = null;

  iniciar(opcoes: Opcoes): void {
    if (this.ctx) return void this.ctx.resume();
    try {
      this.ctx = new AudioContext();
    } catch {
      return; // Sem áudio no navegador: o jogo segue mudo, com legendas.
    }
    const limitador = this.ctx.createDynamicsCompressor();
    limitador.threshold.value = -14;
    limitador.ratio.value = 12;
    this.mestre = this.ctx.createGain();
    this.mestre.connect(limitador).connect(this.ctx.destination);
    for (const nome of ['musica', 'efeitos', 'voz'] as const) {
      const ganho = this.ctx.createGain();
      ganho.connect(this.mestre);
      this.canais[nome] = ganho;
    }
    this.volumes(opcoes);
  }

  volumes(o: Opcoes): void {
    if (!this.mestre) return;
    this.mestre.gain.value = o.volumeGeral;
    this.canais.musica!.gain.value = o.volumeMusica;
    this.canais.efeitos!.gain.value = o.volumeEfeitos;
    this.canais.voz!.gain.value = o.volumeVoz;
  }

  saida(canal: Canal): GainNode | null {
    return this.canais[canal] ?? null;
  }

  suspender(): void {
    void this.ctx?.suspend();
  }

  retomar(): void {
    void this.ctx?.resume();
  }

  ouvinte(pos: Vec2, yaw: number): void {
    const l = this.ctx?.listener;
    if (!l?.positionX) return;
    const f = frenteDe(yaw);
    l.positionX.value = pos.x;
    l.positionY.value = 1.6;
    l.positionZ.value = pos.z;
    l.forwardX.value = f.x;
    l.forwardZ.value = f.z;
  }

  ruido(): AudioBuffer | null {
    if (!this.ctx) return null;
    if (this.bufferDeRuido) return this.bufferDeRuido;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
    this.bufferDeRuido = buffer;
    return buffer;
  }

  /** Nó de saída para um som no mundo (ou direto, se não tiver posição). */
  destino(canal: Canal, pos?: Vec2): AudioNode | null {
    const saida = this.saida(canal);
    if (!this.ctx || !saida || !pos) return saida;
    const p = this.ctx.createPanner();
    p.panningModel = 'HRTF';
    p.refDistance = 4;
    p.rolloffFactor = 0.8;
    p.positionX.value = pos.x;
    p.positionY.value = 1.5;
    p.positionZ.value = pos.z;
    p.connect(saida);
    return p;
  }
}
