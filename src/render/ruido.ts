import { criarRng } from '../core/rng';

/** Ruídos que se repetem sem emenda, base de todas as superfícies. Valores de 0 a 1. */
export type Campo = Float32Array;

/**
 * As contas longas são geradores: cada `yield` deixa o jogo desenhar um quadro no meio.
 * Quem não se importa em esperar usa `ateOFim`.
 */
export function ateOFim<T>(conta: Generator<undefined, T>): T {
  for (;;) {
    const passo = conta.next();
    if (passo.done) return passo.value;
  }
}
const LINHAS_POR_FATIA = 32;

/** Soma ao campo um ruído suave de `cx` por `cy` células, sem criar listas pelo caminho. */
function acumular(campo: Campo, tam: number, cx: number, cy: number, semente: number, peso: number): void {
  const rng = criarRng(semente);
  const grade = Float32Array.from({ length: cx * cy }, () => rng());
  // As colunas são iguais em todas as linhas: contas feitas uma vez só.
  const esquerda = new Uint16Array(tam);
  const direita = new Uint16Array(tam);
  const mistura = new Float64Array(tam);
  for (let x = 0; x < tam; x++) {
    const u = (x / tam) * cx;
    const i = Math.floor(u);
    const f = u - i;
    esquerda[x] = i;
    direita[x] = (i + 1) % cx;
    mistura[x] = f * f * (3 - 2 * f);
  }
  for (let y = 0, k = 0; y < tam; y++) {
    const v = (y / tam) * cy;
    const j = Math.floor(v);
    const f = v - j;
    const fv = f * f * (3 - 2 * f);
    const linha = j * cx;
    const abaixo = ((j + 1) % cy) * cx;
    for (let x = 0; x < tam; x++, k++) {
      const i = esquerda[x]!;
      const i2 = direita[x]!;
      const fu = mistura[x]!;
      const a = grade[linha + i]!;
      const b = grade[abaixo + i]!;
      const cima = a + (grade[linha + i2]! - a) * fu;
      const baixo = b + (grade[abaixo + i2]! - b) * fu;
      campo[k]! += Math.fround(cima + (baixo - cima) * fv) * peso;
    }
  }
}

/** Ruído suave com `cx` por `cy` células; cx ≠ cy estica o desenho (veio de madeira, casca). */
export function ruido(tam: number, cx: number, cy: number, semente: number): Campo {
  const campo = new Float32Array(tam * tam);
  acumular(campo, tam, cx, cy, semente, 1);
  return campo;
}

/** Soma de ruídos cada vez mais finos: manchas, terra, desgaste. */
export const camadas = (...medidas: Parameters<typeof camadasEmFatias>): Campo => ateOFim(camadasEmFatias(...medidas));

export function* camadasEmFatias(tam: number, cx: number, cy: number, oitavas: number, semente: number): Generator<undefined, Campo> {
  const soma = new Float32Array(tam * tam);
  let peso = 0.5;
  let total = 0;
  for (let o = 0; o < oitavas; o++) {
    const [nx, ny] = [cx * 2 ** o, cy * 2 ** o];
    if (Math.max(nx, ny) > tam) break;
    acumular(soma, tam, nx, ny, semente + o * 101, peso);
    yield;
    total += peso;
    peso *= 0.5;
  }
  for (let i = 0; i < soma.length; i++) soma[i]! /= total;
  return soma;
}

/** Pedrinhas: distância ao centro mais próximo e um tom sorteado por pedra. */
export const pedras = (...medidas: Parameters<typeof pedrasEmFatias>): Pedras => ateOFim(pedrasEmFatias(...medidas));

export interface Pedras {
  distancia: Campo;
  tom: Campo;
}

export function* pedrasEmFatias(tam: number, n: number, semente: number): Generator<undefined, Pedras> {
  const rng = criarRng(semente);
  /** Três números por pedra: x, y e tom. */
  const centros = Float64Array.from({ length: n * n * 3 }, () => rng());
  const distancia = new Float32Array(tam * tam);
  const tom = new Float32Array(tam * tam);
  // As nove pedras em volta só mudam quando o ponto passa para outra célula.
  const px = new Float64Array(9);
  const py = new Float64Array(9);
  const tons = new Float64Array(9);
  for (let y = 0, k = 0; y < tam; y++) {
    if (y % LINHAS_POR_FATIA === 0) yield;
    const v = (y / tam) * n;
    const j = Math.floor(v);
    let celula = -1;
    for (let x = 0; x < tam; x++, k++) {
      const u = (x / tam) * n;
      const i = Math.floor(u);
      if (i !== celula) {
        celula = i;
        for (let c = 0; c < 9; c++) {
          const di = (c % 3) - 1;
          const dj = Math.floor(c / 3) - 1;
          const onde = (((j + dj + n) % n) * n + ((i + di + n) % n)) * 3;
          px[c] = i + di + centros[onde]!;
          py[c] = j + dj + centros[onde + 1]!;
          tons[c] = centros[onde + 2]!;
        }
      }
      let menor = 9;
      let qual = 0;
      for (let c = 0; c < 9; c++) {
        const dx = px[c]! - u;
        const dy = py[c]! - v;
        const d = dx * dx + dy * dy;
        if (d < menor) {
          menor = d;
          qual = c;
        }
      }
      distancia[k] = Math.min(1, Math.sqrt(menor));
      tom[k] = tons[qual]!;
    }
  }
  return { distancia, tom };
}

/** Transforma alturas em mapa de normais (RGBA). A linha 0 é a de baixo, como no WebGL. */
export const normaisDe = (...medidas: Parameters<typeof normaisEmFatias>): Uint8Array => ateOFim(normaisEmFatias(...medidas));

export function* normaisEmFatias(altura: Campo, tam: number, forca: number): Generator<undefined, Uint8Array> {
  const dados = new Uint8Array(tam * tam * 4);
  for (let y = 0; y < tam; y++) {
    if (y % LINHAS_POR_FATIA === 0) yield;
    const acima = ((y + 1) % tam) * tam;
    const abaixo = ((y - 1 + tam) % tam) * tam;
    for (let x = 0; x < tam; x++) {
      const nx = (altura[y * tam + ((x - 1 + tam) % tam)]! - altura[y * tam + ((x + 1) % tam)]!) * forca;
      const ny = (altura[abaixo + x]! - altura[acima + x]!) * forca;
      const inverso = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const i = (y * tam + x) * 4;
      dados[i] = (nx * inverso * 0.5 + 0.5) * 255;
      dados[i + 1] = (ny * inverso * 0.5 + 0.5) * 255;
      dados[i + 2] = (inverso * 0.5 + 0.5) * 255;
      dados[i + 3] = 255;
    }
  }
  return dados;
}
