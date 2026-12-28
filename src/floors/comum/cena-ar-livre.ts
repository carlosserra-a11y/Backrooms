import * as THREE from 'three';
import { ceuDaHora } from '../../core/dia';
import type { EmFatias } from '../../core/fatias';
import type { Vec2 } from '../../core/math';
import type { Reflexo } from '../../render/malhas';
import { domo, tecido } from '../dreamcore/cena-ceu';
import { acertarHora, criarLuzDaHora, type Dia, type LuzDaHora } from '../dreamcore/hora';

export interface ArLivre {
  dia: Dia;
  rumo: (ceu: number, para: THREE.Vector3) => void;
  /** Onde a névoa começa e fecha, em metros. */
  nevoa: readonly [number, number];
  /** Cor do chão no reflexo. */
  chao: string;
  /** Contraluz fria do lado de lá do sol. */
  rebatida: string;
}

const NEVOA_DOS_FUNDOS = new THREE.Color('#756628');

/** Céu, sol com sombra, luz de sombra e névoa, todos seguindo a mesma hora. As luzes nunca somem: só apagam. */
export function* criarArLivre(scene: THREE.Scene, { dia, rumo, nevoa: [perto, longe], chao, rebatida: fria }: ArLivre): EmFatias<{
  luz: LuzDaHora;
  reflexo: Reflexo;
  atualizar(tempo: number, camera: THREE.Vector3, foco: Vec2, hora: number, medo: number, nosFundos: boolean): void;
}> {
  const ruido = yield* tecido();
  yield;
  const luz = acertarHora(criarLuzDaHora(), 0, dia, rumo);
  const ceu = domo(luz, ruido);
  const nevoa = new THREE.Fog('#000000', perto, longe);
  scene.fog = nevoa;
  const sol = new THREE.DirectionalLight('#ffffff', 3);
  sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 120 });
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.05;
  sol.shadow.radius = 3;
  const contra = new THREE.DirectionalLight(fria, 0.3);
  const embaixo = new THREE.HemisphereLight('#ffffff', '#ffffff', 0.5);
  scene.add(ceu.malha, sol, sol.target, contra, embaixo);
  yield;

  const doReflexo = new THREE.Scene();
  const copia = domo(acertarHora(criarLuzDaHora(), 0, dia, rumo), ruido);
  const terreno = new THREE.Mesh(new THREE.CircleGeometry(390, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: chao, fog: false }));
  terreno.position.y = -14;
  doReflexo.add(copia.malha, terreno);

  return {
    luz,
    reflexo: { cena: doReflexo, forca: luz.reflexo },
    atualizar(tempo, camera, foco, hora, medo, nosFundos) {
      acertarHora(luz, ceuDaHora(hora), dia, rumo);
      ceu.malha.visible = !nosFundos;
      ceu.malha.position.copy(camera);
      ceu.u.tempo!.value = tempo;
      ceu.u.medo!.value = medo;
      ceu.u.noite!.value = luz.noite;
      const nuvem = 0.5 + 0.5 * Math.sin(tempo * 0.09) * Math.sin(tempo * 0.041 + 1);
      sol.color.copy(luz.astro);
      sol.intensity = nosFundos ? 0 : luz.forca * (1 - 0.22 * nuvem * nuvem);
      sol.target.position.set(foco.x, 0, foco.z);
      sol.position.copy(sol.target.position).addScaledVector(luz.direcao, 55);
      contra.position.set(-luz.direcao.x * 20, 16, -luz.direcao.z * 20);
      contra.intensity = nosFundos ? 0 : 0.32 * (1 - luz.noite * 0.5);
      embaixo.color.copy(luz.ceuEmbaixo);
      embaixo.groundColor.copy(luz.chao);
      embaixo.intensity = nosFundos ? 0.12 : luz.ambiente;
      nevoa.color.copy(nosFundos ? NEVOA_DOS_FUNDOS : luz.nevoa);
      scene.environmentIntensity = nosFundos ? 0.1 : luz.reflexo;
    },
  };
}
