import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { opcoesPadrao, savePadrao, type Opcoes, type Save } from '../src/core/save';
import { confirmaApagar, resumoDoArquivo, tempoLegivel } from '../src/ui/resumo';
import { vizinhoNaGrade } from '../src/ui/dom';
import { criarTelas, type AcoesDeMenu } from '../src/ui/telas';

describe('resumo de um arquivo no menu', () => {
  test('arquivo vazio', () => {
    expect(resumoDoArquivo(savePadrao())).toEqual({ vazio: true, titulo: 'Vazio', detalhe: 'Começar do zero' });
  });

  test('partida no meio do andar mostra luzes, desenhos e tempo', () => {
    const save = {
      ...savePadrao(),
      tempo: 754,
      andar: { id: 'dreamcore', estado: { temCamera: true, luzes: [true, false, true], desenhos: [0, 4] } },
    };
    expect(resumoDoArquivo(save)).toEqual({ vazio: false, emAndamento: 'dreamcore', titulo: 'Andar 1 · Dream Core', detalhe: 'luzes 2/3 · desenhos 2/9 · 12 min' });
  });

  test('partida no meio do andar 2 mostra disjuntores e recados', () => {
    const save = { ...savePadrao(), tempo: 120, andar: { id: 'backroom', estado: { ordem: [2, 0, 1], desligados: 1, recados: [0, 3, 3] } } };
    expect(resumoDoArquivo(save)).toMatchObject({ emAndamento: 'backroom', titulo: 'Andar 2 · Backroom', detalhe: 'disjuntores 1/3 · recados 2/12 · 2 min' });
  });

  test('partida no meio do andar 3 mostra drenos e pistas', () => {
    const save = { ...savePadrao(), tempo: 60, andar: { id: 'poolroom', estado: { valvulas: [1], pistas: [0, 2] } } };
    expect(resumoDoArquivo(save)).toMatchObject({ emAndamento: 'poolroom', titulo: 'Andar 3 · Pool Room', detalhe: 'drenos 1/3 · pistas 2/3 · 1 min' });
  });

  test('partida no meio do andar 4 mostra fotos e pistas', () => {
    const save = { ...savePadrao(), tempo: 60, andar: { id: 'liminal', estado: { lados: [0, 2], pistas: [1] } } };
    expect(resumoDoArquivo(save)).toMatchObject({ emAndamento: 'liminal', titulo: 'Andar 4 · Liminal Space', detalhe: 'fotos 2/3 · pistas 1/3 · 1 min' });
  });

  test('partida no meio do andar 5 mostra balões e pistas', () => {
    const save = { ...savePadrao(), tempo: 60, andar: { id: 'kidcore', estado: { estourados: 3, pistas: [1] } } };
    expect(resumoDoArquivo(save)).toMatchObject({ emAndamento: 'kidcore', titulo: 'Andar 5 · Kid Core', detalhe: 'balões 3/5 · pistas 1/3 · 1 min' });
  });

  test('andar desconhecido no save não quebra o menu', () => {
    for (const id of ['constructor', 'softdream', 'nada']) {
      expect(resumoDoArquivo({ ...savePadrao(), andar: { id, estado: null } }).vazio).toBe(true);
    }
  });

  test('venceu o andar 1: o arquivo espera na porta do andar 2', () => {
    const save = { ...savePadrao(), concluidos: ['dreamcore'], tempo: 3725 };
    expect(resumoDoArquivo(save)).toEqual({ vazio: false, titulo: 'Andar 2 · Backroom', detalhe: 'na porta de entrada · 1 h 02 min' });
  });

  test('venceu tudo que existe', () => {
    const save = { ...savePadrao(), concluidos: ['dreamcore', 'backroom', 'poolroom', 'liminal', 'kidcore', 'nostalgia', 'surreal'], tempo: 60 };
    expect(resumoDoArquivo(save)).toEqual({ vazio: false, vencido: true, titulo: 'Todos os andares vencidos', detalhe: '1 min' });
  });

  test('tempo legível', () => {
    expect(tempoLegivel(undefined)).toBe('0 min');
    expect(tempoLegivel(59)).toBe('0 min');
    expect(tempoLegivel(3600)).toBe('1 h 00 min');
  });
});

