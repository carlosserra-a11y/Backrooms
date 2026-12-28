import { barrasRecolhidas, ehIphone } from '../core/palco';
import { el } from './dom';

type Pagina = HTMLElement & { webkitRequestFullscreen?: () => void };
type Orientacao = ScreenOrientation & { lock?: (o: string) => Promise<void> };

/** Aberto pelo ícone da Tela de Início: aí o iPhone já não mostra barra nenhuma. */
const comoAplicativo = (): boolean =>
  (navigator as Navigator & { standalone?: boolean }).standalone === true || Boolean(window.matchMedia?.('(display-mode: standalone), (display-mode: fullscreen)').matches);

/**
 * Tela cheia no celular. Android e iPad deixam pedir; o Safari do iPhone não. Lá, o jogo
 * faz a página ficar alta e pede um arrastar para cima, que recolhe as barras.
 */
export function criarTelaCheia() {
  const pagina = (): Pagina => document.documentElement as Pagina;
  const podePedir = (): boolean => Boolean(pagina().requestFullscreen ?? pagina().webkitRequestFullscreen);
  const iphone = ehIphone(typeof navigator === 'undefined' ? '' : navigator.userAgent) || new URLSearchParams(window.location.search).get('iphone') === '1';
  const precisaArrastar = iphone && !comoAplicativo();
  const seguir = el('button', 'botao', 'Jogar assim mesmo');
  seguir.type = 'button';
  const convite = el('div', 'arraste', [
    el('div', 'arraste-seta'),
    el('strong', '', 'Arraste para cima'),
    el('p', 'nota', 'A barra do Safari some e o jogo ocupa a tela toda.'),
    seguir,
  ]);
  convite.hidden = true;
  let aoTerminar: (() => void) | null = null;

  const recolhidas = (): boolean => barrasRecolhidas(window.innerWidth, window.innerHeight, screen.width, screen.height);
  function terminar(): void {
    if (convite.hidden) return;
    convite.hidden = true;
    const fazer = aoTerminar;
    aoTerminar = null;
    fazer?.();
  }
  if (precisaArrastar) {
    // Fora do palco: o arrastar é o do vidro, mesmo com o jogo virado de lado.
    document.body.append(convite);
    document.body.classList.add('rolavel');
    seguir.addEventListener('click', terminar);
    // As barras somem com uma animação: espera assentar antes de começar.
    window.addEventListener('resize', () => setTimeout(() => recolhidas() && terminar(), 250));
  }

  return {
    /** Só vale dentro de um toque ou clique. */
    pedir(): void {
      if (document.fullscreenElement || !podePedir()) return;
      const p = pagina();
      const orientacao = screen.orientation as Orientacao | undefined;
      try {
        void Promise.resolve(p.requestFullscreen ? p.requestFullscreen({ navigationUI: 'hide' }) : p.webkitRequestFullscreen?.())
          .then(() => orientacao?.lock?.('landscape'))
          .catch(() => undefined); // Recusar é normal; o jogo continua em janela.
      } catch {
        // Navegador antigo que recusa na hora.
      }
    },
    /** Chama `depois` já, ou assim que as barras do iPhone recolherem (ou quem joga desistir). */
    antesDeJogar(depois: () => void): void {
      if (!precisaArrastar || recolhidas()) return depois();
      aoTerminar = depois;
      convite.hidden = false;
    },
    /** No iPhone, o único jeito sem barra nenhuma é o ícone na Tela de Início. */
    ensinarIcone: precisaArrastar,
  };
}
