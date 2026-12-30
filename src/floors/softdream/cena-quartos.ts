import * as THREE from 'three';
import type { EmFatias } from '../../core/fatias';
import { criarRng } from '../../core/rng';
import { VENTO } from '../../render/arvore';

import { criarObra, type Balde, type Canto } from '../../render/obra';
import { mesinha, portaNaObra, unir } from '../backroom/cena-fundos';
import { telefone } from '../backroom/cena-objetos';
import { ALTURA, BACIA, BANHEIRA, BERCO, CABANAS, CAMAS, COMODOS, CUBOS, GROSSURA, LARGURA_DO_LENCOL, LENCOIS, limitesDe, PAREDES, PIAS, PONTOS, RELOGIO, todosOsLugares, type NomeDoComodo, type Vao } from './layout';

type Obra = ReturnType<typeof criarObra>;
const BRANCO = '#f7f0f1';
const FORA = '#ecdfe8';
const PAPEL: Record<NomeDoComodo, string> = { corredor: '#f3dde4', dormitorio: '#cfd9f0', varal: '#f2e8d8', banho: '#cfe6ea', berco: '#f1d0db' };
const METAL = '#d8d4dc';
const OURO = '#d9b56a';
const PASTEL = ['#f3c6d3', '#c9d7f2', '#f5e4b8', '#cfe8d6', '#e0cdf0'] as const;

/** Tudo da parede acima do vão, com o arco recortado. */
function acimaDoArco({ largura, topo }: Vao, grossura: number): THREE.BufferGeometry {
  const r = largura / 2;
  const nasce = topo - r;
  const f = new THREE.Shape();
  f.moveTo(-r, nasce);
  f.lineTo(-r, ALTURA);
  f.lineTo(r, ALTURA);
  f.lineTo(r, nasce);
  f.absarc(0, nasce, r, 0, Math.PI, false);
  return new THREE.ExtrudeGeometry(f, { depth: grossura, bevelEnabled: false, curveSegments: 18 });
}

function paredes(obra: Obra): void {
  const g = GROSSURA / 2;
  for (const p of PAREDES) {
    // Local: x corre ao longo da parede; +z é um dos lados dela.
    const no = (ao: number): Canto => (p.eixo === 'x' ? obra.em(ao, p.plano, 0) : obra.em(p.plano, ao, -Math.PI / 2));
    const lados: readonly [NomeDoComodo | null, number][] = p.eixo === 'x' ? [[p.b, 1], [p.a, -1]] : [[p.a, 1], [p.b, -1]];
    for (const [nome, s] of lados) {
      const cor = nome ? PAPEL[nome] : FORA;
      const balde: Balde = nome ? 'parede' : 'liso';
      obra.dentroDe(nome ? limitesDe(nome) : null);
      const pano = (a: number, b: number, y0: number, y1: number): void => {
        if (b - a < 0.01) return;
        const c = no((a + b) / 2);
        c.caixa(b - a, y1 - y0, g, cor, 0, (y0 + y1) / 2, (s * g) / 2, balde);
        if (nome && y0 === 0) {
          c.caixa(b - a, 0.17, 0.035, BRANCO, 0, 0.085, s * (g + 0.014));
          c.caixa(b - a, 0.03, 0.03, BRANCO, 0, 0.9, s * (g + 0.01));
        }
      };
      let cursor = p.de;
      for (const v of [...p.vaos].sort((a, b) => a.em - b.em)) {
        const [a, b] = [v.em - v.largura / 2, v.em + v.largura / 2];
        pano(cursor, a, 0, ALTURA);
        if (v.janela) pano(a, b, 0, v.base);
        const arco = acimaDoArco(v, g);
        if (s < 0) arco.translate(0, 0, -g);
        no(v.em).peca(arco, cor, 0, 0, 0, balde);
        cursor = b;
      }
      pano(cursor, p.ate, 0, ALTURA);
      obra.dentroDe(null);
      for (const v of p.vaos) moldura(no(v.em), v, s * g);
    }
    // Sem teto: a parede acaba numa beirada redonda, como massa de bolo.
    const c = no((p.de + p.ate) / 2);
    c.cil(g + 0.05, g + 0.05, p.ate - p.de + GROSSURA, BRANCO, 0, ALTURA + 0.02, 0, 'liso', [0, 0, Math.PI / 2]);
  }
}
function moldura(c: Canto, { largura, topo, base, janela }: Vao, z: number): void {
  const r = largura / 2;
  const nasce = topo - r;
  c.peca(new THREE.TorusGeometry(r + 0.03, 0.05, 6, 18, Math.PI), BRANCO, 0, nasce, z);
  for (const s of [-1, 1]) c.cil(0.05, 0.05, nasce - base, BRANCO, s * (r + 0.03), (nasce + base) / 2, z);
  if (janela) c.caixa(largura + 0.3, 0.07, 0.2, BRANCO, 0, base + 0.01, z);
}