test('um duplo clique não confirma o apagar', () => {
  expect(confirmaApagar(1000, 1180)).toBe(false);
  expect(confirmaApagar(1000, 1900)).toBe(true);
});

test('as setas andam na grade de cores e dão a volta', () => {
  expect(vizinhoNaGrade('ArrowRight', 9, 10, 5)).toBe(0);
  expect(vizinhoNaGrade('ArrowLeft', 0, 10, 5)).toBe(9);
  expect(vizinhoNaGrade('ArrowDown', 2, 10, 5)).toBe(7);
  expect(vizinhoNaGrade('ArrowUp', 2, 10, 5)).toBe(7);
  expect(vizinhoNaGrade('Enter', 2, 10, 5)).toBeNull();
});

/** O mínimo de DOM para abrir as telas sem navegador. */
class No {
  className = '';
  type = '';
  title = '';
  disabled = false;
  style: Record<string, string> = {};
  filhos: (No | string)[] = [];
  atributos = new Map<string, string>();
  ouvintes = new Map<string, ((e: unknown) => void)[]>();
  append(...n: (No | string)[]): void {
    this.filhos.push(...n);
  }
  replaceChildren(...n: (No | string)[]): void {
    this.filhos = n;
  }
  setAttribute(nome: string, valor: string): void {
    this.atributos.set(nome, valor);
  }
  addEventListener(tipo: string, f: (e: unknown) => void): void {
    this.ouvintes.set(tipo, [...(this.ouvintes.get(tipo) ?? []), f]);
  }
  disparar(tipo: string, e: unknown = {}): void {
    for (const f of this.ouvintes.get(tipo) ?? []) f(e);
  }
  querySelector(): null {
    return null;
  }
  focus(): void {
    focado = this;
  }
  get textContent(): string {
    return this.filhos.map((f) => (typeof f === 'string' ? f : f.textContent)).join('');
  }
  set textContent(t: string) {
    this.filhos = [t];
  }
  todos(): No[] {
    return this.filhos.flatMap((f) => (typeof f === 'string' ? [] : [f, ...f.todos()]));
  }
}
let focado: No | null = null;

