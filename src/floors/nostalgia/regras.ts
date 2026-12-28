import { v, yawPara, type Vec2 } from '../../core/math';
import { AndarComum, item, mensagem, type Interativo } from '../comum/andar';
import { objetoDe } from '../comum/estado';
import type { Esconderijo, Evento, Objetivo, PaginaDoDiario } from '../tipos';
import { lerEstado6, TOTAL_DE_OBJETOS, type EstadoAndar6 } from './estado';
import { ARVORES, comodoDe, ESCONDERIJOS, LUGARES, naCabana, PLANTA, PONTOS, tetoEm } from './layout';
import { cenaDaFoto, dicaDoTelefone6, FRASES_6, objetivo6, OBJETOS, PISTAS_6, TEXTOS_6 } from './textos';

/** Quando um objeto volta ao lugar, ela para e olha para a mesa por este tempo. */
export const OLHA_A_MESA = 5;
const QUINAS: readonly Esconderijo[] = ARVORES.map((a) => ({ tipo: 'quina' as const, pos: v(a.x, a.z), raio: 0.24 * a.tamanho }));

/** Andar 6: quatro objetos, uma fotografia e alguém que só quer que você fique para o jantar. */
export class Andar6 extends AndarComum<EstadoAndar6> {
  readonly id = 'nostalgia';
  readonly tema = 'nostalgia' as const;
  readonly assinatura = { som: 'chamado', legenda: FRASES_6.legendaPasso, pausa: 5 } as const;
  /** O objeto que você leva agora. */
  declare maos: number | null;

  constructor(rng: () => number, salvo?: unknown) {
    super(rng, lerEstado6(salvo, rng), PLANTA, FRASES_6, PISTAS_6);
    this.maos = null;
  }

  protected jaResolvido(): boolean { return this.estado.postos.every(Boolean); }
  protected override get comecou(): boolean { return this.estado.postos.some(Boolean); }
  protected override naToca(p: Vec2): boolean { return naCabana(p); }
  protected override quinas(): readonly Esconderijo[] { return QUINAS; }
  tetoEm(p: Vec2): number { return tetoEm(p); }
  get dentroDeCasa(): boolean { return comodoDe(this.jogador.pos) !== null; }
  objetivo(): Objetivo { return objetivo6(this.estado, this.zona, this.maos); }
  protected dicaDoTelefone(insistir: boolean): string { return dicaDoTelefone6(this.estado, insistir); }
  protected nomeDaLembranca(): string { return 'o aviãozinho de papel'; }

  protected juntarEnigma(bruto: unknown): void {
    const [e, r] = [this.estado, lerEstado6(bruto)];
    e.viuFoto ||= r.viuFoto;
    // Só soma o que foi mesmo mandado: um pacote estragado não desfaz nem inventa.
    if (Array.isArray(objetoDe(bruto).postos)) e.postos = e.postos.map((p, i) => p || r.postos[i]!);
    if (this.maos !== null && e.postos[this.maos]) this.maos = null;
  }

  protected achados(): PaginaDoDiario['achados'] {
    const e = this.estado;
    return {
      titulo: 'A fotografia',
      frases: [...(e.viuFoto ? [cenaDaFoto(e.foto)] : []), ...e.postos.flatMap((p, i) => (p ? [`De volta ao lugar: ${OBJETOS[i]!.nome}`] : []))],
      vazio: 'Você ainda não olhou a foto da sala.',
    };
  }

  protected override aoCapturar(eventos: Evento[]): void {
    if (this.maos !== null) eventos.push(mensagem(TEXTOS_6.voltou(OBJETOS[this.maos]!.nome)));
    this.maos = null;
  }

  protected override acalmar(): void {
    super.acalmar();
    // Ela se senta à cabeceira, de frente para o seu lugar.
    this.entidade = { ...this.entidade, pos: PONTOS.cadeiraDela, yaw: yawPara(PONTOS.cadeiraDela, LUGARES[1]!.pos) };
    this.maos = null;
  }

  private pegar(i: number): Evento[] {
    this.maos = i;
    const lugar = this.estado.viuFoto ? LUGARES[this.estado.foto[i]!]!.nome : null;
    return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_6.pegou(OBJETOS[i]!.nome, lugar))];
  }

  /** Devolve o que está nas mãos a um dos lugares da foto. Errar não custa o objeto, só chama atenção. */
  colocar(lugar: number): Evento[] {
    const i = this.maos;
    if (i === null) return [];
    const { pos, nome } = LUGARES[lugar]!;
    const eventos: Evento[] = [];
    if (this.estado.foto[i] !== lugar) {
      eventos.push({ tipo: 'som', nome: 'erro', pos }, mensagem(TEXTOS_6.errado(nome, this.estado.viuFoto)));
      if (this.entidade.modo === 'ausente') this.acordar(eventos);
      this.chamarPara(pos);
      return eventos;
    }
    this.estado.postos[i] = true;
    this.maos = null;
    eventos.push({ tipo: 'som', nome: 'lugar', pos });
    if (this.resolvido) return [...eventos, ...this.vencer()];
    if (this.entidade.modo === 'ausente') this.acordar(eventos);
    this.imovel = OLHA_A_MESA;
    eventos.push(mensagem(TEXTOS_6.posto(TOTAL_DE_OBJETOS - this.estado.postos.filter(Boolean).length)), { tipo: 'salvar' });
    return eventos;
  }

  protected interativosDaqui(): Interativo[] {
    const { estado: e, maos } = this;
    const itens: Interativo[] = [
      item('foto', 'Olhar a fotografia', v(PONTOS.foto.x - 0.6, PONTOS.foto.z), 1.9, () => {
        e.viuFoto = true;
        return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_6.foto(cenaDaFoto(e.foto))), { tipo: 'salvar' }];
      }),
    ];
    e.postos.forEach((posto, i) => {
      if (posto || i === maos) return;
      itens.push(item('objeto', `Pegar ${OBJETOS[i]!.nome}`, ESCONDERIJOS[e.onde[i]!]!.pos, 1.9, () => this.pegar(i)));
    });
    if (maos !== null) LUGARES.forEach(({ nome }, k) => {
      if (e.postos.some((p, i) => p && e.foto[i] === k)) return;
      itens.push(item('lugar', `Colocar ${nome}`, ALCANCE[k]!, k === 0 ? 2.1 : 1.5, () => this.colocar(k)));
    });
    if (!this.lembranca) itens.push(item('lembranca', 'Pegar o aviãozinho de papel', PONTOS.lembranca, 1.6, () => {
      e.lembranca = true;
      return [{ tipo: 'som', nome: 'pegar' }, mensagem(TEXTOS_6.lembranca), { tipo: 'salvar' }];
    }));
    return itens;
  }
}
/** De onde se põe algo em cada lugar: ao lado do móvel, e não dentro dele. */
const ALCANCE: readonly Vec2[] = [LUGARES[0]!.pos, v(LUGARES[1]!.pos.x - 0.7, LUGARES[1]!.pos.z), v(LUGARES[2]!.pos.x, LUGARES[2]!.pos.z - 0.5), v(LUGARES[3]!.pos.x + 0.6, LUGARES[3]!.pos.z + 0.7)];
