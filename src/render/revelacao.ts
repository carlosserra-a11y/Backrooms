import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { SHADER_DO_MEDO } from './shader';

/**
 * Da luz da cena até a imagem na tela, em poucas passadas baratas:
 * cena → brilho das lâmpadas (em miniatura) → sombra de contato → cor de filme → medo.
 * Só a cena é desenhada com bordas suavizadas; o acabamento inteiro custa uma fração do que custava.
 */

const VERTICE = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const passada = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, soma = false): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({
    vertexShader: VERTICE,
    fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    ...(soma ? { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor } : {}),
  });

/** Só o que passa de quase branco brilha. A conta é presa: um ponto estourado não pode apagar a tela. */
const LUZES = /* glsl */ `
  uniform sampler2D mapa; uniform vec2 ponto; varying vec2 vUv;
  vec3 claro(vec2 uv) {
    vec3 c = min(max(texture2D(mapa, uv).rgb, vec3(0.0)), vec3(40.0));
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    // Peso menor para o ponto muito forte: sem isto um pixel solto pisca.
    return c * smoothstep(0.9, 0.97, l) / (1.0 + l * 0.12);
  }
  void main() {
    vec3 s = claro(vUv + ponto * vec2(-1.0, -1.0)) + claro(vUv + ponto * vec2(1.0, -1.0))
      + claro(vUv + ponto * vec2(-1.0, 1.0)) + claro(vUv + ponto * vec2(1.0, 1.0));
    gl_FragColor = vec4(s * 0.25, 1.0);
  }
`;
const ENCOLHER = /* glsl */ `
  uniform sampler2D mapa; uniform vec2 ponto; varying vec2 vUv;
  void main() {
    vec3 s = texture2D(mapa, vUv).rgb * 4.0;
    s += texture2D(mapa, vUv + ponto * vec2(-1.0, -1.0)).rgb + texture2D(mapa, vUv + ponto * vec2(1.0, -1.0)).rgb;
    s += texture2D(mapa, vUv + ponto * vec2(-1.0, 1.0)).rgb + texture2D(mapa, vUv + ponto * vec2(1.0, 1.0)).rgb;
    gl_FragColor = vec4(s * 0.125, 1.0);
  }
`;
const CRESCER = /* glsl */ `
  uniform sampler2D mapa; uniform vec2 ponto; varying vec2 vUv;
  void main() {
    vec3 s = texture2D(mapa, vUv + ponto * vec2(-1.0, 0.0)).rgb + texture2D(mapa, vUv + ponto * vec2(1.0, 0.0)).rgb
      + texture2D(mapa, vUv + ponto * vec2(0.0, -1.0)).rgb + texture2D(mapa, vUv + ponto * vec2(0.0, 1.0)).rgb;
    s *= 2.0;
    s += texture2D(mapa, vUv + ponto * vec2(-0.7, -0.7)).rgb + texture2D(mapa, vUv + ponto * vec2(0.7, -0.7)).rgb
      + texture2D(mapa, vUv + ponto * vec2(-0.7, 0.7)).rgb + texture2D(mapa, vUv + ponto * vec2(0.7, 0.7)).rgb;
    gl_FragColor = vec4(s / 12.0, 1.0);
  }
`;

