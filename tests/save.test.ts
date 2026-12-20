import { describe, expect, test } from 'vitest';
import { criarDeposito, opcoesPadrao, savePadrao, type Armazenamento } from '../src/core/save';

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
