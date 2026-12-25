import { PARTIDA } from '../../core/config';
import type { Vec2 } from '../../core/math';
import type { Evento } from '../tipos';
import { PONTOS } from './layout';
import { RECADOS } from './recados';
import type { Andar2 } from './regras';
import { dicaDoTelefone, PISTAS_2, TEXTOS_2 } from './textos';

export interface Interativo {
  id: string;
  rotulo: string;
  ponto: Vec2;
  raio: number;
  usar: () => Evento[];
}

const item = (id: string, rotulo: string, ponto: Vec2, raio: number, usar: () => Evento[]): Interativo => ({
  id, rotulo, ponto, raio, usar,
});

const mensagem = (texto: string): Evento => ({ tipo: 'mensagem', texto });
const comMais = (lista: readonly number[], i: number): number[] => [...new Set([...lista, i])].sort((a, b) => a - b);

function lerMonitor(a: Andar2): Evento[] {
  a.estado.viuMonitor = true;
  return [{ tipo: 'som', nome: 'interruptor', pos: PONTOS.monitor }, mensagem(TEXTOS_2.monitor(a.estado.ordem)), { tipo: 'salvar' }];
}

function lerRecado(a: Andar2, i: number): Evento[] {
  a.estado.recados = comMais(a.estado.recados, i);
  return [mensagem(`"${RECADOS[i]!.texto}"`), { tipo: 'salvar' }];
}

function lerPista(a: Andar2, i: number): Evento[] {
  a.estado.pistas = comMais(a.estado.pistas, i);
  return [{ tipo: 'pista', indice: i }, mensagem(PISTAS_2[i]!), { tipo: 'salvar' }];
}

function pegarLembranca(a: Andar2): Evento[] {
  a.estado.lembranca = true;
  return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_2.lembranca), { tipo: 'salvar' }];
}

function atender(a: Andar2): Evento[] {
  const insistir = a.estado.capturas >= PARTIDA.capturasParaDica;
  return [{ tipo: 'som', nome: 'telefone', pos: PONTOS.telefone }, mensagem(dicaDoTelefone(a.estado, insistir))];
}

function sair(a: Andar2): Evento[] {
  if (a.resolvido) return [{ tipo: 'andarConcluido' }];
  return [{ tipo: 'som', nome: 'interruptor', pos: PONTOS.saida }, mensagem(TEXTOS_2.trancada)];
}

function naSalaDosFundos(a: Andar2): Interativo[] {
  const r = TEXTOS_2.rotulos;
  return [
    item('sairFundos', r.sairFundos, PONTOS.portaFundos, 1.4, () => a.irPara('fora')),
    item('tv', r.tv, PONTOS.tvFundos, 1.3, () => [mensagem(TEXTOS_2.salvo), { tipo: 'salvar' }]),
    ...PONTOS.pistasFundos.map((ponto, i) => item('pista', r.pista, ponto, 1, () => lerPista(a, i))),
  ];
}

function noAndar(a: Andar2): Interativo[] {
  const r = TEXTOS_2.rotulos;
  const itens = [
    item('monitor', r.monitor, PONTOS.monitor, 1.8, () => lerMonitor(a)),
    item('telefone', r.telefone, PONTOS.telefone, 1.5, () => atender(a)),
    item('portaAmarela', r.portaAmarela, PONTOS.portaAmarela, 1.6, () => a.irPara('fundos')),
    item('saida', a.resolvido ? r.saida : r.saidaTrancada, PONTOS.saida, 1.8, () => sair(a)),
    ...RECADOS.map(({ pos }, i) => item('recado', r.recado, pos, 1.6, () => lerRecado(a, i))),
  ];
  PONTOS.disjuntores.forEach((ponto, i) => {
    if (!a.apagados[i]) itens.push(item('disjuntor', r.disjuntor(i), ponto, 1.5, () => a.desligar(i)));
  });
  if (!a.lembranca) itens.push(item('lembranca', r.lembranca, PONTOS.lembranca, 1.6, () => pegarLembranca(a)));
  return itens;
}

export const interativosDoAndar2 = (a: Andar2): Interativo[] => (a.zona === 'fundos' ? naSalaDosFundos(a) : noAndar(a));
