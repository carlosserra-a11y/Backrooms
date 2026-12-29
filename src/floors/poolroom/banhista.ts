import { moverComColisao, temLinhaDeVisao, type Caixa } from '../../core/colisao';
import { ENTIDADE } from '../../core/config';
import { dist, v, yawPara, type Vec2 } from '../../core/math';
import { acharCaminho, pontoLivreAleatorio, type Grade } from '../../core/nav';
import { virarPara, type Entidade } from '../../entity/entidade';

/** Velocidades de nado, em m/s. Quem anda na água faz 1,75; quem corre, 3,15. */
const NADO = { rondando: 1.4, desconfiada: 2.4, perseguindo: 3 } as const;
const DESISTE_APOS = 4;
const ALCANCE = 1.5;

/** Perdeu o som: nada em círculos por perto antes de ir embora. */
const PERTO = 7;

export interface Ruido {
  ponto: Vec2;
  /** Até onde ele ouve, em metros. */
  alcance: number;
}

export interface ContextoBanhista {
  /** O que o jogador fez de barulho neste passo. */
  passos: Ruido | null;
  /** Boia ou válvula: some por cima dos passos. */
  isca: Vec2 | null;
  caixas: readonly Caixa[];
  grade: Grade;
  rng: () => number;
  fatorVelocidade: number;
}

const ouviu = (e: Entidade, r: Ruido | null): r is Ruido => r !== null && dist(e.pos, r.ponto) <= r.alcance;

function procurar(e: Entidade, ctx: ContextoBanhista): Entidade {
  let alvo = pontoLivreAleatorio(ctx.grade, ctx.rng);
  const { rastro } = e;
  if (!rastro || e.cantos <= 0) return { ...e, alvo, rastro: null, cantos: 0 };
  for (let i = 0; i < 40 && dist(alvo, rastro) > PERTO; i++) alvo = pontoLivreAleatorio(ctx.grade, ctx.rng);
  return { ...e, alvo, cantos: e.cantos - 1 };
}

function decidir(e: Entidade, ctx: ContextoBanhista, dt: number): Entidade {
  if (ctx.isca) return { ...e, modo: 'indo_casa', alvo: ctx.isca, semContato: 0 };
  if (ouviu(e, ctx.passos)) {
    // Primeiro barulho: vem ver. Continuou perto e fazendo barulho: caça.
    const caca = e.modo === 'perseguindo' || dist(e.pos, ctx.passos.ponto) < 6;
    return { ...e, modo: caca ? 'perseguindo' : 'desconfiada', alvo: ctx.passos.ponto, semContato: 0 };
  }
  if (e.modo === 'indo_casa') return { ...e, modo: 'rondando', alvo: null };
  if (e.modo === 'rondando') return e.alvo && dist(e.pos, e.alvo) > 0.6 ? e : procurar(e, ctx);
  const semContato = e.semContato + dt;
  return semContato < DESISTE_APOS ? { ...e, semContato } : { ...e, modo: 'rondando', alvo: null, semContato: 0, rastro: e.alvo, cantos: 2 };
}

/** Cego e só na água: segue o último barulho que ouviu. */
export function passoBanhista(antes: Entidade, ctx: ContextoBanhista, dt: number): Entidade {
  if (antes.modo === 'ausente' || antes.modo === 'vencida') return antes;
  const e = decidir(antes, ctx, dt);
  if (!e.alvo) return e;
  let { caminho, recalcularEm } = e;
  recalcularEm -= dt;
  if (recalcularEm <= 0 || !caminho.length || e.modo !== antes.modo) {
    caminho = acharCaminho(ctx.grade, e.pos, e.alvo) ?? [];
    recalcularEm = 0.4;
  }
  while (caminho.length > 1 && dist(e.pos, caminho[0]!) < 0.2) caminho = caminho.slice(1);
  const proximo = caminho[0];
  if (!proximo) return { ...e, alvo: e.modo === 'rondando' ? null : e.alvo, caminho, recalcularEm };
  const falta = dist(e.pos, proximo);
  const ritmo = e.modo === 'perseguindo' ? NADO.perseguindo : e.modo === 'rondando' ? NADO.rondando : NADO.desconfiada;
  const passo = Math.min(ritmo * ctx.fatorVelocidade * dt, falta);
  if (passo < 1e-4) return { ...e, caminho, recalcularEm };
  const delta = v(((proximo.x - e.pos.x) / falta) * passo, ((proximo.z - e.pos.z) / falta) * passo);
  return { ...e, pos: moverComColisao(e.pos, delta, ENTIDADE.raio, ctx.caixas), yaw: virarPara(e.yaw, yawPara(e.pos, proximo), dt, e.modo === 'perseguindo' ? ENTIDADE.giro.caca : ENTIDADE.giro.ronda), caminho, recalcularEm };
}

/** Acima disto (escada branca, plataforma) o braço dele não chega. */
export const FORA_DO_ALCANCE = 0.9;

/** Só agarra quem está na água ou na beira dela, e nunca através de parede. */
export const agarrou = (e: Entidade, jogador: Vec2, caixas: readonly Caixa[]): boolean =>
  e.modo === 'perseguindo' && dist(e.pos, jogador) < ALCANCE && temLinhaDeVisao(e.pos, jogador, caixas);
