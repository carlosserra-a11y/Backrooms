import type * as THREE from 'three';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../../core/math';
import { acharCaminho } from '../../core/nav';
import { darBote } from '../../render/chefes';
import { olhoQueCaminha } from '../../render/olheiro';
import { CIRCULO, PONTOS } from './layout';
import type { Andar7 } from './regras';

/** Ele na cena: um poste de pálpebra fechada, depois o olhar solto pelo campo, e no fim dobrado no círculo. */
export function criarOlheiro() {
  const modelo = olhoQueCaminha();
  const { grupo } = modelo;
  let [fecha, raiva, giro, primeira] = [0, 0, 0, true];
  let onde: Vec2 = PONTOS.espera;
  let volta: Vec2[] | null = null;
  return {
    grupo,
    atualizar(dt: number, tempo: number, andar: Andar7): void {
      const e = andar.entidade;
      grupo.visible = andar.zona === 'fora';
      const [vencida, ausente] = [e.modo === 'vencida', e.modo === 'ausente'];
      let quer = ausente ? 0 : e.yaw;
      let andando = !ausente;
      if (vencida && !primeira) {
        // Vencido, ele ainda caminha até o círculo: ninguém some nem aparece do nada.
        volta ??= [...(acharCaminho(andar.gradeDela, onde, CIRCULO) ?? []), v(CIRCULO.x, CIRCULO.z)];
        const alvo = volta[0];
        if (alvo) {
          const d = dist(onde, alvo);
          const passo = Math.min(d, dt * 7);
          if (d > 0.05) quer = yawPara(onde, alvo);
          onde = d > 0 ? v(onde.x + ((alvo.x - onde.x) * passo) / d, onde.z + ((alvo.z - onde.z) * passo) / d) : alvo;
          if (d - passo < 0.05) volta.shift();
        }
        andando = volta.length > 0;
      } else {
        volta = null;
        onde = ausente ? PONTOS.espera : e.pos;
      }
      fecha = !vencida ? 0 : primeira ? 1 : andando ? 0 : Math.min(1, fecha + dt * 0.4);
      modelo.fechar(fecha);
      modelo.dormir(ausente);
      grupo.position.set(onde.x, 0.02, onde.z);
      giro = primeira ? quer : giro + diferencaAngular(quer, giro) * Math.min(1, dt * 9);
      grupo.rotation.y = giro;
      const d = dist(onde, andar.jogador.pos);
      const preso = andar.parado > 0;
      const alvo = vencida || ausente ? 0 : preso ? 0.9 : e.modo === 'perseguindo' ? 0.6 + 0.4 * Math.max(0, 1 - d / 7) : 0.06;
      raiva += (alvo - raiva) * Math.min(1, dt * 5);
      const encara = !vencida && !ausente && (preso || e.modo === 'perseguindo');
      modelo.mirar(encara ? Math.max(-0.5, Math.min(0.5, diferencaAngular(yawPara(onde, andar.jogador.pos), giro))) : 0, encara ? -Math.min(0.6, Math.atan2(1, d)) : -0.1);
      modelo.animar(ausente ? 0 : tempo, raiva);
      primeira = false;
    },
    bote(camera: THREE.Camera, tempo: number, t: number, tremer: boolean): void {
      modelo.escancarar?.();
      darBote(modelo, camera, tempo, t, tremer);
    },
  };
}
