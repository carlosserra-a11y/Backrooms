import type { FrasesComuns } from '../comum/andar';
import { FUNDOS } from '../comum/andar';
import type { Objetivo } from '../tipos';
import { certo, despertadoresCertos, lugarDe, porExtenso, TOTAL_DE_DESPERTADORES, type EstadoAndar8 } from './estado';
import { AGUAS, DESPERTADORES, PLANTA, RELOGIO } from './layout';

export const PISTAS_8 = [
  'O SONO. Ele não morde nem agarra: ele chega perto. Quem fica perto dele fecha os olhos, e quem fecha os olhos fica.',
  'Fraqueza: barulho de manhã. Distância, parede no meio e água fria no rosto mandam o sono embora.',
  'Ritual: veja a hora em que o relógio do corredor parou e ponha os três despertadores nela. Quando tocarem juntos, ele se desmancha.',
] as const;

export const FRASES_8: FrasesComuns = {
  chegada: 'Andar 8. Os quartos não têm teto e o chão é macio. No fim do corredor há uma nuvem parada. Veja que horas são no relógio grande.',
  volta: 'As flores cresceram mais um pouco. Os despertadores continuam como você deixou.',
  venceu: 'Os três tocam juntos. A nuvem abre todos os olhos de uma vez e se desmancha em chuva fina. A porta do norte se abriu.',
  fundos: 'Sala dos Fundos. Aqui o ar não pesa.',
  salvo: 'A televisão chia. Progresso salvo.',
  dicaDisponivel: 'Um telefone vermelho toca no quarto do berço, no canto leste.',
  fotoDoOlho: 'Na foto, a lua do móbile tem pálpebra. Ela está aberta, e olha para a câmera.',
  acordou: 'A nuvem no fim do corredor soltou o ar e saiu do lugar.',
  escondido: 'Embaixo do lençol, agachado, só se ouve a sua respiração. Ele passa por cima e não acha ninguém.',
  legendaPasso: 'alguém boceja, comprido demais',
  legendaSurge: 'um suspiro enche o quarto',
  legendaTelefone: 'um telefone toca no quarto do berço',
  portaFechada: 'A porta está dormindo. Ela só abre quando todo mundo acordar.',
  rotulos: { telefone: 'Atender o telefone', portaAmarela: 'Entrar pela porta amarela', sairFundos: 'Voltar para o varal', porta: 'Escutar a porta', saida: 'Ir para o próximo andar' },
};

export const TEXTOS_8 = {
  relogio: (hora: number) => `O relógio grande parou às ${porExtenso(hora)}. Ponha os três despertadores nessa hora.`,
  adiantou: (marca: number) => `O despertador agora marca ${porExtenso(marca)}.`,
  acertou: (faltam: number) => `Tique-taque: este acordou. ${faltam === 1 ? 'Falta um.' : `Faltam ${faltam}.`} Ele ouviu.`,
  pesou: 'Suas pálpebras pesam. Saia de perto dele, ou lave o rosto com água fria.',
  lavou: 'Água fria no rosto. Por alguns segundos, o sono não pega em você.',
  lembranca: 'Lembrança: um dente de leite numa caixinha. A etiqueta diz: "para quando eu acordar".',
} as const;

export function objetivo8(e: EstadoAndar8, zona: 'fora' | 'fundos', sono: number): Objetivo {
  if (zona === 'fundos') return { titulo: 'Sala dos Fundos', linhas: [{ texto: 'Leia os três papéis na parede' }, { texto: 'Porta de volta', alvo: FUNDOS.porta }] };
  const prontos = despertadoresCertos(e);
  if (prontos === TOTAL_DE_DESPERTADORES) return { titulo: 'Todo mundo acordou', linhas: [{ texto: 'A porta se abriu no campo de nuvens', alvo: PLANTA.saida }] };
  if (!e.viu) return { titulo: 'Descubra a hora do sono', linhas: [{ texto: 'Olhe o relógio grande do corredor', alvo: RELOGIO.junto }, { texto: 'Não deixe a nuvem chegar perto' }] };
  const falta = e.marca.findIndex((_, i) => !certo(e, i));
  return {
    titulo: `Despertadores às ${porExtenso(e.hora)} (${prontos}/${TOTAL_DE_DESPERTADORES})`,
    linhas: [
      { texto: `Acerte o despertador ${lugarDe(e, falta).perto}`, alvo: lugarDe(e, falta).pos },
      sono > 0.45 ? { texto: `Sono! Água fria ${AGUAS[0]!.perto}`, alvo: AGUAS[0]!.pos } : { texto: 'Fique longe da nuvem: ela dá sono' },
    ],
  };
}

export function dicaDoTelefone8(e: EstadoAndar8, insistir: boolean): string {
  const falta = e.marca.findIndex((_, i) => !certo(e, i));
  if (falta < 0) return '"...bom dia... a porta está aberta, lá nas nuvens... vá..."';
  if (insistir) return '"...embaixo dos lençóis armados, agachado, ele não vê... e a água das pias tira o sono..."';
  if (!e.viu) return `"...o relógio do corredor... parou às ${porExtenso(e.hora)}..."`;
  return `"...o despertador ${DESPERTADORES[falta]!.nome}... ${lugarDe(e, falta).perto}... às ${porExtenso(e.hora)}..."`;
}
