import * as THREE from 'three';

export const luzDaLanterna = () => new THREE.SpotLight('#fff4dc', 40, 22, 0.45, 0.5, 1.4);

/** Lanterna presa à câmera (tecla F). */
export function criarLanterna(camera: THREE.Camera) {
  const luz = luzDaLanterna();
  luz.position.set(0.2, -0.2, 0);
  luz.target.position.set(0, 0, -5);
  camera.add(luz, luz.target);
  luz.visible = false;
  return {
    alternar: () => (luz.visible = !luz.visible),
    ligada: (): boolean => luz.visible,
    desligar: () => (luz.visible = false),
  };
}
