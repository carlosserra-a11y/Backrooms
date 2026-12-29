import { opcoesPadrao, QUALIDADES, type Opcoes } from '../core/save';
import { botao, el } from './dom';

type Numerica = { [K in keyof Opcoes]: Opcoes[K] extends number ? K : never }[keyof Opcoes];
type Logica = { [K in keyof Opcoes]: Opcoes[K] extends boolean ? K : never }[keyof Opcoes];
type Escolha = 'dificuldade' | 'qualidade' | 'vista' | 'toque';

interface Base {
  rotulo: string;
  /** Uma linha que explica o efeito, para quem nunca mexeu nisso. */
  ajuda?: string;
}
type Item = Base &
  (
    | { tipo: 'faixa'; chave: Numerica; min: number; max: number; passo: number; ler: (n: number) => string }
    | { tipo: 'chave'; chave: Logica }
    | { tipo: 'acao'; nome: string }
    | { tipo: 'lista'; chave: Escolha; valores: readonly (readonly [string, string])[] }
  );

const porcento = (n: number): string => `${Math.round(n * 100)}%`;
const vezes = (n: number): string => `${n.toFixed(1).replace('.', ',')}×`;
const faixa = (chave: Numerica, rotulo: string, ajuda = '', min = 0, max = 1, passo = 0.05, ler = porcento): Item => ({ tipo: 'faixa', chave, rotulo, ajuda, min, max, passo, ler });
const chave = (nome: Logica, rotulo: string, ajuda = ''): Item => ({ tipo: 'chave', chave: nome, rotulo, ajuda });

const NOMES_DE_QUALIDADE = { auto: 'Automática', minimo: 'Mínima (celular fraco)', baixo: 'Baixa (mais leve)', medio: 'Média', alto: 'Alta', ultra: 'Ultra (computador forte)' } as const;

const ABAS: readonly { nome: string; itens: readonly Item[] }[] = [
  {
    nome: 'Jogo',
    itens: [
      { tipo: 'lista', chave: 'dificuldade', rotulo: 'Dificuldade', ajuda: 'O quanto ele corre, vê e ouve. Vale na hora.', valores: [['tranquilo', 'Tranquilo'], ['normal', 'Normal'], ['pesadelo', 'Pesadelo']] },
      { tipo: 'lista', chave: 'vista', rotulo: 'Visão', ajuda: 'Também troca no meio do jogo.', valores: [['primeira', '1ª pessoa'], ['terceira', '3ª pessoa']] },
      chave('sustos', 'Sustos', 'Vultos que se escondem e o grito quando ele te pega.'),
    ],
  },
  {
    nome: 'Vídeo',
    itens: [
      { tipo: 'lista', chave: 'qualidade', rotulo: 'Qualidade gráfica', ajuda: 'Automática se ajusta sozinha para não travar.', valores: QUALIDADES.map((q) => [q, NOMES_DE_QUALIDADE[q]]) },
      faixa('nitidez', 'Nitidez da imagem', 'Travando? Diminua: a imagem suaviza e o jogo corre mais.', 0.5),
      chave('trintaQuadros', 'Travar em 30 quadros', 'O aparelho esquenta menos e a bateria dura mais.'),
      faixa('fov', 'Campo de visão', 'Quanto cabe na tela para os lados.', 60, 100, 1, (n) => `${n}°`),
    ],
  },
  {
    nome: 'Áudio',
    itens: [faixa('volumeGeral', 'Volume geral'), faixa('volumeMusica', 'Música'), faixa('volumeEfeitos', 'Efeitos sonoros'), faixa('volumeVoz', 'Voz e telefone')],
  },
  {
    nome: 'Controles',
    itens: [
      { tipo: 'lista', chave: 'toque', rotulo: 'Botões na tela', valores: [['auto', 'Automático'], ['sim', 'Sempre'], ['nao', 'Nunca']] },
      faixa('tamanhoToque', 'Tamanho dos botões', '', 0.7, 1.5, 0.05),
      { tipo: 'acao', rotulo: 'Lugar dos botões na tela', ajuda: 'Arraste cada um para onde quiser, o analógico também.', nome: 'Arrumar' },
      faixa('sensibilidadeToque', 'Sensibilidade do dedo', 'Quanto a vista vira por arrastada.', 0.2, 3, 0.1, vezes),
      faixa('sensibilidade', 'Sensibilidade do mouse', 'Vale também para o controle.', 0.2, 3, 0.1, vezes),
      chave('inverterY', 'Inverter eixo Y', 'Para cima olha para baixo, como num avião.'),
    ],
  },
  {
    nome: 'Conforto',
    itens: [
      chave('reduzirFlashes', 'Reduzir flashes', 'Troca os clarões por um escurecer suave.'),
      faixa('psicodelia', 'Imagem que ondula', 'Em 0% a imagem fica parada mesmo com medo.'),
      chave('tremor', 'Tremor com o medo'),
      chave('balanco', 'Balanço ao andar', 'Desligue se der enjoo.'),
    ],
  },
];

