import { moverComColisao, primeiraBatida, type Caixa } from '../core/colisao';
import { JOGADOR } from '../core/config';
import { direitaDe, dist, frenteDe, limitar, v, type Vec2 } from '../core/math';

export interface Intencao {
  frente: number;
  lado: number;
  correr: boolean;
  agachar: boolean;
  pular?: boolean;
}

/** O chão em que se anda. Sem ele, tudo é plano e no zero. */
export interface Terreno {
  chao?: ((p: Vec2) => number) | undefined;
  /** Fração da velocidade com os pés no chão (água segura as pernas). */
  ritmo?: number;
  /** Janelas abertas, muretas e móveis baixos por cima dos quais dá para passar com o pulo. */
  pulaveis?: readonly Caixa[] | undefined;
}

/** Passando por cima de uma mureta ou por uma janela: um movimento só, do começo ao fim. */
export interface Travessia {
  readonly de: Vec2;
  readonly para: Vec2;
  readonly alturaDe: number;
  readonly alturaPara: number;
  /** Altura da borda acima de onde se saiu. */
  readonly borda: number;
  /** De 0 a 1. */
  readonly t: number;
  readonly dura: number;
  /** Fina como um peitoril: a tela chama de janela. */
  readonly fina: boolean;
}

export interface Jogador {
  readonly pos: Vec2;
  readonly yaw: number;
  readonly pitch: number;
  readonly folego: number;
  readonly exausto: boolean;
  readonly agachado: boolean;
  readonly correndo: boolean;
  readonly movendo: boolean;
  readonly velocidade: number;
  /** Altura dos pés, em metros. */
  readonly altura: number;
  readonly noAr: boolean;
  /** Velocidade para cima enquanto está no ar. */
  readonly subindo: number;
  /** O botão de pular ainda está apertado: não vale como outro pulo. */
  readonly segurando: boolean;
  /** Descendo um tobogã. */
  readonly sentado: boolean;
  /** Velocidade que o corpo leva agora, em m/s. */
  readonly embalo: Vec2;
  /** Segundos em que ainda vale pular depois de sair da beirada. */
  readonly beirada: number;
  /** Segundos em que o último pedido de pulo ainda vale. */
  readonly pedido: number;
  readonly travessia: Travessia | null;
}

const PARADO: Vec2 = { x: 0, z: 0 };

export const criarJogador = (pos: Vec2, yaw = 0): Jogador => ({
  pos,
  yaw,
  pitch: 0,
  folego: JOGADOR.folego,
  exausto: false,
  agachado: false,
  correndo: false,
  movendo: false,
  velocidade: 0,
  altura: 0,
  noAr: false,
  subindo: 0,
  segurando: false,
  sentado: false,
  embalo: PARADO,
  beirada: 0,
  pedido: 0,
  travessia: null,
});

export const mirarJogador = (j: Jogador, yaw: number, pitch: number): Jogador => ({
  ...j,
  yaw,
  pitch: limitar(pitch, -JOGADOR.pitchMaximo, JOGADOR.pitchMaximo),
});

function folegoNovo(j: Jogador, correndo: boolean, dt: number): { folego: number; exausto: boolean } {
  const folego = limitar(j.folego + (correndo ? -dt : JOGADOR.recuperaPorSegundo * dt), 0, JOGADOR.folego);
  const exausto = folego <= 0 || (j.exausto && folego < JOGADOR.folegoMinimo);
  return { folego, exausto };
}

/** Pulo, queda e pouso. `antes` é a altura dos pés; `solo`, a do chão no lugar novo. */
function saltar(j: Jogador, { pular = false, agachar }: Intencao, dt: number, antes: number, solo: number): Pick<Jogador, 'altura' | 'noAr' | 'subindo' | 'segurando' | 'beirada' | 'pedido'> {
  const pedido = agachar ? 0 : pular && !j.segurando ? JOGADOR.antecipa : Math.max(0, j.pedido - dt);
  const pulou = pedido > 0 && (!j.noAr || j.beirada > 0);
  if (!j.noAr && !pulou) {
    const cai = antes - solo > JOGADOR.degrau;
    return { altura: cai ? antes : solo, noAr: cai, subindo: 0, segurando: pular, beirada: cai ? JOGADOR.tolerancia : 0, pedido };
  }
  const subindo = (pulou ? JOGADOR.impulso : j.subindo) - JOGADOR.gravidade * dt;
  const altura = antes + subindo * dt;
  const resto = { segurando: pular, beirada: pulou ? 0 : Math.max(0, j.beirada - dt), pedido: pulou ? 0 : pedido };
  return altura <= solo ? { altura: solo, noAr: false, subindo: 0, ...resto } : { altura, noAr: true, subindo, ...resto };
}

