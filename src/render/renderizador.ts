import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { descartarCena, type Reflexo } from './malhas';
import type { Qualidade } from '../core/save';
import { limiteDeResolucao, nivelInicial } from '../core/toque';
import { Revelacao } from './revelacao';
import { aoMudarPalco, medidas } from '../core/palco';

export type Nivel = Exclude<Qualidade, 'auto'>;

/** `contato`: a sombra dos cantos e pés de móveis. */
const NIVEIS: Record<Nivel, { escala: number; brilho: boolean; sombra: number; contato: boolean; amostras: number }> = {
  minimo: { escala: 0.45, brilho: false, sombra: 0, contato: false, amostras: 0 },
  baixo: { escala: 0.65, brilho: true, sombra: 0, contato: false, amostras: 2 },
  medio: { escala: 0.85, brilho: true, sombra: 0, contato: true, amostras: 2 },
  alto: { escala: 1, brilho: true, sombra: 1024, contato: true, amostras: 4 },
  ultra: { escala: 1.5, brilho: true, sombra: 2048, contato: true, amostras: 4 },
};
const ORDEM: Nivel[] = ['minimo', 'baixo', 'medio', 'alto', 'ultra'];

export const SEGUNDOS_PARA_BAIXAR = 4;
/** No automático a imagem primeiro perde um pouco de resolução, que mal se nota; só depois cai de nível. */
export const FOLGAS = [1, 0.88, 0.76, 0.66] as const;
const SEGUNDOS_PARA_AFINAR = 1.5;
/** Tempo folgado antes de tentar devolver um degrau, e quantas tentativas frustradas até desistir. */
const SEGUNDOS_PARA_DEVOLVER = 14;
const TENTATIVAS = 2;
const QUADRO_LENTO = 1 / 45;
/** Com a trava de 30 quadros, lento é bem abaixo dela. */
const QUADRO_LENTO_NA_TRAVA = 1 / 23;
/** Relevos que o nível mínimo dispensa quando a pessoa o escolhe: metade das leituras de textura. */
const RELEVOS = ['normalMap', 'bumpMap', 'roughnessMap'] as const;

/** Engasgo solto se perde entre quadros bons; placa fraca (mesmo a 8 fps) soma até baixar. */
export function contarLentidao(acumulado: number, dt: number, limite = QUADRO_LENTO): number {
  return dt > limite ? acumulado + dt : Math.max(0, acumulado - dt);
}

const umQuadro = (): Promise<unknown> => new Promise((r) => requestAnimationFrame(r));

/** Trabalho em fatias: `yield` devolve o quadro; uma promessa pede para esperar por ela. */
export type Trabalho = Generator<Promise<unknown> | undefined, void>;

const FOTO = { largura: 320, altura: 240 } as const;
/** Camada usada só para aquecer: a sonda enxerga apenas as malhas da vez. */
const CAMADA_DE_AQUECIMENTO = 31;
const MALHAS_POR_FATIA = 6;

type ComMaterial = THREE.Mesh | THREE.Points | THREE.Line | THREE.Sprite;
const temMaterial = (o: THREE.Object3D): o is ComMaterial => 'material' in o && Boolean(o.material);
const materiaisDe = (o: ComMaterial): THREE.Material[] => [o.material].flat();

function desenhaveisDe(raizes: readonly THREE.Object3D[]): ComMaterial[] {
  const lista: ComMaterial[] = [];
  for (const raiz of raizes) raiz.traverse((o) => void (temMaterial(o) && lista.push(o)));
  return lista;
}

/** Texturas de um material, inclusive as passadas por uniforme. */
export function texturasDe(material: THREE.Material): THREE.Texture[] {
  const uniformes = material instanceof THREE.ShaderMaterial ? Object.values(material.uniforms).map((u) => u.value as unknown) : [];
  return [...(Object.values(material) as unknown[]), ...uniformes].filter(
    (t): t is THREE.Texture => t instanceof THREE.Texture && !t.isRenderTargetTexture,
  );
}

