import type { EstadoAndar2 } from './estado';

/** Todos os textos do andar 2 (pt-BR). */
export const PISTAS_2 = [
  'O ZUMBIDO. Ele só existe onde a luz falha.',
  'Fraqueza: sem eletricidade não há zumbido. Há três disjuntores.',
  'Ritual: desligue os três na ordem que o monitor mostra. No escuro completo, ele apaga junto.',
] as const;

/** Nome de cada setor, na mesma ordem dos disjuntores. */
export const NOMES_DOS_SETORES = ['NOROESTE', 'SUL', 'NORDESTE'] as const;
export const nomeDoDisjuntor = (i: number): string => `${i + 1} ${NOMES_DOS_SETORES[i]}`;

/** O que aparece em verde na tela do monitor: números e nomes, nunca só cor. */
export const linhasDoMonitor = (ordem: readonly number[]): string[] => [
  'DESLIGAR NESTA ORDEM',
  ...ordem.map((d, i) => `${i + 1}o: DISJUNTOR ${nomeDoDisjuntor(d)}`),
];

export const TEXTOS_2 = {
  rotulos: {
    monitor: 'Ler o monitor',
    disjuntor: (i: number) => `Desligar o disjuntor ${nomeDoDisjuntor(i)}`,
    recado: 'Ler o recado',
    telefone: 'Atender o telefone',
    portaAmarela: 'Abrir a porta amarela',
    lembranca: 'Pegar a Lembrança',
    saida: 'Ir para o próximo andar',
    saidaTrancada: 'Tentar abrir a porta',
    sairFundos: 'Voltar para o andar',
    tv: 'Olhar a televisão',
    pista: 'Ler o papel',
  },
  chegada: 'Andar 2. O zumbido vem de todos os lados. Ache o monitor de letras verdes, no meio do andar. Leia as paredes.',
  monitor: (ordem: readonly number[]) => `MONITOR. Desligue nesta ordem: ${ordem.map(nomeDoDisjuntor).join(', depois ')}.`,
  desligou: (i: number) => `Disjuntor ${nomeDoDisjuntor(i)} desligado (1 de 3). O setor apagou: ali ele não entra mais.`,
  segundo: (i: number) => `Disjuntor ${nomeDoDisjuntor(i)} desligado (2 de 3). Quase tudo escuro: acenda a lanterna (F).`,
  errou: 'Ordem errada. Tudo religou, e algo está vindo para cá.',
  venceu: 'Silêncio. Pela primeira vez, silêncio. A porta no meio da parede norte se destrancou.',
  trancada: 'Trancada. A fechadura é elétrica: só solta com os três disjuntores desligados.',
  fundos: 'Sala dos Fundos. Aqui o zumbido não entra.',
  salvo: 'A televisão chia. Progresso salvo.',
  lembranca: 'Lembrança: a etiqueta de preço de uma loja de móveis. O preço foi riscado sete vezes.',
  dicaDisponivel: 'Ao longe, um telefone vermelho toca sem parar. Canto sudoeste.',
  fotoDoOlho: 'Na foto, o céu acima do forro tem uma pupila. Ela olha para você.',
  fotoDoZumbido: 'Na foto ele tem forma: uma silhueta feita de luz falhando.',
  legendaTelefone: 'um telefone toca',
  legendaSurgiu: 'o zumbido engrossa, muito longe',
  legendaPerto: 'as lâmpadas falham e algo zumbe',
  legendaErro: 'os disjuntores religam com um estalo',
  legendaApagao: 'o zumbido morre',
} as const;

/** O que fazer agora, dito a quem chega ou volta ao andar. */
export function objetivo(e: EstadoAndar2): string {
  if (e.resolvido) return TEXTOS_2.venceu;
  if (e.desligados === 2) return 'Falta um disjuntor. Acenda a lanterna (F).';
  if (e.desligados === 1) return 'Faltam dois disjuntores. A ordem está no monitor, no meio do andar.';
  return e.viuMonitor ? 'Desligue os três disjuntores na ordem do monitor.' : TEXTOS_2.chegada;
}

/** O telefone vermelho: quanto mais o jogador sofreu ou avançou, mais direto. */
export function dicaDoTelefone(e: EstadoAndar2, insistir: boolean): string {
  const proximo = nomeDoDisjuntor(e.ordem[e.desligados] ?? 0);
  if (e.resolvido) return '"...acabou... a porta do norte... no meio... vá..."';
  if (e.desligados === 2) return `"...só falta um... o ${proximo}... leve a lanterna..."`;
  if (insistir) return `"...o próximo é o ${proximo}... fique longe das lâmpadas que falham..."`;
  if (!e.viuMonitor) return '"...o monitor... letras verdes... na salinha do meio... entre pelo leste..."';
  return '"...o 1 no canto noroeste... o 3 no nordeste... o 2 no sudeste... na ordem do monitor..."';
}
