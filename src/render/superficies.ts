import * as THREE from 'three';
import { criarRng } from '../core/rng';
import { ateOFim, camadasEmFatias, normaisEmFatias, pedrasEmFatias, ruido } from './ruido';

/**
 * Superfícies físicas geradas por código: cor, relevo e brilho são mapas separados.
 * Cada uma é calculada uma única vez e reaproveitada por todas as fases.
 * O cálculo é um gerador: cada `yield` é um bom ponto para devolver o quadro ao jogo.
 */
export type Nome =
  | 'papel' | 'florido' | 'carpete' | 'forro' | 'madeira' | 'tabuas' | 'estofado'
  | 'ripado' | 'telha' | 'grama' | 'terra' | 'casca';

/** Um ponto da superfície: cor (0 a 1), altura e aspereza. */
interface Ponto {
  r: number;
  g: number;
  b: number;
  h: number;
  k: number;
}
type Pintor = (p: Ponto, u: number, v: number, i: number) => void;
interface Receita {
  tam: number;
  relevo: number;
  preparar(tam: number): Generator<undefined, Pintor>;
}

const cinza = (p: Ponto, tom: number): void => {
  p.r = p.g = p.b = tom;
};
const cor = (p: Ponto, r: number, g: number, b: number, tom: number): void => {
  p.r = r * tom;
  p.g = g * tom;
  p.b = b * tom;
};
const degrau = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const fracao = (x: number): number => x - Math.floor(x);
/** Tom sorteado e fixo para cada peça (tábua, telha, placa). */
const sorteio = (a: number, b = 0): number => fracao(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);