function pisos(obra: Obra): void {
  const c = obra.em();
  for (const nome of ['dormitorio', 'varal', 'berco'] as const) {
    const { x0, z0, x1, z1 } = COMODOS[nome];
    obra.dentroDe(limitesDe(nome));
    c.caixa(x1 - x0, 0.03, z1 - z0, nome === 'varal' ? '#e9dcc8' : nome === 'berco' ? '#ecd3d2' : '#dcd3dc', (x0 + x1) / 2, -0.003, (z0 + z1) / 2, 'piso');
  }
  const { x0, z0, x1, z1 } = COMODOS.banho;
  obra.dentroDe(limitesDe('banho'));
  c.caixa(x1 - x0, 0.02, z1 - z0, '#a8bcc6', (x0 + x1) / 2, -0.012, (z0 + z1) / 2);
  const lado = 0.8;
  for (let x = x0; x < x1 - 0.1; x += lado) for (let z = z0; z < z1 - 0.1; z += lado) {
    const [l, f] = [Math.min(lado, x1 - x), Math.min(lado, z1 - z)];
    c.peca(new THREE.BoxGeometry(l - 0.012, 0.024, f - 0.012), Math.round((x - x0 + z - z0) / lado) % 2 ? '#f4f0f2' : '#bcd3e0', x + l / 2, 0, z + f / 2);
  }
  obra.dentroDe(null);
  // Tapetes redondos, felpudos.
  for (const [x, z, r, cor] of [[-12.4, 16.8, 1.7, '#e6c9dc'], [10.4, -3.6, 3.4, '#cddcf4'], [8, 17.6, 1.1, '#f3e6ea']] as const) {
    c.cil(r, r + 0.05, 0.035, cor, x, 0.024, z, 'estofado');
    c.cil(r * 0.7, r * 0.7, 0.04, BRANCO, x, 0.026, z, 'estofado');
  }
}

