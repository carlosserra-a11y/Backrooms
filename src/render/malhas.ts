import * as THREE from 'three';
import type { Caixa } from '../core/colisao';
import { grao, sombraMacia } from './texturas';

/** O que o laço principal precisa de uma cena. */
export interface Cena {
  readonly scene: THREE.Scene;
  atualizar(dt: number, tempo: number): void;
}

let graoComum: THREE.Texture | null = null;

/** A própria textura vira relevo; quem não tem textura ganha um grão fino. */
export function fosco(cor: THREE.ColorRepresentation, extra: THREE.MeshStandardMaterialParameters = {}) {
  const liso = Boolean(extra.emissive || extra.transparent) || typeof document === 'undefined';
  const relevo = extra.map ?? (liso ? null : (graoComum ??= grao()));
  return new THREE.MeshStandardMaterial({
    color: cor,
    roughness: 0.9,
    ...(relevo ? { bumpMap: relevo, bumpScale: extra.map ? 1.6 : 0.7 } : {}),
    ...extra,
  });
}

export function sombraDeContato(raio: number): THREE.Mesh {
  const mancha = new THREE.Mesh(
    new THREE.PlaneGeometry(raio * 2, raio * 2),
    new THREE.MeshBasicMaterial({ map: sombraMacia(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  mancha.rotation.x = -Math.PI / 2;
  mancha.position.y = 0.025;
  return mancha;
}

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
