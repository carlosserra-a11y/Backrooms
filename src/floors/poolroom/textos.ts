import type { Objetivo } from '../tipos';
import type { EstadoAndar3 } from './estado';
import { PONTOS } from './layout';

export const LADOS = ['OESTE', 'LESTE'] as const;

export const PISTAS_3 = [
  'O BANHISTA. Os olhos não servem mais. Ele ouve a água se mexer.',
  'Fraqueza: fora da água ele não vai. Agachado, a água quase não faz barulho. Uma boia jogada faz muito.',
  'Ritual: abra os dois drenos, oeste e leste. Sem água no tanque não há onde nadar.',
] as const;

export const TEXTOS_3 = {
  chegada: 'Andar 3. Água morna, azulejo e eco. Abra os dois drenos, a noroeste e a nordeste. Não corra na água.',
  volta: 'Ainda falta um dreno. Agache para atravessar a água em silêncio.',
  boia: 'Você pegou uma boia. Olhe para a água e jogue: ele vai atrás do barulho.',
  jogou: 'A boia bate na água. Algo vira na direção dela.',
  semAgua: 'Não há água nessa direção.',
  dreno: (i: number) => `Dreno ${LADOS[i]} aberto. A água desse lado escorre: ali ele não entra mais. Falta um.`,
  venceu: 'O tanque esvazia. Ele se debate, encolhe e para. Atrás do tanque há uma porta.',
  trancada: 'O tanque está cheio. A porta fica do outro lado.',
  fundos: 'Sala dos Fundos. Aqui não entra água.',
  salvo: 'A televisão chia. Progresso salvo.',
  lembranca: 'Lembrança: uma chave de armário com pulseira de borracha. Número 11. O armário 11 não existe.',
  dicaDisponivel: 'Ao longe, um telefone vermelho toca sem parar. Canto sudeste.',
  fotoDoOlho: 'Na foto, o fundo do tanque tem uma pupila. Ela olha para você.',
  fotoDoBanhista: 'Na foto dá para ver o que a água esconde: ele sorri para o lado errado.',
  legendaSurgiu: 'algo pesado entra na água, longe',
  legendaGrito: 'a água borbulha e algo urra',
  legendaDreno: 'um ralo engole a água com um ronco',
  legendaTelefone: 'um telefone toca',
  rotulos: {
    valvula: (i: number) => `Abrir o dreno ${LADOS[i]}`,
    boia: 'Pegar uma boia',
    jogar: 'Jogar a boia na água',
    telefone: 'Atender o telefone',
    portaAmarela: 'Entrar pela porta amarela',
    sairFundos: 'Voltar para a piscina',
    tv: 'Salvar na televisão',
    pista: 'Ler o papel',
    lembranca: 'Pegar a chave',
    saida: 'Ir para o próximo andar',
  },
} as const;

export function objetivo3(e: EstadoAndar3, zona: 'fora' | 'fundos', resolvido: boolean): Objetivo {
  if (zona === 'fundos') return { titulo: 'Sala dos Fundos', linhas: [{ texto: 'Leia os três papéis na parede' }, { texto: 'Porta de volta', alvo: PONTOS.portaFundos }] };
  if (resolvido) return { titulo: 'O tanque secou', linhas: [{ texto: 'Porta no fundo do tanque, ao norte', alvo: PONTOS.saida }] };
  return {
    titulo: 'Abra os drenos sem fazer barulho',
    linhas: [0, 1].filter((i) => !e.valvulas.includes(i)).map((i) => ({ texto: `Dreno ${LADOS[i]}`, alvo: PONTOS.valvulas[i]! })),
  };
}

export function dicaDoTelefone3(e: EstadoAndar3, insistir: boolean): string {
  if (e.valvulas.length === 2) return '"...secou... desça no tanque... a porta... vá..."';
  if (insistir) return '"...jogue a boia longe... espere ele ir... atravesse agachado..."';
  return e.valvulas.length ? '"...falta um dreno... o lado seco é seguro..."' : '"...ele não enxerga... ele escuta... ande devagar na água..."';
}