/** Cama de ferro branco. `quem`: 0 = vazia e desfeita; o resto, alguém coberto até a cabeça. */
export function cama(c: Canto, cor: string, quem: number): void {
  for (const x of [-0.46, 0.46]) {
    c.cil(0.024, 0.024, 1.18, BRANCO, x, 0.59, 0.98);
    c.cil(0.024, 0.024, 0.78, BRANCO, x, 0.39, -0.98);
    c.bola(0.042, OURO, x, 1.2, 0.98);
    c.bola(0.042, OURO, x, 0.8, -0.98);
  }
  for (const [y, z] of [[1.08, 0.98], [0.62, 0.98], [0.7, -0.98]] as const) c.cil(0.017, 0.017, 0.92, BRANCO, 0, y, z, 'liso', [0, 0, Math.PI / 2]);
  for (const x of [-0.28, -0.1, 0.1, 0.28]) {
    c.cil(0.011, 0.011, 0.46, BRANCO, x, 0.85, 0.98);
    c.cil(0.011, 0.011, 0.36, BRANCO, x, 0.52, -0.98);
  }
  c.caixa(0.94, 0.08, 1.94, BRANCO, 0, 0.3, 0);
  c.caixa(0.92, 0.22, 1.92, '#f3ecee', 0, 0.45, 0, 'estofado');
  c.peca(new THREE.SphereGeometry(1, 18, 12).scale(0.36, 0.11, 0.24), '#fbf6f7', 0.02, 0.62, 0.72, 'estofado');
  const manta = (l: number, z0: number, z1: number): void => {
    // Cobertor com dobras: um lençol de verdade cai dos lados.
    const g = new THREE.PlaneGeometry(l, z1 - z0, 15, 17).rotateX(-Math.PI / 2);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i)];
      const lado = Math.max(0, Math.abs(x) - 0.45);
      const zz = z + (z0 + z1) / 2;
      const corpo = quem ? Math.exp(-((x / 0.24) ** 2)) * (0.2 * Math.exp(-(((zz - 0.1) / 0.62) ** 4)) + 0.17 * Math.exp(-(((zz - 0.66) / 0.17) ** 2)) + 0.13 * Math.exp(-(((zz + 0.72) / 0.14) ** 2))) : 0.12 * Math.max(0, Math.sin(zz * 5 + 1)) * Math.exp(-((x / 0.4) ** 2));
      const dobra = Math.sin(zz * 17 + x * 6 + quem * 2) * 0.009 + Math.sin(x * 21 - zz * 5 + quem) * 0.007;
      p.setXYZ(i, Math.sign(x) * Math.min(Math.abs(x), 0.475 + lado * 0.12 + Math.sin(zz * 13) * 0.012 * lado * 6), 0.585 + corpo + dobra - lado * 1.0, z);
    }
    g.computeVertexNormals();
    c.peca(g, cor, 0, 0, (z0 + z1) / 2, 'estofado');
  };
  if (quem) manta(1.36, -0.97, 0.88);
  else manta(1.36, -0.97, 0.12);
}

/** Pano de dois lados: a mesma folha, dos dois jeitos. */
function folhaDupla(c: Canto, g: THREE.BufferGeometry, cor: string): void {
  const solta = g.toNonIndexed();
  g.dispose();
  const verso = solta.clone();
  const p = verso.getAttribute('position');
  for (let i = 0; i < p.count; i += 3) {
    const [x, y, z] = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)];
    p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2));
    p.setXYZ(i + 2, x, y, z);
  }
  verso.computeVertexNormals();
  solta.computeVertexNormals();
  c.peca(solta, cor, 0, 0, 0, 'estofado');
  c.peca(verso, cor, 0, 0, 0, 'estofado');
}
/** Cabana de lençol, com um fio de luzinhas dentro. Aberta para -z. */
function cabana(c: Canto, cor: string): void {
  const telhado = new THREE.PlaneGeometry(2, 2.5, 18, 10).rotateX(-Math.PI / 2);
  const p = telhado.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [u, z] = [p.getX(i), p.getZ(i)];
    const k = Math.abs(u);
    // Barriga do pano entre a cumeeira e o chão, e ondas na barra.
    p.setXYZ(i, Math.sign(u) * (k * 1.22 + Math.sin(k * Math.PI) * -0.1) + Math.sin(z * 9 + u) * 0.035 * k, 1.92 - k ** 0.86 * 1.9 + Math.sin(z * Math.PI * 0.8) * -0.05 * (1 - k), z);
  }
  folhaDupla(c, telhado, cor);
  const fundo = new THREE.PlaneGeometry(2.3, 1.86, 12, 10);
  const q = fundo.getAttribute('position');
  for (let i = 0; i < q.count; i++) {
    const alto = (q.getY(i) + 0.93) / 1.86;
    q.setXYZ(i, q.getX(i) * (1 - alto) * 1.02, alto * 1.88, 1.18 + Math.sin(q.getX(i) * 9) * 0.03);
  }
  folhaDupla(c, fundo, BRANCO);
  for (const s of [-1, 1]) c.cil(0.02, 0.02, 2.06, '#cfae8c', s * 0.05, 1, -1.22, 'madeira', [0, 0, s * 0.06]);
  c.cil(0.018, 0.018, 2.6, '#cfae8c', 0, 1.94, 0, 'madeira', [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 9; i++) c.bola(0.026, '#ffe2ae', Math.sin(i * 2.4) * 0.12, 1.72 - Math.abs(Math.sin(i * 1.3)) * 0.12, -1.05 + i * 0.26, 'brilho');
  c.cil(0.95, 1, 0.09, '#e4d2ea', 0, 0.05, 0.1, 'estofado');
  c.peca(new THREE.SphereGeometry(1, 14, 10).scale(0.34, 0.13, 0.24), BRANCO, 0.3, 0.2, 0.72, 'estofado');
}

