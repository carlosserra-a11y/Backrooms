import { criarDeposito, type Opcoes } from '../src/core/save';

/** Passa um texto salvo pelo leitor de opções de verdade. */
export function lerOpcoesParaTeste(bruto: string | null): Opcoes {
  const memoria = new Map<string, string>();
  if (bruto !== null) memoria.set('portazero.opcoes', bruto);
  return criarDeposito({
    getItem: (k) => memoria.get(k) ?? null,
    setItem: (k, v) => void memoria.set(k, v),
    removeItem: (k) => void memoria.delete(k),
  }).carregarOpcoes();
}
