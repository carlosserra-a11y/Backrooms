import { describe, expect, test } from 'vitest';
import { savePadrao } from '../src/core/save';
import { confirmaApagar, resumoDoArquivo, tempoLegivel } from '../src/ui/resumo';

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
    expect(resumoDoArquivo(save)).toEqual({ vazio: false, titulo: 'Andar 1 · Dream Core', detalhe: 'luzes 2/3 · desenhos 2/9 · 12 min' });
  });

  test('venceu o andar 1: o arquivo espera na porta do andar 2', () => {
    const save = { ...savePadrao(), concluidos: ['dreamcore'], tempo: 3725 };
    expect(resumoDoArquivo(save)).toEqual({ vazio: false, titulo: 'Andar 2 · Backroom', detalhe: 'na porta de entrada · 1 h 02 min' });
  });

  test('venceu tudo que existe', () => {
    const save = { ...savePadrao(), concluidos: ['dreamcore', 'backroom'], tempo: 60 };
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
