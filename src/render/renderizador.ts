import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { Reflexo } from './malhas';
import type { Qualidade } from '../core/save';
import { limiteDeResolucao, nivelInicial } from '../core/toque';
import { SHADER_DO_MEDO } from './shader';

type Nivel = Exclude<Qualidade, 'auto'>;

const NIVEIS: Record<Nivel, { escala: number; bloom: boolean; sombra: number }> = {
  baixo: { escala: 0.7, bloom: false, sombra: 0 },
  medio: { escala: 0.85, bloom: true, sombra: 0 },
  alto: { escala: 1, bloom: true, sombra: 1024 },
  ultra: { escala: 1.5, bloom: true, sombra: 2048 },
};
const ORDEM: Nivel[] = ['baixo', 'medio', 'alto', 'ultra'];

export const SEGUNDOS_PARA_BAIXAR = 4;
const QUADRO_LENTO = 1 / 45;
/** Daqui para cima é janela escondida ou carregamento, não falta de placa de vídeo. */
const ENGASGADA = 0.09;

export function contarLentidao(acumulado: number, dt: number): number {
  if (dt >= ENGASGADA) return acumulado;
  return dt > QUADRO_LENTO ? acumulado + dt : Math.max(0, acumulado - dt);
}

export interface Efeitos {
  tempo: number;
  medo: number;
  escurecer: number;
  branco: number;
}

export class Renderizador {
  readonly camera = new THREE.PerspectiveCamera(75, 1, 0.1, 800);
  private readonly webgl: THREE.WebGLRenderer;
  private readonly composer: EffectComposer;
  private readonly passeCena: RenderPass;
  private readonly bloom: UnrealBloomPass;
  private readonly efeito: ShaderPass;
  private nivel: Nivel;
  private automatico = true;
  private quadrosLentos = 0;
  /** Luz ambiente de estúdio, bem fraca: dá reflexo a metal, vidro e piso. */
  private readonly estudio: THREE.Texture;
  private readonly pmrem: THREE.PMREMGenerator;
  /** Reflexo da cena atual, descartado na troca de fase. */
  private reflexo: THREE.WebGLRenderTarget | null = null;

  /** `celular`: aparelho de toque. Começa mais leve e desenha em resolução menor. */
  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly celular = false,
  ) {
    this.nivel = nivelInicial(celular);
    this.webgl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.webgl.toneMapping = THREE.ACESFilmicToneMapping;
    this.webgl.shadowMap.type = THREE.PCFShadowMap;
    this.pmrem = new THREE.PMREMGenerator(this.webgl);
    this.estudio = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.composer = new EffectComposer(this.webgl);
    this.passeCena = new RenderPass(new THREE.Scene(), this.camera);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.35, 0.5, 0.92);
    this.efeito = new ShaderPass(SHADER_DO_MEDO);
    for (const passe of [this.passeCena, this.bloom, new OutputPass(), this.efeito]) this.composer.addPass(passe);
    window.addEventListener('resize', () => this.redimensionar());
    this.aplicarNivel();
  }

  usarCena(scene: THREE.Scene, reflexo?: Reflexo): void {
    this.reflexo?.dispose();
    this.reflexo = reflexo ? this.pmrem.fromScene(reflexo.cena, 0.03, 0.1, 500) : null;
    scene.environment = this.reflexo?.texture ?? this.estudio;
    scene.environmentIntensity = reflexo?.forca ?? 0.14;
    this.passeCena.scene = scene;
    this.aplicarSombras();
  }

  definirQualidade(qualidade: Qualidade): void {
    this.automatico = qualidade === 'auto';
    this.nivel = qualidade === 'auto' ? nivelInicial(this.celular) : qualidade;
    this.aplicarNivel();
  }

  private aplicarNivel(): void {
    this.bloom.enabled = NIVEIS[this.nivel].bloom;
    // O composer desenha fora da tela: sem isto as bordas ficam serrilhadas.
    const amostras = this.celular || this.nivel === 'baixo' ? 2 : 4;
    for (const alvo of [this.composer.renderTarget1, this.composer.renderTarget2]) {
      if (alvo.samples === amostras) continue;
      alvo.samples = amostras;
      alvo.dispose();
    }
    this.aplicarSombras();
    this.redimensionar();
  }

  private aplicarSombras(): void {
    const tamanho = NIVEIS[this.nivel].sombra;
    this.webgl.shadowMap.enabled = tamanho > 0;
    this.passeCena.scene.traverse((objeto) => {
      // Vegetação: cada cena diz quantas mudas mostrar do nível baixo ao ultra.
      const mudas = objeto.userData.porQualidade as readonly number[] | undefined;
      if (mudas && objeto instanceof THREE.InstancedMesh) objeto.count = mudas[ORDEM.indexOf(this.nivel)]!;
      if ((objeto instanceof THREE.DirectionalLight || objeto instanceof THREE.SpotLight) && objeto.castShadow && tamanho > 0) {
        objeto.shadow.map?.dispose();
        objeto.shadow.map = null;
        objeto.shadow.mapSize.set(tamanho, tamanho);
      }
      for (const material of [(objeto as THREE.Mesh).material].flat()) if (material) material.needsUpdate = true;
    });
  }

  redimensionar(): void {
    const largura = Math.max(1, window.innerWidth);
    const altura = Math.max(1, window.innerHeight);
    const proporcao = limiteDeResolucao(window.devicePixelRatio, this.celular) * NIVEIS[this.nivel].escala;
    this.webgl.setPixelRatio(proporcao);
    this.webgl.setSize(largura, altura, false);
    this.composer.setPixelRatio(proporcao);
    this.composer.setSize(largura, altura);
    this.camera.aspect = largura / altura;
    this.camera.updateProjectionMatrix();
  }

  definirFov(fov: number): void {
    if (this.camera.fov === fov) return;
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
  }

  /** No automático, baixa um degrau se ficar abaixo de ~45 fps por alguns segundos. */
  private vigiarDesempenho(dt: number): void {
    if (!this.automatico || document.hidden) return;
    this.quadrosLentos = contarLentidao(this.quadrosLentos, dt);
    const atual = ORDEM.indexOf(this.nivel);
    if (this.quadrosLentos < SEGUNDOS_PARA_BAIXAR || atual === 0) return;
    this.nivel = ORDEM[atual - 1]!;
    this.quadrosLentos = 0;
    this.aplicarNivel();
  }

  desenhar(efeitos: Efeitos, dt: number): void {
    const u = this.efeito.uniforms;
    u.tempo!.value = efeitos.tempo;
    u.medo!.value = efeitos.medo;
    u.escurecer!.value = efeitos.escurecer;
    u.branco!.value = efeitos.branco;
    this.composer.render(dt);
    this.vigiarDesempenho(dt);
  }

  /** Foto instantânea: enxerga também a camada 1 (o que só aparece em fotografia). */
  fotografar(): string {
    this.camera.layers.enable(1);
    this.webgl.setRenderTarget(null);
    this.webgl.render(this.passeCena.scene, this.camera);
    const pequena = document.createElement('canvas');
    pequena.width = 320;
    pequena.height = 240;
    const g = pequena.getContext('2d');
    const origem = this.canvas;
    const corte = Math.min(origem.width, (origem.height * 4) / 3);
    g?.drawImage(origem, (origem.width - corte) / 2, 0, corte, origem.height, 0, 0, 320, 240);
    this.camera.layers.disable(1);
    return pequena.toDataURL('image/jpeg', 0.82);
  }
}
