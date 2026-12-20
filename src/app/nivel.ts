import * as THREE from 'three';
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
  id: 'salazero' | 'dreamcore' | 'menu' | 'galeria';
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

/** Escurece a vila: pouca luz, névoa fechada e o céu de pesadelo. */
function anoitecer(scene: THREE.Scene): void {
  scene.traverse((objeto) => {
    if (objeto instanceof THREE.HemisphereLight || objeto instanceof THREE.DirectionalLight) objeto.intensity *= 0.16;
  });
  scene.fog = new THREE.Fog('#12060f', 7, 75);
}

/** O fundo do menu: a vila de noite, o Olho vermelho e alguém chegando perto. */
export function criarMenu(camera: THREE.Camera): Nivel & { sim: Andar1 } {
  const sim = new Andar1(criarRng(1));
  sim.temCamera = true;
  sim.medo = 0.8;
  sim.noite = 1;
  sim.luzes = [true, false, false];
  sim.portas = sim.portas.map((_, i) => i % 3 === 0);
  sim.jogador = criarJogador(v(0, 8));
  sim.entidade = { ...criarEntidade(v(-3, 3)), modo: 'na_casa', yaw: Math.PI };
  const cena = criarCenaDreamcore(sim, camera);
  anoitecer(cena.scene);
  return { id: 'menu', sim, cena };
}
