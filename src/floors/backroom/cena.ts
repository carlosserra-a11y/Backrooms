import * as THREE from 'three';
import { reflexoAmarelo } from '../../render/fluorescente';
import { criarProtagonista } from '../../render/personagens';
import type { CorDoTraje } from '../../core/traje';
import type { CenaDeFase } from '../tipos';
import { criarArquitetura } from './cena-arquitetura';
import { criarObjetos } from './cena-objetos';
import type { Andar2 } from './regras';

/** Junta arquitetura (agente da cena), objetos e entidade (agente dos objetos) e o protagonista. */
export function criarCenaBackroom(andar: Andar2, traje: CorDoTraje): CenaDeFase {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b0903');
  scene.fog = new THREE.Fog('#3a2f10', 8, 34);
  const arquitetura = criarArquitetura();
  const objetos = criarObjetos(andar);
  const protagonista = criarProtagonista(traje);
  protagonista.grupo.visible = false;
  scene.add(arquitetura.grupo, objetos.grupo, protagonista.grupo);
  return {
    scene,
    reflexo: reflexoAmarelo(),
    terceira: (ver) => (protagonista.grupo.visible = ver),
    atualizar(dt, tempo) {
      arquitetura.atualizar(dt, tempo, andar);
      objetos.atualizar(dt, tempo, andar);
      protagonista.atualizar(andar.jogador, dt, andar.medo, tempo);
    },
  };
}
