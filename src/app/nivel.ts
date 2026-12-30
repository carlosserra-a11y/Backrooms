import * as THREE from 'three';
import type { EmFatias } from '../core/fatias';
import { criarRng } from '../core/rng';
import type { CorDoTraje } from '../core/traje';
import { montarCenaBackroom } from '../floors/backroom/cena';
import { Andar2 } from '../floors/backroom/regras';
import { montarCenaKidcore } from '../floors/kidcore/cena';
import { Andar5 } from '../floors/kidcore/regras';
import { montarCenaNostalgia } from '../floors/nostalgia/cena';
import { Andar6 } from '../floors/nostalgia/regras';
import { montarCenaSoftdream } from '../floors/softdream/cena';
import { Andar8 } from '../floors/softdream/regras';
import { montarCenaSurreal } from '../floors/surreal/cena';
import { Andar7 } from '../floors/surreal/regras';
import { montarCenaLiminal } from '../floors/liminal/cena';
import { Andar4 } from '../floors/liminal/regras';
import { montarCenaPoolroom } from '../floors/poolroom/cena';
import { Andar3 } from '../floors/poolroom/regras';
import { montarCenaDreamcore } from '../floors/dreamcore/cena';
import { Andar1 } from '../floors/dreamcore/regras';
import { criarCenaSalaZero } from '../floors/salazero/cena';
import { v } from '../core/math';
import { criarEntidade } from '../entity/entidade';
import { criarJogador } from '../player/jogador';
import { SalaZero } from '../floors/salazero/regras';
import type { AndarSim, CenaDeFase, FaseSim } from '../floors/tipos';
import { descartarCena } from '../render/malhas';
import type { Renderizador, Trabalho } from '../render/renderizador';
import { assarAosPoucos, type Nome } from '../render/superficies';
import { grao } from '../render/texturas';
import { moldarAosPoucos } from '../render/traje';
import { luzDaLanterna } from './lanterna';

export interface Nivel {
  id: 'salazero' | 'andar' | 'menu' | 'galeria' | 'vazio';
  sim: FaseSim;
  cena: CenaDeFase;
}

type Fabrica = (camera: THREE.Camera, traje: CorDoTraje, salvo: unknown) => EmFatias<{ sim: AndarSim; cena: CenaDeFase }>;

const REGRAS = {
  dreamcore: (salvo: unknown) => new Andar1(criarRng(Date.now()), salvo),
  backroom: (salvo: unknown) => new Andar2(criarRng(Date.now()), salvo),
  poolroom: (salvo: unknown) => new Andar3(criarRng(Date.now()), salvo),
  liminal: (salvo: unknown) => new Andar4(criarRng(Date.now()), salvo),
  kidcore: (salvo: unknown) => new Andar5(criarRng(Date.now()), salvo),
  nostalgia: (salvo: unknown) => new Andar6(criarRng(Date.now()), salvo),
  surreal: (salvo: unknown) => new Andar7(criarRng(Date.now()), salvo),
  softdream: (salvo: unknown) => new Andar8(criarRng(Date.now()), salvo),
};

/** O estado de um andar recém-começado, já com os sorteios: em dupla os dois precisam do mesmo. */
export const estadoNovo = (id: string): unknown => (Object.hasOwn(REGRAS, id) ? REGRAS[id as keyof typeof REGRAS](undefined).salvar() : undefined);

/** Andar novo = uma linha em REGRAS, uma aqui e `disponivel: true` em `floors/registro.ts`. */
const FABRICAS: Record<string, Fabrica> = {
  *dreamcore(camera, traje, salvo) {
    const sim = REGRAS.dreamcore(salvo);
    return { sim, cena: yield* montarCenaDreamcore(sim, camera, traje) };
  },
  *backroom(_camera, traje, salvo) {
    const sim = REGRAS.backroom(salvo);
    return { sim, cena: yield* montarCenaBackroom(sim, traje) };
  },
  *poolroom(_camera, traje, salvo) {
    const sim = REGRAS.poolroom(salvo);
    return { sim, cena: yield* montarCenaPoolroom(sim, traje) };
  },
  *liminal(_camera, traje, salvo) {
    const sim = REGRAS.liminal(salvo);
    return { sim, cena: yield* montarCenaLiminal(sim, traje) };
  },
  *kidcore(_camera, traje, salvo) {
    const sim = REGRAS.kidcore(salvo);
    return { sim, cena: yield* montarCenaKidcore(sim, traje) };
  },
  *nostalgia(camera, traje, salvo) {
    const sim = REGRAS.nostalgia(salvo);
    return { sim, cena: yield* montarCenaNostalgia(sim, camera, traje) };
  },
  *surreal(camera, traje, salvo) {
    const sim = REGRAS.surreal(salvo);
    return { sim, cena: yield* montarCenaSurreal(sim, camera, traje) };
  },
  *softdream(camera, traje, salvo) {
    const sim = REGRAS.softdream(salvo);
    return { sim, cena: yield* montarCenaSoftdream(sim, camera, traje) };
  },
};

