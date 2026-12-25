import { temLinhaDeVisao, type Caixa } from '../core/colisao';
import { direitaDe, frenteDe, v, yawPara, type Vec2 } from '../core/math';
import type { Esconderijo, Fresta } from '../floors/tipos';

/**
 * Vultos: aparições de um instante, só para assustar. Não colidem, não atacam
 * e não mudam nada no jogo.
 */
export interface Vulto {
  pos: Vec2;
  yaw: number;
  resta: number;
  duracao: number;
  /** Como aparece: cruza correndo, espia atrás de algo ou por uma porta. */
  jeito: 'passa' | 'atras' | 'porta';
  fresta?: Fresta;
  /** Atravessa a vista enquanto some. */
  vel: Vec2;
}

export interface EstadoVultos {
  /** Segundos até o próximo. */
  espera: number;
  vulto: Vulto | null;
}

export interface ContextoVultos {
  jogador: { pos: Vec2; yaw: number };
  caixas: readonly Caixa[];
  /** Lugares de onde dá para espiar devagar. */
  esconderijos?: readonly Esconderijo[];
  rng: () => number;
  /** Falso durante perseguição ou captura: susto em cima de susto não. */
  calmo: boolean;
}

const INTERVALO = [18, 40] as const;
const DURACAO = [0.28, 0.6] as const;
const DISTANCIA = [3, 11] as const;
const ABERTURA = 0.75;
const TENTATIVAS = 16;

const entre = (rng: () => number, [min, max]: readonly [number, number]): number => min + rng() * (max - min);

export const criarVultos = (primeiraEspera: number): EstadoVultos => ({ espera: primeiraEspera, vulto: null });

const dentroDeAlguma = (p: Vec2, caixas: readonly Caixa[]): boolean =>
  caixas.some((c) => p.x > c.minX - 0.3 && p.x < c.maxX + 0.3 && p.z > c.minZ - 0.3 && p.z < c.maxZ + 0.3);

function aparecer({ jogador, caixas, rng }: ContextoVultos): Vulto | null {
  for (let i = 0; i < TENTATIVAS; i++) {
    const rumo = jogador.yaw + (rng() * 2 - 1) * ABERTURA;
    const longe = entre(rng, DISTANCIA);
    const f = frenteDe(rumo);
    const pos = v(jogador.pos.x + f.x * longe, jogador.pos.z + f.z * longe);
    if (dentroDeAlguma(pos, caixas) || !temLinhaDeVisao(jogador.pos, pos, caixas)) continue;
    const lado = direitaDe(rumo);
    const pressa = (rng() < 0.5 ? -1 : 1) * (2 + rng() * 4);
    const duracao = entre(rng, DURACAO);
    return { jeito: 'passa', pos, yaw: yawPara(pos, jogador.pos), resta: duracao, duracao, vel: v(lado.x * pressa, lado.z * pressa) };
  }
  return null;
}

export function passoVultos(
  estado: EstadoVultos,
  ctx: ContextoVultos,
  dt: number,
): { estado: EstadoVultos; surgiu: boolean } {
  const { vulto } = estado;
  if (vulto) {
    const resta = vulto.resta - dt;
    if (resta <= 0) return { estado: { espera: entre(ctx.rng, INTERVALO), vulto: null }, surgiu: false };
    const pos = v(vulto.pos.x + vulto.vel.x * dt, vulto.pos.z + vulto.vel.z * dt);
    return { estado: { ...estado, vulto: { ...vulto, pos, resta } }, surgiu: false };
  }
  if (!ctx.calmo) return { estado, surgiu: false };
  const espera = estado.espera - dt;
  if (espera > 0) return { estado: { espera, vulto: null }, surgiu: false };
  const novo = aparecer(ctx);
  return { estado: { espera: novo ? 0 : 2, vulto: novo }, surgiu: novo !== null };
}