/** Sombra de contato: cantos, pés de móvel e vãos escurecem porque ali chega menos luz. */
const CONTATO = /* glsl */ `
  uniform sampler2D fundo; uniform vec2 ponto; uniform vec2 lente; uniform float perto; uniform float longe;
  varying vec2 vUv;
  float metros(vec2 uv) {
    float z = textureLod(fundo, uv, 0.0).x;
    return perto * longe / (longe - z * (longe - perto));
  }
  vec3 lugar(vec2 uv, float d) { return vec3((uv * 2.0 - 1.0) * lente * d, -d); }
  void main() {
    float d = metros(vUv);
    if (d > 26.0) { gl_FragColor = vec4(1.0); return; }
    vec3 p = lugar(vUv, d);
    // A normal sai do vizinho mais próximo em fundura: na quina de um objeto não se mistura com a parede de trás.
    float e = metros(vUv + vec2(ponto.x, 0.0)), o = metros(vUv - vec2(ponto.x, 0.0));
    float n = metros(vUv + vec2(0.0, ponto.y)), s = metros(vUv - vec2(0.0, ponto.y));
    vec3 dx = abs(e - d) < abs(o - d) ? lugar(vUv + vec2(ponto.x, 0.0), e) - p : p - lugar(vUv - vec2(ponto.x, 0.0), o);
    vec3 dy = abs(n - d) < abs(s - d) ? lugar(vUv + vec2(0.0, ponto.y), n) - p : p - lugar(vUv - vec2(0.0, ponto.y), s);
    vec3 normal = normalize(cross(dx, dy));
    float giro = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
    float raio = min(0.55 / d, 0.4);
    float soma = 0.0;
    for (int i = 0; i < 9; i++) {
      float k = (float(i) + 0.6) / 9.0;
      float a = giro + float(i) * 2.399963;
      vec2 uv = vUv + vec2(cos(a), sin(a)) * raio * k / (lente * 2.0);
      vec3 ate = lugar(uv, metros(uv)) - p;
      float dist2 = dot(ate, ate);
      soma += max(0.0, dot(ate, normal) - 0.02 - d * 0.002) / (dist2 + 0.02) * max(0.0, 1.0 - dist2 * 2.4);
    }
    float luz = clamp(1.0 - soma * 0.17, 0.0, 1.0);
    gl_FragColor = vec4(vec3(mix(luz, 1.0, smoothstep(14.0, 26.0, d))), 1.0);
  }
`;

const REVELAR = /* glsl */ `
  uniform sampler2D mapa; uniform sampler2D brilho; uniform sampler2D contato;
  uniform float forca; uniform float comContato; uniform vec2 pontoDoContato;
  uniform sampler2D fundo;
  varying vec2 vUv;
  #include <tonemapping_pars_fragment>
  void main() {
    vec3 cor = min(max(texture2D(mapa, vUv).rgb, vec3(0.0)), vec3(600.0));
    if (comContato > 0.0) {
      vec2 q = pontoDoContato;
      float s = texture2D(contato, vUv + q * vec2(-0.75, -0.75)).x + texture2D(contato, vUv + q * vec2(0.75, -0.75)).x
        + texture2D(contato, vUv + q * vec2(-0.75, 0.75)).x + texture2D(contato, vUv + q * vec2(0.75, 0.75)).x;
      s += texture2D(contato, vUv + q * vec2(-2.0, 0.5)).x + texture2D(contato, vUv + q * vec2(2.0, -0.5)).x
        + texture2D(contato, vUv + q * vec2(0.5, 2.0)).x + texture2D(contato, vUv + q * vec2(-0.5, -2.0)).x;
      // Lâmpada acesa não recebe sombra.
      float acesa = smoothstep(0.7, 1.4, max(cor.r, max(cor.g, cor.b)));
      cor *= mix(s * 0.125, 1.0, acesa);
    }
    if (forca > 0.0) {
      // Ar úmido: quanto mais longe, mais a lâmpada se espalha em volta dela.
      float ar = 1.0;
      if (comContato > 0.0) {
        float z = textureLod(fundo, vUv, 0.0).x;
        float d = 80.0 / (800.0 - z * 799.9);
        ar += 1.5 * smoothstep(3.0, 28.0, d) * (1.0 - smoothstep(60.0, 140.0, d));
      }
      cor += texture2D(brilho, vUv).rgb * forca * ar;
    }
    gl_FragColor = sRGBTransferOETF(vec4(ACESFilmicToneMapping(cor), 1.0));
  }
`;

const alvo = (tipo: THREE.TextureDataType): THREE.WebGLRenderTarget => new THREE.WebGLRenderTarget(1, 1, { type: tipo, depthBuffer: false });

export interface AjusteDaRevelacao {
  amostras: number;
  brilho: boolean;
  contato: boolean;
}

