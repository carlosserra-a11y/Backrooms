import { LIMITE_DO_ANDAR } from '../core/dia';
import { dist, type Vec2 } from '../core/math';
import type { Entidade, Modo } from '../entity/entidade';
import type { AndarSim, Evento } from '../floors/tipos';
import type { Jogador } from '../player/jogador';
import type { Mensagem } from './ligacao';

/**
 * Dois jogos, um andar. Cada aparelho simula o seu jogador; o progresso dos dois se soma; e o
 * chefe obedece a um aparelho por vez, o de quem está mais perto dele.
 */
export interface Parceiro {
  jogador: Jogador;
  naAgua: boolean;
  /** Na Sala dos Fundos: o chefe não entra. */
  aSalvo: boolean;
  /** Em pausa, no diário ou levando o susto. */
  parado: boolean;
  /** O Passageiro está na tela dele. */
  vendo: boolean;
}

const POR_SEGUNDO = 15;
/** Segundos sem notícia até contar o parceiro como ausente. */
const SILENCIO = 2;
/** O chefe só troca de aparelho se o outro estiver mais perto por esta folga. */
const FOLGA = 2;
const SALTO = 3;
const MODOS: readonly Modo[] = ['ausente', 'rondando', 'desconfiada', 'perseguindo', 'indo_casa', 'na_casa', 'batendo', 'vencida'];

