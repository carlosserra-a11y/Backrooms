import { criarRng } from '../core/rng';

/** Ruídos que se repetem sem emenda, base de todas as superfícies. Valores de 0 a 1. */
export type Campo = Float32Array;

/** Ruído suave com `cx` por `cy` células; cx ≠ cy estica o desenho (veio de madeira, casca). */
export function ruido(tam: number, cx: number, cy: number, semente: number): Campo {
  const rng = criarRng(semente);
  const grade = Float32Array.from({ length: cx * cy }, () => rng());
  const campo = new Float32Array(tam * tam);
  for (let y = 0; y < tam; y++) {
    const v = (y / tam) * cy;
    const j = Math.floor(v);
    const fv = (v - j) ** 2 * (3 - 2 * (v - j));
    const [linha, abaixo] = [j * cx, ((j + 1) % cy) * cx];
    for (let x = 0; x < tam; x++) {
      const u = (x / tam) * cx;
      const i = Math.floor(u);
      const fu = (u - i) ** 2 * (3 - 2 * (u - i));
      const i2 = (i + 1) % cx;
      const cima = grade[linha + i]! + (grade[linha + i2]! - grade[linha + i]!) * fu;
      const baixo = grade[abaixo + i]! + (grade[abaixo + i2]! - grade[abaixo + i]!) * fu;
      campo[y * tam + x] = cima + (baixo - cima) * fv;
    }
  }
  return campo;
}

/** Soma de ruídos cada vez mais finos: manchas, terra, desgaste. */
export function camadas(tam: number, cx: number, cy: number, oitavas: number, semente: number): Campo {
  const soma = new Float32Array(tam * tam);
  let peso = 0.5;
  let total = 0;
  for (let o = 0; o < oitavas; o++) {
    const [nx, ny] = [cx * 2 ** o, cy * 2 ** o];
    if (Math.max(nx, ny) > tam) break;
    const camada = ruido(tam, nx, ny, semente + o * 101);
    for (let i = 0; i < soma.length; i++) soma[i]! += camada[i]! * peso;
    total += peso;
    peso *= 0.5;
  }
  for (let i = 0; i < soma.length; i++) soma[i]! /= total;
  return soma;
}

/** Pedrinhas: distância ao centro mais próximo e um tom sorteado por pedra. */
export function pedras(tam: number, n: number, semente: number): { distancia: Campo; tom: Campo } {
  const rng = criarRng(semente);
  const centros = Array.from({ length: n * n }, () => [rng(), rng(), rng()] as const);
  const distancia = new Float32Array(tam * tam);
  const tom = new Float32Array(tam * tam);
  for (let y = 0; y < tam; y++) {
    for (let x = 0; x < tam; x++) {
      const [u, v] = [(x / tam) * n, (y / tam) * n];
      const [i, j] = [Math.floor(u), Math.floor(v)];
      let menor = 9;
      let cor = 0;
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const c = centros[((j + dj + n) % n) * n + ((i + di + n) % n)]!;
          const d = (i + di + c[0] - u) ** 2 + (j + dj + c[1] - v) ** 2;
          if (d < menor) [menor, cor] = [d, c[2]];
        }
      }
      distancia[y * tam + x] = Math.min(1, Math.sqrt(menor));
      tom[y * tam + x] = cor;
    }
  }
  return { distancia, tom };
}

/** Transforma alturas em mapa de normais (RGBA). A linha 0 é a de baixo, como no WebGL. */
export function normaisDe(altura: Campo, tam: number, forca: number): Uint8Array {
  const dados = new Uint8Array(tam * tam * 4);
  for (let y = 0; y < tam; y++) {
    const acima = ((y + 1) % tam) * tam;
    const abaixo = ((y - 1 + tam) % tam) * tam;
    for (let x = 0; x < tam; x++) {
      const nx = (altura[y * tam + ((x - 1 + tam) % tam)]! - altura[y * tam + ((x + 1) % tam)]!) * forca;
      const ny = (altura[abaixo + x]! - altura[acima + x]!) * forca;
      const inverso = 1 / Math.hypot(nx, ny, 1);
      const i = (y * tam + x) * 4;
      dados[i] = (nx * inverso * 0.5 + 0.5) * 255;
      dados[i + 1] = (ny * inverso * 0.5 + 0.5) * 255;
      dados[i + 2] = (inverso * 0.5 + 0.5) * 255;
      dados[i + 3] = 255;
    }
  }
  return dados;
}
