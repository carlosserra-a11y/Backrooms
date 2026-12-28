import { QUALIDADES, type Opcoes } from '../core/save';
import { botao, el } from './dom';

type Numerica = { [K in keyof Opcoes]: Opcoes[K] extends number ? K : never }[keyof Opcoes];
type Logica = { [K in keyof Opcoes]: Opcoes[K] extends boolean ? K : never }[keyof Opcoes];
type Escolha = 'qualidade' | 'vista' | 'toque';

type Item =
  | { tipo: 'faixa'; chave: Numerica; rotulo: string; min: number; max: number; passo: number }
  | { tipo: 'chave'; chave: Logica; rotulo: string }
  | { tipo: 'acao'; rotulo: string; nome: string }
  | { tipo: 'lista'; chave: Escolha; rotulo: string; valores: readonly (readonly [string, string])[] };

const faixa = (chave: Numerica, rotulo: string, min = 0, max = 1, passo = 0.05): Item => ({ tipo: 'faixa', chave, rotulo, min, max, passo });
const chave = (nome: Logica, rotulo: string): Item => ({ tipo: 'chave', chave: nome, rotulo });

const NOMES_DE_QUALIDADE = { auto: 'Automática', minimo: 'Mínima (celular fraco)', baixo: 'Baixa (mais leve)', medio: 'Média', alto: 'Alta', ultra: 'Ultra (computador forte)' } as const;

const ABAS: readonly { nome: string; itens: readonly Item[] }[] = [
  {
    nome: 'Vídeo',
    itens: [
      { tipo: 'lista', chave: 'qualidade', rotulo: 'Qualidade gráfica', valores: QUALIDADES.map((q) => [q, NOMES_DE_QUALIDADE[q]]) },
      faixa('nitidez', 'Nitidez da imagem (menos = mais rápido)', 0.5, 1, 0.05),
      chave('trintaQuadros', 'Travar em 30 quadros (esquenta menos)'),
      { tipo: 'lista', chave: 'vista', rotulo: 'Visão', valores: [['primeira', '1ª pessoa'], ['terceira', '3ª pessoa']] },
      faixa('fov', 'Campo de visão', 60, 100, 1),
    ],
  },
  {
    nome: 'Áudio',
    itens: [
      faixa('volumeGeral', 'Volume geral'),
      faixa('volumeMusica', 'Música'),
      faixa('volumeEfeitos', 'Efeitos sonoros'),
      faixa('volumeVoz', 'Voz e telefone'),
    ],
  },
  {
    nome: 'Controles',
    itens: [
      { tipo: 'lista', chave: 'toque', rotulo: 'Botões na tela', valores: [['auto', 'Automático'], ['sim', 'Sempre'], ['nao', 'Nunca']] },
      faixa('tamanhoToque', 'Tamanho dos botões', 0.7, 1.5, 0.05),
      { tipo: 'acao', rotulo: 'Lugar dos botões na tela', nome: 'Arrumar' },
      faixa('sensibilidadeToque', 'Sensibilidade do dedo na tela', 0.2, 3, 0.1),
      faixa('sensibilidade', 'Sensibilidade do mouse', 0.2, 3, 0.1),
      chave('inverterY', 'Inverter eixo Y'),
    ],
  },
  {
    nome: 'Conforto',
    itens: [
      chave('sustos', 'Sustos (vultos e grito)'),
      faixa('psicodelia', 'Efeitos psicodélicos'),
      chave('reduzirFlashes', 'Reduzir flashes'),
      chave('tremor', 'Tremor com o medo'),
      chave('balanco', 'Balanço ao andar'),
    ],
  },
];

/** Posição da aba de controles na lista acima. */
export const ABA_DE_CONTROLES = ABAS.findIndex((a) => a.nome === 'Controles');

const linha = (rotulo: string, controle: HTMLElement): HTMLElement => el('label', 'opcao', [el('span', '', rotulo), controle]);

function controle(item: Item, atual: Opcoes, aplicar: (parte: Partial<Opcoes>) => void, arrumar: () => void): HTMLElement {
  if (item.tipo === 'acao') return el('div', 'opcao', [el('span', '', item.rotulo), botao(item.nome, arrumar, 'botao pequeno')]);
  if (item.tipo === 'lista') {
    const lista = el('select');
    for (const [valor, nome] of item.valores) lista.add(new Option(nome, valor));
    lista.value = atual[item.chave];
    lista.addEventListener('change', () => aplicar({ [item.chave]: lista.value }));
    return linha(item.rotulo, lista);
  }
  const campo = el('input');
  if (item.tipo === 'chave') {
    campo.type = 'checkbox';
    campo.checked = atual[item.chave];
    campo.addEventListener('change', () => aplicar({ [item.chave]: campo.checked }));
  } else {
    Object.assign(campo, { type: 'range', min: String(item.min), max: String(item.max), step: String(item.passo), value: String(atual[item.chave]) });
    campo.addEventListener('input', () => aplicar({ [item.chave]: Number(campo.value) }));
  }
  return linha(item.rotulo, campo);
}

export function painelDeOpcoes(inicial: Opcoes, mudar: (o: Opcoes) => void, arrumarBotoes: () => void = () => {}, aba = 0): HTMLElement {
  let atual = { ...inicial };
  const aplicar = (parte: Partial<Opcoes>): void => {
    atual = { ...atual, ...parte };
    mudar(atual);
  };

  const corpo = el('div', 'opcoes');
  const botoes = ABAS.map((aba, i) => botao(aba.nome, () => mostrar(i), 'aba'));
  function mostrar(indice: number): void {
    botoes.forEach((b, i) => b.setAttribute('aria-pressed', String(i === indice)));
    corpo.replaceChildren(...ABAS[indice]!.itens.map((item) => controle(item, atual, aplicar, arrumarBotoes)));
  }
  mostrar(aba);

  const telaCheia = botao('Tela cheia', () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => (telaCheia.textContent = 'O navegador não deixou'));
  });
  // O iPhone não tem tela cheia para páginas: sem botão que não faz nada.
  telaCheia.hidden = !document.documentElement.requestFullscreen;
  return el('div', 'painel', [el('div', 'abas', botoes), corpo, telaCheia]);
}
