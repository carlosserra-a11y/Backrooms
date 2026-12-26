import * as THREE from 'three';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { concluir } from '../src/core/fatias';
import { dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { CASAS, dentroDe, MEIA_LARGURA, MEIO_FUNDO, pontosDaCasa } from '../src/floors/dreamcore/casas';
import { criarCasas } from '../src/floors/dreamcore/cena-casas';
import { PONTOS } from '../src/floors/dreamcore/layout';
import { Andar1 } from '../src/floors/dreamcore/regras';
import type { Evento } from '../src/floors/tipos';

type Casas = ReturnType<typeof criarCasas> extends Generator<undefined, infer T> ? T : never;

// A cena é conferida sem navegador: as texturas viram imagens vazias.
vi.mock('../src/render/superficies', () => ({
  acabado: (_nome: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial(extra),
}));
vi.mock('../src/render/texturas', () => {
  const vazia = () => new THREE.Texture();
  return { textura: vazia, grao: vazia, desenho: vazia, escrita: vazia, sombraMacia: vazia, papel: vazia, estatica: vazia };
});

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };

function irAte(andar: Andar1, alvo: Vec2, perto = 0.6, maxSegundos = 30): boolean {
  let caminho: Vec2[] = [];
  for (let i = 0; i < maxSegundos / DT && dist(andar.jogador.pos, alvo) > perto; i++) {
    if (i % 15 === 0) caminho = acharCaminho(andar.grade, andar.jogador.pos, alvo) || [alvo];
    while (caminho.length > 1 && dist(andar.jogador.pos, caminho[0]!) < 0.4) caminho.shift();
    andar.mirar(yawPara(andar.jogador.pos, caminho[0] ?? alvo), 0);
    andar.atualizar(DT, { ...parado, frente: 1 });
  }
  return dist(andar.jogador.pos, alvo) <= perto + 0.2;
}

function rodar(andar: Andar1, segundos: number, aCada?: () => void): Evento[] {
  const eventos: Evento[] = [];
  for (let i = 0; i < segundos / DT; i++) {
    eventos.push(...andar.atualizar(DT, parado));
    aCada?.();
  }
  return eventos;
}

function novo(semente = 1): Andar1 {
  const andar = new Andar1(criarRng(semente));
  andar.temCamera = true;
  return andar;
}

const teleportar = (andar: Andar1, pos: Vec2) => void (andar.jogador = { ...andar.jogador, pos });

function abrirPorta(andar: Andar1, i: number): void {
  teleportar(andar, pontosDaCasa(CASAS[i]!).frente);
  expect(andar.acaoDisponivel()?.id).toBe('porta');
  andar.interagir();
}

const entrar = (andar: Andar1, i: number): boolean => irAte(andar, CASAS[i]!.centro);

describe('casas em que dá para entrar', () => {
  test.each(CASAS.map((_, i) => i))('abre a porta e entra na casa %i andando', (i) => {
    const andar = novo();
    abrirPorta(andar, i);
    expect(entrar(andar, i)).toBe(true);
    expect(dentroDe(CASAS[i]!, andar.jogador.pos)).toBe(true);
    expect(andar.tetoBaixo).toBe(true);
  });

  test('porta fechada não deixa passar', () => {
    const andar = novo();
    teleportar(andar, pontosDaCasa(CASAS[0]!).frente);
    irAte(andar, CASAS[0]!.centro, 0.6, 6);
    expect(dentroDe(CASAS[0]!, andar.jogador.pos)).toBe(false);
  });

  test('cada casa guarda um desenho, e ele fica salvo', () => {
    const andar = novo();
    abrirPorta(andar, 2);
    expect(irAte(andar, pontosDaCasa(CASAS[2]!).desenho)).toBe(true);
    expect(andar.acaoDisponivel()?.id).toBe('desenho');
    andar.interagir();
    expect(andar.desenhos).toEqual([2]);
    expect(new Andar1(criarRng(1), andar.salvar()).desenhos).toEqual([2]);
  });

  test('achar os nove desenhos revela a lembrança final', () => {
    const andar = novo();
    andar.desenhos = [0, 1, 2, 3, 4, 5, 6, 7];
    andar.portas[8] = true;
    teleportar(andar, pontosDaCasa(CASAS[8]!).desenho);
    const textos = andar.interagir().flatMap((e) => (e.tipo === 'mensagem' ? [e.texto] : []));
    expect(textos.join(' ')).toContain('a casa acesa era a sua');
  });

  test('todo lugar importante tem caminho a partir da entrada', () => {
    const andar = novo();
    andar.portas = andar.portas.map(() => true);
    const alvos = [...PONTOS.interruptores, PONTOS.saidaAndar, PONTOS.lembranca, PONTOS.portaAmarela, PONTOS.placa, ...CASAS.map((c) => c.centro)];
    for (const alvo of alvos) expect(acharCaminho(andar.grade, PONTOS.entrada, alvo), JSON.stringify(alvo)).not.toBeNull();
  });
});

describe('esconderijo', () => {
  function escondido(): Andar1 {
    const andar = novo();
    const casa = CASAS[0]!;
    andar.portas[0] = false;
    teleportar(andar, casa.centro);
    andar.entidade = { ...criarEntidade(v(casa.centro.x + 2, casa.centro.z + 9)), modo: 'perseguindo' };
    return andar;
  }

  test('com a porta fechada ele bate, desiste e não captura', () => {
    const andar = escondido();
    const eventos = rodar(andar, 30);
    expect(eventos.some((e) => e.tipo === 'som' && e.nome === 'batidas')).toBe(true);
    expect(eventos.map((e) => e.tipo)).not.toContain('capturado');
    expect(andar.entidade.modo).not.toBe('batendo');
  });

  test('abrir a porta enquanto ele bate é um erro', () => {
    const andar = escondido();
    for (let i = 0; i < 20 / DT && andar.entidade.paradaPor <= 0; i++) andar.atualizar(DT, parado);
    teleportar(andar, pontosDaCasa(CASAS[0]!).dentroDaPorta);
    andar.alternarPortaDaCasa(0);
    expect(rodar(andar, 8).map((e) => e.tipo)).toContain('capturado');
  });

  test('não dá para fechar a porta com ele dentro', () => {
    const andar = novo();
    andar.portas[1] = true;
    andar.entidade = { ...criarEntidade(CASAS[1]!.centro), modo: 'rondando' };
    andar.alternarPortaDaCasa(1);
    expect(andar.portas[1]).toBe(true);
  });

  test('rondando, ele nunca aparece dentro de uma casa fechada', () => {
    const andar = novo(7);
    andar.entidade = { ...criarEntidade(v(0, 0)), modo: 'rondando' };
    andar.zona = 'fundos';
    let presa = false;
    for (let i = 0; i < 4000 && !presa; i++) {
      andar.zona = 'fora';
      teleportar(andar, PONTOS.nascimento);
      andar.atualizar(0.1, parado);
      presa = CASAS.some((c) => dentroDe(c, andar.entidade.pos));
    }
    expect(presa).toBe(false);
  });
});

describe('cena das casas', () => {
  let casas: Casas;
  const camera = new THREE.PerspectiveCamera();
  beforeAll(() => void (casas = concluir(criarCasas())));

  const olharDe = (andar: Andar1, pos: Vec2): void => {
    teleportar(andar, pos);
    camera.position.set(pos.x, 1.6, pos.z);
    casas.atualizar(DT, 1, andar, camera);
  };
  const malhasVisiveis = (): THREE.Mesh[] => {
    const lista: THREE.Mesh[] = [];
    casas.grupo.traverseVisible((o) => void (o instanceof THREE.Mesh && lista.push(o)));
    return lista;
  };
  /** Malhas que desenham só um trecho: o recheio de uma casa. */
  const fatias = () => malhasVisiveis().filter((m) => m.geometry.drawRange.count !== Infinity);

  test('o recheio só é desenhado perto, e cada fatia fica na sua casa', () => {
    const andar = novo();
    olharDe(andar, v(200, 0));
    expect(fatias()).toHaveLength(0);
    for (const { centro } of CASAS) {
      olharDe(andar, centro);
      const daqui = fatias().filter((m) => m.geometry.boundingSphere!.center.x === centro.x && m.geometry.boundingSphere!.center.z === centro.z);
      expect(daqui.length).toBeGreaterThan(3);
      for (const m of daqui) {
        const p = m.geometry.getAttribute('position');
        const { start, count } = m.geometry.drawRange;
        for (let i = start; i < start + count; i += 7) {
          expect(Math.abs(p.getX(i) - centro.x)).toBeLessThan(MEIA_LARGURA);
          expect(Math.abs(p.getZ(i) - centro.z)).toBeLessThan(MEIO_FUNDO);
        }
      }
    }
  });

  test('a quantidade de luzes nunca muda, para nada recompilar no meio do jogo', () => {
    const andar = novo();
    const contar = () => {
      let n = 0;
      casas.luzes.traverseVisible((o) => void (o instanceof THREE.PointLight && n++));
      return n;
    };
    olharDe(andar, v(0, 0));
    const fora = contar();
    olharDe(andar, CASAS[3]!.centro);
    expect(contar()).toBe(fora);
    expect(casas.luzes.children.some((l) => (l as THREE.PointLight).intensity > 0 && l.position.x === CASAS[3]!.centro.x)).toBe(true);
  });

  test('atrás da porta que o vulto abre fica escuro', () => {
    const andar = novo();
    const caixasDeBreu = () => malhasVisiveis().filter((m) => (m.material as THREE.Material).side === THREE.BackSide);
    olharDe(andar, pontosDaCasa(CASAS[0]!).frente);
    expect(caixasDeBreu()).toHaveLength(0);
    andar.fresta = { indice: 0, abertura: 0.3 };
    olharDe(andar, pontosDaCasa(CASAS[0]!).frente);
    expect(caixasDeBreu()).toHaveLength(1);
    expect(caixasDeBreu()[0]!.position.x).toBe(CASAS[0]!.centro.x);
  });
});
