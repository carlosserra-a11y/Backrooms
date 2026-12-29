import * as THREE from 'three';
import type { EmFatias } from '../../core/fatias';
import { criarRng } from '../../core/rng';
import { criarObra, type Canto } from '../../render/obra';
import { comMaterialDeVerdade } from '../dreamcore/cena-casas';
import { MONTAR, type Paleta } from '../dreamcore/cena-moveis';
import { ALTURA, CASA, COMODOS, GROSSURA, limitesDe, MOVEIS, PAREDES, REPETE, type NomeDoComodo, type Parede, type Vao } from './layout';

type Obra = ReturnType<typeof criarObra>;
const BRANCO = '#efe4d0';
const FACHADA = '#d9c7a0';
const TELHA = '#8d5a48';
const VENEZIANA = '#5f7a68';

/** Papel, piso e tecidos de cada cômodo: tudo um tom abaixo do que já foi. */
export const CORES_DO_COMODO: Record<NomeDoComodo, Paleta & { parede: string; piso: string }> = {
  sala: { parede: '#d9bd8c', piso: '#a5764e', madeira: '#7a4c2e', tecido: '#8c5a35', detalhe: '#b8803f' },
  hall: { parede: '#d6b98a', piso: '#a5764e', madeira: '#7a4c2e', tecido: '#8c5a35', detalhe: '#b8803f' },
  garagem: { parede: '#b9b09c', piso: '#8d877c', madeira: '#7d6a50', tecido: '#6f6a5c', detalhe: '#8a7a55' },
  jantar: { parede: '#d2a87c', piso: '#99683f', madeira: '#6d4327', tecido: '#7f8d5c', detalhe: '#b5623e' },
  corredor: { parede: '#cdb48c', piso: '#a5764e', madeira: '#7a4c2e', tecido: '#8c5a35', detalhe: '#b8803f' },
  crianca: { parede: '#b6c3bf', piso: '#b08a60', madeira: '#94683f', tecido: '#5f7f94', detalhe: '#c98a4a' },
  pais: { parede: '#c9a59c', piso: '#99683f', madeira: '#64402a', tecido: '#8a4f4c', detalhe: '#caa46a' },
};

/** Trechos cheios de uma parede: [de, até, base, topo]. */
function trechos({ de, ate, vaos }: Parede): [number, number, number, number][] {
  const saida: [number, number, number, number][] = [];
  let cursor = de;
  for (const v of [...vaos].sort((a, b) => a.em - b.em)) {
    const [a, b] = [v.em - v.largura / 2, v.em + v.largura / 2];
    saida.push([cursor, a, 0, ALTURA], [a, b, 0, v.base], [a, b, v.topo, ALTURA]);
    cursor = b;
  }
  saida.push([cursor, ate, 0, ALTURA]);
  return saida.filter(([a, b, y0, y1]) => b - a > 0.01 && y1 - y0 > 0.01);
}

/** Caixa em medidas da parede: `ao` corre ao longo dela, `fora` é a distância do plano (positiva para +x ou +z). */
type NaParede = (l: number, a: number, p: number, cor: string, ao: number, y: number, fora: number, balde?: Parameters<Canto['caixa']>[7]) => void;
const naParede = (c: Canto, { eixo, plano }: Parede): NaParede => (l, a, p, cor, ao, y, fora, balde) =>
  eixo === 'x' ? c.caixa(l, a, p, cor, ao, y, plano + fora, balde) : c.caixa(p, a, l, cor, plano + fora, y, ao, balde);

