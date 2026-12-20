import * as THREE from 'three';
import { fosco, malha } from './malhas';

/** Peças orgânicas usadas pelo protagonista e pelas entidades. */
export const esfera = (raio: number, material: THREE.Material, x = 0, y = 0, z = 0) =>
  malha(new THREE.SphereGeometry(raio, 20, 16), material, x, y, z);

export const capsula = (raio: number, comprimento: number, material: THREE.Material, x = 0, y = 0, z = 0) =>
  malha(new THREE.CapsuleGeometry(raio, comprimento, 6, 14), material, x, y, z);

export const cone = (raio: number, altura: number, material: THREE.Material, x = 0, y = 0, z = 0, lados = 8) =>
  malha(new THREE.ConeGeometry(raio, altura, lados), material, x, y, z);

export const grupoEm = (x: number, y: number, z: number, ...filhos: THREE.Object3D[]): THREE.Group => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.add(...filhos);
  return g;
};

/** Osso que pende da junta: afina de `cima` para `baixo` e arredonda as pontas. */
export function osso(comprimento: number, cima: number, baixo: number, material: THREE.Material): THREE.Group {
  return grupoEm(
    0,
    0,
    0,
    malha(new THREE.CylinderGeometry(cima, baixo, comprimento, 14), material, 0, -comprimento / 2, 0),
    esfera(cima, material),
    esfera(baixo, material, 0, -comprimento, 0),
  );
}

/** Corpo de revolução a partir de um perfil [raio, altura]. */
export const torneado = (perfil: readonly (readonly [number, number])[], material: THREE.Material) =>
  malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 28), material);

/** Cor que brilha sozinha, para olhos e janelas que o bloom pega. */
export const luminoso = (cor: string, forca = 2.2) => fosco('#000000', { emissive: cor, emissiveIntensity: forca });
