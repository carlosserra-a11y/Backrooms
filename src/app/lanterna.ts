import * as THREE from 'three';

const FORCA = 40;
export const luzDaLanterna = () => new THREE.SpotLight('#fff4dc', 0, 22, 0.45, 0.5, 1.4);

/**
 * Lanterna presa à câmera (tecla F). Apagada, continua na cena com força zero: tirar ou pôr
 * uma luz muda a conta delas e obrigaria a compilar todos os shaders outra vez.
 */
export function criarLanterna(camera: THREE.Camera) {
  const luz = luzDaLanterna();
  luz.position.set(0.2, -0.2, 0);
  luz.target.position.set(0, 0, -5);
  camera.add(luz, luz.target);
  const ligada = (): boolean => luz.intensity > 0;
  return {
    alternar: () => (luz.intensity = ligada() ? 0 : FORCA),
    ligada,
    desligar: () => (luz.intensity = 0),
  };
}