function banheiro(obra: Obra): void {
  obra.dentroDe(limitesDe('banho'));
  for (const p of PIAS) {
    const c = obra.em(p.x, p.z, Math.PI);
    c.cil(0.1, 0.14, 0.72, BRANCO, 0, 0.36, 0);
    c.peca(new THREE.SphereGeometry(1, 16, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.34, 0.2, 0.27), BRANCO, 0, 0.86, 0.02);
    c.peca(new THREE.TorusGeometry(0.3, 0.035, 6, 18).rotateX(Math.PI / 2).scale(1.12, 1, 0.88), BRANCO, 0, 0.86, 0.02);
    c.cil(0.27, 0.27, 0.01, '#a9d3e6', 0, 0.83, 0.02, 'vidro');
    c.peca(new THREE.TorusGeometry(0.075, 0.016, 7, 14, Math.PI).rotateY(Math.PI / 2), METAL, 0, 1.02, -0.13);
    c.cil(0.018, 0.018, 0.18, METAL, 0, 0.94, -0.2);
    c.cil(0.008, 0.012, 0.18, '#d8f0fa', 0, 0.94, -0.055, 'vidro');
    // Espelho oval, embaçado de tanto alguém respirar perto.
    c.peca(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 30).rotateX(Math.PI / 2).scale(0.9, 1.25, 1), OURO, 0, 1.66, -0.29);
    c.peca(new THREE.CylinderGeometry(0.265, 0.265, 0.034, 30).rotateX(Math.PI / 2).scale(0.9, 1.25, 1), '#e6eef4', 0, 1.66, -0.285, 'vidro');
    c.peca(new THREE.CylinderGeometry(0.262, 0.262, 0.032, 30).rotateX(Math.PI / 2).scale(0.9, 1.25, 1), '#c3ced8', 0, 1.66, -0.285);
  }
  // Banheira de pés, cheia de nuvem até a borda.
  const b = obra.em(BANHEIRA.x, BANHEIRA.z);
  b.peca(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.92, 0.5, 0.42), BRANCO, 0, 0.62, 0);
  b.peca(new THREE.TorusGeometry(1, 0.05, 8, 36).rotateX(Math.PI / 2).scale(0.92, 0.9, 0.42), BRANCO, 0, 0.62, 0);
  for (const x of [-0.6, 0.6]) for (const z of [-0.22, 0.22]) b.bola(0.075, OURO, x, 0.08, z);
  b.cil(0.02, 0.02, 0.5, METAL, 0.98, 0.86, 0);
  b.peca(new THREE.TorusGeometry(0.1, 0.02, 7, 14, Math.PI), METAL, 0.88, 1.1, 0);
  obra.dentroDe(limitesDe('varal'));
  const v = obra.em(BACIA.x, BACIA.z, Math.PI / 2);
  for (const s of [-1, 1]) for (const z of [-0.18, 0.18]) v.cil(0.018, 0.022, 0.66, '#cfae8c', s * 0.2, 0.33, z, 'madeira', [z * 0.5, 0, s * -0.12]);
  v.peca(new THREE.SphereGeometry(1, 22, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.31, 0.16, 0.31), '#dfe9f4', 0, 0.8, 0);
  v.peca(new THREE.TorusGeometry(0.3, 0.02, 8, 28).rotateX(Math.PI / 2), '#9fb6dc', 0, 0.8, 0);
  v.cil(0.27, 0.27, 0.01, '#a9d3e6', 0, 0.77, 0, 'vidro');
  v.cil(0.07, 0.1, 0.26, '#dfe9f4', 0.02, 0.92, -0.24);
}

