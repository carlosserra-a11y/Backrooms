import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dist, type Vec2 } from '../../core/math';
import { azulejo, METROS_DO_AZULEJO } from '../../render/azulejo';
import { iluminarPorMapa, type AjusteDaLuz } from '../../render/desgaste';
import { criarMapaDeLuz } from '../../render/fluorescente';
import { fosco, projetarUv } from '../../render/malhas';
import { comReflexoDaAgua, criarAgua, NIVEL, TETO, type Fonte } from './agua';
import { ALTO_DO_SUL, azulejosDaAmpliacao, claraboia } from './cena-ampliacao';
import { ALTO, ARCADA, chaoEm, ESPIRAL, FUNDO, letraEm, LIMITES, MAPA, MURETAS, QUADRADO, quadrados, raioDoPilar, RASO, SUL, TANQUE_AREA } from './layout';
import type { Andar3 } from './regras';

const [COLUNAS, LINHAS] = [MAPA[0].length, MAPA.length];
const [X0, Z0] = [LIMITES.minX, LIMITES.minZ];
/** O jardim aquático: dois salões sem teto à vista, onde é sempre noite. */
export const CEU = 6;
export const noJardim = (p: Vec2): boolean => Math.abs(p.x) > 12 && Math.abs(p.x) < 21 && p.z > -8 && p.z < 2;

/** Luz de piscina: branca esverdeada no salão, azul no jardim, verde-escura no salão de colunas e nos túneis. */
export const AJUSTE: AjusteDaLuz = {
  teto: TETO,
  fundo: true,
  tom: 'mix(mix(vec3(0.86, 1.0, 0.95), vec3(0.3, 0.85, 1.0), smoothstep(10.0, 12.5, abs(vLuzPonto.x)) * step(abs(vLuzPonto.x), 20.9) * step(-8.0, vLuzPonto.z) * step(vLuzPonto.z, 2.0)), vec3(0.6, 0.98, 0.88), max(smoothstep(-21.0, -23.0, vLuzPonto.x), smoothstep(8.0, 10.0, abs(vLuzPonto.x)) * step(abs(vLuzPonto.x), 22.0) * step(24.0, vLuzPonto.z)))',
  minimo: 'vec3(0.04, 0.062, 0.066)',
};

const BRANCO = new THREE.Color('#e9eee6');
const PISO = new THREE.Color('#cfdad2');
const AGUA = new THREE.Color('#9fd3cb');
const FAIXA = new THREE.Color('#2f7f93');
const ESCURO = new THREE.Color('#5f9a9c');
const GESSO = new THREE.Color('#dfe6df');

type P3 = readonly [number, number, number];

