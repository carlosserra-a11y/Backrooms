/** Onde o jogo é desenhado: a janela inteira, sempre deitada no celular, mesmo com ele em pé. */

export interface Medidas {
  /** Medidas de quem joga: no celular em pé o palco vira de lado e estas trocam. */
  largura: number;
  altura: number;
  virado: boolean;
}

export function medidasDoPalco(largura: number, altura: number, celular: boolean): Medidas {
  const [l, a] = [Math.max(1, largura), Math.max(1, altura)];
  const virado = celular && a > l;
  return virado ? { largura: a, altura: l, virado } : { largura: l, altura: a, virado };
}

/** Do ponto tocado no vidro para o ponto no palco (que pode estar virado 90° para a direita). */
export const pontoNoPalco = (x: number, y: number, larguraDaJanela: number, virado: boolean): { x: number; y: number } =>
  virado ? { x: y, y: larguraDaJanela - x } : { x, y };

/** iPhone: o Safari de lá não oferece tela cheia para páginas. */
export const ehIphone = (agente: string): boolean => /iPhone|iPod/.test(agente);

/**
 * As barras do Safari estão recolhidas? A tela tem sempre o tamanho dela em pé, mesmo
 * deitada. Em pé, o Safari recolhido ainda guarda uma faixa fina, por isso a folga maior.
 */
export function barrasRecolhidas(largura: number, altura: number, telaA: number, telaB: number): boolean {
  const [curto, longo] = [Math.min(telaA, telaB), Math.max(telaA, telaB)];
  return altura > largura ? altura >= longo * 0.88 : altura >= curto * 0.93;
}

let celular = false;
const ouvintes = new Set<() => void>();

export const medidas = (): Medidas => medidasDoPalco(window.innerWidth, window.innerHeight, celular);

export const noPalco = (e: { clientX: number; clientY: number }): { x: number; y: number } =>
  pontoNoPalco(e.clientX, e.clientY, window.innerWidth, medidas().virado);

/** Avisa quando o tamanho ou a posição mudam. */
export const aoMudarPalco = (fazer: () => void): void => void ouvintes.add(fazer);

/** Escreve as medidas no CSS, que usa `--vw` e `--vh` no lugar das unidades da janela. */
function vestir(): void {
  const raiz = document.documentElement;
  const palco = document.querySelector<HTMLElement>('#palco');
  if (!palco) return;
  const { largura, altura, virado } = medidas();
  raiz.style.setProperty('--vw', `${largura / 100}px`);
  raiz.style.setProperty('--vh', `${altura / 100}px`);
  palco.classList.toggle('virado', virado);
  palco.classList.toggle('baixo', altura <= 520);
  palco.classList.toggle('estreito', largura <= 640);
}

export function ligarPalco(ehCelular: boolean): void {
  celular = ehCelular;
  const mudar = (): void => {
    vestir();
    ouvintes.forEach((fazer) => fazer());
  };
  vestir();
  window.addEventListener('resize', mudar);
  // O iPhone às vezes só conta o tamanho novo um pouco depois de girar.
  window.addEventListener('orientationchange', () => setTimeout(mudar, 350));
}
