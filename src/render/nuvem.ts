import * as THREE from 'three';
import { RUIDO } from './pele';

const suaviza = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
/** Ruído de gradiente em três dimensões, de -1 a 1 mais ou menos, sem quadradinhos à mostra. */
function gradiente(x: number, y: number, z: number): number {
  const [xi, yi, zi] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [xf, yf, zf] = [x - xi, y - yi, z - zi];
  const [u, v, w] = [suaviza(xf), suaviza(yf), suaviza(zf)];
  let soma = 0;
  for (let i = 0; i < 8; i++) {
    const [a, b, c] = [i & 1, (i >> 1) & 1, i >> 2];
    let h = Math.imul(xi + a, 374761393) ^ Math.imul(yi + b, 668265263) ^ Math.imul(zi + c, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1103515245);
    h ^= h >>> 16;
    const [dx, dy, dz] = [xf - a, yf - b, zf - c];
    const g = (h & 1 ? dx : -dx) * ((h >> 3) % 3 === 0 ? 0 : 1) + (h & 2 ? dy : -dy) * ((h >> 3) % 3 === 1 ? 0 : 1) + (h & 4 ? dz : -dz) * (Math.abs((h >> 3) % 3) === 2 ? 0 : 1);
    soma += g * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w);
  }
  return soma;
}
/** Couve-flor: gomos dentro de gomos, com vincos fundos entre eles. De 0 (vinco) a 1 (topo do gomo). */
export function gomos(x: number, y: number, z: number, oitavas = 4): number {
  let [soma, peso, total] = [0, 1, 0];
  for (let o = 0; o < oitavas; o++) {
    const f = 2.1 ** o;
    soma += peso * Math.min(1, Math.abs(gradiente(x * f + o * 7.3, y * f - o * 3.1, z * f + o * 5.7)) * 2.4);
    total += peso;
    peso *= 0.52;
  }
  return soma / total;
}

export interface Algodao {
  material: THREE.MeshStandardMaterial;
  tempo: THREE.IUniform<number>;
  /** 0 = inteira; 1 = já se desmanchou no ar. */
  some: THREE.IUniform<number>;
  /** Cor que a nuvem solta por dentro, para acompanhar a hora do dia. */
  miolo: THREE.Color;
}

/**
 * Nuvem de perto, sem gastar transparência: bolas de verdade, com relevo de vapor, luz que atravessa
 * e a silhueta esgarçada em fiapos. `metros`: tamanho dos gomos; `solta`: quanto a borda se desfaz.
 */
export function algodao({ cor, miolo, metros = 0.3, solta = 0.5, ondula = 0.03 }: { cor: string; miolo: string; metros?: number; solta?: number; ondula?: number }): Algodao {
  const [tempo, some, dentro] = [{ value: 0 }, { value: 0 }, { value: new THREE.Color(miolo) }];
  const material = new THREE.MeshStandardMaterial({ color: cor, roughness: 1, envMapIntensity: 0.6, vertexColors: true });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { nvTempo: tempo, nvSome: some, nvMiolo: dentro });
    const comuns = `uniform float nvTempo;\nvarying vec3 vNv;\n${RUIDO}`;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${comuns}`).replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      {
        vec3 nvP = position;
        #ifdef USE_INSTANCING
          nvP = (instanceMatrix * vec4(position, 1.0)).xyz;
        #endif
        vNv = nvP / ${metros.toFixed(3)};
        float nvR = plRuido(vNv * 0.9 + vec3(0.0, nvTempo * 0.12, 0.0)) - 0.5;
        transformed += normal * nvR * ${ondula.toFixed(4)} * 2.0;
      }`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float nvSome;\nuniform vec3 nvMiolo;\n${comuns}`)
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        vec3 nvQ = vNv + vec3(nvTempo * 0.05, -nvTempo * 0.09, 0.0);
        float nvA = plRuido(nvQ * 3.1) * 0.5 + plRuido(nvQ * 7.7) * 0.5;
        float nvB = plRuido(nvQ * 3.3 + 11.3) * 0.5 + plRuido(nvQ * 7.1 + 5.1) * 0.5;
        float nvFino = plRuido(nvQ * 19.0);
        float nvBorda = max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0);
        // A silhueta se esgarça em fiapos, e ao se desmanchar os furos comem o resto.
        if (nvBorda < (nvA * 0.7 + nvFino * 0.3) * ${solta.toFixed(3)} || nvA * 0.7 + nvFino * 0.3 < nvSome * 1.05) discard;
        normal = normalize(normal + (vec3(nvA, nvB, nvFino) - 0.5) * vec3(0.95, 0.95, 0.4));`,
      )
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += nvMiolo * (0.55 + 0.75 * nvA) * (0.7 + 0.3 * nvFino);`);
  };
  material.customProgramCacheKey = () => `nuvem-${metros}-${solta}-${ondula}`;
  // Não é pele: os chefes não vestem carne por cima dela.
  material.userData.encarnado = true;
  return { material, tempo, some, miolo: dentro.value };
}