function criarFolha() {
  const [pos, nor, uvs, cor]: number[][] = [[], [], [], []] as unknown as number[][];
  /** Retângulo que sai de `a` pelos lados `u` e `w`; a frente é u × w. */
  function quadra(a: P3, u: P3, w: P3, c: THREE.Color): void {
    const n = new THREE.Vector3(...u).cross(new THREE.Vector3(...w)).normalize();
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) {
      const p = [0, 1, 2].map((k) => a[k]! + u[k]! * s + w[k]! * t) as [number, number, number];
      pos!.push(...p);
      nor!.push(n.x, n.y, n.z);
      cor!.push(c.r, c.g, c.b);
      const m = METROS_DO_AZULEJO;
      if (Math.abs(n.y) > 0.5) uvs!.push(p[0] / m, p[2] / m);
      else uvs!.push((Math.abs(n.x) > Math.abs(n.z) ? p[2] : p[0]) / m, p[1] / m);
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
type Folha = ReturnType<typeof criarFolha>;

/** Vão em arco: coluna e linha onde começa, largura em quadrados e se a passagem é ao longo de x. */
interface Vao { c: number; l: number; largo: 1 | 2; emX: boolean }
const VAOS: readonly Vao[] = [11, 22].flatMap((c): Vao[] => [
  { c, l: 4, largo: 1, emX: true }, { c, l: 9, largo: 2, emX: true }, { c, l: 15, largo: 1, emX: true }, { c, l: 18, largo: 1, emX: true },
]).concat([6, 27].flatMap((c): Vao[] => [{ c, l: 5, largo: 1, emX: true }, { c, l: 9, largo: 2, emX: true }, { c, l: 15, largo: 1, emX: true }]), [{ c: 16, l: 21, largo: 2, emX: false }], [8, 24].flatMap((c): Vao[] => [{ c, l: 6, largo: 2, emX: false }, { c, l: 12, largo: 2, emX: false }]));
const noVao = (c: number, l: number): boolean => VAOS.some((v) => c >= v.c && l >= v.l && c < v.c + (v.emX ? 1 : v.largo) && l < v.l + (v.emX ? v.largo : 1));

const parede = (c: number, l: number): boolean => letraEm(c, l) === '#';
const canto = (i: number): number => X0 + i * QUADRADO;
const cantoZ = (i: number): number => Z0 + i * QUADRADO;
const meioDe = (c: number, l: number): Vec2 => ({ x: canto(c) + 1, z: cantoZ(l) + 1 });
/** Os túneis redondos têm casca própria. */
const noTunel = (c: number, l: number): boolean => (l === 24 || l === 25) && ((c >= 6 && c <= 12) || (c >= 21 && c <= 27));
const alturaDoTeto = (p: Vec2): number => (noJardim(p) ? CEU : p.z > 22 && Math.abs(p.x) < 8 ? ALTO_DO_SUL : TETO);
const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/** Bloco maciço com um arco recortado, da face do chão até o teto. */
function arco(largura: number, fundo: number, imposta: number, flecha: number, topo: number): THREE.BufferGeometry {
  const m = largura / 2;
  const s = new THREE.Shape();
  s.moveTo(-m, topo);
  s.lineTo(-m, imposta);
  for (let i = 1; i <= 24; i++) {
    const a = Math.PI * (1 - i / 24);
    s.lineTo(Math.cos(a) * m, imposta + Math.sin(a) * flecha);
  }
  s.lineTo(m, topo);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: fundo, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -fundo / 2);
}

function pintada(g: THREE.BufferGeometry, c: THREE.Color): THREE.BufferGeometry {
  const pronta = g.index ? g.toNonIndexed() : g;
  const total = pronta.getAttribute('position').count;
  pronta.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: total }, () => [c.r, c.g, c.b]).flat(), 3));
  return pronta;
}

function arcos(): THREE.BufferGeometry[] {
  const pecas = VAOS.map(({ c, l, largo, emX }) => {
    const g = arco(largo * QUADRADO, QUADRADO, largo === 2 ? 1.45 : 1.9, largo === 2 ? 1.85 : 1, CEU + 0.1);
    const [x, z] = emX ? [canto(c) + 1, cantoZ(l) + largo] : [canto(c) + largo, cantoZ(l) + 1];
    return (emX ? g.rotateY(Math.PI / 2) : g).translate(x, 0, z);
  });
  // A arcada do sul: cinco arcos sobre quatro pilares.
  const { xs, z } = ARCADA;
  const beiras = [-10, ...xs.flatMap((x) => [x - 0.25, x + 0.25]), 10];
  for (let i = 0; i < beiras.length; i += 2) {
    const [a, b] = [beiras[i]!, beiras[i + 1]!];
    pecas.push(arco(b - a, QUADRADO, 1.9, 1.5, TETO + 0.1).translate((a + b) / 2, 0, z));
  }
  for (const g of pecas) projetarUv(g, METROS_DO_AZULEJO);
  return pecas.map((g) => pintada(g, BRANCO));
}

