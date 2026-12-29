import { moverComColisao, temLinhaDeVisao, type Caixa } from '../core/colisao';
import { ENTIDADE } from '../core/config';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../core/math';
import { acharCaminho, pontoLivreAleatorio, type Grade } from '../core/nav';

export type Modo = 'ausente' | 'rondando' | 'desconfiada' | 'perseguindo' | 'indo_casa' | 'na_casa' | 'batendo' | 'vencida';

export interface Entidade {
  readonly modo: Modo;
  readonly pos: Vec2;
  readonly yaw: number;
  readonly alvo: Vec2 | null;
  readonly caminho: readonly Vec2[];
  readonly recalcularEm: number;
  readonly semContato: number;
  /** Segundos que ainda fica parada dentro da casa. */
  readonly paradaPor: number;
  readonly presaPor: number;
  readonly esperaIsca: number;
  readonly esperaBatida: number;
  /** Onde ela te viu por último e quantos cantos ainda vai vasculhar em volta. */
  readonly rastro: Vec2 | null;
  readonly cantos: number;
  /** Segundos desde que começou o bote; 0 quando não está dando um. */
  readonly investida: number;
  readonly esperaInvestida: number;
  /** Direção do bote, travada quando ela dispara: sair de lado escapa. */
  readonly rumo: Vec2 | null;
}

export interface Isca {
  readonly ponto: Vec2;
  readonly area: Caixa;
}

export interface ContextoEntidade {
  jogador: { pos: Vec2; agachado: boolean; correndo: boolean; movendo: boolean; embalo?: Vec2 };
  caixas: readonly Caixa[];
  grade: Grade;
  rng: () => number;
  protegido: boolean;
  isca: Isca | null;
  fatorVelocidade: number;
  /** Vê e ouve mais longe (1 = normal). */
  faro?: number;
  /** Do lado de fora da porta atrás da qual o jogador se escondeu. */
  batida?: Vec2 | null;
  /** Lugares onde ela não pode surgir nem escolher como destino. */
  proibido?: (p: Vec2) => boolean;
}

export const criarEntidade = (pos: Vec2): Entidade => ({
  modo: 'ausente',
  pos,
  yaw: 0,
  alvo: null,
  caminho: [],
  recalcularEm: 0,
  semContato: 0,
  paradaPor: 0,
  presaPor: 0,
  esperaIsca: 0,
  esperaBatida: 0,
  rastro: null,
  cantos: 0,
  investida: 0,
  esperaInvestida: 0,
  rumo: null,
});

const inativa = (e: Entidade): boolean => e.modo === 'ausente' || e.modo === 'vencida';
const chegou = (e: Entidade): boolean => !e.alvo || dist(e.pos, e.alvo) < 0.6;

const dentro = (p: Vec2, c: Caixa): boolean => p.x > c.minX && p.x < c.maxX && p.z > c.minZ && p.z < c.maxZ;

function perceber(e: Entidade, ctx: ContextoEntidade): { vendo: boolean; ouvindo: boolean } {
  if (ctx.protegido) return { vendo: false, ouvindo: false };
  const j = ctx.jogador;
  const d = dist(e.pos, j.pos);
  const faro = ctx.faro ?? 1;
  const alcance = (j.agachado ? ENTIDADE.visaoAgachado : ENTIDADE.visao) * faro;
  const angulo = Math.abs(diferencaAngular(yawPara(e.pos, j.pos), e.yaw));
  const vendo =
    d <= alcance &&
    (d < ENTIDADE.sempreNota || angulo <= ENTIDADE.meioAngulo) &&
    temLinhaDeVisao(e.pos, j.pos, ctx.caixas);
  // Casa fechada abafa o som. Sem isto ela "ouve", não acha caminho e trava na porta.
  const ouvindo =
    !ctx.proibido?.(j.pos) &&
    ((j.correndo && d < ENTIDADE.ouveCorrendo * faro) || (j.movendo && !j.agachado && d < ENTIDADE.ouveAndando * faro));
  return { vendo, ouvindo };
}

