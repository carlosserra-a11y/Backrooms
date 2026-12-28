import * as THREE from 'three';
import { criarRng } from '../core/rng';

/** Força e cor das lâmpadas conforme a hora. Um uniforme só, lido por todos os materiais dos andares fechados. */
export const LUZ_DA_HORA = { tomDaHora: { value: new THREE.Vector3(1, 1, 1) } };

const MOMENTOS = [
  [1, 1, 1],
  [1.04, 0.92, 0.8],
  [0.5, 0.56, 0.74],
] as const;

/** `ceu`: 0 = manhã, 1 = tarde, 2 = noite (ver `ceuDaHora`). */
export function acertarLampadas(ceu: number): THREE.Vector3 {
  const i = ceu >= 1 ? 1 : 0;
  const t = Math.min(1, Math.max(0, ceu - i));
  const [a, b] = [MOMENTOS[i]!, MOMENTOS[i + 1]!];
  return LUZ_DA_HORA.tomDaHora.value.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
}

/** Pontinhos que vagam no ar em volta da câmera: pó na luz ou, com `vagalume` em 1, vaga-lumes. */
export function criarPoeira(cor: THREE.ColorRepresentation, forca = 0.35, alto = 2.6) {
  const LADO = 22;
  const quantos = 170;
  const rng = criarRng(5);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: quantos * 3 }, (_, i) => rng() * (i % 3 === 1 ? alto : LADO)), 3));
  const u = { tempo: { value: 0 }, vagalume: { value: 0 }, forca: { value: forca }, centro: { value: new THREE.Vector2() }, cor: { value: new THREE.Color(cor) } };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: u,
    vertexShader: /* glsl */ `
      uniform float tempo; uniform float vagalume; uniform float forca; uniform vec2 centro; varying float brilho;
      void main() {
        float id = position.x * 7.0 + position.z * 3.0;
        vec3 p = position;
        p.xz += vec2(sin(tempo * 0.31 + id), cos(tempo * 0.27 + id * 1.7)) * 1.2 + tempo * 0.12;
        p.y += 0.25 + sin(tempo * 0.5 + id) * 0.25;
        p.xz = mod(p.xz - centro, ${LADO}.0) - ${LADO / 2}.0;
        float longe = length(p.xz) / ${LADO / 2}.0;
        p.xz += centro;
        brilho = (1.0 - smoothstep(0.6, 1.0, longe)) * mix(forca, pow(max(0.0, sin(tempo * 1.3 + id * 5.0)), 3.0), vagalume);
        vec4 v = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * v;
        gl_PointSize = mix(9.0, 26.0, vagalume) / max(0.6, -v.z);
      }`,
    fragmentShader: /* glsl */ `
      uniform float vagalume; uniform vec3 cor; varying float brilho;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(mix(cor * 0.55, vec3(0.75, 1.3, 0.35), vagalume) * pow(max(0.0, 1.0 - d), 1.6) * brilho, 1.0);
      }`,
  });
  const pontos = new THREE.Points(g, material);
  pontos.frustumCulled = false;
  return {
    pontos,
    u,
    atualizar(tempo: number, onde: { x: number; z: number }): void {
      u.tempo.value = tempo;
      u.centro.value.set(onde.x, onde.z);
    },
  };
}