/** Leva a velocidade atual em direção à desejada, sem passar do que as pernas conseguem. */
function acelerar(de: Vec2, para: Vec2, limite: number): Vec2 {
  const [x, z] = [para.x - de.x, para.z - de.z];
  const falta = Math.hypot(x, z);
  return falta <= limite ? para : v(de.x + (x / falta) * limite, de.z + (z / falta) * limite);
}

const cabe = (p: Vec2, caixas: readonly Caixa[]): boolean => dist(moverComColisao(p, PARADO, JOGADOR.raio, caixas), p) < 0.02;

/**
 * A travessia que o pulo faria agora: o obstáculo baixo bem à frente, com chão livre do outro lado.
 * null quando não há nada para transpor e o pulo é um pulo comum.
 */
export function travessiaDaqui(j: Jogador, caixas: readonly Caixa[], { chao, pulaveis }: Terreno = {}): Travessia | null {
  if (!pulaveis?.length || j.noAr || j.travessia || j.sentado) return null;
  const { longe, altura, comprimento } = JOGADOR.transpoe;
  const f = frenteDe(j.yaw);
  let escolhida: Caixa | null = null;
  let menor = Infinity;
  for (const c of pulaveis) {
    if (c.altura > altura) continue;
    const alcance = JOGADOR.raio + longe;
    if (j.pos.x < c.minX - alcance || j.pos.x > c.maxX + alcance || j.pos.z < c.minZ - alcance || j.pos.z > c.maxZ + alcance) continue;
    const d = primeiraBatida(j.pos, v(j.pos.x + f.x * alcance, j.pos.z + f.z * alcance), [c], 0);
    if (d < 1 && d < menor) [escolhida, menor] = [c, d];
  }
  if (!escolhida) return null;
  // Atravessa reto, pelo lado em que se está: em diagonal bateria na quina.
  const c = escolhida;
  const fora = { x: Math.max(c.minX - j.pos.x, 0, j.pos.x - c.maxX), z: Math.max(c.minZ - j.pos.z, 0, j.pos.z - c.maxZ) };
  const emX = fora.x > fora.z;
  if ((emX ? c.maxX - c.minX : c.maxZ - c.minZ) > comprimento || Math.abs(emX ? f.x : f.z) < 0.6) return null;
  const sobra = JOGADOR.raio + 0.06;
  const centrar = (n: number, min: number, max: number): number => (max - min < sobra * 2 ? (min + max) / 2 : limitar(n, min + sobra, max - sobra));
  const para = emX
    ? v(f.x > 0 ? c.maxX + sobra : c.minX - sobra, centrar(j.pos.z, c.minZ, c.maxZ))
    : v(centrar(j.pos.x, c.minX, c.maxX), f.z > 0 ? c.maxZ + sobra : c.minZ - sobra);
  const alturaDe = chao?.(j.pos) ?? 0;
  const alturaPara = chao?.(para) ?? 0;
  if (Math.abs(alturaPara - alturaDe) > JOGADOR.degrau || !cabe(para, caixas)) return null;
  const metros = dist(j.pos, para);
  return { de: j.pos, para, alturaDe, alturaPara, borda: c.altura, t: 0, dura: 0.34 + metros * 0.14 + c.altura * 0.1, fina: (emX ? c.maxX - c.minX : c.maxZ - c.minZ) < 0.35 && c.altura > 0.8 };
}

/** Pronto para usar também por quem abre a janela com uma ação. */
export const comecarTravessia = (j: Jogador, travessia: Travessia): Jogador => ({ ...j, travessia, noAr: true, subindo: 0, pedido: 0, beirada: 0, correndo: false, segurando: true });

