import * as THREE from 'three';
import { criarRng } from '../core/rng';
import { acabado } from './superficies';

/**
 * Árvores crescidas por regra, galho por galho: raiz que abre no chão, tronco torto, pernadas que
 * sobem para a luz, raminhos e, em cada raminho, um cacho de flores ou folhas pintado de verdade.
 * Um bosque inteiro custa duas malhas: a madeira e a folhagem.
 */

/** Os quatro cachos do atlas de folhagem. */
export type Folha = 'cerejeira' | 'jacaranda' | 'verde' | 'bordo';
const FOLHAS: readonly Folha[] = ['cerejeira', 'jacaranda', 'verde', 'bordo'];

export interface Especie {
  /** Sem folha é árvore seca. */
  folha: Folha | null;
  casca: string;
  /** Altura até a primeira forquilha e raio do pé, em metros, para tamanho 1. */
  tronco: number;
  raio: number;
  pernadas: number;
  /** Quanto as pernadas abrem (0 = em pé, 1 = deitadas) e quanto voltam para a luz. */
  abre: number;
  sobe: number;
  /** Quanto os raminhos pendem. */
  pende: number;
  /** Quanto o tronco e os galhos entortam. */
  torto: number;
  /** Largura de cada cacho, em metros, e quantos por raminho. */
  cacho: number;
  cachos: number;
}

export const ESPECIES = {
  cerejeira: { folha: 'cerejeira', casca: '#a08a80', tronco: 1.7, raio: 0.2, pernadas: 5, abre: 0.78, sobe: 0.1, pende: 0.3, torto: 1.1, cacho: 0.62, cachos: 4 },
  jacaranda: { folha: 'jacaranda', casca: '#b0a08e', tronco: 2.2, raio: 0.19, pernadas: 4, abre: 0.62, sobe: 0.16, pende: 0.12, torto: 0.8, cacho: 0.66, cachos: 4 },
  olmo: { folha: 'verde', casca: '#9b8c78', tronco: 2.1, raio: 0.23, pernadas: 5, abre: 0.6, sobe: 0.14, pende: 0.2, torto: 0.7, cacho: 0.68, cachos: 4 },
  bordo: { folha: 'bordo', casca: '#a3927f', tronco: 1.9, raio: 0.19, pernadas: 5, abre: 0.66, sobe: 0.2, pende: 0.1, torto: 0.7, cacho: 0.64, cachos: 4 },
  seca: { folha: null, casca: '#efeae2', tronco: 1.8, raio: 0.17, pernadas: 5, abre: 0.7, sobe: 0.05, pende: -0.05, torto: 1.9, cacho: 0, cachos: 0 },
} as const satisfies Record<string, Especie>;
export type NomeDaEspecie = keyof typeof ESPECIES;

export interface Pe {
  x: number;
  z: number;
  tamanho: number;
  especie: NomeDaEspecie;
  y?: number;
}

interface Galho {
  pontos: THREE.Vector3[];
  raios: number[];
  lados: number;
  tronco: boolean;
}
interface Cacho {
  pos: THREE.Vector3;
  rumo: THREE.Vector3;
  lado: number;
}

const CIMA = new THREE.Vector3(0, 1, 0);
const solto = (rng: () => number, forca: number): THREE.Vector3 => new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).multiplyScalar(2 * forca);

/** Um galho que avança aos passos, corrigindo o rumo: é daí que vem a curva natural. */
function esticar(rng: () => number, de: THREE.Vector3, rumo: THREE.Vector3, longo: number, passos: number, r0: number, r1: number, torto: number, puxa: number): Omit<Galho, 'lados' | 'tronco'> {
  const pontos = [de.clone()];
  const raios = [r0];
  const d = rumo.clone().normalize();
  const p = de.clone();
  for (let i = 1; i <= passos; i++) {
    d.add(solto(rng, torto * 0.2)).addScaledVector(CIMA, puxa).normalize();
    p.addScaledVector(d, longo / passos);
    pontos.push(p.clone());
    raios.push(r0 + (r1 - r0) * (i / passos) ** 0.8);
  }
  return { pontos, raios };
}

