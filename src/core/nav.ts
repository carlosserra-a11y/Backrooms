import { temLinhaDeVisao, type Caixa } from './colisao';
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
  readonly caixas: readonly Caixa[];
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
  return { limites, celula, colunas, linhas, bloqueada, caixas };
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

export const estaLivre = (g: Grade, p: Vec2): boolean => livre(g, coluna(g, p), linha(g, p));

/** A célula livre mais perto, de preferência sem parede no meio: atrás de um móvel, a outra pode ficar fora da casa. */
function livreMaisProxima(g: Grade, p: Vec2): number {
  const cx = coluna(g, p);
  const cz = linha(g, p);
  if (cx < 0 || cz < 0 || cx >= g.colunas || cz >= g.linhas) return -1;
  let reserva = -1;
  for (let raio = 0; raio <= 4; raio++) {
    let melhor = -1;
    let menor = Infinity;
    let menorReserva = Infinity;
    for (let z = cz - raio; z <= cz + raio; z++) {
      for (let x = cx - raio; x <= cx + raio; x++) {
        if (!livre(g, x, z)) continue;
        const i = z * g.colunas + x;
        const c = centro(g, i);
        const d = dist(p, c);
        if (d >= menor) continue;
        if (raio === 0 || temLinhaDeVisao(p, c, g.caixas)) [melhor, menor] = [i, d];
        else if (d < menorReserva && (reserva < 0 || menorReserva < Infinity)) [reserva, menorReserva] = [i, d];
      }
    }
    if (melhor >= 0) return melhor;
  }
  return reserva;
}

/** Fila de prioridade mínima (heap binário) em dois vetores de números: sem criar lixo a cada busca. */
const pesos: number[] = [];
const nos: number[] = [];

function trocar(a: number, b: number): void {
  const [peso, no] = [pesos[a]!, nos[a]!];
  pesos[a] = pesos[b]!;
  nos[a] = nos[b]!;
  pesos[b] = peso;
  nos[b] = no;
}

function entrar(no: number, peso: number): void {
  pesos.push(peso);
  nos.push(no);
  for (let i = pesos.length - 1; i > 0; ) {
    const pai = (i - 1) >> 1;
    if (pesos[i]! >= pesos[pai]!) return;
    trocar(i, pai);
    i = pai;
  }
}

function sair(): number {
  const topo = nos[0]!;
  const [peso, no] = [pesos.pop()!, nos.pop()!];
  const total = pesos.length;
  if (total === 0) return topo;
  pesos[0] = peso;
  nos[0] = no;
  for (let i = 0; ; ) {
    let menor = i;
    for (let filho = 2 * i + 1; filho <= 2 * i + 2 && filho < total; filho++) {
      if (pesos[filho]! < pesos[menor]!) menor = filho;
    }
    if (menor === i) return topo;
    trocar(i, menor);
    i = menor;
  }
}

interface Rascunho {
  custo: Float32Array;
  veio: Int32Array;
  fechado: Uint8Array;
  /** Número da região ligada de cada célula: regiões diferentes nunca têm caminho entre si. */
  regiao: Int32Array;
}
const rascunhos = new WeakMap<Grade, Rascunho>();

/** Pinta cada região livre com um número. Sem isto, um destino fechado custa varrer o mapa inteiro. */
function pintarRegioes(g: Grade): Int32Array {
  const regiao = new Int32Array(g.bloqueada.length).fill(-1);
  const pilha: number[] = [];
  let numero = 0;
  for (let i = 0; i < regiao.length; i++) {
    if (regiao[i] !== -1 || g.bloqueada[i]) continue;
    regiao[i] = numero;
    pilha.push(i);
    while (pilha.length > 0) {
      const atual = pilha.pop()!;
      const x = atual % g.colunas;
      const z = (atual - x) / g.colunas;
      // Só os quatro lados: a diagonal exige os dois lados livres, então nunca liga regiões novas.
      for (let k = 0; k < 4; k++) {
        const [dx, dz] = VIZINHOS[k]!;
        const prox = atual + dz * g.colunas + dx;
        if (!livre(g, x + dx, z + dz) || regiao[prox] !== -1) continue;
        regiao[prox] = numero;
        pilha.push(prox);
      }
    }
    numero++;
  }
  return regiao;
}

function rascunhoDe(g: Grade): Rascunho {
  let r = rascunhos.get(g);
  if (!r) {
    const total = g.bloqueada.length;
    r = { custo: new Float32Array(total), veio: new Int32Array(total), fechado: new Uint8Array(total), regiao: pintarRegioes(g) };
    rascunhos.set(g, r);
  }
  return r;
}

/** O resultado vale só até a próxima busca na mesma grade. */
function buscar(g: Grade, inicio: number, fim: number): Int32Array | null {
  const { custo, veio, fechado, regiao } = rascunhoDe(g);
  if (regiao[inicio] !== regiao[fim]) return null;
  custo.fill(Infinity);
  fechado.fill(0);
  pesos.length = nos.length = 0;
  const fx = fim % g.colunas;
  const fz = (fim - fx) / g.colunas;
  custo[inicio] = 0;
  entrar(inicio, 0);
  while (pesos.length > 0) {
    const atual = sair();
    if (atual === fim) return veio;
    if (fechado[atual]) continue;
    fechado[atual] = 1;
    const x = atual % g.colunas;
    const z = (atual - x) / g.colunas;
    for (let k = 0; k < VIZINHOS.length; k++) {
      const dx = VIZINHOS[k]![0];
      const dz = VIZINHOS[k]![1];
      // Na diagonal, os dois lados precisam estar livres (não corta quina).
      if (!livre(g, x + dx, z + dz) || !livre(g, x + dx, z) || !livre(g, x, z + dz)) continue;
      const prox = (z + dz) * g.colunas + x + dx;
      const novo = custo[atual]! + (dx && dz ? Math.SQRT2 : 1);
      if (novo >= custo[prox]!) continue;
      custo[prox] = novo;
      veio[prox] = atual;
      const ax = Math.abs(x + dx - fx);
      const az = Math.abs(z + dz - fz);
      entrar(prox, novo + Math.max(ax, az) + (Math.SQRT2 - 1) * Math.min(ax, az));
    }
  }
  return null;
}

function retaLivre(g: Grade, a: Vec2, b: Vec2): boolean {
  const passos = Math.ceil(dist(a, b) / (g.celula / 2));
  for (let i = 1; i <= passos; i++) {
    const x = Math.floor((a.x + ((b.x - a.x) * i) / passos - g.limites.minX) / g.celula);
    const z = Math.floor((a.z + ((b.z - a.z) * i) / passos - g.limites.minZ) / g.celula);
    if (!livre(g, x, z)) return false;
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
