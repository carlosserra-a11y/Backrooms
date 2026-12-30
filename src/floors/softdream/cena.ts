import * as THREE from 'three';
import { concluir, type EmFatias } from '../../core/fatias';
import { diferencaAngular } from '../../core/math';
import type { CorDoTraje } from '../../core/traje';
import { detalharConstrucao } from '../../render/detalhe';
import { criarPoeira } from '../../render/hora';
import { criarObra } from '../../render/obra';
import { globo, olhoVivo } from '../../render/pele';
import { criarProtagonista } from '../../render/personagens';
import { acabado } from '../../render/superficies';
import { criarFundos, unir } from '../backroom/cena-fundos';
import { atlasDeRecados, recortar } from '../backroom/texturas';
import { criarArLivre } from '../comum/cena-ar-livre';
import { criarPortaDeSaida } from '../comum/cena-porta';
import { relva } from '../dreamcore/cena-vegetacao';
import type { Dia } from '../dreamcore/hora';
import { clarao } from '../nostalgia/cena-rua';
import type { CenaDeFase } from '../tipos';
import { criarFlores, noCorredor } from './cena-flores';
import { criarNuvens } from './cena-nuvens';
import { criarQuartos } from './cena-quartos';
import { criarRelogios } from './cena-relogios';
import { criarSono } from './cena-sono';
import { COMODOS, comodoDe, limitesDe, PONTOS, type NomeDoComodo } from './layout';
import { RECADOS_8 } from './recados';
import type { Andar8 } from './regras';

/** Claro demais a qualquer hora: rosa de manhã, pêssego à tarde, e uma noite lilás em que a nuvem ainda brilha. */
const DIA: Dia = [
  {
    horizonte: [1.06, 0.68, 0.8], meio: [0.6, 0.62, 1.02], topo: [0.28, 0.42, 0.96],
    nuvemClara: [1.1, 0.86, 0.96], nuvemSombra: [0.66, 0.56, 0.72], nevoa: [0.9, 0.62, 0.76],
    astro: [1, 0.93, 0.88], forca: 3.1, ceuEmbaixo: [0.96, 0.88, 0.94], chao: [0.9, 0.7, 0.74], ambiente: 0.5, reflexo: 0.42,
  },
  {
    horizonte: [1.2, 0.72, 0.6], meio: [0.94, 0.62, 0.78], topo: [0.5, 0.42, 0.86],
    nuvemClara: [1.24, 0.86, 0.78], nuvemSombra: [0.62, 0.42, 0.62], nevoa: [0.94, 0.62, 0.62],
    astro: [1, 0.76, 0.56], forca: 3.2, ceuEmbaixo: [0.92, 0.72, 0.86], chao: [0.8, 0.5, 0.52], ambiente: 0.46, reflexo: 0.38,
  },
  {
    horizonte: [0.36, 0.28, 0.56], meio: [0.16, 0.14, 0.42], topo: [0.05, 0.05, 0.22],
    nuvemClara: [0.52, 0.48, 0.82], nuvemSombra: [0.16, 0.14, 0.36], nevoa: [0.24, 0.19, 0.42],
    astro: [0.72, 0.76, 1], forca: 1.5, ceuEmbaixo: [0.5, 0.5, 1], chao: [0.3, 0.24, 0.42], ambiente: 0.72, reflexo: 0.34,
  },
];
/** Alto e de lado: entra pelos quartos sem teto e desenha os arcos no chão. */
const rumo = (ceu: number, para: THREE.Vector3): void => {
  const alto = THREE.MathUtils.degToRad(ceu <= 1 ? 52 - ceu * 22 : 30 + (ceu - 1) * 14);
  const giro = -0.9 - ceu * 0.35;
  para.set(Math.sin(giro) * Math.cos(alto), Math.sin(alto), Math.cos(giro) * Math.cos(alto)).normalize();
};

function caixinha(): THREE.Group {
  const c = criarObra();
  const k = c.em();
  k.caixa(0.24, 0.1, 0.18, '#e7b7c6', 0, 0, 0);
  k.caixa(0.25, 0.035, 0.19, '#f6dbe3', 0, 0.12, -0.1, 'liso', [-1.1, 0, 0]);
  k.peca(new THREE.SphereGeometry(1, 12, 9).scale(0.032, 0.04, 0.03), '#fffaf0', 0, 0.075, 0);
  for (const x of [-0.014, 0.014]) k.peca(new THREE.ConeGeometry(0.012, 0.05, 7).rotateX(Math.PI), '#fbf1dc', x, 0.035, 0);
  return c.construir();
}
/** A lua que escapou do móbile. */
function lua(): THREE.Mesh {
  const f = new THREE.Shape();
  // Dois arcos que se encontram nas pontas da lua, a uns 60 graus do eixo.
  f.absarc(0, 0, 0.95, 1.05, Math.PI * 2 - 1.05, false);
  f.absarc(0.62, 0, 0.838, -1.768, 1.768, true);
  const g = new THREE.ExtrudeGeometry(f, { depth: 0.16, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 18 });
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#f6e2a6', roughness: 0.5, emissive: '#f2d48a', emissiveIntensity: 0.4 }));
}

