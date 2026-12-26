import type * as THREE from 'three';
import { diferencaAngular, dist } from '../../core/math';
import { banhista } from '../../render/afogado';
import { darBote } from '../../render/chefes';
import { FUNDO, RASO } from './layout';
import type { Andar3 } from './regras';

/** Reapareceu longe (captura ou dreno aberto): muda de lugar de uma vez, sem deslizar. */
const SALTO = 3;

/** O Banhista na água: rondando só se vê o cabelo e as costas; quando ouve você, ele se levanta. */
export function criarBanhista() {
  const modelo = banhista();
  const { grupo } = modelo;
  grupo.visible = false;
  let agitacao = 0;
  let nado = 1;
  let fim = 0;

  return {
    grupo,
    /** Quanto ele mexe a água agora (0 a 1). */
    onda: (): number => (grupo.visible ? 0.45 + 0.55 * agitacao : 0),
    atualizar(dt: number, tempo: number, andar: Andar3): void {
      const e = andar.entidade;
      const vencida = e.modo === 'vencida';
      const surgindo = !grupo.visible;
      grupo.visible = e.modo !== 'ausente' && andar.zona === 'fora';
      if (!grupo.visible) return;
      // Vencido, vai ao fundo num canto do tanque, encolhe e para.
      fim = vencida ? (surgindo ? 1 : Math.min(1, fim + dt * 0.18)) : 0;
      const alvo = vencida ? { x: -3.8, z: -12.6 } : e.pos;
      const [dx, dz] = [alvo.x - grupo.position.x, alvo.z - grupo.position.z];
      const passo = surgindo || (!vencida && dist(alvo, grupo.position) > SALTO) ? 1 : Math.min(1, dt * (vencida ? 1.2 : 12));
      grupo.position.set(grupo.position.x + dx * passo, RASO + (FUNDO - RASO) * fim, grupo.position.z + dz * passo);
      grupo.rotation.y += diferencaAngular(e.yaw, grupo.rotation.y) * (passo === 1 ? 1 : Math.min(1, dt * 6));
      grupo.scale.setScalar(1 - 0.38 * fim);
      const caca = e.modo === 'perseguindo';
      agitacao += ((caca ? 1 : vencida ? 0 : 0.1) - agitacao) * Math.min(1, dt * 3.2);
      nado += ((caca ? 0 : e.modo === 'desconfiada' ? 0.72 : 1) - nado) * Math.min(1, dt * (caca ? 4.5 : 1.4));
      modelo.nadar(nado);
      modelo.animar(fim >= 1 ? 0 : tempo, agitacao);
    },
    bote(camera: THREE.Camera, tempo: number, t: number, tremer: boolean): void {
      nado = 0;
      darBote(modelo, camera, tempo, t, tremer);
    },
  };
}
