import * as THREE from 'three';
import { detalhar } from './detalhe';
import { LUZ_DA_HORA } from './hora';

/** Limites internos de um cômodo, para escurecer os cantos como a luz de verdade faz. */
export interface Comodo {
  min: readonly [number, number, number];
  max: readonly [number, number, number];
}

interface Desgaste {
  /** Cômodo fixo, ou 'atributo' quando cada peça traz o seu (casas juntas numa malha só). */
  comodo?: Comodo | 'atributo';
  /** Manchas de umidade no chão: escurecem e brilham (0 a 1). */
  umido?: number;
  /** Escorridos e sujeira perto do rodapé e do teto (0 a 1). */
  sujeira?: number;
  /** Fachada: terra respingada embaixo e sombra sob o beiral. */
  fachada?: boolean;
  /** Gramado: tons grandes e faixas de corte, no mundo ou pela volta da colina. */
  gramado?: 'mundo' | 'volta';
  /** Papel descolando: bolhas de umidade em relevo falso (0 a 1). */
  bolhas?: number;
  /** Forro que pegou goteira: manchas com anel marrom (0 a 1). */
  goteira?: number;
  /** Pedra polida ou esmalte: sem o grão de perto. */
  polido?: boolean;
}

const FUNCOES = /* glsl */ `
  varying vec3 vMundo;
  varying vec3 vFace;
  float dgAcaso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float dgRuido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(dgAcaso(i), dgAcaso(i + vec2(1, 0)), f.x), mix(dgAcaso(i + vec2(0, 1)), dgAcaso(i + vec2(1, 1)), f.x), f.y);
  }
  float dgManchas(vec2 p) { return dgRuido(p) * 0.55 + dgRuido(p * 2.3 + 7.0) * 0.3 + dgRuido(p * 5.1 + 3.0) * 0.15; }
  float dgCanto(float d) { return 1.0 - 0.34 * exp(-max(d, 0.0) * 2.4) - 0.2 * exp(-max(d, 0.0) * 14.0); }
`;

const num = (n: number): string => n.toFixed(4);
const vec = (t: readonly number[]): string => `vec3(${t.map(num).join(',')})`;