const entre = (g: Pick<Galho, 'pontos' | 'raios'>, t: number): { p: THREE.Vector3; d: THREE.Vector3; r: number } => {
  const k = Math.min(g.pontos.length - 1.001, t * (g.pontos.length - 1));
  const i = Math.floor(k);
  const [a, b] = [g.pontos[i]!, g.pontos[i + 1]!];
  return { p: a.clone().lerp(b, k - i), d: b.clone().sub(a).normalize(), r: g.raios[i]! + (g.raios[i + 1]! - g.raios[i]!) * (k - i) };
};

/** Abre um rumo para o lado: `quanto` em radianos, em volta do galho pai. */
function abrir(d: THREE.Vector3, volta: number, quanto: number): THREE.Vector3 {
  const lado = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : CIMA).normalize();
  return d.clone().applyAxisAngle(lado, quanto).applyAxisAngle(d, volta);
}

function crescer(rng: () => number, e: Especie, t: number): { galhos: Galho[]; cachos: Cacho[]; centro: THREE.Vector3 } {
  const galhos: Galho[] = [];
  const cachos: Cacho[] = [];
  const alto = e.tronco * t * (0.92 + rng() * 0.2);
  const tomba = rng() * Math.PI * 2;
  const tronco = { ...esticar(rng, new THREE.Vector3(0, -0.06, 0), new THREE.Vector3(Math.cos(tomba) * 0.1 * e.torto, 1, Math.sin(tomba) * 0.1 * e.torto), alto, 8, e.raio * t, e.raio * t * 0.66, e.torto * 0.34, 0.1), lados: 14, tronco: true };
  galhos.push(tronco);
  const inicio = rng() * Math.PI * 2;
  for (let i = 0; i < e.pernadas; i++) {
    // Uma pernada continua o tronco; as outras saem em espiral, cada uma da sua altura.
    const lider = i === e.pernadas - 1;
    const de = entre(tronco, lider ? 0.985 : 0.76 + (i / e.pernadas) * 0.24);
    const volta = inicio + i * 2.4 + (rng() - 0.5) * 0.5;
    const angulo = lider ? 0.18 : e.abre * (0.85 + rng() * 0.4);
    const rumo = new THREE.Vector3(Math.cos(volta) * Math.sin(angulo), Math.cos(angulo), Math.sin(volta) * Math.sin(angulo));
    const longo = (lider ? 1.75 : 1.7 + rng() * 0.6) * t;
    const pernada = { ...esticar(rng, de.p, rumo, longo, 7, de.r * (lider ? 0.92 : 0.62), 0.022 * t, e.torto * 0.7, e.sobe), lados: 8, tronco: false };
    galhos.push(pernada);
    for (let j = 0; j < 4; j++) {
      const dai = entre(pernada, 0.38 + (j / 4) * 0.6);
      const filho = { ...esticar(rng, dai.p, abrir(dai.d, j * 2.4 + rng(), 0.55 + rng() * 0.45), (0.75 + rng() * 0.45) * t * (1 - j * 0.09), 4, Math.max(0.012, dai.r * 0.66), 0.009 * t, e.torto, e.sobe * 0.6 - e.pende * 0.1), lados: 5, tronco: false };
      galhos.push(filho);
      for (let k = 0; k < 3; k++) {
        const dali = entre(filho, 0.35 + (k / 3) * 0.62);
        const ramo = { ...esticar(rng, dali.p, abrir(dali.d, k * 2.4 + rng() * 2, 0.5 + rng() * 0.5), (0.34 + rng() * 0.28) * t, 1, Math.max(0.006, dali.r * 0.6), 0.003, e.torto, -e.pende * 0.3), lados: 3, tronco: false };
        galhos.push(ramo);
        for (let c = 0; c < e.cachos; c++) {
          const ali = entre(ramo, 0.1 + (c / e.cachos) * 0.9);
          const rumoDoCacho = abrir(ali.d, rng() * 6.28, 0.35 + rng() * 0.8);
          rumoDoCacho.y -= e.pende * 0.5;
          cachos.push({ pos: ali.p, rumo: rumoDoCacho.normalize(), lado: e.cacho * t * (0.75 + rng() * 0.5) });
        }
      }
    }
  }
  return { galhos, cachos, centro: new THREE.Vector3(tronco.pontos.at(-1)!.x, alto + 1.05 * t, tronco.pontos.at(-1)!.z) };
}

