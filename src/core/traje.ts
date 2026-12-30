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

/** Quem vence um andar pode andar por aí com a aparência do chefe dele. Na ordem dos andares, que é a do Bestiário. */
export const APARENCIAS_DE_CHEFE = [
  { id: 'chefe-dreamcore', andar: 'dreamcore', nome: 'O Vizinho', cor: '#6f655b' },
  { id: 'chefe-backroom', andar: 'backroom', nome: 'O Zumbido', cor: '#241d17' },
  { id: 'chefe-poolroom', andar: 'poolroom', nome: 'O Banhista', cor: '#5d7f86' },
  { id: 'chefe-liminal', andar: 'liminal', nome: 'O Passageiro', cor: '#3a3d46' },
  { id: 'chefe-kidcore', andar: 'kidcore', nome: 'O Animador', cor: '#b8453f' },
  { id: 'chefe-nostalgia', andar: 'nostalgia', nome: 'Quem Chama Para o Jantar', cor: '#5a3b3a' },
  { id: 'chefe-surreal', andar: 'surreal', nome: 'O Olho que Caminha', cor: '#d8d2c4' },
  { id: 'chefe-softdream', andar: 'softdream', nome: 'O Sono', cor: '#e9dcea' },
] as const;
export type AparenciaDeChefe = (typeof APARENCIAS_DE_CHEFE)[number]['id'];

/** O que o personagem veste: uma das cores do traje ou a aparência de um chefe vencido. */
export type CorDoTraje = (typeof CORES_DO_TRAJE)[number]['id'] | AparenciaDeChefe;
const TUDO = [...CORES_DO_TRAJE, ...APARENCIAS_DE_CHEFE];
export const TRAJE_PADRAO: CorDoTraje = 'amarelo';

export const ehCorDoTraje = (id: unknown): id is CorDoTraje => TUDO.some((c) => c.id === id);
export const ehChefe = (id: CorDoTraje): id is AparenciaDeChefe => id.startsWith('chefe-');
export const nomeDoTraje = (id: CorDoTraje): string => TUDO.find((c) => c.id === id)!.nome;
export const hexDoTraje = (id: CorDoTraje): string => TUDO.find((c) => c.id === id)!.cor;
