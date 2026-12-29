import type * as THREE from 'three';

/**
 * Grão que só existe de perto e manchas grandes que nunca se repetem, calculados no lugar do mundo.
 * A textura repetida continua dando o desenho; isto quebra a repetição e segura a parede a um palmo do rosto.
 */
const VERTICE = /* glsl */ `
  #ifndef DETALHE_V
  #define DETALHE_V
  {
    vec4 dtP = vec4(transformed, 1.0);
    vec3 dtN = objectNormal;
    #ifdef USE_INSTANCING
      dtP = instanceMatrix * dtP;
      dtN = mat3(instanceMatrix) * dtN;
    #endif
    vDetalhe = (modelMatrix * dtP).xyz;
    vLado = mat3(modelMatrix) * dtN;
  }
  #endif`;

const FUNCOES = /* glsl */ `
  #ifndef DETALHE_F
  #define DETALHE_F
  varying vec3 vDetalhe;
  varying vec3 vLado;
  float dtAcaso(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float dtRuido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(dtAcaso(i), dtAcaso(i + vec2(1, 0)), f.x), mix(dtAcaso(i + vec2(0, 1)), dtAcaso(i + vec2(1, 1)), f.x), f.y);
  }
  #endif`;

const COR = /* glsl */ `
  #ifndef DETALHE_C
  #define DETALHE_C
  float dtGrao = 0.0;
  {
    vec3 dtL = abs(vLado);
    vec2 dtUv = dtL.y > max(dtL.x, dtL.z) ? vDetalhe.xz : dtL.x > dtL.z ? vDetalhe.zy : vDetalhe.xy;
    float dtGrande = dtRuido(dtUv * 0.47 + 3.1) * 0.62 + dtRuido(dtUv * 1.9 + 8.0) * 0.38;
    diffuseColor.rgb *= 0.87 + 0.26 * dtGrande;
    diffuseColor.rgb *= mix(vec3(1.03, 1.0, 0.96), vec3(0.98, 1.0, 1.02), dtGrande);
    float dtPerto = 1.0 - smoothstep(1.2, 4.5, length(vViewPosition));
    if (dtPerto > 0.0) {
      dtGrao = (dtRuido(dtUv * 85.0) * 0.6 + dtRuido(dtUv * 240.0) * 0.4 - 0.5) * dtPerto;
      diffuseColor.rgb *= 1.0 + dtGrao * 0.22;
    }
  }
  #endif`;

const RELEVO = /* glsl */ `
  #ifndef DETALHE_R
  #define DETALHE_R
  {
    vec3 dtS = dFdx(-vViewPosition);
    vec3 dtT = dFdy(-vViewPosition);
    vec3 dtA = cross(dtT, normal);
    vec3 dtB = cross(normal, dtS);
    float dtDet = dot(dtS, dtA);
    vec3 dtSobe = sign(dtDet) * (dFdx(dtGrao) * dtA + dFdy(dtGrao) * dtB) * 0.0016;
    normal = normalize(abs(dtDet) * normal - dtSobe);
  }
  #endif`;

// Fora do `userData`: uma cópia do material perde o shader e precisa ganhar o grão de novo.
const feitos = new WeakSet<THREE.Material>();

/** Só para o que fica parado: o grão está preso ao lugar, não à peça. Pode ser chamado mais de uma vez. */
export function detalhar<M extends THREE.MeshStandardMaterial>(material: M): M {
  if (feitos.has(material)) return material;
  feitos.add(material);
  const antes = material.onBeforeCompile;
  const chave = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    antes.call(material, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDetalhe;\nvarying vec3 vLado;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERTICE}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FUNCOES}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${COR}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${RELEVO}`);
  };
  material.customProgramCacheKey = () => `${chave}:detalhe`;
  return material;
}

/** Passa o grão em toda a construção: paredes, pisos, forros e madeira. Vidro, luz e folha ficam como estão. */
export function detalharConstrucao(grupo: THREE.Object3D): void {
  grupo.traverse((o) => {
    for (const m of [(o as THREE.Mesh).material].flat() as (THREE.MeshStandardMaterial | undefined)[]) {
      if (m?.isMeshStandardMaterial && !m.transparent && !m.alphaTest && m.roughness > 0.5 && m.metalness < 0.3 && !m.userData.encarnado) detalhar(m);
    }
  });
}
