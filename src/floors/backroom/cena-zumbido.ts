import * as THREE from 'three';
import { diferencaAngular } from '../../core/math';
import { darBote } from '../../render/chefes';
import { ENTIDADES } from '../../render/entidades';
import { ALTURA_DO_FORRO, ALTURA_REBAIXADA, letraDoPonto } from './layout';
import type { Andar2 } from './regras';

const FICHA = ENTIDADES[1]!;
/** Reapareceu longe (captura ou setor apagado): muda de lugar de uma vez, sem deslizar pelo mapa. */
const SALTO = 3;

/** O Zumbido: ganha corpo com `andar.presenca` e anda de forma contínua, sem pulos. */
export function criarZumbido() {
  const modelo = FICHA.criar();
  const { grupo } = modelo;
  grupo.visible = false;
  let mostrada = 0;
  let agitacao = 0;
  let altura = 1;

  return {
    grupo,
    atualizar(dt: number, tempo: number, andar: Andar2): void {
      const e = andar.entidade;
      const existe = e.modo !== 'ausente' && e.modo !== 'vencida' && !andar.resolvido && andar.zona === 'fora';
      const surgindo = existe && mostrada < 0.01;
      // Vencida, ela some no lugar em cerca de um segundo.
      mostrada += ((existe ? andar.presenca : 0) - mostrada) * Math.min(1, dt * (existe ? 4 : 2.5));
      grupo.visible = mostrada > 0.02;
      if (!existe && !grupo.visible) mostrada = 0;

      if (existe) {
        const [dx, dz] = [e.pos.x - grupo.position.x, e.pos.z - grupo.position.z];
        const passo = surgindo || Math.hypot(dx, dz) > SALTO ? 1 : Math.min(1, dt * 12);
        grupo.position.x += dx * passo;
        grupo.position.z += dz * passo;
        grupo.position.y = 0;
        grupo.rotation.y += diferencaAngular(e.yaw, grupo.rotation.y) * (passo === 1 ? 1 : Math.min(1, dt * 7));
      }
      if (!grupo.visible) return;

      // Sob o forro rebaixado ela se encolhe em vez de atravessar o teto.
      const teto = letraDoPonto(e.pos) === 'b' ? ALTURA_REBAIXADA : ALTURA_DO_FORRO;
      altura += (Math.min(1, (teto - 0.08) / FICHA.altura) - altura) * Math.min(1, dt * 5);
      grupo.scale.set(1, altura, 1);
      agitacao += ((e.modo === 'perseguindo' ? 1 : 0.12) - agitacao) * Math.min(1, dt * 3);
      modelo.presenca?.(mostrada);
      modelo.animar(tempo, agitacao);
    },
    bote: (camera: THREE.Camera, tempo: number, t: number, tremer: boolean): void => darBote(modelo, camera, tempo, t, tremer),
  };
}
