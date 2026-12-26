import * as THREE from 'three';
import { primeiraBatida, type Caixa } from '../core/colisao';
import { JOGADOR } from '../core/config';
import { direitaDe, frenteDe, v, type Vec2 } from '../core/math';
import type { Jogador } from '../player/jogador';

const DISTANCIA = 2.6;
const OMBRO = 0.45;
const TRANSICAO = 0.25;
/** Distância mínima entre a câmera e as paredes: menos que isto e a imagem corta a parede. */
const FOLGA = 0.2;
/** Com o braço menor que isto a câmera estaria dentro da cabeça: some o boneco. */
const BRACO_MINIMO = 0.6;

export interface AjustesCamera {
  terceira: boolean;
  caixas: readonly Caixa[];
  balanco: boolean;
  tremor: number;
  tetoBaixo: boolean;
  /** Altura máxima da câmera num ponto, onde o teto varia. */
  tetoEm?: ((p: Vec2) => number) | undefined;
  /** Altura do chão sob o jogador. */
  chao?: number;
}

/** Primeira e terceira pessoa, com braço que encurta antes de atravessar paredes. */
export class CameraJogo {
  private mistura = 0;
  private fase = 0;
  private olhos: number = JOGADOR.olhos;
  private braco: number = DISTANCIA;
  private chao = 0;

  get emTerceira(): boolean {
    return this.mistura > 0.4 && this.braco >= BRACO_MINIMO;
  }

  /** Posição dos olhos (usada também pela fotografia). */
  primeiraPessoa(camera: THREE.PerspectiveCamera, j: Jogador): void {
    camera.position.set(j.pos.x, this.chao + this.olhos, j.pos.z);
    camera.rotation.set(j.pitch, j.yaw, 0, 'YXZ');
  }

  private ombro(j: Jogador, ajustes: AjustesCamera): THREE.Vector3 {
    const f = frenteDe(j.yaw);
    const d = direitaDe(j.yaw);
    const atras = DISTANCIA * Math.cos(j.pitch);
    const desejada = Math.max(0.35, this.olhos + 0.25 - Math.sin(j.pitch) * DISTANCIA) + this.chao;
    // Olhando para cima a câmera desce: móvel baixo também barra.
    const barra = Math.min(1.6, desejada);
    const caixas = ajustes.caixas
      .filter((c) => c.altura >= barra)
      .map((c) => ({ minX: c.minX - FOLGA, maxX: c.maxX + FOLGA, minZ: c.minZ - FOLGA, maxZ: c.maxZ + FOLGA, altura: c.altura }));
    // Primeiro para o ombro, depois para trás: parede ao lado não puxa a câmera para dentro da cabeça.
    const avancar = (de: Vec2, dir: Vec2, distancia: number): Vec2 => {
      const livre = Math.max(0, distancia * primeiraBatida(de, v(de.x + dir.x * distancia, de.z + dir.z * distancia), caixas, 0) - 0.01);
      return v(de.x + dir.x * livre, de.z + dir.z * livre);
    };
    const lugar = avancar(avancar(j.pos, d, OMBRO), v(-f.x, -f.z), atras);
    const altura = Math.min(ajustes.tetoEm?.(lugar) ?? (ajustes.tetoBaixo ? 2.7 : 6), desejada);
    this.braco = Math.hypot(lugar.x - j.pos.x, altura - this.olhos - this.chao, lugar.z - j.pos.z);
    return new THREE.Vector3(lugar.x, altura, lugar.z);
  }

  aplicar(camera: THREE.PerspectiveCamera, j: Jogador, dt: number, ajustes: AjustesCamera): void {
    const passo = dt / TRANSICAO;
    this.mistura = Math.min(1, Math.max(0, this.mistura + (ajustes.terceira ? passo : -passo)));
    const alvoOlhos = j.agachado ? JOGADOR.olhosAgachado : JOGADOR.olhos;
    this.olhos += (alvoOlhos - this.olhos) * Math.min(1, dt * 12);
    // Degrau: o corpo desce e sobe sem tranco.
    this.chao += ((ajustes.chao ?? 0) - this.chao) * Math.min(1, dt * 9);
    this.fase += dt * j.velocidade * 3.2;

    this.primeiraPessoa(camera, j);
    if (ajustes.balanco && j.movendo) camera.position.y += Math.sin(this.fase * 2) * 0.035 * (1 - this.mistura);
    if (this.mistura > 0) camera.position.lerp(this.ombro(j, ajustes), this.mistura);
    if (ajustes.tremor > 0) {
      camera.rotation.z = Math.sin(this.fase + performance.now() / 90) * 0.012 * ajustes.tremor;
    }
  }
}
