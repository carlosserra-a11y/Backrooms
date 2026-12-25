import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { caixaChanfrada } from '../src/render/obra';
import { camadas, normaisDe, pedras, ruido, type Campo } from '../src/render/ruido';

const TAM = 64;

/** Maior salto entre vizinhos no meio do campo e na emenda da repetição. */
function saltos(campo: Campo): { meio: number; emenda: number } {
  let [meio, emenda] = [0, 0];
  for (let y = 0; y < TAM; y++) {
    for (let x = 0; x < TAM; x++) {
      const d = Math.abs(campo[y * TAM + x]! - campo[y * TAM + ((x + 1) % TAM)]!);
      if (x === TAM - 1) emenda = Math.max(emenda, d);
      else meio = Math.max(meio, d);
    }
  }
  return { meio, emenda };
}

describe('superfícies desenhadas por código', () => {
  it.each([
    ['ruído', ruido(TAM, 8, 8, 1)],
    ['camadas', camadas(TAM, 4, 4, 3, 2)],
    ['pedras', pedras(TAM, 8, 3).distancia],
  ])('%s se repete sem emenda e fica entre 0 e 1', (_nome, campo) => {
    const { meio, emenda } = saltos(campo);
    expect(emenda).toBeLessThanOrEqual(meio * 1.25);
    expect(Math.min(...campo)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...campo)).toBeLessThanOrEqual(1);
  });

  it('a mesma semente desenha sempre a mesma superfície', () => {
    expect(camadas(TAM, 4, 4, 3, 7)).toEqual(camadas(TAM, 4, 4, 3, 7));
    expect(camadas(TAM, 4, 4, 3, 7)).not.toEqual(camadas(TAM, 4, 4, 3, 8));
  });

  it('superfície plana aponta reto para fora', () => {
    const n = normaisDe(new Float32Array(TAM * TAM).fill(0.5), TAM, 3);
    expect(Math.abs(n[0]! - 128)).toBeLessThanOrEqual(1);
    expect(Math.abs(n[1]! - 128)).toBeLessThanOrEqual(1);
    expect(n[2]).toBeGreaterThanOrEqual(254);
  });
});

describe('caixa de quina chanfrada', () => {
  const g = caixaChanfrada(2, 1, 0.5, 0.05);

  it('mantém as medidas da caixa reta, para não mexer na colisão visível', () => {
    g.computeBoundingBox();
    const medidas = g.boundingBox!.getSize(new THREE.Vector3());
    expect(medidas.x).toBeCloseTo(2);
    expect(medidas.y).toBeCloseTo(1);
    expect(medidas.z).toBeCloseTo(0.5);
  });

  it('todas as faces olham para fora', () => {
    const p = g.getAttribute('position');
    const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i);
      b.fromBufferAttribute(p, i + 1);
      c.fromBufferAttribute(p, i + 2);
      const centro = a.clone().add(b).add(c);
      expect(b.sub(a).cross(c.sub(a)).dot(centro)).toBeGreaterThan(0);
    }
  });
});
