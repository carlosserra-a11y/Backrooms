import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { DirectionalLight, Group, Light, Mesh, PerspectiveCamera, Scene, type Object3D } from 'three';
import { Motor } from '../src/audio/motor';
import { caixa, moverComColisao, type Caixa } from '../src/core/colisao';
import { criarEntrada } from '../src/core/entrada';
import { v, type Vec2 } from '../src/core/math';
import { acharCaminho } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarDeposito, savePadrao, type Save } from '../src/core/save';
import { vetorDoJoystick } from '../src/core/toque';
import { CASAS, dentroDe, pontosDaCasa } from '../src/floors/dreamcore/casas';
import { PONTOS } from '../src/floors/dreamcore/layout';
import { Andar1 } from '../src/floors/dreamcore/regras';
import { ANDARES, proximoAndar } from '../src/floors/registro';
import { SalaZero } from '../src/floors/salazero/regras';
import { criarJogador, passoJogador } from '../src/player/jogador';
import { CameraJogo } from '../src/render/camera';
import { resumoDoArquivo } from '../src/ui/resumo';
import { criarToque } from '../src/ui/toque';

/*
 * Vistoria (docs/VISTORIA-BUGS.md). `test.fails` = defeito confirmado que ainda
 * existe: quando alguém corrigir, o teste "quebra" e deve virar `test` comum.
 */

const DT = 1 / 60;
const parado = { frente: 0, lado: 0, correr: false, agachar: false, pular: false };

// ---------- Página de mentira: só o que o jogo usa do navegador ----------

class No extends EventTarget {
  filhos: (No | string)[] = [];
  className = '';
  hidden = false;
  disabled = false;
  offsetWidth = 0;
  atributos: Record<string, string> = {};
  style = { setProperty: () => {}, removeProperty: () => {} };
  classList = {
    toggle: (c: string, liga?: boolean) => this.marcar(c, liga ?? !this.classes().includes(c)),
    add: (c: string) => this.marcar(c, true),
    remove: (...cs: string[]) => cs.forEach((c) => this.marcar(c, false)),
  };
  constructor(readonly tag = 'div') {
    super();
  }
  classes = (): string[] => this.className.split(' ').filter(Boolean);
  private marcar(c: string, liga: boolean): void {
    this.className = [...this.classes().filter((x) => x !== c), ...(liga ? [c] : [])].join(' ');
  }
  append(...nos: (No | string)[]): void {
    this.filhos.push(...nos);
  }
  replaceChildren(...nos: (No | string)[]): void {
    this.filhos = nos;
  }
  setAttribute(nome: string, valor: string): void {
    this.atributos[nome] = valor;
  }
  focus(): void {}
  remove(): void {}
  setPointerCapture(): void {}
  requestPointerLock(): void {}
  get firstElementChild(): No | undefined {
    return this.todos()[0];
  }
  get textContent(): string {
    return this.filhos.map((f) => (typeof f === 'string' ? f : f.textContent)).join('');
  }
  set textContent(texto: string) {
    this.filhos = [texto];
  }
  todos(): No[] {
    return this.filhos.flatMap((f) => (typeof f === 'string' ? [] : [f, ...f.todos()]));
  }
  querySelector(seletor: string): No | null {
    return this.todos().find((n) => n.classes().includes(seletor.slice(1))) ?? null;
  }
}

const evento = (tipo: string, dados: object = {}): Event => Object.assign(new Event(tipo, { cancelable: true }), dados);

let janela: EventTarget;
let documento: EventTarget & { hidden: boolean; documentElement: { requestFullscreen?: () => Promise<void> } };
let guardado: Map<string, string>;

function abrirPagina(toque = false): void {
  guardado = new Map();
  const localStorage = {
    getItem: (k: string) => guardado.get(k) ?? null,
    setItem: (k: string, valor: string) => void guardado.set(k, valor),
    removeItem: (k: string) => void guardado.delete(k),
  };
  janela = Object.assign(new EventTarget(), {
    localStorage,
    innerWidth: 800,
    location: { search: '' },
    matchMedia: () => ({ matches: toque }),
  });
  documento = Object.assign(new EventTarget(), {
    hidden: false,
    pointerLockElement: null,
    exitPointerLock: () => {},
    createElement: (tag: string) => new No(tag),
    querySelector: () => null,
    documentElement: { requestFullscreen: () => Promise.resolve() } as { requestFullscreen?: () => Promise<void> },
  });
  vi.stubGlobal('window', janela);
  vi.stubGlobal('document', documento);
  vi.stubGlobal('screen', {});
  vi.stubGlobal('requestAnimationFrame', () => 0);
}

