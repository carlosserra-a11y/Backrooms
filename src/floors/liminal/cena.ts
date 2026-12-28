import * as THREE from 'three';
import { ceuDaHora } from '../../core/dia';
import { concluir, type EmFatias } from '../../core/fatias';
import type { CorDoTraje } from '../../core/traje';
import { iluminarGrupo } from '../../render/desgaste';
import type { Reflexo } from '../../render/malhas';
import { criarProtagonista } from '../../render/personagens';
import { acertarLampadas, criarPoeira } from '../../render/hora';
import type { CenaDeFase } from '../tipos';
import { criarArquitetura } from './cena-arquitetura';
import { criarObjetos } from './cena-objetos';
import { criarPassageiro } from './cena-passageiro';
import { zonaDe, type Zona } from './layout';
import { AJUSTE_4 } from './materiais';
import type { Andar4 } from './regras';

const NEVOAS: Record<Zona | 'fundos', THREE.Color> = {
  atrio: new THREE.Color('#b39f80'),
  corredor: new THREE.Color('#8d7a60'),
  loja: new THREE.Color('#c9bda2'),
  gramado: new THREE.Color('#b9cfdc'),
  estacao: new THREE.Color('#a9bcc8'),
  parquinho: new THREE.Color('#33254f'),
  fundos: new THREE.Color('#756628'),
};

/** Salão claro com céu em cima: é o que aparece nos metais, nos vidros e na pele dele. */
function reflexoDoShopping(): Reflexo {
  const cena = new THREE.Scene();
  const lado = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.BackSide });
  const parede = lado(0.4, 0.35, 0.27);
  cena.add(new THREE.Mesh(new THREE.BoxGeometry(8, 4, 8), [parede, parede, lado(0.55, 0.72, 0.95), lado(0.24, 0.2, 0.15), parede, parede]));
  const nuvem = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 4.4, 4) }));
  nuvem.position.y = 1.9;
  cena.add(nuvem);
  return { cena, forca: 0.6 };
}

export function* montarCenaLiminal(andar: Andar4, traje: CorDoTraje): EmFatias<CenaDeFase> {
  const scene = new THREE.Scene();
  const nevoa = new THREE.Fog('#000000', 14, 62);
  scene.background = new THREE.Color('#0d0f12');
  scene.fog = nevoa;
  const arquitetura = yield* criarArquitetura();
  yield;
  const objetos = yield* criarObjetos();
  yield;
  const passageiro = criarPassageiro();
  yield;
  const protagonista = criarProtagonista(traje);
  protagonista.grupo.visible = false;
  yield;
  for (const g of [objetos.grupo, passageiro.grupo, protagonista.grupo]) iluminarGrupo(g, arquitetura.luz, AJUSTE_4);
  scene.add(arquitetura.grupo, ...arquitetura.luzes, objetos.grupo, passageiro.grupo, protagonista.grupo);
  const reflexo = reflexoDoShopping();
  const poeira = criarPoeira('#ffeccb', 0.24);
  scene.add(poeira.pontos);
  const { espelho } = arquitetura;
  /** Névoa do lugar, antes de a hora do dia tingir. */
  const cheia = new THREE.Color();
  let primeira = true;

  return {
    scene,
    reflexo,
    terceira: (ver) => (protagonista.grupo.visible = ver),
    iluminar: (g) => iluminarGrupo(g, arquitetura.luz, AJUSTE_4),
    bote(camera, ...resto) {
      arquitetura.assustar(camera.position);
      passageiro.bote(camera, ...resto);
    },
    atualizar(dt, tempo) {
      const tom = acertarLampadas(ceuDaHora(andar.hora));
      poeira.atualizar(tempo, andar.jogador.pos);
      const { jogador, zona } = andar;
      passageiro.atualizar(dt, tempo, andar);
      protagonista.atualizar(jogador, dt, andar.medo, tempo);
      const { grupo } = passageiro;
      espelho.ele.value.set(grupo.position.x, grupo.position.z, grupo.visible && !andar.resolvido ? 1 : 0);
      arquitetura.atualizar(dt, tempo, andar);
      objetos.atualizar(dt, tempo, andar, espelho.brilho.value);
      cheia.lerp(NEVOAS[zona === 'fundos' ? 'fundos' : zonaDe(jogador.pos)], primeira ? 1 : Math.min(1, dt * 1.5));
      nevoa.color.setRGB(cheia.r * tom.x, cheia.g * tom.y, cheia.b * tom.z);
      primeira = false;
      scene.environmentIntensity = reflexo.forca * tom.y * (0.12 + 0.88 * Math.min(1, arquitetura.luzNoJogador() * 1.4));
    },
  };
}

export const criarCenaLiminal = (andar: Andar4, traje: CorDoTraje): CenaDeFase => concluir(montarCenaLiminal(andar, traje));
