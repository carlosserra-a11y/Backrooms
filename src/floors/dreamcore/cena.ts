import * as THREE from 'three';
import { concluir, type EmFatias } from '../../core/fatias';
import { bloco, fosco, malha } from '../../render/malhas';
import { criarProtagonista, criarVizinho } from '../../render/personagens';
import { semVestir } from '../../render/traje';
import { criarObra } from '../../render/obra';
import { portaDeMadeira } from '../../render/fluorescente';
import { acabado } from '../../render/superficies';
import { detalharConstrucao } from '../../render/detalhe';
import { criarCasas } from './cena-casas';
import { criarFundos } from './cena-fundos';
import type { LuzDaHora } from './hora';
import { criarMundo } from './cena-mundo';
import { PONTOS } from './layout';
import type { CorDoTraje } from '../../core/traje';
import { achatar } from '../salazero/cena';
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
  // O batente da porta amarela vai na mesma malha da cadeira.
  const vao = obra.em(amarela.x, amarela.z);
  for (const s of [-1, 1]) vao.caixa(0.14, 2.4, 0.2, '#f3ece0', s * 0.67, 1.2, 0, 'madeira');
  vao.caixa(1.5, 0.14, 0.2, '#f3ece0', 0, 2.33, 0, 'madeira');
  const parados = obra.construir();
  scene.add(parados);
  const camera = new THREE.Group();
  camera.position.set(cadeira.x, 0.64, cadeira.z);
  const lente = malha(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16), fosco('#222533', { metalness: 0.7, roughness: 0.2 }), 0, 0, 0.14);
  lente.rotation.x = Math.PI / 2;
  camera.add(bloco(0.34, 0.22, 0.18, fosco('#f4f1ea')), bloco(0.34, 0.04, 0.19, fosco('#e0663c'), 0, -0.04, 0), lente);

  const grade = new THREE.Group();
  for (let x = -2.6; x <= 2.6; x += 0.5) grade.add(bloco(0.1, 1.1, 0.1, branco, x, 0.55, portao.z));
  grade.add(bloco(5.6, 0.1, 0.08, branco, 0, 0.9, portao.z));
  achatar(grade);

  const portaAmarela = achatar(portaDeMadeira('#e2bd2e'));
  portaAmarela.position.set(amarela.x - 0.6, 0, amarela.z);

  const caixinha = bloco(0.34, 0.22, 0.26, fosco('#ffd36e', { emissive: '#ff9d3c', emissiveIntensity: 1.2 }), lembranca.x, 0.45, lembranca.z);
  const saida = new THREE.Group();
  saida.add(
    bloco(1.3, 2.3, 0.08, new THREE.MeshBasicMaterial({ color: '#fff6ff' }), saidaAndar.x, 1.15, saidaAndar.z),
    bloco(0.14, 2.45, 0.2, branco, saidaAndar.x - 0.72, 1.22, saidaAndar.z),
    bloco(0.14, 2.45, 0.2, branco, saidaAndar.x + 0.72, 1.22, saidaAndar.z),
  );
  achatar(saida);
  scene.add(portaAmarela, camera, grade, caixinha, saida);
  return { assento: parados, camera, grade, caixinha, saida };
}

/**
 * Cada `criarObra` traz materiais novos, iguais aos das outras. Com um só de cada, a
 * placa troca menos de estado e não guarda cópias da mesma textura.
 */
function dividirMateriais(grupos: readonly THREE.Object3D[]): void {
  const prontos = new Map<string, THREE.Material>();
  for (const grupo of grupos) {
    grupo.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return;
      const m = o.material as THREE.MeshStandardMaterial;
      if (!m.isMeshStandardMaterial || !m.vertexColors) return;
      const chave = [m.customProgramCacheKey(), m.map?.source.uuid, m.transparent, m.opacity, m.roughness, m.metalness].join('|');
      const pronto = prontos.get(chave);
      if (pronto) o.material = pronto;
      else prontos.set(chave, m);
    });
  }
}

