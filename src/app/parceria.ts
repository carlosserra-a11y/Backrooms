import { ehCorDoTraje, TRAJE_PADRAO, type CorDoTraje } from '../core/traje';
import { dist } from '../core/math';
import type { Entidade } from '../entity/entidade';
import { andarPorId } from '../floors/registro';
import type { AndarSim, CenaDeFase, Evento } from '../floors/tipos';
import { criarProtagonista } from '../render/personagens';
import { criarDupla, type Dupla } from '../rede/dupla';
import { abrirSala, entrarNaSala, type Ligacao, type Mensagem, type Queda } from '../rede/ligacao';
import { estadoNovo } from './nivel';

/** Muda quando os dois aparelhos deixarem de se entender. */
const VERSAO = 1;
/** Mais perto que isto, a câmera estaria dentro da cabeça dele. */
const DENTRO = 0.5;

export interface AcoesDaParceria {
  traje(): CorDoTraje;
  sala(codigo: string): void;
  ligou(anfitriao: boolean): void;
  caiu(motivo: Queda | 'versao'): void;
  /** O anfitrião abriu um andar. */
  carregar(id: string, estado: unknown, hora: number, mensagem?: string): void;
  /** O próximo andar já pode ser montado em segundo plano. */
  preparar(id: string, estado: unknown): void;
  /** O parceiro saiu pela porta do fim deste andar. */
  concluiu(id: string): void;
  /** O tempo acabou no aparelho do parceiro. */
  esgotou(id: string): void;
  eventos(eventos: Evento[]): void;
}

/** O modo de dois jogadores visto pelo jogo: sala, andar combinado e o corpo do parceiro. */
export function criarParceria(acoes: AcoesDaParceria) {
  let ligacao: Ligacao | null = null;
  let dupla: Dupla | null = null;
  let andar: AndarSim | null = null;
  let corDele: CorDoTraje = TRAJE_PADRAO;
  let corpo: ReturnType<typeof criarProtagonista> | null = null;
  let novoCorpo = true;
  let proximo: { id: string; estado: unknown } | null = null;

  const enviar = (m: Mensagem): void => ligacao?.enviar(m);

  function encerrar(): void {
    ligacao?.fechar();
    ligacao = dupla = null;
    if (andar) andar.parceiro = null;
    if (corpo) corpo.grupo.visible = false;
    andar = proximo = null;
  }

  function receber(m: Mensagem, anfitriao: boolean): void {
    if (m.t === 'oi') {
      if (m.v !== VERSAO) {
        encerrar();
        return acoes.caiu('versao');
      }
      corDele = ehCorDoTraje(m.cor) ? m.cor : TRAJE_PADRAO;
      dupla = criarDupla(anfitriao, enviar);
      return acoes.ligou(anfitriao);
    }
    if (!dupla) return;
    if ((m.t === 'andar' || m.t === 'prepara') && !anfitriao) {
      if (typeof m.id !== 'string' || !andarPorId(m.id)?.disponivel) return;
      if (m.t === 'prepara') return acoes.preparar(m.id, (proximo = { id: m.id, estado: m.o }).estado);
      andar = null;
      dupla.sair(Number(m.s) || 0);
      const hora = typeof m.h === 'number' && m.h >= 0 && m.h < 900 ? m.h : 0;
      return acoes.carregar(m.id, m.o, hora, typeof m.fala === 'string' ? m.fala.slice(0, 220) : undefined);
    }
    if (m.s !== dupla.volta || !andar) return;
    if (m.t === 'concluiu') return acoes.concluiu(andar.id);
    if (m.t === 'esgotou') return acoes.esgotou(andar.id);
    const eventos = dupla.receber(m);
    if (eventos.length) acoes.eventos(eventos);
  }

  const ouvinte = (anfitriao: boolean) => ({
    pronta: (codigo: string) => acoes.sala(codigo),
    ligou: () => enviar({ t: 'oi', v: VERSAO, cor: acoes.traje() }),
    recebeu: (m: Mensagem) => receber(m, anfitriao),
    caiu(motivo: Queda) {
      encerrar();
      acoes.caiu(motivo);
    },
  });

  return {
    abrir(): void {
      encerrar();
      ligacao = abrirSala(ouvinte(true));
    },
    entrar(codigo: string): void {
      encerrar();
      ligacao = entrarNaSala(codigo, ouvinte(false));
    },
    encerrar,
    /** Os dois aparelhos estão ligados. */
    get ativa() {
      return dupla !== null;
    },
    get convidado() {
      return dupla !== null && !dupla.anfitriao;
    },
    get hora() {
      return dupla?.hora ?? 0;
    },
    /** O estado inicial combinado de um andar. Quem criou a sala sorteia; o outro recebe. */
    estadoDe(id: string): unknown {
      if (proximo?.id === id) return proximo.estado;
      if (!dupla?.anfitriao) return undefined;
      proximo = { id, estado: estadoNovo(id) };
      enviar({ t: 'prepara', id, o: proximo.estado });
      return proximo.estado;
    },
    /** O anfitrião abre um andar: o outro vai junto. */
    abrirAndar(id: string, estado: unknown, hora: number, fala?: string): void {
      if (!dupla?.anfitriao) return;
      andar = proximo = null;
      dupla.sair(dupla.volta + 1);
      enviar({ t: 'andar', s: dupla.volta, id, o: estado, h: hora, ...(fala ? { fala } : {}) });
    },
    avisar(t: 'concluiu' | 'esgotou'): void {
      if (dupla) enviar({ t, s: dupla.volta });
    },
    /** O andar chegou: o corpo do parceiro entra na cena, com a luz dela. */
    chegou(novo: AndarSim, cena: CenaDeFase): void {
      if (!dupla) return;
      andar = novo;
      corpo = criarProtagonista(corDele);
      corpo.grupo.visible = false;
      novoCorpo = true;
      cena.iluminar?.(corpo.grupo);
      cena.scene.add(corpo.grupo);
      dupla.entrar(novo);
    },
    agiu: (antes: Entidade, eventos: readonly Evento[]): void => dupla?.agiu(antes, eventos),
    depois: (dt: number, antes: Entidade, eventos: readonly Evento[]): void => dupla?.depois(dt, antes, eventos),
    /** A cada quadro: conta onde você está e move o corpo dele. */
    quadro(dt: number, tempo: number, parado: boolean): void {
      if (!dupla || !andar) return;
      dupla.pulso(dt, parado);
      const p = dupla.parceiro;
      if (!corpo) return;
      if (!p) return void (corpo.grupo.visible = false);
      const { pos } = p.jogador;
      const antes = corpo.grupo.position;
      const longe = Math.hypot(pos.x - antes.x, pos.z - antes.z);
      // As notícias chegam 15 vezes por segundo: entre uma e outra o corpo desliza.
      const k = novoCorpo || longe > 4 ? 1 : Math.min(1, dt * 14);
      novoCorpo = false;
      const suave = { x: antes.x + (pos.x - antes.x) * k, z: antes.z + (pos.z - antes.z) * k };
      corpo.atualizar({ ...p.jogador, pos: suave }, dt, 0.2, tempo, p.naAgua);
      corpo.grupo.visible = dist(suave, andar.jogador.pos) > DENTRO;
    },
    /** Para a linha da tela: onde ele está. */
    get parceiro() {
      return dupla?.parceiro ?? null;
    },
  };
}