export class Revelacao {
  readonly cena = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  private readonly degraus = [0, 1, 2, 3].map(() => alvo(THREE.HalfFloatType));
  private readonly sombra = alvo(THREE.UnsignedByteType);
  private readonly papel = alvo(THREE.UnsignedByteType);
  private readonly quadro = new FullScreenQuad();
  private readonly luzes = passada(LUZES, { mapa: { value: null }, ponto: { value: new THREE.Vector2() } });
  private readonly encolher = passada(ENCOLHER, { mapa: { value: null }, ponto: { value: new THREE.Vector2() } });
  private readonly crescer = passada(CRESCER, { mapa: { value: null }, ponto: { value: new THREE.Vector2() } }, true);
  private readonly contato = passada(CONTATO, {
    fundo: { value: null }, ponto: { value: new THREE.Vector2() }, lente: { value: new THREE.Vector2() }, perto: { value: 0.1 }, longe: { value: 800 },
  });
  private readonly revelar = passada(REVELAR, {
    mapa: { value: null }, brilho: { value: null }, contato: { value: null }, fundo: { value: null }, forca: { value: 0 }, comContato: { value: 0 },
    pontoDoContato: { value: new THREE.Vector2() }, toneMappingExposure: { value: 1 },
  });
  readonly efeito = passada(SHADER_DO_MEDO.fragmentShader, THREE.UniformsUtils.clone(SHADER_DO_MEDO.uniforms) as Record<string, THREE.IUniform>);
  private ajuste: AjusteDaRevelacao = { amostras: 4, brilho: true, contato: false };

  ajustar(novo: AjusteDaRevelacao): void {
    const { cena } = this;
    if (cena.samples !== novo.amostras || Boolean(cena.depthTexture) !== novo.contato) {
      cena.dispose();
      cena.depthTexture?.dispose();
      cena.samples = novo.amostras;
      cena.depthTexture = novo.contato ? new THREE.DepthTexture(cena.width, cena.height, THREE.UnsignedIntType) : null;
    }
    this.ajuste = novo;
  }

  /** Tamanho em pontos da placa, já com a escala da qualidade. */
  tamanho(largura: number, altura: number): void {
    const [l, a] = [Math.max(1, Math.floor(largura)), Math.max(1, Math.floor(altura))];
    this.cena.setSize(l, a);
    this.papel.setSize(l, a);
    const parte = (n: number): [number, number] => [Math.max(2, Math.ceil(l / n)), Math.max(2, Math.ceil(a / n))];
    this.sombra.setSize(...parte(2));
    this.degraus.forEach((d, i) => d.setSize(...parte(4 * 2 ** i)));
  }

  private passar(webgl: THREE.WebGLRenderer, material: THREE.ShaderMaterial, destino: THREE.WebGLRenderTarget | null, mapa?: THREE.WebGLRenderTarget): void {
    if (mapa) {
      material.uniforms.mapa!.value = mapa.texture;
      (material.uniforms.ponto?.value as THREE.Vector2 | undefined)?.set(1 / mapa.width, 1 / mapa.height);
    }
    this.quadro.material = material;
    webgl.setRenderTarget(destino);
    this.quadro.render(webgl);
  }

  desenhar(webgl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    const { cena, degraus, revelar, contato, ajuste } = this;
    webgl.setRenderTarget(cena);
    webgl.render(scene, camera);
    const limpa = webgl.autoClear;
    webgl.autoClear = false; // Cada passada cobre o destino inteiro (ou soma a ele).
    if (ajuste.brilho) {
      this.passar(webgl, this.luzes, degraus[0]!, cena);
      for (let i = 1; i < degraus.length; i++) this.passar(webgl, this.encolher, degraus[i]!, degraus[i - 1]);
      for (let i = degraus.length - 1; i > 0; i--) this.passar(webgl, this.crescer, degraus[i - 1]!, degraus[i]);
    }
    if (ajuste.contato && cena.depthTexture) {
      const u = contato.uniforms;
      const meia = Math.tan((camera.fov * Math.PI) / 360);
      u.fundo!.value = cena.depthTexture;
      (u.ponto!.value as THREE.Vector2).set(1 / cena.width, 1 / cena.height);
      (u.lente!.value as THREE.Vector2).set(meia * camera.aspect, meia);
      u.perto!.value = camera.near;
      u.longe!.value = camera.far;
      this.passar(webgl, contato, this.sombra);
    }
    const r = revelar.uniforms;
    r.brilho!.value = degraus[0]!.texture;
    r.forca!.value = ajuste.brilho ? 0.27 : 0;
    r.contato!.value = this.sombra.texture;
    r.fundo!.value = cena.depthTexture;
    r.comContato!.value = ajuste.contato ? 1 : 0;
    (r.pontoDoContato!.value as THREE.Vector2).set(1 / this.sombra.width, 1 / this.sombra.height);
    this.passar(webgl, revelar, this.papel, cena);
    this.efeito.uniforms.tDiffuse!.value = this.papel.texture;
    this.passar(webgl, this.efeito, null);
    webgl.autoClear = limpa;
  }
}