const LETRAS = ['Z', 'Z', 'S', 'O', 'N'] as const;
function quartoDoBerco(obra: Obra): void {
  obra.dentroDe(limitesDe('berco'));
  const c = obra.em(BERCO.x, BERCO.z);
  // Berço de um bebê do tamanho de um carro.
  for (const s of [-1, 1]) {
    for (const x of [-1.95, 1.95]) {
      c.cil(0.09, 0.09, 1.7, BRANCO, x, 0.95, s * 1.15);
      c.bola(0.15, OURO, x, 1.86, s * 1.15);
    }
    c.cil(0.06, 0.06, 3.9, BRANCO, 0, 1.52, s * 1.15, 'liso', [0, 0, Math.PI / 2]);
    c.cil(0.06, 0.06, 3.9, BRANCO, 0, 0.42, s * 1.15, 'liso', [0, 0, Math.PI / 2]);
    for (let i = -7; i <= 7; i++) c.cil(0.028, 0.028, 1.1, BRANCO, i * 0.245, 0.97, s * 1.15);
    for (let i = -3; i <= 3; i++) c.cil(0.028, 0.028, 1.1, BRANCO, s * 1.95, 0.97, i * 0.3);
    c.cil(0.06, 0.06, 2.3, BRANCO, s * 1.95, 1.52, 0, 'liso', [Math.PI / 2, 0, 0]);
    // Pés de balanço.
    c.peca(new THREE.TorusGeometry(1.7, 0.07, 7, 24, 1.5).rotateZ(-Math.PI / 2 - 0.75).rotateY(Math.PI / 2), '#e6c9a0', s * 1.75, 1.78, 0, 'madeira');
  }
  c.caixa(3.7, 0.3, 2.15, '#f3e6ea', 0, 0.56, 0, 'estofado');
  c.peca(new THREE.SphereGeometry(1, 16, 9).scale(0.62, 0.2, 0.85), BRANCO, 1.2, 0.84, 0, 'estofado');
  // Alguém muito grande já dormiu aqui: o colchão guarda a forma.
  c.peca(new THREE.SphereGeometry(1, 18, 9).scale(1.35, 0.3, 0.72), '#c9d7f2', -0.55, 0.74, 0.02, 'estofado');
  for (const { pos, giro, letra } of CUBOS) {
    const k = obra.em(pos.x, pos.z, giro);
    const cor = PASTEL[letra % PASTEL.length]!;
    k.caixa(0.9, 0.9, 0.9, cor, 0, 0.46, 0, 'madeira');
    for (const g of [0, 1, 2, 3]) {
      const q = obra.em(pos.x, pos.z, giro + (g * Math.PI) / 2);
      for (const s of [-1, 1]) {
        q.caixa(0.8, 0.05, 0.02, BRANCO, 0, 0.46 + s * 0.375, 0.452);
        q.caixa(0.05, 0.8, 0.02, BRANCO, s * 0.375, 0.46, 0.452);
      }
      desenharLetra(q, LETRAS[letra]!);
    }
  }
  const t = obra.em(PONTOS.telefone.x, PONTOS.telefone.z, -Math.PI / 2);
  mesinha(t, '#e6d3da');
  telefone(t);
}
/** Letra de bloco feita de ripas, na face do cubo. */
function desenharLetra(c: Canto, letra: (typeof LETRAS)[number]): void {
  const t = '#8d6f9c';
  const r = (x0: number, y0: number, x1: number, y1: number): void => {
    const d = Math.hypot(x1 - x0, y1 - y0);
    c.caixa(d + 0.05, 0.07, 0.025, t, (x0 + x1) / 2, 0.46 + (y0 + y1) / 2, 0.455, 'liso', [0, 0, Math.atan2(y1 - y0, x1 - x0)]);
  };
  const [e, d, b, m, a] = [-0.17, 0.17, -0.22, 0, 0.22];
  if (letra === 'Z') [[e, a, d, a], [d, a, e, b], [e, b, d, b]].forEach((s) => r(...(s as [number, number, number, number])));
  if (letra === 'S') [[e, a, d, a], [e, a, e, m], [e, m, d, m], [d, m, d, b], [e, b, d, b]].forEach((s) => r(...(s as [number, number, number, number])));
  if (letra === 'O') [[e, a, d, a], [e, a, e, b], [d, a, d, b], [e, b, d, b]].forEach((s) => r(...(s as [number, number, number, number])));
  if (letra === 'N') [[e, a, e, b], [d, a, d, b], [e, a, d, b]].forEach((s) => r(...(s as [number, number, number, number])));
}

