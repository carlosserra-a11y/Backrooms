import * as THREE from 'three';
import type { LuzDoAndar } from '../../render/desgaste';
import { centroDe, ladoDe, quadrados, RASO, SUL, temAgua } from './layout';

export const NIVEL = -0.11;
export const TETO = 4.2;
/** Só no meio há painéis no teto; nos lados o teto é a noite. */
const GLSL_COMUM = /* glsl */ `
  float agOnda(vec2 p, float t) {
    return sin(p.x * 1.7 + p.y * 0.9 + t * 0.9) * 0.5 + sin(p.x * -1.1 + p.y * 2.3 - t * 1.15) * 0.35
      + sin(p.x * 3.9 + p.y * 3.1 + t * 1.6) * 0.16 + sin(p.x * 5.7 - p.y * 4.3 - t * 1.9) * 0.1;
  }
  // Rede de luz que a água joga no azulejo: cristas finas de duas ondas dobradas uma na outra.
  float agRede(vec2 p, float t) {
    vec2 q = p * 2.1 + vec2(sin(p.y * 2.3 + t * 0.7), cos(p.x * 2.6 - t * 0.6)) * 0.55;
    float a = 1.0 - abs(sin(q.x + 0.6 * sin(q.y * 1.4 + t * 0.5)));
    float b = 1.0 - abs(sin(q.y * 1.1 - 0.7 * sin(q.x * 1.2 - t * 0.45)));
    return pow(max(a, b), 7.0);
  }
`;

const relogio = { value: 0 };
/** Quanta água há em cada parte (oeste, leste, tanque, sul): 1 cheia, 0 seca. */
const cheia = { value: new THREE.Vector4(1, 1, 1, 1) };

/** Reflexo ondulante no azulejo perto da água. Aplicar depois do mapa de luz: usa a posição dele. */
export function comReflexoDaAgua<M extends THREE.MeshStandardMaterial>(material: M): M {
  const antes = material.onBeforeCompile;
  const chave = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    antes.call(material, shader, renderer);
    shader.uniforms.agRelogio = relogio;
    shader.uniforms.agCheia = cheia;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float agRelogio;\nuniform vec4 agCheia;\n${GLSL_COMUM}`)
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          vec3 p = vLuzPonto;
          float rasa = 1.0 - smoothstep(0.0, 2.2, max(abs(p.z + 2.0) - 6.0, 0.0));
          rasa = max(rasa, max(smoothstep(20.5, 22.5, abs(p.x)), smoothstep(22.0, 24.0, p.z)));
          float funda = (1.0 - smoothstep(0.0, 2.2, max(abs(p.x) - 6.0, 0.0))) * (1.0 - smoothstep(0.0, 2.2, max(abs(p.z + 13.0) - 5.0, 0.0)));
          float perto = max(rasa * (p.z > ${SUL.toFixed(1)} ? agCheia.w : p.x < 0.0 ? agCheia.x : agCheia.y), funda * agCheia.z * 0.7);
          if (perto > 0.01) {
            vec2 q = abs(lzFace.y) > 0.5 ? p.xz : vec2(p.x + p.z, p.y * 0.8);
            float onde = p.y < -0.05 ? 0.85 : 0.34 * exp(-max(p.y, 0.0) * 0.32);
            totalEmissiveRadiance += diffuseColor.rgb * vec3(0.62, 1.0, 0.94) * agRede(q, agRelogio) * perto * onde * (0.25 + min(lzForca, 1.2));
          }
        }`,
      );
  };
  material.customProgramCacheKey = () => `${chave}:agua`;
  return material;
}

/** Quadrados de água de uma parte, numa malha só. `fundo` escurece o tanque. */
function lencol(pontos: readonly { x: number; z: number }[]): THREE.BufferGeometry {
  const p: number[] = [];
  for (const { x, z } of pontos) {
    for (const [dx, dz] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]] as const) p.push(x + dx, 0, z + dz);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return g;
}

