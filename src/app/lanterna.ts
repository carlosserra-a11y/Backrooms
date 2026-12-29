import * as THREE from 'three';

const FORCA = 9;
/** Queda suave de propósito: a parede a um palmo não estoura e o fim do corredor ainda aparece. */
export const luzDaLanterna = () => new THREE.SpotLight('#fff1d2', 0, 30, 0.98, 1, 0.7);

/**
 * A luz da câmera. Acende na tecla F, enquanto se mira e sozinha quando se entra num lugar
 * sem luz nenhuma. Apagada, continua na cena com força zero: tirar ou pôr uma luz muda a
 * conta delas e obrigaria a compilar todos os shaders outra vez.
 */
export function criarLanterna(camera: THREE.Camera) {
  const luz = luzDaLanterna();
  luz.position.set(0.12, -0.12, 0);
  luz.target.position.set(0, 0, -5);
  camera.add(luz, luz.target);
  let ligada = false;
  /** Foi o escuro que acendeu: ao voltar para a luz, ela apaga sozinha. */
  let sozinha = false;
  let estavaNoBreu = false;
  let relogio = 0;
  return {
    alternar(): void {
      ligada = !ligada;
      sozinha = false;
    },
    ligada: () => ligada,
    desligar(): void {
      ligada = sozinha = estavaNoBreu = false;
      luz.intensity = 0;
    },
    atualizar(dt: number, noBreu: boolean, mirando: boolean, falha = 0): void {
      if (noBreu && !estavaNoBreu && !ligada) ligada = sozinha = true;
      if (!noBreu && estavaNoBreu && sozinha) ligada = sozinha = false;
      estavaNoBreu = noBreu;
      relogio += dt;
      // Com ele por perto a pilha falha: quedas lentas, no máximo duas por segundo, sem apagar de todo.
      const queda = falha * Math.max(0, Math.sin(relogio * 8.3) * 0.5 + Math.sin(relogio * 3.1 + 1.7) * 0.7);
      const alvo = ligada || mirando ? FORCA * (1 - 0.72 * Math.min(1, queda)) : 0;
      luz.intensity += (alvo - luz.intensity) * Math.min(1, dt * 14);
      if (luz.intensity < 0.01) luz.intensity = 0;
    },
  };
}
