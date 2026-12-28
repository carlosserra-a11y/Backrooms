import type { FrasesComuns } from '../comum/andar';
import { FUNDOS } from '../comum/andar';
import type { Objetivo } from '../tipos';
import { certo, espelhosCertos, TOTAL_DE_ESPELHOS, type EstadoAndar7 } from './estado';
import { ESPELHOS, PONTOS } from './layout';

export const PISTAS_7 = [
  'O OLHO QUE CAMINHA. Ele não corre nem grita: ele olha. Quem cai no olhar dele fica parado como as coisas pintadas.',
  'Fraqueza: ninguém nunca olhou de volta. O caminho do olhar aparece no chão; fique fora dele e ele não sabe onde você está.',
  'Ritual: gire os três espelhos até a luz dar a volta na casa e cair no círculo de pedra. Ele vai se ver, e vai fechar.',
] as const;

export const FRASES_7: FrasesComuns = {
  chegada: 'Andar 7. O campo termina numa moldura. Siga o raio de luz a oeste: ele precisa dar a volta na casa.',
  volta: 'As sombras mudaram de lado, mas o sol não saiu do lugar. Os espelhos continuam como você deixou.',
  venceu: 'O olhar deu a volta na casa e voltou para ele. O olho se fechou. A porta que flutuava desceu até o chão.',
  fundos: 'Sala dos Fundos. Aqui as coisas ainda têm o tamanho certo.',
  salvo: 'A televisão chia. Progresso salvo.',
  dicaDisponivel: 'Um telefone vermelho toca dentro da casa, na sala da parede de olhos.',
  fotoDoOlho: 'Na foto, a porta que flutua está aberta. Atrás dela não há céu: há um olho, e ele piscou.',
  acordou: 'Atrás da casa, o poste branco abriu a pálpebra. Não era um poste.',
  escondido: 'Embaixo da cadeira gigante, agachado, você cabe na sombra. O olho dele fica alto demais para ver aqui.',
  legendaPasso: 'pernas finas estalam na grama',
  legendaSurge: 'uma pálpebra enorme se abre',
  legendaTelefone: 'um telefone toca dentro da casa',
  portaFechada: 'A porta flutua longe da sua mão. Ela só desce quando ninguém estiver olhando.',
  rotulos: { telefone: 'Atender o telefone', portaAmarela: 'Entrar pela porta amarela', sairFundos: 'Voltar para o campo', porta: 'Olhar a porta no alto', saida: 'Ir para o próximo andar' },
};

export const TEXTOS_7 = {
  girou: 'O espelho anda um oitavo de volta. Siga a seta riscada no chão.',
  acertou: (faltam: number) => `O espelho trava com um estalo e a luz segue em frente. ${faltam === 1 ? 'Falta um.' : `Faltam ${faltam}.`} Ele viu o clarão.`,
  parou: 'O olhar dele caiu em você. Seu corpo não obedece.',
  lembranca: 'Lembrança: uma chave que não abre nenhuma porta. Na etiqueta está escrito: "isto não é uma chave".',
} as const;

export function objetivo7(e: EstadoAndar7, zona: 'fora' | 'fundos'): Objetivo {
  if (zona === 'fundos') return { titulo: 'Sala dos Fundos', linhas: [{ texto: 'Leia os três papéis na parede' }, { texto: 'Porta de volta', alvo: FUNDOS.porta }] };
  const prontos = espelhosCertos(e);
  if (prontos === TOTAL_DE_ESPELHOS) return { titulo: 'O olho se fechou', linhas: [{ texto: 'A porta desceu na frente da casa', alvo: PONTOS.saida }] };
  const falta = ESPELHOS.findIndex((_, i) => !certo(e, i));
  const { pos, nome } = ESPELHOS[falta]!;
  return {
    titulo: `Leve a luz ao círculo de pedra (${prontos}/${TOTAL_DE_ESPELHOS})`,
    linhas: [{ texto: `Gire o ${nome} espelho até a luz seguir a seta`, alvo: pos }, { texto: 'Não pise no olhar dele' }],
  };
}

export function dicaDoTelefone7(e: EstadoAndar7, insistir: boolean): string {
  const falta = ESPELHOS.findIndex((_, i) => !certo(e, i));
  if (falta < 0) return '"...ele fechou... a porta desceu na frente da casa... vá..."';
  if (insistir) return '"...embaixo das cadeiras grandes, agachado, ele não alcança... e dentro da casa ele não cabe..."';
  return `"...o ${ESPELHOS[falta]!.nome} espelho... ${ESPELHOS[falta]!.perto}... gire até a luz deitar em cima da seta..."`;
}
