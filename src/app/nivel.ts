import * as THREE from 'three';
import { criarRng } from '../core/rng';
import type { CorDoTraje } from '../core/traje';
import { criarCenaBackroom } from '../floors/backroom/cena';
import { Andar2 } from '../floors/backroom/regras';
import { criarCenaDreamcore } from '../floors/dreamcore/cena';
import { Andar1 } from '../floors/dreamcore/regras';
import { criarCenaSalaZero } from '../floors/salazero/cena';
import { v } from '../core/math';
import { criarEntidade } from '../entity/entidade';
import { criarJogador } from '../player/jogador';
import { SalaZero } from '../floors/salazero/regras';
import type { AndarSim, CenaDeFase, FaseSim } from '../floors/tipos';

export interface Nivel {
  id: 'salazero' | 'andar' | 'menu' | 'galeria';
  sim: FaseSim;
  cena: CenaDeFase;
}

type Fabrica = (camera: THREE.Camera, traje: CorDoTraje, salvo: unknown) => { sim: AndarSim; cena: CenaDeFase };

/** Andar novo = uma linha aqui e `disponivel: true` em `floors/registro.ts`. */
const FABRICAS: Record<string, Fabrica> = {
  dreamcore(camera, traje, salvo) {
    const sim = new Andar1(criarRng(Date.now()), salvo);
    return { sim, cena: criarCenaDreamcore(sim, camera, traje) };
  },
  backroom(_camera, traje, salvo) {
    const sim = new Andar2(criarRng(Date.now()), salvo);
    return { sim, cena: criarCenaBackroom(sim, traje) };
  },
};

export function criarSalaZero(traje: CorDoTraje): Nivel {
  const sim = new SalaZero();
  return { id: 'salazero', sim, cena: criarCenaSalaZero(sim, traje) };
}

export function criarAndar(id: string, camera: THREE.Camera, traje: CorDoTraje, salvo?: unknown): Nivel & { sim: AndarSim } {
  const fabrica = FABRICAS[id];
  if (!fabrica) throw new Error(`Andar desconhecido: ${id}`);
  return { id: 'andar', ...fabrica(camera, traje, salvo) };
}

/** Escurece a vila: pouca luz, névoa fechada e o céu de pesadelo. */
function anoitecer(scene: THREE.Scene): void {
  scene.traverse((objeto) => {
    if (objeto instanceof THREE.HemisphereLight || objeto instanceof THREE.DirectionalLight) objeto.intensity *= 0.16;
  });
  scene.fog = new THREE.Fog('#12060f', 7, 75);
}

/** O fundo do menu: a vila de noite, o Olho vermelho e alguém chegando perto. */
export function criarMenu(camera: THREE.Camera, traje: CorDoTraje): Nivel & { sim: Andar1 } {
  const sim = new Andar1(criarRng(1));
  sim.temCamera = true;
  sim.medo = 0.8;
  sim.noite = 1;
  sim.luzes = [true, false, false];
  sim.portas = sim.portas.map((_, i) => i % 3 === 0);
  sim.jogador = criarJogador(v(0, 8));
  sim.entidade = { ...criarEntidade(v(-3, 3)), modo: 'na_casa', yaw: Math.PI };
  const cena = criarCenaDreamcore(sim, camera, traje);
  anoitecer(cena.scene);
  return { id: 'menu', sim, cena };
}
