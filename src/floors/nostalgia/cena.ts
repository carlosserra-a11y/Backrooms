import * as THREE from 'three';
import { concluir, type EmFatias } from '../../core/fatias';
import { dist } from '../../core/math';
import type { CorDoTraje } from '../../core/traje';
import { criarPoeira } from '../../render/hora';
import { criarProtagonista } from '../../render/personagens';
import { criarArLivre } from '../comum/cena-ar-livre';
import type { Dia } from '../dreamcore/hora';
import type { CenaDeFase } from '../tipos';
import { detalharConstrucao } from '../../render/detalhe';
import { construirCasa } from './cena-casa';
import { criarMae } from './cena-mae';
import { criarObjetos } from './cena-objetos';
import { criarRua } from './cena-rua';
import { ALTURA, comodoDe, limitesDe, MESA, POSTES } from './layout';
import type { Andar6 } from './regras';

/** Aqui é sempre fim de tarde: a manhã já nasce dourada, a tarde sangra e a noite é azul de poste aceso. */
const DIA: Dia = [
  {
    horizonte: [0.86, 0.56, 0.3], meio: [0.4, 0.46, 0.52], topo: [0.12, 0.25, 0.44],
    nuvemClara: [0.92, 0.68, 0.46], nuvemSombra: [0.36, 0.28, 0.32], nevoa: [0.76, 0.58, 0.4],
    astro: [1, 0.76, 0.46], forca: 3.6, ceuEmbaixo: [0.82, 0.76, 0.74], chao: [0.5, 0.38, 0.24], ambiente: 0.62, reflexo: 0.6,
  },
  {
    horizonte: [1.12, 0.46, 0.18], meio: [0.78, 0.38, 0.32], topo: [0.26, 0.2, 0.42],
    nuvemClara: [1.25, 0.6, 0.34], nuvemSombra: [0.36, 0.17, 0.26], nevoa: [0.7, 0.36, 0.2],
    astro: [1, 0.52, 0.22], forca: 3.7, ceuEmbaixo: [0.78, 0.54, 0.6], chao: [0.46, 0.28, 0.17], ambiente: 0.56, reflexo: 0.5,
  },
  {
    horizonte: [0.17, 0.13, 0.22], meio: [0.05, 0.06, 0.17], topo: [0.014, 0.02, 0.075],
    nuvemClara: [0.27, 0.23, 0.36], nuvemSombra: [0.04, 0.035, 0.09], nevoa: [0.075, 0.066, 0.13],
    astro: [0.56, 0.66, 1], forca: 1, ceuEmbaixo: [0.34, 0.38, 0.75], chao: [0.12, 0.1, 0.13], ambiente: 0.45, reflexo: 0.22,
  },
];
/** O sol vem do sudoeste, baixo: entra pelas janelas da frente e do lado da sala. */
const rumo = (ceu: number, para: THREE.Vector3): void => {
  const alto = THREE.MathUtils.degToRad(ceu <= 1 ? 40 - ceu * 17 : 23 - (ceu - 1) * 30);
  const giro = -0.62 - ceu * 0.24;
  para.set(Math.sin(giro) * Math.cos(alto), Math.max(0.1, Math.sin(alto)), Math.cos(giro) * Math.cos(alto)).normalize();
};

/** Rente ao forro: quem tem mais de dois metros não pode ficar com a cabeça dentro da lâmpada. */
const LUZ = ALTURA - 0.12;

export function* montarCenaNostalgia(andar: Andar6, camera: THREE.Camera, traje: CorDoTraje): EmFatias<CenaDeFase> {
  const scene = new THREE.Scene();
  const ceu = yield* criarArLivre(scene, { dia: DIA, rumo, nevoa: [24, 96], chao: '#7d6a3c', rebatida: '#8f9fd0' });
  yield;
  const casa = yield* construirCasa();
  detalharConstrucao(casa);
  yield;
  const rua = yield* criarRua();
  yield;
  const objetos = yield* criarObjetos(andar, ceu.luz);
  yield;
  const mae = criarMae();
  yield;
  const protagonista = criarProtagonista(traje);
  protagonista.grupo.visible = false;
  yield;
  const poeira = criarPoeira('#ffdca4', 0.42);
  // Três lâmpadas para a casa toda e a rua: a do jantar, a do cômodo em que você está e a do poste mais perto.
  const doJantar = new THREE.PointLight('#ffb765', 0, 9, 1.7);
  doJantar.position.set(MESA.x, LUZ, MESA.z);
  const daSala = new THREE.PointLight('#ffc07a', 0, 9, 1.7);
  const doPoste = new THREE.PointLight('#ffb866', 0, 17, 1.6);
  scene.add(casa, rua.grupo, objetos.casa, objetos.fundos, mae.grupo, protagonista.grupo, poeira.pontos, doJantar, daSala, doPoste);
  let onde: string | null = null;
  let acesa = 0;

  return {
    scene,
    reflexo: ceu.reflexo,
    terceira: (ver) => (protagonista.grupo.visible = ver),
    bote: mae.bote,
    atualizar(dt, tempo) {
      const { jogador } = andar;
      const nosFundos = andar.zona === 'fundos';
      ceu.atualizar(tempo, camera.position, jogador.pos, andar.hora, andar.medo, nosFundos);
      const { luz } = ceu;
      casa.visible = rua.grupo.visible = !nosFundos;
      rua.atualizar(tempo, camera, luz, luz.noite);
      objetos.atualizar(dt, tempo, andar, camera, protagonista.grupo.visible);
      mae.atualizar(dt, tempo, andar);
      protagonista.atualizar(jogador, dt, andar.medo, tempo);
      poeira.atualizar(tempo, jogador.pos);
      poeira.pontos.visible = !nosFundos;

      const comodo = nosFundos ? null : comodoDe(jogador.pos);
      const perto = dist(mae.grupo.position, jogador.pos);
      // Com ela por perto a luz elétrica fraqueja devagar, sem piscar.
      const fraca = andar.entidade.modo === 'perseguindo' ? 0.62 + 0.38 * Math.min(1, perto / 8) : 1;
      const base = 0.62 + luz.noite * 0.75;
      doJantar.intensity = nosFundos ? 0 : 7.5 * base * fraca * (0.97 + 0.03 * Math.sin(tempo * 7));
      // A lâmpada só muda de cômodo depois de apagar.
      if (comodo !== onde) {
        acesa = Math.max(0, acesa - dt * 5);
        if (acesa === 0) onde = comodo;
      } else if (onde && onde !== 'jantar') acesa = Math.min(1, acesa + dt * 3);
      else acesa = Math.max(0, acesa - dt * 5);
      if (onde) {
        const [x, z] = limitesDe(onde as Parameters<typeof limitesDe>[0]);
        daSala.position.set(x, LUZ, z);
      }
      daSala.intensity = 6 * base * fraca * acesa;
      const poste = POSTES.reduce((m, p) => (dist(p, jogador.pos) < dist(m, jogador.pos) ? p : m));
      doPoste.position.set(poste.x, 5.3, poste.z + (poste.z < 12 ? 1.55 : -1.55));
      doPoste.intensity = nosFundos ? 0 : 80 * luz.noite;
    },
  };
}

export const criarCenaNostalgia = (andar: Andar6, camera: THREE.Camera, traje: CorDoTraje): CenaDeFase => concluir(montarCenaNostalgia(andar, camera, traje));
