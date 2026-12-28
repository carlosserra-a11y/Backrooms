import type { Objetivo } from '../tipos';
import { dentroDaCasa, PONTOS } from './layout';
import type { Andar1 } from './regras';

const ABAJURES = ['Primeiro abajur', 'Segundo abajur', 'Terceiro abajur'] as const;

/** O que fazer agora no andar 1, com o lugar de cada coisa. */
export function objetivo1(a: Andar1): Objetivo {
  const casa = PONTOS.portaCasaCentro;
  if (a.zona === 'fundos') {
    return { titulo: 'Sala dos Fundos: aqui ele não entra', linhas: [{ texto: 'Leia os papéis' }, { texto: 'Voltar para fora', alvo: PONTOS.portaFundos }] };
  }
  if (!a.temCamera) return { titulo: 'Pegue a câmera', linhas: [{ texto: 'Está na cadeira', alvo: PONTOS.cadeira }] };
  if (a.resolvido) return { titulo: 'Ele ficou preso. Saia daqui', linhas: [{ texto: 'Porta branca', alvo: PONTOS.saidaAndar }] };
  const dentro = dentroDaCasa(a.jogador.pos);
  if (!a.luzes.every(Boolean)) {
    const titulo = `Acenda a casa de porta aberta (${a.luzes.filter(Boolean).length} de 3)`;
    if (!dentro) return { titulo, linhas: [{ texto: 'Casa de porta aberta', alvo: casa }] };
    return { titulo, linhas: PONTOS.interruptores.flatMap((alvo, i) => (a.luzes[i] ? [] : [{ texto: ABAJURES[i]!, alvo }])) };
  }
  if (!a.portaAberta) return { titulo: 'Deixe a porta aberta para ele', linhas: [{ texto: 'Abra a porta', alvo: casa }] };
  if (dentro) return { titulo: 'Ele vem para a luz. Saia', linhas: [{ texto: 'Pule a janela', alvo: PONTOS.janelaDentro }] };
  if (dentroDaCasa(a.entidade.pos)) return { titulo: 'Ele entrou! Tranque por fora', linhas: [{ texto: 'Feche a porta', alvo: casa }] };
  return { titulo: 'Espere ele entrar na casa', linhas: [{ texto: 'Fique escondido, perto da porta', alvo: casa }] };
}
