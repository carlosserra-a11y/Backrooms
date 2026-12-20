import type * as THREE from 'three';
import { criarRng } from '../core/rng';
import { criarCenaDreamcore } from '../floors/dreamcore/cena';
import { Andar1 } from '../floors/dreamcore/regras';
import { criarCenaSalaZero } from '../floors/salazero/cena';
import { v } from '../core/math';
import { criarEntidade } from '../entity/entidade';
import { criarJogador } from '../player/jogador';
import { SalaZero } from '../floors/salazero/regras';
import type { FaseSim } from '../floors/tipos';
import type { Cena } from '../render/malhas';

export interface Nivel {
  id: 'salazero' | 'dreamcore' | 'menu';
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

/** O fundo do menu: a vila acesa, de portas abertas, e alguém parado no meio dela. */
export function criarMenu(camera: THREE.Camera): Nivel & { sim: Andar1 } {
  const sim = new Andar1(criarRng(1));
  sim.temCamera = true;
  sim.luzes = [true, true, true];
  sim.portas = sim.portas.map(() => true);
  sim.jogador = criarJogador(v(0, 4));
  sim.entidade = { ...criarEntidade(v(-3, 3)), modo: 'na_casa', yaw: Math.PI + 0.35 };
  return { id: 'menu', sim, cena: criarCenaDreamcore(sim, camera) };
}
