/** Cria elementos sem innerHTML: texto sempre entra como texto. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  classe = '',
  filhos: (Node | string)[] | string = [],
): HTMLElementTagNameMap[K] {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  no.append(...(typeof filhos === 'string' ? [filhos] : filhos));
  return no;
}

export function botao(rotulo: string, aoClicar: () => void, classe = 'botao'): HTMLButtonElement {
  const b = el('button', classe, rotulo);
  b.type = 'button';
  b.addEventListener('click', aoClicar);
  // Enter segurado não dispara o botão em rajada.
  b.addEventListener('keydown', (e) => e.repeat && e.preventDefault());
  return b;
}
