import * as THREE from 'three';
import type { Andar1 } from './regras';

/** Escritos nas paredes e papéis do andar 1. */
export function criarRecados() {
  const grupo = new THREE.Group();
  return { grupo, atualizar(_tempo: number, _andar: Andar1): void {} };
}
