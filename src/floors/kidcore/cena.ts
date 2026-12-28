import * as THREE from 'three';
import { ceuDaHora } from '../../core/dia';
import { concluir, type EmFatias } from '../../core/fatias';
import type { CorDoTraje } from '../../core/traje';
import { iluminarGrupo } from '../../render/desgaste';
import type { Reflexo } from '../../render/malhas';
import { criarProtagonista } from '../../render/personagens';
import { acertarLampadas, criarPoeira } from '../../render/hora';
import type { CenaDeFase } from '../tipos';
import { criarAnimador } from './cena-animador';
import { criarArquitetura } from './cena-arquitetura';
import { criarObjetos } from './cena-objetos';
import { zonaDe, type Zona } from './layout';
import { AJUSTE_5 } from './materiais';
import type { Andar5 } from './regras';

const NEVOAS: Record<Zona | 'fundos', THREE.Color> = {
  festa: new THREE.Color('#a3907f'),
  piscina: new THREE.Color('#93a09f'),
  escritorio: new THREE.Color('#8f9788'),
  corredor: new THREE.Color('#96837a'),
  giz: new THREE.Color('#7c7a68'),
  apagado: new THREE.Color('#1c2233'),
  fundos: new THREE.Color('#756628'),
};

/** Salão com lâmpadas penduradas: é o que brilha no látex, no vinil e nas bolinhas. */
function reflexoDaFesta(): Reflexo {
  const cena = new THREE.Scene();
  const lado = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.BackSide });
  cena.add(new THREE.Mesh(new THREE.BoxGeometry(8, 5, 8), [lado(0.4, 0.2, 0.17), lado(0.17, 0.27, 0.42), lado(0.36, 0.36, 0.36), lado(0.2, 0.17, 0.14), lado(0.38, 0.33, 0.2), lado(0.2, 0.32, 0.24)]));
  for (const [x, z] of [[-1.8, -1.5], [1.8, -1.2], [0, 2]] as const) {
    const luz = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 7.2, 6) }));
    luz.position.set(x, 1.9, z);
    cena.add(luz);
  }
  return { cena, forca: 0.6 };
}

export function* montarCenaKidcore(andar: Andar5, traje: CorDoTraje): EmFatias<CenaDeFase> {
  const scene = new THREE.Scene();
  const nevoa = new THREE.Fog('#000000', 12, 58);
  scene.background = new THREE.Color('#0d0c0e');
  scene.fog = nevoa;
  const arquitetura = yield* criarArquitetura();
  yield;
  const objetos = yield* criarObjetos(andar);
  yield;
  const animador = criarAnimador();
  yield;
  const protagonista = criarProtagonista(traje);
  protagonista.grupo.visible = false;
  yield;
  for (const g of [objetos.grupo, animador.grupo, protagonista.grupo]) iluminarGrupo(g, arquitetura.luz, AJUSTE_5);
  scene.add(arquitetura.grupo, ...arquitetura.luzes, objetos.grupo, animador.grupo, protagonista.grupo);
  const reflexo = reflexoDaFesta();
  const poeira = criarPoeira('#ffe6cf', 0.26);
  scene.add(poeira.pontos);
  /** Névoa do lugar, antes de a hora do dia tingir. */
  const cheia = new THREE.Color();
  let primeira = true;

  return {
    scene,
    reflexo,
    terceira: (ver) => (protagonista.grupo.visible = ver),
    iluminar: (g) => iluminarGrupo(g, arquitetura.luz, AJUSTE_5),
    bote(camera, ...resto) {
      arquitetura.assustar(camera.position);
      animador.bote(camera, ...resto);
    },
    atualizar(dt, tempo) {
      const tom = acertarLampadas(ceuDaHora(andar.hora));
      poeira.atualizar(tempo, andar.jogador.pos);
      const { jogador, zona } = andar;
      animador.atualizar(dt, tempo, andar);
      protagonista.atualizar(jogador, dt, andar.medo, tempo);
      arquitetura.atualizar(dt, tempo, andar);
      objetos.atualizar(dt, tempo, andar, arquitetura.luzEm);
      cheia.lerp(NEVOAS[zona === 'fundos' ? 'fundos' : zonaDe(jogador.pos)], primeira ? 1 : Math.min(1, dt * 1.5));
      nevoa.color.setRGB(cheia.r * tom.x, cheia.g * tom.y, cheia.b * tom.z);
      primeira = false;
      scene.environmentIntensity = reflexo.forca * tom.y * (0.12 + 0.88 * Math.min(1, arquitetura.luzNoJogador() * 1.4));
    },
  };
}

export const criarCenaKidcore = (andar: Andar5, traje: CorDoTraje): CenaDeFase => concluir(montarCenaKidcore(andar, traje));