function ladoDeFora(c: Canto, p: Parede): void {
  const pos = naParede(c, p);
  const s = p.b === null ? 1 : -1;
  const g = GROSSURA / 2;
  for (const [a, b, y0, y1] of trechos(p)) pos(b - a, y1 - y0, g, FACHADA, (a + b) / 2, (y0 + y1) / 2, (s * g) / 2, 'fachada');
  pos(p.ate - p.de, 0.24, 0.05, '#8b8072', (p.de + p.ate) / 2, ALTURA - 0.12, s * (g + 0.02));
  for (const v of p.vaos) {
    const [meio, alto] = [(v.base + v.topo) / 2, v.topo - v.base];
    for (const l of [-1, 1]) pos(0.12, alto + 0.2, 0.05, BRANCO, v.em + l * (v.largura / 2 + 0.05), meio + 0.05, s * (g + 0.02));
    pos(v.largura + 0.3, 0.14, 0.07, BRANCO, v.em, v.topo + 0.07, s * (g + 0.03));
    if (v.tipo !== 'janela') continue;
    pos(v.largura + 0.34, 0.07, 0.17, BRANCO, v.em, v.base - 0.03, s * (g + 0.06));
    if (v.base > 1.4) continue;
    for (const l of [-1, 1]) {
      const x = v.em + l * (v.largura / 2 + 0.31);
      pos(0.36, alto + 0.06, 0.04, VENEZIANA, x, meio, s * (g + 0.03));
      for (let i = 1; i < 9; i++) pos(0.29, 0.022, 0.018, '#4d6656', x, v.base + (alto * i) / 9, s * (g + 0.058));
    }
  }
}

function caixilho(c: Canto, p: Parede, v: Vao): void {
  const pos = naParede(c, p);
  const [meio, alto] = [(v.base + v.topo) / 2, v.topo - v.base];
  for (const l of [-1, 1]) pos(0.06, alto, GROSSURA + 0.02, BRANCO, v.em + l * (v.largura / 2 - 0.03), meio, 0);
  for (const y of [v.base + 0.03, v.topo - 0.03]) pos(v.largura, 0.06, GROSSURA + 0.02, BRANCO, v.em, y, 0);
  if (v.tipo !== 'janela') return;
  if (v.aberta) {
    // Guilhotina levantada: as duas folhas juntas lá em cima e o vão livre embaixo.
    const y = v.topo - 0.17;
    for (const z of [-0.03, 0.03]) {
      for (const d of [-0.13, 0.13]) pos(v.largura - 0.08, 0.04, 0.035, BRANCO, v.em, y + d, z);
      pos(v.largura - 0.12, 0.24, 0.01, '#dfe9e2', v.em, y, z, 'vidro');
    }
    return;
  }
  pos(0.04, alto, 0.04, BRANCO, v.em, meio, 0);
  pos(v.largura, 0.04, 0.04, BRANCO, v.em, meio, 0);
  pos(v.largura - 0.1, alto - 0.1, 0.012, '#dfe9e2', v.em, meio, 0, 'vidro');
}

/** Folha de porta aberta e encostada na parede. */
function folha(c: Canto, cor: string): void {
  c.caixa(1.38, 2.18, 0.045, cor, 0, 1.12, 0, 'madeira');
  const claro = `#${new THREE.Color(cor).multiplyScalar(1.18).getHexString()}`;
  for (const [y, a] of [[0.55, 0.72], [1.55, 0.95]] as const) for (const x of [-0.33, 0.33]) c.caixa(0.46, a, 0.02, claro, x, y, 0.03, 'madeira');
  c.bola(0.035, '#b08d45', 0.58, 1.02, 0.06);
}

