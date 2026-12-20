import * as THREE from 'three';
import type { Caixa } from '../core/colisao';

/** O que o laço principal precisa de uma cena. */
export interface Cena {
  readonly scene: THREE.Scene;
  atualizar(dt: number, tempo: number): void;
}

export const fosco = (cor: THREE.ColorRepresentation, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color: cor, roughness: 0.9, ...extra });

export function malha(
  geometria: THREE.BufferGeometry,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(geometria, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export const bloco = (
  largura: number,
  altura: number,
  fundo: number,
  material: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
) => malha(new THREE.BoxGeometry(largura, altura, fundo), material, x, y, z);

/** Parede visível a partir da mesma caixa usada na colisão. */
export const parede = (c: Caixa, altura: number, material: THREE.Material) =>
  bloco(c.maxX - c.minX, altura, c.maxZ - c.minZ, material, (c.minX + c.maxX) / 2, altura / 2, (c.minZ + c.maxZ) / 2);

/** Libera geometrias, materiais e texturas ao trocar de andar. */
export function descartarCena(scene: THREE.Object3D): void {
  scene.traverse((objeto) => {
    const m = objeto as THREE.Mesh;
    m.geometry?.dispose();
    if (objeto instanceof THREE.InstancedMesh) objeto.dispose();
    for (const material of [m.material].flat()) {
      if (!material) continue;
      for (const valor of Object.values(material)) if (valor instanceof THREE.Texture) valor.dispose();
      material.dispose();
    }
    if (objeto instanceof THREE.DirectionalLight) objeto.shadow.dispose();
  });
  scene.clear();
}
