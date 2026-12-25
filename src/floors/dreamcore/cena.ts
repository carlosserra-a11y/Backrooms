import * as THREE from 'three';
import { bloco, fosco, malha } from '../../render/malhas';
import { criarProtagonista, criarVizinho } from '../../render/personagens';
import { criarObra } from '../../render/obra';
import { portaDeMadeira } from '../../render/fluorescente';
import { acabado } from '../../render/superficies';
import { criarCasas } from './cena-casas';
import { criarFundos } from './cena-fundos';
import { criarMundo } from './cena-mundo';
import { PONTOS } from './layout';
import type { CorDoTraje } from '../../core/traje';
import type { CenaDeFase } from '../tipos';
import { criarRecados } from './cena-recados';
import type { Andar1 } from './regras';

/** Cadeira com a câmera, portão, porta amarela, Lembrança e porta de saída. */
function objetos(scene: THREE.Scene) {
  const branco = acabado('madeira', { color: '#f3ece0' });
  const { cadeira, portao, lembranca, saidaAndar, portaAmarelaCentro: amarela } = PONTOS;
  const obra = criarObra();
  const assento = obra.em(cadeira.x, cadeira.z);
  const pau = '#e9dfd0';
  assento.caixa(0.5, 0.045, 0.48, pau, 0, 0.5, 0, 'madeira');
  for (const dx of [-0.21, 0.21]) {
    assento.caixa(0.045, 0.5, 0.045, pau, dx, 0.25, -0.2, 'madeira');
    assento.caixa(0.045, 1.08, 0.045, pau, dx, 0.54, 0.22, 'madeira');
    assento.cil(0.012, 0.012, 0.42, pau, dx, 0.2, 0, 'madeira', [Math.PI / 2, 0, 0]);
  }
  for (const y of [0.72, 0.87, 1.02]) assento.caixa(0.4, 0.08, 0.02, pau, 0, y, 0.22, 'madeira');
  scene.add(obra.construir());
  const camera = new THREE.Group();
  camera.position.set(cadeira.x, 0.64, cadeira.z);
  const lente = malha(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16), fosco('#222533', { metalness: 0.7, roughness: 0.2 }), 0, 0, 0.14);
  lente.rotation.x = Math.PI / 2;
  camera.add(bloco(0.34, 0.22, 0.18, fosco('#f4f1ea')), bloco(0.34, 0.04, 0.19, fosco('#e0663c'), 0, -0.04, 0), lente);

  const grade = new THREE.Group();
  for (let x = -2.6; x <= 2.6; x += 0.5) grade.add(bloco(0.1, 1.1, 0.1, branco, x, 0.55, portao.z));
  grade.add(bloco(5.6, 0.1, 0.08, branco, 0, 0.9, portao.z));

  const batente = acabado('madeira', { color: '#f3ece0' });
  const portaAmarela = portaDeMadeira('#e2bd2e');
  portaAmarela.position.set(amarela.x - 0.6, 0, amarela.z);
  scene.add(
    portaAmarela,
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

const DIRECAO_DO_SOL = new THREE.Vector3(30, 27, 20);

/** A sombra acompanha o jogador: mais nítida perto, sem cobrir o mapa inteiro. */
function luzes(scene: THREE.Scene) {
  const sol = new THREE.DirectionalLight('#ffd3a0', 3.4);
  sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 110 });
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.05;
  sol.shadow.radius = 3;
  const rebatida = new THREE.DirectionalLight('#a9b8ff', 0.25);
  rebatida.position.set(-20, 18, -25);
  scene.add(sol, sol.target, rebatida, new THREE.HemisphereLight('#d6d8f4', '#8f8068', 0.5));
  return (x: number, z: number): void => {
    sol.target.position.set(x, 0, z);
    sol.position.copy(sol.target.position).add(DIRECAO_DO_SOL);
  };
}

export function criarCenaDreamcore(andar: Andar1, camera: THREE.Camera, traje: CorDoTraje) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#dcaeb4', 28, 210);
  const mundo = criarMundo();
  const casas = criarCasas();
  const fundos = criarFundos();
  const recados = criarRecados();
  const protagonista = criarProtagonista(traje);
  const vizinho = criarVizinho();
  const seguirSombra = luzes(scene);
  const coisas = objetos(scene);
  scene.add(mundo.grupo, casas.grupo, fundos.grupo, recados.grupo, protagonista.grupo, vizinho.grupo);
  protagonista.grupo.visible = false;

  const cena: CenaDeFase = {
    scene,
    reflexo: mundo.reflexo(andar.noite),
    terceira: (ver) => (protagonista.grupo.visible = ver),
    atualizar(dt, tempo) {
      mundo.atualizar(dt, tempo, camera, andar);
      seguirSombra(andar.jogador.pos.x, andar.jogador.pos.z);
      casas.atualizar(dt, tempo, andar);
      fundos.atualizar(tempo);
      recados.atualizar(tempo, andar);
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
