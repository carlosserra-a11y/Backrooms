import { PARTIDA } from '../../core/config';
import { v, type Vec2 } from '../../core/math';
import type { Evento } from '../tipos';
import { ALTO, PONTOS, TOBOGAS } from './layout';
import type { Andar3 } from './regras';
import { dicaDoTelefone3, PISTAS_3, TEXTOS_3 } from './textos';

export interface Interativo {
  id: string;
  rotulo: string;
  ponto: Vec2;
  raio: number;
  /** Altura do piso de onde se alcança. */
  altura?: number;
  usar: () => Evento[];
}

const item = (id: string, rotulo: string, ponto: Vec2, raio: number, usar: () => Evento[]): Interativo => ({ id, rotulo, ponto, raio, usar });
const mensagem = (texto: string): Evento => ({ tipo: 'mensagem', texto });
const r = TEXTOS_3.rotulos;

function lerPista(a: Andar3, i: number): Evento[] {
  a.estado.pistas = [...new Set([...a.estado.pistas, i])].sort((x, y) => x - y);
  return [{ tipo: 'pista', indice: i }, mensagem(PISTAS_3[i]!), { tipo: 'salvar' }];
}

function pegarLembranca(a: Andar3): Evento[] {
  a.estado.lembranca = true;
  return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_3.lembranca), { tipo: 'salvar' }];
}

export function interativosDoAndar3(a: Andar3): Interativo[] {
  if (a.zona === 'fundos') {
    return [
      item('sairFundos', r.sairFundos, PONTOS.portaFundos, 1.4, () => a.irPara('fora')),
      item('tv', r.tv, PONTOS.tvFundos, 1.3, () => [mensagem(TEXTOS_3.salvo), { tipo: 'salvar' }]),
      ...PONTOS.pistasFundos.map((ponto, i) => item('pista', r.pista, ponto, 1, () => lerPista(a, i))),
    ];
  }
  const insistir = a.estado.capturas >= PARTIDA.capturasParaDica;
  const itens = [
    item('telefone', r.telefone, PONTOS.telefone, 1.5, () => [
      { tipo: 'som', nome: 'telefone', pos: PONTOS.telefone }, mensagem(dicaDoTelefone3(a.estado, insistir)),
    ]),
    item('portaAmarela', r.portaAmarela, PONTOS.portaAmarela, 1.6, () => a.irPara('fundos')),
  ];
  PONTOS.valvulas.forEach((ponto, i) => {
    if (!a.secos[i]) itens.push({ ...item('valvula', r.valvula(i), ponto, 1.6, () => a.abrir(i)), altura: PONTOS.alturas[i]! });
  });
  TOBOGAS.forEach(({ pontos: [boca] }, i) => itens.push({ ...item('tobogan', r.tobogan, v(boca![0], boca![2] - 0.6), 1.3, () => a.descer(i)), altura: ALTO.altura }));
  if (!a.estado.comBoia && !a.resolvido) PONTOS.boias.forEach((ponto) => itens.push(item('boia', r.boia, ponto, 1.5, () => a.pegarBoia())));
  if (!a.lembranca) itens.push(item('lembranca', r.lembranca, PONTOS.lembranca, 1.5, () => pegarLembranca(a)));
  if (a.resolvido) itens.push(item('saida', r.saida, PONTOS.saida, 1.8, () => [{ tipo: 'andarConcluido' }]));
  return itens;
}
