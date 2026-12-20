import * as THREE from 'three';
import type { Entidade } from '../entity/entidade';
import type { Jogador } from '../player/jogador';
import { bloco, fosco, malha } from './malhas';

/** Balanço suave de ângulo para o modelo não "teleportar" a rotação. */
const girar = (objeto: THREE.Object3D, yaw: number, dt: number): void => {
  const diferenca = Math.atan2(Math.sin(yaw - objeto.rotation.y), Math.cos(yaw - objeto.rotation.y));
  objeto.rotation.y += diferenca * Math.min(1, dt * 10);
};

/** Protagonista: casaco escuro, mochila e um pingente de pano que treme com o medo. */
export function criarProtagonista() {
  const grupo = new THREE.Group();
  const casaco = fosco('#2b3048');
  const pele = fosco('#c99a7c');
  const tronco = malha(new THREE.CapsuleGeometry(0.25, 0.55, 4, 12), casaco, 0, 1.08, 0);
  const cabeca = malha(new THREE.SphereGeometry(0.17, 16, 12), pele, 0, 1.64, 0);
  const capuz = malha(new THREE.SphereGeometry(0.2, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.8), casaco, 0, 1.67, 0.03);
  const mochila = bloco(0.34, 0.44, 0.18, fosco('#8a3f46'), 0, 1.14, 0.29);
  const pingente = malha(new THREE.OctahedronGeometry(0.06), fosco('#f2d27a'), 0.17, 0.9, 0.4);
  const pernas = [-0.12, 0.12].map((x) => {
    const quadril = new THREE.Group();
    quadril.position.set(x, 0.72, 0);
    quadril.add(malha(new THREE.CapsuleGeometry(0.09, 0.52, 4, 8), fosco('#171a26'), 0, -0.36, 0));
    return quadril;
  });
  grupo.add(tronco, cabeca, capuz, mochila, pingente, ...pernas);
  let fase = 0;

  return {
    grupo,
    atualizar(j: Jogador, dt: number, medo: number, tempo: number): void {
      grupo.position.set(j.pos.x, 0, j.pos.z);
      girar(grupo, j.yaw, dt);
      grupo.scale.y = j.agachado ? 0.72 : 1;
      fase += dt * j.velocidade * 3.2;
      const passo = j.movendo ? Math.sin(fase) * 0.55 : 0;
      pernas[0]!.rotation.x = passo;
      pernas[1]!.rotation.x = -passo;
      pingente.position.x = 0.17 + Math.sin(tempo * 38) * 0.03 * medo;
    },
  };
}

/** O Vizinho: alto, magro, e uma casinha acesa no lugar do rosto. */
export function criarVizinho() {
  const grupo = new THREE.Group();
  const roupa = fosco('#4a2f4e');
  const corpo = malha(new THREE.CylinderGeometry(0.17, 0.4, 1.55, 10), roupa, 0, 1.22, 0);
  const pernas = [-0.13, 0.13].map((x) => malha(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6), roupa, x, 0.25, 0));
  const bracos = [-1, 1].map((lado) => {
    const ombro = new THREE.Group();
    ombro.position.set(lado * 0.24, 1.9, 0);
    ombro.add(malha(new THREE.CylinderGeometry(0.04, 0.03, 1.35, 6), roupa, lado * 0.06, -0.66, 0));
    ombro.rotation.z = lado * 0.08;
    return ombro;
  });
  const cabeca = new THREE.Group();
  cabeca.position.y = 2.28;
  const telhado = malha(new THREE.ConeGeometry(0.4, 0.28, 4), fosco('#b4475a'), 0, 0.36, 0);
  telhado.rotation.y = Math.PI / 4;
  const brilho = fosco('#ffdf8a', { emissive: '#ffc14d', emissiveIntensity: 1.8 });
  const moldura = fosco('#3a2a2a');
  cabeca.add(
    bloco(0.5, 0.44, 0.44, fosco('#e8d5c4'), 0, 0, 0),
    telhado,
    bloco(0.24, 0.24, 0.02, brilho, 0, 0.01, -0.23),
    bloco(0.025, 0.24, 0.03, moldura, 0, 0.01, -0.235),
    bloco(0.24, 0.025, 0.03, moldura, 0, 0.01, -0.235),
  );
  const luz = new THREE.PointLight('#ffc14d', 3, 6, 2);
  luz.position.set(0, 2.28, -0.55);
  grupo.add(corpo, ...pernas, ...bracos, cabeca, luz);

  return {
    grupo,
    atualizar(e: Entidade, dt: number, tempo: number): void {
      grupo.visible = e.modo !== 'ausente';
      grupo.position.set(e.pos.x, Math.sin(tempo * 2.2) * 0.04, e.pos.z);
      girar(grupo, e.yaw, dt);
      const caca = e.modo === 'perseguindo';
      cabeca.rotation.z = caca ? Math.sin(tempo * 9) * 0.08 : Math.sin(tempo * 0.7) * 0.16;
      bracos.forEach((braco, i) => (braco.rotation.x = caca ? 1.2 : Math.sin(tempo * 1.4 + i * 3) * 0.15));
    },
  };
}
