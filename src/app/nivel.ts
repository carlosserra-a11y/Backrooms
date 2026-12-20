import type * as THREE from 'three';
import { criarRng } from '../core/rng';
import { criarCenaDreamcore } from '../floors/dreamcore/cena';
import { Andar1 } from '../floors/dreamcore/regras';
import { criarCenaSalaZero } from '../floors/salazero/cena';
import { SalaZero } from '../floors/salazero/regras';
import type { FaseSim } from '../floors/tipos';
import type { Cena } from '../render/malhas';

export interface Nivel {
  id: 'salazero' | 'dreamcore';
  sim: FaseSim;
  cena: Cena & { terceira: (ver: boolean) => void };
}

export function criarSalaZero(): Nivel {
  const sim = new SalaZero();
  return { id: 'salazero', sim, cena: criarCenaSalaZero(sim) };
}

export function criarDreamcore(camera: THREE.Camera, salvo?: unknown): Nivel & { sim: Andar1 } {
  const sim = new Andar1(criarRng(Date.now()), salvo);
  return { id: 'dreamcore', sim, cena: criarCenaDreamcore(sim, camera) };
}
