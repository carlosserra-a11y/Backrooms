import { describe, expect, test } from 'vitest';
import { criarDeposito, opcoesPadrao, savePadrao, type Armazenamento } from '../src/core/save';
import { CORES_DO_TRAJE, TRAJE_PADRAO } from '../src/core/traje';

// As chaves continuam `portazero.*` de propósito: o jogo mudou de nome para Backroom,
// mas trocar a chave faria todo save antigo sumir. Estes testes travam isso.
function memoria(): Armazenamento & { dados: Map<string, string> } {
  const dados = new Map<string, string>();
  return {
    dados,
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, valor) => void dados.set(k, valor),
    removeItem: (k) => void dados.delete(k),
  };
}

describe('save', () => {
  test('vazio devolve o padrão', () => {
    expect(criarDeposito(memoria()).carregar()).toEqual(savePadrao());
  });

  test('grava e lê de volta', () => {
    const m = memoria();
    const save = { ...savePadrao(), concluidos: ['dreamcore'] };
    criarDeposito(m).gravar(save);
    expect(criarDeposito(m).carregar()).toEqual(save);
  });

  test('arquivo corrompido cai no backup', () => {
    const m = memoria();
    const deposito = criarDeposito(m);
    deposito.gravar({ ...savePadrao(), lembrancas: ['dreamcore'] });
    deposito.gravar({ ...savePadrao(), lembrancas: ['dreamcore'], concluidos: ['dreamcore'] });
    m.setItem('portazero.save', '{quebrado');
    expect(criarDeposito(m).carregar().lembrancas).toEqual(['dreamcore']);
  });

  test('armazenamento bloqueado continua em memória e avisa', () => {
    const bloqueado: Armazenamento = {
      getItem: () => null,
      setItem: () => {
        throw new Error('cota');
      },
      removeItem: () => {},
    };
    const deposito = criarDeposito(bloqueado);
    const save = { ...savePadrao(), concluidos: ['dreamcore'] };
    deposito.gravar(save);
    expect(deposito.persistente).toBe(false);
    expect(deposito.carregar()).toEqual(save);
  });

  test('opções fora do intervalo são corrigidas', () => {
    const m = memoria();
    m.setItem('portazero.opcoes', JSON.stringify({ fov: 500, sensibilidade: -1, qualidade: 'x' }));
    const opcoes = criarDeposito(m).carregarOpcoes();
    expect(opcoes.fov).toBe(100);
    expect(opcoes.sensibilidade).toBeGreaterThan(0);
    expect(opcoes.qualidade).toBe(opcoesPadrao().qualidade);
  });
});

describe('navegador que recusa gravar', () => {
  test('já avisa antes da primeira gravação', () => {
    const cheio: Armazenamento = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {},
    };
    expect(criarDeposito(cheio).persistente).toBe(false);
  });
});

describe('arquivos de save', () => {
  const comAndar = (luzes: boolean[]) => ({ ...savePadrao(), andar: { id: 'dreamcore', estado: { luzes } } });

  test('cada arquivo guarda o seu', () => {
    const m = memoria();
    const d = criarDeposito(m);
    d.gravar(comAndar([true]));
    d.usarArquivo(2);
    expect(d.carregar()).toEqual(savePadrao());
    d.gravar(comAndar([false, true]));
    d.usarArquivo(1);
    expect(d.carregar().andar?.estado).toEqual({ luzes: [true] });
    expect(d.ler(2).andar?.estado).toEqual({ luzes: [false, true] });
  });

  test('quem já jogava continua no arquivo 1', () => {
    const m = memoria();
    m.setItem('portazero.save', JSON.stringify(comAndar([true])));
    expect(criarDeposito(m).carregar().andar?.id).toBe('dreamcore');
  });

  test('lembra qual arquivo estava em uso', () => {
    const m = memoria();
    criarDeposito(m).usarArquivo(3);
    expect(criarDeposito(m).arquivo).toBe(3);
  });

  test('apagar um arquivo não mexe nos outros', () => {
    const m = memoria();
    const d = criarDeposito(m);
    d.gravar(comAndar([true]));
    d.usarArquivo(2);
    d.gravar(comAndar([true]));
    d.apagar(1);
    expect(d.ler(1)).toEqual(savePadrao());
    expect(d.ler(2).andar).not.toBeNull();
  });

  test('guarda o tempo jogado', () => {
    const d = criarDeposito(memoria());
    d.gravar({ ...savePadrao(), tempo: 125 });
    expect(d.carregar().tempo).toBe(125);
  });

  test('a visão escolhida é validada', () => {
    const m = memoria();
    m.setItem('portazero.opcoes', JSON.stringify({ vista: 'terceira' }));
    expect(criarDeposito(m).carregarOpcoes().vista).toBe('terceira');
    m.setItem('portazero.opcoes', JSON.stringify({ vista: 'segunda' }));
    expect(criarDeposito(m).carregarOpcoes().vista).toBe('primeira');
  });
});

describe('cor do traje', () => {
  const comTraje = (traje: unknown) => {
    const m = memoria();
    m.setItem('portazero.opcoes', JSON.stringify({ traje, fov: 90 }));
    return criarDeposito(m).carregarOpcoes();
  };

  test('a cor escolhida volta depois de fechar o jogo', () => {
    const m = memoria();
    for (const { id } of CORES_DO_TRAJE) {
      criarDeposito(m).gravarOpcoes({ ...opcoesPadrao(), traje: id });
      expect(criarDeposito(m).carregarOpcoes().traje).toBe(id);
    }
  });

  test('cor inválida ou ausente vira a padrão, sem perder o resto', () => {
    for (const ruim of ['dourado', '', 7, null, undefined, {}, ['azul'], 'constructor']) {
      expect(comTraje(ruim)).toMatchObject({ traje: TRAJE_PADRAO, fov: 90 });
    }
  });
});

test('os vultos vêm ligados e podem ser desligados', () => {
  const m = memoria();
  expect(criarDeposito(m).carregarOpcoes().sustos).toBe(true);
  m.setItem('portazero.opcoes', JSON.stringify({ sustos: false }));
  expect(criarDeposito(m).carregarOpcoes().sustos).toBe(false);
});