/** Lençóis ao vento, num varal que atravessa o quarto. Contra o sol, o pano acende. */
function lencois() {
  const tempo = { value: 0 };
  const folhas = LENCOIS.map(({ x, z }, i) => {
    const g = new THREE.PlaneGeometry(LARGURA_DO_LENCOL, 1.86, 24, 11).translate(0, -0.93, 0);
    const p = g.getAttribute('position');
    const cor = new THREE.Color(['#fbf5f2', '#f7dfe6', '#e3e9f8'][i % 3]!);
    const [cores, ancora] = [new Float32Array(p.count * 3), new Float32Array(p.count)];
    for (let k = 0; k < p.count; k++) {
      const [u, y] = [p.getX(k), p.getY(k)];
      // O pano pesa entre os pregadores.
      const barriga = Math.abs(Math.sin((u / LARGURA_DO_LENCOL) * Math.PI * 3)) * 0.05;
      p.setXYZ(k, u, y - barriga * (1 + y * 0.4), Math.sin(u * 5.2 + i) * 0.045 * (0.3 - y * 0.5));
      ancora[k] = -y / 1.86;
      cores.set([cor.r, cor.g, cor.b], k * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    g.setAttribute('solta', new THREE.BufferAttribute(ancora, 1));
    g.computeVertexNormals();
    return g.translate(x, 2.14, z);
  });
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, emissive: '#6e5a68', emissiveIntensity: 0.55 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tempo = tempo;
    shader.vertexShader = `uniform float tempo;\nattribute float solta;\n${VENTO}\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      {
        float sopra = vento(position.xz * vec2(1.0, 0.7), tempo * 0.8);
        transformed.z += (sopra * 0.22 + 0.05 * sin(position.x * 4.0 + tempo * 2.1)) * solta * solta;
        transformed.y += abs(sopra) * 0.05 * solta * solta;
      }`,
    );
  };
  const m = new THREE.Mesh(unir(folhas), material);
  m.castShadow = m.receiveShadow = true;
  return { malha: m, atualizar: (t: number): void => void (tempo.value = t) };
}
function varais(obra: Obra): void {
  const c = obra.em();
  const { x0, x1 } = COMODOS.varal;
  for (const z of new Set(LENCOIS.map((l) => l.z))) c.cil(0.007, 0.007, x1 - x0, '#b9a8a0', (x0 + x1) / 2, 2.15, z, 'liso', [0, 0, Math.PI / 2]);
  for (const { x, z } of LENCOIS) for (let i = 0; i <= 3; i++) c.caixa(0.022, 0.09, 0.03, '#d8b98c', x + (i / 3 - 0.5) * (LARGURA_DO_LENCOL - 0.06), 2.13, z);
  // Cestos de roupa e pregadores esquecidos.
  for (const [x, z] of [[-9.2, 1.4], [-4.2, -9.8]] as const) {
    const k = obra.em(x, z);
    k.cil(0.3, 0.22, 0.32, '#dcc09a', 0, 0.17, 0, 'madeira');
    k.peca(new THREE.SphereGeometry(1, 14, 9).scale(0.27, 0.13, 0.27), BRANCO, 0, 0.33, 0, 'estofado');
  }
}

