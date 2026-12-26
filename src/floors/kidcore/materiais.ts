import * as THREE from 'three';
import type { AjusteDaLuz } from '../../render/desgaste';
import { camadas, normaisDe, ruido } from '../../render/ruido';

const suave = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const acaso = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function mapaDe(dados: Uint8Array, lado: number, emCores: boolean): THREE.DataTexture {
  const m = new THREE.DataTexture(dados, lado, lado);
  m.wrapS = m.wrapT = THREE.RepeatWrapping;
  m.magFilter = THREE.LinearFilter;
  m.minFilter = THREE.LinearMipmapLinearFilter;
  m.generateMipmaps = true;
  m.anisotropy = 8;
  if (emCores) m.colorSpace = THREE.SRGBColorSpace;
  m.needsUpdate = true;
  return m;
}

/** Luz de cada parte: rosada na festa, esverdeada no escritório, azul onde a luz queimou. */
export const AJUSTE_5: AjusteDaLuz = {
  teto: 5.6,
  tom: 'mix(mix(vec3(1.0, 0.94, 0.86), vec3(0.9, 1.0, 0.9), step(vLuzPonto.x, -7.9) * step(vLuzPonto.z, -10.0)), vec3(0.66, 0.78, 1.0), step(17.0, vLuzPonto.x) * step(vLuzPonto.z, -5.0))',
  minimo: 'vec3(0.045, 0.048, 0.06)',
  fundo: true,
};

/** Plástico brilhante de brinquedão: riscado, com sujeira nas juntas de 1 m. Cobre 2 m. */
export const METROS_DO_VINIL = 2;
export function vinil(): THREE.MeshStandardMaterial {
  const t = 512;
  const sujo = camadas(t, 4, 4, 5, 521);
  const fino = ruido(t, 200, 200, 522);
  const [cores, aspereza] = [new Uint8Array(t * t * 4), new Uint8Array(t * t * 4)];
  const altura = new Float32Array(t * t);
  const risco = new Float32Array(t * t);
  for (let r = 0; r < 240; r++) {
    let [x, y] = [acaso(r, 1) * t, acaso(r, 2) * t];
    const a = acaso(r, 3) * 6.28;
    const vira = (acaso(r, 4) - 0.5) * 0.012;
    for (let k = 0; k < 30 + acaso(r, 5) * 150; k++) {
      x += Math.cos(a + k * vira);
      y += Math.sin(a + k * vira);
      risco[((Math.floor(y) % t) + t) % t * t + (((Math.floor(x) % t) + t) % t)] = 0.35 + acaso(r, 6) * 0.65;
    }
  }
  for (let i = 0; i < t * t; i++) {
    const [x, y] = [((i % t) / t) * 2 % 1, (Math.floor(i / t) / t) * 2 % 1];
    const borda = Math.min(x, 1 - x, y, 1 - y);
    const junta = suave(0.002, 0.008, borda);
    const beira = suave(0.09, 0, borda) * (0.35 + sujo[i]! * 0.5);
    const gasto = suave(0.5, 0.72, sujo[i]!);
    const tom = (0.93 + (fino[i]! - 0.5) * 0.04 + risco[i]! * 0.07 - beira * 0.24 - gasto * 0.13) * (0.32 + 0.68 * junta);
    cores.set([Math.min(255, tom * 255), Math.min(255, tom * 252), Math.min(255, tom * 244), 255], i * 4);
    aspereza.set([255, 255 * Math.min(1, 0.26 + gasto * 0.34 + risco[i]! * 0.3 + (1 - junta) * 0.5 + beira * 0.3), 0, 255], i * 4);
    altura[i] = junta * 0.7 - risco[i]! * 0.06;
  }
  return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.7, map: mapaDe(cores, t, true), roughnessMap: mapaDe(aspereza, t, false), normalMap: mapaDe(normaisDe(altura, t, 1.1), t, false) });
}

/** Cores das bolinhas: plástico velho, um pouco lavado. */
export const BOLINHAS = ['#b32a2e', '#c98f1d', '#2a56a3', '#2f8450', '#c9c3b2', '#c0603a'] as const;
/** Raio de uma bolinha, em metros, e lado do pedaço repetido da textura. */
export const RAIO_DA_BOLINHA = 0.1;
export const METROS_DAS_BOLINHAS = 3.2;

/** A piscina de longe: esferas empilhadas desenhadas ponto a ponto, com relevo e sombra entre elas. */
export function tapeteDeBolinhas(): THREE.MeshStandardMaterial {
  const t = 512;
  const altura = new Float32Array(t * t);
  const dono = new Uint8Array(t * t);
  const raio = (RAIO_DA_BOLINHA / METROS_DAS_BOLINHAS) * t;
  for (let k = 0; k < 620; k++) {
    const [cx, cy, cz, cor] = [acaso(k, 11) * t, acaso(k, 12) * t, acaso(k, 13) * raio * 1.1, Math.floor(acaso(k, 14) * BOLINHAS.length)];
    for (let dy = -Math.ceil(raio); dy <= raio; dy++) for (let dx = -Math.ceil(raio); dx <= raio; dx++) {
      const d = raio * raio - dx * dx - dy * dy;
      if (d <= 0) continue;
      const i = ((Math.floor(cy + dy) + t) % t) * t + ((Math.floor(cx + dx) + t) % t);
      const h = cz + Math.sqrt(d);
      if (h > altura[i]!) [altura[i], dono[i]] = [h, cor];
    }
  }
  const cores = new Uint8Array(t * t * 4);
  const tons = BOLINHAS.map((c) => new THREE.Color(c).convertLinearToSRGB());
  const topo = raio * 2.1;
  const relevo = new Float32Array(t * t);
  for (let i = 0; i < t * t; i++) {
    const h = altura[i]! / topo;
    const luz = 0.16 + 0.84 * suave(0.12, 0.72, h);
    const c = tons[dono[i]!]!;
    cores.set([c.r * luz * 255, c.g * luz * 255, c.b * luz * 255, 255], i * 4);
    relevo[i] = h * 1.4;
  }
  return new THREE.MeshStandardMaterial({ roughness: 0.42, envMapIntensity: 0.6, map: mapaDe(cores, t, true), normalMap: mapaDe(normaisDe(relevo, t, 3), t, false) });
}