function salas(f: Folha, gesso: Folha): void {
  for (let l = 0; l < LINHAS; l++) {
    for (let c = 0; c < COLUNAS; c++) {
      if (parede(c, l) || noTunel(c, l)) continue;
      const letra = letraEm(c, l);
      const [x0, z0, x1, z1] = [canto(c), cantoZ(l), canto(c + 1), cantoZ(l + 1)];
      const centro = meioDe(c, l);
      const y = letra === 'T' || letra === 'e' ? 0 : c >= 13 && c <= 20 && l > 22 ? RASO : chaoEm(centro);
      const alto = alturaDoTeto(centro);
      if (letra !== 'T' && letra !== 'e') f.chao(x0, z0, x1, z1, y, y < 0 ? AGUA : PISO);
      if (alto !== CEU || !noJardim(centro)) if (!noVao(c, l)) gesso.teto(x0, z0, x1, z1, alto, GESSO);
      for (const [dx, dz] of LADOS) {
        const plano = dx > 0 ? x1 : dx < 0 ? x0 : dz > 0 ? z1 : z0;
        const [de, ate] = dx ? [z0, z1] : [x0, x1];
        const outra = letraEm(c + dx, l + dz);
        if (letra === 'A') {
          // A plataforma: parede só acima dela, e a face da frente até o fundo da água.
          if (outra === '#') f.parede(-dx, -dz, plano, de, ate, y, alto, BRANCO);
          else if (outra !== 'A' && outra !== 'e') f.parede(dx, dz, plano, de, ate, RASO, y, BRANCO);
        } else if (outra === '#') {
          // Barra azul na altura dos olhos de uma criança, como em toda piscina antiga.
          f.parede(-dx, -dz, plano, de, ate, y, 0.9, y < 0 ? AGUA : BRANCO);
          f.parede(-dx, -dz, plano, de, ate, 0.9, 1.05, FAIXA);
          f.parede(-dx, -dz, plano, de, ate, 1.05, alto, BRANCO);
        } else if (y < 0 && outra !== 'T' && chaoEm(meioDe(c + dx, l + dz)) === 0) {
          f.parede(-dx, -dz, plano, de, ate, y, 0, FAIXA);
          // Borda de peças azuis no piso seco.
          const faixa = (d: number, i: number, j: number): [number, number] => (d > 0 ? [j, j + 0.3] : d < 0 ? [i - 0.3, i] : [i, j]);
          const [[bx0, bx1], [bz0, bz1]] = [faixa(dx, x0, x1), faixa(dz, z0, z1)];
          f.bloco(bx0, 0, bz0, bx1, 0.02, bz1, FAIXA);
        }
      }
    }
  }
}

/** O tanque: rampa ao sul, fundo escuro e a escada que sobe até a saída. */
function tanque(f: Folha): void {
  const { minX, maxX, minZ, maxZ, rampa, escada, topo } = TANQUE_AREA;
  const l = maxX - minX;
  f.quadra([minX, FUNDO, rampa], [0, RASO - FUNDO, maxZ - rampa], [l, 0, 0], ESCURO);
  f.chao(minX, escada, maxX, rampa, FUNDO, ESCURO);
  const degraus = 9;
  const [piso, espelho] = [(escada - topo) / degraus, -FUNDO / degraus];
  for (let i = 0; i < degraus; i++) {
    const z = escada - i * piso;
    f.parede(0, 1, z, minX, maxX, FUNDO + i * espelho, FUNDO + (i + 1) * espelho, FAIXA);
    f.chao(minX, z - piso, maxX, z, FUNDO + (i + 1) * espelho, AGUA);
  }
  f.chao(minX, minZ, maxX, topo, 0, PISO);
  f.parede(1, 0, minX, minZ, maxZ, FUNDO, 0, ESCURO);
  f.parede(-1, 0, maxX, minZ, maxZ, FUNDO, 0, ESCURO);
  // Sob o piso seco, dos dois lados da passagem.
  for (const [a, b] of [[minX, -2], [2, maxX]] as const) f.parede(0, -1, maxZ, a, b, RASO, 0, FAIXA);
  for (const m of MURETAS) f.bloco(m.minX, 0, m.minZ, m.maxX, m.altura, m.maxZ, BRANCO, FAIXA);
  // Soleiras rente à água: separam as metades da piscina e o tanque.
  f.bloco(-0.08, RASO, maxZ, 0.08, NIVEL + 0.03, 4, FAIXA);
  f.bloco(-2, RASO, maxZ, 2, NIVEL + 0.03, maxZ + 0.16, FAIXA);
  // E as que separam a água do sul.
  for (const [a, b] of [[-32, -22], [22, 32]] as const) f.bloco(a, RASO, SUL - 0.08, b, NIVEL + 0.03, SUL + 0.08, FAIXA);
  // Escada reta da plataforma dos tobogãs.
  const subida = 11;
  for (let i = 0; i < subida; i++) {
    const fundo = (ALTO.pe - ALTO.alto) / subida;
    const z = ALTO.pe - i * fundo;
    f.bloco(22, RASO, z - fundo, 24, ((i + 0.7) * ALTO.altura) / subida, z, BRANCO, i % 2 ? PISO : AGUA);
  }
  for (const x of ARCADA.xs) f.bloco(x - 0.25, 0, ARCADA.z - 1, x + 0.25, 1.95, ARCADA.z + 1, BRANCO);
}