function telhado(c: Canto): void {
  const { x0, x1, z0, z1 } = CASA;
  const [meioX, meioZ] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const [larg, fundo, alto] = [x1 - x0, z1 - z0, 2.5];
  const ang = Math.atan(alto / (fundo / 2));
  const aba = fundo / 2 + 0.55;
  for (const s of [-1, 1]) {
    c.caixa(larg + 1.1, 0.13, aba / Math.cos(ang), TELHA, meioX, ALTURA + 0.1 + alto - (aba / 2) * Math.tan(ang), meioZ + (s * aba) / 2, 'telha', [s * ang, 0, 0]);
    // Calha.
    c.cil(0.06, 0.06, larg + 1.1, '#d8ccb4', meioX, ALTURA - 0.12, meioZ + s * (aba + 0.02), 'liso', [0, 0, Math.PI / 2]);
  }
  c.caixa(larg + 1.14, 0.12, 0.26, '#7a4a3b', meioX, ALTURA + alto + 0.2, meioZ);
  const empena = new THREE.Shape([[-fundo / 2, 0], [fundo / 2, 0], [0, alto]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const x of [x0, x1 - 0.12]) c.peca(new THREE.ExtrudeGeometry(empena, { depth: 0.12, bevelEnabled: false }).rotateY(Math.PI / 2), FACHADA, x, ALTURA, meioZ, 'fachada');
  c.caixa(larg - 0.05, 0.1, fundo - 0.05, '#c8b89a', meioX, ALTURA + 0.1, meioZ);
  // Frontão em cima da porta, com a janela redonda do sótão.
  const [w, h] = [5.2, 2.05];
  const bico = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)));
  c.peca(new THREE.ExtrudeGeometry(bico, { depth: 0.14, bevelEnabled: false }), FACHADA, 0, ALTURA - 0.02, z1 - 0.08, 'fachada');
  const a2 = Math.atan(h / (w / 2));
  for (const s of [-1, 1]) {
    // Dentro da casa a água do frontão para acima do forro; só na frente ela passa da empena.
    c.caixa((w / 2) / Math.cos(a2), 0.12, 3.2, TELHA, (s * w) / 4, ALTURA + 0.24 + h / 2, z1 - 1.5, 'telha', [0, 0, -s * a2]);
    c.caixa((w / 2 + 0.4) / Math.cos(a2), 0.13, 0.5, TELHA, (s * (w / 2 + 0.4)) / 2, ALTURA + 0.16 + h - ((w / 2 + 0.4) / 2) * Math.tan(a2), z1 + 0.3, 'telha', [0, 0, -s * a2]);
  }
  const roda: [number, number, number] = [Math.PI / 2, 0, 0];
  c.cil(0.47, 0.47, 0.1, BRANCO, 0, 3.72, z1 + 0.04, 'liso', roda);
  c.cil(0.38, 0.38, 0.12, '#17141a', 0, 3.72, z1 + 0.05, 'liso', roda);
  c.caixa(0.76, 0.04, 0.03, BRANCO, 0, 3.72, z1 + 0.12);
  c.caixa(0.04, 0.76, 0.03, BRANCO, 0, 3.72, z1 + 0.12);
  c.caixa(0.8, 2, 0.8, '#94604c', 6.2, ALTURA + 2, meioZ - 2.4, 'casca');
  c.caixa(0.94, 0.12, 0.94, '#6f4538', 6.2, ALTURA + 3.02, meioZ - 2.4);
}

function portao(c: Canto, aberto: boolean): void {
  const z = CASA.z1;
  if (aberto) {
    // Recolhido no trilho, embaixo do forro da garagem.
    for (let i = 0; i < 4; i++) c.caixa(4.3, 0.05, 0.56, '#cdbf9f', 6.5, 2.62, z - 0.5 - i * 0.6);
    for (const x of [4.35, 8.65]) c.caixa(0.04, 0.06, 2.7, '#8d8a80', x, 2.68, z - 1.4);
    return;
  }
  for (let i = 0; i < 4; i++) {
    c.caixa(4.36, 0.57, 0.05, '#cdbf9f', 6.5, 0.3 + i * 0.6, z - 0.05);
    for (let k = 0; k < 4; k++) c.caixa(0.92, 0.36, 0.02, '#bfb090', 4.88 + k * 1.08, 0.3 + i * 0.6, z - 0.015);
  }
  c.caixa(0.2, 0.05, 0.05, '#6a675e', 6.5, 0.42, z);
}

function varanda(c: Canto): void {
  const z = CASA.z1;
  c.caixa(3, 0.05, 1.5, '#b8ab98', 1.5, 0.025, z + 0.85);
  c.caixa(1.2, 0.02, 0.6, '#7c4a34', 1.5, 0.06, z + 0.5, 'estofado');
  c.caixa(3.1, 0.1, 1.6, TELHA, 1.5, 2.72, z + 0.75, 'telha', [0.2, 0, 0]);
  for (const x of [0.12, 2.88]) {
    c.caixa(0.11, 2.55, 0.11, BRANCO, x, 1.3, z + 1.4);
    c.caixa(0.17, 0.16, 0.17, BRANCO, x, 0.12, z + 1.4);
  }
  c.caixa(0.15, 0.22, 0.13, '#ffd08a', 2.5, 1.95, z + 0.17, 'brilho');
  c.caixa(0.2, 0.05, 0.18, '#39342c', 2.5, 2.09, z + 0.17);
}