export function* montarCenaSoftdream(andar: Andar8, camera: THREE.Camera, traje: CorDoTraje): EmFatias<CenaDeFase> {
  const scene = new THREE.Scene();
  const ceu = yield* criarArLivre(scene, { dia: DIA, rumo, nevoa: [22, 150], chao: '#efd9e4', rebatida: '#ffc9dc' });
  yield;
  const quartos = yield* criarQuartos();
  detalharConstrucao(quartos.grupo);
  yield;
  const nuvens = yield* criarNuvens();
  yield;
  const flores = criarFlores();
  yield;
  const terra = acabado('grama', { color: '#a3b6cc' }, [5, 30]);
  const { x0, x1, z0, z1 } = COMODOS.corredor;
  const canteiro = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate(0, 0.004, (z0 + z1) / 2), terra);
  canteiro.receiveShadow = true;
  const grama = relva(noCorredor, ['#7fa38a', '#8fb09a', '#9ab6b4', '#87a8a0', '#a4b7bf'], 0.95, [400, 750, 1000, 3000]);
  yield;
  const relogios = criarRelogios(andar);
  yield;
  const ele = criarSono();
  yield;
  const protagonista = criarProtagonista(traje);
  protagonista.grupo.visible = false;
  yield;

  const mundo = new THREE.Group();
  mundo.add(quartos.grupo, nuvens.grupo, flores.malha, canteiro, grama.malha, relogios.grupo);
  const { mapa, tamanho, recorte } = atlasDeRecados(RECADOS_8);
  yield;
  mundo.add(new THREE.Mesh(
    unir(RECADOS_8.map((r, i) => recortar(1.36, 0.68, recorte(i), tamanho).translate(0, 0, 0.012).rotateY(r.yaw).translate(r.pos.x, r.altura, r.pos.z))),
    new THREE.MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }),
  ));
  const crescente = lua();
  crescente.position.set(PONTOS.olho.x, 3.5, PONTOS.olho.z);
  // O que ela é de verdade, só a câmera fotográfica enxerga (camada 1).
  const olho = globo(0.5, olhoVivo('#6f86c8', 0.2, '#f3e6e0', 0.45), PONTOS.olho.x, 3.5, PONTOS.olho.z);
  olho.name = 'olho';
  olho.layers.set(1);
  const saida = criarPortaDeSaida('#c98aa2', PONTOS.saida.x, PONTOS.saida.z, 0, '#fff0f6');
  const presente = caixinha();
  presente.position.set(PONTOS.lembranca.x, 0.55, PONTOS.lembranca.z);
  const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), color: '#ffe3b0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35 }));
  brilho.position.copy(presente.position);
  mundo.add(crescente, olho, saida.grupo, presente, brilho);
  yield;
  const fundos = criarFundos();
  const poeira = criarPoeira('#fff2f6', 0.55);
  // Duas lâmpadas sempre acesas no motor: a do quarto em que você está e a que ele carrega por dentro.
  const doQuarto = new THREE.PointLight('#ffd2a4', 0, 11, 1.6);
  const dele = new THREE.PointLight('#cfd4ff', 0, 7, 1.8);
  scene.add(mundo, fundos.grupo, ele.grupo, protagonista.grupo, poeira.pontos, doQuarto, dele);
  let onde: NomeDoComodo = 'corredor';
  let acesa = 0;

  return {
    scene,
    reflexo: ceu.reflexo,
    terceira: (ver) => (protagonista.grupo.visible = ver),
    bote: ele.bote,
    atualizar(dt, tempo) {
      const { jogador, entidade } = andar;
      const nosFundos = andar.zona === 'fundos';
      ceu.atualizar(tempo, camera.position, jogador.pos, andar.hora, andar.medo, nosFundos);
      const { luz } = ceu;
      mundo.visible = poeira.pontos.visible = !nosFundos;
      fundos.grupo.visible = nosFundos;
      ele.atualizar(dt, tempo, andar);
      protagonista.atualizar(jogador, dt, andar.medo, tempo);
      const comodo = nosFundos ? null : comodoDe(jogador.pos);
      // A lâmpada só muda de quarto depois de apagar.
      if (comodo === onde) acesa = Math.min(1, acesa + dt * 3);
      else {
        acesa = Math.max(0, acesa - dt * 5);
        if (acesa === 0 && comodo) onde = comodo;
      }
      const [x, z] = limitesDe(onde);
      doQuarto.position.set(x, 2.5, onde === 'corredor' ? Math.max(-13, Math.min(24, jogador.pos.z - 2)) : z);
      doQuarto.intensity = acesa * (1 + luz.noite * 9);
      const some = entidade.modo === 'vencida';
      const p = entidade.modo === 'ausente' ? PONTOS.espera : entidade.pos;
      dele.position.set(p.x, 1.5, p.z);
      dele.intensity = nosFundos || some ? 0 : 1.5 + luz.noite * 5;
      if (nosFundos) return fundos.atualizar(tempo);
      quartos.atualizar(tempo);
      nuvens.atualizar(tempo, luz.nuvemClara, luz.nuvemSombra);
      flores.atualizar(tempo, jogador.pos, some ? null : p);
      grama.atualizar(tempo, camera);
      relogios.atualizar(dt, tempo);
      poeira.atualizar(tempo, jogador.pos);
      saida.atualizar(dt, andar.resolvido);
      crescente.rotation.y = Math.atan2(camera.position.x - crescente.position.x, camera.position.z - crescente.position.z) + Math.sin(tempo * 0.4) * 0.3;
      crescente.position.y = 3.5 + Math.sin(tempo * 0.5) * 0.12;
      olho.rotation.y += diferencaAngular(Math.atan2(olho.position.x - camera.position.x, olho.position.z - camera.position.z), olho.rotation.y);
      presente.visible = brilho.visible = !andar.lembranca;
      presente.rotation.y = tempo * 0.7;
      presente.position.y = 0.55 + Math.sin(tempo * 1.6) * 0.05;
    },
  };
}

export const criarCenaSoftdream = (andar: Andar8, camera: THREE.Camera, traje: CorDoTraje): CenaDeFase => concluir(montarCenaSoftdream(andar, camera, traje));