/** Relógio de pé que parou. Os ponteiros são feitos à parte: a hora é sorteada. */
function relogioGrande(obra: Obra): void {
  const c = obra.em(RELOGIO.pos.x, RELOGIO.pos.z, RELOGIO.giro);
  const pau = '#e7d3cf';
  c.caixa(0.68, 0.34, 0.44, pau, 0, 0.17, 0, 'madeira');
  c.caixa(0.5, 1.2, 0.34, pau, 0, 0.94, -0.02, 'madeira');
  c.caixa(0.34, 0.94, 0.02, '#8f7f94', 0, 0.94, 0.152);
  c.caixa(0.72, 0.74, 0.42, pau, 0, 1.88, 0, 'madeira');
  c.peca(new THREE.CylinderGeometry(0.36, 0.36, 0.42, 26, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), pau, 0, 2.24, 0, 'madeira');
  c.bola(0.07, OURO, 0, 2.65, 0);
  for (const [r, cor, z] of [[0.27, OURO, 0.212], [0.245, '#fbf6ee', 0.214]] as const) c.peca(new THREE.CylinderGeometry(r, r, 0.022, 44).rotateX(Math.PI / 2), cor, 0, 1.92, z);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.caixa(i % 3 ? 0.012 : 0.02, i % 3 ? 0.035 : 0.055, 0.006, '#4b3b52', Math.sin(a) * 0.205, 1.92 + Math.cos(a) * 0.205, 0.227, 'liso', [0, 0, -a]);
  }
  // Pêndulo parado fora do prumo.
  c.cil(0.008, 0.008, 0.66, OURO, 0.05, 1.05, 0.172, 'liso', [0, 0, 0.16]);
  c.cil(0.085, 0.085, 0.02, OURO, 0.105, 0.72, 0.176, 'liso', [Math.PI / 2, 0, 0]);
}

const ESTRELA = (r: number): THREE.Shape => {
  const f = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const [a, k] = [(i / 10) * Math.PI * 2, i % 2 ? r * 0.44 : r];
    if (i) f.lineTo(Math.sin(a) * k, Math.cos(a) * k);
    else f.moveTo(0, r);
  }
  return f;
};
/** Estrelas, gotas, luas e nuvenzinhas penduradas no céu por um fio, acima da cabeça de todo mundo. */
function pendurados(obra: Obra, rng: () => number): void {
  for (const nome of ['dormitorio', 'banho', 'varal'] as const) {
    const { x0, z0, x1, z1 } = COMODOS[nome];
    obra.dentroDe(null);
    const n = nome === 'varal' ? 16 : 26;
    for (let i = 0; i < n; i++) {
      const [x, z, y] = [x0 + 1 + ((i * 0.618) % 1) * (x1 - x0 - 2), z0 + 1 + ((i + 0.5) / n) * (z1 - z0 - 2), 2.35 + rng() * 1.5];
      const c = obra.em(x, z, rng() * 6.28);
      c.cil(0.004, 0.004, 11, '#d9c6d2', 0, y + 5.6, 0);
      const tipo = nome === 'banho' ? 3 : i % 3;
      if (tipo === 0) c.peca(new THREE.ExtrudeGeometry(ESTRELA(0.17), { depth: 0.045, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 1 }), '#f3d68a', 0, y, -0.02);
      if (tipo === 1) for (const [dx, dy, r] of [[0, 0.02, 0.14], [0.13, -0.03, 0.1], [-0.13, -0.02, 0.11]] as const) c.peca(new THREE.SphereGeometry(r, 9, 6), BRANCO, dx, y + dy, 0);
      if (tipo === 2) c.peca(new THREE.TorusGeometry(0.13, 0.035, 6, 14, Math.PI * 1.35).rotateZ(1.1), '#f0dca4', 0, y, 0);
      if (tipo === 3) {
        c.peca(new THREE.SphereGeometry(0.07, 9, 6), '#a9cfe8', 0, y, 0, 'vidro');
        c.peca(new THREE.ConeGeometry(0.062, 0.14, 8), '#a9cfe8', 0, y + 0.09, 0, 'vidro');
      }
    }
  }
}