/** Tudo o que se vê da rua. `fechada`: as outras casas, que são a mesma, sem nada dentro. */
function casca(obra: Obra, fechada: boolean): void {
  const c = obra.em();
  obra.dentroDe(null);
  for (const p of PAREDES) {
    if (p.a !== null && p.b !== null) continue;
    ladoDeFora(c, p);
    if (!fechada) continue;
    const s = p.b === null ? -1 : 1;
    const pos = naParede(c, p);
    for (const v of p.vaos) {
      if (v.tipo !== 'janela') continue;
      caixilho(c, p, v);
      pos(v.largura, v.topo - v.base, 0.02, '#1c1712', v.em, (v.base + v.topo) / 2, s * 0.2);
      for (const l of [-1, 1]) pos(v.largura * 0.3, v.topo - v.base, 0.04, '#a88f6c', v.em + l * v.largura * 0.34, (v.base + v.topo) / 2, s * 0.12, 'estofado');
    }
  }
  for (const x of [CASA.x0, CASA.x1]) for (const z of [CASA.z0, CASA.z1]) c.caixa(0.2, ALTURA, 0.2, BRANCO, x, ALTURA / 2, z);
  telhado(c);
  portao(c, !fechada);
  varanda(c);
}

/** A mesma casa, nove vezes, até sumir na névoa. */
export function vizinhanca(): THREE.Group {
  const obra = criarObra();
  casca(obra, true);
  const molde = obra.construir();
  const lugares: THREE.Matrix4[] = [];
  for (const n of [-2, -1, 1, 2]) lugares.push(new THREE.Matrix4().makeTranslation(n * REPETE, 0, 0));
  for (const n of [-2, -1, 0, 1, 2]) lugares.push(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(n * REPETE, 0, 26));
  const grupo = new THREE.Group();
  for (const m of molde.children as THREE.Mesh[]) {
    const varias = new THREE.InstancedMesh(m.geometry, m.material, lugares.length);
    lugares.forEach((matriz, i) => varias.setMatrixAt(i, matriz));
    varias.castShadow = m.castShadow;
    varias.receiveShadow = m.receiveShadow;
    varias.computeBoundingSphere();
    grupo.add(varias);
  }
  return grupo;
}

/** Portas fechadas das casas iguais; a da frente é outra peça, porque um dia ela abre. */
export function portasDosVizinhos(c: (x: number, z: number, giro: number) => Canto): void {
  for (const n of [-2, -1, 1, 2]) folha(c(n * REPETE + 1.5, 3.98, 0), '#6d4327');
  for (const n of [-2, -1, 1, 2]) folha(c(n * REPETE - 1.5, 22.02, Math.PI), '#6d4327');
}

