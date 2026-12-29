import * as THREE from 'three';
import { concluir, type EmFatias } from '../../core/fatias';
import { diferencaAngular } from '../../core/math';
import type { CorDoTraje } from '../../core/traje';
import { criarPoeira } from '../../render/hora';
import { criarObra } from '../../render/obra';
import { globo, olhoVivo } from '../../render/pele';
import { criarProtagonista } from '../../render/personagens';
import { criarFundos, unir } from '../backroom/cena-fundos';
import { atlasDeRecados, recortar } from '../backroom/texturas';
import type { Recado } from '../backroom/recados';
import { criarArLivre } from '../comum/cena-ar-livre';
import { criarPortaDeSaida } from '../comum/cena-porta';
import type { Dia } from '../dreamcore/hora';
import { clarao } from '../nostalgia/cena-rua';
import type { CenaDeFase } from '../tipos';
import { criarCampo } from './cena-campo';
import { detalharConstrucao } from '../../render/detalhe';
import { criarCasa } from './cena-casa';
import { criarEspelhos } from './cena-espelhos';
import { criarOlheiro } from './cena-olheiro';
import { CAVALETES, comodoDe, limitesDe, PONTOS, type NomeDoComodo } from './layout';
import { RECADOS_7, TELAS } from './recados';
import type { Andar7 } from './regras';

/** Céu azul-violeta a qualquer hora; o sol nunca sobe, e as sombras são compridas demais. */
const DIA: Dia = [
  {
    horizonte: [0.98, 0.72, 0.66], meio: [0.44, 0.42, 0.86], topo: [0.14, 0.13, 0.55],
    nuvemClara: [1, 0.84, 0.88], nuvemSombra: [0.36, 0.32, 0.64], nevoa: [0.64, 0.54, 0.76],
    astro: [1, 0.82, 0.62], forca: 3.5, ceuEmbaixo: [0.66, 0.66, 1], chao: [0.4, 0.34, 0.5], ambiente: 0.66, reflexo: 0.62,
  },
  {
    horizonte: [1.14, 0.5, 0.42], meio: [0.6, 0.28, 0.66], topo: [0.17, 0.1, 0.5],
    nuvemClara: [1.22, 0.6, 0.62], nuvemSombra: [0.32, 0.16, 0.46], nevoa: [0.6, 0.32, 0.54],
    astro: [1, 0.58, 0.36], forca: 3.7, ceuEmbaixo: [0.7, 0.52, 0.96], chao: [0.42, 0.26, 0.4], ambiente: 0.58, reflexo: 0.54,
  },
  {
    horizonte: [0.2, 0.15, 0.42], meio: [0.08, 0.06, 0.27], topo: [0.02, 0.016, 0.12],
    nuvemClara: [0.34, 0.3, 0.62], nuvemSombra: [0.05, 0.04, 0.17], nevoa: [0.1, 0.08, 0.25],
    astro: [0.66, 0.68, 1], forca: 1.3, ceuEmbaixo: [0.4, 0.38, 0.95], chao: [0.14, 0.11, 0.24], ambiente: 0.5, reflexo: 0.26,
  },
];
/** Do oeste, rente ao chão: do mesmo lado de onde a luz entra pela janela. */
const rumo = (ceu: number, para: THREE.Vector3): void => {
  const alto = THREE.MathUtils.degToRad(ceu <= 1 ? 24 - ceu * 9 : 15 - (ceu - 1) * 14);
  const giro = -1.38 + ceu * 0.12;
  para.set(Math.sin(giro) * Math.cos(alto), Math.max(0.12, Math.sin(alto)), Math.cos(giro) * Math.cos(alto)).normalize();
};
const NO_ALTO = 6.4;

function chave(): THREE.Group {
  const c = criarObra();
  const k = c.em();
  k.peca(new THREE.TorusGeometry(0.075, 0.018, 8, 24), '#d2a640', 0, 0.2, 0);
  k.cil(0.013, 0.013, 0.26, '#d2a640', 0, 0, 0);
  for (const [y, l] of [[-0.1, 0.07], [-0.06, 0.05]] as const) k.caixa(l, 0.022, 0.014, '#b88b36', l / 2, y, 0);
  k.caixa(0.11, 0.06, 0.004, '#efe9dc', 0.09, 0.12, 0, 'liso', [0, 0, 0.3]);
  return c.construir();
}

