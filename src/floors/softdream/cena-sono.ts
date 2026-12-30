import * as THREE from 'three';
import { diferencaAngular, dist } from '../../core/math';
import { criarRng } from '../../core/rng';
import { darBote } from '../../render/chefes';
import { sono } from '../../render/sono';
import { PONTOS } from './layout';
import type { Andar8 } from './regras';

const GOTAS = 220;
/** Vencido, ele vira chuva fina. */
function chuva(): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
  const rng = criarRng(89);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: GOTAS }, () => [(rng() - 0.5) * 1.5, rng() * 2.4, (rng() - 0.5) * 1.3]).flat(), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ color: '#e8f0ff', size: 0.028, transparent: true, opacity: 0.8, depthWrite: false }));
  p.frustumCulled = false;
  return p;
}

/** Ele na cena: enrolado no fim do corredor, depois boiando atrás de você, e no fim, chuva. */
export function criarSono() {
  const modelo = sono();
  const pingos = chuva();
  const grupo = new THREE.Group();
  grupo.add(modelo.grupo, pingos);
  let [raiva, giro, abre, some, cai, primeira] = [0, 0, 0, 0, 0, true];
  return {
    grupo,
    atualizar(dt: number, tempo: number, andar: Andar8): void {
      const e = andar.entidade;
      const [vencida, ausente] = [e.modo === 'vencida', e.modo === 'ausente'];
      some = vencida ? (primeira ? 1 : Math.min(1, some + dt * 0.3)) : 0;
      cai = vencida && !primeira ? cai + dt : 0;
      const pos = ausente ? PONTOS.espera : e.pos;
      const fora = andar.zona === 'fora';
      modelo.grupo.visible = fora && some < 1;
      modelo.grupo.position.set(pos.x, 0.02, pos.z);
      // Caçando, ele nunca tira o rosto de você.
      const quer = ausente ? Math.PI : e.modo === 'perseguindo' || vencida ? Math.atan2(pos.x - andar.jogador.pos.x, pos.z - andar.jogador.pos.z) : e.yaw;
      giro = primeira ? quer : giro + diferencaAngular(quer, giro) * Math.min(1, dt * 6);
      modelo.grupo.rotation.y = giro;
      const d = dist(pos, andar.jogador.pos);
      const alvo = vencida || ausente ? 0 : e.modo === 'perseguindo' ? 0.35 + 0.65 * Math.max(0, 1 - d / 6) : 0.04;
      raiva += (alvo - raiva) * Math.min(1, dt * 3);
      // Os olhos dele abrem na medida em que os seus fecham. Ao acordar com o alarme, abrem todos.
      const olhos = vencida ? 1 : ausente ? 0 : andar.sono;
      abre += (olhos - abre) * Math.min(1, dt * (vencida ? 8 : 4));
      modelo.dormir(ausente);
      modelo.abrir(abre);
      modelo.desmanchar(some);
      modelo.animar(tempo, raiva);
      pingos.visible = fora && cai > 0.8 && cai < 6;
      if (pingos.visible) {
        pingos.position.set(pos.x, 0, pos.z);
        const p = pingos.geometry.getAttribute('position');
        for (let i = 0; i < GOTAS; i++) {
          const y = p.getY(i) - dt * (1.6 + (i % 7) * 0.22);
          p.setY(i, y < 0 ? 2.3 : y);
        }
        p.needsUpdate = true;
        pingos.material.opacity = 0.8 * Math.min(1, (6 - cai) / 2);
      }
      primeira = false;
    },
    bote(camera: THREE.Camera, tempo: number, t: number, tremer: boolean): void {
      pingos.visible = false;
      modelo.escancarar?.();
      darBote(modelo, camera, tempo, t, tremer);
    },
  };
}
