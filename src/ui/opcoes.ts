import { QUALIDADES, type Opcoes } from '../core/save';
import { el } from './dom';

type Numerica = { [K in keyof Opcoes]: Opcoes[K] extends number ? K : never }[keyof Opcoes];
type Logica = { [K in keyof Opcoes]: Opcoes[K] extends boolean ? K : never }[keyof Opcoes];

const DESLIZANTES: [Numerica, string, number, number, number][] = [
  ['fov', 'Campo de visão', 60, 100, 1],
  ['sensibilidade', 'Sensibilidade do mouse', 0.2, 3, 0.1],
  ['psicodelia', 'Efeitos psicodélicos', 0, 1, 0.05],
  ['volumeGeral', 'Volume geral', 0, 1, 0.05],
  ['volumeMusica', 'Música', 0, 1, 0.05],
  ['volumeEfeitos', 'Efeitos sonoros', 0, 1, 0.05],
  ['volumeVoz', 'Voz e telefone', 0, 1, 0.05],
];

const CHAVES: [Logica, string][] = [
  ['inverterY', 'Inverter eixo Y'],
  ['balanco', 'Balanço ao andar'],
  ['tremor', 'Tremor com o medo'],
  ['reduzirFlashes', 'Reduzir flashes'],
];

const linha = (rotulo: string, controle: HTMLElement): HTMLElement =>
  el('label', 'opcao', [el('span', '', rotulo), controle]);

export function painelDeOpcoes(inicial: Opcoes, mudar: (o: Opcoes) => void): HTMLElement {
  let atual = { ...inicial };
  const aplicar = (parte: Partial<Opcoes>): void => {
    atual = { ...atual, ...parte };
    mudar(atual);
  };

  const qualidade = el('select');
  for (const q of QUALIDADES) qualidade.add(new Option(q === 'auto' ? 'Automática' : q, q));
  qualidade.value = atual.qualidade;
  qualidade.addEventListener('change', () => aplicar({ qualidade: qualidade.value as Opcoes['qualidade'] }));

  const deslizantes = DESLIZANTES.map(([chave, rotulo, min, max, passo]) => {
    const campo = el('input');
    Object.assign(campo, { type: 'range', min: String(min), max: String(max), step: String(passo), value: String(atual[chave]) });
    campo.addEventListener('input', () => aplicar({ [chave]: Number(campo.value) }));
    return linha(rotulo, campo);
  });

  const chaves = CHAVES.map(([chave, rotulo]) => {
    const campo = el('input');
    campo.type = 'checkbox';
    campo.checked = atual[chave];
    campo.addEventListener('change', () => aplicar({ [chave]: campo.checked }));
    return linha(rotulo, campo);
  });

  return el('div', 'opcoes', [linha('Qualidade gráfica', qualidade), ...deslizantes, ...chaves]);
}
