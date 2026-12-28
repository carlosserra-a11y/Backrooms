import type * as THREE from 'three';
import { dist } from '../../core/math';
import { darBote } from '../../render/chefes';
import { passageiro } from '../../render/viajante';
import type { Andar4 } from './regras';

/** A que distância a pose começa a mudar, e a que distância os braços já chegaram. */
const [ALCANCA, COMECA] = [1.7, 8];

/** O Passageiro na cena: a pose só muda quando ninguém está vendo, como nas regras. */
export function criarPassageiro() {
  const modelo = passageiro();
  const { grupo } = modelo;
  grupo.visible = false;
  let fim = 0;
  return {
    grupo,
    atualizar(dt: number, tempo: number, andar: Andar4): void {
      const e = andar.entidade;
      const vencida = e.modo === 'vencida';
      const surgindo = !grupo.visible;
      grupo.visible = e.modo !== 'ausente' && andar.zona === 'fora';
      if (!grupo.visible) return;
      // Vencido, o terno murcha no lugar e fica.
      fim = vencida ? (surgindo ? 1 : Math.min(1, fim + dt * 0.7)) : 0;
      // Em dupla ele pode mudar de lugar à vista: parado só vale se o corpo está onde deveria.
      const fora = Math.hypot(e.pos.x - grupo.position.x, e.pos.z - grupo.position.z) > 0.5;
      if (andar.visto && !vencida && !surgindo && !fora) return;
      grupo.position.set(e.pos.x, 0, e.pos.z);
      grupo.rotation.y = e.yaw;
      const perto = 1 - Math.min(1, Math.max(0, (dist(e.pos, andar.jogador.pos) - ALCANCA) / (COMECA - ALCANCA)));
      modelo.esvaziar(fim);
      modelo.animar(vencida ? 0 : tempo, vencida ? 0 : perto);
    },
    bote(camera: THREE.Camera, tempo: number, t: number, tremer: boolean): void {
      darBote(modelo, camera, tempo, t, tremer);
    },
  };
}
