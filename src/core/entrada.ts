import type { Intencao } from '../player/jogador';
import type { VetorDeMovimento } from './toque';

export type Comando = 'interagir' | 'vista' | 'diario' | 'pausa' | 'lanterna' | 'foto';

const COMANDOS: Record<string, Comando> = {
  KeyE: 'interagir',
  KeyV: 'vista',
  Tab: 'diario',
  Escape: 'pausa',
  KeyF: 'lanterna',
};
const SEM_PADRAO = new Set(['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

/** Teclado e mouse. Usa event.code (posição da tecla), igual em qualquer layout. */
export function criarEntrada(canvas: HTMLCanvasElement, emJogo: () => boolean, noDiario: () => boolean) {
  const teclas = new Set<string>();
  let comandos: Comando[] = [];
  let olharX = 0;
  let olharY = 0;
  let botaoEsquerdo = false;
  let mirando = false;
  let eixosDeToque: VetorDeMovimento = { frente: 0, lado: 0, correr: false };
  let agacharDeToque = false;
  let pularDeToque = false;
  /** Corre sozinho para a frente; quem joga guia com a visão ou com o analógico. */
  let corridaSolta = false;
  /** Um toque rápido cabe entre dois quadros: fica guardado até ser lido. */
  let pulo = false;

  const soltarTudo = (): void => {
    teclas.clear();
    botaoEsquerdo = false;
    mirando = false;
    eixosDeToque = { frente: 0, lado: 0, correr: false };
    agacharDeToque = pularDeToque = pulo = corridaSolta = false;
  };

  window.addEventListener('keydown', (e) => {
    // Tab no diário fecha o diário; sem bloquear, o foco escaparia para a barra do navegador.
    if ((SEM_PADRAO.has(e.code) && emJogo()) || (e.code === 'Tab' && noDiario())) e.preventDefault();
    const comando = COMANDOS[e.code];
    if (comando && !e.repeat) comandos.push(comando);
    if (e.code === 'Space' && !e.repeat) pulo = true;
    if (e.code === 'KeyR' && !e.repeat && emJogo()) corridaSolta = !corridaSolta;
    // Andar para trás é a freada natural.
    if (e.code === 'KeyS' || e.code === 'ArrowDown') corridaSolta = false;
    teclas.add(e.code);
  });
  window.addEventListener('keyup', (e) => teclas.delete(e.code));
  window.addEventListener('blur', soltarTudo);
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 2) mirando = true;
    if (e.button !== 0) return;
    botaoEsquerdo = true;
    if (mirando) comandos.push('foto');
    else if (emJogo() && !document.pointerLockElement) travar();
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) mirando = false;
    if (e.button === 0) botaoEsquerdo = false;
  });
  window.addEventListener('mousemove', (e) => {
    // Sem captura do mouse (alguns navegadores), arrastar também gira a visão.
    if (!document.pointerLockElement && !botaoEsquerdo && !mirando) return;
    olharX += e.movementX;
    olharY += e.movementY;
  });

  function travar(): void {
    try {
      void Promise.resolve(canvas.requestPointerLock()).catch(() => {});
    } catch {
      // Captura negada: o arrastar e as setas continuam funcionando.
    }
  }

  const eixo = (mais: string[], menos: string[]): number =>
    (mais.some((t) => teclas.has(t)) ? 1 : 0) - (menos.some((t) => teclas.has(t)) ? 1 : 0);
  const somar = (teclado: number, toque: number): number => Math.max(-1, Math.min(1, teclado + toque));

  return {
    travar,
    soltarTudo,
    /** Entradas da tela de toque: entram junto com o teclado. */
    comandar: (c: Comando) => void comandos.push(c),
    girar(dx: number, dy: number): void {
      olharX += dx;
      olharY += dy;
    },
    definirMovimento: (v: VetorDeMovimento) => void (eixosDeToque = v),
    definirPular(pular: boolean): void {
      pularDeToque = pular;
      pulo ||= pular;
    },
    /** Liga ou desliga a corrida sozinha. */
    soltarCorrida: (ligada: boolean) => void (corridaSolta = ligada),
    get corridaSolta() {
      return corridaSolta;
    },
    definirMirar: (mira: boolean) => void (mirando = mira),
    definirAgachar: (agachar: boolean) => void (agacharDeToque = agachar),
    soltarMouse: () => document.pointerLockElement && document.exitPointerLock(),
    get mirando() {
      return mirando;
    },
    intencao(): Intencao {
      const pular = pulo || teclas.has('Space') || pularDeToque;
      // Correndo sozinho, o analógico manda na direção; soltou, volta a correr em frente.
      const guiando = corridaSolta ? Math.hypot(eixosDeToque.frente, eixosDeToque.lado) : 0;
      pulo = false;
      return {
      pular,
      frente: guiando ? eixosDeToque.frente / guiando : corridaSolta ? 1 : somar(eixo(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']), eixosDeToque.frente),
      lado: guiando ? eixosDeToque.lado / guiando : somar(eixo(['KeyD'], ['KeyA']), eixosDeToque.lado),
      correr: teclas.has('ShiftLeft') || teclas.has('ShiftRight') || eixosDeToque.correr || corridaSolta,
      agachar: teclas.has('KeyC') || agacharDeToque,
      };
    },
    giroPorSetas: (): number => eixo(['ArrowLeft'], ['ArrowRight']),
    consumirOlhar(): { x: number; y: number } {
      const delta = { x: olharX, y: olharY };
      olharX = olharY = 0;
      return delta;
    },
    consumirComandos(): Comando[] {
      const fila = comandos;
      comandos = [];
      return fila;
    },
  };
}

export type Entrada = ReturnType<typeof criarEntrada>;
