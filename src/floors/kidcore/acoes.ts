import { PARTIDA } from '../../core/config';
import { v, type Vec2 } from '../../core/math';
import type { Evento } from '../tipos';
import { CASTELO, chaoEm, LUGARES, PONTOS } from './layout';
import type { Andar5 } from './regras';
import { dicaDoTelefone5, nomeDaCor, ordemEscrita, PISTAS_5, TEXTOS_5 } from './textos';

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
const r = TEXTOS_5.rotulos;

function lerPista(a: Andar5, i: number): Evento[] {
  a.estado.pistas = [...new Set([...a.estado.pistas, i])].sort((x, y) => x - y);
  // O papel do ritual já entrega o desenho: quem leu não precisa procurar.
  return [{ tipo: 'pista', indice: i }, mensagem(PISTAS_5[i]!), { tipo: 'salvar' }];
}
function verDesenho(a: Andar5): Evento[] {
  a.estado.viuDesenho = true;
  return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_5.desenho(ordemEscrita(a.estado.ordem))), { tipo: 'salvar' }];
}
function pegarLembranca(a: Andar5): Evento[] {
  a.estado.lembranca = true;
  return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_5.lembranca), { tipo: 'salvar' }];
}

export function interativosDoAndar5(a: Andar5): Interativo[] {
  if (a.zona === 'fundos') {
    return [
      item('sairFundos', r.sairFundos, PONTOS.portaFundos, 1.4, () => a.irPara('fora')),
      item('tv', r.tv, PONTOS.tvFundos, 1.3, () => [mensagem(TEXTOS_5.salvo), { tipo: 'salvar' }]),
      ...PONTOS.pistasFundos.map((ponto, i) => item('pista', r.pista, ponto, 1, () => lerPista(a, i))),
    ];
  }
  const insistir = a.estado.capturas >= PARTIDA.capturasParaDica;
  const itens = [
    item('telefone', r.telefone, v(PONTOS.telefone.x + 0.6, PONTOS.telefone.z), 1.6, () => [
      { tipo: 'som', nome: 'telefone', pos: PONTOS.telefone }, mensagem(dicaDoTelefone5(a.estado, insistir)),
    ]),
    item('portaAmarela', r.portaAmarela, v(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z + 0.6), 1.4, () => a.irPara('fundos')),
    item('desenho', r.desenho, v(PONTOS.desenho.x - 0.6, PONTOS.desenho.z), 2.2, () => verDesenho(a)),
    item(a.resolvido ? 'saida' : 'porta', a.resolvido ? r.saida : r.porta, v(PONTOS.saida.x, PONTOS.saida.z - 0.5), 1.6, () =>
      a.resolvido ? [{ tipo: 'andarConcluido' }] : [{ tipo: 'som', nome: 'batidasLonge', pos: PONTOS.saida }, mensagem(TEXTOS_5.portaFechada)]),
  ];
  for (const cor of a.presos) {
    const { pos } = LUGARES[a.estado.lugares[cor]!]!;
    itens.push(item('balao', r.balao(nomeDaCor(cor)), pos, 1.7, () => a.estourar(cor), chaoEm(pos)));
  }
  if (!a.lembranca) itens.push(item('lembranca', r.lembranca, v(PONTOS.lembranca.x - 0.4, PONTOS.lembranca.z + 0.3), 1.6, () => pegarLembranca(a), CASTELO.topo));
  return itens;
}