/** Pele dos galhos numa malha só: tubos que afinam, com raízes no pé e musgo do lado da sombra. */
function madeira() {
  const [posicoes, normais, uvs, cores, indices]: [number[], number[], number[], number[], number[]] = [[], [], [], [], []];
  const [eixo, lado, outro, n, tom, musgo] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Color(), new THREE.Color('#5f6b35')];
  return {
    galho(g: Galho, onde: THREE.Vector3, casca: THREE.Color, fase: number, comMusgo: boolean): void {
      const inicio = posicoes.length / 3;
      const voltas = Math.max(1, Math.round((g.raios[0]! * 6.28) / 0.5));
      let comprimento = 0;
      lado.set(1, 0, 0);
      g.pontos.forEach((p, i) => {
        const antes = g.pontos[Math.max(0, i - 1)]!;
        const depois = g.pontos[Math.min(g.pontos.length - 1, i + 1)]!;
        eixo.copy(depois).sub(antes).normalize();
        // O mesmo lado acompanha o galho inteiro: a casca não torce.
        lado.addScaledVector(eixo, -lado.dot(eixo));
        if (lado.lengthSq() < 0.01) lado.set(0, 0, 1).addScaledVector(eixo, -eixo.z);
        lado.normalize();
        outro.crossVectors(eixo, lado);
        comprimento += i ? p.distanceTo(antes) : 0;
        for (let k = 0; k <= g.lados; k++) {
          const a = (k / g.lados) * Math.PI * 2;
          let r = g.raios[i]!;
          let raiz = 0;
          if (g.tronco) {
            raiz = Math.exp(-Math.max(0, p.y) / 0.2);
            const dedo = Math.max(0, Math.cos(a * 5 + fase)) ** 1.5;
            r *= 1 + raiz * (0.35 + dedo * 1.15) + 0.07 * Math.sin(a * 3 + p.y * 2.1 + fase) + 0.04 * Math.sin(a * 7 - p.y * 5);
          }
          n.copy(lado).multiplyScalar(Math.cos(a)).addScaledVector(outro, Math.sin(a));
          posicoes.push(onde.x + p.x + n.x * r, onde.y + p.y + n.y * r, onde.z + p.z + n.z * r);
          normais.push(n.x, n.y + raiz * 0.5, n.z);
          uvs.push((k / g.lados) * voltas, comprimento / 0.62);
          tom.copy(casca).multiplyScalar((g.tronco ? 0.86 + 0.14 * Math.min(1, p.y) : 0.92) * (0.93 + 0.07 * Math.sin(a * 4 + p.y * 3)));
          if (comMusgo && g.tronco) tom.lerp(musgo, 0.62 * Math.max(0, 0.2 - n.z * 0.7 + raiz * 0.5) * Math.exp(-Math.max(0, p.y) * 0.8));
          cores.push(tom.r, tom.g, tom.b);
          if (i < g.pontos.length - 1 && k < g.lados) {
            const q = inicio + i * (g.lados + 1) + k;
            indices.push(q, q + 1, q + g.lados + 1, q + 1, q + g.lados + 2, q + g.lados + 1);
          }
        }
      });
    },
    geometria(): THREE.BufferGeometry {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(normais, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
      g.setIndex(indices);
      return g;
    },
  };
}

const LADO_DO_ATLAS = 1024;

type Pincel = CanvasRenderingContext2D;
const hsl = (h: number, s: number, l: number, a = 1): string => `hsla(${h.toFixed(0)},${s.toFixed(0)}%,${l.toFixed(0)}%,${a})`;

