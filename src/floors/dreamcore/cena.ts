import * as THREE from 'three';
import { bloco, fosco, malha, type Cena } from '../../render/malhas';
import { criarProtagonista, criarVizinho } from '../../render/personagens';
import { madeira } from '../../render/texturas';
import { criarCasas } from './cena-casas';
import { criarFundos } from './cena-fundos';
import { criarMundo } from './cena-mundo';
import { PONTOS } from './layout';
import type { Andar1 } from './regras';

/** Cadeira com a câmera, portão, porta amarela, Lembrança e porta de saída. */
function objetos(scene: THREE.Scene) {
  const branco = fosco('#f6efe6');
  const { cadeira, portao, lembranca, saidaAndar, portaAmarelaCentro: amarela } = PONTOS;
  scene.add(bloco(0.6, 0.08, 0.6, branco, cadeira.x, 0.5, cadeira.z), bloco(0.6, 0.6, 0.08, branco, cadeira.x, 0.82, cadeira.z + 0.28));
  for (const dx of [-0.25, 0.25]) {
    for (const dz of [-0.25, 0.25]) scene.add(bloco(0.06, 0.5, 0.06, branco, cadeira.x + dx, 0.25, cadeira.z + dz));
  }
  const camera = new THREE.Group();
  camera.position.set(cadeira.x, 0.66, cadeira.z);
  const lente = malha(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16), fosco('#222533', { metalness: 0.7, roughness: 0.2 }), 0, 0, 0.14);
  lente.rotation.x = Math.PI / 2;
  camera.add(bloco(0.34, 0.22, 0.18, fosco('#f4f1ea')), bloco(0.34, 0.04, 0.19, fosco('#e0663c'), 0, -0.04, 0), lente);

  const grade = new THREE.Group();
  for (let x = -2.6; x <= 2.6; x += 0.5) grade.add(bloco(0.1, 1.1, 0.1, branco, x, 0.55, portao.z));
  grade.add(bloco(5.6, 0.1, 0.08, branco, 0, 0.9, portao.z));

  const amarelo = fosco('#ffffff', { map: madeira('#e8c428') });
  const batente = fosco('#f6efe6');
  scene.add(
    bloco(1.2, 2.2, 0.1, amarelo, amarela.x, 1.1, amarela.z),
    bloco(0.14, 2.4, 0.2, batente, amarela.x - 0.67, 1.2, amarela.z),
    bloco(0.14, 2.4, 0.2, batente, amarela.x + 0.67, 1.2, amarela.z),
    bloco(1.5, 0.14, 0.2, batente, amarela.x, 2.33, amarela.z),
  );

  const caixinha = bloco(0.34, 0.22, 0.26, fosco('#ffd36e', { emissive: '#ff9d3c', emissiveIntensity: 1.2 }), lembranca.x, 0.45, lembranca.z);
  const saida = new THREE.Group();
  saida.add(
    bloco(1.3, 2.3, 0.08, new THREE.MeshBasicMaterial({ color: '#fff6ff' }), saidaAndar.x, 1.15, saidaAndar.z),
    bloco(0.14, 2.45, 0.2, batente, saidaAndar.x - 0.72, 1.22, saidaAndar.z),
    bloco(0.14, 2.45, 0.2, batente, saidaAndar.x + 0.72, 1.22, saidaAndar.z),
  );
  scene.add(camera, grade, caixinha, saida);
  return { camera, grade, caixinha, saida };
}

function luzes(scene: THREE.Scene): void {
  const sol = new THREE.DirectionalLight('#ffe3c4', 1.7);
  sol.position.set(25, 40, 18);
  sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, far: 120 });
  sol.shadow.bias = -0.0006;
  scene.add(sol, new THREE.HemisphereLight('#c9d6ff', '#7a5a6e', 0.9));
}

export function criarCenaDreamcore(andar: Andar1, camera: THREE.Camera) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#f4b8c0', 45, 190);
  const mundo = criarMundo();
  const casas = criarCasas();
  const fundos = criarFundos();
  const protagonista = criarProtagonista();
  const vizinho = criarVizinho();
  luzes(scene);
  const coisas = objetos(scene);
  scene.add(mundo.grupo, casas.grupo, fundos.grupo, protagonista.grupo, vizinho.grupo);
  protagonista.grupo.visible = false;

  const cena: Cena & { terceira: (ver: boolean) => void } = {
    scene,
    terceira: (ver) => (protagonista.grupo.visible = ver),
    atualizar(dt, tempo) {
      mundo.atualizar(tempo, camera.position);
      casas.atualizar(dt, andar.portaAberta, andar.luzes);
      fundos.atualizar(tempo);
      protagonista.atualizar(andar.jogador, dt, andar.medo, tempo);
      vizinho.atualizar(andar.entidade, dt, tempo);
      coisas.camera.visible = !andar.temCamera;
      coisas.grade.visible = !andar.temCamera;
      coisas.caixinha.visible = !andar.lembranca;
      coisas.caixinha.rotation.y = tempo;
      coisas.saida.visible = andar.resolvido;
    },
  };
  return cena;
}
