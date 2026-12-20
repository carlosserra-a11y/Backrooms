import * as THREE from 'three';
import type { Entidade } from '../entity/entidade';
import type { Jogador } from '../player/jogador';
import { bloco, fosco, malha } from './malhas';

/** Balanço suave de ângulo para o modelo não "teleportar" a rotação. */
const girar = (objeto: THREE.Object3D, yaw: number, dt: number): void => {
  const diferenca = Math.atan2(Math.sin(yaw - objeto.rotation.y), Math.cos(yaw - objeto.rotation.y));
  objeto.rotation.y += diferenca * Math.min(1, dt * 10);
};

const capsula = (raio: number, comprimento: number, material: THREE.Material, x = 0, y = 0, z = 0) =>
  malha(new THREE.CapsuleGeometry(raio, comprimento, 6, 16), material, x, y, z);

const esfera = (raio: number, material: THREE.Material, x = 0, y = 0, z = 0) =>
  malha(new THREE.SphereGeometry(raio, 20, 16), material, x, y, z);

/** Grupo que gira no ponto de cima: serve para braços e pernas. */
function junta(x: number, y: number, ...filhos: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, 0);
  g.add(...filhos);
  return g;
}

/** Protagonista: casaco, cachecol vermelho, mochila e um pingente que treme com o medo. */
export function criarProtagonista() {
  const grupo = new THREE.Group();
  const casaco = fosco('#3b4a72', { roughness: 0.75 });
  const pele = fosco('#d9a887', { roughness: 0.7 });
  const cabelo = fosco('#3a2620');
  const calca = fosco('#232838');
  const sapato = fosco('#f1ece2', { roughness: 0.5 });
  const cachecol = fosco('#d8434f');
  const couro = fosco('#9a5a45');

  const tronco = capsula(0.21, 0.42, casaco, 0, 1.08);
  tronco.scale.z = 0.8;
  const gola = malha(new THREE.TorusGeometry(0.12, 0.055, 10, 24), cachecol, 0, 1.41, 0);
  gola.rotation.x = Math.PI / 2;
  const ponta = bloco(0.11, 0.34, 0.05, cachecol, 0.1, 1.24, 0.19);
  const cabeca = esfera(0.17, pele, 0, 1.62, 0);
  const topete = malha(new THREE.SphereGeometry(0.185, 20, 16, 0, Math.PI * 2, 0, Math.PI / 1.9), cabelo, 0, 1.645, 0.012);
  topete.rotation.x = -0.22;
  const nuca = esfera(0.15, cabelo, 0, 1.6, 0.05);
  const olhos = [-0.06, 0.06].map((x) => esfera(0.018, fosco('#1c1620'), x, 1.625, -0.162));
  const mochila = bloco(0.32, 0.38, 0.17, couro, 0, 1.11, 0.25);
  const aba = bloco(0.34, 0.13, 0.19, fosco('#7a4234'), 0, 1.27, 0.255);
  const bolso = bloco(0.2, 0.14, 0.05, fosco('#b06a50'), 0, 1.02, 0.35);
  const alcas = [-0.12, 0.12].map((x) => bloco(0.05, 0.42, 0.04, couro, x, 1.17, -0.17));
  const pingente = malha(new THREE.OctahedronGeometry(0.05), fosco('#f2d27a', { emissive: '#8a6a20' }), 0.19, 0.92, 0.3);

  const bracos = [-1, 1].map((lado) =>
    junta(lado * 0.27, 1.32, capsula(0.065, 0.42, casaco, 0, -0.26), esfera(0.055, pele, 0, -0.55)),
  );
  const pernas = [-0.11, 0.11].map((x) =>
    junta(x, 0.76, capsula(0.082, 0.48, calca, 0, -0.33), bloco(0.14, 0.11, 0.26, sapato, 0, -0.7, -0.05)),
  );
  grupo.add(tronco, gola, ponta, cabeca, topete, nuca, ...olhos, mochila, aba, bolso, ...alcas, pingente, ...bracos, ...pernas);
  let fase = 0;

  return {
    grupo,
    atualizar(j: Jogador, dt: number, medo: number, tempo: number): void {
      grupo.position.set(j.pos.x, 0, j.pos.z);
      girar(grupo, j.yaw, dt);
      grupo.scale.y = j.agachado ? 0.72 : 1;
      fase += dt * j.velocidade * 3.2;
      const passo = j.movendo ? Math.sin(fase) * 0.6 : 0;
      pernas[0]!.rotation.x = passo;
      pernas[1]!.rotation.x = -passo;
      bracos[0]!.rotation.x = -passo * 0.8;
      bracos[1]!.rotation.x = passo * 0.8;
      // Respira mais forte quando tem medo.
      tronco.scale.x = 1 + Math.sin(tempo * (2 + medo * 6)) * (0.012 + medo * 0.03);
      pingente.position.x = 0.19 + Math.sin(tempo * 38) * 0.03 * medo;
    },
  };
}