function pilares(): THREE.BufferGeometry[] {
  return quadrados('P')
    .filter((q) => !noJardim(q.centro))
    .flatMap(({ centro: { x, z } }) => {
      const y = chaoEm({ x, z });
      const r = raioDoPilar({ x, z });
      const fuste = new THREE.CylinderGeometry(r, r, TETO - y, 32, 1, true).translate(x, (TETO + y) / 2, z);
      const uv = fuste.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (r > 0.5 ? 3 : 2), (uv.getY(i) * (TETO - y)) / METROS_DO_AZULEJO);
      // No salão oeste as colunas são lisas, do fundo da água até o teto.
      if (r > 0.5) return [pintada(fuste, BRANCO)];
      return [
        pintada(fuste, BRANCO),
        pintada(new THREE.CylinderGeometry(0.44, 0.44, 0.3, 24).translate(x, y + 0.15, z), FAIXA),
        pintada(new THREE.CylinderGeometry(0.72, 0.4, 0.45, 24).translate(x, TETO - 0.22, z), BRANCO),
      ];
    });
}

type Tipo = 'painel' | 'tanque' | 'claraboia' | 'asa' | 'cogumelo' | 'oculta' | 'tunel';
interface Lampada extends Vec2 { tipo: Tipo }
const COM_VIDRO: ReadonlySet<Tipo> = new Set(['painel', 'tanque', 'asa', 'claraboia']);
/** Chapéus acesos do jardim; os dois maiores crescem em volta dos pilares. */
export const COGUMELOS: readonly (Vec2 & { altura: number; raio: number })[] = [-1, 1].flatMap((s) => [
  { x: s * 15, z: 1, altura: 3.1, raio: 1.9 },
  { x: s * 19.1, z: -6.9, altura: 2.2, raio: 1.15 },
  { x: s * 19.4, z: -4.9, altura: 1.25, raio: 0.6 },
  { x: s * 12.6, z: -7.3, altura: 1.5, raio: 0.7 },
  { x: s * 19.3, z: 1.3, altura: 1.7, raio: 0.85 },
]);
/** Painéis numa malha regular (8 x 4 m): o reflexo da água conta com isto. */
const LAMPADAS: readonly Lampada[] = [
  ...[-16, -8, 0, 8, 16].flatMap((x) =>
    Array.from({ length: 10 }, (_, i) => -18 + i * 4).flatMap((z): Lampada[] => {
      const [c, l] = [Math.floor((x - X0) / QUADRADO), Math.floor((z - 0.1 - Z0) / QUADRADO)];
      if (parede(c, l) || noVao(c, l) || noJardim({ x, z })) return [];
      return [{ x, z, tipo: x === 0 && z < -8 ? 'tanque' : 'painel' }];
    }),
  ),
  // Nas alas, um vão de luz a cada 8 m; no salão de colunas ele é largo como uma claraboia.
  ...[-14, -6, 2, 10, 18, 26].flatMap((z): Lampada[] => [{ x: -27, z, tipo: 'claraboia' }, { x: 27, z, tipo: 'asa' }]),
  { x: ESPIRAL.x, z: ESPIRAL.z, tipo: 'oculta' },
  ...[-15, 15].map((x): Lampada => ({ x, z: 28, tipo: 'tunel' })),
  ...COGUMELOS.filter((c) => c.raio > 1).map(({ x, z, raio }): Lampada => ({ x: x - Math.sign(x) * raio * 0.45, z: z - Math.sign(z) * raio * 0.45, tipo: 'cogumelo' })),
];

/** Força de cada tipo quando não há perigo. */
const FORCA: Partial<Record<Tipo, number>> = { cogumelo: 0.85, claraboia: 1.15, asa: 1.35, oculta: 2, tunel: 0.3 };
const OCULTA = LAMPADAS.findIndex((l) => l.tipo === 'oculta');
const DOS_PAINEIS = LAMPADAS.flatMap((l, i) => (COM_VIDRO.has(l.tipo) ? [i] : []));

