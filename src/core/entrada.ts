import type { Intencao } from '../player/jogador';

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

  const soltarTudo = (): void => {
    teclas.clear();
    botaoEsquerdo = false;
    mirando = false;
  };

  window.addEventListener('keydown', (e) => {
    // Tab no diário fecha o diário; sem bloquear, o foco escaparia para a barra do navegador.
    if ((SEM_PADRAO.has(e.code) && emJogo()) || (e.code === 'Tab' && noDiario())) e.preventDefault();
    const comando = COMANDOS[e.code];
    if (comando && !e.repeat) comandos.push(comando);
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

  return {
    travar,
    soltarTudo,
    soltarMouse: () => document.pointerLockElement && document.exitPointerLock(),
    get mirando() {
      return mirando;
    },
    intencao: (): Intencao => ({
      frente: eixo(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']),
      lado: eixo(['KeyD'], ['KeyA']),
      correr: teclas.has('ShiftLeft') || teclas.has('ShiftRight'),
      agachar: teclas.has('KeyC'),
    }),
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