/** Flor de cinco pétalas com o entalhe na ponta, como a da cerejeira. */
function florDeCerejeira(g: Pincel, r: number, h: number, l: number, gira: number): void {
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate(gira + (i / 5) * Math.PI * 2);
    const tinta = g.createLinearGradient(0, 0, 0, -r);
    tinta.addColorStop(0, hsl(h - 6, 72, l - 24));
    tinta.addColorStop(0.45, hsl(h, 68, l));
    tinta.addColorStop(1, hsl(h, 74, Math.min(96, l + 8)));
    g.fillStyle = tinta;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-r * 0.62, -r * 0.35, -r * 0.5, -r * 1.02, -r * 0.1, -r * 0.98);
    g.lineTo(0, -r * 0.84);
    g.lineTo(r * 0.1, -r * 0.98);
    g.bezierCurveTo(r * 0.5, -r * 1.02, r * 0.62, -r * 0.35, 0, 0);
    g.fill();
    g.strokeStyle = hsl(h - 4, 50, l - 22, 0.4);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }
  g.strokeStyle = hsl(338, 60, 52);
  g.fillStyle = hsl(46, 85, 62);
  for (let i = 0; i < 7; i++) {
    const a = gira + i * 0.9;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36);
    g.stroke();
    g.fillRect(Math.cos(a) * r * 0.36 - 1.5, Math.sin(a) * r * 0.36 - 1.5, 3, 3);
  }
}

/** Folha com nervuras: metade na luz, metade na sombra. */
function folhaOval(g: Pincel, r: number, h: number, s: number, l: number): void {
  for (const m of [-1, 1]) {
    g.fillStyle = hsl(h, s, l + m * 4);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(m * r * 0.5, r * 0.22, m * r * 0.42, r * 0.78, 0, r * 1.12);
    g.fill();
  }
  g.strokeStyle = hsl(h - 8, s * 0.8, l + 15, 0.65);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, r * 1.05);
  for (let i = 1; i < 5; i++) for (const m of [-1, 1]) {
    g.moveTo(0, r * i * 0.19);
    g.lineTo(m * r * 0.26, r * (i * 0.19 + 0.17));
  }
  g.stroke();
}

function folhaDeBordo(g: Pincel, r: number, h: number, s: number, l: number): void {
  const pontas = [[-2.25, 0.55], [-1.12, 0.92], [0, 1.12], [1.12, 0.92], [2.25, 0.55]] as const;
  g.fillStyle = hsl(h, s, l);
  g.beginPath();
  g.moveTo(0, 0);
  for (const [a, longe] of pontas) {
    const p = (b: number, d: number): [number, number] => [Math.sin(a * 0.75 + b) * r * d, Math.cos(a * 0.75 + b) * r * d + r * 0.2];
    g.lineTo(...p(-0.3, longe * 0.5));
    g.lineTo(...p(-0.13, longe * 0.72));
    g.lineTo(...p(-0.16, longe * 0.78));
    g.lineTo(...p(0, longe));
    g.lineTo(...p(0.16, longe * 0.78));
    g.lineTo(...p(0.13, longe * 0.72));
  }
  g.closePath();
  g.fill();
  g.strokeStyle = hsl(h + 8, s, l + 14, 0.7);
  g.lineWidth = 1.5;
  g.beginPath();
  for (const [a, longe] of pontas) {
    g.moveTo(0, r * 0.12);
    g.lineTo(Math.sin(a * 0.75) * r * longe * 0.85, Math.cos(a * 0.75) * r * longe * 0.85 + r * 0.2);
  }
  g.stroke();
}

