const ALCANCAVEIS = 'button:not(:disabled):not([hidden]), input, select';

/** Move o foco para o controle mais próximo naquela direção. Num deslizante, os lados mudam o valor. */
export function andarComFoco(raiz: HTMLElement, x: number, y: number): void {
  const atual = document.activeElement as HTMLElement | null;
  if (x && atual instanceof HTMLInputElement && atual.type === 'range') {
    if (x > 0) atual.stepUp();
    else atual.stepDown();
    return void atual.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const todos = [...raiz.querySelectorAll<HTMLElement>(ALCANCAVEIS)].filter((n) => n.offsetParent !== null);
  if (!atual || !todos.includes(atual)) return todos[0]?.focus();
  const de = atual.getBoundingClientRect();
  const nota = (n: HTMLElement): number => {
    const r = n.getBoundingClientRect();
    const [dx, dy] = [r.left + r.width / 2 - de.left - de.width / 2, r.top + r.height / 2 - de.top - de.height / 2];
    const adiante = dx * x + dy * y;
    // Fora do rumo pesa em dobro: descer uma lista não pula de coluna.
    return adiante > 4 ? adiante + 2.2 * Math.abs(dx * y + dy * x) : Infinity;
  };
  const melhor = todos.filter((n) => n !== atual).reduce<HTMLElement | null>((a, b) => (nota(b) < (a ? nota(a) : Infinity) ? b : a), null);
  melhor?.focus();
  melhor?.scrollIntoView({ block: 'nearest' });
}

/** O botão de sair da tela, seja qual for o nome dele. */
export function voltarComFoco(raiz: HTMLElement): void {
  const saidas = ['Voltar', 'Cancelar', 'Fechar', 'Continuar'];
  const botoes = [...raiz.querySelectorAll<HTMLButtonElement>('.tela.visivel button')];
  for (const s of saidas) {
    const b = botoes.find((n) => n.textContent === s);
    if (b) return b.click();
  }
}
