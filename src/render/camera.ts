import * as THREE from 'three';
import { primeiraBatida, type Caixa } from '../core/colisao';
import { JOGADOR } from '../core/config';
import { direitaDe, frenteDe, limitar, v, type Vec2 } from '../core/math';
import type { Jogador } from '../player/jogador';
import { cadencia } from './pose';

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
  /** Altura do chão num ponto: a câmera de trás não entra em degrau nem plataforma. */
  chaoEm?: ((p: Vec2) => number) | undefined;
}

/** Primeira e terceira pessoa, com braço que encurta antes de atravessar paredes. */
export class CameraJogo {
  private mistura = 0;
  private fase = 0;
  private olhos: number = JOGADOR.olhos;
  private braco: number = DISTANCIA;
  private chao = 0;
  private queda = 0;
  private tombo = 0;
  private passo = 0;
  private ladeira = 0;
  /** Quanto a vista desce sentado no tobogã. */
  private assento = 0;
  private atravessava = false;
  /** Velocidade para o lado, amaciada: o corpo se inclina junto. */
  private lateral = 0;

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
    const altura = Math.min(ajustes.tetoEm?.(lugar) ?? (ajustes.tetoBaixo ? 2.7 : 6), Math.max(desejada, (ajustes.chaoEm?.(lugar) ?? 0) + 0.35));
    this.braco = Math.hypot(lugar.x - j.pos.x, altura - this.olhos - this.chao, lugar.z - j.pos.z);
    return new THREE.Vector3(lugar.x, altura, lugar.z);
  }

  aplicar(camera: THREE.PerspectiveCamera, j: Jogador, dt: number, ajustes: AjustesCamera): void {
    const passo = dt / TRANSICAO;
    this.mistura = Math.min(1, Math.max(0, this.mistura + (ajustes.terceira ? passo : -passo)));
    const alvoOlhos = j.agachado ? JOGADOR.olhosAgachado : JOGADOR.olhos;
    this.olhos += (alvoOlhos - this.olhos) * Math.min(1, dt * 12);
    // Degrau: o corpo desce e sobe sem tranco. No pulo a altura já é contínua.
    const antes = this.chao;
    if (Math.abs(j.altura - this.chao) > 1.5) this.chao = j.altura;
    else this.chao += (j.altura - this.chao) * Math.min(1, dt * (j.noAr ? 24 : 9));
    // Pousar dobra os joelhos: a vista afunda e volta.
    if (j.noAr) this.queda = Math.max(0, -j.subindo);
    else if (this.queda > 0) {
      this.tombo = Math.min(0.22, this.queda * 0.04);
      this.queda = 0;
    }
    if (this.atravessava && !j.travessia) this.tombo = 0.13;
    this.atravessava = j.travessia !== null;
    this.tombo *= Math.exp(-dt * 7);
    this.fase += j.noAr ? 0 : dt * j.velocidade * cadencia(j.correndo, j.agachado);
    this.passo += ((j.movendo && !j.noAr ? Math.min(1, j.velocidade / JOGADOR.andar) * (j.correndo ? 1.25 : 1) : 0) - this.passo) * Math.min(1, dt * 7);
    const subida = dt > 0 && !j.noAr && j.velocidade > 0.1 ? limitar((this.chao - antes) / dt / j.velocidade, -0.8, 0.8) : 0;
    this.ladeira += (subida - this.ladeira) * Math.min(1, dt * 6);
    this.assento += ((j.sentado ? 0.8 : 0) - this.assento) * Math.min(1, dt * 6);

    this.primeiraPessoa(camera, j);
    camera.position.y -= this.tombo * (1 - Math.min(1, this.tombo)) + this.assento * (1 - this.mistura);
    if (ajustes.balanco) {
      const d = direitaDe(j.yaw);
      this.lateral += ((j.noAr ? 0 : j.embalo.x * d.x + j.embalo.z * d.z) - this.lateral) * Math.min(1, dt * 7);
      const solto = 1 - this.mistura;
      camera.rotation.z -= this.lateral * 0.004 * solto;
      // Passando por cima: a vista mergulha para a frente, apoiada num braço.
      if (j.travessia) {
        const meio = Math.sin(Math.PI * j.travessia.t) * solto;
        camera.rotation.x -= 0.2 * meio;
        camera.rotation.z += 0.09 * meio;
      }
    }
    if (ajustes.balanco && this.passo > 0.01) {
      // Cada pé que pisa derruba um pouco a vista, e o peso passa de um lado para o outro. Na escada o passo pesa mais.
      const forca = this.passo * (1 - this.mistura);
      const pisada = Math.abs(Math.sin(this.fase));
      const lado = Math.cos(this.fase) * 0.018 * forca;
      const direita = direitaDe(j.yaw);
      camera.position.y += (pisada - 0.64) * (0.045 + 0.06 * Math.abs(this.ladeira)) * forca;
      camera.position.x += direita.x * lado;
      camera.position.z += direita.z * lado;
      camera.rotation.z -= Math.cos(this.fase) * 0.0035 * forca;
    }
    if (this.mistura > 0) camera.position.lerp(this.ombro(j, ajustes), this.mistura);
    if (ajustes.tremor > 0) {
      camera.rotation.z += Math.sin(this.fase + performance.now() / 90) * 0.012 * ajustes.tremor;
    }
  }
}
