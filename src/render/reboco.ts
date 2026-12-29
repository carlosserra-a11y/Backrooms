import * as THREE from 'three';
import { detalhar } from './detalhe';
import { camadas, normaisDe, ruido } from './ruido';

let guardado: { map: THREE.DataTexture; normalMap: THREE.DataTexture; roughnessMap: THREE.DataTexture } | null = null;

const suave = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function assar() {
  const t = 512;
  const rolo = ruido(t, 96, 110, 501);
  const fino = ruido(t, 256, 256, 502);
  const massa = camadas(t, 3, 3, 5, 503);
  const gasto = camadas(t, 6, 6, 4, 504);
  const cores = new Uint8Array(t * t * 4);
  const aspereza = new Uint8Array(t * t * 4);
  const altura = new Float32Array(t * t);
  for (let i = 0; i < t * t; i++) {
    // Lascas pequenas, onde a tinta soltou e aparece a massa.
    const lasca = suave(0.735, 0.75, gasto[i]! * 0.8 + fino[i]! * 0.2);
    const tom = 0.945 + (massa[i]! - 0.5) * 0.16 + (fino[i]! - 0.5) * 0.05 - lasca * 0.025;
    cores.set([Math.min(255, tom * 255), Math.min(255, tom * 253), Math.min(255, tom * 249), 255], i * 4);
    aspereza.set([255, (0.78 + massa[i]! * 0.2 + lasca * 0.1) * 255, 0, 255], i * 4);
    altura[i] = rolo[i]! * 0.42 + fino[i]! * 0.14 + massa[i]! * 0.5 - lasca * 0.1;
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
  return { map: mapa(cores, true), normalMap: mapa(normaisDe(altura, t, 1.7), false), roughnessMap: mapa(aspereza, false) };
}

/** Parede de massa pintada a rolo, com ondulação e lascas. Quase branca: a cor vem dos vértices. */
export function reboco(extra: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  const { map, normalMap, roughnessMap } = (guardado ??= assar());
  // Cópias: descartar a cena de um andar não pode estragar a textura guardada.
  return detalhar(new THREE.MeshStandardMaterial({ roughness: 1, map: map.clone(), normalMap: normalMap.clone(), roughnessMap: roughnessMap.clone(), ...extra }));
}
