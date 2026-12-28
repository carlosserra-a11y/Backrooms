import * as THREE from 'three';
import { ceuDaHora } from '../../core/dia';
import { concluir, type EmFatias } from '../../core/fatias';
import { iluminarGrupo } from '../../render/desgaste';
import { reflexoAmarelo } from '../../render/fluorescente';
import { criarProtagonista } from '../../render/personagens';
import type { CorDoTraje } from '../../core/traje';
import { acertarLampadas, criarPoeira } from '../../render/hora';
import type { CenaDeFase } from '../tipos';
import { criarArquitetura } from './cena-arquitetura';
import { criarMobilia } from './cena-mobilia';
import { criarObjetos } from './cena-objetos';
import type { Andar2 } from './regras';

const NEVOA_ACESA = new THREE.Color('#756628');
const NEVOA_APAGADA = new THREE.Color('#070603');

/** Junta arquitetura, móveis, objetos com entidade e o protagonista. */
export function* montarCenaBackroom(andar: Andar2, traje: CorDoTraje): EmFatias<CenaDeFase> {
  const scene = new THREE.Scene();
  const fundo = new THREE.Color();
  const nevoa = new THREE.Fog('#000000', 7, 34);
  scene.background = fundo;
  scene.fog = nevoa;
  const arquitetura = yield* criarArquitetura();
  yield;
  const mobilia = yield* criarMobilia(arquitetura.luz);
  yield;
  const objetos = yield* criarObjetos(andar);
  yield;
  const protagonista = criarProtagonista(traje);
  yield;
  protagonista.grupo.visible = false;
  // Quem veio de outro módulo também escurece com o setor em que está.
  iluminarGrupo(objetos.grupo, arquitetura.luz);
  iluminarGrupo(protagonista.grupo, arquitetura.luz);
  scene.add(arquitetura.grupo, mobilia.grupo, objetos.grupo, protagonista.grupo);
  const reflexo = reflexoAmarelo();
  const poeira = criarPoeira('#ffe9a8', 0.3);
  scene.add(poeira.pontos);
  return {
    scene,
    reflexo,
    terceira: (ver) => (protagonista.grupo.visible = ver),
    iluminar: (g) => iluminarGrupo(g, arquitetura.luz),
    bote: objetos.bote,
    atualizar(dt, tempo) {
      const tom = acertarLampadas(ceuDaHora(andar.hora));
      poeira.atualizar(tempo, andar.jogador.pos);
      const { x } = andar.jogador.pos;
      arquitetura.atualizar(dt, tempo, andar);
      mobilia.atualizar(x);
      objetos.atualizar(dt, tempo, andar);
      protagonista.atualizar(andar.jogador, dt, andar.medo, tempo);
      const luz = Math.min(1, arquitetura.luzNoJogador() * 1.4);
      nevoa.color.lerpColors(NEVOA_APAGADA, NEVOA_ACESA, 0.12 + 0.88 * luz);
      nevoa.color.setRGB(nevoa.color.r * tom.x, nevoa.color.g * tom.y, nevoa.color.b * tom.z);
      fundo.copy(NEVOA_APAGADA);
      scene.environmentIntensity = reflexo.forca * tom.y * (0.04 + 0.96 * luz);
    },
  };
}

export const criarCenaBackroom = (andar: Andar2, traje: CorDoTraje): CenaDeFase => concluir(montarCenaBackroom(andar, traje));
