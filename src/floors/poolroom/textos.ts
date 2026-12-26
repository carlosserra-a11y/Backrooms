import type { Objetivo } from '../tipos';
import type { EstadoAndar3 } from './estado';
import { PONTOS } from './layout';

export const LADOS = ['OESTE', 'LESTE', 'SUL'] as const;
export const TOTAL_DE_DRENOS = LADOS.length;
const ONDE = ['', '', ', no alto da escada branca'] as const;

export const PISTAS_3 = [
  'O BANHISTA. Os olhos não servem mais. Ele ouve a água se mexer.',
  'Fraqueza: fora da água ele não vai. Agachado, a água quase não faz barulho. Uma boia jogada faz muito.',
  'Ritual: abra os três drenos: oeste, leste e sul. Sem água no tanque não há onde nadar.',
] as const;

export const TEXTOS_3 = {
  chegada: 'Andar 3. Água morna, azulejo e eco. Abra os três drenos: noroeste, nordeste e o do sul, no alto da escada branca. Não corra na água.',
  volta: 'Ainda faltam drenos. Agache para atravessar a água em silêncio.',
  boia: 'Você pegou uma boia. Olhe para a água e jogue: ele vai atrás do barulho.',
  jogou: 'A boia bate na água. Algo vira na direção dela.',
  semAgua: 'Não há água nessa direção.',
  dreno: (i: number, faltam: number) => `Dreno ${LADOS[i]} aberto. A água desse lado escorre: ali ele não entra mais. ${faltam === 1 ? 'Falta um' : `Faltam ${faltam}`}.${i === 2 ? ' Para descer da escada, pule.' : ''}`,
  desceu: 'Você desce de uma vez. A água lá embaixo já está esperando.',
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
  legendaBolas: 'um cano cospe bolinhas coloridas',
  legendaTelefone: 'um telefone toca',
  rotulos: {
    valvula: (i: number) => `Abrir o dreno ${LADOS[i]}`,
    tobogan: 'Descer no tobogã',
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
    linhas: LADOS.map((_, i) => i).filter((i) => !e.valvulas.includes(i)).map((i) => ({ texto: `Dreno ${LADOS[i]}${ONDE[i]}`, alvo: PONTOS.valvulas[i]! })),
  };
}

export function dicaDoTelefone3(e: EstadoAndar3, insistir: boolean): string {
  if (e.valvulas.length === TOTAL_DE_DRENOS) return '"...secou... desça no tanque... a porta... vá..."';
  if (insistir) return '"...jogue a boia longe... espere ele ir... atravesse agachado..."';
  return e.valvulas.length ? (e.valvulas.includes(2) ? '"...ainda falta dreno... o lado seco é seguro..."' : '"...a escada branca, ao sul da chegada... suba... o dreno está lá em cima..."') : '"...ele não enxerga... ele escuta... ande devagar na água..."';
}
