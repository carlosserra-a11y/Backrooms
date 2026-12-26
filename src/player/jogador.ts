import { moverComColisao, type Caixa } from '../core/colisao';
import { JOGADOR } from '../core/config';
import { direitaDe, frenteDe, limitar, v, type Vec2 } from '../core/math';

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
}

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
function saltar(j: Jogador, { pular = false, agachar }: Intencao, dt: number, antes: number, solo: number): Pick<Jogador, 'altura' | 'noAr' | 'subindo' | 'segurando'> {
  const pulou = pular && !j.segurando && !j.noAr && !agachar;
  if (!j.noAr && !pulou) {
    const cai = antes - solo > JOGADOR.degrau;
    return { altura: cai ? antes : solo, noAr: cai, subindo: 0, segurando: pular };
  }
  const subindo = (pulou ? JOGADOR.impulso : j.subindo) - JOGADOR.gravidade * dt;
  const altura = antes + subindo * dt;
  return altura <= solo ? { altura: solo, noAr: false, subindo: 0, segurando: pular } : { altura, noAr: true, subindo, segurando: pular };
}

/** Desvios tentados quando o caminho reto acaba num degrau alto ou numa beirada: escorrega por ela. */
const DESVIOS = [0.35, -0.35, 0.75, -0.75, 1.15, -1.15] as const;

export function passoJogador(
  j: Jogador,
  intencao: Intencao,
  dt: number,
  caixas: readonly Caixa[],
  medo = 0,
  { chao, ritmo = 1 }: Terreno = {},
): Jogador {
  const tamanho = Math.hypot(intencao.frente, intencao.lado);
  const movendo = tamanho > 0.01;
  const agachado = intencao.agachar;
  const correndo = intencao.correr && movendo && !agachado && !j.exausto && j.folego > 0;
  const bonus = medo >= JOGADOR.medoDoBonus ? JOGADOR.bonusMedo : 1;
  const base = correndo ? JOGADOR.correr : agachado ? JOGADOR.agachado : JOGADOR.andar;
  const cheia = movendo ? base * bonus * (j.noAr ? 1 : ritmo) : 0;
  // Joystick pela metade anda mais devagar: passos e pernas acompanham.
  const velocidade = cheia * Math.min(1, tamanho);

  const f = frenteDe(j.yaw);
  const d = direitaDe(j.yaw);
  const passo = (cheia * dt) / Math.max(1, tamanho);
  const delta = v(
    (f.x * intencao.frente + d.x * intencao.lado) * passo,
    (f.z * intencao.frente + d.z * intencao.lado) * passo,
  );
  const base0 = j.noAr ? j.altura : (chao?.(j.pos) ?? 0);
  const pode = (p: Vec2): boolean => {
    if (!chao) return true;
    const desnivel = chao(p) - base0;
    return j.noAr ? desnivel <= 0.25 : desnivel <= JOGADOR.degrau && -desnivel <= JOGADOR.beirada;
  };
  const mover = (d: Vec2): Vec2 => moverComColisao(j.pos, d, JOGADOR.raio, caixas);
  let pos = movendo ? mover(delta) : j.pos;
  if (movendo && !pode(pos)) {
    pos = j.pos;
    for (const a of DESVIOS) {
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const p = mover(v((delta.x * c - delta.z * s) * c, (delta.x * s + delta.z * c) * c));
      if (!pode(p)) continue;
      pos = p;
      break;
    }
  }
  return { ...j, pos, agachado, correndo, movendo, velocidade, ...folegoNovo(j, correndo, dt), ...saltar(j, intencao, dt, base0, chao?.(pos) ?? 0) };
}
