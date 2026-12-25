import * as THREE from 'three';
import {
  grelha, luminaria, materiaisDaSala, METROS, PE_DIREITO, portaDeMadeira, reflexoAmarelo, tomada,
} from '../../render/fluorescente';
import type { CorDoTraje } from '../../core/traje';
import { bloco, placa } from '../../render/malhas';
import { criarProtagonista } from '../../render/personagens';
import type { CenaDeFase } from '../tipos';
import type { SalaZero } from './regras';

const ALTURA = PE_DIREITO;

function cascas(scene: THREE.Scene): void {
  const s = materiaisDaSala({ min: [-2.85, 0, -3.85], max: [2.85, ALTURA, 3.85] });
  const c = materiaisDaSala({ min: [-0.85, 0, -15.85], max: [0.85, ALTURA, -4.1] });
  const papel = (l: number, a: number, p: number, x: number, y: number, z: number, m = s.papel) => placa(l, a, p, m, x, y, z, METROS.papel);
  const rodape = (l: number, p: number, x: number, z: number, m = s.rodape) => placa(l, 0.11, p, m, x, 0.055, z, METROS.rodape);
  scene.add(
    placa(6, 0.2, 8, s.carpete, 0, -0.1, 0, METROS.carpete),
    placa(2, 0.2, 12, c.carpete, 0, -0.1, -10, METROS.carpete),
    placa(6, 0.2, 8, s.forro, 0, ALTURA + 0.1, 0, METROS.forro),
    placa(2, 0.2, 12, c.forro, 0, ALTURA + 0.1, -10, METROS.forro),
    papel(0.3, ALTURA, 8, -3, ALTURA / 2, 0),
    papel(0.3, ALTURA, 8, 3, ALTURA / 2, 0),
    papel(6, ALTURA, 0.3, 0, ALTURA / 2, 4),
    papel(2.4, ALTURA, 0.3, -1.8, ALTURA / 2, -4),
    papel(2.4, ALTURA, 0.3, 1.8, ALTURA / 2, -4),
    papel(1.2, 0.8, 0.3, 0, 2.6, -4),
    papel(0.3, ALTURA, 11.7, -1, ALTURA / 2, -10.01, c.papel),
    papel(0.3, ALTURA, 11.7, 1, ALTURA / 2, -10.01, c.papel),
    rodape(0.03, 7.7, -2.835, 0),
    rodape(0.03, 7.7, 2.835, 0),
    rodape(5.7, 0.03, 0, 3.835),
    rodape(2.13, 0.03, -1.785, -3.835),
    rodape(2.13, 0.03, 1.785, -3.835),
    rodape(0.03, 11.6, -0.835, -10, c.rodape),
    rodape(0.03, 11.6, 0.835, -10, c.rodape),
    // Batente e guarnição da porta.
    placa(0.12, 2.32, 0.36, s.rodape, -0.66, 1.16, -4, METROS.rodape),
    placa(0.12, 2.32, 0.36, s.rodape, 0.66, 1.16, -4, METROS.rodape),
    placa(1.44, 0.12, 0.36, s.rodape, 0, 2.26, -4, METROS.rodape),
    tomada(-2.844, 1.3, 1),
    tomada(2.844, -2.1, -1),
    grelha(-1.5, 2.1),
  );
}

export function criarCenaSalaZero(sala: SalaZero, traje: CorDoTraje): CenaDeFase {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c0a05');
  scene.fog = new THREE.Fog('#0c0a05', 6, 22);
  cascas(scene);

  const dobradica = new THREE.Group();
  dobradica.position.set(-0.6, 0, -4);
  dobradica.add(portaDeMadeira('#a0683c'));
  const fimBranco = bloco(2, 3, 0.1, new THREE.MeshBasicMaterial({ color: '#fff6e8' }), 0, 1.5, -15.9);
  // Alinhadas à malha de 60 cm do forro.
  const frente = luminaria(0.3, -1.8, 15, true);
  const fundo = luminaria(0.3, 1.8, 15);
  const corredor = [luminaria(0.3, -7.2, 7), luminaria(0.3, -12, 7)];
  const protagonista = criarProtagonista(traje);
  protagonista.grupo.visible = false;
  scene.add(
    dobradica,
    fimBranco,
    frente.grupo,
    fundo.grupo,
    ...corredor.map((l) => l.grupo),
    new THREE.HemisphereLight('#c9b26a', '#d6bd78', 0.9),
    protagonista.grupo,
  );

  return {
    scene,
    reflexo: reflexoAmarelo(),
    terceira: (ver) => (protagonista.grupo.visible = ver),
    atualizar(dt, tempo) {
      const alvo = sala.aberta ? 1.75 : 0;
      dobradica.rotation.y += (alvo - dobradica.rotation.y) * Math.min(1, dt * 2.5);
      // Lâmpada fluorescente instável (bem abaixo de 3 piscadas por segundo).
      fundo.brilho(Math.sin(tempo * 1.3) > 0.985 ? 0.45 : 1);
      protagonista.atualizar(sala.jogador, dt, 0, tempo);
    },
  };
}