export function criarSalaZero(traje: CorDoTraje): Nivel {
  const sim = new SalaZero();
  return { id: 'salazero', sim, cena: criarCenaSalaZero(sim, traje) };
}

export function* criarAndar(id: string, camera: THREE.Camera, traje: CorDoTraje, salvo?: unknown): EmFatias<Nivel & { sim: AndarSim }> {
  const fabrica = FABRICAS[id];
  if (!fabrica) throw new Error(`Andar desconhecido: ${id}`);
  return { id: 'andar', ...(yield* fabrica(camera, traje, salvo)) };
}

/** Escurece a vila: pouca luz, névoa fechada e o céu de pesadelo. */
function anoitecer(scene: THREE.Scene): void {
  scene.traverse((objeto) => {
    if (objeto instanceof THREE.HemisphereLight || objeto instanceof THREE.DirectionalLight) objeto.intensity *= 0.16;
  });
  scene.fog = new THREE.Fog('#12060f', 7, 75);
}

/** O fundo do menu: a vila de noite, o Olho vermelho e alguém chegando perto. */
export function* criarMenu(camera: THREE.Camera, traje: CorDoTraje): EmFatias<Nivel & { sim: Andar1 }> {
  const sim = new Andar1(criarRng(1));
  sim.temCamera = true;
  sim.medo = 0.8;
  sim.noite = 1;
  sim.luzes = [true, false, false];
  sim.portas = sim.portas.map((_, i) => i % 3 === 0);
  sim.jogador = criarJogador(v(0, 8));
  sim.entidade = { ...criarEntidade(v(-3, 3)), modo: 'na_casa', yaw: Math.PI };
  const cena = yield* montarCenaDreamcore(sim, camera, traje, false);
  anoitecer(cena.scene);
  return { id: 'menu', sim, cena };
}

/** Tela preta de quando o jogo abre, enquanto a vila do menu ainda está sendo montada. */
export function criarVazio(): Nivel {
  return { id: 'vazio', sim: new SalaZero(), cena: { scene: new THREE.Scene(), terceira: () => {}, atualizar: () => {} } };
}

/** Para onde o jogo vai ou pode ir em seguida. */
export type Destino = { tipo: 'menu' } | { tipo: 'salazero' } | { tipo: 'andar'; id: string; salvo?: unknown };

/** Dois destinos com a mesma chave dão no mesmo nível. No menu o corpo não aparece: o traje não conta. */
export const chaveDe = (d: Destino, traje: CorDoTraje): string =>
  JSON.stringify(d.tipo === 'menu' ? [d.tipo] : d.tipo === 'andar' ? [d.tipo, d.id, d.salvo ?? null, traje] : [d.tipo, traje]);

/** Superfícies calculadas em fatias antes de montar a cena. O que faltar aqui é calculado na montagem, de uma vez. */
const DA_SALA: readonly Nome[] = ['papel', 'carpete', 'forro', 'madeira'];
const DA_VILA: readonly Nome[] = [...DA_SALA, 'grama', 'terra', 'tabuas', 'florido', 'estofado', 'ripado', 'telha', 'casca'];
const SUPERFICIES: Record<string, readonly Nome[]> = { menu: DA_VILA, salazero: DA_SALA, dreamcore: DA_VILA, backroom: [...DA_SALA, 'estofado'], poolroom: [...DA_SALA, 'estofado'], liminal: [...DA_SALA, 'estofado', 'grama'], kidcore: [...DA_SALA, 'estofado'], nostalgia: DA_VILA, surreal: DA_VILA, softdream: DA_VILA };

