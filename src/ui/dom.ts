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

/** Para onde a seta leva numa grade de botões; null se a tecla não é uma seta. */
export function vizinhoNaGrade(tecla: string, atual: number, total: number, colunas: number): number | null {
  const passos: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: colunas, ArrowUp: -colunas };
  const passo = passos[tecla];
  return passo === undefined ? null : (atual + passo + total) % total;
}

export function botao(rotulo: string, aoClicar: () => void, classe = 'botao'): HTMLButtonElement {
  const b = el('button', classe, rotulo);
  b.type = 'button';
  b.addEventListener('click', aoClicar);
  // Enter segurado não dispara o botão em rajada.
  b.addEventListener('keydown', (e) => e.repeat && e.preventDefault());
  return b;
}