function abertoParaLuz(x: number, z: number): boolean {
  const l = letraEm(Math.floor((x - X0) / QUADRADO), Math.floor((z - Z0) / QUADRADO));
  if (l === '#') return false;
  if (l !== 'P') return true;
  const [cx, cz] = [Math.floor(x / 2) * 2 + 1, Math.floor(z / 2) * 2 + 1];
  return Math.hypot(x - cx, z - cz) > raioDoPilar({ x: cx, z: cz }) - 0.02;
}

/** Céu de dentro: preto azulado com estrelas e uma lua que não devia caber aqui. */
function noite(): THREE.Object3D[] {
  const ceu = new THREE.BufferGeometry();
  const p: number[] = [];
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-20, -12] : [12, 20];
    for (const [x, z] of [[a, -8], [b, -8], [b, 2], [a, -8], [b, 2], [a, 2]] as const) p.push(x!, CEU, z!);
  }
  ceu.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const estrelas: number[] = [];
  for (let i = 0; i < 260; i++) {
    const r = (k: number): number => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return s - Math.floor(s); };
    estrelas.push((i % 2 ? 1 : -1) * (12.1 + r(1) * 7.8), CEU - 0.05 - r(2) * 0.2, -7.9 + r(3) * 9.8);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(estrelas, 3));
  const luas = [-1, 1].map((s) => {
    const lua = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.25, 1.3), fog: false }));
    lua.position.set(s * 17, CEU - 0.08, -4.6);
    return lua;
  });
  return [
    new THREE.Mesh(ceu, new THREE.MeshBasicMaterial({ color: '#04091a', side: THREE.DoubleSide, fog: false })),
    new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfe6ff', size: 0.045, fog: false })),
    ...luas,
  ];
}

const VISTA_DO_ESCURO = 12;
/** Perto dele as lâmpadas baixam em degraus: o aviso que se vê sem ouvir nada. */
const abafar = (l: Vec2, ele: Vec2 | null, caca: boolean): number =>
  ele ? 1 - Math.round(Math.max(0, 1 - dist(l, ele) / VISTA_DO_ESCURO) * (caca ? 4 : 2)) * 0.2 : 1;

