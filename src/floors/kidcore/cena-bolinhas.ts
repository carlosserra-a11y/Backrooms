import * as THREE from 'three';
import type { Vec2 } from '../../core/math';
import { chaoEm, FUNDO, PISCINA } from './layout';
import { acaso, BOLINHAS, RAIO_DA_BOLINHA } from './materiais';

/** Lado do pedaço de bolinhas de verdade que acompanha o jogador, e distância entre elas. */
const [LADO, VAO] = [44, 0.205];

/**
 * As bolinhas de perto. Só existem em volta de quem olha: cada uma tem o lugar e a cor
 * tirados do próprio endereço, então ninguém vê o tapete andar. Longe, sobra a textura.
 */
export function criarBolinhas() {
  const meia = new THREE.SphereGeometry(RAIO_DA_BOLINHA, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const material = new THREE.MeshStandardMaterial({ roughness: 0.34, envMapIntensity: 0.8 });
  const malha = new THREE.InstancedMesh(meia, material, LADO * LADO);
  malha.frustumCulled = false;
  const tons = BOLINHAS.map((c) => new THREE.Color(c));
  const lugar = new THREE.Matrix4();
  for (let i = 0; i < LADO * LADO; i++) malha.setColorAt(i, tons[0]!);
  let ultimo = '';
  const fundas = new Float32Array(LADO * LADO);

  return {
    malha,
    atualizar(dt: number, eu: Vec2, dentro: boolean, ele: Vec2 | null): void {
      const longe = Math.hypot(Math.max(PISCINA.x0 - eu.x, 0, eu.x - PISCINA.x1), Math.max(PISCINA.z0 - eu.z, 0, eu.z - PISCINA.z1));
      malha.visible = longe < 4;
      if (!malha.visible) return;
      const [ci, cj] = [Math.round(eu.x / VAO), Math.round(eu.z / VAO)];
      const aqui = `${ci},${cj}`;
      const mudou = aqui !== ultimo;
      ultimo = aqui;
      const volta = Math.min(1, dt * 5);
      for (let n = 0; n < LADO * LADO; n++) {
        // Endereço fixo no mundo: a instância que sai de um lado entra do outro.
        const [a, b] = [n % LADO, Math.floor(n / LADO)];
        const i = ci - LADO / 2 + (((a - ci) % LADO) + LADO) % LADO;
        const j = cj - LADO / 2 + (((b - cj) % LADO) + LADO) % LADO;
        const [s, t] = [acaso(i, j), acaso(j + 91, i)];
        const x = (i + (j & 1) * 0.5) * VAO + (s - 0.5) * 0.07;
        const z = j * VAO + (t - 0.5) * 0.07;
        const r = RAIO_DA_BOLINHA;
        const cabe = x > PISCINA.x0 + r && x < PISCINA.x1 - r && z > PISCINA.z0 + r && z < PISCINA.z1 - r && chaoEm({ x, z }) < FUNDO + 0.35;
        // Abre caminho em volta das pernas de quem passa.
        const d = Math.min(dentro ? Math.hypot(x - eu.x, z - eu.z) : 9, ele ? Math.hypot(x - ele.x, z - ele.z) : 9);
        const alvo = d < 0.62 ? (0.62 - d) * 0.32 : d < 0.95 ? -(0.95 - d) * 0.16 : 0;
        fundas[n] = mudou && Math.abs(fundas[n]! - alvo) < 0.002 ? alvo : fundas[n]! + (alvo - fundas[n]!) * volta;
        const beira = Math.max(Math.abs(i - ci), Math.abs(j - cj)) / (LADO / 2);
        lugar.makeTranslation(x, cabe ? -0.075 + s * 0.05 - fundas[n]! - Math.max(0, beira - 0.7) * 0.16 : -5, z);
        malha.setMatrixAt(n, lugar);
        if (mudou) malha.setColorAt(n, tons[Math.floor(t * 0.999 * tons.length)]!);
      }
      malha.instanceMatrix.needsUpdate = true;
      if (mudou) malha.instanceColor!.needsUpdate = true;
    },
  };
}
