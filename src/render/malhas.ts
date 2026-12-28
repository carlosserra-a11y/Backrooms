import * as THREE from 'three';
import type { Caixa } from '../core/colisao';
import { grao, sombraMacia } from './texturas';

/** O que o laço principal precisa de uma cena. */
export interface Cena {
  readonly scene: THREE.Scene;
  /** O que aparece nos reflexos e ilumina as sombras; sem isto vale um estúdio neutro. */
  readonly reflexo?: Reflexo;
  atualizar(dt: number, tempo: number): void;
}

export interface Reflexo {
  cena: THREE.Scene;
  forca: number;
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

/** Textura do mesmo tamanho em qualquer peça: projeta pela posição no mundo. */
export function projetarUv(g: THREE.BufferGeometry, metros: number): void {
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const uv = g.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const [nx, ny, nz] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const u = nx > ny && nx > nz ? p.getZ(i) : p.getX(i);
    const v = ny >= nx && ny >= nz ? p.getZ(i) : p.getY(i);
    uv.setXY(i, u / metros, v / metros);
  }
}

/** Bloco com a textura em tamanho real: `metros` é quanto cobre uma repetição. */
export function placa(l: number, a: number, p: number, material: THREE.Material, x: number, y: number, z: number, metros: number): THREE.Mesh {
  const g = new THREE.BoxGeometry(l, a, p).translate(x, y, z);
  projetarUv(g, metros);
  return malha(g, material);
}

/** Parede visível a partir da mesma caixa usada na colisão. */
export const parede = (c: Caixa, altura: number, material: THREE.Material) =>
  bloco(c.maxX - c.minX, altura, c.maxZ - c.minZ, material, (c.minX + c.maxX) / 2, altura / 2, (c.minZ + c.maxZ) / 2);

/** Libera o que é só desta cena. Texturas divididas entre andares ficam na placa de vídeo. */
export function descartarCena(scene: THREE.Object3D): void {
  scene.traverse((objeto) => {
    const m = objeto as THREE.Mesh;
    if (!m.geometry?.userData.compartilhada) m.geometry?.dispose();
    if (objeto instanceof THREE.InstancedMesh) objeto.dispose();
    for (const material of [m.material].flat()) {
      if (!material) continue;
      for (const valor of [...Object.values(material), ...Object.values((material.userData.relevos ?? {}) as object)]) if (valor instanceof THREE.Texture && !valor.userData.compartilhada) valor.dispose();
      material.dispose();
    }
    if (objeto instanceof THREE.DirectionalLight || objeto instanceof THREE.SpotLight) objeto.shadow.dispose();
  });
  scene.clear();
}
