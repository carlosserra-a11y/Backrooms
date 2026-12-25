import * as THREE from 'three';
import type { Andar2 } from './regras';

export function criarArquitetura() {
  const grupo = new THREE.Group();
  grupo.add(new THREE.HemisphereLight('#c9b26a', '#d6bd78', 0.9));
  return { grupo, atualizar(_dt: number, _tempo: number, _andar: Andar2): void {} };
}
