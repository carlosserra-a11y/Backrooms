import type * as THREE from 'three';
import { dist } from '../../core/math';
import { animador } from '../../render/animador';
import { darBote } from '../../render/chefes';
import { chaoEm, PONTOS } from './layout';
import type { Andar5 } from './regras';

/** O Animador na cena: espera na cabeceira da mesa, murcha a cada balão certo e termina em pele no chão. */
export function criarAnimador() {
  const modelo = animador();
  const { grupo } = modelo;
  const partes = [0, 0, 0, 0, 0];
  let [fim, raiva, altura, giro] = [0, 0, 0, Math.PI / 2];
  let primeira = true;
  return {
    grupo,
    atualizar(dt: number, tempo: number, andar: Andar5): void {
      const e = andar.entidade;
      grupo.visible = andar.zona === 'fora';
      const vencida = e.modo === 'vencida';
      const fora = andar.estado.ordem.slice(0, andar.estado.estourados);
      for (let c = 0; c < partes.length; c++) partes[c] = primeira && fora.includes(c) ? 1 : Math.min(1, Math.max(0, partes[c]! + (fora.includes(c) ? dt * 0.8 : -dt)));
      fim = vencida ? (primeira ? 1 : Math.min(1, fim + dt * 0.45)) : 0;
      modelo.murchar(partes);
      modelo.esvaziar(fim);
      if (e.modo === 'ausente') {
        // Parado feito enfeite. Só a cabeça acompanha você.
        grupo.position.set(PONTOS.trono.x, 0, PONTOS.trono.z);
        const { x, z } = andar.jogador.pos;
        giro += Math.atan2(Math.sin(Math.atan2(-(x - PONTOS.trono.x), -(z - PONTOS.trono.z)) - giro), Math.cos(Math.atan2(-(x - PONTOS.trono.x), -(z - PONTOS.trono.z)) - giro)) * Math.min(1, dt * 0.5);
        grupo.rotation.y = giro;
        modelo.animar(0.2, 0);
        primeira = false;
        return;
      }
      const piso = chaoEm(e.pos);
      altura = primeira ? piso : altura + (piso - altura) * Math.min(1, dt * 8);
      grupo.position.set(e.pos.x, altura, e.pos.z);
      const falta = Math.atan2(Math.sin(e.yaw - giro), Math.cos(e.yaw - giro));
      giro = primeira ? e.yaw : giro + falta * Math.min(1, dt * 9);
      grupo.rotation.y = giro;
      const d = dist(e.pos, andar.jogador.pos);
      const alvo = vencida ? 0 : andar.contorcendo > 0 ? 1 : e.modo === 'perseguindo' ? 0.72 + 0.28 * Math.max(0, 1 - d / 7) : 0.08;
      raiva += (alvo - raiva) * Math.min(1, dt * 5);
      modelo.animar(vencida ? 0.2 : tempo, raiva);
      // Estouraram um pedaço dele: treme inteiro.
      if (andar.contorcendo > 0) grupo.rotation.z = Math.sin(tempo * 21) * 0.09 * Math.min(1, andar.contorcendo);
      else grupo.rotation.z = 0;
      primeira = false;
    },
    bote(camera: THREE.Camera, tempo: number, t: number, tremer: boolean): void {
      grupo.rotation.z = 0;
      darBote(modelo, camera, tempo, t, tremer);
    },
  };
}
