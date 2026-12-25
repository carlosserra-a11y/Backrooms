import * as THREE from 'three';
import { diferencaAngular } from '../../core/math';
import { ENTIDADES } from '../../render/entidades';
import { ALTURA_DO_FORRO, ALTURA_REBAIXADA, letraDoPonto } from './layout';
import type { Andar2 } from './regras';

const FICHA = ENTIDADES[1]!;
/** Segundos entre saltos: menos de 3 por segundo. */
const PAUSA = 0.36;
/** Se ficar para trás mais que isto, salta antes: a figura não pode enganar sobre a distância. */
const ATRASO_MAXIMO = 1;

/** O Zumbido: aparece com `andar.presenca` e anda aos saltos, como quadros que faltam. */
export function criarZumbido() {
  const modelo = FICHA.criar();
  const { grupo } = modelo;
  grupo.visible = false;
  let sombra: THREE.MeshBasicMaterial | null = null;
  grupo.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshBasicMaterial && o.material.map) sombra = o.material;
  });
  const mancha = sombra as THREE.MeshBasicMaterial | null;
  const alvo = { x: 0, z: 0, yaw: 0 };
  let mostrada = 0;
  let agitacao = 0;
  let espera = 0;
  let altura = 1;

  return {
    grupo,
    atualizar(dt: number, tempo: number, andar: Andar2): void {
      const e = andar.entidade;
      const existe = e.modo !== 'ausente' && e.modo !== 'vencida' && !andar.resolvido && andar.zona === 'fora';
      const surgindo = existe && mostrada < 0.01;
      // Vencida, ela se desfaz em estática por cerca de um segundo.
      mostrada += ((existe ? andar.presenca : 0) - mostrada) * Math.min(1, dt * (existe ? 6 : 2.5));
      grupo.visible = mostrada > 0.02;
      if (!existe && !grupo.visible) mostrada = 0;

      espera -= dt;
      const longe = Math.hypot(e.pos.x - alvo.x, e.pos.z - alvo.z) > ATRASO_MAXIMO;
      if (existe && (espera <= 0 || longe || surgindo)) {
        alvo.x = e.pos.x;
        alvo.z = e.pos.z;
        alvo.yaw = e.yaw;
        espera = PAUSA;
      }
      const passo = surgindo ? 1 : Math.min(1, dt * 14);
      grupo.position.x += (alvo.x - grupo.position.x) * passo;
      grupo.position.z += (alvo.z - grupo.position.z) * passo;
      grupo.rotation.y += diferencaAngular(alvo.yaw, grupo.rotation.y) * passo;
      if (!grupo.visible) return;

      // Sob o forro rebaixado ela se encolhe em vez de atravessar o teto.
      const teto = letraDoPonto(e.pos) === 'b' ? ALTURA_REBAIXADA : ALTURA_DO_FORRO;
      altura += (Math.min(1, (teto - 0.08) / FICHA.altura) - altura) * Math.min(1, dt * 5);
      grupo.scale.set(1, altura, 1);
      agitacao += ((e.modo === 'perseguindo' ? 1 : 0.2) - agitacao) * Math.min(1, dt * 3);
      modelo.presenca?.(mostrada);
      if (mancha) mancha.opacity = mostrada;
      modelo.animar(tempo, agitacao);
    },
  };
}
