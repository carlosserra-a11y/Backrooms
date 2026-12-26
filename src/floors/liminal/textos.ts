import type { Objetivo } from '../tipos';
import { TOTAL_DE_FOTOS, type EstadoAndar4 } from './estado';
import { PONTOS } from './layout';

/** Nome do lado do mundo de onde a foto saiu. */
const NOMES = ['SUL', 'SUDESTE', 'LESTE', 'NORDESTE', 'NORTE', 'NOROESTE', 'OESTE', 'SUDOESTE'] as const;
/** `lado`: ângulo do fotógrafo em volta dele; 0 = ao sul, crescendo para o leste. */
export const nomeDoLado = (lado: number): string => NOMES[((Math.round(lado / (Math.PI / 4)) % 8) + 8) % 8]!;

export const PISTAS_4 = [
  'O PASSAGEIRO. Perdeu o trem e nunca foi embora. Só anda quando ninguém está olhando.',
  'Fraqueza: a câmera prende. Cada foto segura um lado dele. Pilar, parede e costas viradas o soltam.',
  'Ritual: três fotos, de três lados diferentes. Dê a volta nele: um sexto de volta entre uma e outra, no mínimo.',
] as const;

/** O que a câmera acha dele agora: vira uma linha do objetivo. */
export type Leitura = 'nada' | 'longe' | 'novo' | 'esquerda' | 'direita' | 'encostado';
const LEITURAS: Record<Exclude<Leitura, 'nada'>, string> = {
  longe: 'Ele está longe: chegue mais perto',
  novo: 'LADO NOVO: fotografe agora!',
  esquerda: 'Lado repetido: dê a volta pela ESQUERDA',
  direita: 'Lado repetido: dê a volta pela DIREITA',
  encostado: 'Aqui não há outro lado: vá para longe e deixe-o vir',
};

export const TEXTOS_4 = {
  chegada: 'Andar 4. Um shopping fechado, com as luzes acesas para ninguém. Fotografe O Passageiro de três lados. Não tire os olhos dele.',
  volta: 'Ele continua aqui. Olhe para trás de vez em quando.',
  foto: (lado: string, faltam: number) => `Foto do lado ${lado}. ${faltam === 1 ? 'Falta uma, de outro lado' : `Faltam ${faltam}, de outros lados`}. As luzes vão cair: ele muda de lugar.`,
  repetida: (volta: string) => `Esse lado você já tem. Dê a volta nele pela ${volta}.`,
  encostado: 'Esse lado você já tem, e uma parede esconde os outros. Vá para longe e deixe-o vir.',
  longe: 'Ele saiu pequeno demais. Chegue mais perto.',
  venceu: 'Três lados. Não sobrou nenhum para ele se esconder. O terno cai vazio. No gramado, a porta preta abriu.',
  fundos: 'Sala dos Fundos. Aqui sempre tem alguém olhando.',
  salvo: 'A televisão chia. Progresso salvo.',
  lembranca: 'Lembrança: um bilhete de trem, só de ida. O nome do passageiro é o seu.',
  dicaDisponivel: 'Ao longe, um telefone vermelho toca sem parar. É na loja acesa.',
  fotoDoOlho: 'Na foto, a nuvem do teto tem uma pupila. Ela olha para você.',
  portaFechada: 'Uma porta sem parede. Dá para dar a volta nela. Está trancada, e do outro lado alguém também tenta abrir.',
  cama: 'Os lençóis ainda estão quentes.',
  legendaSurgiu: 'rodinhas de mala param de repente, longe',
  legendaMala: 'rodinhas de mala no piso',
  legendaLuz: 'as lâmpadas falham: ele vai andar',
  legendaTelefone: 'um telefone toca',
  rotulos: {
    telefone: 'Atender o telefone',
    portaAmarela: 'Entrar pela porta amarela',
    sairFundos: 'Voltar para o shopping',
    tv: 'Salvar na televisão',
    pista: 'Ler o papel',
    lembranca: 'Pegar o bilhete',
    cama: 'Tocar na cama',
    porta: 'Tentar a porta preta',
    saida: 'Ir para o próximo andar',
  },
} as const;

export function objetivo4(e: EstadoAndar4, zona: 'fora' | 'fundos', leitura: Leitura): Objetivo {
  if (zona === 'fundos') return { titulo: 'Sala dos Fundos', linhas: [{ texto: 'Leia os três papéis na parede' }, { texto: 'Porta de volta', alvo: PONTOS.portaFundos }] };
  if (e.lados.length === TOTAL_DE_FOTOS) return { titulo: 'O Passageiro partiu', linhas: [{ texto: 'Porta preta aberta, no gramado', alvo: PONTOS.saida }] };
  const linhas: Objetivo['linhas'][number][] = [];
  if (!e.entidadeAtiva) linhas.push({ texto: 'Ele ainda não chegou. Conheça o lugar' }, { texto: 'Mapa: mostra onde ele está', alvo: PONTOS.mapas[1]! });
  else if (leitura !== 'nada') linhas.push({ texto: LEITURAS[leitura] });
  else linhas.push({ texto: 'Ache-o e olhe para ele: olhado, ele para' });
  if (e.lados.length) linhas.push({ texto: `Já tem: ${e.lados.map(nomeDoLado).join(', ')}` });
  return { titulo: `Fotografe O Passageiro de 3 lados (${e.lados.length}/${TOTAL_DE_FOTOS})`, linhas };
}

export function dicaDoTelefone4(e: EstadoAndar4, insistir: boolean): string {
  if (e.lados.length === TOTAL_DE_FOTOS) return '"...ele embarcou... a porta preta... no gramado... vá..."';
  if (insistir) return '"...ande de costas... olhe para ele... corra só quando houver pilar no meio... no alto da escada ele não sobe..."';
  if (e.lados.length) return '"...outro lado... dê a volta... o mapa do shopping mostra onde ele está..."';
  return '"...ele só anda se você não olha... três fotos... três lados..."';
}