export function* montarCenaSurreal(andar: Andar7, camera: THREE.Camera, traje: CorDoTraje): EmFatias<CenaDeFase> {
  const scene = new THREE.Scene();
  const ceu = yield* criarArLivre(scene, { dia: DIA, rumo, nevoa: [34, 190], chao: '#6d6490', rebatida: '#8f8bff' });
  yield;
  const campo = yield* criarCampo();
  yield;
  const casa = yield* criarCasa();
  detalharConstrucao(casa.grupo);
  yield;
  const espelhos = yield* criarEspelhos();
  yield;
  const ele = criarOlheiro();
  yield;
  const protagonista = criarProtagonista(traje);
  protagonista.grupo.visible = false;
  yield;

  const mundo = new THREE.Group();
  mundo.add(campo.grupo, casa.grupo, espelhos.grupo);
  const escritos: Recado[] = [...RECADOS_7, ...TELAS.map((texto, i) => ({ texto, pos: CAVALETES[i]!.pos, yaw: CAVALETES[i]!.giro, altura: 1.22 }))];
  const { mapa, tamanho, recorte } = atlasDeRecados(escritos);
  yield;
  mundo.add(new THREE.Mesh(
    unir(escritos.map((r, i) => {
      const folha = recortar(1.36, 0.68, recorte(i), tamanho);
      if (i >= RECADOS_7.length) folha.rotateX(-0.1).translate(0, 0, 0.096);
      else folha.translate(0, 0, 0.012);
      return folha.rotateY(r.yaw).translate(r.pos.x, r.altura, r.pos.z);
    })),
    new THREE.MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }),
  ));
  // Atrás da porta que flutua: só a câmera fotográfica enxerga (camada 1).
  const olho = globo(0.52, olhoVivo('#7a2038', 0.2, '#e6d9cc', 0.4), PONTOS.olho.x, 4.6, PONTOS.olho.z);
  olho.name = 'olho';
  olho.layers.set(1);
  mundo.add(olho);
  const saida = criarPortaDeSaida('#4a3f8a', PONTOS.saida.x, PONTOS.saida.z, 0, '#dcd0ff');
  const solta = chave();
  solta.position.set(PONTOS.lembranca.x, 0.7, PONTOS.lembranca.z);
  const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), color: '#ffd98a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4 }));
  brilho.position.copy(solta.position);
  mundo.add(saida.grupo, solta, brilho);
  yield;
  const fundos = criarFundos();
  const poeira = criarPoeira('#e6dcff', 0.4);
  // Duas lâmpadas sempre acesas no motor: a do cômodo em que você está e a da ponta do raio.
  const daCasa = new THREE.PointLight('#ffcf9a', 0, 10, 1.6);
  const daLuz = new THREE.PointLight('#ffe2b0', 0, 12, 1.7);
  scene.add(mundo, fundos.grupo, ele.grupo, protagonista.grupo, poeira.pontos, daCasa, daLuz);
  let onde: NomeDoComodo = 'sala';
  let acesa = 0;
  let desce = andar.resolvido ? 0 : NO_ALTO;
  const tom = new THREE.Color();

  return {
    scene,
    reflexo: ceu.reflexo,
    terceira: (ver) => (protagonista.grupo.visible = ver),
    bote: ele.bote,
    atualizar(dt, tempo) {
      const { jogador } = andar;
      const nosFundos = andar.zona === 'fundos';
      ceu.atualizar(tempo, camera.position, jogador.pos, andar.hora, andar.medo, nosFundos);
      const { luz } = ceu;
      mundo.visible = poeira.pontos.visible = !nosFundos;
      fundos.grupo.visible = nosFundos;
      ele.atualizar(dt, tempo, andar);
      protagonista.atualizar(jogador, dt, andar.medo, tempo);
      const comodo = nosFundos ? null : comodoDe(jogador.pos);
      // A lâmpada só muda de cômodo depois de apagar.
      if (comodo === onde) acesa = Math.min(1, acesa + dt * 3);
      else {
        acesa = Math.max(0, acesa - dt * 5);
        if (acesa === 0 && comodo) onde = comodo;
      }
      const [x, z] = limitesDe(onde);
      if (onde === 'sala') daCasa.position.set(-2, 1.3, -12);
      else daCasa.position.set(x, 1.7, z);
      daCasa.color.set(onde === 'olhos' ? '#ffb0a8' : onde === 'nuvens' ? '#b8c4ff' : '#ffcf9a');
      daCasa.intensity = 9 * acesa;
      if (nosFundos) {
        daLuz.intensity = 0;
        return fundos.atualizar(tempo);
      }
      campo.atualizar(dt, tempo, camera, andar.resolvido);
      casa.atualizar(tempo, camera.position, comodo !== null, luz.nuvemClara);
      tom.copy(luz.astro).lerp(luz.nuvemClara, 0.3);
      espelhos.atualizar(dt, tempo, andar, tom);
      daLuz.position.copy(espelhos.ponta);
      daLuz.color.copy(luz.astro);
      daLuz.intensity = 5 + luz.noite * 6;
      poeira.atualizar(tempo, jogador.pos);
      // A porta de saída desce devagar quando ele fecha o olho; só abre depois de pousar.
      desce = andar.resolvido ? Math.max(0, desce - dt * 1.9) : NO_ALTO;
      saida.grupo.position.y = desce > 0 ? desce + Math.sin(tempo * 0.7) * 0.2 * Math.min(1, desce) : 0;
      saida.atualizar(dt, desce === 0);
      olho.rotation.y += diferencaAngular(Math.atan2(olho.position.x - camera.position.x, olho.position.z - camera.position.z), olho.rotation.y);
      solta.visible = brilho.visible = !andar.lembranca;
      solta.rotation.y = tempo * 0.8;
      solta.position.y = 0.7 + Math.sin(tempo * 1.6) * 0.06;
    },
  };
}

export const criarCenaSurreal = (andar: Andar7, camera: THREE.Camera, traje: CorDoTraje): CenaDeFase => concluir(montarCenaSurreal(andar, camera, traje));