/** A sombra acompanha o jogador: mais nítida perto, sem cobrir o mapa inteiro. */
function luzes(scene: THREE.Scene, hora: LuzDaHora) {
  const sol = new THREE.DirectionalLight('#ffd3a0', 3.4);
  sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 110 });
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.05;
  sol.shadow.radius = 3;
  const rebatida = new THREE.DirectionalLight('#a9b8ff', 0.25);
  rebatida.position.set(-20, 18, -25);
  const ceu = new THREE.HemisphereLight('#d6d8f4', '#8f8068', 0.5);
  scene.add(sol, sol.target, rebatida, ceu);
  const nevoa = scene.fog as THREE.Fog;
  return (x: number, z: number, tempo: number): void => {
    sol.color.copy(hora.astro);
    // Nuvens passam na frente do sol: a vila inteira escurece e clareia devagar.
    const nuvem = 0.5 + 0.5 * Math.sin(tempo * 0.11) * Math.sin(tempo * 0.047 + 1);
    sol.intensity = hora.forca * (1 - 0.32 * nuvem * nuvem);
    ceu.color.copy(hora.ceuEmbaixo);
    ceu.groundColor.copy(hora.chao);
    ceu.intensity = hora.ambiente;
    rebatida.intensity = 0.25 * (1 - hora.noite * 0.6);
    nevoa.color.copy(hora.nevoa);
    scene.environmentIntensity = hora.reflexo;
    sol.target.position.set(x, 0, z);
    sol.position.copy(sol.target.position).addScaledVector(hora.direcao, 45);
  };
}

/** `comCorpo`: o fundo do menu nunca mostra o protagonista. */
export function* montarCenaDreamcore(andar: Andar1, camera: THREE.Camera, traje: CorDoTraje, comCorpo = true): EmFatias<CenaDeFase> {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#dcaeb4', 28, 210);
  const mundo = yield* criarMundo();
  yield;
  const casas = yield* criarCasas();
  yield;
  const fundos = criarFundos();
  yield;
  const recados = criarRecados();
  yield;
  const protagonista = comCorpo ? criarProtagonista(traje) : semVestir(() => criarProtagonista());
  yield;
  const vizinho = criarVizinho();
  yield;
  const seguirSombra = luzes(scene, mundo.luz);
  const coisas = objetos(scene);
  scene.add(mundo.grupo, casas.grupo, casas.luzes, fundos.grupo, fundos.luz, recados.grupo, protagonista.grupo, vizinho.grupo);
  protagonista.grupo.visible = false;

  yield;
  dividirMateriais([mundo.grupo, casas.grupo, fundos.grupo, coisas.assento]);
  detalharConstrucao(casas.grupo);
  /** A Sala dos Fundos e a vila nunca se veem: desenha uma ou outra. */
  const mostrarLugar = (): void => {
    const nosFundos = andar.jogador.pos.x > 100;
    fundos.grupo.visible = nosFundos;
    mundo.grupo.visible = casas.grupo.visible = coisas.assento.visible = !nosFundos;
  };
  mostrarLugar();

  const cena: CenaDeFase = {
    scene,
    reflexo: mundo.reflexo(andar.noite),
    terceira: (ver) => (protagonista.grupo.visible = ver),
    bote: vizinho.bote,
    atualizar(dt, tempo) {
      mostrarLugar();
      mundo.atualizar(dt, tempo, camera, andar);
      // O menu tem a noite dele, montada em `anoitecer`.
      if (!andar.noite) seguirSombra(andar.jogador.pos.x, andar.jogador.pos.z, tempo);
      casas.atualizar(dt, tempo, andar, camera);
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

export const criarCenaDreamcore = (andar: Andar1, camera: THREE.Camera, traje: CorDoTraje): CenaDeFase =>
  concluir(montarCenaDreamcore(andar, camera, traje));
