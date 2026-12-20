import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { grao, reboco, tabuas, tecido, telhas } from './texturas';

/** Usa a mesma textura como relevo. */
const comRelevo = (map: THREE.Texture, forca: number) => ({ map, bumpMap: map, bumpScale: forca });

/**
 * Canteiro de obras: cada peça entra num "balde" de acabamento e, no fim, cada
 * balde vira uma única malha. Centenas de móveis custam meia dúzia de desenhos.
 */
export type Balde = 'liso' | 'reboco' | 'parede' | 'piso' | 'telha' | 'vidro' | 'brilho';
type Cor = THREE.ColorRepresentation;
type Giro = readonly [number, number, number];

/** Metros cobertos por uma repetição da textura de cada balde. */
const ESCALA: Partial<Record<Balde, number>> = { reboco: 2, parede: 1.4, piso: 2, telha: 1.6 };

function material(balde: Balde): THREE.Material {
  const base = { vertexColors: true, roughness: 0.85 };
  switch (balde) {
    case 'reboco':
      return new THREE.MeshStandardMaterial({ ...base, ...comRelevo(reboco(), 2.2) });
    case 'parede':
      return new THREE.MeshStandardMaterial({ ...base, ...comRelevo(tecido(), 1.2) });
    case 'piso':
      return new THREE.MeshStandardMaterial({ ...base, ...comRelevo(tabuas(), 2), roughness: 0.48 });
    case 'telha':
      return new THREE.MeshStandardMaterial({ ...base, ...comRelevo(telhas(), 3) });
    case 'vidro':
      return new THREE.MeshStandardMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.3,
        roughness: 0.05,
        metalness: 0.4,
        depthWrite: false,
      });
    case 'brilho':
      return new THREE.MeshBasicMaterial({ vertexColors: true });
    default:
      return new THREE.MeshStandardMaterial({ ...base, bumpMap: grao(), bumpScale: 0.7 });
  }
}

/** Textura do mesmo tamanho em qualquer peça: projeta pela posição no mundo. */
function projetarUv(g: THREE.BufferGeometry, metros: number): void {
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const uv = g.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const [nx, ny, nz] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const u = nx > ny && nx > nz ? p.getZ(i) : p.getX(i);
    const v = ny >= nx && ny >= nz ? p.getZ(i) : p.getY(i);
    uv.setXY(i, u / metros, v / metros);
  }
}

function pintar(g: THREE.BufferGeometry, cor: Cor, forca: number): void {
  const c = new THREE.Color(cor).multiplyScalar(forca);
  const total = g.getAttribute('position').count;
  const dados = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) dados.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(dados, 3));
}

export interface Canto {
  peca(geometria: THREE.BufferGeometry, cor: Cor, x: number, y: number, z: number, balde?: Balde, giro?: Giro): void;
  caixa(l: number, a: number, p: number, cor: Cor, x: number, y: number, z: number, balde?: Balde, giro?: Giro): void;
  cil(r1: number, r2: number, a: number, cor: Cor, x: number, y: number, z: number, balde?: Balde, giro?: Giro): void;
  bola(r: number, cor: Cor, x: number, y: number, z: number, balde?: Balde): void;
}

export function criarObra() {
  const baldes = new Map<Balde, THREE.BufferGeometry[]>();

  /** Coordenadas locais: origem em (x, y0, z), girado em torno do eixo vertical. */
  function em(x = 0, z = 0, rotacao = 0, y0 = 0): Canto {
    const chao = new THREE.Matrix4().makeRotationY(rotacao).setPosition(x, y0, z);
    const peca: Canto['peca'] = (geometria, cor, px, py, pz, balde = 'liso', giro) => {
      const g = geometria.index ? geometria.toNonIndexed() : geometria;
      if (g !== geometria) geometria.dispose();
      if (giro) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro)));
      g.translate(px, py, pz).applyMatrix4(chao);
      const metros = ESCALA[balde];
      if (metros) projetarUv(g, metros);
      // Peças de "brilho" passam de 1 para o bloom pegar.
      pintar(g, cor, balde === 'brilho' ? 1.5 : 1);
      const lista = baldes.get(balde) ?? [];
      lista.push(g);
      baldes.set(balde, lista);
    };
    return {
      peca,
      caixa: (l, a, p, cor, px, py, pz, balde, giro) => peca(new THREE.BoxGeometry(l, a, p), cor, px, py, pz, balde, giro),
      cil: (r1, r2, a, cor, px, py, pz, balde, giro) =>
        peca(new THREE.CylinderGeometry(r1, r2, a, 10), cor, px, py, pz, balde, giro),
      bola: (r, cor, px, py, pz, balde) => peca(new THREE.SphereGeometry(r, 10, 8), cor, px, py, pz, balde),
    };
  }

  function construir(): THREE.Group {
    const grupo = new THREE.Group();
    for (const [balde, pecas] of baldes) {
      const unida = mergeGeometries(pecas, false);
      pecas.forEach((g) => g.dispose());
      if (!unida) throw new Error(`Não consegui juntar as peças do acabamento "${balde}".`);
      const malha = new THREE.Mesh(unida, material(balde));
      malha.castShadow = balde !== 'vidro' && balde !== 'brilho';
      malha.receiveShadow = malha.castShadow;
      grupo.add(malha);
    }
    baldes.clear();
    return grupo;
  }

  return { em, construir };
}