export function* criarArquitetura() {
  const grupo = new THREE.Group();
  const [f, gesso] = [criarFolha(), criarFolha()];
  salas(f, gesso);
  yield;
  tanque(f);
  const juntas = mergeGeometries([f.geometria(), ...arcos(), ...pilares(), ...azulejosDaAmpliacao()].map((g) => {
    for (const nome of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(nome)) g.deleteAttribute(nome);
    return g;
  }), false);
  if (!juntas) throw new Error('Não consegui juntar as peças da piscina.');
  yield;
  const mapa = yield* criarMapaDeLuz({ min: X0, lado: COLUNAS * QUADRADO, porMetro: 3, aberto: abertoParaLuz, claraboia: [0, 0, 0, 0] }, LAMPADAS, () => 0.5);
  yield;
  const ladrilho = comReflexoDaAgua(iluminarPorMapa(azulejo({ envMapIntensity: 0.55 }), mapa.luz, AJUSTE));
  const reboco = comReflexoDaAgua(iluminarPorMapa(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), mapa.luz, AJUSTE));
  // Presa a um material, a textura do mapa é liberada junto com a cena.
  Object.assign(reboco, { mapaDaLuz: mapa.luz.mapaDaLuz.value });
  yield;
  const paineis = LAMPADAS.filter((l) => COM_VIDRO.has(l.tipo));
  const moldura = new THREE.InstancedMesh(new THREE.BoxGeometry(1.36, 0.05, 1.36), iluminarPorMapa(fosco('#c3cfc9', { roughness: 0.4 }), mapa.luz, AJUSTE), paineis.length);
  const vidros = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.2, 1.2).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial(), paineis.length);
  const lugar = new THREE.Matrix4();
  paineis.forEach((l, i) => {
    const [sx, sz] = l.tipo === 'claraboia' ? [1.5, 2.6] : [1, 1];
    moldura.setMatrixAt(i, lugar.makeScale(sx, 1, sz).setPosition(l.x, TETO - 0.015, l.z));
    vidros.setMatrixAt(i, lugar.makeScale(sx, 1, sz).setPosition(l.x, TETO - 0.045, l.z));
    vidros.setColorAt(i, new THREE.Color(1, 1, 1));
  });
  const agua = criarAgua(mapa.luz);
  const redonda = claraboia();
  grupo.add(new THREE.Mesh(juntas, ladrilho), new THREE.Mesh(gesso.geometria(), reboco), moldura, vidros, agua.grupo, ...redonda.pecas, ...noite());

  // Fora do grupo: esconder a piscina não pode mudar a conta de luzes da cena.
  const ambiente = new THREE.HemisphereLight('#bfe6e0', '#6f9a98', 0.7);
  const perto = new THREE.PointLight('#e4fff8', 0, 8, 2);
  const brilhos = new Float32Array(LAMPADAS.length).fill(1);
  const cor = new THREE.Color();
  let primeira = true;
  /** Com ele caçando, a piscina inteira cai a meia-luz: dá para fugir, mas não para se sentir bem. */
  let geral = 1;
  let luzAqui = 0.5;
  /** No bote, o escuro fecha em volta de quem foi pego. */
  let susto: Vec2 | null = null;

  function acender(andar: Andar3): void {
    const { modo, pos } = andar.entidade;
    geral = susto ? 0.14 : modo === 'perseguindo' ? 0.6 : 1;
    const ele = susto ?? (modo === 'ausente' || modo === 'vencida' ? null : pos);
    LAMPADAS.forEach((l, i) => {
      const cheio = l.tipo === 'tanque' && !andar.resolvido ? 0.4 : FORCA[l.tipo] ?? 1;
      const alvo = cheio * geral * (l.tipo === 'cogumelo' || l.tipo === 'tunel' ? 1 : abafar(l, ele, susto !== null || modo === 'perseguindo'));
      const falta = alvo - brilhos[i]!;
      // Escorrega em degraus: baixa e volta, nunca pisca.
      brilhos[i] = primeira || susto || Math.abs(falta) < 0.041 ? alvo : brilhos[i]! + Math.sign(falta) * 0.04;
    });
    primeira = false;
    susto = null;
    if (!mapa.compor(brilhos)) return;
    redonda.acender(brilhos[OCULTA]! / FORCA.oculta!);
    paineis.forEach((_, i) => vidros.setColorAt(i, cor.setRGB(1.35, 1.55, 1.48).multiplyScalar(0.03 + brilhos[DOS_PAINEIS[i]!]!)));
    vidros.instanceColor!.needsUpdate = true;
  }

  return {
    grupo,
    luzes: [ambiente, perto] as const,
    luz: mapa.luz,
    agua,
    luzNoJogador: () => luzAqui,
    assustar: (onde: Vec2): void => void (susto = { x: onde.x, z: onde.z }),
    atualizar(dt: number, tempo: number, andar: Andar3, fontes: readonly Fonte[]): void {
      const { x, z } = andar.jogador.pos;
      const fundos = x > 100;
      grupo.visible = !fundos;
      acender(andar);
      agua.atualizar(dt, tempo, andar.secos, fontes);
      const alvo = fundos ? 1 : mapa.luzEm(x, z);
      luzAqui += (alvo - luzAqui) * Math.min(1, dt * 5);
      ambiente.intensity = fundos ? 0.9 : 0.1 + 0.55 * Math.min(1, luzAqui);
      let [melhor, menor] = [-1, 36];
      paineis.forEach((l, i) => {
        const d = (l.x - x) ** 2 + (l.z - z) ** 2;
        if (d < menor) [melhor, menor] = [i, d];
      });
      const l = paineis[melhor];
      const certa = l && perto.position.x === l.x && perto.position.z === l.z;
      perto.intensity += ((certa ? 2.4 * brilhos[DOS_PAINEIS[melhor]!]! : 0) - perto.intensity) * Math.min(1, dt * 6);
      if (l && !certa && perto.intensity < 0.05) perto.position.set(l.x, TETO - 0.4, l.z);
    },
  };
}