function* criarNivel(d: Destino, camera: THREE.Camera, traje: CorDoTraje): EmFatias<Nivel> {
  if (d.tipo === 'menu') return yield* criarMenu(camera, traje);
  if (d.tipo === 'salazero') return criarSalaZero(traje);
  return yield* criarAndar(d.id, camera, traje, d.salvo);
}

export interface Etapa {
  nome: string;
  trabalho: () => Trabalho;
}

/** `ms`: processador somado. `maior`: a fatia mais longa (o que trava). `espera`: tempo até a placa responder. */
export interface TempoDaEtapa {
  nome: string;
  ms: number;
  maior: number;
  espera: number;
}

/** Promessa que não volta (placa perdida) não pode prender o jogador na tela de carregamento. */
const ESPERA_MAXIMA = 25000;

/** Faz as etapas em fatias, só enquanto couber no orçamento de cada quadro. */
export function criarPreparo(etapas: readonly Etapa[], relogio: () => number = () => performance.now()) {
  const tempos: TempoDaEtapa[] = [];
  let indice = 0;
  let atual: Trabalho | null = null;
  let esperando = false;
  let cancelado = false;
  let falha: unknown = null;

  function esperar(promessa: Promise<unknown>, tempo: TempoDaEtapa): void {
    esperando = true;
    const inicio = relogio();
    let prazo: ReturnType<typeof setTimeout>;
    const limite = new Promise((r) => (prazo = setTimeout(r, ESPERA_MAXIMA)));
    // Falhar aqui só quer dizer que o nível entra menos aquecido.
    void Promise.race([promessa, limite])
      .catch(() => undefined)
      .then(() => {
        clearTimeout(prazo);
        tempo.espera += relogio() - inicio;
        esperando = false;
      });
  }

  return {
    tempos,
    get pronto() {
      return indice >= etapas.length;
    },
    get falha() {
      return falha;
    },
    cancelar(): void {
      cancelado = true;
    },
    avancar(orcamento: number): void {
      const inicio = relogio();
      while (!cancelado && !esperando && falha === null && indice < etapas.length) {
        const { nome, trabalho } = etapas[indice]!;
        if (!atual) {
          atual = trabalho();
          tempos.push({ nome, ms: 0, maior: 0, espera: 0 });
        }
        const tempo = tempos.at(-1)!;
        const antes = relogio();
        try {
          const passo = atual.next();
          if (passo.done) {
            atual = null;
            indice++;
          } else if (passo.value) esperar(passo.value, tempo);
        } catch (erro) {
          falha = erro ?? new Error('Falha ao preparar o nível.');
        }
        const agora = relogio();
        tempo.ms += agora - antes;
        tempo.maior = Math.max(tempo.maior, agora - antes);
        if (agora - inicio >= orcamento) return;
      }
    },
  };
}

type Placa = Pick<Renderizador, 'camera' | 'comSombra' | 'prepararReflexo' | 'prepararShaders' | 'enviarTexturas' | 'aquecer' | 'soltarCena'>;

interface Vaga {
  chave: string;
  nivel: Nivel | null;
  preparo: ReturnType<typeof criarPreparo>;
  sombra: boolean;
}

/**
 * Antessala: monta e aquece um nível por vez, em segundo plano, para a troca ser só trocar ponteiros.
 * `extras`: objetos que acompanham o jogador de cena em cena. `guardarMenu`: não reconstruir a vila a cada volta.
 */
