import * as THREE from 'three';
import { ceuDaHora } from '../../core/dia';
import { concluir, type EmFatias } from '../../core/fatias';
import type { CorDoTraje } from '../../core/traje';
import { iluminarGrupo } from '../../render/desgaste';
import type { Reflexo } from '../../render/malhas';
import { criarProtagonista } from '../../render/personagens';
import { acertarLampadas, criarPoeira } from '../../render/hora';
import type { CenaDeFase } from '../tipos';
import type { Fonte } from './agua';
import { AJUSTE, criarArquitetura, noJardim } from './cena-arquitetura';
import { criarBanhista } from './cena-banhista';
import { criarObjetos } from './cena-objetos';
import type { Andar3 } from './regras';

const NEVOA = new THREE.Color('#5f8f8b');
const NEVOA_DO_JARDIM = new THREE.Color('#0c2a40');
const NEVOA_DOS_FUNDOS = new THREE.Color('#756628');

/** Sala branca com um painel aceso: é o que aparece no esmalte dos azulejos. */
function reflexoDaPiscina(): Reflexo {
  const cena = new THREE.Scene();
  const lado = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.BackSide });
  const parede = lado(0.34, 0.42, 0.4);
  cena.add(new THREE.Mesh(new THREE.BoxGeometry(8, 4, 8), [parede, parede, lado(0.42, 0.5, 0.48), lado(0.06, 0.24, 0.24), parede, parede]));
  const painel = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 7, 6.6) }));
  painel.position.y = 1.9;
  cena.add(painel);
  return { cena, forca: 0.6 };
}

export function* montarCenaPoolroom(andar: Andar3, traje: CorDoTraje): EmFatias<CenaDeFase> {
  const scene = new THREE.Scene();
  const fundo = new THREE.Color('#071312');
  const nevoa = new THREE.Fog('#000000', 9, 42);
  scene.background = fundo;
  scene.fog = nevoa;
  const arquitetura = yield* criarArquitetura();
  yield;
  const objetos = yield* criarObjetos(andar, arquitetura.luz);
  yield;
  const banhista = criarBanhista();
  yield;
  const protagonista = criarProtagonista(traje);
  protagonista.grupo.visible = false;
  yield;
  for (const g of [objetos.grupo, banhista.grupo, protagonista.grupo]) iluminarGrupo(g, arquitetura.luz, AJUSTE);
  scene.add(arquitetura.grupo, ...arquitetura.luzes, objetos.grupo, banhista.grupo, protagonista.grupo);
  const reflexo = reflexoDaPiscina();
  const poeira = criarPoeira('#d8fff6', 0.16);
  scene.add(poeira.pontos);
  const fontes: Fonte[] = [{ x: 0, z: 0, forca: 0 }, { x: 0, z: 0, forca: 0 }, { x: 0, z: 0, forca: 0 }];
  const alvo = new THREE.Color();
  let desdeABoia = 9;
  /** Névoa do lugar, antes de a hora do dia tingir. */
  const cheia = new THREE.Color();
  let primeira = true;

  return {
    scene,
    reflexo,
    terceira: (ver) => (protagonista.grupo.visible = ver),
    iluminar: (g) => iluminarGrupo(g, arquitetura.luz, AJUSTE),
    bote(camera, ...resto) {
      arquitetura.assustar(camera.position);
      banhista.bote(camera, ...resto);
    },
    atualizar(dt, tempo) {
      const tom = acertarLampadas(ceuDaHora(andar.hora));
      poeira.atualizar(tempo, andar.jogador.pos);
      const { jogador, zona, boia } = andar;
      banhista.atualizar(dt, tempo, andar);
      objetos.atualizar(dt, tempo, andar, arquitetura.agua.nivel);
      protagonista.atualizar(jogador, dt, andar.medo, tempo, andar.naAgua);

      const [ele, eu, isca] = fontes as [Fonte, Fonte, Fonte];
      Object.assign(ele, banhista.grupo.position.clone(), { forca: andar.resolvido ? 0 : banhista.onda() });
      const mexendo = andar.naAgua && jogador.movendo ? (jogador.correndo ? 1 : jogador.agachado ? 0.15 : 0.5) : 0;
      Object.assign(eu, { x: jogador.pos.x, z: jogador.pos.z, forca: eu.forca + (mexendo - eu.forca) * Math.min(1, dt * 4) });
      desdeABoia = boia ? desdeABoia + dt : 0;
      Object.assign(isca, { x: boia?.x ?? 0, z: boia?.z ?? 0, forca: boia && desdeABoia > 0.5 ? 0.25 + 1.2 * Math.exp(-(desdeABoia - 0.5)) : 0 });

      arquitetura.atualizar(dt, tempo, andar, fontes);
      const luz = Math.min(1, arquitetura.luzNoJogador() * 1.4);
      alvo.copy(zona === 'fundos' ? NEVOA_DOS_FUNDOS : noJardim(jogador.pos) ? NEVOA_DO_JARDIM : NEVOA);
      cheia.lerp(alvo, primeira ? 1 : Math.min(1, dt * 1.5));
      nevoa.color.setRGB(cheia.r * tom.x, cheia.g * tom.y, cheia.b * tom.z);
      primeira = false;
      arquitetura.agua.corDaNevoa.copy(nevoa.color);
      scene.environmentIntensity = reflexo.forca * tom.y * (0.12 + 0.88 * luz);
    },
  };
}

export const criarCenaPoolroom = (andar: Andar3, traje: CorDoTraje): CenaDeFase => concluir(montarCenaPoolroom(andar, traje));