const RECEITAS: Record<Nome, Receita> = {
  // Papel mono-amarelo: listra dupla quase apagada e um motivo miúdo em pé.
  papel: {
    tam: 512,
    relevo: 1.4,
    *preparar(t) {
      const mancha = yield* camadasEmFatias(t, 3, 3, 5, 11);
      const fibra = ruido(t, 256, 256, 12);
      yield;
      return (p, u, v, i) => {
        const faixa = fracao(u * 6);
        const listra = degrau(0.06, 0.09, faixa) - degrau(0.44, 0.47, faixa);
        const coluna = Math.floor(u * 6);
        const [x, y] = [Math.abs(faixa - 0.72), fracao(v * 9 + (coluna % 2) * 0.5) - 0.5];
        const motivo = 1 - degrau(0.012, 0.03, Math.abs(x - 0.075 + Math.abs(y) * 0.22)) * 1;
        const tinta = motivo * (Math.abs(y) < 0.3 ? 1 : 0);
        cor(p, 0.8, 0.705, 0.4, 0.91 + mancha[i]! * 0.15 - listra * 0.045 - tinta * 0.1 + (fibra[i]! - 0.5) * 0.025);
        const emenda = degrau(0.004, 0.0, Math.min(u, 1 - u));
        p.h = fibra[i]! * 0.12 + tinta * 0.11 + listra * 0.08 - emenda * 0.8;
        p.k = 0.72 + mancha[i]! * 0.16 - tinta * 0.08;
      };
    },
  },
  // Papel das casas: clarinho, com ramos. A cor vem da peça.
  florido: {
    tam: 512,
    relevo: 1.2,
    *preparar(t) {
      const mancha = yield* camadasEmFatias(t, 4, 4, 4, 21);
      const fibra = ruido(t, 256, 256, 22);
      yield;
      return (p, u, v, i) => {
        const coluna = Math.floor(u * 6);
        const x = fracao(u * 6) - 0.5;
        const y = fracao(v * 6 + (coluna % 2) * 0.5) - 0.5;
        const r = Math.sqrt(x * x + y * y);
        // Longe do miolo não há pétala: pula a conta mais cara.
        const flor = r > 0.2 ? 0 : degrau(0.02, -0.02, r - 0.12 - 0.05 * Math.cos(Math.atan2(y, x) * 5));
        const haste = degrau(0.025, 0.008, Math.abs(x - Math.sin(y * 6.28) * 0.09)) * degrau(0.14, 0.2, r);
        const listra = degrau(0.47, 0.49, Math.abs(x));
        cinza(p, 0.93 + (mancha[i]! - 0.5) * 0.1 - flor * 0.13 - haste * 0.09 - listra * 0.07);
        p.h = fibra[i]! * 0.12 + flor * 0.3 + haste * 0.2;
        p.k = 0.8 - flor * 0.12;
      };
    },
  },
  // Carpete de laço baixo: cada tufo tem altura e tom próprios.
  carpete: {
    tam: 512,
    relevo: 1.7,
    *preparar(t) {
      const laco = yield* pedrasEmFatias(t, 96, 31);
      const mancha = yield* camadasEmFatias(t, 4, 4, 5, 32);
      return (p, _u, _v, i) => {
        const alto = 1 - laco.distancia[i]!;
        cor(p, 0.6, 0.52, 0.29, 0.52 + alto * 0.3 + laco.tom[i]! * 0.17 + (mancha[i]! - 0.5) * 0.3);
        p.h = alto * 0.8 + laco.tom[i]! * 0.3;
        p.k = 0.96;
      };
    },
  },
  // Forro mineral: 2 x 2 placas com furos, fissuras e perfil metálico.
  forro: {
    tam: 512,
    relevo: 1.9,
    *preparar(t) {
      const furo = yield* pedrasEmFatias(t, 72, 41);
      const fissura = yield* camadasEmFatias(t, 40, 40, 3, 42);
      const mancha = yield* camadasEmFatias(t, 2, 2, 5, 43);
      return (p, u, v, i) => {
        const [x, y] = [fracao(u * 2), fracao(v * 2)];
        const borda = Math.min(x, y, 1 - x, 1 - y);
        const perfil = 1 - degrau(0.018, 0.021, borda);
        const placa = sorteio(Math.floor(u * 2), Math.floor(v * 2));
        const buraco = Math.max(
          furo.tom[i]! > 0.6 ? degrau(0.3, 0.16, furo.distancia[i]!) : 0,
          degrau(0.27, 0.22, fissura[i]!) * 0.6,
        ) * (1 - perfil);
        const tom = perfil ? 0.93 : 0.86 + placa * 0.05 - buraco * 0.26 + (mancha[i]! - 0.5) * 0.16;
        cor(p, 0.97, 0.93, 0.79, tom * (1 - 0.35 * degrau(0.03, 0.021, borda) * (1 - perfil)));
        p.h = perfil ? 1.4 : 0.9 - buraco * 0.9;
        p.k = perfil ? 0.45 : 0.95;
      };
    },
  },
  madeira: {
    tam: 512,
    relevo: 1.1,
    *preparar(t) {
      const veio = yield* camadasEmFatias(t, 24, 2, 4, 51);
      const onda = yield* camadasEmFatias(t, 3, 2, 3, 52);
      return (p, u, _v, i) => {
        const anel = 0.5 + 0.5 * Math.sin((u * 16 + onda[i]! * 1.6) * Math.PI * 2);
        const tom = 0.74 + veio[i]! * 0.3 + anel * 0.05;
        cinza(p, tom);
        p.h = veio[i]! * 0.7 + anel * 0.1;
        p.k = 0.62 - anel * 0.1 + veio[i]! * 0.12;
      };
    },
  },
  tabuas: {
    tam: 512,
    relevo: 1.6,
    *preparar(t) {
      const veio = yield* camadasEmFatias(t, 48, 3, 4, 61);
      const uso = yield* camadasEmFatias(t, 3, 3, 4, 62);
      return (p, u, v, i) => {
        const n = Math.floor(u * 12);
        const x = fracao(u * 12);
        const topo = fracao(v * 2 + sorteio(n));
        const peca = sorteio(n, Math.floor(v * 2 + sorteio(n)) % 2);
        const fresta = 1 - Math.min(degrau(0, 0.045, Math.min(x, 1 - x)), degrau(0, 0.006, Math.min(topo, 1 - topo)));
        cinza(p, (0.62 + peca * 0.2 + veio[i]! * 0.28) * (1 - fresta * 0.65));
        p.h = 0.8 + veio[i]! * 0.22 - fresta;
        p.k = 0.36 + uso[i]! * 0.34 + fresta * 0.3;
      };
    },
  },
  estofado: {
    tam: 256,
    relevo: 1.6,
    *preparar(t) {
      const uso = yield* camadasEmFatias(t, 3, 3, 4, 71);
      const fio = ruido(t, 128, 128, 72);
      yield;
      return (p, u, v, i) => {
        const trama = Math.sin(u * 200) * Math.sin(v * 200);
        cinza(p, 0.8 + trama * 0.08 + (uso[i]! - 0.5) * 0.25 + (fio[i]! - 0.5) * 0.1);
        p.h = 0.5 + trama * 0.4 + fio[i]! * 0.2;
        p.k = 0.93;
      };
    },
  },
  // Tábuas horizontais sobrepostas, com tinta gasta: a fachada das casas.
  ripado: {
    tam: 512,
    relevo: 5,
    *preparar(t) {
      const veio = yield* camadasEmFatias(t, 3, 64, 3, 81);
      const mancha = yield* camadasEmFatias(t, 4, 3, 5, 82);
      const lasca = yield* camadasEmFatias(t, 24, 40, 3, 83);
      return (p, u, v, i) => {
        const n = Math.floor(v * 10);
        const y = fracao(v * 10);
        const x = fracao(u + sorteio(n, 3));
        const sombra = degrau(0.9, 0.99, y) * 0.5 + degrau(0.05, 0, y) * 0.12;
        const junta = degrau(0.0035, 0.001, Math.min(x, 1 - x));
        const gasto = degrau(0.78, 0.86, lasca[i]! * 0.72 + mancha[i]! * 0.42);
        cinza(p, (0.93 + sorteio(n, 9) * 0.05 + (mancha[i]! - 0.5) * 0.16 + (veio[i]! - 0.5) * 0.06 - gasto * 0.12) * (1 - sombra) * (1 - junta * 0.4));
        p.h = (1 - y) * 0.7 + veio[i]! * 0.06 - junta * 0.3 - gasto * 0.05;
        p.k = 0.66 + mancha[i]! * 0.2 + gasto * 0.15;
      };
    },
  },
  telha: {
    tam: 512,
    relevo: 4,
    *preparar(t) {
      const grao = ruido(t, 200, 200, 91);
      yield;
      const musgo = yield* camadasEmFatias(t, 4, 4, 5, 92);
      return (p, u, v, i) => {
        const fila = Math.floor(v * 10);
        const y = fracao(v * 10);
        const x = fracao(u * 10 + (fila % 2) * 0.5);
        const n = (Math.floor(u * 10 + (fila % 2) * 0.5) % 10) + fila * 13;
        // Embaixo a telha é arredondada; o vão mostra a fila de baixo na sombra.
        const contorno = y - Math.max(0, Math.abs(x - 0.5) - 0.28) * 1.6 * 0.5;
        const vao = degrau(0.05, 0, contorno);
        cinza(p, (0.66 + sorteio(n) * 0.26 + (grao[i]! - 0.5) * 0.16 - (musgo[i]! - 0.4) * 0.28) * (1 - vao * 0.6) * (1 - degrau(0.86, 1, y) * 0.3));
        p.h = (1 - y) * 0.6 + grao[i]! * 0.08 + sorteio(n) * 0.1 - vao * 0.4;
        p.k = 0.88;
      };
    },
  },
  grama: {
    tam: 512,
    relevo: 2.2,
    *preparar(t) {
      const lamina = laminas(t);
      yield;
      const mancha = yield* camadasEmFatias(t, 4, 4, 5, 102);
      return (p, _u, _v, i) => {
        const a = lamina[i]!;
        const seco = degrau(0.58, 0.75, mancha[i]!) * 0.35;
        p.r = (0.15 + a * 0.4) * (1 + seco * 1.1);
        p.g = (0.23 + a * 0.46) * (1 + seco * 0.25);
        p.b = 0.07 + a * 0.18;
        p.h = a;
        p.k = 0.92 - a * 0.12;
      };
    },
  },
  // Trilha de terra rosada batida, com pedrisco.
  terra: {
    tam: 512,
    relevo: 2.6,
    *preparar(t) {
      const grande = yield* pedrasEmFatias(t, 26, 111);
      const miudo = yield* pedrasEmFatias(t, 90, 112);
      const mancha = yield* camadasEmFatias(t, 3, 3, 5, 113);
      return (p, _u, _v, i) => {
        const seixo = grande.tom[i]! > 0.62 ? degrau(0.42, 0.24, grande.distancia[i]!) : 0;
        const grao = 1 - miudo.distancia[i]!;
        const tom = 0.6 + (mancha[i]! - 0.5) * 0.4 + grao * 0.12 + miudo.tom[i]! * 0.14;
        cor(p, 0.86 + seixo * 0.05, 0.62 + seixo * 0.16, 0.62 + seixo * 0.13, tom + seixo * (0.05 + grande.tom[i]! * 0.12));
        p.h = grao * 0.35 + seixo * 0.8 + mancha[i]! * 0.5;
        p.k = 0.95 - seixo * 0.2;
      };
    },
  },
  casca: {
    tam: 256,
    relevo: 5,
    *preparar(t) {
      const sulco = yield* camadasEmFatias(t, 10, 3, 4, 121);
      const liquen = yield* camadasEmFatias(t, 4, 4, 4, 122);
      return (p, _u, _v, i) => {
        const crista = Math.abs(sulco[i]! - 0.5) * 2;
        const alto = Math.min(1, crista * 2.6);
        const verde = degrau(0.6, 0.72, liquen[i]!) * alto;
        cor(p, 0.62 - verde * 0.1, 0.5 + verde * 0.03, 0.42 - verde * 0.06, 0.36 + alto * 0.55);
        p.h = alto;
        p.k = 0.95;
      };
    },
  },
};