/** O WebGL entrega a linha de baixo primeiro; o canvas quer a de cima. Sai opaca. */
export function virarDeCabecaParaBaixo(pixels: Uint8Array, largura: number, altura: number): Uint8ClampedArray<ArrayBuffer> {
  const saida = new Uint8ClampedArray(largura * altura * 4);
  const linha = largura * 4;
  for (let y = 0; y < altura; y++) saida.set(pixels.subarray(y * linha, (y + 1) * linha), (altura - 1 - y) * linha);
  for (let i = 3; i < saida.length; i += 4) saida[i] = 255;
  return saida;
}

/** O que cada cena já recebeu, para não refazer (nem recompilar) à toa. */
interface Ajuste {
  nivel: Nivel;
  sombra: number;
  semRelevo: boolean;
}

/** Guarda os relevos do material (ou devolve): sobra a cor, que é o que se vê de longe. */
function aliviar(material: THREE.Material, tirar: boolean): void {
  if (!(material instanceof THREE.MeshStandardMaterial)) return;
  const guardados = (material.userData.relevos ?? {}) as Partial<Record<(typeof RELEVOS)[number], THREE.Texture>>;
  for (const nome of RELEVOS) {
    if (tirar && material[nome]) {
      guardados[nome] = material[nome];
      material[nome] = null;
      material.needsUpdate = true;
    } else if (!tirar && guardados[nome]) {
      material[nome] = guardados[nome];
      delete guardados[nome];
      material.needsUpdate = true;
    }
  }
  material.userData.relevos = guardados;
}

export interface Efeitos {
  tempo: number;
  medo: number;
  escurecer: number;
  branco: number;
  /** Hora do dia para tingir a imagem: 0 = manhã, 1 = tarde, 2 = noite. */
  ceu: number;
}