/** Um raminho com tudo o que nasce nele. A base fica em (0, 0) e ele cresce para +y, num quadro de 512. */
function pintarCacho(g: Pincel, tipo: Folha, rng: () => number): void {
  const eixo = (t: number): [number, number] => [Math.sin(t * 2.2 + 0.4) * 26 - 10, t * 440];
  const pontas: [number, number, number][] = [];
  g.lineCap = 'round';
  g.strokeStyle = tipo === 'verde' ? '#5b4b35' : '#5a4038';
  const traco = (de: [number, number], ate: [number, number], largo: number): void => {
    g.lineWidth = largo;
    g.beginPath();
    g.moveTo(...de);
    g.quadraticCurveTo((de[0] + ate[0]) / 2, (de[1] + ate[1]) / 2 + 14, ...ate);
    g.stroke();
  };
  for (let i = 0; i < 9; i++) traco(eixo(i / 9), eixo((i + 1) / 9), 8 - i * 0.6);
  for (let i = 0; i < 11; i++) {
    const t = 0.1 + (i / 11) * 0.86;
    const de = eixo(t);
    const m = i % 2 ? 1 : -1;
    const longe = (92 + rng() * 74) * (1 - Math.abs(t - 0.45) * 0.65);
    const ate: [number, number] = [de[0] + m * longe, de[1] + longe * (0.35 + rng() * 0.45)];
    traco(de, ate, 3.4);
    for (let k = 1; k <= 4; k++) pontas.push([de[0] + (ate[0] - de[0]) * (k / 4), de[1] + (ate[1] - de[1]) * (k / 4), m]);
  }
  for (let i = 0; i < 10; i++) pontas.push([...eixo(0.12 + i * 0.09), 0]);
  // De trás para a frente: as de baixo mais escuras dão volume ao cacho.
  const vezes = tipo === 'jacaranda' ? 3 : 2;
  for (let passo = 0; passo < vezes; passo++) {
    const claro = passo / (vezes - 1);
    for (const [px, py, m] of [...pontas].sort(() => rng() - 0.5)) {
      g.save();
      g.translate(Math.max(-212, Math.min(212, px + (rng() - 0.5) * 44)), Math.max(26, Math.min(478, py + (rng() - 0.5) * 44)));
      const gira = -m * (0.5 + rng() * 0.9) + (rng() - 0.5) * 0.9;
      if (tipo === 'cerejeira') {
        if (rng() < 0.13) {
          g.rotate(gira);
          folhaOval(g, 24 + rng() * 12, 22 + rng() * 40, 34, 32 + claro * 12);
        } else {
          g.scale(1, 0.62 + rng() * 0.38);
          florDeCerejeira(g, 17 + rng() * 10, 340 + rng() * 8, 74 + claro * 11 + rng() * 5, rng() * 6);
        }
      } else if (tipo === 'jacaranda') {
        if (rng() < 0.18) {
          g.rotate(gira);
          for (let k = 0; k < 7; k++) for (const s of [-1, 1]) {
            g.save();
            g.translate(0, k * 6);
            g.rotate(s * -1.1);
            folhaOval(g, 12, 96 + rng() * 14, 34, 30 + claro * 12);
            g.restore();
          }
        } else {
          // Sininho lilás, com a boca mais clara.
          g.rotate(gira + Math.PI * (rng() < 0.7 ? 1 : 0));
          const r = 13 + rng() * 8;
          const h = 262 + rng() * 16;
          g.fillStyle = hsl(h, 40, 54 + claro * 14 + rng() * 6);
          g.beginPath();
          g.moveTo(-2, 0);
          g.bezierCurveTo(-r * 0.6, r * 0.7, -r * 0.45, r * 1.1, -r * 0.8, r * 1.5);
          g.lineTo(r * 0.8, r * 1.5);
          g.bezierCurveTo(r * 0.45, r * 1.1, r * 0.6, r * 0.7, 2, 0);
          g.fill();
          g.fillStyle = hsl(h + 6, 56, 76 + claro * 8);
          g.beginPath();
          g.ellipse(0, r * 1.5, r * 0.8, r * 0.32, 0, 0, 6.3);
          g.fill();
          g.fillStyle = hsl(h - 6, 46, 40);
          g.beginPath();
          g.ellipse(0, r * 1.5, r * 0.34, r * 0.14, 0, 0, 6.3);
          g.fill();
        }
      } else if (tipo === 'verde') {
        g.rotate(gira);
        folhaOval(g, 34 + rng() * 18, 82 + rng() * 20, 38 + rng() * 14, 23 + claro * 15 + rng() * 8);
      } else {
        g.rotate(gira);
        folhaDeBordo(g, 25 + rng() * 13, 10 + rng() * 32, 74, 36 + claro * 14 + rng() * 9);
      }
      g.restore();
    }
  }
}

let atlasPronto: THREE.Texture | null = null;