const numero = (n: unknown, padrao = 0, limite = 1000): number => (typeof n === 'number' && Number.isFinite(n) ? Math.max(-limite, Math.min(limite, n)) : padrao);
const ponto = (p: unknown): Vec2 | null => (Array.isArray(p) && p.length === 2 && p.every((n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 1000) ? { x: p[0] as number, z: p[1] as number } : null);
const arredondar = (n: number): number => Math.round(n * 1000) / 1000;

const empacotar = (e: Entidade) => ({
  m: MODOS.indexOf(e.modo),
  p: [arredondar(e.pos.x), arredondar(e.pos.z)],
  y: arredondar(e.yaw),
  a: e.alvo && [arredondar(e.alvo.x), arredondar(e.alvo.z)],
  s: [e.semContato, e.paradaPor, e.presaPor, e.esperaIsca, e.esperaBatida, e.investida, e.esperaInvestida].map(arredondar),
});

export function lerEntidade(bruto: unknown): Entidade | null {
  if (!bruto || typeof bruto !== 'object') return null;
  const o = bruto as Record<string, unknown>;
  const pos = ponto(o.p);
  const modo = Number.isInteger(o.m) ? MODOS[o.m as number] : undefined;
  if (!pos || !modo) return null;
  const s = Array.isArray(o.s) ? o.s : [];
  return {
    modo,
    pos,
    yaw: numero(o.y),
    alvo: ponto(o.a),
    caminho: [],
    recalcularEm: 0,
    semContato: numero(s[0]),
    paradaPor: numero(s[1]),
    presaPor: numero(s[2]),
    esperaIsca: numero(s[3]),
    esperaBatida: numero(s[4]),
    investida: Math.max(0, numero(s[5], 0, 10)),
    esperaInvestida: Math.max(0, numero(s[6], 0, 60)),
    rastro: null,
    cantos: 0,
    rumo: null,
  };
}

const ativa = (e: Entidade): boolean => e.modo !== 'ausente' && e.modo !== 'vencida';

export function criarDupla(anfitriao: boolean, enviar: (m: Mensagem) => void) {
  let volta = 0;
  let sim: AndarSim | null = null;
  let parceiro: Parceiro | null = null;
  let calado = 0;
  let proximoEnvio = 0;
  let horaDele = 0;
  /** Quem manda no chefe, e quantas vezes o mando já trocou de mão. */
  let meu = anfitriao;
  let troca = 0;
  let segura = 0;
  let recebida: Entidade | null = null;
  /** Conta as mudanças no que vai e volta (portas, disjuntores): vale a mais nova. */
  let versao = 0;
  let vivoAntes = '';

  const presente = (): boolean => parceiro !== null && calado < SILENCIO;
  const alcancavel = (): boolean => presente() && !parceiro!.parado && !parceiro!.aSalvo;

  function tomar(tempo: number): void {
    meu = true;
    troca++;
    segura = tempo;
    proximoEnvio = 0;
  }

  function passar(): void {
    meu = false;
    troca++;
    recebida = sim!.entidade;
    enviar({ t: 'dono', s: volta, n: troca, e: empacotar(sim!.entidade) });
  }

  function mandarEstado(fala?: string): void {
    if (!sim) return;
    const vivo = JSON.stringify(sim.vivo?.() ?? null);
    if (vivo !== vivoAntes) versao++;
    vivoAntes = vivo;
    enviar({ t: 'estado', s: volta, o: sim.salvar(), v: versao, x: sim.vivo?.() ?? null, ...(fala ? { fala } : {}) });
  }

  function receberEstado(m: Mensagem): Evento[] {
    if (!sim) return [];
    const venceuAntes = sim.resolvido;
    sim.juntar(m.o);
    const v = numero(m.v, 0, 1e6);
    if (!sim.resolvido && (v > versao || (v === versao && !anfitriao))) {
      sim.porVivo?.(m.x);
      versao = v;
      vivoAntes = JSON.stringify(sim.vivo?.() ?? null);
    }
    const eventos: Evento[] = [];
    if (typeof m.fala === 'string' && m.fala) eventos.push({ tipo: 'mensagem', texto: `Seu parceiro: ${m.fala.slice(0, 220)}` });
    if (sim.resolvido && !venceuAntes) eventos.push({ tipo: 'som', nome: 'vitoria' }, { tipo: 'resolvido' });
    return [...eventos, { tipo: 'salvar' }];
  }

  function receberPresenca(m: Mensagem): Evento[] {
    const p = Array.isArray(m.p) ? m.p : [];
    const pos = ponto([p[0], p[1]]);
    if (!pos || !sim) return [];
    const f = numero(m.f, 0, 1023);
    const liga = (bit: number): boolean => (f & (1 << bit)) !== 0;
    calado = 0;
    parceiro = {
      jogador: { ...sim.jogador, pos, yaw: numero(p[2]), pitch: numero(p[3], 0, 1.6), altura: numero(p[4], 0, 50), velocidade: Math.abs(numero(p[5], 0, 20)), movendo: liga(0), correndo: liga(1), agachado: liga(2), noAr: liga(3), sentado: liga(4) },
      naAgua: liga(5),
      aSalvo: liga(6),
      parado: liga(7),
      vendo: liga(8),
    };
    horaDele = Math.min(LIMITE_DO_ANDAR, Math.max(0, numero(m.h)));
    const e = lerEntidade(m.e);
    const n = numero(m.n, 0, 1e6);
    if (!e || n < troca || (n === troca && meu)) return [];
    const surgiu = !ativa(sim.entidade) && ativa(e) && !sim.resolvido;
    [troca, meu, recebida] = [n, false, e];
    if (!sim.resolvido) sim.entidade = surgiu ? e : { ...e, pos: sim.entidade.pos };
    return surgiu ? [{ tipo: 'entidadeSurgiu' }] : [];
  }

  return {
    anfitriao,
    get volta() {
      return volta;
    },
    get parceiro() {
      return presente() ? parceiro : null;
    },
    get mandoNoChefe() {
      return meu;
    },
    /** A hora do andar no aparelho do outro: vale a mais adiantada. */
    get hora() {
      return presente() ? horaDele : 0;
    },
    /** Vai trocar de andar: o que ainda chegar do antigo é ignorado. */
    sair(novaVolta: number): void {
      volta = novaVolta;
      sim = null;
      parceiro = recebida = null;
      [meu, troca, segura, horaDele, versao, vivoAntes] = [anfitriao, 0, 0, 0, 0, ''];
    },
    entrar(novo: AndarSim): void {
      sim = novo;
      vivoAntes = JSON.stringify(novo.vivo?.() ?? null);
      enviar({ t: 'cheguei', s: volta });
    },
    /** Chame depois de qualquer ação sua no andar. */
    agiu(antes: Entidade, eventos: readonly Evento[]): void {
      if (!sim) return;
      const falas = eventos.some((e) => e.tipo === 'salvar') ? eventos.filter((e) => e.tipo === 'mensagem') : [];
      // Barulho e isca chamam o chefe: ele passa a obedecer a este aparelho.
      const mexeu = sim.entidade !== antes;
      const chamou = eventos.some((e) => e.tipo === 'salvar') && sim.entidade.modo !== 'perseguindo';
      if (!meu && (mexeu || chamou) && !sim.resolvido) tomar(8);
      if (eventos.length) mandarEstado(falas.at(-1)?.texto);
    },
    /** Depois de cada passo da simulação: decide de quem é o chefe e acerta a posição dele. */
    depois(dt: number, antes: Entidade, eventos: readonly Evento[]): void {
      if (!sim) return;
      calado += dt;
      segura = Math.max(0, segura - dt);
      sim.parceiro = presente() ? { pos: parceiro!.jogador.pos, vendo: parceiro!.vendo } : null;
      if (eventos.some((e) => e.tipo === 'salvar')) mandarEstado(eventos.some((e) => e.tipo === 'capturado') ? undefined : eventos.filter((e) => e.tipo === 'mensagem').at(-1)?.texto);
      if (sim.resolvido) return;
      const pego = eventos.some((e) => e.tipo === 'capturado');
      const agora = sim.entidade;
      if (meu) {
        if (!alcancavel()) return;
        if (pego) {
          // Um foi pego; o chefe fica onde estava e vai atrás do outro.
          sim.entidade = { ...antes, modo: 'rondando', alvo: null, caminho: [], recalcularEm: 0 };
          return passar();
        }
        if (segura > 0 || !ativa(agora)) return;
        const folga = dist(agora.pos, sim.jogador.pos) - dist(agora.pos, parceiro!.jogador.pos);
        if (sim.aSalvo || folga > FOLGA) passar();
        return;
      }
      if (!presente() || (parceiro!.parado && !sim.aSalvo)) return tomar(0);
      if (!pego && ((!ativa(antes) && ativa(agora)) || (ativa(antes) && dist(antes.pos, agora.pos) > SALTO))) return tomar(4);
      if (!recebida) return;
      const falta = dist(antes.pos, recebida.pos);
      const k = falta > 4 ? 1 : Math.min(1, dt * 10);
      sim.entidade = { ...recebida, pos: { x: antes.pos.x + (recebida.pos.x - antes.pos.x) * k, z: antes.pos.z + (recebida.pos.z - antes.pos.z) * k } };
    },
    /** Conta ao outro onde você está. `parado`: ninguém está simulando este lado. */
    pulso(dt: number, parado: boolean): void {
      if (!sim || (proximoEnvio -= dt) > 0) return;
      proximoEnvio = 1 / POR_SEGUNDO;
      const j = sim.jogador;
      const bits = [j.movendo && !parado, j.correndo, j.agachado, j.noAr, j.sentado, sim.naAgua, sim.aSalvo, parado, sim.vendo].reduce((n, b, i) => n | (b ? 1 << i : 0), 0);
      enviar({ t: 'p', s: volta, p: [j.pos.x, j.pos.z, j.yaw, j.pitch, j.altura, j.velocidade].map(arredondar), f: bits, h: arredondar(sim.hora), n: troca, ...(meu ? { e: empacotar(sim.entidade) } : {}) });
    },
    /** O que chega do outro aparelho sobre este andar. */
    receber(m: Mensagem): Evento[] {
      if (!sim || m.s !== volta) return [];
      if (m.t === 'p') return receberPresenca(m);
      if (m.t === 'estado') return receberEstado(m);
      if (m.t === 'cheguei') mandarEstado();
      if (m.t === 'dono') {
        const e = lerEntidade(m.e);
        const n = numero(m.n, 0, 1e6);
        if (!e || n <= troca) return [];
        [meu, troca, segura, proximoEnvio] = [true, n, 2, 0];
        if (!sim.resolvido) sim.entidade = { ...e, pos: dist(e.pos, sim.entidade.pos) > 4 ? e.pos : sim.entidade.pos };
      }
      return [];
    },
  };
}

export type Dupla = ReturnType<typeof criarDupla>;
