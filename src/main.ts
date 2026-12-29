import './ui/estilo.css';
import './ui/menu.css';
import { criarJogo } from './app/jogo';

const canvas = document.querySelector<HTMLCanvasElement>('#tela');
const raiz = document.querySelector<HTMLElement>('#ui');

function falhar(texto: string): void {
  const aviso = document.createElement('p');
  aviso.textContent = texto;
  aviso.style.cssText = 'position:fixed;inset:0;display:grid;place-content:center;padding:2rem;text-align:center';
  document.body.append(aviso);
}

if (!canvas || !raiz) {
  falhar('A página do jogo está incompleta. Recarregue.');
} else if (!document.createElement('canvas').getContext('webgl2')) {
  falhar('Seu navegador não tem WebGL 2. Atualize o Chrome, o Edge ou o Firefox para jogar Backroom.');
} else {
  const jogo = criarJogo(canvas, raiz);
  jogo.iniciar();
  registrarOffline();
  if (import.meta.env.DEV) {
    // Ferramentas de teste: ficam de fora da versão publicada.
    Object.assign(window, { __jogo: jogo.interno });
  }
}

/** Deixa o jogo funcionar sem internet depois da primeira visita (só na versão publicada). */
function registrarOffline(): void {
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' }).catch(() => {
      // Sem service worker o jogo roda igual, só não funciona offline.
    });
  });
}