// ---------- O que depende da placa de vídeo ou de arquivos de outros agentes ----------

const desenhar = vi.hoisted(() => vi.fn());
/** Como o preparo do próximo nível responde: pronto na hora, ainda montando ou com erro. */
const preparo = vi.hoisted(() => ({ pronto: true, falha: null as Error | null }));

vi.mock('../src/render/renderizador', () => ({
  Renderizador: class {
    camera = new PerspectiveCamera();
    desenhar = desenhar;
    usarCena(): void {}
    definirQualidade(): void {}
    definirNitidez(): void {}
    definirFov(): void {}
    fotografar = (): Promise<null> => Promise.resolve(null);
  },
}));
vi.mock('../src/render/vulto', () => ({ criarFigura: () => ({ malha: new Group(), atualizar: () => {} }) }));
vi.mock('../src/app/galeria', () => ({ FICHAS: [], criarGaleria: () => ({}) }));
vi.mock('../src/app/nivel', () => {
  const cena = () => ({ scene: new Scene(), terceira: () => {}, atualizar: () => {} });
  const andar = (id: string, salvo?: unknown) => Object.assign(new Andar1(criarRng(1), salvo), { id });
  type Ida = { tipo: string; id: string; salvo?: unknown };
  // As regras do andar 2 têm testes próprios: aqui só interessa a passagem.
  const criar = ({ tipo, id, salvo }: Ida) =>
    tipo === 'salazero'
      ? { id: 'salazero', sim: new SalaZero(), cena: cena() }
      : { id: tipo, sim: andar(tipo === 'menu' ? 'dreamcore' : id, salvo), cena: cena() };
  return {
    criarVazio: () => ({ id: 'vazio', sim: new SalaZero(), cena: cena() }),
    // O preparo em fatias tem testes próprios (preparo.test.ts): aqui todo nível já nasce pronto.
    criarAntessala: () => {
      let ida: Ida | null = null;
      return {
        planejar: (destino: Ida) => void (ida = destino),
        tirar: () => criar(ida!),
        avancar: () => {},
        descartar: () => {},
        relatorio: () => ({}),
        get pronto() {
          return preparo.pronto;
        },
        get falha() {
          return preparo.falha;
        },
        ocupada: true,
        trabalhando: false,
      };
    },
  };
});

async function ligarJogo(save?: Save) {
  if (save) guardado.set('portazero.save', JSON.stringify(save));
  const { criarJogo } = await import('../src/app/jogo');
  const raiz = new No();
  const canvas = new No('canvas');
  const jogo = criarJogo(canvas as unknown as HTMLCanvasElement, raiz as unknown as HTMLElement);
  jogo.iniciar();
  return {
    raiz,
    canvas,
    ...jogo.interno,
    sim: () => jogo.interno.nivel().sim as Andar1,
    /** O jogo grava num momento de folga; fechar a página é o que força o que falta. */
    salvo(): Save {
      janela.dispatchEvent(evento('pagehide'));
      return JSON.parse(guardado.get('portazero.save') ?? 'null') as Save;
    },
    clicar(texto: string): void {
      const b = raiz.todos().find((n) => n.tag === 'button' && n.textContent.includes(texto));
      if (!b) throw new Error(`Sem botão "${texto}"`);
      b.dispatchEvent(evento('click'));
    },
  };
}
type JogoLigado = Awaited<ReturnType<typeof ligarJogo>>;

const VENCIDO = { temCamera: true, luzes: [true, true, true], resolvido: true };

function sairDoAndar(jogo: JogoLigado): void {
  jogo.sim().jogador = criarJogador(PONTOS.saidaAndar);
  jogo.comando('interagir');
}

