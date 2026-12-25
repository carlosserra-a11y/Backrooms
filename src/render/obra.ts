import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { desgastar } from './desgaste';
import { projetarUv } from './malhas';
import { acabado } from './superficies';
import { grao } from './texturas';

/**
 * Canteiro de obras: cada peça entra num "balde" de acabamento e, no fim, cada
 * balde vira uma única malha. Centenas de móveis custam meia dúzia de desenhos.
 */
export type Balde = 'liso' | 'fachada' | 'parede' | 'piso' | 'telha' | 'madeira' | 'estofado' | 'casca' | 'vidro' | 'brilho';

/** Cômodo da peça: centro x, centro z, meia largura, meio fundo. */
export type LimitesDoComodo = readonly [number, number, number, number];
const SEM_COMODO: LimitesDoComodo = [0, 0, 1e4, 1e4];
type Cor = THREE.ColorRepresentation;
type Giro = readonly [number, number, number];

/** Metros cobertos por uma repetição da textura de cada balde. */
const ESCALA: Partial<Record<Balde, number>> = { fachada: 2, parede: 1.5, piso: 1.8, telha: 2.4, madeira: 0.9, estofado: 0.5, casca: 0.8 };

function material(balde: Balde): THREE.Material {
  const pintado = { vertexColors: true };
  switch (balde) {
    case 'fachada':
      return desgastar(acabado('ripado', pintado), { fachada: true });
    case 'parede':
      return desgastar(acabado('florido', pintado), { comodo: 'atributo', sujeira: 0.35 });
    case 'piso':
      return desgastar(acabado('tabuas', pintado), { comodo: 'atributo' });
    case 'madeira':
    case 'estofado':
      return desgastar(acabado(balde, pintado), { comodo: 'atributo' });
    case 'telha':
    case 'casca':
      return acabado(balde, pintado);
    case 'vidro':
      return new THREE.MeshStandardMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.34,
        roughness: 0.04,
        metalness: 0.9,
        envMapIntensity: 2.2,
        depthWrite: false,
      });
    case 'brilho':
      return new THREE.MeshBasicMaterial({ vertexColors: true });
    default:
      return desgastar(new THREE.MeshStandardMaterial({ ...pintado, roughness: 0.62, bumpMap: grao(), bumpScale: 0.35 }), { comodo: 'atributo' });
  }
}

/** A fila de telhas sobe pelo caimento, seja qual for o lado do telhado. */
function projetarTelha(g: THREE.BufferGeometry, metros: number): void {
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const uv = g.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const [nx, nz] = [n.getX(i), n.getZ(i)];
    const [u, v] = Math.abs(nx) > Math.abs(nz) ? [p.getZ(i), -Math.sign(nx) * p.getX(i)] : [p.getX(i), -Math.sign(nz) * p.getZ(i)];
    uv.setXY(i, u / metros, v / metros);
  }
}

/** Caixa de quinas chanfradas: a borda pega luz e o móvel deixa de parecer um cubo. */
export function caixaChanfrada(l: number, a: number, p: number, chanfro: number): THREE.BufferGeometry {
  const meio = [l / 2, a / 2, p / 2] as const;
  const posicoes: number[] = [];
  const normais: number[] = [];
  /** Vértice da face `eixo`, no canto dado pelos três sinais. */
  const vertice = (eixo: number, s: readonly number[]): void => {
    for (let k = 0; k < 3; k++) {
      posicoes.push(s[k]! * (meio[k]! - (k === eixo ? 0 : chanfro)));
      normais.push(k === eixo ? s[k]! : 0);
    }
  };
  type V = readonly [number, readonly number[]];
  const triangulo = (t: readonly [V, V, V]): void => {
    const [q, r, u] = t.map(([e, s]) => new THREE.Vector3(...s.map((x, k) => x * (meio[k]! - (k === e ? 0 : chanfro))) as [number, number, number])) as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
    const paraFora = r.clone().sub(q).cross(u.clone().sub(q)).dot(q.clone().add(r).add(u)) > 0;
    for (const [e, s] of paraFora ? t : [t[0], t[2], t[1]]) vertice(e, s);
  };
  const quadra = (q: V, r: V, s: V, t: V): void => {
    triangulo([q, r, s]);
    triangulo([q, s, t]);
  };
  const sinais = [-1, 1];
  const canto = (e: number, se: number, sf: number, sg: number): number[] => {
    const s = [0, 0, 0];
    [s[e], s[(e + 1) % 3], s[(e + 2) % 3]] = [se, sf, sg];
    return s;
  };
  for (let e = 0; e < 3; e++) {
    for (const s of sinais) quadra([e, canto(e, s, -1, -1)], [e, canto(e, s, 1, -1)], [e, canto(e, s, 1, 1)], [e, canto(e, s, -1, 1)]);
    // As quatro arestas entre a face `e` e a seguinte.
    const f = (e + 1) % 3;
    for (const s of sinais) {
      for (const t of sinais) quadra([e, canto(e, s, t, -1)], [f, canto(e, s, t, -1)], [f, canto(e, s, t, 1)], [e, canto(e, s, t, 1)]);
    }
  }
  for (const x of sinais) for (const y of sinais) for (const z of sinais) triangulo([[0, [x, y, z]], [1, [x, y, z]], [2, [x, y, z]]]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normais, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((posicoes.length / 3) * 2), 2));
  return g;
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

