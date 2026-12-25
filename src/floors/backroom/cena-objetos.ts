import * as THREE from 'three';
import type { Andar2 } from './regras';

export function criarObjetos(_andar: Andar2) {
  const grupo = new THREE.Group();
  return { grupo, atualizar(_dt: number, _tempo: number, _atual: Andar2): void {} };
}