/** Os quatro cachos numa imagem só, pintada uma vez e dividida entre os andares. */
export function atlasDeFolhas(): THREE.Texture {
  if (atlasPronto) return atlasPronto;
  const t = LADO_DO_ATLAS;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = t;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) throw new Error('Canvas 2D indisponível neste navegador.');
  FOLHAS.forEach((tipo, i) => {
    g.save();
    g.beginPath();
    g.rect((i % 2) * 512, Math.floor(i / 2) * 512, 512, 512);
    g.clip();
    g.translate((i % 2) * 512 + 256, Math.floor(i / 2) * 512 + 6);
    pintarCacho(g, tipo, criarRng(700 + i));
    g.restore();
  });
  const dados = new Uint8Array(g.getImageData(0, 0, t, t).data);
  // O vazio leva a cor do cacho: vista de longe, a borda não escurece.
  const fundo = [[238, 176, 196], [150, 128, 190], [84, 110, 52], [196, 104, 40]] as const;
  for (let i = 0; i < dados.length; i += 4) {
    if (dados[i + 3]! > 20) continue;
    const p = i / 4;
    const cor = fundo[(p % t >= 512 ? 1 : 0) + (p >= t * 512 ? 2 : 0)]!;
    dados[i] = cor[0];
    dados[i + 1] = cor[1];
    dados[i + 2] = cor[2];
  }
  const m = new THREE.DataTexture(dados, t, t);
  m.colorSpace = THREE.SRGBColorSpace;
  m.magFilter = THREE.LinearFilter;
  m.minFilter = THREE.LinearMipmapLinearFilter;
  m.generateMipmaps = true;
  m.anisotropy = 4;
  m.needsUpdate = true;
  m.userData.compartilhada = true;
  return (atlasPronto = m);
}

export const VENTO = /* glsl */ `
  float vento(vec2 p, float t) { return sin(t * 1.6 + p.x * 0.55 + p.y * 0.4) * 0.6 + sin(t * 3.7 + p.x * 1.9 - p.y * 1.3) * 0.25; }
`;

const QUADRO_DO_ATLAS = 'vMapUv = uv * 0.496 + 0.002 + vec2(mod(copa.w, 2.0), floor(copa.w * 0.5)) * 0.5;';
/** Longe, a média das folhas com o vazio apagaria a copa: a borda engorda junto com a distância. */
const BORDA = /* glsl */ `
  {
    vec2 px = vMapUv * ${LADO_DO_ATLAS}.0;
    float grau = max(0.0, 0.5 * log2(max(dot(dFdx(px), dFdx(px)), dot(dFdy(px), dFdy(px)))));
    diffuseColor.a *= 1.0 + grau * 0.3;
  }
  #include <alphatest_fragment>`;

/** Material das folhas: vento, luz redonda da copa e o brilho de quando o sol está por trás. */
function materialDasFolhas(tempo: { value: number }): { folha: THREE.MeshStandardMaterial; sombra: THREE.MeshDepthMaterial } {
  const map = atlasDeFolhas();
  const folha = new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, envMapIntensity: 1 });
  folha.onBeforeCompile = (shader) => {
    shader.uniforms.tempo = tempo;
    shader.vertexShader = `uniform float tempo;\nattribute vec4 copa;\n${VENTO}\n${shader.vertexShader}`
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = normalMatrix * copa.xyz;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${QUADRO_DO_ATLAS}\ntransformed.xz += vec2(0.07, 0.05) * position.y * vento(instanceMatrix[3].xz + position.xy, tempo);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nnonPerturbedNormal = normal;')
      .replace('#include <alphatest_fragment>', BORDA)
      .replace(
        '#include <opaque_fragment>',
        `#if NUM_DIR_LIGHTS > 0
          float contra = max(dot(normalize(vViewPosition), -directionalLights[0].direction), 0.0);
          outgoingLight += diffuseColor.rgb * directionalLights[0].color * (0.05 + 0.3 * contra * contra * contra);
        #endif
        #include <opaque_fragment>`,
      );
  };
  folha.customProgramCacheKey = () => 'folhagem-em-atlas';
  const sombra = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.45, side: THREE.DoubleSide });
  sombra.onBeforeCompile = (shader) => {
    shader.vertexShader = `attribute vec4 copa;\n${shader.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n${QUADRO_DO_ATLAS}`);
  };
  sombra.customProgramCacheKey = () => 'folhagem-em-atlas-sombra';
  return { folha, sombra };
}

export interface CartaDeFolha {
  matriz: THREE.Matrix4;
  cor: THREE.Color;
  normal: THREE.Vector3;
  folha: Folha;
}

