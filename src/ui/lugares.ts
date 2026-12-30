/** O que o menu e a tela de espera contam de cada andar. As fotos são tiradas do próprio jogo. */
interface Lugar {
  frase: string;
  dicas: readonly string[];
}

const LUGARES: Record<string, Lugar> = {
  dreamcore: { frase: 'Uma vila de criança onde ninguém mora mais.', dicas: ['A câmera abre o portão da vila. Ela está na cadeira.', 'Uma janela da frente de cada casa está sem vidro. Dá para sair por ela.', 'Ele não entra em casa com a porta fechada. Mas bate.'] },
  backroom: { frase: 'Papel de parede amarelo, carpete úmido e um zumbido.', dicas: ['No escuro ele não existe. No claro, sim.', 'Olhe os relógios de perto: a hora vai para o Diário.', 'As mesas baixas não param você. Ele tem de dar a volta.'] },
  poolroom: { frase: 'Azulejo, água morna e nenhum banhista. Só um.', dicas: ['Ele é cego e ouve tudo. Agachado, você quase não faz barulho.', 'Correr na água chama por ele de longe.', 'Uma boia jogada do outro lado ganha tempo.'] },
  liminal: { frase: 'Um shopping fechado com as luzes acesas.', dicas: ['Ele só anda quando você não olha.', 'São três fotos, de três lados diferentes.', 'Quando a luz cair, não vire as costas.'] },
  kidcore: { frase: 'Uma festa que não acabou quando devia.', dicas: ['O desenho com a ordem dos balões está na sala de giz.', 'Agachado na piscina de bolinhas ele não te acha.', 'Não aceite balão.'] },
  nostalgia: { frase: 'Sua casa, como você lembra dela. Quase.', dicas: ['Compare a sala de jantar com a fotografia.', 'Há janelas levantadas. Ela não passa por elas.', 'Se ela chamar pelo seu nome, não responda.'] },
  surreal: { frase: 'O campo termina numa moldura.', dicas: ['Leve a luz de espelho em espelho até o círculo.', 'Não pise onde ele está olhando.', 'As janelas da frente não têm vidro.'] },
  softdream: { frase: 'Quartos sem teto, em cima das nuvens. Dá sono.', dicas: ['Ele não agarra: chega perto e você dorme.', 'Água fria no rosto tira o sono.', 'O relógio do corredor diz a hora dos três despertadores.', 'Embaixo dos lençóis armados, agachado, ele não te acha.'] },
};
const GERAIS = ['Quando ele se encolhe, vem o bote. Corra para o lado.', 'Correr cansa. Guarde o fôlego para quando ele te vir.', 'Nos últimos três minutos ele fica mais rápido.', 'Melhor com fones de ouvido.'];

export const fotoDoAndar = (id: string): string => `${import.meta.env.BASE_URL}andares/${id}.jpg`;
export const fraseDoAndar = (id: string): string => LUGARES[id]?.frase ?? 'A porta ainda está trancada.';
export function dicaPara(id: string, sorteio = Math.random()): string {
  const dicas = [...(LUGARES[id]?.dicas ?? []), ...GERAIS];
  return dicas[Math.floor(sorteio * dicas.length)] ?? GERAIS[0]!;
}