/** Acrescenta ao material a sujeira e a sombra de canto que não cabem numa textura repetida. */
export function desgastar<M extends THREE.MeshStandardMaterial>(material: M, d: Desgaste): M {
  const porPeca = d.comodo === 'atributo';
  let cor = '';
  let brilho = '';
  let luz = '';
  if (d.comodo) {
    const limites = porPeca
      ? 'vec3 dgMin = vec3(vComodo.x - vComodo.z, 0.0, vComodo.y - vComodo.w); vec3 dgMax = vec3(vComodo.x + vComodo.z, 3.0, vComodo.y + vComodo.w);'
      : `vec3 dgMin = ${vec((d.comodo as Comodo).min)}; vec3 dgMax = ${vec((d.comodo as Comodo).max)};`;
    cor += `${limites}
    // Quem está fora do cômodo (ou não tem cômodo) não recebe nada disto.
    vec3 dgCabe = step(dgMin - 0.03, vMundo) * step(vMundo, dgMax + 0.03);
    float dgDentro = dgCabe.x * dgCabe.y * dgCabe.z * step(dgMax.x - dgMin.x, 100.0);
    {
      vec3 a = vMundo - dgMin;
      vec3 b = dgMax - vMundo;
      vec3 n = abs(normalize(vFace));
      float s = 1.0;
      s *= mix(dgCanto(a.x) * dgCanto(b.x), 1.0, step(0.7, n.x));
      s *= mix(dgCanto(a.y) * dgCanto(b.y), 1.0, step(0.7, n.y));
      s *= mix(dgCanto(a.z) * dgCanto(b.z), 1.0, step(0.7, n.z));
      diffuseColor.rgb *= mix(1.0, s, dgDentro);
    }`;
    // Dentro de casa a luz de sombra vem das paredes, não do céu nem do gramado.
    luz = `{
      float media = dot(irradiance + iblIrradiance, vec3(0.3333)) * (1.25 + 0.9 * max(-normalize(vFace).y, 0.0));
      irradiance = mix(irradiance, media * vec3(1.08, 1.0, 0.86), dgDentro);
      iblIrradiance *= 1.0 - dgDentro;
    }`;
  }
  if (d.sujeira) {
    cor += `{
      float lado = vMundo.x + vMundo.z;
      float mancha = dgManchas(vec2(lado * 0.9, vMundo.y * 0.7));
      float escorre = dgRuido(vec2(lado * 5.0, vMundo.y * 0.35)) * dgRuido(vec2(lado * 1.3, 4.0));
      float baixo = smoothstep(0.55, 0.0, vMundo.y - mancha * 0.5);
      float alto = smoothstep(2.0, 3.0, vMundo.y + mancha * 0.3) * escorre * 1.6;
      float k = clamp(baixo * 0.55 + alto + smoothstep(0.6, 0.85, mancha) * 0.45, 0.0, 1.0) * ${num(d.sujeira)};
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.6, 0.5, 0.36), k);
    }`;
  }
  if (d.bolhas) {
    // A diferença entre dois pontos vizinhos imita a luz que vem de cima.
    cor += `{
      vec2 p = vec2((vMundo.x + vMundo.z) * 2.6, vMundo.y * 1.9);
      float onde = smoothstep(0.5, 0.75, dgRuido(p * 0.23 + 11.0));
      float b = smoothstep(0.55, 0.8, dgRuido(p)) - smoothstep(0.55, 0.8, dgRuido(p + vec2(0.0, 0.11)));
      diffuseColor.rgb *= 1.0 + b * onde * ${num(d.bolhas)};
    }`;
  }
  if (d.goteira) {
    cor += `{
      float m = dgManchas(vMundo.xz * 0.55 + 21.0);
      float dentro = smoothstep(0.6, 0.66, m);
      float anel = dentro * (1.0 - smoothstep(0.66, 0.74, m));
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.8, 0.7, 0.48), dentro * 0.7 * ${num(d.goteira)});
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.48, 0.28), anel * ${num(d.goteira)});
    }`;
  }
  if (d.umido) {
    cor += `float dgPoca = smoothstep(0.52, 0.72, dgManchas(vMundo.xz * 0.62 + 3.7)) * ${num(d.umido)};
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.5, 0.45, 0.36), dgPoca);`;
    brilho += 'roughnessFactor = mix(roughnessFactor, 0.42, dgPoca * 0.8);';
  }
  if (d.fachada) {
    cor += `{
      float m = dgManchas(vec2((vMundo.x + vMundo.z) * 1.1, vMundo.y * 1.6));
      float baixo = smoothstep(0.95, 0.15, vMundo.y - (m - 0.5) * 0.9);
      float beiral = smoothstep(2.35, 3.0, vMundo.y) * (1.0 - smoothstep(3.0, 3.12, vMundo.y));
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.68, 0.62, 0.5), baixo * 0.6) * (1.0 - beiral * 0.38);
      diffuseColor.rgb *= 0.9 + m * 0.2;
    }`;
  }
  if (d.gramado) {
    const faixa = d.gramado === 'mundo' ? 'vMundo.x * 0.55 + vMundo.z * 0.18' : 'vMapUv.x * 1.9';
    cor += `{
      float m = dgManchas(vMundo.xz * 0.13);
      float f = sin(${faixa} + (dgRuido(vMundo.xz * 0.9) - 0.5) * 0.5);
      diffuseColor.rgb *= 0.78 + m * 0.5 + smoothstep(-0.35, 0.35, f) * 0.2;
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.35, 1.1, 0.75), smoothstep(0.55, 0.8, dgManchas(vMundo.xz * 0.31 + 9.0)) * 0.45);
    }`;
  }
  // Sem mapa de sombra o sol atravessaria a parede: aí ele não entra no cômodo.
  const sol = 'getDirectionalLightInfo( directionalLight, directLight );';
  const luzes = d.comodo
    ? THREE.ShaderChunk.lights_fragment_begin.replace(sol, `${sol}\n${porPeca ? '#ifndef USE_SHADOWMAP\n' : ''}directLight.color *= 1.0 - dgDentro;${porPeca ? '\n#endif' : ''}`)
    : '#include <lights_fragment_begin>';
  const antes = material.onBeforeCompile;
  const chaveDeAntes = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    antes.call(material, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMundo;\nvarying vec3 vFace;${porPeca ? '\nattribute vec4 comodo;\nvarying vec4 vComodo;' : ''}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vFace = mat3(modelMatrix) * objectNormal;${porPeca ? '\nvComodo = comodo;' : ''}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FUNCOES}${porPeca ? '\nvarying vec4 vComodo;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${cor}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${brilho}`)
      .replace('#include <lights_fragment_begin>', luzes)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n${luz}`);
  };
  const chave = JSON.stringify(d);
  material.customProgramCacheKey = () => `${chaveDeAntes}:desgaste:${chave}`;
  return d.gramado || d.polido ? material : detalhar(material);
}

/** O que o mapa de luz de um andar entrega aos materiais. Os valores mudam com as lâmpadas. */
export interface LuzDoAndar {
  /** R: raiz da força / 2,5. G e B: de que lado vem. A: sombra de contato (< 0,5) ou trilha de pisada (> 0,5). */
  mapaDaLuz: { value: THREE.Texture };
  /** Canto e inverso do tamanho da área coberta (x, z, 1/x, 1/z). */
  areaDaLuz: { value: THREE.Vector4 };
  /** Abertura no forro (x, z mínimos e máximos) por onde se vê o que está em cima. */
  claraboia: { value: THREE.Vector4 };
  /** Luz de quem está acima do forro aberto e de quem está abaixo do chão. */
  luzDeCima: { value: number };
  luzDeBaixo: { value: number };
}

const JA_ILUMINADO = 'luzPorMapa';

/** O que muda de um andar para outro. Sem nada, vale a sala amarela de forro baixo. */
export interface AjusteDaLuz {
  /** Altura do forro, em metros. */
  teto?: number;
  /** Cor da luz e do mínimo no escuro, em GLSL (pode usar `vLuzPonto`). */
  tom?: string;
  minimo?: string;
  /** O chão desce abaixo de zero e continua recebendo a luz das lâmpadas. */
  fundo?: boolean;
  /** A que distância da superfície ler o mapa. Pilares redondos precisam de mais. */
  frente?: number;
}

/**
 * Troca a luz ambiente do material pela do mapa: uma leitura de textura por ponto no
 * lugar de dezenas de lâmpadas. Fora da área do mapa, o material continua como era.
 */
export function iluminarPorMapa<M extends THREE.MeshStandardMaterial>(material: M, luz: LuzDoAndar, ajuste: AjusteDaLuz = {}): M {
  const { teto = 2.8, tom = 'vec3(1.0, 0.975, 0.85)', minimo = 'vec3(0.05, 0.047, 0.038)', fundo = false, frente = 0.25 } = ajuste;
  if (material.userData[JA_ILUMINADO]) return material;
  material.userData[JA_ILUMINADO] = true;

  const antes = material.onBeforeCompile;
  const chave = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    antes.call(material, shader, renderer);
    Object.assign(shader.uniforms, luz, LUZ_DA_HORA);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLuzPonto;\nvarying vec3 vLuzFace;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          vec4 lzP = vec4(transformed, 1.0);
          vec3 lzN = objectNormal;
          #ifdef USE_INSTANCING
            lzP = instanceMatrix * lzP;
            lzN = mat3(instanceMatrix) * lzN;
          #endif
          vLuzPonto = (modelMatrix * lzP).xyz;
          vLuzFace = mat3(modelMatrix) * lzN;
        }`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vLuzPonto;
        varying vec3 vLuzFace;
        uniform sampler2D mapaDaLuz;
        uniform vec3 tomDaHora;
        uniform vec4 areaDaLuz;
        uniform vec4 claraboia;
        uniform float luzDeCima;
        uniform float luzDeBaixo;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 lzFace = normalize(vLuzFace);
        #ifdef DOUBLE_SIDED
          if (!gl_FrontFacing) lzFace = -lzFace;
        #endif
        // Lê um pouco à frente da parede: dentro dela o mapa é escuro.
        vec2 lzUv = (vLuzPonto.xz + lzFace.xz * ${num(frente)} - areaDaLuz.xy) * areaDaLuz.zw;
        float lzArea = step(0.0, lzUv.x) * step(lzUv.x, 1.0) * step(0.0, lzUv.y) * step(lzUv.y, 1.0);
        vec4 lzMapa = texture2D(mapaDaLuz, lzUv);
        float lzForca = lzMapa.r * lzMapa.r * 2.5;
        float lzY = vLuzPonto.y;
        float lzPiso = step(0.7, lzFace.y) * step(-0.02, lzY) * step(lzY, 0.06);
        {
          vec2 a = step(claraboia.xy, vLuzPonto.xz) * step(vLuzPonto.xz, claraboia.zw);
          float acima = smoothstep(${num(teto + 0.02)}, ${num(teto + 0.5)}, lzY);
          lzForca = mix(lzForca, mix(lzForca * 0.22, luzDeCima, a.x * a.y), acima);
          ${fundo ? 'lzForca *= exp(min(lzY + 0.4, 0.0) * 0.45);' : 'lzForca = mix(luzDeBaixo * exp(lzY * 0.1), lzForca, smoothstep(-0.4, -0.03, lzY));'}
          // Trilha: pelo amassado e encardido onde se passa sempre.
          float trilha = max(lzMapa.a - 0.5, 0.0) * 2.0 * lzPiso * lzArea;
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.7, 0.66, 0.58), trilha);
        }`,
      )
      .replace(
        '#include <lights_fragment_maps>',
        `#include <lights_fragment_maps>
        {
          vec3 n = transformNormalByInverseViewMatrix(normal, viewMatrix);
          vec3 de = normalize(vec3(lzMapa.gb * 2.0 - 1.0, 0.75).xzy);
          float total = lzForca * (0.38 + 0.78 * max(dot(n, de), 0.0));
          float parede = 1.0 - step(0.5, abs(lzFace.y));
          float quina = 1.0 - 0.34 * exp(-max(lzY, 0.0) * 6.0) - 0.22 * exp(-max(${num(teto)} - lzY, 0.0) * 7.0);
          total *= mix(1.0, quina, parede * step(0.0, lzY) * step(lzY, ${num(teto)}));
          total *= 1.0 - max(0.5 - lzMapa.a, 0.0) * 1.5 * lzPiso;
          // Embaixo da lâmpada a luz satura devagar, em vez de estourar em branco.
          total = min(total, 0.85) + 0.55 * (1.0 - exp(-max(total - 0.85, 0.0) / 0.55));
          // Luz que bate no chão e volta: esquenta a parte baixa da parede.
          vec3 volta = mix(vec3(1.0), vec3(1.07, 0.99, 0.9), parede * exp(-max(lzY, 0.0) * 1.3));
          irradiance = mix(irradiance, (${tom} * tomDaHora * volta * total + ${minimo}) * PI, lzArea);
          iblIrradiance *= 1.0 - lzArea;
          radiance *= mix(vec3(1.0), min(lzForca, 1.4) * tomDaHora, lzArea);
        }`,
      )
      .replace(
        '#include <fog_fragment>',
        `#ifdef USE_FOG
          float lzNevoa = smoothstep(fogNear, fogFar, vFogDepth);
          // A névoa só é amarela onde há luz: o fundo apagado some no escuro.
          vec3 lzTom = fogColor * mix(1.0, 0.06 + 0.94 * clamp(lzForca * 1.6, 0.0, 1.0), lzArea);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, lzTom, lzNevoa);
        #endif`,
      );
  };
  material.customProgramCacheKey = () => `${chave}:mapa${Object.keys(ajuste).length ? JSON.stringify(ajuste) : ''}`;
  return material;
}

/** Ilumina pelo mapa tudo o que há num grupo, inclusive peças feitas por outros módulos. */
export function iluminarGrupo(grupo: THREE.Object3D, luz: LuzDoAndar, ajuste?: AjusteDaLuz): void {
  grupo.traverse((objeto) => {
    for (const m of [(objeto as THREE.Mesh).material].flat()) if (m instanceof THREE.MeshStandardMaterial) iluminarPorMapa(m, luz, ajuste);
  });
}