/** Quem mexe na água: x, z e força. */
export type Fonte = { x: number; z: number; forca: number };
const FONTES = 3;

export function criarAgua(luz: LuzDoAndar) {
  const fontes = Array.from({ length: FONTES }, () => new THREE.Vector3(0, 0, 0));
  const comuns = {
    relogio,
    fontes: { value: fontes },
    mapaDaLuz: luz.mapaDaLuz,
    areaDaLuz: luz.areaDaLuz,
    corDaNevoa: { value: new THREE.Color() },
  };
  const material = (tanque: boolean): THREE.ShaderMaterial =>
    new THREE.ShaderMaterial({
      uniforms: comuns,
      defines: { TANQUE: tanque ? 1 : 0, FONTES },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vPonto;
        void main() {
          vPonto = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(vPonto, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float relogio;
        uniform vec3 fontes[FONTES];
        uniform sampler2D mapaDaLuz;
        uniform vec4 areaDaLuz;
        uniform vec3 corDaNevoa;
        varying vec3 vPonto;
        ${GLSL_COMUM}
        float altura(vec2 p) {
          float h = agOnda(p, relogio) * 0.028;
          for (int i = 0; i < FONTES; i++) {
            float d = distance(p, fontes[i].xy);
            h += sin(d * 8.0 - relogio * 9.0) * exp(-d * 0.75) * fontes[i].z * 0.05;
          }
          return h;
        }
        void main() {
          vec2 p = vPonto.xz;
          float e = 0.05;
          float h = altura(p);
          vec3 n = normalize(vec3(h - altura(p + vec2(e, 0.0)), e, h - altura(p + vec2(0.0, e))));
          vec3 olho = cameraPosition - vPonto;
          float longe = length(olho);
          vec3 v = olho / longe;
          float raso = 0.03 + 0.97 * pow(1.0 - max(dot(v, n), 0.0), 5.0);
          vec4 mapa = texture2D(mapaDaLuz, (p - areaDaLuz.xy) * areaDaLuz.zw);
          float forca = mapa.r * mapa.r * 2.5;
          float asa = smoothstep(20.5, 22.0, abs(vPonto.x));
          float sul = smoothstep(21.0, 22.0, vPonto.z);
          float jardim = smoothstep(10.0, 12.0, abs(vPonto.x)) * (1.0 - asa) * (1.0 - sul);
          // Verde dos túneis: longe da claraboia a água fica mais funda na cor.
          float tunel = smoothstep(7.0, 9.0, abs(vPonto.x)) * (1.0 - asa) * sul;
          // Onde o reflexo bate no teto: ali há painel aceso, gesso ou céu.
          vec3 r = reflect(-v, n);
          vec2 q = p + r.xz * (${TETO.toFixed(1)} - vPonto.y) / max(r.y, 0.08);
          vec2 m = abs(vec2(mod(q.x + 4.0, 8.0) - 4.0, mod(q.y, 4.0) - 2.0));
          float painel = (1.0 - smoothstep(0.55, 0.75, max(m.x, m.y))) * (1.0 - step(10.0, abs(q.x))) * (1.0 - step(20.0, q.y));
          // Alas: vão de luz a cada 8 m; no oeste ele é grande. No sul, a claraboia redonda.
          vec2 ma = abs(vec2(abs(q.x) - 27.0, mod(q.y + 2.0, 8.0) - 4.0)) / (q.x < 0.0 ? vec2(1.5, 2.6) : vec2(1.0));
          painel = max(painel, asa * (1.0 - smoothstep(0.55, 0.72, max(ma.x, ma.y))));
          painel = max(painel, sul * (1.0 - asa) * (1.0 - smoothstep(1.7, 2.3, length(q - vec2(0.0, 28.0)))));
          painel *= 1.0 - tunel;
          vec3 teto = vec3(0.4, 0.56, 0.54) * (0.15 + forca * 0.7) + vec3(1.5, 1.6, 1.5) * painel * (0.1 + min(forca, 1.0));
          vec3 noite = vec3(0.012, 0.03, 0.075) + vec3(0.1, 0.5, 0.55) * forca * 0.35;
          vec3 reflexo = mix(teto, noite, jardim);
          vec3 corpo = TANQUE == 1 ? vec3(0.004, 0.05, 0.055) : mix(vec3(0.05, 0.34, 0.33), vec3(0.01, 0.13, 0.2), jardim);
          if (TANQUE == 0) corpo = mix(mix(corpo, vec3(0.015, 0.25, 0.25), asa * step(vPonto.x, 0.0)), vec3(0.03, 0.3, 0.19), tunel);
          if (TANQUE == 0) corpo += vec3(0.0, 0.13, 0.14) * sul * (1.0 - asa) * (1.0 - tunel) * exp(-0.12 * dot(p - vec2(0.0, 28.0), p - vec2(0.0, 28.0)));
          corpo *= 0.16 + forca * 0.9;
          float crista = smoothstep(0.03, 0.09, abs(h));
          vec3 cor = mix(corpo, reflexo, raso) + vec3(0.5, 0.75, 0.72) * crista * (0.05 + forca * 0.35);
          float a = mix(TANQUE == 1 ? 0.9 : 0.46, 1.0, raso);
          float nevoa = smoothstep(9.0, 42.0, longe);
          gl_FragColor = vec4(mix(cor, corDaNevoa * (0.1 + 0.9 * clamp(forca * 1.6, 0.0, 1.0)), nevoa), min(1.0, a + crista * 0.3));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
  const rasas = quadrados('~P').map((q) => q.centro).filter((c) => temAgua(c, [false, false, false]));
  const rasa = material(false);
  const grupo = new THREE.Group();
  const partes = [
    new THREE.Mesh(lencol(rasas.filter((c) => ladoDe(c) === 0)), rasa),
    new THREE.Mesh(lencol(rasas.filter((c) => ladoDe(c) === 1)), rasa),
    new THREE.Mesh(lencol(quadrados('T').map((q) => centroDe(q.coluna, q.linha))), material(true)),
    new THREE.Mesh(lencol(rasas.filter((c) => ladoDe(c) === 2)), rasa),
  ];
  partes.forEach((m, i) => {
    m.position.y = NIVEL;
    m.renderOrder = 2 + i;
  });
  grupo.add(...partes);
  const nivel = [1, 1, 1, 1];
  let primeira = true;

  return {
    grupo,
    corDaNevoa: comuns.corDaNevoa.value,
    /** 1 cheio, 0 seco, por parte: oeste, leste, tanque, sul. */
    nivel: nivel as readonly number[],
    atualizar(dt: number, tempo: number, secos: readonly boolean[], quem: readonly Fonte[]): void {
      relogio.value = tempo;
      const alvos = [secos[0] ? 0 : 1, secos[1] ? 0 : 1, secos.every(Boolean) ? 0 : 1, secos[2] ? 0 : 1];
      alvos.forEach((alvo, i) => {
        // Uns cinco segundos para escoar; quem continua um jogo salvo já encontra seco.
        nivel[i] = primeira ? alvo : Math.max(alvo, nivel[i]! - dt * (i === 2 ? 0.16 : 0.22));
        if (alvo > nivel[i]!) nivel[i] = alvo;
        const fundo = i === 2 ? -1.75 : RASO - 0.02;
        partes[i]!.position.y = fundo + (NIVEL - fundo) * nivel[i]!;
        partes[i]!.visible = nivel[i]! > 0.01;
      });
      primeira = false;
      cheia.value.set(nivel[0]!, nivel[1]!, nivel[2]!, nivel[3]!);
      for (let i = 0; i < FONTES; i++) {
        const f = quem[i];
        fontes[i]!.set(f?.x ?? 0, f?.z ?? 0, f?.forca ?? 0);
      }
    },
  };
}