beforeEach(() => {
  abrirPagina();
  desenhar.mockClear();
  Object.assign(preparo, { pronto: true, falha: null });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// ---------- Passagem de andar e saves ----------

describe('passagem de andar', () => {
  test('sair do andar 1 abre o andar 2 e já grava os dois fatos', async () => {
    const jogo = await ligarJogo({ ...savePadrao(), andar: { id: 'dreamcore', estado: VENCIDO } });
    jogo.clicar('Continuar');
    sairDoAndar(jogo);
    expect(jogo.sim().id).toBe('backroom');
    expect(jogo.estado()).toBe('jogando');
    expect(jogo.salvo()).toMatchObject({ concluidos: ['dreamcore'], andar: { id: 'backroom' } });
  });

  test('apertar E várias vezes na saída não pula o andar 2', async () => {
    const jogo = await ligarJogo({ ...savePadrao(), andar: { id: 'dreamcore', estado: VENCIDO } });
    jogo.clicar('Continuar');
    jogo.sim().jogador = criarJogador(PONTOS.saidaAndar);
    for (let i = 0; i < 4; i++) janela.dispatchEvent(evento('keydown', { code: 'KeyE' }));
    jogo.quadro(DT);
    expect(jogo.sim().id).toBe('backroom');
    expect(jogo.salvo().concluidos).toEqual(['dreamcore']);
  });

  test('save antigo de quem já venceu o andar 1 continua no andar 2', async () => {
    const jogo = await ligarJogo({ ...savePadrao(), concluidos: ['dreamcore'], tempo: 600 });
    jogo.clicar('Continuar');
    expect(jogo.sim().id).toBe('backroom');
    expect(jogo.salvo()).toMatchObject({ concluidos: ['dreamcore'], tempo: 600 });
  });

  test('vencer o andar 3 leva direto ao andar 4', async () => {
    const jogo = await ligarJogo({ ...savePadrao(), concluidos: ['dreamcore', 'backroom'], andar: { id: 'poolroom', estado: VENCIDO } });
    jogo.clicar('Continuar');
    sairDoAndar(jogo);
    expect(jogo.estado()).toBe('jogando');
    expect(jogo.sim().id).toBe('liminal');
    expect(jogo.salvo()).toMatchObject({ concluidos: ['dreamcore', 'backroom', 'poolroom'], andar: { id: 'liminal' } });
  });

  test('vencer o andar 4 leva direto ao andar 5', async () => {
    const antes = ['dreamcore', 'backroom', 'poolroom'];
    const jogo = await ligarJogo({ ...savePadrao(), concluidos: antes, andar: { id: 'liminal', estado: VENCIDO } });
    jogo.clicar('Continuar');
    sairDoAndar(jogo);
    expect(jogo.sim().id).toBe('kidcore');
    expect(jogo.salvo()).toMatchObject({ concluidos: [...antes, 'liminal'], andar: { id: 'kidcore' } });
  });

  test('vencer o andar 5 leva ao 6, o 6 ao 7, e o 7 ao 8', async () => {
    const antes = ['dreamcore', 'backroom', 'poolroom', 'liminal'];
    for (const [id, seguinte] of [['kidcore', 'nostalgia'], ['nostalgia', 'surreal'], ['surreal', 'softdream']] as const) {
      const jogo = await ligarJogo({ ...savePadrao(), concluidos: [...antes], andar: { id, estado: VENCIDO } });
      jogo.clicar('Continuar');
      sairDoAndar(jogo);
      expect(jogo.sim().id).toBe(seguinte);
      antes.push(id);
    }
  });

  test('vencer o último andar que existe mostra o fim e não trava', async () => {
    const antes = ['dreamcore', 'backroom', 'poolroom', 'liminal', 'kidcore', 'nostalgia', 'surreal'];
    const jogo = await ligarJogo({ ...savePadrao(), concluidos: antes, andar: { id: 'softdream', estado: VENCIDO } });
    jogo.clicar('Continuar');
    sairDoAndar(jogo);
    expect(jogo.estado()).toBe('fim');
    expect(jogo.salvo()).toMatchObject({ concluidos: [...antes, 'softdream'], andar: null });
    jogo.clicar('Voltar ao menu');
    expect(jogo.estado()).toBe('menu');
  });

  test('save apontando para um andar que ainda não existe não quebra', async () => {
    const save = { ...savePadrao(), concluidos: ['dreamcore'], andar: { id: 'analog', estado: {} } };
    expect(resumoDoArquivo(save).titulo).toContain('Andar 2');
    const jogo = await ligarJogo(save);
    jogo.clicar('Continuar');
    expect(jogo.sim().id).toBe('backroom');
  });

  test('escolher outro andar avisa antes de trocar e só então perde a partida em andamento', async () => {
    const emAndamento = { id: 'backroom', estado: { ordem: [1, 0, 2], desligados: 2 } };
    const jogo = await ligarJogo({ ...savePadrao(), concluidos: ['dreamcore'], andar: emAndamento });
    jogo.clicar('Fases');
    jogo.clicar('1. Dream Core');
    expect(jogo.estado()).toBe('menu');
    expect(jogo.salvo().andar).toEqual(emAndamento);
    jogo.clicar('Ir para o andar 1');
    expect(jogo.salvo()).toMatchObject({ concluidos: ['dreamcore'], andar: { id: 'dreamcore' } });
  });

  test('um andar desconhecido não tem próximo', () => {
    expect(proximoAndar('nao-existe')).toBeNull();
  });

  test('o último da lista não tem próximo', () => {
    expect(proximoAndar(ANDARES.at(-1)!.id)).toBeNull();
  });
});

// ---------- Pausa, foco, diário e toque ----------

describe('pausa, foco e diário', () => {
  const tecla = (code: string, repeat = false): void => void janela.dispatchEvent(evento('keydown', { code, repeat }));

  test('pausar solta as teclas e segurar E não repete a ação', async () => {
    const entrada = criarEntrada(new No() as unknown as HTMLCanvasElement, () => true, () => false);
    tecla('KeyW');
    tecla('KeyE');
    tecla('KeyE', true);
    expect(entrada.consumirComandos()).toEqual(['interagir']);
    expect(entrada.intencao().frente).toBe(1);
    janela.dispatchEvent(evento('blur'));
    expect(entrada.intencao()).toEqual(parado);
  });

  test('o tempo do andar não corre com o diário aberto, e Tab fecha', async () => {
    const jogo = await ligarJogo();
    jogo.andar('dreamcore', { temCamera: true });
    const antes = jogo.sim().jogador.pos;
    tecla('Tab');
    jogo.quadro(DT);
    expect(jogo.estado()).toBe('diario');
    tecla('KeyW');
    for (let i = 0; i < 30; i++) jogo.quadro(DT);
    expect(jogo.sim().jogador.pos).toEqual(antes);
    tecla('Tab');
    jogo.quadro(DT);
    expect(jogo.estado()).toBe('jogando');
  });

  test('girar o celular (ou mudar a janela) em pausa redesenha o fundo', async () => {
    const jogo = await ligarJogo();
    jogo.andar('dreamcore', { temCamera: true });
    jogo.quadro(DT);
    jogo.comando('pausa');
    expect(jogo.estado()).toBe('pausado');
    desenhar.mockClear();
    janela.dispatchEvent(evento('resize'));
    jogo.quadro(DT);
    expect(desenhar).toHaveBeenCalled();
  });

  test('esconder a aba no menu silencia o jogo', async () => {
    const suspender = vi.spyOn(Motor.prototype, 'suspender');
    await ligarJogo();
    documento.hidden = true;
    documento.dispatchEvent(evento('visibilitychange'));
    expect(suspender).toHaveBeenCalled();
  });

  test('esconder a aba jogando pausa e silencia', async () => {
    const suspender = vi.spyOn(Motor.prototype, 'suspender');
    const jogo = await ligarJogo();
    jogo.andar('dreamcore', { temCamera: true });
    documento.hidden = true;
    documento.dispatchEvent(evento('visibilitychange'));
    expect(jogo.estado()).toBe('pausado');
    expect(suspender).toHaveBeenCalled();
  });
});

describe('celular', () => {
  const primeiroToque = async (): Promise<number> => {
    const iniciar = vi.spyOn(Motor.prototype, 'iniciar');
    await ligarJogo();
    // Num EventTarget o erro do ouvinte não volta para cá: vira exceção solta. Por isso o ouvinte é chamado direto.
    try {
      ouvintesDeToque.forEach((f) => f());
    } catch {
      // O navegador também só registraria o erro no console.
    }
    return iniciar.mock.calls.length;
  };
  let ouvintesDeToque: (() => void)[] = [];

  beforeEach(() => {
    abrirPagina(true);
    ouvintesDeToque = [];
    const original = janela.addEventListener.bind(janela);
    janela.addEventListener = ((tipo: string, f: () => void, o?: AddEventListenerOptions) => {
      if (tipo === 'pointerup' && o?.once) ouvintesDeToque.push(f);
      else original(tipo, f, o);
    }) as typeof janela.addEventListener;
  });

  test('o primeiro toque liga o som onde existe tela cheia', async () => {
    expect(await primeiroToque()).toBe(1);
  });

  test('o primeiro toque liga o som também no iPhone', async () => {
    delete documento.documentElement.requestFullscreen;
    expect(await primeiroToque()).toBe(1);
  });

  function controles() {
    const entrada = criarEntrada(new No() as unknown as HTMLCanvasElement, () => true, () => false);
    const raiz = new No();
    const toque = criarToque(raiz as unknown as HTMLElement, entrada);
    toque.mostrar(true);
    return { entrada, raiz, toque };
  }

  test('o botão de agachar não mente depois que a janela perde o foco', () => {
    const { entrada, raiz } = controles();
    const agachar = raiz.querySelector('.toque-agachar')!;
    agachar.dispatchEvent(evento('pointerdown'));
    expect(entrada.intencao().agachar).toBe(true);
    janela.dispatchEvent(evento('blur'));
    expect(agachar.atributos['aria-pressed']).toBe(String(entrada.intencao().agachar));
  });

  test('esconder os controles solta joystick e agachar', () => {
    const { entrada, raiz, toque } = controles();
    const zona = raiz.querySelector('.toque-zona')!;
    zona.dispatchEvent(evento('pointerdown', { pointerId: 1, clientX: 100, clientY: 200 }));
    zona.dispatchEvent(evento('pointermove', { pointerId: 1, clientX: 100, clientY: 140 }));
    raiz.querySelector('.toque-agachar')!.dispatchEvent(evento('pointerdown'));
    expect(entrada.intencao()).toMatchObject({ frente: 1, agachar: true });
    toque.mostrar(false);
    expect(entrada.intencao()).toEqual(parado);
  });

  test('o botão de pular pula uma vez, e agachado também levanta', () => {
    const { entrada, raiz } = controles();
    raiz.querySelector('.toque-agachar')!.dispatchEvent(evento('pointerdown'));
    const pular = raiz.querySelector('.toque-pular')!;
    pular.dispatchEvent(evento('pointerdown'));
    pular.dispatchEvent(evento('pointerup'));
    // Um toque rápido cabe entre dois quadros e ainda assim vale.
    expect(entrada.intencao()).toMatchObject({ pular: true, agachar: false });
    expect(entrada.intencao().pular).toBe(false);
  });

  test('com o joystick pela metade a velocidade informada é a real', () => {
    const { frente, lado } = vetorDoJoystick(0, -27, 54);
    const antes = criarJogador(v(0, 0));
    const depois = passoJogador(antes, { ...parado, frente, lado }, 1, []);
    expect(depois.velocidade).toBeCloseTo(Math.abs(depois.pos.z));
  });
});

// ---------- Câmera em 3ª pessoa ----------

describe('câmera em 3ª pessoa', () => {
  function filmar(caixas: Caixa[], pitch = 0, tetoBaixo = false, tetoEm?: () => number) {
    const camera = new PerspectiveCamera(75, 16 / 9, 0.1);
    const jogo = new CameraJogo();
    jogo.aplicar(camera, { ...criarJogador(v(0, 0)), pitch }, 1, { terceira: true, caixas, balanco: false, tremor: 0, tetoBaixo, tetoEm });
    return { pos: camera.position, corpoVisivel: jogo.emTerceira };
  }

  test('andando rente à parede da direita, a imagem não corta a parede', () => {
    const parede = caixa(0.36, -10, 0.66, 10);
    const meiaLarguraDoCorte = 0.1 * Math.tan((75 * Math.PI) / 360) * (16 / 9);
    expect(parede.minX - filmar([parede]).pos.x).toBeGreaterThan(meiaLarguraDoCorte);
  });

  test('olhando para cima, a câmera não entra num móvel baixo', () => {
    const sofa = caixa(-1, 0.8, 1.5, 2.5, 1);
    const { pos } = filmar([sofa], 0.6);
    const dentro = pos.x > sofa.minX && pos.x < sofa.maxX && pos.z > sofa.minZ && pos.z < sofa.maxZ && pos.y < sofa.altura;
    expect(dentro).toBe(false);
  });

  test('sob o forro rebaixado do andar 2 a câmera não passa do forro', async () => {
    const { ALTURA_REBAIXADA, quadrados } = await import('../src/floors/backroom/layout');
    const { Andar2 } = await import('../src/floors/backroom/regras');
    const andar = new Andar2(criarRng(1));
    const baixos = quadrados('b');
    expect(baixos.length).toBeGreaterThan(0);
    for (const { centro } of baixos) expect(andar.tetoEm(centro)).toBeLessThan(ALTURA_REBAIXADA - 0.1);
    expect(filmar([], -0.4, true, () => andar.tetoEm(baixos[0]!.centro)).pos.y).toBeLessThan(ALTURA_REBAIXADA);
  });

  test('olhando para os próprios pés o corpo não some', () => {
    const { pos, corpoVisivel } = filmar([], -1.45);
    expect(pos.y).toBeGreaterThan(3);
    expect(corpoVisivel).toBe(true);
  });
});

// ---------- Paredes e portas ----------

describe('paredes e portas', () => {
  const invasao = (p: Vec2, caixas: readonly Caixa[]): number =>
    Math.max(0, ...caixas.map((c) => 0.35 - Math.hypot(Math.max(c.minX - p.x, 0, p.x - c.maxX), Math.max(c.minZ - p.z, 0, p.z - c.maxZ))));

  test('correndo a esmo pelo andar 1, nunca atravessa parede nem sai do mapa', () => {
    const andar = new Andar1(criarRng(1), { temCamera: true });
    andar.portas = andar.portas.map(() => true);
    const caixas = andar.caixas();
    const rng = criarRng(3);
    for (const casa of CASAS) {
      let p: Vec2 = pontosDaCasa(casa).dentroDaPorta;
      let rumo = 0;
      for (let i = 0; i < 900; i++) {
        if (i % 40 === 0) rumo = rng() * Math.PI * 2;
        p = moverComColisao(p, v(Math.cos(rumo) * 0.075, Math.sin(rumo) * 0.075), 0.35, caixas);
        expect(invasao(p, caixas)).toBeLessThan(0.1);
        expect(Math.max(Math.abs(p.x), Math.abs(p.z))).toBeLessThan(40);
      }
    }
  });

  test('porta de casa nunca fecha em cima do jogador', () => {
    const casa = CASAS[0]!;
    const { porta } = pontosDaCasa(casa);
    for (let dz = -1.4; dz <= 1.4; dz += 0.05) {
      const andar = new Andar1(criarRng(1), { temCamera: true });
      andar.portas = andar.portas.map(() => true);
      andar.jogador = criarJogador(v(porta.x, porta.z + dz));
      andar.alternarPortaDaCasa(0);
      expect(invasao(andar.jogador.pos, andar.caixas())).toBeLessThan(0.001);
    }
  });

  test('o caminho até quem se esconde atrás da barraca termina dentro da casa', () => {
    const casa = CASAS[3]!;
    const andar = new Andar1(criarRng(1), { temCamera: true });
    andar.portas = andar.portas.map(() => true);
    const escondido = v(-9.83, -19.1);
    expect(dentroDe(casa, escondido)).toBe(true);
    const fim = acharCaminho(andar.grade, pontosDaCasa(casa).dentroDaPorta, escondido)!.at(-1)!;
    expect(dentroDe(casa, fim)).toBe(true);
  });
});

// ---------- Rodada 2: preparo em segundo plano, qualidade e luzes ----------

describe('esperando o próximo nível', () => {
  const VENCENDO = { ...savePadrao(), andar: { id: 'dreamcore', estado: VENCIDO } };

  async function esperando(): Promise<JogoLigado> {
    const jogo = await ligarJogo(VENCENDO);
    jogo.clicar('Continuar');
    preparo.pronto = false;
    sairDoAndar(jogo);
    expect(jogo.estado()).toBe('carregando');
    return jogo;
  }

  test('fechar a página na espera da passagem já deixa o andar 1 vencido', async () => {
    const jogo = await esperando();
    expect(jogo.salvo()).toMatchObject({ concluidos: ['dreamcore'], andar: null });
    for (const c of ['interagir', 'pausa', 'diario', 'foto'] as const) jogo.comando(c);
    for (let i = 0; i < 60; i++) jogo.quadro(DT);
    expect(jogo.estado()).toBe('carregando');
    preparo.pronto = true;
    jogo.quadro(DT);
    expect(jogo.estado()).toBe('jogando');
    expect(jogo.salvo()).toMatchObject({ concluidos: ['dreamcore'], andar: { id: 'backroom' } });
  });

  test('continuar antes de o menu ficar pronto volta para a partida, não para o menu', async () => {
    const jogo = await ligarJogo({ ...savePadrao(), andar: { id: 'dreamcore', estado: { temCamera: true } } });
    jogo.clicar('Continuar');
    jogo.comando('pausa');
    preparo.pronto = false;
    jogo.clicar('Sair para o menu');
    jogo.quadro(DT);
    expect(jogo.estado()).toBe('menu');
    jogo.clicar('Continuar');
    jogo.quadro(DT);
    preparo.pronto = true;
    jogo.quadro(DT);
    expect(jogo.estado()).toBe('jogando');
    expect(jogo.nivel().id).toBe('andar');
    expect(jogo.sim().temCamera).toBe(true);
  });

  test('fechar a página enquanto o andar reinicia não perde o progresso antigo', async () => {
    const jogo = await ligarJogo(VENCENDO);
    jogo.clicar('Continuar');
    jogo.comando('pausa');
    preparo.pronto = false;
    jogo.clicar('Reiniciar andar');
    vi.spyOn(performance, 'now').mockReturnValue(performance.now() + 1500);
    jogo.clicar('Perder o que fez');
    expect(jogo.estado()).toBe('carregando');
    expect(jogo.salvo().andar).toMatchObject({ id: 'dreamcore', estado: { resolvido: true } });
  });

  test('se o andar não abrir, o aviso aparece', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const jogo = await esperando();
    preparo.falha = new Error('sem memória');
    jogo.quadro(DT);
    preparo.falha = null;
    jogo.quadro(DT);
    expect(jogo.estado()).toBe('menu');
    expect(jogo.raiz.textContent).toContain('Não consegui abrir este andar');
  });

  test('perder a placa de vídeo na espera mantém o aviso na tela', async () => {
    const jogo = await esperando();
    jogo.canvas.dispatchEvent(evento('webglcontextlost'));
    expect(jogo.raiz.textContent).toContain('A imagem parou');
    preparo.pronto = true;
    jogo.quadro(DT);
    expect(jogo.estado()).not.toBe('jogando');
  });
});

describe('qualidade automática', () => {
  type Interno = { nivel: string; automatico: boolean; webgl: { shadowMap: { enabled: boolean } }; baixarPara(n: string): Promise<void>; definirQualidade(q: string): void };

  test('escolher "baixo" durante a queda automática deixa as sombras desligadas', async () => {
    const { Renderizador } = await vi.importActual<typeof import('../src/render/renderizador')>('../src/render/renderizador');
    const quadros: (() => void)[] = [];
    vi.stubGlobal('requestAnimationFrame', (f: () => void) => quadros.push(f));
    const scene = new Scene().add(new Mesh(), new Mesh(), new Mesh(), new Mesh(), new Mesh(), new Mesh());
    const webgl = { shadowMap: { enabled: true }, info: { programs: [] }, compile: () => {}, getRenderTarget: () => null, setRenderTarget: () => {} };
    // Sem placa de vídeo: só os campos que a troca de qualidade usa.
    const render = Object.assign(Object.create(Renderizador.prototype) as object, {
      webgl, nivel: 'alto', automatico: true, baixando: false, aprendido: null, celular: false, aoBaixar: () => {},
      passeCena: { scene }, ajustes: new WeakMap(), programasUsados: new WeakSet(), revelacao: { ajustar: () => {} }, redimensionar: () => {},
    }) as unknown as Interno;
    const queda = render.baixarPara('medio');
    render.definirQualidade('baixo');
    expect(webgl.shadowMap.enabled).toBe(false);
    let acabou = false;
    void queda.then(() => (acabou = true));
    for (let i = 0; i < 50 && !acabou; i++) {
      quadros.splice(0).forEach((f) => f());
      await new Promise((r) => setTimeout(r, 0));
    }
    expect(acabou).toBe(true);
    expect(render.nivel).toBe('baixo');
    expect(webgl.shadowMap.enabled).toBe(false);
  });
});

/** Outra conta de luzes obriga o three a compilar todos os shaders da cena de novo: é um tranco no meio do jogo. */
describe('conta de luzes', () => {
  const pincel: unknown = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pincel), set: () => true, apply: () => pincel });
  const comPincel = (): void => void vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, getContext: () => pincel }) });
  const contar = (cena: Object3D): string => {
    const tipos: string[] = [];
    cena.traverseVisible((o) => void (o instanceof Light && tipos.push(o.type + (o instanceof DirectionalLight && o.castShadow ? '+' : ''))));
    return tipos.sort().join(' ');
  };

  test('andar 1: a conta não muda quando O Vizinho aparece', { timeout: 60000 }, async () => {
    comPincel();
    const { criarCenaDreamcore } = await import('../src/floors/dreamcore/cena');
    const andar = new Andar1(criarRng(1), { temCamera: true });
    const cena = criarCenaDreamcore(andar, new PerspectiveCamera(), 'amarelo');
    cena.atualizar(DT, 0);
    const antes = contar(cena.scene);
    andar.entidade = { ...andar.entidade, modo: 'rondando' };
    cena.atualizar(DT, DT);
    expect(contar(cena.scene)).toBe(antes);
  });

  test('andar 2: a conta não muda com O Zumbido, os disjuntores nem a Sala dos Fundos', { timeout: 60000 }, async () => {
    comPincel();
    const { criarCenaBackroom } = await import('../src/floors/backroom/cena');
    const { Andar2 } = await import('../src/floors/backroom/regras');
    const andar = new Andar2(criarRng(1));
    const cena = criarCenaBackroom(andar, 'amarelo');
    const passar = (): string => {
      for (let i = 0; i < 90; i++) cena.atualizar(DT, i * DT);
      return contar(cena.scene);
    };
    const antes = passar();
    andar.desligar(andar.estado.ordem[0]!);
    andar.presenca = 1;
    expect(passar()).toBe(antes);
    andar.irPara('fundos');
    expect(passar()).toBe(antes);
    andar.irPara('fora');
    andar.desligar(andar.estado.ordem[1]!);
    andar.desligar(andar.estado.ordem[2]!);
    expect(andar.resolvido).toBe(true);
    expect(passar()).toBe(antes);
  });
});

