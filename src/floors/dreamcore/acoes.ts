import type { Vec2 } from '../../core/math';
import { PISTAS, TEXTOS } from '../../textos';
import type { Evento } from '../tipos';
import { CASAS, dentroDe, pontosDaCasa } from './casas';
import { dentroDaCasa, PONTOS } from './layout';
import { recadoNaFrente } from './recados';
import type { Andar1 } from './regras';

export interface Interativo {
  id: string;
  rotulo: string;
  ponto: Vec2;
  raio: number;
  usar: () => Evento[];
}

const item = (id: string, rotulo: string, ponto: Vec2, raio: number, usar: () => Evento[]): Interativo => ({
  id,
  rotulo,
  ponto,
  raio,
  usar,
});

const mensagem = (texto: string): Evento[] => [{ tipo: 'mensagem', texto }];

function pegarCamera(a: Andar1): Evento[] {
  a.temCamera = true;
  return [{ tipo: 'som', nome: 'pegar' }, ...mensagem(TEXTOS.pegouCamera), { tipo: 'salvar' }];
}

function atender(a: Andar1): Evento[] {
  const dica = !a.pistas.length
    ? TEXTOS.dicaSemPistas
    : !a.luzes.every(Boolean)
      ? TEXTOS.dicaSemLuzes
      : TEXTOS.dicaFinal;
  return [{ tipo: 'som', nome: 'telefone' }, ...mensagem(dica)];
}

function ler(a: Andar1, indice: number): Evento[] {
  if (!a.pistas.includes(indice)) a.pistas = [...a.pistas, indice].sort();
  return [{ tipo: 'pista', indice }, ...mensagem(PISTAS[indice]!), { tipo: 'salvar' }];
}

function pegarLembranca(a: Andar1): Evento[] {
  a.lembranca = true;
  return [{ tipo: 'som', nome: 'pegar' }, ...mensagem(TEXTOS.lembranca), { tipo: 'salvar' }];
}

function naSalaDosFundos(a: Andar1): Interativo[] {
  const r = TEXTOS.rotulos;
  return [
    item('sairFundos', r.sairFundos, PONTOS.portaFundos, 1.4, () => a.irPara('fora')),
    item('telefone', r.telefone, PONTOS.telefone, 1.3, () => atender(a)),
    item('tv', r.tv, PONTOS.tv, 1.3, () => [...mensagem(TEXTOS.salvo), { tipo: 'salvar' }]),
    ...PONTOS.pistas.map((ponto, i) => item('pista', r.pista, ponto, 1, () => ler(a, i))),
  ];
}

function nasCasas(a: Andar1): Interativo[] {
  const r = TEXTOS.rotulos;
  return CASAS.flatMap((casa, i) => {
    const pontos = pontosDaCasa(casa);
    const porta = item('porta', a.portas[i] ? r.fechar : r.abrir, pontos.porta, 1.5, () => a.alternarPortaDaCasa(i));
    const temDesenho = !a.desenhos.includes(i) && dentroDe(casa, a.jogador.pos);
    return temDesenho ? [porta, item('desenho', r.desenho, pontos.desenho, 1.1, () => a.pegarDesenho(i))] : [porta];
  });
}

function laFora(a: Andar1): Interativo[] {
  const r = TEXTOS.rotulos;
  const itens = [
    item('portaAmarela', r.portaAmarela, PONTOS.portaAmarelaCentro, 1.8, () => a.irPara('fundos')),
    item('placa', r.placa, PONTOS.placa, 1.8, () => mensagem(TEXTOS.placa)),
    item('escada', r.escada, PONTOS.escada, 2, () => mensagem(TEXTOS.escada)),
    ...nasCasas(a),
  ];
  if (!a.temCamera) itens.push(item('camera', r.camera, PONTOS.cadeira, 1.8, () => pegarCamera(a)));
  if (!a.lembranca) itens.push(item('lembranca', r.lembranca, PONTOS.lembranca, 1.6, () => pegarLembranca(a)));
  if (a.resolvido) {
    itens.push(item('saida', r.saida, PONTOS.saidaAndar, 1.8, () => [{ tipo: 'andarConcluido' }]));
    return itens;
  }
  const rotuloPorta = a.portaAberta ? r.fechar : r.abrir;
  itens.push(item('portaCasa', rotuloPorta, PONTOS.portaCasaCentro, 1.8, () => a.alternarPorta()));
  PONTOS.interruptores.forEach((ponto, i) => {
    if (!a.luzes[i]) itens.push(item('interruptor', r.interruptor, ponto, 1.3, () => a.acender(i)));
  });
  if (dentroDaCasa(a.jogador.pos)) {
    itens.push(item('janela', r.janela, PONTOS.janelaDentro, 1.2, () => a.pularJanela()));
  }
  return itens;
}

/** Vale só quando não há porta, luz, desenho ou janela ao alcance. */
export function recadoDoAndar1(a: Andar1): Interativo | null {
  const recado = a.zona === 'fora' ? recadoNaFrente(a.jogador.pos, a.jogador.yaw) : null;
  return recado && item('recado', TEXTOS.rotulos.recado, recado.pos, Infinity, () => a.lerRecado(recado.id));
}

export const interativosDoAndar1 = (a: Andar1): Interativo[] =>
  a.zona === 'fundos' ? naSalaDosFundos(a) : laFora(a);