export function criarAntessala(render: Placa, extras: readonly THREE.Object3D[], guardarMenu: boolean) {
  let vaga: Vaga | null = null;
  let menu: Nivel | null = null;
  const lixo: Nivel[] = [];
  const historico: { chave: string; etapas: readonly TempoDaEtapa[] }[] = [];
  /** A lanterna entra na cena junto com a câmera: os shaders já precisam contar com ela. */
  const luz = luzDaLanterna();

  const naPlaca = (v: Vaga): Etapa[] => [
    { nome: 'reflexo', trabalho: () => render.prepararReflexo(v.nivel!.cena.scene, v.nivel!.cena.reflexo) },
    { nome: 'shaders', trabalho: () => render.prepararShaders(v.nivel!.cena.scene, luz, extras) },
    { nome: 'texturas na placa', trabalho: () => render.enviarTexturas(v.nivel!.cena.scene, extras) },
    { nome: 'aquecimento', trabalho: () => render.aquecer(v.nivel!.cena.scene, luz) },
  ];

  function montar(v: Vaga, destino: Destino, traje: CorDoTraje): Etapa[] {
    const nomes = SUPERFICIES[destino.tipo === 'andar' ? destino.id : destino.tipo] ?? [];
    return [
      {
        nome: 'superficies',
        *trabalho() {
          for (const nome of nomes) yield* aosPoucos(assarAosPoucos(nome));
          grao();
        },
      },
      // O fundo do menu nunca mostra o seu corpo.
      ...(destino.tipo === 'menu' ? [] : [{ nome: 'traje', trabalho: () => aosPoucos(moldarAosPoucos()) }]),
      {
        nome: 'cena',
        *trabalho() {
          v.nivel = yield* criarNivel(destino, render.camera, traje);
          yield;
          // Só a imagem, nunca a simulação: deixa luzes e objetos como no primeiro quadro.
          v.nivel.cena.atualizar(1 / 60, 0);
        },
      },
      ...naPlaca(v),
    ];
  }

  function* aosPoucos(conta: Generator<undefined, void>): Trabalho {
    while (!conta.next().done) yield;
  }

  function descartar(nivel: Nivel): void {
    if (nivel !== menu) lixo.push(nivel);
  }

  /** Mudou a qualidade com o nível já montado: só a parte da placa é refeita. */
  function conferirSombra(v: Vaga): void {
    if (v.sombra === render.comSombra) return;
    v.sombra = render.comSombra;
    if (!v.nivel) return;
    v.preparo.cancelar();
    v.preparo = criarPreparo(naPlaca(v));
  }

  function planejar(destino: Destino, traje: CorDoTraje): void {
    const chave = chaveDe(destino, traje);
    if (vaga?.chave === chave && (vaga.nivel || vaga.preparo.falha === null)) return;
    largar();
    const guardado = destino.tipo === 'menu' ? menu : null;
    const nova: Vaga = { chave, nivel: guardado, preparo: criarPreparo([]), sombra: render.comSombra };
    if (!guardado) nova.preparo = criarPreparo(montar(nova, destino, traje));
    vaga = nova;
  }

  function largar(): void {
    vaga?.preparo.cancelar();
    if (vaga?.nivel) descartar(vaga.nivel);
    vaga = null;
  }

  return {
    planejar,
    descartar,
    get ocupada() {
      return vaga !== null;
    },
    /** Ainda há trabalho em segundo plano. */
    get trabalhando() {
      return vaga !== null && !vaga.preparo.pronto && vaga.preparo.falha === null;
    },
    /** Falha na placa não impede de jogar: o nível entra e compila na hora, como antes. */
    get pronto() {
      return vaga !== null && vaga.nivel !== null && (vaga.preparo.pronto || vaga.preparo.falha !== null);
    },
    /** Não deu para montar o nível. */
    get falha() {
      return vaga && !vaga.nivel ? vaga.preparo.falha : null;
    },
    avancar(orcamento: number): void {
      const velho = lixo.shift();
      if (velho) {
        render.soltarCena(velho.cena.scene);
        descartarCena(velho.cena.scene);
        return;
      }
      if (!vaga) return;
      conferirSombra(vaga);
      vaga.preparo.avancar(orcamento);
    },
    tirar(): Nivel {
      if (!vaga?.nivel) throw new Error('Nenhum nível preparado.');
      const { chave, nivel, preparo } = vaga;
      historico.push({ chave, etapas: preparo.tempos });
      if (historico.length > 10) historico.shift();
      if (nivel.id === 'menu' && guardarMenu) menu = nivel;
      vaga = null;
      return nivel;
    },
    /** Tempos em ms, para a depuração. */
    relatorio: () => ({
      agora: vaga && { chave: vaga.chave, pronto: vaga.preparo.pronto, falha: vaga.preparo.falha, etapas: vaga.preparo.tempos },
      historico: [...historico],
    }),
  };
}
