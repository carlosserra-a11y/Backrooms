import type { Objetivo } from '../tipos';
import { TOTAL_DE_BALOES, type EstadoAndar5 } from './estado';
import { LUGARES, PONTOS } from './layout';

/** Cada cor tem nome e desenho: ninguém precisa distinguir cores para vencer. */
export const CORES = [
  { nome: 'VERMELHO', simbolo: 'estrela', hex: '#c4262e' },
  { nome: 'AMARELO', simbolo: 'sol', hex: '#dba21f' },
  { nome: 'AZUL', simbolo: 'lua', hex: '#2559ad' },
  { nome: 'VERDE', simbolo: 'flor', hex: '#2f8f4e' },
  { nome: 'ROXO', simbolo: 'coração', hex: '#7a3aa0' },
] as const;
export const nomeDaCor = (i: number): string => `${CORES[i]!.nome} (${CORES[i]!.simbolo})`;

export const PISTAS_5 = [
  'O ANIMADOR. A festa acabou faz anos. Ninguém contou para ele. Por dentro dos balões, alguém ainda empurra.',
  'Fraqueza: ele prendeu pedaços de si pela festa. Cada balão estourado NA ORDEM murcha uma parte dele.',
  'Ritual: a ordem está no desenho da sala de giz. Agachado dentro das bolinhas, ele não acha você.',
] as const;

export const TEXTOS_5 = {
  chegada: 'Andar 5. Uma festa de criança num escritório vazio. Ache o desenho na sala de giz: ele mostra a ordem dos balões.',
  volta: 'A música ainda toca, mais devagar. Ele continua esperando os convidados.',
  estourou: (cor: string, faltam: number) => `Estourou o ${cor}! ${faltam === 1 ? 'Falta um.' : `Faltam ${faltam}.`} Ele sentiu, e vem ver quem foi. SAIA DAÍ.`,
  errado: (cor: string) => `O ${cor} não era o da vez. Ele se enche de novo, e o barulho chamou O Animador.`,
  semDesenho: ' A ordem certa está no desenho da sala de giz.',
  desenho: (ordem: string) => `O desenho de uma criança: um palhaço de balões soltando um de cada vez. ${ordem}.`,
  venceu: 'O último balão. Ele murcha rindo, até sobrar só a pele no chão. No salão, a porta de giz abriu.',
  fundos: 'Sala dos Fundos. Daqui dá para ouvir a musiquinha pela parede.',
  salvo: 'A televisão chia. Progresso salvo.',
  lembranca: 'Lembrança: um chapéu de festa. Dentro, escrito com giz de cera, o seu nome e a idade: 6.',
  dicaDisponivel: 'Ao longe, um telefone vermelho toca sem parar. É no corredor, perto da festa.',
  fotoDoOlho: 'Na foto, a girafa pintada na parede tem um olho de verdade. Ele olha para você.',
  portaFechada: 'Uma porta desenhada a giz. A maçaneta é só um risco. Do outro lado alguém também está desenhando.',
  acordou: 'Os balões rangem. Aquilo na cabeceira da mesa não era enfeite.',
  legendaPasso: 'balões rangendo uns nos outros',
  legendaRiso: 'uma risada de brinquedo sem pilha',
  legendaTelefone: 'um telefone toca',
  escondido: 'Só os seus olhos ficam de fora das bolinhas. Ele não acha você aqui.',
  rotulos: {
    telefone: 'Atender o telefone',
    portaAmarela: 'Entrar pela porta amarela',
    sairFundos: 'Voltar para a festa',
    tv: 'Salvar na televisão',
    pista: 'Ler o papel',
    desenho: 'Olhar o desenho',
    lembranca: 'Pegar o chapéu de festa',
    porta: 'Tentar a porta de giz',
    saida: 'Ir para o próximo andar',
    balao: (cor: string) => `Estourar o balão ${cor}`,
  },
} as const;

export const ordemEscrita = (ordem: readonly number[]): string => ordem.map((c, i) => `${i + 1}º ${nomeDaCor(c)}`).join(', ');

export function objetivo5(e: EstadoAndar5, zona: 'fora' | 'fundos'): Objetivo {
  if (zona === 'fundos') return { titulo: 'Sala dos Fundos', linhas: [{ texto: 'Leia os três papéis na parede' }, { texto: 'Porta de volta', alvo: PONTOS.portaFundos }] };
  if (e.estourados === TOTAL_DE_BALOES) return { titulo: 'A festa acabou', linhas: [{ texto: 'Porta de giz aberta, no salão', alvo: PONTOS.saida }] };
  if (!e.viuDesenho) return { titulo: 'Estoure os 5 balões na ordem certa', linhas: [{ texto: 'O desenho com a ordem está na sala de giz', alvo: PONTOS.desenho }] };
  const cor = e.ordem[e.estourados]!;
  const { pos, nome } = LUGARES[e.lugares[cor]!]!;
  const linhas: Objetivo['linhas'][number][] = [{ texto: `Agora: ${nomeDaCor(cor)}, ${nome}`, alvo: pos }];
  const depois = e.ordem[e.estourados + 1];
  if (depois !== undefined) linhas.push({ texto: `Depois: ${nomeDaCor(depois)}` });
  return { titulo: `Estoure os balões na ordem (${e.estourados}/${TOTAL_DE_BALOES})`, linhas };
}

export function dicaDoTelefone5(e: EstadoAndar5, insistir: boolean): string {
  if (e.estourados === TOTAL_DE_BALOES) return '"...acabou a festa... a porta de giz... no salão... vai para casa..."';
  if (insistir) return '"...pule nas bolinhas e se agache... ele perde você... no alto do escorregador ele não sobe..."';
  if (!e.viuDesenho) return '"...criança desenha o que viu... sala de giz... parede do fundo..."';
  return `"...agora é o ${nomeDaCor(e.ordem[e.estourados]!)}... estoure e corra... ele sempre vem ver..."`;
}