export class Renderizador {
  readonly camera = new THREE.PerspectiveCamera(75, 1, 0.1, 800);
  private readonly webgl: THREE.WebGLRenderer;
  private readonly revelacao = new Revelacao();
  private readonly passeCena = { scene: new THREE.Scene() };
  private quadros = 0;
  /** A próxima imagem precisa refazer as sombras, mesmo fora da vez. */
  private sombraVelha = true;
  private folga = 0;
  private quadrosBons = 0;
  private recaidas = 0;
  private nivel: Nivel;
  private automatico = true;
  private quadrosLentos = 0;
  private nitidez = 1;
  /** A trava de 30 quadros está ligada. */
  travado = false;
  /** Luz ambiente de estúdio, bem fraca: dá reflexo a metal, vidro e piso. */
  private readonly estudio: THREE.Texture;
  private readonly pmrem: THREE.PMREMGenerator;
  /** Reflexo pronto de cada cena viva, solto em `soltarCena`. */
  private readonly reflexos = new Map<THREE.Scene, { alvo: THREE.WebGLRenderTarget; origem: THREE.Scene }>();
  private readonly ajustes = new WeakMap<THREE.Scene, Ajuste>();
  /** Destino minúsculo no mesmo formato do real: compilar para outro formato recompilaria tudo depois. */
  private readonly ensaio = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType });
  private readonly sonda = new THREE.PerspectiveCamera(75, 1, 0.1, 800);
  private readonly programasUsados = new WeakSet<object>();
  private readonly foto = {
    luz: new THREE.WebGLRenderTarget(FOTO.largura, FOTO.altura, { type: THREE.HalfFloatType, samples: 4 }),
    papel: new THREE.WebGLRenderTarget(FOTO.largura, FOTO.altura, { depthBuffer: false }),
    /** Mesma conversão de cor da tela, com o mesmo shader já compilado. */
    revelar: new OutputPass(),
  };
  /** Falso enquanto um andar é preparado: essa lentidão é passageira. */
  vigiar = true;
  private baixando = false;
  /** Avisa que o automático precisou baixar, para começar assim da próxima vez. */
  aoBaixar: (nivel: Nivel) => void = () => {};

  /** `celular`: aparelho de toque. Começa mais leve e desenha em resolução menor. */
  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly celular = false,
    /** Onde o automático parou da última vez neste aparelho. */
    private aprendido: Nivel | null = null,
  ) {
    this.nivel = aprendido ?? nivelInicial(celular, navigator.userAgent);
    this.webgl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.webgl.toneMapping = THREE.ACESFilmicToneMapping;
    this.webgl.shadowMap.type = THREE.PCFShadowMap;
    // Conferir erros obriga a esperar a placa em cada shader; só vale a pena desenvolvendo.
    this.webgl.debug.checkShaderErrors = import.meta.env.DEV;
    this.sonda.layers.set(CAMADA_DE_AQUECIMENTO);
    this.pmrem = new THREE.PMREMGenerator(this.webgl);
    this.estudio = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    aoMudarPalco(() => this.redimensionar());
    this.aplicarNivel();
  }

  usarCena(scene: THREE.Scene, reflexo?: Reflexo): void {
    this.iluminar(scene, reflexo);
    this.passeCena.scene = scene;
    this.sombraVelha = true;
    this.ajustarCena(scene);
  }

  /** As sombras mudam os shaders: quem foi compilado com outro valor precisa compilar de novo. */
  get comSombra(): boolean {
    return NIVEIS[this.nivel].sombra > 0;
  }

  private iluminar(scene: THREE.Scene, reflexo?: Reflexo): void {
    if (scene.environment) return;
    if (reflexo) this.reflexos.set(scene, { alvo: this.pmrem.fromScene(reflexo.cena, 0.03, 0.1, 500), origem: reflexo.cena });
    scene.environment = this.reflexos.get(scene)?.alvo.texture ?? this.estudio;
    scene.environmentIntensity = reflexo?.forca ?? 0.14;
  }

  /** Solta o que o renderizador guardou para a cena. As malhas ficam por conta de `descartarCena`. */
  soltarCena(scene: THREE.Scene): void {
    const reflexo = this.reflexos.get(scene);
    scene.environment = null;
    if (!reflexo) return;
    reflexo.alvo.dispose();
    descartarCena(reflexo.origem);
    this.reflexos.delete(scene);
  }

  /** Roda `fazer` como se desenhasse no destino real do jogo, e devolve tudo ao lugar. */
  private noEnsaio(fazer: () => void): void {
    const anterior = this.webgl.getRenderTarget();
    this.webgl.setRenderTarget(this.ensaio);
    try {
      fazer();
    } finally {
      this.webgl.setRenderTarget(anterior);
    }
  }

  /**
   * Pede a compilação de algumas malhas com as luzes e a névoa da cena. É o começo do
   * `compileAsync` do three; a espera fica em `programasProntos`, comum a todos os lotes.
   */
  private pedirShaders(scene: THREE.Scene, malhas: readonly ComMaterial[]): void {
    const lote = new THREE.Object3D();
    // As malhas continuam no lugar delas. Mostrar só a lista evita contar as luzes duas vezes.
    lote.traverse = (visitar) => malhas.forEach((m) => visitar(m));
    lote.traverseVisible = () => {};
    this.noEnsaio(() => this.webgl.compile(lote, this.camera, scene));
  }

  private async programasProntos(): Promise<void> {
    type Programa = { program?: unknown; isReady?: () => boolean };
    const falta = (p: Programa): boolean => p.program !== undefined && p.isReady?.() === false;
    while ((this.webgl.info.programs as Programa[] | null)?.some(falta)) await new Promise((r) => setTimeout(r, 12));
  }

  /** O primeiro uso de um programa lê os uniformes dele e trava: paga um por vez. */
  private *estrearProgramas(): Trabalho {
    yield this.programasProntos();
    for (const p of [...(this.webgl.info.programs ?? [])]) {
      if (this.programasUsados.has(p) || p.program === undefined) continue;
      this.programasUsados.add(p);
      p.getUniforms();
      p.getAttributes();
      yield;
    }
  }

  *prepararReflexo(scene: THREE.Scene, reflexo?: Reflexo): Trabalho {
    if (reflexo && !scene.environment) {
      this.pedirShaders(reflexo.cena, desenhaveisDe([reflexo.cena]));
      yield* this.estrearProgramas();
    }
    this.iluminar(scene, reflexo);
  }

  /** `luz`: a que chega com a câmera. `extras`: o que só entra na cena durante o jogo. */
  *prepararShaders(scene: THREE.Scene, luz: THREE.Light, extras: readonly THREE.Object3D[] = []): Trabalho {
    this.ajustarCena(scene);
    const vistos = new Set<string>();
    const unicas = desenhaveisDe([scene, ...extras]).filter((m) => {
      const chave = `${materiaisDe(m).map((x) => x.id)}|${m instanceof THREE.InstancedMesh ? Number(m.instanceColor !== null) : ''}`;
      return !vistos.has(chave) && Boolean(vistos.add(chave));
    });
    for (const malha of unicas) {
      scene.add(luz);
      this.pedirShaders(scene, [malha]);
      luz.removeFromParent();
      yield;
    }
    yield* this.estrearProgramas();
  }

  *enviarTexturas(scene: THREE.Scene, extras: readonly THREE.Object3D[] = []): Trabalho {
    const enviadas = new Set<THREE.Texture>();
    for (const malha of desenhaveisDe([scene, ...extras])) {
      for (const t of materiaisDe(malha).flatMap(texturasDe)) {
        if (enviadas.has(t)) continue;
        enviadas.add(t);
        this.webgl.initTexture(t);
        yield;
      }
    }
  }

  /** Desenha a cena num canto invisível, poucas malhas por vez: sobem as geometrias e o mapa de sombra. */
  *aquecer(scene: THREE.Scene, luz: THREE.Light): Trabalho {
    const malhas: ComMaterial[] = [];
    luz.layers.enable(CAMADA_DE_AQUECIMENTO);
    scene.traverseVisible((o) => {
      // As luzes ficam nas duas camadas: com outra conta de luzes os shaders seriam outros.
      if (o instanceof THREE.Light && o.layers.test(this.camera.layers)) o.layers.enable(CAMADA_DE_AQUECIMENTO);
      else if (temMaterial(o)) malhas.push(o);
    });
    for (let i = 0; i < malhas.length; i += MALHAS_POR_FATIA) {
      const lote = malhas.slice(i, i + MALHAS_POR_FATIA);
      const recorte = lote.map((m) => m.frustumCulled);
      for (const m of lote) {
        m.layers.enable(CAMADA_DE_AQUECIMENTO);
        m.frustumCulled = false;
      }
      scene.add(luz);
      this.noEnsaio(() => this.webgl.render(scene, this.sonda));
      luz.removeFromParent();
      lote.forEach((m, n) => {
        m.layers.disable(CAMADA_DE_AQUECIMENTO);
        m.frustumCulled = recorte[n]!;
      });
      yield;
    }
  }

  definirQualidade(qualidade: Qualidade): void {
    this.automatico = qualidade === 'auto';
    this.folga = this.recaidas = 0;
    this.nivel = qualidade === 'auto' ? (this.aprendido ?? nivelInicial(this.celular, navigator.userAgent)) : qualidade;
    this.aplicarNivel();
  }

  definirNitidez(nitidez: number): void {
    if (nitidez === this.nitidez) return;
    this.nitidez = nitidez;
    this.redimensionar();
  }

  /** Só quando a pessoa pede: tirar relevos troca os shaders, e o automático não pode travar o jogo para isso. */
  private get semRelevo(): boolean {
    return this.nivel === 'minimo' && !this.automatico;
  }

  private aplicarNivel(): void {
    this.revelacao.ajustar(NIVEIS[this.nivel]);
    this.sombraVelha = true;
    this.ajustarCena(this.passeCena.scene);
    this.redimensionar();
  }

  private ajustarCena(scene: THREE.Scene): void {
    const tamanho = NIVEIS[this.nivel].sombra;
    this.webgl.shadowMap.enabled = tamanho > 0;
    const antes = this.ajustes.get(scene);
    const { semRelevo } = this;
    if (antes?.nivel === this.nivel && antes.semRelevo === semRelevo) return;
    this.ajustes.set(scene, { nivel: this.nivel, sombra: tamanho, semRelevo });
    const mudouRelevo = semRelevo !== (antes?.semRelevo ?? false);
    const ligouOuDesligou = antes !== undefined && antes.sombra > 0 !== tamanho > 0;
    scene.traverse((objeto) => {
      // Vegetação: cada cena diz quantas mudas mostrar do nível baixo ao ultra.
      const mudas = objeto.userData.porQualidade as readonly number[] | undefined;
      if (mudas && objeto instanceof THREE.InstancedMesh) objeto.count = this.nivel === 'minimo' ? Math.floor(mudas[0]! * 0.45) : mudas[ORDEM.indexOf(this.nivel) - 1]!;
      if ((objeto instanceof THREE.DirectionalLight || objeto instanceof THREE.SpotLight) && objeto.castShadow && tamanho > 0 && antes?.sombra !== tamanho) {
        objeto.shadow.map?.dispose();
        objeto.shadow.map = null;
        objeto.shadow.mapSize.set(tamanho, tamanho);
      }
      if (!temMaterial(objeto)) return;
      for (const material of materiaisDe(objeto)) {
        // Sem isto o three desenha frente e verso separados e refaz as contas do material duas vezes por quadro.
        if (material.transparent && material.side === THREE.DoubleSide) material.forceSinglePass = true;
        if (mudouRelevo) aliviar(material, semRelevo);
        if (ligouOuDesligou) material.needsUpdate = true;
      }
    });
  }

  redimensionar(): void {
    const { largura, altura } = medidas();
    const proporcao = limiteDeResolucao(window.devicePixelRatio, this.celular) * NIVEIS[this.nivel].escala * this.nitidez * FOLGAS[this.folga]!;
    this.webgl.setPixelRatio(proporcao);
    this.webgl.setSize(largura, altura, false);
    this.revelacao.tamanho(largura * proporcao, altura * proporcao);
    this.camera.aspect = largura / altura;
    this.camera.updateProjectionMatrix();
  }

  definirFov(fov: number): void {
    if (this.camera.fov === fov) return;
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
  }

  /** No automático: primeiro afina a resolução; se ainda assim ficar abaixo de ~45 fps, baixa um nível. */
  private vigiarDesempenho(dt: number): void {
    if (!this.automatico || !this.vigiar || this.baixando || document.hidden) return;
    this.quadrosLentos = contarLentidao(this.quadrosLentos, dt, this.travado ? QUADRO_LENTO_NA_TRAVA : QUADRO_LENTO);
    this.quadrosBons = this.quadrosLentos > 0 ? 0 : this.quadrosBons + dt;
    if (this.folga > 0 && this.recaidas < TENTATIVAS && this.quadrosBons > SEGUNDOS_PARA_DEVOLVER) return this.afinar(-1);
    if (this.folga < FOLGAS.length - 1) return void (this.quadrosLentos >= SEGUNDOS_PARA_AFINAR && this.afinar(1));
    const atual = ORDEM.indexOf(this.nivel);
    if (this.quadrosLentos < SEGUNDOS_PARA_BAIXAR || atual === 0) return;
    this.quadrosLentos = 0;
    void this.baixarPara(ORDEM[atual - 1]!).finally(() => (this.baixando = false));
  }

  private afinar(passo: 1 | -1): void {
    if (passo < 0) this.recaidas++;
    this.folga += passo;
    this.quadrosLentos = this.quadrosBons = 0;
    this.redimensionar();
  }

  /** Tirar as sombras troca todos os shaders: compila os novos antes, com o jogo andando. */
  private async baixarPara(novo: Nivel): Promise<void> {
    const antigo = this.nivel;
    if (this.comSombra && NIVEIS[novo].sombra === 0) {
      this.baixando = true;
      const { scene } = this.passeCena;
      const malhas = desenhaveisDe([scene]);
      // Se o jogador escolher outra qualidade no meio, para na hora: ligar a sombra de volta seria desfazer a escolha.
      const vale = (): boolean => this.automatico && this.nivel === antigo && this.passeCena.scene === scene;
      for (let i = 0; i < malhas.length && vale(); i += 2) {
        const lote = malhas.slice(i, i + 2);
        this.webgl.shadowMap.enabled = false;
        this.pedirShaders(scene, lote);
        this.webgl.shadowMap.enabled = true;
        this.pedirShaders(scene, lote); // Volta aos atuais, que já existem, até os novos ficarem prontos.
        await umQuadro();
      }
      await Promise.race([this.programasProntos(), new Promise((r) => setTimeout(r, 8000))]);
      const estreia = this.estrearProgramas();
      estreia.next(); // A espera já aconteceu acima.
      while (!estreia.next().done) await umQuadro();
      this.baixando = false;
    }
    // O jogador pode ter escolhido outra qualidade enquanto isso.
    if (!this.automatico || this.nivel !== antigo) return;
    this.nivel = novo;
    this.folga = 1; // Entra no nível novo já aliviado; se sobrar, a nitidez volta.
    this.aprendido = novo;
    this.aoBaixar(novo);
    this.aplicarNivel();
  }

  desenhar(efeitos: Efeitos, dt: number): void {
    const u = this.revelacao.efeito.uniforms;
    u.tempo!.value = efeitos.tempo;
    u.medo!.value = efeitos.medo;
    u.escurecer!.value = efeitos.escurecer;
    u.branco!.value = efeitos.branco;
    u.ceu!.value = efeitos.ceu;
    // O mapa de sombra custa uma cena inteira: refeito a cada dois quadros, ninguém nota.
    const { shadowMap } = this.webgl;
    shadowMap.autoUpdate = false;
    if (this.sombraVelha || this.quadros++ % 2 === 0) shadowMap.needsUpdate = true;
    this.sombraVelha = false;
    this.revelacao.desenhar(this.webgl, this.passeCena.scene, this.camera);
    shadowMap.autoUpdate = true;
    this.vigiarDesempenho(dt);
  }

  /**
   * Foto instantânea: enxerga também a camada 1 (o que só aparece em fotografia).
   * Desenha pequeno, num destino igual ao do jogo, e lê os pixels sem parar a placa.
   */
  async fotografar(): Promise<Blob | null> {
    const { webgl, camera, foto } = this;
    const { aspect } = camera;
    const pixels = new Uint8Array(FOTO.largura * FOTO.altura * 4);
    camera.aspect = FOTO.largura / FOTO.altura;
    camera.updateProjectionMatrix();
    camera.layers.enable(1);
    webgl.shadowMap.autoUpdate = false; // As sombras do último quadro servem.
    try {
      webgl.setRenderTarget(foto.luz);
      webgl.render(this.passeCena.scene, camera);
      foto.revelar.render(webgl, foto.papel, foto.luz, 0, false);
    } finally {
      webgl.shadowMap.autoUpdate = true;
      webgl.setRenderTarget(null);
      camera.layers.disable(1);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
    try {
      await webgl.readRenderTargetPixelsAsync(foto.papel, 0, 0, FOTO.largura, FOTO.altura, pixels);
    } catch {
      return null; // A placa reiniciou no meio: fica sem a imagem, a pista já valeu.
    }
    const canvas = document.createElement('canvas');
    canvas.width = FOTO.largura;
    canvas.height = FOTO.altura;
    canvas.getContext('2d')?.putImageData(new ImageData(virarDeCabecaParaBaixo(pixels, FOTO.largura, FOTO.altura), FOTO.largura, FOTO.altura), 0, 0);
    return new Promise((pronta) => canvas.toBlob(pronta, 'image/jpeg', 0.82));
  }
}