/** Acabamentos que mudam de luz dentro de um cômodo. */
const DE_DENTRO: ReadonlySet<Balde> = new Set(['parede', 'piso', 'liso', 'madeira', 'estofado']);
/** Acabamentos cujas caixas ganham quina chanfrada. */
const QUINA_VIVA: ReadonlySet<Balde> = new Set(['liso', 'madeira', 'estofado']);

export function criarObra() {
  const baldes = new Map<Balde, THREE.BufferGeometry[]>();
  let comodo: LimitesDoComodo = SEM_COMODO;

  /** Coordenadas locais: origem em (x, y0, z), girado em torno do eixo vertical. */
  function em(x = 0, z = 0, rotacao = 0, y0 = 0): Canto {
    const chao = new THREE.Matrix4().makeRotationY(rotacao).setPosition(x, y0, z);
    const peca: Canto['peca'] = (geometria, cor, px, py, pz, balde = 'liso', giro) => {
      const g = geometria.index ? geometria.toNonIndexed() : geometria;
      if (g !== geometria) geometria.dispose();
      if (giro) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro)));
      g.translate(px, py, pz).applyMatrix4(chao);
      const metros = ESCALA[balde];
      if (metros) (balde === 'telha' ? projetarTelha : projetarUv)(g, metros);
      if (DE_DENTRO.has(balde)) {
        const total = g.getAttribute('position').count;
        const dados = new Float32Array(total * 4);
        for (let i = 0; i < total; i++) dados.set(comodo, i * 4);
        g.setAttribute('comodo', new THREE.BufferAttribute(dados, 4));
      }
      // Peças de "brilho" passam de 1 para o bloom pegar.
      pintar(g, cor, balde === 'brilho' ? 1.5 : 1);
      const lista = baldes.get(balde) ?? [];
      lista.push(g);
      baldes.set(balde, lista);
    };
    return {
      peca,
      caixa: (l, a, p, cor, px, py, pz, balde = 'liso', giro) => {
        const menor = Math.min(l, a, p);
        const quina = menor >= 0.08 && QUINA_VIVA.has(balde) ? Math.min(0.022, menor * 0.22) * (balde === 'estofado' ? 2.4 : 1) : 0;
        peca(quina ? caixaChanfrada(l, a, p, Math.min(quina, menor * 0.45)) : new THREE.BoxGeometry(l, a, p), cor, px, py, pz, balde, giro);
      },
      cil: (r1, r2, a, cor, px, py, pz, balde, giro) =>
        peca(new THREE.CylinderGeometry(r1, r2, a, Math.max(r1, r2) < 0.06 ? 8 : 14), cor, px, py, pz, balde, giro),
      bola: (r, cor, px, py, pz, balde) => peca(r < 0.06 ? new THREE.SphereGeometry(r, 7, 5) : new THREE.SphereGeometry(r, 12, 9), cor, px, py, pz, balde),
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

  return {
    em,
    construir,
    /** As próximas peças pertencem a este cômodo (escurece os cantos dele). */
    dentroDe: (limites: LimitesDoComodo | null) => void (comodo = limites ?? SEM_COMODO),
  };
}
