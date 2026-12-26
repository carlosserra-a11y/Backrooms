import * as THREE from 'three';
import { camadas, normaisDe } from './ruido';

/** Metros cobertos por uma repetição: oito peças de 15 cm. */
export const METROS_DO_AZULEJO = 1.2;
const PECAS = 8;

let pronto: { map: THREE.DataTexture; normalMap: THREE.DataTexture; roughnessMap: THREE.DataTexture } | null = null;

const acaso = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const suave = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Azulejo esmaltado: peças levemente tortas, rejunte encardido e brilho de vidro. A cor vem do vértice. */
export function azulejo(extra: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  if (!pronto) {
    const t = 512;
    const sujo = camadas(t, 3, 3, 4, 911);
    const cores = new Uint8Array(t * t * 4);
    const aspereza = new Uint8Array(t * t * 4);
    const altura = new Float32Array(t * t);
    for (let i = 0; i < t * t; i++) {
      const [u, v] = [((i % t) / t) * PECAS, (Math.floor(i / t) / t) * PECAS];
      const [cu, cv] = [Math.floor(u), Math.floor(v)];
      const [x, y] = [u - cu, v - cv];
      const borda = Math.min(x, 1 - x, y, 1 - y);
      const peca = suave(0.012, 0.045, borda);
      const tom = 0.9 + acaso(cu, cv) * 0.1 - (sujo[i]! - 0.5) * 0.08;
      const rejunte = 0.42 + (sujo[i]! - 0.5) * 0.35;
      const cor = 255 * (rejunte + (tom - rejunte) * peca);
      cores.set([Math.min(255, cor), Math.min(255, cor * 1.004), Math.min(255, cor * (0.95 + 0.05 * peca)), 255], i * 4);
      aspereza.set([255, 255 * (0.85 - peca * (0.68 - sujo[i]! * 0.12)), 0, 255], i * 4);
      const inclina = (acaso(cu, cv + 31) - 0.5) * (x - 0.5) + (acaso(cu + 17, cv) - 0.5) * (y - 0.5);
      altura[i] = suave(0.01, 0.09, borda) * 0.9 + inclina * 0.35 * peca;
    }
    const mapa = (dados: Uint8Array, emCores: boolean): THREE.DataTexture => {
      const m = new THREE.DataTexture(dados, t, t);
      m.wrapS = m.wrapT = THREE.RepeatWrapping;
      m.magFilter = THREE.LinearFilter;
      m.minFilter = THREE.LinearMipmapLinearFilter;
      m.generateMipmaps = true;
      m.anisotropy = 8;
      if (emCores) m.colorSpace = THREE.SRGBColorSpace;
      m.needsUpdate = true;
      return m;
    };
    pronto = { map: mapa(cores, true), normalMap: mapa(normaisDe(altura, t, 1.3), false), roughnessMap: mapa(aspereza, false) };
  }
  // Cópias: descartar a cena não pode estragar a textura guardada.
  const { map, normalMap, roughnessMap } = pronto;
  return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: map.clone(), normalMap: normalMap.clone(), roughnessMap: roughnessMap.clone(), ...extra });
}
