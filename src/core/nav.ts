import type { Caixa } from './colisao';
import { dist, v, type Vec2 } from './math';

export interface Limites {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface Grade {
  readonly limites: Limites;
  readonly celula: number;
  readonly colunas: number;
  readonly linhas: number;
  readonly bloqueada: Uint8Array;
}

const VIZINHOS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
] as const;

export function criarGrade(limites: Limites, caixas: readonly Caixa[], celula = 0.5, folga = 0.4): Grade {
  const colunas = Math.ceil((limites.maxX - limites.minX) / celula);
  const linhas = Math.ceil((limites.maxZ - limites.minZ) / celula);
  const bloqueada = new Uint8Array(colunas * linhas);
  const indice = (n: number, min: number) => Math.floor((n - min) / celula - 0.5);
  for (const c of caixas) {
    const x0 = Math.max(0, indice(c.minX - folga, limites.minX) + 1);
    const x1 = Math.min(colunas - 1, indice(c.maxX + folga, limites.minX));
    const z0 = Math.max(0, indice(c.minZ - folga, limites.minZ) + 1);
    const z1 = Math.min(linhas - 1, indice(c.maxZ + folga, limites.minZ));
    for (let z = z0; z <= z1; z++) bloqueada.fill(1, z * colunas + x0, z * colunas + x1 + 1);
  }
  return { limites, celula, colunas, linhas, bloqueada };
}

const livre = (g: Grade, x: number, z: number): boolean =>
  x >= 0 && z >= 0 && x < g.colunas && z < g.linhas && g.bloqueada[z * g.colunas + x] === 0;

const centro = (g: Grade, i: number): Vec2 =>
  v(
    g.limites.minX + ((i % g.colunas) + 0.5) * g.celula,
    g.limites.minZ + (Math.floor(i / g.colunas) + 0.5) * g.celula,
  );

const coluna = (g: Grade, p: Vec2): number => Math.floor((p.x - g.limites.minX) / g.celula);
const linha = (g: Grade, p: Vec2): number => Math.floor((p.z - g.limites.minZ) / g.celula);

function livreMaisProxima(g: Grade, p: Vec2): number {
  const cx = coluna(g, p);
  const cz = linha(g, p);
  if (cx < 0 || cz < 0 || cx >= g.colunas || cz >= g.linhas) return -1;
  for (let raio = 0; raio <= 4; raio++) {
    let melhor = -1;
    let menor = Infinity;
    for (let z = cz - raio; z <= cz + raio; z++) {
      for (let x = cx - raio; x <= cx + raio; x++) {
        if (!livre(g, x, z)) continue;
        const d = dist(p, centro(g, z * g.colunas + x));
        if (d < menor) [melhor, menor] = [z * g.colunas + x, d];
      }
    }
    if (melhor >= 0) return melhor;
  }
  return -1;
}

/** Fila de prioridade mínima (heap binário). */
function criarFila() {
  const itens: [number, number][] = [];
  const trocar = (a: number, b: number) => ([itens[a], itens[b]] = [itens[b]!, itens[a]!]);
  return {
    get tamanho() {
      return itens.length;
    },
    entrar(no: number, peso: number) {
      itens.push([peso, no]);
      for (let i = itens.length - 1; i > 0 && itens[i]![0] < itens[(i - 1) >> 1]![0]; i = (i - 1) >> 1) {
        trocar(i, (i - 1) >> 1);
      }
    },
    sair(): number {
      const topo = itens[0]![1];
      const ultimo = itens.pop()!;
      if (itens.length === 0) return topo;
      itens[0] = ultimo;
      for (let i = 0; ; ) {
        let menor = i;
        for (const filho of [2 * i + 1, 2 * i + 2]) {
          if (filho < itens.length && itens[filho]![0] < itens[menor]![0]) menor = filho;
        }
        if (menor === i) return topo;
        trocar(i, menor);
        i = menor;
      }
    },
  };
}

function buscar(g: Grade, inicio: number, fim: number): Int32Array | null {
  const custo = new Float32Array(g.bloqueada.length).fill(Infinity);
  const veio = new Int32Array(g.bloqueada.length).fill(-1);
  const fechado = new Uint8Array(g.bloqueada.length);
  const fila = criarFila();
  const [fx, fz] = [fim % g.colunas, Math.floor(fim / g.colunas)];
  custo[inicio] = 0;
  fila.entrar(inicio, 0);
  while (fila.tamanho > 0) {
    const atual = fila.sair();
    if (atual === fim) return veio;
    if (fechado[atual]) continue;
    fechado[atual] = 1;
    const [x, z] = [atual % g.colunas, Math.floor(atual / g.colunas)];
    for (const [dx, dz] of VIZINHOS) {
      // Na diagonal, os dois lados precisam estar livres (não corta quina).
      if (!livre(g, x + dx, z + dz) || !livre(g, x + dx, z) || !livre(g, x, z + dz)) continue;
      const prox = (z + dz) * g.colunas + x + dx;
      const novo = custo[atual]! + (dx && dz ? Math.SQRT2 : 1);
      if (novo >= custo[prox]!) continue;
      custo[prox] = novo;
      veio[prox] = atual;
      const [ax, az] = [Math.abs(x + dx - fx), Math.abs(z + dz - fz)];
      fila.entrar(prox, novo + Math.max(ax, az) + (Math.SQRT2 - 1) * Math.min(ax, az));
    }
  }
  return null;
}

function retaLivre(g: Grade, a: Vec2, b: Vec2): boolean {
  const passos = Math.ceil(dist(a, b) / (g.celula / 2));
  for (let i = 1; i <= passos; i++) {
    const p = v(a.x + ((b.x - a.x) * i) / passos, a.z + ((b.z - a.z) * i) / passos);
    if (!livre(g, coluna(g, p), linha(g, p))) return false;
  }
  return true;
}

function suavizar(g: Grade, pontos: Vec2[]): Vec2[] {
  const saida: Vec2[] = [];
  let i = 0;
  while (i < pontos.length - 1) {
    let j = pontos.length - 1;
    while (j > i + 1 && !retaLivre(g, pontos[i]!, pontos[j]!)) j--;
    saida.push(pontos[j]!);
    i = j;
  }
  return saida;
}

/** A* na grade. Devolve os pontos a seguir (sem o de partida) ou null. */
export function acharCaminho(g: Grade, de: Vec2, para: Vec2): Vec2[] | null {
  const inicio = livreMaisProxima(g, de);
  const fim = livreMaisProxima(g, para);
  if (inicio < 0 || fim < 0) return null;
  const veio = inicio === fim ? new Int32Array(0) : buscar(g, inicio, fim);
  if (!veio) return null;
  const pontos: Vec2[] = [];
  for (let i = fim; i !== inicio; i = veio[i]!) pontos.unshift(centro(g, i));
  if (livre(g, coluna(g, para), linha(g, para))) pontos.splice(-1, 1, para);
  return suavizar(g, [de, ...pontos]);
}

export function comprimentoCaminho(de: Vec2, caminho: readonly Vec2[]): number {
  return caminho.reduce((soma, p, i) => soma + dist(i === 0 ? de : caminho[i - 1]!, p), 0);
}

export function pontoLivreAleatorio(g: Grade, rng: () => number): Vec2 {
  for (let tentativa = 0; tentativa < 200; tentativa++) {
    const i = Math.floor(rng() * g.bloqueada.length);
    if (!g.bloqueada[i]) return centro(g, i);
  }
  return centro(g, g.bloqueada.indexOf(0));
}