describe('telas do menu', () => {
  beforeEach(() => vi.stubGlobal('document', { createElement: () => new No() }));
  afterEach(() => vi.unstubAllGlobals());

  function montar(save: Save = savePadrao()) {
    const raiz = new No();
    let opcoes: Opcoes = { ...opcoesPadrao(), fov: 88 };
    const chamadas: string[] = [];
    const acoes: Partial<AcoesDeMenu> = {
      arquivoAtual: () => 1,
      resumo: () => resumoDoArquivo(save),
      semSave: () => false,
      vencidos: () => new Set(save.concluidos),
      ensinarIcone: () => false,
      podeDupla: () => true,
      toque: () => false,
      abrirSala: () => void chamadas.push('abrir sala'),
      entrarNaSala: (codigo) => void chamadas.push(`entrar ${codigo}`),
      sairDaSala: () => void chamadas.push('sair da sala'),
      comecarDupla: (id) => void chamadas.push(`dupla ${id}`),
      opcoes: () => opcoes,
      mudarOpcoes: (o) => void (opcoes = o),
      verEntidade: (i) => void chamadas.push(`ver ${i} ${opcoes.traje}`),
      sair() {
        chamadas.push('sair');
        telas.principal();
      },
      escolher: (id) => void chamadas.push(`escolher ${id}`),
    };
    const telas = criarTelas(raiz as unknown as HTMLElement, acoes as AcoesDeMenu);
    telas.principal();
    const texto = (): string => raiz.textContent;
    const clicar = (rotulo: string): void => {
      const alvo = raiz.todos().find((n) => n.ouvintes.has('click') && (n.textContent.startsWith(rotulo) || n.atributos.get('aria-label') === rotulo));
      if (!alvo) throw new Error(`Sem botão "${rotulo}" em: ${texto()}`);
      alvo.disparar('click');
    };
    return { telas, texto, clicar, chamadas, opcoes: () => opcoes, cores: () => raiz.todos().filter((n) => n.className === 'cor') };
  }

  test('jogar em dupla: criar a sala, ver o código e escolher o andar', () => {
    const m = montar();
    m.clicar('Jogar em dupla');
    m.clicar('Criar sala');
    expect(m.chamadas).toEqual(['abrir sala']);
    vi.stubGlobal('location', { origin: 'https://exemplo', pathname: '/jogo/' });
    m.telas.sala('ABC23');
    expect(m.texto()).toContain('ABC23');
    m.telas.duplaPronta(true, 'backroom');
    expect(m.texto()).toContain('2. Backroom · continuar');
    m.clicar('3. Pool Room');
    expect(m.chamadas).toEqual(['abrir sala', 'dupla poolroom']);
  });

  test('entrar na sala: convite pronto, código curto não passa, cancelar desliga', () => {
    const m = montar();
    m.telas.dupla(undefined, 'ABC');
    m.clicar('Entrar');
    expect(m.chamadas).toEqual([]);
    expect(m.texto()).toContain('5 letras');
    m.telas.dupla(undefined, 'abc-23');
    m.clicar('Entrar');
    m.clicar('Cancelar');
    expect(m.chamadas).toEqual(['entrar ABC23', 'sair da sala']);
    m.telas.duplaPronta(false, null);
    expect(m.texto()).toContain('Quem criou a sala está escolhendo');
  });

  test('escolher a cor grava, atualiza o palco e marca só um botão', () => {
    const m = montar();
    expect(m.texto()).toContain('Backroom');
    m.clicar('Personagem');
    expect(m.cores()).toHaveLength(10);
    m.clicar('Azul');
    expect(m.opcoes()).toMatchObject({ traje: 'azul', fov: 88 });
    expect(m.chamadas).toEqual(['ver 0 amarelo', 'ver 0 azul']);
    expect(m.texto()).toContain('Usando: Azul');
    expect(m.cores().filter((c) => c.atributos.get('aria-pressed') === 'true').map((c) => c.atributos.get('aria-label'))).toEqual(['Azul']);
    m.clicar('Voltar');
    expect(m.chamadas.at(-1)).toBe('sair');
    expect(m.texto()).toContain('Escolher andar');
  });

  test('vencer um andar libera a aparência do chefe; as outras ficam trancadas', () => {
    const m = montar({ ...savePadrao(), concluidos: ['dreamcore'] });
    m.clicar('Personagem');
    expect(m.texto()).toContain('??? · vença o andar 2');
    expect(m.texto()).not.toContain('O Zumbido');
    m.clicar('O Vizinho');
    expect(m.opcoes().traje).toBe('chefe-dreamcore');
    expect(m.texto()).toContain('Usando: O Vizinho');
  });

  test('a seta leva o foco para a cor vizinha', () => {
    const m = montar();
    m.clicar('Personagem');
    m.cores()[0]!.disparar('keydown', { key: 'ArrowDown', preventDefault: () => {} });
    expect(focado).toBe(m.cores()[5]);
  });

  test('o atalho de "Antes de entrar" volta para lá com a cor nova', () => {
    const m = montar();
    m.clicar('Jogar');
    expect(m.texto()).toContain('Amarelo');
    m.clicar('Trocar');
    m.clicar('Verde');
    m.clicar('Voltar');
    expect(m.texto()).toContain('Antes de entrar');
    expect(m.texto()).toContain('Verde');
  });

  test('a galeria só diz "próxima atualização" para andar que ainda não existe', () => {
    const m = montar();
    m.clicar('Galeria');
    const avisos = Array.from({ length: 7 }, () => {
      const tem = m.texto().includes('próxima atualização');
      m.clicar('Próxima');
      return tem;
    });
    expect(avisos).toEqual([false, false, false, false, false, false, false]);
  });

  test('trocar de andar com partida no meio pede confirmação', () => {
    const m = montar({ ...savePadrao(), andar: { id: 'backroom', estado: {} } });
    m.clicar('Escolher andar');
    m.clicar('1. Dream Core');
    expect(m.chamadas).toEqual([]);
    expect(m.texto()).toContain('andar 2, Backroom');
    m.clicar('Ir para o andar 1');
    expect(m.chamadas).toEqual(['escolher dreamcore']);
  });

  test('o fim aponta o primeiro andar que ainda não existe', () => {
    const m = montar();
    m.telas.fim('Andar 7');
    expect(m.texto()).toContain('Andar 7 vencido');
    expect(m.texto()).toContain('andar 8, Soft Dream Core');
  });
});