/** Posição da aba de controles na lista acima. */
export const ABA_DE_CONTROLES = ABAS.findIndex((a) => a.nome === 'Controles');

const nomear = ({ rotulo, ajuda }: Base): HTMLElement => el('span', 'opcao-nome', [rotulo, ...(ajuda ? [el('small', '', ajuda)] : [])]);
const linha = (item: Item, controle: HTMLElement): HTMLElement => el('label', 'opcao', [nomear(item), controle]);

function controle(item: Item, atual: () => Opcoes, aplicar: (parte: Partial<Opcoes>) => void, arrumar: () => void): HTMLElement {
  if (item.tipo === 'acao') return el('div', 'opcao', [nomear(item), botao(item.nome, arrumar, 'botao pequeno')]);
  if (item.tipo === 'lista' && item.valores.length > 3) {
    const lista = el('select');
    for (const [valor, nome] of item.valores) lista.add(new Option(nome, valor));
    lista.value = atual()[item.chave];
    lista.addEventListener('change', () => aplicar({ [item.chave]: lista.value }));
    return linha(item, lista);
  }
  if (item.tipo === 'lista') {
    const marcar = (): void => partes.forEach((p, i) => p.setAttribute('aria-pressed', String(item.valores[i]![0] === atual()[item.chave])));
    const partes = item.valores.map(([valor, nome]) =>
      botao(nome, () => {
        aplicar({ [item.chave]: valor });
        marcar();
      }, 'parte'),
    );
    marcar();
    const grupo = el('div', 'partes', partes);
    grupo.setAttribute('role', 'group');
    grupo.setAttribute('aria-label', item.rotulo);
    return el('div', 'opcao', [nomear(item), grupo]);
  }
  const campo = el('input');
  if (item.tipo === 'chave') {
    campo.type = 'checkbox';
    campo.className = 'interruptor';
    campo.setAttribute('role', 'switch');
    campo.checked = atual()[item.chave];
    campo.addEventListener('change', () => aplicar({ [item.chave]: campo.checked }));
    return linha(item, campo);
  }
  Object.assign(campo, { type: 'range', min: String(item.min), max: String(item.max), step: String(item.passo), value: String(atual()[item.chave]) });
  const valor = el('output', 'valor', item.ler(atual()[item.chave]));
  const pintar = (): void => campo.style.setProperty('--cheio', `${((Number(campo.value) - item.min) / (item.max - item.min)) * 100}%`);
  pintar();
  campo.addEventListener('input', () => {
    valor.textContent = item.ler(Number(campo.value));
    pintar();
    aplicar({ [item.chave]: Number(campo.value) });
  });
  return linha(item, el('span', 'faixa', [campo, valor]));
}

export function painelDeOpcoes(inicial: Opcoes, mudar: (o: Opcoes) => void, arrumarBotoes: () => void = () => {}, aba = 0): HTMLElement {
  let atual = { ...inicial };
  const aplicar = (parte: Partial<Opcoes>): void => {
    atual = { ...atual, ...parte };
    mudar(atual);
  };

  const corpo = el('div', 'opcoes');
  let aberta = aba;
  const botoes = ABAS.map((aba, i) => botao(aba.nome, () => mostrar(i), 'aba'));
  function mostrar(indice: number): void {
    aberta = indice;
    botoes.forEach((b, i) => b.setAttribute('aria-pressed', String(i === indice)));
    corpo.replaceChildren(...ABAS[indice]!.itens.map((item) => controle(item, () => atual, aplicar, arrumarBotoes)));
  }
  mostrar(aba);

  const telaCheia = botao('Tela cheia', () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => (telaCheia.textContent = 'O navegador não deixou'));
  });
  // O iPhone não tem tela cheia para páginas: sem botão que não faz nada.
  telaCheia.hidden = !document.documentElement.requestFullscreen;
  /** Só a aba aberta volta ao de fábrica: o resto fica como a pessoa deixou. */
  const padrao = botao('Voltar esta aba ao padrão', () => {
    const fabrica = opcoesPadrao();
    aplicar(Object.fromEntries(ABAS[aberta]!.itens.flatMap((i) => (i.tipo === 'acao' ? [['lugaresToque', {}]] : [[i.chave, fabrica[i.chave]]]))) as Partial<Opcoes>);
    mostrar(aberta);
  });
  return el('div', 'painel', [el('div', 'abas', botoes), corpo, el('div', 'fileira', [padrao, telaCheia])]);
}