/** Junta cartas de folha (de árvores, arbustos, heras) num desenho só. */
export function folhagem(cartas: CartaDeFolha[], semente = 9): { malha: THREE.InstancedMesh; atualizar(t: number): void } {
  // Embaralhadas: nas qualidades baixas todas as copas perdem folhas por igual.
  const rng = criarRng(semente);
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j]!, cartas[i]!];
  }
  const tempo = { value: 0 };
  const { folha, sombra } = materialDasFolhas(tempo);
  // A carta é dobrada ao meio e cai na ponta: de lado ela ainda tem corpo.
  const g = new THREE.PlaneGeometry(1, 1, 2, 1).translate(0, 0.5, 0);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setZ(i, (0.5 - Math.abs(p.getX(i))) * 0.3 - p.getY(i) * 0.12);
  const malha = new THREE.InstancedMesh(g, folha, cartas.length);
  const copa = new Float32Array(cartas.length * 4);
  cartas.forEach((c, i) => {
    malha.setMatrixAt(i, c.matriz);
    malha.setColorAt(i, c.cor);
    c.normal.toArray(copa, i * 4);
    copa[i * 4 + 3] = FOLHAS.indexOf(c.folha);
  });
  g.setAttribute('copa', new THREE.InstancedBufferAttribute(copa, 4));
  malha.customDepthMaterial = sombra;
  malha.userData.porQualidade = [0.5, 0.75, 1, 1].map((parte) => Math.floor(cartas.length * parte));
  malha.castShadow = malha.receiveShadow = true;
  malha.frustumCulled = false;
  return { malha, atualizar: (t) => void (tempo.value = t) };
}

const [EX, EY, EZ] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
/** Carta com a base em `pos`, crescendo para `rumo` e com a face virada para `face`. */
export function cartaEm(pos: THREE.Vector3, rumo: THREE.Vector3, face: THREE.Vector3, lado: number): THREE.Matrix4 {
  EY.copy(rumo).normalize();
  EX.crossVectors(EY, face);
  if (EX.lengthSq() < 1e-4) EX.set(1, 0, 0);
  EX.normalize();
  EZ.crossVectors(EX, EY);
  return new THREE.Matrix4().makeBasis(EX.multiplyScalar(lado), EY.multiplyScalar(lado), EZ.multiplyScalar(lado)).setPosition(pos);
}

export function* criarBosque(pes: readonly Pe[], semente = 31, musgo = true) {
  const pele = madeira();
  const cartas: CartaDeFolha[] = [];
  const onde = new THREE.Vector3();
  for (const [i, { x, z, y = 0, tamanho, especie }] of pes.entries()) {
    const rng = criarRng(semente * 1000 + i * 77 + 1);
    const e: Especie = ESPECIES[especie];
    const { galhos, cachos, centro } = crescer(rng, e, tamanho);
    onde.set(x, y, z);
    const casca = new THREE.Color(e.casca).multiplyScalar(1.7 + rng() * 0.35);
    const fase = rng() * 6.28;
    for (const g of galhos) pele.galho(g, onde, casca, fase, musgo && e.folha !== null);
    // Cada árvore tem o seu tom, e cada cacho o dele.
    const tomDaArvore = [0.94 + rng() * 0.12, 0.94 + rng() * 0.12, 0.94 + rng() * 0.12] as const;
    for (const c of cachos) {
      const fora = c.pos.clone().sub(centro);
      const distancia = Math.min(1, fora.length() / (1.9 * tamanho));
      fora.normalize();
      const normal = fora.clone().lerp(c.rumo, 0.3).addScaledVector(CIMA, 0.25).normalize();
      const face = fora.clone().add(solto(rng, 0.7)).addScaledVector(CIMA, 0.45);
      // Miolo e parte de baixo mais escuros: é a sombra da própria copa.
      const luz = (0.5 + 0.5 * distancia) * (0.86 + 0.18 * normal.y) * (0.9 + rng() * 0.2);
      cartas.push({
        matriz: cartaEm(c.pos.clone().add(onde), c.rumo, face, c.lado),
        cor: new THREE.Color(tomDaArvore[0] * luz, tomDaArvore[1] * luz, tomDaArvore[2] * luz),
        normal,
        folha: e.folha!,
      });
    }
    if (i % 4 === 3) yield;
  }
  const tronco = new THREE.Mesh(pele.geometria(), acabado('casca', { vertexColors: true }));
  tronco.castShadow = tronco.receiveShadow = true;
  yield;
  return { tronco, cartas };
}