const mudar = (e: Entidade, modo: Modo, alvo: Vec2 | null): Entidade => ({
  ...e,
  modo,
  alvo,
  caminho: modo === e.modo ? e.caminho : [],
  recalcularEm: modo === e.modo ? e.recalcularEm : 0,
});

/** Metade das vezes ronda perto do jogador, para o suspense existir num mapa grande. */
function novoDestino(ctx: ContextoEntidade): Vec2 {
  const perto = ctx.rng() < 0.5;
  let p = pontoAberto(ctx);
  for (let i = 0; perto && i < 30 && dist(p, ctx.jogador.pos) > 16; i++) p = pontoAberto(ctx);
  return p;
}

/** Vasculhando: um canto perto de onde te viu por último. Sem rastro, qualquer lugar. */
function proximoCanto(e: Entidade, ctx: ContextoEntidade): Entidade {
  if (!e.rastro || e.cantos <= 0 || ctx.protegido) return { ...mudar(e, 'rondando', novoDestino(ctx)), rastro: null, cantos: 0 };
  let p = pontoAberto(ctx);
  for (let i = 0; i < 40 && dist(p, e.rastro) > ENTIDADE.procura.raio; i++) p = pontoAberto(ctx);
  return { ...mudar(e, 'rondando', p), cantos: e.cantos - 1 };
}

/** Corta caminho: mira um pouco à frente de quem foge, se não houver parede entre os dois pontos. */
function adiante({ jogador: { pos, embalo }, caixas }: ContextoEntidade, de: Vec2): Vec2 {
  if (!embalo || dist(de, pos) < 3) return pos;
  const p = v(pos.x + embalo.x * ENTIDADE.antecipa, pos.z + embalo.z * ENTIDADE.antecipa);
  return temLinhaDeVisao(pos, p, caixas) ? p : pos;
}

/** Ponto livre que não fica dentro de casa fechada (de lá ela não sairia). */
function pontoAberto(ctx: ContextoEntidade): Vec2 {
  let p = pontoLivreAleatorio(ctx.grade, ctx.rng);
  for (let i = 0; i < 40 && ctx.proibido?.(p); i++) p = pontoLivreAleatorio(ctx.grade, ctx.rng);
  return p;
}

function decidirNaCasa(e: Entidade, ctx: ContextoEntidade, dt: number): Entidade {
  const paradaPor = e.paradaPor - dt;
  if (paradaPor > 0 && ctx.isca) return { ...e, paradaPor };
  return { ...mudar(e, 'rondando', null), paradaPor: 0, esperaIsca: ENTIDADE.pausaDaIsca };
}

function decidirPelaIsca(e: Entidade, ctx: ContextoEntidade, isca: Isca, vendo: boolean): Entidade {
  if (vendo && dist(e.pos, ctx.jogador.pos) <= ENTIDADE.largaIsca) {
    return { ...mudar(e, 'perseguindo', ctx.jogador.pos), semContato: 0 };
  }
  if (dentro(e.pos, isca.area) && dist(e.pos, isca.ponto) < 0.8) {
    return { ...mudar(e, 'na_casa', null), paradaPor: ENTIDADE.ficaNaCasa };
  }
  return mudar(e, 'indo_casa', isca.ponto);
}

function decidirLivre(
  e: Entidade,
  ctx: ContextoEntidade,
  percepcao: { vendo: boolean; ouvindo: boolean },
  dt: number,
): Entidade {
  const { vendo, ouvindo } = percepcao;
  if (vendo) return { ...mudar(e, 'perseguindo', adiante(ctx, e.pos)), semContato: 0, rastro: ctx.jogador.pos, cantos: ENTIDADE.procura.cantos };
  if (e.modo === 'perseguindo') {
    if (ctx.protegido) return mudar(e, 'rondando', null);
    if (ouvindo) return { ...e, alvo: ctx.jogador.pos, semContato: 0 };
    const semContato = e.semContato + dt;
    return semContato >= ENTIDADE.desisteApos ? proximoCanto(e, ctx) : { ...e, semContato };
  }
  if (ouvindo) return mudar(e, 'desconfiada', ctx.jogador.pos);
  if (e.modo === 'desconfiada' && !chegou(e) && !ctx.protegido) return e;
  if (e.modo === 'rondando' && !chegou(e)) return e;
  return proximoCanto(e, ctx);
}

