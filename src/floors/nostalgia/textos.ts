import type { FrasesComuns } from '../comum/andar';
import { FUNDOS } from '../comum/andar';
import type { Objetivo } from '../tipos';
import { TOTAL_DE_OBJETOS, type EstadoAndar6 } from './estado';
import { ESCONDERIJOS, LUGARES, PONTOS } from './layout';

/** Cada objeto se reconhece pela forma e pelo nome. */
export const OBJETOS = [
  { nome: 'o ursinho de pano', curto: 'URSINHO' },
  { nome: 'o rádio de pilha', curto: 'RÁDIO' },
  { nome: 'o vaso de margaridas', curto: 'VASO' },
  { nome: 'o despertador', curto: 'DESPERTADOR' },
] as const;

export const PISTAS_6 = [
  'QUEM CHAMA PARA O JANTAR. Ela usa a voz de quem você ama. Só quer que alguém volte para casa e fique.',
  'Fraqueza: ela está presa no dia daquela fotografia. Com a sala de jantar igual à foto, a noite dela acaba.',
  'Ritual: leve os quatro objetos, um de cada vez, para o lugar em que aparecem na foto. Ninguém precisa se machucar.',
] as const;

export const FRASES_6: FrasesComuns = {
  chegada: 'Andar 6. Uma rua onde todas as casas são a sua. Entre: a fotografia na parede da sala mostra como tudo era.',
  volta: 'O sol ainda não acabou de se pôr. Ela já pôs a mesa outra vez.',
  venceu: 'Está tudo no lugar. Ela puxa a cadeira, senta e, enfim, descansa. A porta da casa em frente se abriu.',
  fundos: 'Sala dos Fundos. Daqui dá para ouvir talheres do outro lado da parede.',
  salvo: 'A televisão chia. Progresso salvo.',
  dicaDisponivel: 'Ao longe, um telefone vermelho toca sem parar. É no fim do corredor da casa.',
  fotoDoOlho: 'Na foto, a janela redonda da casa em frente tem um olho do tamanho do sótão. Ele sabe o seu nome.',
  acordou: 'A torneira da cozinha parou. Ela cansou de esperar e veio chamar você.',
  escondido: 'Você prende a respiração debaixo do lençol, como fazia aos seis anos. Aqui ela não procura.',
  legendaPasso: 'uma voz conhecida chama você para jantar',
  legendaSurge: 'ela chama o seu nome',
  legendaTelefone: 'um telefone toca',
  portaFechada: 'A porta da casa em frente é igual à sua. Do outro lado, alguém também está tentando sair.',
  rotulos: { telefone: 'Atender o telefone', portaAmarela: 'Entrar pela porta amarela', sairFundos: 'Voltar para a garagem', porta: 'Bater na casa da frente', saida: 'Ir para o próximo andar' },
};

export const TEXTOS_6 = {
  foto: (cena: string) => `A foto do último jantar: ${cena}.`,
  pegou: (objeto: string, lugar: string | null) => `Você pegou ${objeto}. ${lugar ? `Na foto, ele fica ${lugar}.` : 'Veja na fotografia da sala onde ele fica.'}`,
  posto: (faltam: number) => `Igual à foto. Ela parou de andar e olha para a mesa. ${faltam === 1 ? 'Falta um.' : `Faltam ${faltam}.`}`,
  errado: (lugar: string, viu: boolean) => `Não era ${lugar}. A louça tremeu, e ela ouviu. ${viu ? 'Olhe a foto de novo.' : 'A fotografia na sala mostra o lugar certo.'}`,
  voltou: (objeto: string) => `Você acorda de mãos vazias: ${objeto} voltou para onde estava.`,
  lembranca: 'Lembrança: um aviãozinho de papel. Nas asas, com letra de criança: "volto antes de escurecer".',
} as const;

/** Onde cada objeto fica na foto, por extenso. */
export const cenaDaFoto = (foto: readonly number[]): string => foto.map((lugar, i) => `${OBJETOS[i]!.nome} ${LUGARES[lugar]!.nome}`).join('; ');

export function objetivo6(e: EstadoAndar6, zona: 'fora' | 'fundos', maos: number | null): Objetivo {
  if (zona === 'fundos') return { titulo: 'Sala dos Fundos', linhas: [{ texto: 'Leia os três papéis na parede' }, { texto: 'Porta de volta', alvo: FUNDOS.porta }] };
  const prontos = e.postos.filter(Boolean).length;
  if (prontos === TOTAL_DE_OBJETOS) return { titulo: 'O jantar acabou', linhas: [{ texto: 'Porta aberta na casa em frente, do outro lado da rua', alvo: PONTOS.saida }] };
  const titulo = `Deixe a sala de jantar igual à foto (${prontos}/${TOTAL_DE_OBJETOS})`;
  if (maos !== null) {
    if (!e.viuFoto) return { titulo, linhas: [{ texto: `Com você: ${OBJETOS[maos]!.curto}` }, { texto: 'A fotografia está na parede da sala', alvo: PONTOS.foto }] };
    const lugar = LUGARES[e.foto[maos]!]!;
    return { titulo, linhas: [{ texto: `Ponha o ${OBJETOS[maos]!.curto} ${lugar.nome}`, alvo: lugar.pos }] };
  }
  if (!e.viuFoto) return { titulo, linhas: [{ texto: 'Olhe a fotografia na parede da sala', alvo: PONTOS.foto }] };
  const linhas = e.postos.flatMap((posto, i) => (posto ? [] : [{ texto: `${OBJETOS[i]!.curto}: ${ESCONDERIJOS[e.onde[i]!]!.nome}`, alvo: ESCONDERIJOS[e.onde[i]!]!.pos }]));
  return { titulo, linhas: linhas.slice(0, 2) };
}

export function dicaDoTelefone6(e: EstadoAndar6, insistir: boolean): string {
  const falta = e.postos.indexOf(false);
  if (falta < 0) return '"...ela dormiu... atravesse a rua... a porta está aberta..."';
  if (insistir) return '"...debaixo do lençol, agachado, ela não olha... tem uma cabana no quarto e uma barraca no quintal..."';
  if (!e.viuFoto) return '"...a foto... na parede da sala, perto da porta... era assim que estava a mesa..."';
  return `"...${OBJETOS[falta]!.nome}... procure ${ESCONDERIJOS[e.onde[falta]!]!.nome}... devolva ${LUGARES[e.foto[falta]!]!.nome}..."`;
}