test('o andar 2 volta igual do armazenamento, com 0, 1, 2 e 3 disjuntores desligados', async () => {
  const { Andar2 } = await import('../src/floors/backroom/regras');
  const memoria = new Map<string, string>();
  const deposito = () =>
    criarDeposito({ getItem: (k) => memoria.get(k) ?? null, setItem: (k, valor) => void memoria.set(k, valor), removeItem: (k) => void memoria.delete(k) });
  for (let semente = 1; semente <= 12; semente++) {
    let andar = new Andar2(criarRng(semente));
    const { ordem } = andar.estado;
    Object.assign(andar.estado, { viuMonitor: true, recados: [0, 7], pistas: [2], capturas: 2, olho: true, lembranca: true });
    for (let n = 0; n <= 3; n++) {
      if (n) andar.desligar(ordem[n - 1]!);
      const estado = andar.salvar();
      deposito().gravar({ ...savePadrao(), andar: { id: 'backroom', estado } });
      andar = new Andar2(criarRng(99), deposito().carregar().andar!.estado);
      expect(andar.salvar()).toEqual(estado);
      expect(andar.apagados.filter(Boolean)).toHaveLength(n);
    }
    expect(andar.resolvido).toBe(true);
    expect(andar.entidade.modo).toBe('vencida');
  }
});
