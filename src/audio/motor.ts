import { frenteDe, type Vec2 } from '../core/math';
import type { Opcoes } from '../core/save';

import { TAXA } from './agua';
import type { Amostra } from './receitas';

export type Canal = 'musica' | 'efeitos' | 'voz';

/** Contexto de áudio e mixagem. Só nasce depois do primeiro clique do jogador. */
export class Motor {
  ctx: AudioContext | null = null;
  private mestre: GainNode | null = null;
  private canais: Partial<Record<Canal, GainNode>> = {};
  private bufferDeRuido: AudioBuffer | null = null;
  private readonly amostras = new Map<Amostra, AudioBuffer>();
  private envioDoEco: GainNode | null = null;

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
    this.encomendar();
  }

  /** Pede à oficina os sons de água e os gritos; cada um entra em uso assim que chega. */
  private encomendar(): void {
    if (typeof Worker === 'undefined') return;
    try {
      const oficina = new Worker(new URL('./oficina.ts', import.meta.url), { type: 'module' });
      oficina.onmessage = ({ data }: MessageEvent<{ nome: Amostra; dados: Float32Array<ArrayBuffer> }>) => {
        const buffer = this.ctx!.createBuffer(1, data.dados.length, TAXA);
        buffer.copyToChannel(data.dados, 0);
        this.amostras.set(data.nome, buffer);
        if (data.nome === 'ecoD') this.montarEco();
      };
    } catch {
      // Sem processo à parte: valem os sons simples de sempre.
    }
  }

  amostra(nome: Amostra): AudioBuffer | null {
    return this.amostras.get(nome) ?? null;
  }

  private quantoEcoa = 0;
  /** Salão azulejado devolve cada som. 0 = sala seca. */
  ecoar(quanto: number): void {
    if (quanto === this.quantoEcoa) return;
    this.quantoEcoa = quanto;
    if (this.ctx) this.envioDoEco?.gain.setTargetAtTime(quanto, this.ctx.currentTime, 0.2);
  }

  private montarEco(): void {
    const [e, d] = [this.amostra('ecoE')!, this.amostra('ecoD')!];
    // O eco só aceita a taxa do próprio aparelho: estica as amostras até ela.
    const taxa = this.ctx!.sampleRate;
    const resposta = this.ctx!.createBuffer(2, Math.floor((e.length * taxa) / TAXA) - 2, taxa);
    [e, d].forEach((lado, canal) => {
      const [de, para] = [lado.getChannelData(0), resposta.getChannelData(canal)];
      for (let i = 0; i < para.length; i++) {
        const onde = (i * TAXA) / taxa;
        const k = Math.floor(onde);
        para[i] = de[k]! + ((de[k + 1] ?? 0) - de[k]!) * (onde - k);
      }
    });
    const sala = this.ctx!.createConvolver();
    sala.buffer = resposta;
    this.envioDoEco = this.ctx!.createGain();
    this.envioDoEco.gain.value = this.quantoEcoa;
    this.canais.efeitos!.connect(this.envioDoEco).connect(sala).connect(this.mestre!);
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
    // No iPhone uma ligação deixa o som "interrompido": retomar serve para os dois casos.
    if (this.ctx && this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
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