/** Milhares de lâminas de grama deitadas, em tons de cinza, sem emenda. */
function laminas(t: number): Float32Array {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = t;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) throw new Error('Canvas 2D indisponível neste navegador.');
  g.fillStyle = '#1c1c1c';
  g.fillRect(0, 0, t, t);
  g.lineCap = 'round';
  const rng = criarRng(101);
  const total = 9000;
  for (let i = 0; i < total; i++) {
    const tom = Math.floor(45 + (i / total) * 120 + rng() * 80);
    g.strokeStyle = `rgb(${tom},${tom},${tom})`;
    g.lineWidth = 1.2 + rng() * 1.8;
    const [x, y, a, l] = [rng() * t, rng() * t, rng() * Math.PI * 2, 9 + rng() * 20];
    const [dx, dy] = [Math.cos(a) * l, Math.sin(a) * l];
    // Quem passa da borda é redesenhado do outro lado.
    for (const ox of x + dx < 0 ? [0, t] : x + dx > t ? [0, -t] : [0]) {
      for (const oy of y + dy < 0 ? [0, t] : y + dy > t ? [0, -t] : [0]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(x + ox + dx * 0.5 - dy * 0.15, y + oy + dy * 0.5 + dx * 0.15, x + ox + dx, y + oy + dy);
        g.stroke();
      }
    }
  }
  const pixels = g.getImageData(0, 0, t, t).data;
  return Float32Array.from({ length: t * t }, (_, i) => pixels[i * 4]! / 255);
}

