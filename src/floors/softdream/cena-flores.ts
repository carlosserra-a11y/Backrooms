import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Vec2 } from '../../core/math';
import { criarRng } from '../../core/rng';
import { VENTO } from '../../render/arvore';
import { semVerso } from '../dreamcore/cena-vegetacao';
import { CAMPO, COMODOS, MONTES, PONTOS } from './layout';

const NO_CORREDOR = 2300;
const NO_CAMPO = 400;

/** Uma flor azul de cinco pétalas, haste e duas folhas: leve, porque são milhares. */
function flor(): THREE.BufferGeometry {
  const pecas: THREE.BufferGeometry[] = [];
  const tingir = (g: THREE.BufferGeometry, base: string, ponta: string): void => {
    const solta = g.index ? g.toNonIndexed() : g;
    const [a, b, c] = [new THREE.Color(base), new THREE.Color(ponta), new THREE.Color()];
    const uv = solta.getAttribute('uv');
    const cores = new Float32Array(uv.count * 3);
    for (let i = 0; i < uv.count; i++) {
      c.copy(a).lerp(b, uv.getY(i));
      cores.set([c.r, c.g, c.b], i * 3);
    }
    solta.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    pecas.push(solta);
  };
  tingir(new THREE.PlaneGeometry(0.011, 0.3).rotateY(0.8).translate(0, 0.15, 0), '#3f6a4c', '#6a9a72');
  for (const [giro, y] of [[0.4, 0.05], [2.9, 0.1]] as const) tingir(new THREE.PlaneGeometry(0.03, 0.13).translate(0, 0.065, 0).rotateX(0.85).translate(0, y, 0).rotateY(giro), '#48744f', '#8ab588');
  // Pétala de duas faces: um losango com a parte larga perto da ponta.
  const petala = new THREE.PlaneGeometry(1, 1);
  petala.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.073, 0, 0.025, 0.045, 0.004, -0.025, 0.045, 0.004, 0, 0, 0], 3));
  petala.setAttribute('uv', new THREE.Float32BufferAttribute([0.5, 1, 1, 0.62, 0, 0.62, 0.5, 0], 2));
  petala.setIndex([0, 2, 1, 1, 2, 3]);
  for (let i = 0; i < 5; i++) tingir(petala.clone().rotateX(-1.05).translate(0, 0.298, 0).rotateY((i / 5) * Math.PI * 2), '#e9eefc', '#4f77e0');
  tingir(new THREE.PlaneGeometry(0.02, 0.02).rotateX(-Math.PI / 2).translate(0, 0.307, 0), '#f6d768', '#fbe9a0');
  const g = mergeGeometries(pecas, false);
  pecas.forEach((p) => p.dispose());
  if (!g) throw new Error('Não consegui montar a flor.');
  return g;
}

/** Flores azuis: abrem caminho para quem passa, e se curvam para longe do Sono. */
export function criarFlores() {
  const u = { tempo: { value: 0 }, pessoa: { value: new THREE.Vector2(0, 99) }, dele: { value: new THREE.Vector2(0, 99) } };
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, emissive: '#26346a', emissiveIntensity: 0.55 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = `uniform float tempo;\nuniform vec2 pessoa;\nuniform vec2 dele;\n${VENTO}\n${shader.vertexShader}`.replace(
      '#include <project_vertex>',
      `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
      {
        vec2 raiz = instanceMatrix[3].xz;
        float alto = mvPosition.y;
        vec2 daqui = raiz - pessoa;
        float d = length(daqui);
        vec2 dali = raiz - dele;
        float e = length(dali);
        vec2 deita = vec2(0.7, 0.4) * vento(raiz, tempo * 0.7) * 0.16;
        deita += daqui / max(d, 0.05) * smoothstep(0.85, 0.15, d) * 0.95;
        float medo = smoothstep(3.4, 0.6, e);
        deita += dali / max(e, 0.05) * medo * 0.8;
        mvPosition.xz += deita * alto;
        mvPosition.y *= 1.0 - 0.38 * min(1.0, dot(deita, deita)) - medo * 0.25;
      }
      mvPosition = modelViewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;`,
    );
    shader.fragmentShader = semVerso(shader.fragmentShader);
  };
  const malha = new THREE.InstancedMesh(flor(), material, NO_CORREDOR + NO_CAMPO);
  const rng = criarRng(818);
  const { x0, x1, z0, z1 } = COMODOS.corredor;
  const lugares: Vec2[] = [];
  while (lugares.length < NO_CORREDOR) {
    const p = { x: x0 + 0.25 + rng() * (x1 - x0 - 0.5), z: z0 + 0.3 + rng() * (z1 - z0 - 0.6) };
    // Mais ralas no meio: ali se anda.
    if (rng() < 0.55 * Math.exp(-((p.x / 0.9) ** 2))) continue;
    lugares.push(p);
  }
  for (let i = 0; i < 9000 && lugares.length < NO_CORREDOR + NO_CAMPO; i++) {
    const p = { x: CAMPO.x0 + 1 + rng() * (CAMPO.x1 - CAMPO.x0 - 2), z: CAMPO.z0 + 1 + rng() * (CAMPO.z1 - CAMPO.z0 - 1.6) };
    const moita = Math.sin(p.x * 0.8 + 1) * Math.sin(p.z * 0.9) > 0.35 || (Math.abs(p.x) < 2.4 && p.z > -18);
    if (moita && MONTES.every((m) => Math.hypot(p.x - m.pos.x, p.z - m.pos.z) > m.r + 0.3) && Math.hypot(p.x - PONTOS.saida.x, p.z - PONTOS.saida.z) > 1.6) lugares.push(p);
  }
  // Embaralha: na qualidade baixa somem algumas de todo lugar, e não um pedaço do corredor.
  for (let i = lugares.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [lugares[i], lugares[j]] = [lugares[j]!, lugares[i]!];
  }
  const [m, q, e, cor] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Color()];
  lugares.forEach((p, i) => {
    const t = 0.75 + rng() * 0.75;
    malha.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, 0, p.z), q.setFromEuler(e.set((rng() - 0.5) * 0.35, rng() * 6.28, (rng() - 0.5) * 0.35)), new THREE.Vector3(t, t * (0.85 + rng() * 0.4), t)));
    malha.setColorAt(i, cor.set(['#ffffff', '#dfe4ff', '#cfe0ff', '#efe0ff'][Math.floor(rng() * 4)]!));
  });
  const n = lugares.length;
  malha.count = n;
  malha.userData.porQualidade = [0.4, 0.65, 1, 1].map((k) => Math.floor(n * k));
  malha.frustumCulled = false;
  malha.receiveShadow = true;
  return {
    malha,
    atualizar(tempo: number, pessoa: Vec2, dele: Vec2 | null): void {
      u.tempo.value = tempo;
      u.pessoa.value.set(pessoa.x, pessoa.z);
      u.dele.value.set(dele?.x ?? 0, dele?.z ?? 99);
    },
  };
}
export const noCorredor = ({ x, z }: Vec2): boolean => {
  const { x0, x1, z0, z1 } = COMODOS.corredor;
  return x > x0 + 0.2 && x < x1 - 0.2 && z > z0 + 0.2 && z < z1 - 0.2;
};
