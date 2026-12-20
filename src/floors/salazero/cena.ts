import * as THREE from 'three';
import { bloco, fosco, malha, type Cena } from '../../render/malhas';
import { criarProtagonista } from '../../render/personagens';
import { carpete, forro, madeira, papelDeParede } from '../../render/texturas';
import type { SalaZero } from './regras';

const ALTURA = 3;

function cascas(scene: THREE.Scene): void {
  const papelMat = fosco('#ffffff', { map: papelDeParede([3, 1]) });
  const piso = fosco('#ffffff', { map: carpete([3, 8]) });
  const teto = fosco('#ffffff', { map: forro([6, 16]) });
  const rodape = fosco('#6b5526', { roughness: 0.5 });
  scene.add(
    bloco(6, 0.2, 8, piso, 0, -0.1, 0),
    bloco(2, 0.2, 12, piso, 0, -0.1, -10),
    bloco(6, 0.2, 8, teto, 0, ALTURA + 0.1, 0),
    bloco(2, 0.2, 12, teto, 0, ALTURA + 0.1, -10),
    bloco(0.3, ALTURA, 8, papelMat, -3, ALTURA / 2, 0),
    bloco(0.3, ALTURA, 8, papelMat, 3, ALTURA / 2, 0),
    bloco(6, ALTURA, 0.3, papelMat, 0, ALTURA / 2, 4),
    bloco(2.4, ALTURA, 0.3, papelMat, -1.8, ALTURA / 2, -4),
    bloco(2.4, ALTURA, 0.3, papelMat, 1.8, ALTURA / 2, -4),
    bloco(1.2, 0.8, 0.3, papelMat, 0, 2.6, -4),
    bloco(0.3, ALTURA, 11.8, papelMat, -1, ALTURA / 2, -10.1),
    bloco(0.3, ALTURA, 11.8, papelMat, 1, ALTURA / 2, -10.1),
    // Rodapés, sanca e batente: detalhes que dão escala ao ambiente.
    ...[0.07, ALTURA - 0.04].flatMap((y) => [
      bloco(0.04, 0.14, 8, rodape, -2.83, y, 0),
      bloco(0.04, 0.14, 8, rodape, 2.83, y, 0),
      bloco(6, 0.14, 0.04, rodape, 0, y, 3.83),
      bloco(2.3, 0.14, 0.04, rodape, -1.8, y, -3.83),
      bloco(2.3, 0.14, 0.04, rodape, 1.8, y, -3.83),
      bloco(0.04, 0.14, 11.6, rodape, -0.83, y, -10),
      bloco(0.04, 0.14, 11.6, rodape, 0.83, y, -10),
    ]),
    bloco(0.12, 2.32, 0.34, rodape, -0.66, 1.16, -4),
    bloco(0.12, 2.32, 0.34, rodape, 0.66, 1.16, -4),
    bloco(1.44, 0.12, 0.34, rodape, 0, 2.26, -4),
  );
}

export function criarCenaSalaZero(sala: SalaZero): Cena & { terceira: (ver: boolean) => void } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c0a05');
  scene.fog = new THREE.Fog('#0c0a05', 6, 22);
  cascas(scene);

  const dobradica = new THREE.Group();
  dobradica.position.set(-0.6, 0, -4);
  dobradica.add(
    bloco(1.2, 2.2, 0.08, fosco('#ffffff', { map: madeira('#8a5a34') }), 0.6, 1.1, 0),
    malha(new THREE.SphereGeometry(0.05), fosco('#d9b45a', { metalness: 0.8, roughness: 0.3 }), 1.05, 1.05, 0.09),
  );
  const fimBranco = bloco(1.7, 2.8, 0.1, new THREE.MeshBasicMaterial({ color: '#fff6e8' }), 0, 1.5, -15.9);
  const painel = fosco('#fffbe0', { emissive: '#fff3b0', emissiveIntensity: 0.6 });
  const lampada = new THREE.PointLight('#fff0b8', 9, 14, 1.6);
  lampada.position.set(0, 2.6, 0);
  const lampadaCorredor = new THREE.PointLight('#fff0b8', 8, 10, 1.6);
  lampadaCorredor.position.set(0, 2.6, -11);
  const protagonista = criarProtagonista();
  protagonista.grupo.visible = false;
  scene.add(
    dobradica,
    fimBranco,
    bloco(1.2, 0.05, 0.5, painel, 0, ALTURA - 0.02, 0),
    bloco(0.8, 0.05, 0.4, painel, 0, ALTURA - 0.02, -11),
    lampada,
    lampadaCorredor,
    new THREE.AmbientLight('#8a7f55', 0.7),
    protagonista.grupo,
  );

  return {
    scene,
    terceira: (ver) => (protagonista.grupo.visible = ver),
    atualizar(dt, tempo) {
      const alvo = sala.aberta ? 1.75 : 0;
      dobradica.rotation.y += (alvo - dobradica.rotation.y) * Math.min(1, dt * 2.5);
      // Lâmpada fluorescente instável (bem abaixo de 3 piscadas por segundo).
      lampada.intensity = 9 - (Math.sin(tempo * 1.3) > 0.985 ? 4 : 0);
      protagonista.atualizar(sala.jogador, dt, 0, tempo);
    },
  };
}