function mapa(dados: Uint8Array, tam: number, emCores: boolean): THREE.DataTexture {
  const t = new THREE.DataTexture(dados, tam, tam);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  if (emCores) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

interface Mapas {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}
const prontas = new Map<Nome, Mapas>();
/** Superfícies começadas em segundo plano e ainda não terminadas. */
const noForno = new Map<Nome, Generator<undefined, void>>();
const LINHAS_POR_FATIA = 16;

/** A placa de vídeo guarda uma cópia só; `descartarCena` não pode jogá-la fora. */
function dividir<T extends THREE.Texture>(t: T): T {
  t.userData.compartilhada = true;
  return t;
}

function* assar(nome: Nome): Generator<undefined, void> {
  const { tam, relevo, preparar } = RECEITAS[nome];
  const pintar = yield* preparar(tam);
  const total = tam * tam;
  const cores = new Uint8Array(total * 4).fill(255);
  const asperezas = new Uint8Array(total * 4).fill(255);
  const altura = new Float32Array(total);
  const p: Ponto = { r: 0, g: 0, b: 0, h: 0, k: 1 };
  const byte = (x: number): number => Math.min(255, Math.max(0, x * 255));
  for (let y = 0, i = 0; y < tam; y++) {
    if (y % LINHAS_POR_FATIA === 0) yield;
    for (let x = 0; x < tam; x++, i++) {
      pintar(p, x / tam, y / tam, i);
      const c = i * 4;
      cores[c] = byte(p.r);
      cores[c + 1] = byte(p.g);
      cores[c + 2] = byte(p.b);
      asperezas[c + 1] = byte(p.k);
      asperezas[c + 2] = 0;
      altura[i] = p.h;
    }
  }
  const normais = yield* normaisEmFatias(altura, tam, relevo);
  prontas.set(nome, {
    map: dividir(mapa(cores, tam, true)),
    normalMap: dividir(mapa(normais, tam, false)),
    roughnessMap: dividir(mapa(asperezas, tam, false)),
  });
}

/** Calcula uma superfície em fatias curtas. Pronta ou já começada, continua de onde parou. */
export function* assarAosPoucos(nome: Nome): Generator<undefined, void> {
  if (prontas.has(nome)) return;
  let forno = noForno.get(nome);
  if (!forno) noForno.set(nome, (forno = assar(nome)));
  while (!forno.next().done) yield;
  noForno.delete(nome);
}

/** Mapas prontos para um material. As cópias dividem a mesma imagem na placa de vídeo. */
export function superficie(nome: Nome, repetir: readonly [number, number] = [1, 1]): Mapas {
  // Quem precisa agora espera o que falta.
  ateOFim(assarAosPoucos(nome));
  const base = prontas.get(nome)!;
  const copia = (t: THREE.Texture): THREE.Texture => {
    const c = t.clone();
    c.repeat.set(...repetir);
    return c;
  };
  return { map: copia(base.map), normalMap: copia(base.normalMap), roughnessMap: copia(base.roughnessMap) };
}

export function acabado(nome: Nome, extra: THREE.MeshStandardMaterialParameters = {}, repetir?: readonly [number, number]) {
  return new THREE.MeshStandardMaterial({ roughness: 1, ...superficie(nome, repetir), ...extra });
}

/** Um ramo cheio de folhinhas com fundo transparente; a cor vem de cada árvore. */
export const ramo = (): THREE.Texture => (ramoPronto ??= dividir(desenharRamo())).clone();
let ramoPronto: THREE.Texture | null = null;

function desenharRamo(): THREE.Texture {
  const t = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = t;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) throw new Error('Canvas 2D indisponível neste navegador.');
  const rng = criarRng(131);
  const folhas = 170;
  for (let i = 0; i < folhas; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng()) * t * 0.41;
    const tom = Math.floor(120 + (i / folhas) * 95 + rng() * 40);
    g.save();
    g.translate(t / 2 + Math.cos(a) * r, t / 2 + Math.sin(a) * r);
    g.rotate(a + (rng() - 0.5) * 2.4);
    g.fillStyle = `rgb(${tom},${tom},${tom})`;
    g.beginPath();
    g.moveTo(-13, 0);
    g.quadraticCurveTo(-2, -8 - rng() * 3, 13, 0);
    g.quadraticCurveTo(-2, 8 + rng() * 3, -13, 0);
    g.fill();
    g.strokeStyle = `rgba(60,60,60,0.35)`;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-12, 0);
    g.lineTo(12, 0);
    g.stroke();
    g.restore();
  }
  const imagem = g.getImageData(0, 0, t, t);
  const dados = new Uint8Array(imagem.data);
  // Sem isto o fundo preto invade a borda das folhas vistas de longe.
  for (let i = 0; i < dados.length; i += 4) if (dados[i + 3]! < 8) dados.set([170, 170, 170], i);
  return mapa(dados, t, true);
}