function decidir(e: Entidade, ctx: ContextoEntidade, dt: number): Entidade {
  if (e.modo === 'na_casa') return decidirNaCasa(e, ctx, dt);
  const base = { ...e, esperaIsca: Math.max(0, e.esperaIsca - dt), esperaBatida: Math.max(0, e.esperaBatida - dt) };
  const percepcao = perceber(base, ctx);
  if (ctx.isca && base.esperaIsca <= 0) return decidirPelaIsca(base, ctx, ctx.isca, percepcao.vendo);
  if (ctx.batida && querBater(base, ctx.batida)) return decidirNaPorta(base, ctx, ctx.batida, dt);
  // A porta abriu (ou o jogador saiu) enquanto ela batia: volta a procurar.
  const livre = base.modo === 'batendo' ? { ...mudar(base, 'rondando', null), paradaPor: 0 } : base;
  return decidirLivre(livre, ctx, percepcao, dt);
}

const querBater = (e: Entidade, porta: Vec2): boolean =>
  e.esperaBatida <= 0 &&
  (e.modo === 'batendo' || e.modo === 'perseguindo' || e.modo === 'desconfiada' || dist(e.pos, porta) < ENTIDADE.ouvePorta);

function decidirNaPorta(e: Entidade, ctx: ContextoEntidade, porta: Vec2, dt: number): Entidade {
  if (dist(e.pos, porta) >= 0.7) return mudar(e, 'batendo', porta);
  const paradaPor = (e.paradaPor > 0 ? e.paradaPor : ENTIDADE.ficaBatendo) - dt;
  if (paradaPor <= 0) {
    return { ...mudar(e, 'rondando', novoDestino(ctx)), paradaPor: 0, esperaBatida: ENTIDADE.pausaDaBatida };
  }
  // yaw 0 olha para -z, que é o lado da porta.
  return { ...mudar(e, 'batendo', null), paradaPor, yaw: 0 };
}

const velocidadeDe = (modo: Modo): number =>
  modo === 'perseguindo' ? ENTIDADE.perseguir : modo === 'indo_casa' || modo === 'batendo' ? ENTIDADE.isca : ENTIDADE.rondar;

/** Entalada por tempo demais: reaparece longe, fora de vista. */
function desentalar(e: Entidade, ctx: ContextoEntidade): Entidade {
  let pos = pontoAberto(ctx);
  const aVista = (): boolean => dist(pos, ctx.jogador.pos) < 20 || temLinhaDeVisao(ctx.jogador.pos, pos, ctx.caixas);
  for (let i = 0; i < 50 && aVista(); i++) pos = pontoAberto(ctx);
  return { ...mudar(e, 'rondando', null), pos, presaPor: 0 };
}

/** Vira aos poucos para onde vai: nada de girar de um quadro para o outro. */
export function virarPara(yaw: number, alvo: number, dt: number, giro: number = ENTIDADE.giro.ronda): number {
  const falta = diferencaAngular(alvo, yaw);
  return Math.abs(falta) <= giro * dt ? alvo : yaw + Math.sign(falta) * giro * dt;
}

