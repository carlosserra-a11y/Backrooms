import { moverComColisao, temLinhaDeVisao, type Caixa } from '../../core/colisao';
import { ENTIDADE } from '../../core/config';
import { diferencaAngular, direitaDe, dist, v, yawPara, type Vec2 } from '../../core/math';
import { acharCaminho, comprimentoCaminho, type Grade } from '../../core/nav';
import type { Entidade } from '../../entity/entidade';

/** Passos dele quando ninguém olha, em m/s. O jogador anda a 2,5 e corre a 4,5. */
export const RITMO = { longe: 1.9, perto: 3 } as const;
/** Metros de caminho em que ele percebe você e acelera. */
const PERCEBE = 13;
/** Meia largura do corpo: um ombro à mostra já conta como visto. */
const MEIO_CORPO = 0.42;
const DESISTE_DE_ANDAR = 2;

/** De onde se olha e a abertura do que cabe na tela, de lado a lado. */
export interface Olhar {
  pos: Vec2;
  yaw: number;
  /** Metade do campo de visão horizontal, em radianos. */
  meio: number;
}

/** Alguma parte dele aparece na tela? Paredes, pilares e móveis altos tapam. */
export function estaVisto(olhar: Olhar, alvo: Vec2, caixas: readonly Caixa[]): boolean {
  const lado = direitaDe(yawPara(olhar.pos, alvo));
  return [0, MEIO_CORPO, -MEIO_CORPO].some((d) => {
    const p = v(alvo.x + lado.x * d, alvo.z + lado.z * d);
    return Math.abs(diferencaAngular(yawPara(olhar.pos, p), olhar.yaw)) <= olhar.meio && temLinhaDeVisao(olhar.pos, p, caixas);
  });
}

export interface ContextoPassageiro {
  jogador: Vec2;
  caixas: readonly Caixa[];
  grade: Grade;
  fatorVelocidade: number;
  /** Aonde ir quando não há caminho até o jogador. */
  reserva: Vec2;
}

/** Um passo sem ninguém olhando: sempre na sua direção, sempre pelo chão, nunca através de nada. */
export function passoPassageiro(e: Entidade, ctx: ContextoPassageiro, dt: number): Entidade {
  if (e.modo === 'ausente' || e.modo === 'vencida') return e;
  let { caminho, recalcularEm } = e;
  recalcularEm -= dt;
  if (recalcularEm <= 0 || !caminho.length) {
    caminho = acharCaminho(ctx.grade, e.pos, ctx.jogador) ?? acharCaminho(ctx.grade, e.pos, ctx.reserva) ?? [];
    recalcularEm = 0.4;
  }
  while (caminho.length > 1 && dist(e.pos, caminho[0]!) < 0.2) caminho = caminho.slice(1);
  const perto = comprimentoCaminho(e.pos, caminho) < PERCEBE;
  const base: Entidade = { ...e, modo: perto ? 'perseguindo' : 'rondando', caminho, recalcularEm, yaw: yawPara(e.pos, ctx.jogador) };
  const proximo = caminho[0];
  if (!proximo) return { ...base, presaPor: e.presaPor + dt };
  const falta = dist(e.pos, proximo);
  const passo = Math.min((perto ? RITMO.perto : RITMO.longe) * ctx.fatorVelocidade * dt, falta);
  if (passo < 1e-4) return base;
  const delta = v(((proximo.x - e.pos.x) / falta) * passo, ((proximo.z - e.pos.z) / falta) * passo);
  const pos = moverComColisao(e.pos, delta, ENTIDADE.raio, ctx.caixas);
  return { ...base, pos, presaPor: dist(pos, e.pos) < passo * 0.25 ? e.presaPor + dt : 0 };
}

export const estaPreso = (e: Entidade): boolean => e.presaPor > DESISTE_DE_ANDAR;
