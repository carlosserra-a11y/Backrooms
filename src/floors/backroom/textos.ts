import type { Objetivo } from '../tipos';
import { horaDoDisjuntor, horaEscrita, type EstadoAndar2 } from './estado';
import { PONTOS } from './layout';

/** Todos os textos do andar 2 (pt-BR). */
export const PISTAS_2 = [
  'O ZUMBIDO. Não tem olhos. Ganha corpo onde a luz falha e, quando caça, leva a falha com ele.',
  'Fraqueza: sem eletricidade não há zumbido. Setor apagado é seguro. Há três disjuntores.',
  'Ritual: ao lado de cada disjuntor há um relógio parado. Desligue do mais cedo ao mais tarde. No escuro completo, ele apaga junto.',
] as const;

/** Nome de cada setor, na mesma ordem dos disjuntores. */
export const NOMES_DOS_SETORES = ['NOROESTE', 'SUL', 'NORDESTE'] as const;
export const nomeDoDisjuntor = (i: number): string => `${i + 1} ${NOMES_DOS_SETORES[i]}`;

export const TEXTOS_2 = {
  rotulos: {
    monitor: 'Ler o monitor',
    disjuntor: (i: number, e: EstadoAndar2) =>
      `Desligar o disjuntor ${nomeDoDisjuntor(i)}${e.relogios.includes(i) ? ` (parou às ${horaEscrita(horaDoDisjuntor(e.ordem, i))})` : ''}`,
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
  monitor: 'MONITOR. Os relógios pararam quando cada setor caiu. Desligue os disjuntores do relógio mais cedo ao mais tarde.',
  viuRelogio: (i: number, hora: string, vistos: number) =>
    `O relógio do disjuntor ${nomeDoDisjuntor(i)} parou às ${hora}. ${vistos === 3 ? 'Já viu os três: comece pelo mais cedo.' : `Relógios vistos: ${vistos} de 3.`}`,
  relogioNoDiario: (i: number, hora: string) => `Disjuntor ${nomeDoDisjuntor(i)}: relógio parado às ${hora}.`,
  desligou: (i: number) => `Disjuntor ${nomeDoDisjuntor(i)} desligado (1 de 3). O setor apagou: ali ele não entra mais. A luz da câmera acende sozinha no escuro (F apaga e acende).`,
  segundo: (i: number) => `Disjuntor ${nomeDoDisjuntor(i)} desligado (2 de 3). Falta um. No escuro você está a salvo; use a luz da câmera (F).`,
  errou: 'Ordem errada. Tudo religou, e ele está vindo para cá. Comece de novo, pelo relógio mais cedo.',
  venceu: 'Silêncio. Pela primeira vez, silêncio. A porta no meio da parede norte se destrancou.',
  trancada: 'Trancada. A fechadura é elétrica: só solta com os três disjuntores desligados.',
  fundos: 'Sala dos Fundos. Aqui o zumbido não entra.',
  salvo: 'A televisão chia. Progresso salvo.',
  lembranca: 'Lembrança: a etiqueta de preço de uma loja de móveis. O preço foi riscado sete vezes.',
  dicaDisponivel: 'Ao longe, um telefone vermelho toca sem parar. Canto sudoeste.',
  fotoDoOlho: 'Na foto, o céu acima do forro tem uma pupila. Ela olha para você.',
  fotoDoZumbido: 'Na foto dá para ver: onde deviam estar os olhos só há pele esticada.',
  legendaTelefone: 'um telefone toca',
  legendaSurgiu: 'o zumbido engrossa, muito longe',
  legendaPerto: 'as lâmpadas falham e algo zumbe',
  legendaGrito: 'algo guincha',
  legendaErro: 'os disjuntores religam com um estalo',
  legendaApagao: 'o zumbido morre',
} as const;

/** O que fazer agora, dito a quem chega ou volta ao andar. */
export function primeiraFala(e: EstadoAndar2): string {
  if (e.resolvido) return TEXTOS_2.venceu;
  if (e.desligados) return `Disjuntores desligados: ${e.desligados} de 3. Siga do relógio mais cedo ao mais tarde.`;
  return e.viuMonitor ? 'Desligue os três disjuntores, do relógio mais cedo ao mais tarde.' : TEXTOS_2.chegada;
}

/** O objetivo que fica sempre na tela. As setas mostram onde ficam as coisas, nunca qual vem primeiro. */
export function objetivoNaTela(e: EstadoAndar2, zona: 'fora' | 'fundos', apagados: readonly boolean[]): Objetivo {
  if (zona === 'fundos') return { titulo: 'Sala dos Fundos', linhas: [{ texto: 'Leia os três papéis na parede' }, { texto: 'Porta de volta', alvo: PONTOS.portaFundos }] };
  if (e.resolvido) return { titulo: 'A saída destrancou', linhas: [{ texto: 'Porta de saída, ao norte', alvo: PONTOS.saida }] };
  const faltam = [0, 1, 2].filter((i) => !apagados[i]);
  const semVer = faltam.filter((i) => !e.relogios.includes(i));
  if (!e.viuMonitor && !e.desligados && semVer.length === 3) {
    return { titulo: 'Descubra como desligar a luz', linhas: [{ texto: 'Monitor de letras verdes', alvo: PONTOS.monitor }] };
  }
  const linhas = faltam.map((i) => ({
    texto: `${nomeDoDisjuntor(i)}: ${e.relogios.includes(i) ? `parou às ${horaEscrita(horaDoDisjuntor(e.ordem, i))}` : 'relógio não visto'}`,
    alvo: PONTOS.disjuntores[i]!,
  }));
  return { titulo: semVer.length ? 'Veja a hora do relógio de cada disjuntor' : 'Desligue do mais cedo ao mais tarde', linhas };
}

/** O telefone vermelho: quanto mais o jogador sofreu ou avançou, mais direto. */
export function dicaDoTelefone(e: EstadoAndar2, insistir: boolean): string {
  const proximo = nomeDoDisjuntor(e.ordem[e.desligados] ?? 0);
  if (e.resolvido) return '"...acabou... a porta do norte... no meio... vá..."';
  if (e.desligados === 2) return `"...só falta um... o ${proximo}... acenda a luz da câmera..."`;
  if (insistir) return `"...o próximo é o ${proximo}... fique longe das lâmpadas que falham..."`;
  if (!e.viuMonitor) return '"...o monitor... letras verdes... na salinha do meio... entre pelo leste..."';
  return '"...três relógios parados... o mais cedo primeiro... o 1 no noroeste... o 3 no nordeste... o 2 no sudeste..."';
}