/** Aviso, disparada e cansaço. Devolve null quando ela deve andar como sempre. */
function investir(e: Entidade, ctx: ContextoEntidade, dt: number): Entidade | null {
  const { de, ate, aviso, dispara, cansada, ritmo, pausa } = ENTIDADE.investida;
  // Parada no grito ou presa por uma regra do andar: o bote espera.
  if (ctx.fatorVelocidade < 0.5) return null;
  const { pos } = ctx.jogador;
  if (e.investida === 0) {
    if (e.modo !== 'perseguindo' || e.semContato > 0 || e.esperaInvestida > 0 || ctx.protegido) return null;
    const d = dist(e.pos, pos);
    if (d < de || d > ate || !temLinhaDeVisao(e.pos, pos, ctx.caixas)) return null;
    return { ...e, investida: dt, rumo: null };
  }
  const t = e.investida + dt;
  if (ctx.protegido || t >= aviso + dispara + cansada) return { ...e, investida: 0, esperaInvestida: pausa, rumo: null, caminho: [], recalcularEm: 0 };
  if (t < aviso) return { ...e, investida: t, yaw: virarPara(e.yaw, yawPara(e.pos, pos), dt, ENTIDADE.giro.caca) };
  if (t >= aviso + dispara) return { ...e, investida: t };
  const d = Math.max(0.01, dist(e.pos, pos));
  const rumo = e.rumo ?? v((pos.x - e.pos.x) / d, (pos.z - e.pos.z) / d);
  const passo = ritmo * Math.min(1.1, ctx.fatorVelocidade) * dt;
  const novo = moverComColisao(e.pos, v(rumo.x * passo, rumo.z * passo), ENTIDADE.raio, ctx.caixas);
  // Casa fechada continua fechada para ela, mesmo no embalo.
  return { ...e, investida: t, rumo, pos: ctx.proibido?.(novo) ? e.pos : novo, yaw: yawPara(v(0, 0), rumo) };
}

function andar(e: Entidade, ctx: ContextoEntidade, dt: number): Entidade {
  if (e.modo === 'na_casa' || !e.alvo) return e;
  let { caminho, recalcularEm } = e;
  recalcularEm -= dt;
  if (recalcularEm <= 0 || caminho.length === 0) {
    caminho = acharCaminho(ctx.grade, e.pos, e.alvo) ?? [];
    recalcularEm = 0.4;
    // Vãos estreitos ficam fora da grade: caçando e com a presa à vista, vai direto.
    const fim = caminho.at(-1);
    const semSaida = !fim || dist(fim, e.alvo) > 0.5;
    if (semSaida && e.modo === 'perseguindo' && temLinhaDeVisao(e.pos, e.alvo, ctx.caixas)) caminho = [e.alvo];
  }
  while (caminho.length > 1 && dist(e.pos, caminho[0]!) < 0.2) caminho = caminho.slice(1);
  const proximo = caminho[0];
  if (!proximo) return { ...mudar(e, 'rondando', null), esperaIsca: 3 };

  const falta = dist(e.pos, proximo);
  const passo = Math.min(velocidadeDe(e.modo) * ctx.fatorVelocidade * dt, falta);
  if (passo < 1e-4) return { ...e, caminho, recalcularEm };
  const delta = v(((proximo.x - e.pos.x) / falta) * passo, ((proximo.z - e.pos.z) / falta) * passo);
  const pos = moverComColisao(e.pos, delta, ENTIDADE.raio, ctx.caixas);
  const presaPor = dist(pos, e.pos) < passo * 0.25 ? e.presaPor + dt : 0;
  const movida = { ...e, pos, yaw: virarPara(e.yaw, yawPara(e.pos, proximo), dt, e.modo === 'perseguindo' ? ENTIDADE.giro.caca : ENTIDADE.giro.ronda), caminho, recalcularEm, presaPor };
  return presaPor > ENTIDADE.presaApos ? desentalar(movida, ctx) : movida;
}

export function passoEntidade(e: Entidade, ctx: ContextoEntidade, dt: number): Entidade {
  if (inativa(e)) return e;
  const decidida = { ...decidir(e, ctx, dt), esperaInvestida: Math.max(0, e.esperaInvestida - dt) };
  return investir(decidida, ctx, dt) ?? andar(decidida, ctx, dt);
}

export function capturou(e: Entidade, jogador: Vec2, caixas: readonly Caixa[]): boolean {
  if (inativa(e)) return false;
  const barrada = e.modo === 'perseguindo' && e.presaPor > 0.4;
  const alcance = e.modo === 'na_casa' ? ENTIDADE.alcanceNaCasa : barrada ? ENTIDADE.alcanceEsticado : ENTIDADE.alcanceCaptura;
  return dist(e.pos, jogador) < alcance && temLinhaDeVisao(e.pos, jogador, caixas);
}
