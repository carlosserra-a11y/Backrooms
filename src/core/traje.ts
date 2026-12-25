/** As cores do traje de proteção que o jogador escolhe no menu. */
export const CORES_DO_TRAJE = [
  { id: 'amarelo', nome: 'Amarelo', cor: '#d9b32a' },
  { id: 'preto', nome: 'Preto', cor: '#26262a' },
  { id: 'verde', nome: 'Verde', cor: '#4f7a45' },
  { id: 'azul', nome: 'Azul', cor: '#2f5f9e' },
  { id: 'laranja', nome: 'Laranja', cor: '#d8692a' },
  { id: 'branco', nome: 'Branco', cor: '#e4e2da' },
  { id: 'vermelho', nome: 'Vermelho', cor: '#a92c2c' },
  { id: 'roxo', nome: 'Roxo', cor: '#67478f' },
  { id: 'rosa', nome: 'Rosa', cor: '#cf7f9c' },
  { id: 'cinza', nome: 'Cinza', cor: '#7f8488' },
] as const;

export type CorDoTraje = (typeof CORES_DO_TRAJE)[number]['id'];
export const TRAJE_PADRAO: CorDoTraje = 'amarelo';

export const ehCorDoTraje = (id: unknown): id is CorDoTraje => CORES_DO_TRAJE.some((c) => c.id === id);
export const hexDoTraje = (id: CorDoTraje): string => CORES_DO_TRAJE.find((c) => c.id === id)!.cor;