/** O Vizinho: alto, magro, de sobretudo, e uma casinha acesa no lugar da cabeça. */
export function criarVizinho() {
  const grupo = new THREE.Group();
  const roupa = fosco('#3d2745', { roughness: 0.8 });
  const forro = fosco('#5a3560');
  const luva = fosco('#e8d5c4');
  const perfil = [
    [0.42, 0],
    [0.3, 0.5],
    [0.19, 1],
    [0.24, 1.3],
    [0.22, 1.45],
    [0.07, 1.55],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const sobretudo = malha(new THREE.LatheGeometry(perfil, 24), roupa, 0, 0.44, 0);
  const gravata = bloco(0.07, 0.6, 0.03, fosco('#c2242f'), 0, 1.56, -0.23);
  const botoes = [1.1, 1.32].map((y) => esfera(0.035, fosco('#f2d27a'), 0, y, -0.26));
  const pernas = [-0.13, 0.13].map((x) =>
    junta(x, 0.55, capsula(0.045, 0.42, roupa, 0, -0.26), bloco(0.14, 0.09, 0.36, fosco('#14101a'), 0, -0.51, -0.08)),
  );
  const bracos = [-1, 1].map((lado) => {
    const dedos = [-0.05, -0.017, 0.017, 0.05].map((x, i) => {
      const dedo = capsula(0.011, 0.2 + (i % 2) * 0.05, luva, x, -1.44, 0);
      dedo.rotation.z = x * 1.6;
      return dedo;
    });
    const ombro = junta(lado * 0.25, 1.86, capsula(0.045, 1.1, forro, 0, -0.62), esfera(0.075, luva, 0, -1.27), ...dedos);
    ombro.rotation.z = lado * 0.1;
    return ombro;
  });

  const cabeca = new THREE.Group();
  cabeca.position.y = 2.3;
  const telhado = malha(new THREE.ConeGeometry(0.44, 0.32, 4), fosco('#b4475a', { flatShading: true }), 0, 0.38, 0);
  telhado.rotation.y = Math.PI / 4;
  const brilho = fosco('#ffdf8a', { emissive: '#ffc14d', emissiveIntensity: 2.2 });
  const moldura = fosco('#3a2a2a');
  cabeca.add(
    bloco(0.52, 0.46, 0.46, fosco('#ecdccb'), 0, 0, 0),
    telhado,
    bloco(0.09, 0.22, 0.09, fosco('#8a4436'), 0.16, 0.42, 0.06),
    bloco(0.24, 0.24, 0.02, brilho, 0, 0.02, -0.235),
    bloco(0.025, 0.26, 0.03, moldura, 0, 0.02, -0.242),
    bloco(0.26, 0.025, 0.03, moldura, 0, 0.02, -0.242),
    bloco(0.3, 0.035, 0.07, moldura, 0, -0.13, -0.24),
    ...[-1, 1].map((lado) => bloco(0.02, 0.16, 0.14, brilho, lado * 0.262, 0.02, 0)),
  );
  const fumaca = [0, 1, 2].map(() =>
    esfera(0.07, new THREE.MeshStandardMaterial({ color: '#cbb8d8', transparent: true, opacity: 0.5, depthWrite: false })),
  );
  const luz = new THREE.PointLight('#ffc14d', 4, 7, 2);
  luz.position.set(0, 2.3, -0.6);
  grupo.add(sobretudo, gravata, ...botoes, ...pernas, ...bracos, cabeca, ...fumaca, luz);

  return {
    grupo,
    atualizar(e: Entidade, dt: number, tempo: number): void {
      grupo.visible = e.modo !== 'ausente';
      grupo.position.set(e.pos.x, Math.sin(tempo * 2.2) * 0.04, e.pos.z);
      girar(grupo, e.yaw, dt);
      const caca = e.modo === 'perseguindo';
      const batendo = e.modo === 'batendo' && e.paradaPor > 0;
      const andando = !batendo && e.modo !== 'na_casa' && e.modo !== 'vencida';
      cabeca.rotation.z = caca ? Math.sin(tempo * 9) * 0.08 : Math.sin(tempo * 0.7) * 0.16;
      const passo = andando ? Math.sin(tempo * (caca ? 8 : 4)) * 0.4 : 0;
      pernas[0]!.rotation.x = passo;
      pernas[1]!.rotation.x = -passo;
      bracos.forEach((braco, i) => (braco.rotation.x = caca ? 1.25 : Math.sin(tempo * 1.4 + i * 3) * 0.15));
      // Três batidas, pausa: no mesmo ritmo do som.
      if (batendo) {
        const fase = tempo % 2.8;
        bracos[1]!.rotation.x = 1.5 + (fase < 1.1 ? Math.abs(Math.sin(fase * 8.5)) * 0.35 : 0);
      }
      fumaca.forEach((f, i) => {
        const subida = (tempo * 0.35 + i / 3) % 1;
        f.position.set(0.16 + Math.sin(tempo + i * 2) * 0.05 * subida, 2.82 + subida * 0.7, 0.06);
        f.scale.setScalar(0.4 + subida * 1.3);
      });
    },
  };
}
