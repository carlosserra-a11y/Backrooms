import * as THREE from 'three';

type P3 = readonly [number, number, number];

/**
 * Uma folha de retângulos soltos, para paredes, pisos e tetos virarem uma malha só.
 * `metros`: quanto cobre uma repetição da textura; `alto`: o mesmo na vertical das paredes.
 */
export function criarFolha(metros: number, alto = metros) {
  const [pos, nor, uvs, cor]: number[][] = [[], [], [], []] as unknown as number[][];
  /** Retângulo que sai de `a` pelos lados `u` e `w`; a frente é u × w. */
  function quadra(a: P3, u: P3, w: P3, c: THREE.Color): void {
    const n = new THREE.Vector3(...u).cross(new THREE.Vector3(...w)).normalize();
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) {
      const p = [0, 1, 2].map((k) => a[k]! + u[k]! * s + w[k]! * t) as [number, number, number];
      pos!.push(...p);
      nor!.push(n.x, n.y, n.z);
      cor!.push(c.r, c.g, c.b);
      if (Math.abs(n.y) > 0.5) uvs!.push(p[0] / metros, p[2] / metros);
      else uvs!.push((Math.abs(n.x) > Math.abs(n.z) ? p[2] : p[0]) / metros, p[1] / alto);
    }
  }
  /** Face em pé virada para (nx, nz), de `de` a `ate` ao longo da parede. */
  function parede(nx: number, nz: number, plano: number, de: number, ate: number, y0: number, y1: number, c: THREE.Color): void {
    const l = ate - de;
    if (l <= 0 || y1 <= y0) return;
    quadra(nz ? [nz > 0 ? de : ate, y0, plano] : [plano, y0, nx > 0 ? ate : de], [nz * l, 0, -nx * l], [0, y1 - y0, 0], c);
  }
  const chao = (x0: number, z0: number, x1: number, z1: number, y: number, c: THREE.Color): void => quadra([x0, y, z0], [0, 0, z1 - z0], [x1 - x0, 0, 0], c);
  const teto = (x0: number, z0: number, x1: number, z1: number, y: number, c: THREE.Color): void => quadra([x0, y, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], c);
  function bloco(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, c: THREE.Color, topo = c): void {
    parede(1, 0, x1, z0, z1, y0, y1, c);
    parede(-1, 0, x0, z0, z1, y0, y1, c);
    parede(0, 1, z1, x0, x1, y0, y1, c);
    parede(0, -1, z0, x0, x1, y0, y1, c);
    chao(x0, z0, x1, z1, y1, topo);
  }
  function geometria(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos!, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor!, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs!, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor!, 3));
    return g;
  }
  return { quadra, parede, chao, teto, bloco, geometria };
}
export type Folha = ReturnType<typeof criarFolha>;
