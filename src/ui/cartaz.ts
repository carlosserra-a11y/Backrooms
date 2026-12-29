import { andarPorId, numeroDoAndar } from '../floors/registro';
import { el } from './dom';
import { dicaPara, fotoDoAndar } from './lugares';

/**
 * A foto que cobre a tela enquanto o lugar de verdade é montado: atrás do menu e entre um andar
 * e outro. Só opacidade e deslocamento, que o navegador anima sozinho mesmo num quadro demorado.
 */
export function criarCartaz(raiz: HTMLElement) {
  const foto = el('div', 'cartaz-foto');
  const numero = el('p', 'cartaz-numero');
  const nome = el('h2', 'cartaz-nome');
  const dica = el('p', 'cartaz-dica');
  const legenda = el('div', 'cartaz-legenda', [numero, nome, dica, el('div', 'cartaz-barra', [el('i')])]);
  legenda.setAttribute('role', 'status');
  const cartaz = el('div', 'cartaz', [foto, legenda]);
  cartaz.hidden = true;
  raiz.append(cartaz);
  let guardar: ReturnType<typeof setTimeout> | undefined;
  const mostrar = (id: string, classe: string): void => {
    clearTimeout(guardar);
    cartaz.hidden = false;
    foto.style.backgroundImage = `url("${fotoDoAndar(id)}")`;
    cartaz.className = `cartaz visivel ${classe}`;
  };
  return {
    /** Atrás do menu, sem texto. */
    fundo: (id = 'dreamcore'): void => mostrar(id, 'so-foto'),
    /** Indo para um andar: nome, número e uma dica dele. */
    viagem(id: string): void {
      const andar = andarPorId(id);
      numero.textContent = andar ? `Andar ${numeroDoAndar(id)}` : 'Backroom';
      nome.textContent = andar ? andar.nome : 'Abrindo a porta';
      dica.textContent = dicaPara(id);
      mostrar(andar ? id : 'backroom', 'viagem');
    },
    /** Depois de esmaecer sai de cena por completo: invisível, ainda pesaria em cada quadro do jogo. */
    sumir(): void {
      cartaz.className = 'cartaz';
      clearTimeout(guardar);
      guardar = setTimeout(() => (cartaz.hidden = true), 700);
    },
  };
}

export type Cartaz = ReturnType<typeof criarCartaz>;