/** Móbile do tamanho de uma sala, pendurado em nada. */
function mobile(): THREE.Group {
  const obra = criarObra();
  const c = obra.em();
  const corda = (x: number, y0: number, y1: number, z: number): void => c.cil(0.008, 0.008, y1 - y0, '#cbb9c6', x, (y0 + y1) / 2, z);
  corda(0, 4.6, 40, 0);
  for (const g of [0, Math.PI / 2]) obra.em(0, 0, g).cil(0.035, 0.035, 5.2, '#e6c9a0', 0, 4.6, 0, 'madeira', [0, 0, Math.PI / 2]);
  for (const [x, z, y, tipo] of [[2.5, 0, 3.1, 0], [-2.5, 0, 2.7, 1], [0, 2.5, 3.3, 1], [0, -2.5, 2.9, 0]] as const) {
    corda(x, y, 4.6, z);
    if (tipo) c.peca(new THREE.ExtrudeGeometry(ESTRELA(0.4), { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }), '#f5dc9a', x, y - 0.3, z - 0.06);
    else for (const [dx, dy, r] of [[0, 0, 0.3], [0.3, -0.06, 0.22], [-0.3, -0.05, 0.24], [0.1, 0.16, 0.2]] as const) c.bola(r, BRANCO, x + dx, y - 0.25 + dy, z, 'estofado');
  }
  const g = obra.construir();
  g.position.set(BERCO.x, 0, BERCO.z);
  return g;
}

export function* criarQuartos(): EmFatias<{ grupo: THREE.Group; atualizar(tempo: number): void }> {
  const grupo = new THREE.Group();
  const obra = criarObra();
  const rng = criarRng(808);
  paredes(obra);
  yield;
  pisos(obra);
  obra.dentroDe(limitesDe('dormitorio'));
  CAMAS.forEach(({ pos, giro }, i) => cama(obra.em(pos.x, pos.z, (giro * Math.PI) / 2), PASTEL[i % PASTEL.length]!, i === 5 ? 0 : 1 + i));
  yield;
  CABANAS.forEach(({ pos, giro }, i) => {
    obra.dentroDe(null);
    cabana(obra.em(pos.x, pos.z, (giro * Math.PI) / 2), ['#f3d9b8', '#d3def6', '#f3c9d6'][i]!);
  });
  yield;
  banheiro(obra);
  quartoDoBerco(obra);
  yield;
  obra.dentroDe(limitesDe('varal'));
  varais(obra);
  obra.dentroDe(limitesDe('corredor'));
  relogioGrande(obra);
  pendurados(obra, rng);
  obra.dentroDe(limitesDe('varal'));
  portaNaObra(obra.em(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z, Math.PI / 2), '#d9b42c', '#6d5320');
  obra.dentroDe(null);
  // Uma mesinha de cabeceira em cada um dos seis cantos; o despertador só está em três.
  for (const { x, z } of todosOsLugares) {
    const c = obra.em(x, z, rng() * 0.3 - 0.15);
    c.caixa(0.5, 0.05, 0.5, BRANCO, 0, 0.58, 0, 'madeira');
    c.caixa(0.44, 0.2, 0.44, '#efe0e4', 0, 0.45, 0, 'madeira');
    c.bola(0.022, OURO, 0, 0.45, 0.235);
    c.bola(0.022, OURO, 0, 0.45, -0.235);
    for (const a of [-0.19, 0.19]) for (const b of [-0.19, 0.19]) c.cil(0.02, 0.014, 0.36, BRANCO, a, 0.18, b);
  }
  yield;
  grupo.add(obra.construir());
  yield;
  const panos = lencois();
  const brinquedo = mobile();
  grupo.add(panos.malha, brinquedo);
  return {
    grupo,
    atualizar(tempo) {
      panos.atualizar(tempo);
      brinquedo.rotation.y = tempo * 0.09;
    },
  };
}

