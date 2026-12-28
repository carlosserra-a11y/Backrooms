import type * as THREE from 'three';
import { dist } from '../../core/math';
import { darBote } from '../../render/chefes';
import { quemChama } from '../../render/mae';
import { PONTOS } from './layout';
import type { Andar6 } from './regras';

const volta = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** Ela na cena: na pia, de costas; depois pela casa atrás de você; no fim, sentada à mesa. */
export function criarMae() {
  const modelo = quemChama();
  const { grupo } = modelo;
  let [senta, raiva, giro, primeira] = [0, 0, 0, true];
  return {
    grupo,
    atualizar(dt: number, tempo: number, andar: Andar6): void {
      const e = andar.entidade;
      grupo.visible = andar.zona === 'fora';
      const vencida = e.modo === 'vencida';
      const ausente = e.modo === 'ausente';
      senta = vencida ? (primeira ? 1 : Math.min(1, senta + dt * 0.6)) : 0;
      modelo.sentar(senta);
      const pos = ausente ? PONTOS.espera : e.pos;
      grupo.position.set(pos.x, 0.03, pos.z);
      // Na pia ela não se vira: só a cabeça percebe que chegou alguém.
      const alvoDoGiro = ausente ? 0 : e.yaw;
      giro = primeira ? alvoDoGiro : giro + volta(alvoDoGiro - giro) * Math.min(1, dt * 9);
      grupo.rotation.y = giro;
      const d = dist(pos, andar.jogador.pos);
      const alvo = vencida || ausente ? 0 : e.modo === 'perseguindo' ? 0.66 + 0.34 * Math.max(0, 1 - d / 7) : 0.05;
      raiva += (alvo - raiva) * Math.min(1, dt * 5);
      // Quando um objeto volta ao lugar ela para, e o corpo para junto.
      modelo.animar(vencida ? tempo * 0.3 : andar.imovel > 0 ? 0.2 : tempo, raiva);
      primeira = false;
    },
    bote(camera: THREE.Camera, tempo: number, t: number, tremer: boolean): void {
      modelo.sentar(0);
      darBote(modelo, camera, tempo, t, tremer);
    },
  };
}
