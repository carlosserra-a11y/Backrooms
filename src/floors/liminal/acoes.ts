import { PARTIDA } from '../../core/config';
import { v, type Vec2 } from '../../core/math';
import type { Evento } from '../tipos';
import { ESCADA, PONTOS } from './layout';
import type { Andar4 } from './regras';
import { dicaDoTelefone4, PISTAS_4, TEXTOS_4 } from './textos';

export interface Interativo {
  id: string;
  rotulo: string;
  ponto: Vec2;
  raio: number;
  /** Altura do piso de onde se alcança. */
  altura: number;
  usar: () => Evento[];
}

const item = (id: string, rotulo: string, ponto: Vec2, raio: number, usar: () => Evento[], altura = 0): Interativo => ({ id, rotulo, ponto, raio, altura, usar });
const mensagem = (texto: string): Evento => ({ tipo: 'mensagem', texto });
const r = TEXTOS_4.rotulos;

function lerPista(a: Andar4, i: number): Evento[] {
  a.estado.pistas = [...new Set([...a.estado.pistas, i])].sort((x, y) => x - y);
  return [{ tipo: 'pista', indice: i }, mensagem(PISTAS_4[i]!), { tipo: 'salvar' }];
}

function pegarLembranca(a: Andar4): Evento[] {
  a.estado.lembranca = true;
  return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_4.lembranca), { tipo: 'salvar' }];
}

export function interativosDoAndar4(a: Andar4): Interativo[] {
  if (a.zona === 'fundos') {
    return [
      item('sairFundos', r.sairFundos, PONTOS.portaFundos, 1.4, () => a.irPara('fora')),
      item('tv', r.tv, PONTOS.tvFundos, 1.3, () => [mensagem(TEXTOS_4.salvo), { tipo: 'salvar' }]),
      ...PONTOS.pistasFundos.map((ponto, i) => item('pista', r.pista, ponto, 1, () => lerPista(a, i))),
    ];
  }
  const insistir = a.estado.capturas >= PARTIDA.capturasParaDica;
  const itens = [
    item('telefone', r.telefone, v(PONTOS.telefone.x - 0.6, PONTOS.telefone.z), 1.6, () => [
      { tipo: 'som', nome: 'telefone', pos: PONTOS.telefone }, mensagem(dicaDoTelefone4(a.estado, insistir)),
    ]),
    item('portaAmarela', r.portaAmarela, v(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z + 0.6), 1.4, () => a.irPara('fundos'), ESCADA.topo),
    item('cama', r.cama, v(PONTOS.cama.x, PONTOS.cama.z), 1.7, () => [mensagem(TEXTOS_4.cama)]),
    // Abre dos dois lados: ela não tem parede.
    ...[-0.3, 0.3].map((lado) => item(a.resolvido ? 'saida' : 'porta', a.resolvido ? r.saida : r.porta, v(PONTOS.saida.x, PONTOS.saida.z + lado), 1.7, () =>
      a.resolvido ? [{ tipo: 'andarConcluido' }] : [{ tipo: 'som', nome: 'batidasLonge', pos: PONTOS.saida }, mensagem(TEXTOS_4.portaFechada)])),
  ];
  if (!a.lembranca) itens.push(item('lembranca', r.lembranca, v(PONTOS.lembranca.x - 0.5, PONTOS.lembranca.z), 1.5, () => pegarLembranca(a)));
  return itens;
}
