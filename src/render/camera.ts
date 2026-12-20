import * as THREE from 'three';
import { primeiraBatida, type Caixa } from '../core/colisao';
import { JOGADOR } from '../core/config';
import { direitaDe, frenteDe, v } from '../core/math';
import type { Jogador } from '../player/jogador';

const DISTANCIA = 2.6;
const OMBRO = 0.45;
const TRANSICAO = 0.25;
/** Com o braço menor que isto a câmera estaria dentro da cabeça: some o boneco. */
const BRACO_MINIMO = 0.6;

export interface AjustesCamera {
  terceira: boolean;
  caixas: readonly Caixa[];
  balanco: boolean;
  tremor: number;
  tetoBaixo: boolean;
}

/** Primeira e terceira pessoa, com braço que encurta antes de atravessar paredes. */
export class CameraJogo {
  private mistura = 0;
  private fase = 0;
  private olhos: number = JOGADOR.olhos;
  private braco: number = DISTANCIA;

  get emTerceira(): boolean {
    return this.mistura > 0.4 && this.braco >= BRACO_MINIMO;
  }

  /** Posição dos olhos (usada também pela fotografia). */
  primeiraPessoa(camera: THREE.PerspectiveCamera, j: Jogador): void {
    camera.position.set(j.pos.x, this.olhos, j.pos.z);
    camera.rotation.set(j.pitch, j.yaw, 0, 'YXZ');
  }

  private ombro(j: Jogador, ajustes: AjustesCamera): THREE.Vector3 {
    const f = frenteDe(j.yaw);
    const d = direitaDe(j.yaw);
    const atras = DISTANCIA * Math.cos(j.pitch);
    const desejada = v(j.pos.x + d.x * OMBRO - f.x * atras, j.pos.z + d.z * OMBRO - f.z * atras);
    const livre = Math.max(0, primeiraBatida(j.pos, desejada, ajustes.caixas, 1.6) - 0.08);
    const altura = this.olhos + 0.25 - Math.sin(j.pitch) * DISTANCIA;
    this.braco = Math.hypot(desejada.x - j.pos.x, desejada.z - j.pos.z) * livre;
    return new THREE.Vector3(
      j.pos.x + (desejada.x - j.pos.x) * livre,
      Math.min(ajustes.tetoBaixo ? 2.7 : 6, Math.max(0.35, altura)),
      j.pos.z + (desejada.z - j.pos.z) * livre,
    );
  }

  aplicar(camera: THREE.PerspectiveCamera, j: Jogador, dt: number, ajustes: AjustesCamera): void {
    const passo = dt / TRANSICAO;
    this.mistura = Math.min(1, Math.max(0, this.mistura + (ajustes.terceira ? passo : -passo)));
    const alvoOlhos = j.agachado ? JOGADOR.olhosAgachado : JOGADOR.olhos;
    this.olhos += (alvoOlhos - this.olhos) * Math.min(1, dt * 12);
    this.fase += dt * j.velocidade * 3.2;

    this.primeiraPessoa(camera, j);
    if (ajustes.balanco && j.movendo) camera.position.y += Math.sin(this.fase * 2) * 0.035 * (1 - this.mistura);
    if (this.mistura > 0) camera.position.lerp(this.ombro(j, ajustes), this.mistura);
    if (ajustes.tremor > 0) {
      camera.rotation.z = Math.sin(this.fase + performance.now() / 90) * 0.012 * ajustes.tremor;
    }
  }
}
