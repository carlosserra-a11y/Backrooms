import * as THREE from 'three';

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
  material.onBeforeCompile = (shader) => {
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
  material.customProgramCacheKey = () => `desgaste:${chave}`;
  return material;
}