function atravessar(j: Jogador, tr: Travessia, { pular = false }: Intencao, dt: number): Jogador {
  const t = Math.min(1, tr.t + dt / tr.dura);
  // Apoia, passa e solta: arranca devagar e chega com embalo.
  const s = t * t * (3 - 2 * t);
  const pos = v(tr.de.x + (tr.para.x - tr.de.x) * s, tr.de.z + (tr.para.z - tr.de.z) * s);
  const reto = tr.alturaDe + (tr.alturaPara - tr.alturaDe) * s;
  const ritmo = dist(tr.de, tr.para) / tr.dura;
  if (t < 1) return { ...j, pos, altura: reto + (tr.borda * 0.86) * Math.sin(Math.PI * s), noAr: true, agachado: tr.borda > 0.8, movendo: true, correndo: false, velocidade: ritmo, segurando: pular, travessia: { ...tr, t } };
  const passo = 1 / Math.max(1e-6, dist(tr.de, tr.para));
  const embalo = v((tr.para.x - tr.de.x) * passo * JOGADOR.andar, (tr.para.z - tr.de.z) * passo * JOGADOR.andar);
  return { ...j, pos: tr.para, altura: tr.alturaPara, noAr: false, subindo: 0, agachado: false, segurando: pular, embalo, travessia: null };
}

/** Desvios tentados quando o caminho reto acaba num degrau alto ou numa beirada: escorrega por ela. */
const DESVIOS = [0.35, -0.35, 0.75, -0.75, 1.15, -1.15] as const;

export function passoJogador(
  j: Jogador,
  intencao: Intencao,
  dt: number,
  caixas: readonly Caixa[],
  medo = 0,
  terreno: Terreno = {},
): Jogador {
  if (j.travessia) return atravessar(j, j.travessia, intencao, dt);
  const { chao, ritmo = 1 } = terreno;
  if (intencao.pular && !j.segurando && !intencao.agachar) {
    const travessia = travessiaDaqui(j, caixas, terreno);
    if (travessia) return atravessar(comecarTravessia(j, travessia), travessia, intencao, dt);
  }
  const tamanho = Math.hypot(intencao.frente, intencao.lado);
  const movendo = tamanho > 0.01;
  const agachado = intencao.agachar;
  const correndo = intencao.correr && movendo && !agachado && !j.exausto && j.folego > 0;
  const bonus = medo >= JOGADOR.medoDoBonus ? JOGADOR.bonusMedo : 1;
  const base = correndo ? JOGADOR.correr : agachado ? JOGADOR.agachado : JOGADOR.andar;
  const cheia = movendo ? base * bonus * (j.noAr ? 1 : ritmo) : 0;

  const f = frenteDe(j.yaw);
  const d = direitaDe(j.yaw);
  // Joystick pela metade anda mais devagar: passos e pernas acompanham.
  const quer = cheia / Math.max(1, tamanho);
  const alvo = v((f.x * intencao.frente + d.x * intencao.lado) * quer, (f.z * intencao.frente + d.z * intencao.lado) * quer);
  const forca = j.noAr ? JOGADOR.arranqueNoAr : movendo ? JOGADOR.arranque : JOGADOR.freada;
  let embalo = acelerar(j.embalo, alvo, forca * dt);
  const velocidade = Math.hypot(embalo.x, embalo.z);
  const anda = velocidade > 1e-3;
  const delta = v(embalo.x * dt, embalo.z * dt);
  const base0 = j.noAr ? j.altura : (chao?.(j.pos) ?? 0);
  const pode = (p: Vec2): boolean => {
    if (!chao) return true;
    const desnivel = chao(p) - base0;
    return j.noAr ? desnivel <= 0.25 : desnivel <= JOGADOR.degrau && -desnivel <= JOGADOR.beirada;
  };
  const mover = (d: Vec2): Vec2 => moverComColisao(j.pos, d, JOGADOR.raio, caixas);
  let pos = anda ? mover(delta) : j.pos;
  // Bateu de frente: o embalo morre na parede, em vez de esperar guardado.
  if (anda && dist(pos, j.pos) < velocidade * dt * 0.5) embalo = v((pos.x - j.pos.x) / dt, (pos.z - j.pos.z) / dt);
  if (anda && !pode(pos)) {
    pos = j.pos;
    for (const a of DESVIOS) {
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const p = mover(v((delta.x * c - delta.z * s) * c, (delta.x * s + delta.z * c) * c));
      if (!pode(p)) continue;
      pos = p;
      break;
    }
  }
  return { ...j, pos, agachado, correndo, movendo, velocidade, embalo, ...folegoNovo(j, correndo, dt), ...saltar(j, intencao, dt, base0, chao?.(pos) ?? 0) };
}