function dentro(obra: Obra): void {
  const g = GROSSURA / 2;
  const c = obra.em();
  for (const p of PAREDES) {
    const pos = naParede(c, p);
    for (const [nome, s] of [[p.a, -1], [p.b, 1]] as const) {
      if (nome === null) continue;
      const cor = CORES_DO_COMODO[nome];
      const lisa = nome === 'garagem';
      obra.dentroDe(limitesDe(nome));
      for (const [a, b, y0, y1] of trechos(p)) {
        pos(b - a, y1 - y0, g, cor.parede, (a + b) / 2, (y0 + y1) / 2, (s * g) / 2, lisa ? 'liso' : 'parede');
        if (lisa || y1 - y0 < 0.3) continue;
        if (y0 === 0) pos(b - a, 0.13, 0.03, BRANCO, (a + b) / 2, 0.09, s * (g + 0.012));
        if (y1 === ALTURA) pos(b - a, 0.09, 0.05, BRANCO, (a + b) / 2, ALTURA - 0.05, s * (g + 0.02));
        // Lambri de madeira na sala de jantar.
        if (nome === 'jantar' && y0 === 0 && y1 > 0.8) {
          pos(b - a, 0.72, 0.024, '#8a5a36', (a + b) / 2, 0.5, s * (g + 0.01), 'madeira');
          pos(b - a, 0.05, 0.05, '#6d4327', (a + b) / 2, 0.88, s * (g + 0.02), 'madeira');
        }
      }
      for (const v of p.vaos) {
        const [meio, alto] = [(v.base + v.topo) / 2, v.topo - v.base];
        for (const l of [-1, 1]) pos(0.09, alto + 0.09, 0.035, BRANCO, v.em + l * (v.largura / 2 + 0.03), meio + 0.045, s * (g + 0.015));
        pos(v.largura + 0.16, 0.1, 0.035, BRANCO, v.em, v.topo + 0.05, s * (g + 0.015));
        if (v.tipo !== 'janela' || lisa) continue;
        pos(v.largura + 0.2, 0.045, 0.17, BRANCO, v.em, v.base - 0.01, s * (g + 0.06));
        // Cortina em gomos, presa dos lados.
        for (const l of [-1, 1]) for (let k = 0; k < 4; k++) pos(0.085, alto + 0.42, k % 2 ? 0.05 : 0.085, cor.tecido, v.em + l * (v.largura / 2 + 0.17 - k * 0.075), meio - 0.05, s * (g + 0.075), 'estofado');
        pos(v.largura + 0.6, 0.03, 0.03, '#8d6b3a', v.em, v.topo + 0.17, s * (g + 0.08), 'madeira');
      }
    }
    obra.dentroDe(null);
    for (const v of p.vaos) if (v.tipo !== 'portao') caixilho(c, p, v);
  }
  for (const nome of Object.keys(COMODOS) as NomeDoComodo[]) {
    const { x0, z0, x1, z1 } = COMODOS[nome];
    const [l, f, x, z] = [x1 - x0, z1 - z0, (x0 + x1) / 2, (z0 + z1) / 2];
    obra.dentroDe(limitesDe(nome));
    c.caixa(l, 0.03, f, CORES_DO_COMODO[nome].piso, x, 0.012, z, nome === 'garagem' ? 'liso' : 'piso');
    c.caixa(l, 0.05, f, '#e6dac2', x, ALTURA + 0.025, z);
  }
}

function mobilia(obra: Obra): void {
  const rng = criarRng(606);
  for (const m of MOVEIS) {
    if (m.tipo === 'planta') {
      // A folhagem do vaso é de árvore de verdade: vem com as da rua.
      const c = obra.em(m.x, m.z, 0, 0.03);
      c.cil(0.21, 0.15, 0.4, '#a5603f', 0, 0.2, 0);
      c.cil(0.19, 0.19, 0.02, '#2f2118', 0, 0.39, 0);
      continue;
    }
    const cor = CORES_DO_COMODO[m.comodo];
    obra.dentroDe(limitesDe(m.comodo));
    MONTAR[m.tipo](comMaterialDeVerdade(obra.em(m.x, m.z, m.giro, 0.03), cor), m.l, m.p, cor, rng);
  }
  // Folhas das portas de dentro, abertas contra a parede.
  obra.dentroDe(limitesDe('crianca'));
  folha(obra.em(0.02, -3.65, Math.PI, 0.03), '#b9a584');
  obra.dentroDe(limitesDe('pais'));
  folha(obra.em(5.52, -3.65, Math.PI, 0.03), '#b9a584');
  obra.dentroDe(limitesDe('garagem'));
  folha(obra.em(3.16, 2, Math.PI / 2, 0.03), '#b9a584');
  // As duas portas de fora, escancaradas contra a fachada.
  obra.dentroDe(null);
  folha(obra.em(3.02, 4.2, 0, 0.03), '#6d4327');
  folha(obra.em(-3, -8.2, Math.PI, 0.03), '#6d4327');
}

export function* construirCasa(): EmFatias<THREE.Group> {
  const grupo = new THREE.Group();
  const obra = criarObra();
  casca(obra, false);
  yield;
  dentro(obra);
  yield;
  mobilia(obra);
  yield;
  grupo.add(obra.construir());
  return grupo;
}
