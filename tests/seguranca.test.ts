import { describe, expect, test } from 'vitest';
import { criarDeposito, opcoesPadrao, savePadrao, type Armazenamento, type Save } from '../src/core/save';
import { resumoDoArquivo } from '../src/ui/resumo';

const SAVE = 'portazero.save';
const OPCOES = 'portazero.opcoes';

/** Navegador de mentira; `cota` é o total de caracteres que cabe. */
function navegador(inicial: Record<string, string> = {}) {
  const dados = new Map(Object.entries(inicial));
  const estado = { cota: Infinity };
  const armazenamento: Armazenamento = {
    getItem: (k) => dados.get(k) ?? null,
    setItem(k, valor) {
      let total = k.length + valor.length;
      for (const [chave, v] of dados) if (chave !== k) total += chave.length + v.length;
      if (total > estado.cota) throw new Error('QuotaExceededError');
      dados.set(k, valor);
    },
    removeItem: (k) => void dados.delete(k),
  };
  return { dados, estado, armazenamento };
}

const abrir = (inicial: Record<string, string> = {}) => criarDeposito(navegador(inicial).armazenamento);
const com = (partes: Partial<Save>): Save => ({ ...savePadrao(), ...partes });
const texto = (partes: Partial<Save>): string => JSON.stringify(com(partes));

describe('save adulterado', () => {
  test.each(['null', '[]', '1', '"x"', '{', '', '{"versao":"1"}', '{"versao":-1}', '{"versao":1.5}', '{"versao":null}'])(
    '%s vira um arquivo vazio, sem erro',
    (bruto) => expect(abrir({ [SAVE]: bruto }).carregar()).toEqual(savePadrao()),
  );

  test.each(['constructor', '__proto__', 'toString', '<img src=x>', '', 'a'.repeat(50)])(
    'andar com nome "%s" é recusado e o menu abre',
    (id) => {
      const save = abrir({ [SAVE]: texto({ andar: { id, estado: {} } }) }).carregar();
      expect(save.andar).toBeNull();
      expect(() => resumoDoArquivo(save)).not.toThrow();
    },
  );

  test('número infinito no tempo não passa', () => {
    expect(abrir({ [SAVE]: '{"versao":1,"tempo":1e999}' }).carregar().tempo).toBeUndefined();
    expect(abrir({ [SAVE]: '{"versao":1,"tempo":-5}' }).carregar().tempo).toBeUndefined();
    expect(Number.isFinite(abrir({ [SAVE]: '{"versao":1,"tempo":1e300}' }).carregar().tempo)).toBe(true);
  });

  test('número infinito dentro do estado do andar não passa', () => {
    const save = abrir({ [SAVE]: '{"versao":1,"andar":{"id":"dreamcore","estado":{"capturas":1e999,"luzes":[true]}}}' }).carregar();
    expect(save.andar?.estado).toEqual({ luzes: [true] });
  });

  test('__proto__ não contamina os outros objetos', () => {
    const bruto = '{"versao":1,"__proto__":{"mau":1},"andar":{"id":"dreamcore","estado":{"__proto__":{"mau":1},"constructor":{"mau":1},"olho":true}}}';
    const { andar } = abrir({ [SAVE]: bruto }).carregar();
    expect(({} as Record<string, unknown>).mau).toBeUndefined();
    expect(Object.keys(andar!.estado as object)).toEqual(['olho']);
    expect((andar!.estado as Record<string, unknown>).mau).toBeUndefined();
  });

  test('lista enorme é cortada e não repete', () => {
    const muitos = Array.from({ length: 5000 }, (_, i) => `a${i}`);
    expect(abrir({ [SAVE]: texto({ concluidos: muitos }) }).carregar().concluidos.length).toBeLessThanOrEqual(100);
    expect(abrir({ [SAVE]: texto({ olhos: ['dreamcore', 'dreamcore'] }) }).carregar().olhos).toEqual(['dreamcore']);
  });

  test('texto gigante é ignorado e o backup vale', () => {
    const gigante = JSON.stringify({ ...com({}), lixo: 'x'.repeat(2_000_000) });
    const d = abrir({ [SAVE]: gigante, [`${SAVE}.bak`]: texto({ concluidos: ['dreamcore'] }) });
    expect(d.carregar().concluidos).toEqual(['dreamcore']);
  });

  test('estado aninhado demais não derruba a leitura nem a gravação', () => {
    const fundo = `${'['.repeat(20_000)}${']'.repeat(20_000)}`;
    const d = abrir({ [SAVE]: `{"versao":1,"andar":{"id":"dreamcore","estado":{"x":${fundo},"olho":true}}}` });
    const save = d.carregar();
    expect((save.andar?.estado as { olho: boolean }).olho).toBe(true);
    expect(() => d.gravar(save)).not.toThrow();
  });

  test('campo com tipo trocado conta como estrago: vale o backup', () => {
    const d = abrir({ [SAVE]: '{"versao":1,"concluidos":"nada"}', [`${SAVE}.bak`]: texto({ concluidos: ['dreamcore'] }) });
    expect(d.carregar().concluidos).toEqual(['dreamcore']);
  });

  test('sem backup, aproveita o que ainda dá para ler', () => {
    const d = abrir({ [SAVE]: '{"versao":1,"concluidos":["dreamcore"],"olhos":7}' });
    expect(d.carregar()).toEqual(com({ concluidos: ['dreamcore'] }));
  });

  test('save antigo, sem os campos novos, continua valendo', () => {
    expect(abrir({ [SAVE]: '{"versao":1,"concluidos":["dreamcore"]}' }).carregar()).toEqual(com({ concluidos: ['dreamcore'] }));
  });
});

describe('opções adulteradas', () => {
  test.each(['null', '[]', '7', '{', '{"__proto__":{"fov":90}}', 'x'.repeat(2_000_000)])('%.30s vira o padrão', (bruto) => {
    expect(abrir({ [OPCOES]: bruto }).carregarOpcoes()).toEqual(opcoesPadrao());
  });

  test('infinito, texto e nulo não entram nos números', () => {
    const o = abrir({ [OPCOES]: '{"fov":1e999,"volumeGeral":"1","sensibilidade":null,"tremor":1}' }).carregarOpcoes();
    expect(o).toEqual(opcoesPadrao());
  });
});

describe('dados estragados não são jogados fora', () => {
  test('principal e backup ruins ficam guardados à parte ao gravar por cima', () => {
    const { dados, armazenamento } = navegador({ [SAVE]: '{ruim', [`${SAVE}.bak`]: '{pior' });
    const d = criarDeposito(armazenamento);
    d.carregar();
    d.gravar(com({ concluidos: ['dreamcore'] }));
    d.gravar(com({ concluidos: ['dreamcore', 'backroom'] }));
    d.gravar(com({ concluidos: ['dreamcore', 'backroom'], tempo: 9 }));
    expect(dados.get(`${SAVE}.ruim`)).toBe('{ruim');
    expect(dados.get(`${SAVE}.bak.ruim`)).toBe('{pior');
  });

  test('save de uma versão futura é preservado', () => {
    const futuro = '{"versao":2,"concluidos":["dreamcore"],"novo":1}';
    const { dados, armazenamento } = navegador({ [SAVE]: futuro });
    const d = criarDeposito(armazenamento);
    d.gravar(d.carregar());
    expect(dados.get(`${SAVE}.ruim`)).toBe(futuro);
  });

  test('principal ruim não estraga o backup bom', () => {
    const { dados, armazenamento } = navegador({ [SAVE]: '{ruim', [`${SAVE}.bak`]: texto({ concluidos: ['dreamcore'] }) });
    const d = criarDeposito(armazenamento);
    d.gravar(d.carregar());
    expect(JSON.parse(dados.get(`${SAVE}.bak`)!).concluidos).toEqual(['dreamcore']);
  });

  test('gravar duas vezes a mesma coisa não gasta o backup', () => {
    const { dados, armazenamento } = navegador();
    const d = criarDeposito(armazenamento);
    d.gravar(com({ tempo: 1 }));
    d.gravar(com({ tempo: 2 }));
    d.gravar(com({ tempo: 2 }));
    expect(JSON.parse(dados.get(`${SAVE}.bak`)!).tempo).toBe(1);
  });

  test('apagar o arquivo leva junto as cópias', () => {
    const { dados, armazenamento } = navegador({ [SAVE]: '{ruim', [`${SAVE}.bak`]: '{pior' });
    const d = criarDeposito(armazenamento);
    d.gravar(com({}));
    d.gravar(com({ tempo: 3 }));
    d.apagar(1);
    expect([...dados.keys()].filter((k) => k.startsWith(SAVE))).toEqual([]);
  });
});

describe('cota cheia', () => {
  test('avisa, segue em memória e volta a gravar quando abre espaço', () => {
    const { dados, estado, armazenamento } = navegador();
    const d = criarDeposito(armazenamento);
    d.gravar(com({ tempo: 1 }));
    estado.cota = 0;
    d.gravar(com({ tempo: 2 }));
    expect(d.persistente).toBe(false);
    expect(d.carregar().tempo).toBe(2);
    expect(JSON.parse(dados.get(SAVE)!).tempo).toBe(1);
    estado.cota = Infinity;
    d.gravar(com({ tempo: 3 }));
    expect(d.persistente).toBe(true);
    expect(JSON.parse(dados.get(SAVE)!).tempo).toBe(3);
  });

  test('gravar as opções com sucesso não esconde um save que ficou só na memória', () => {
    const { estado, armazenamento } = navegador();
    const d = criarDeposito(armazenamento);
    d.gravar(com({ tempo: 1 }));
    estado.cota = 0;
    d.gravar(com({ tempo: 2 }));
    estado.cota = Infinity;
    d.gravarOpcoes(opcoesPadrao());
    expect(d.persistente).toBe(false);
    expect(d.carregar().tempo).toBe(2);
  });

  test('as cópias de resgate cedem lugar ao save de verdade', () => {
    const { dados, estado, armazenamento } = navegador({ [`${SAVE}.ruim`]: 'x'.repeat(500) });
    const d = criarDeposito(armazenamento);
    estado.cota = 560;
    d.gravar(com({ concluidos: ['dreamcore'] }));
    expect(d.persistente).toBe(true);
    expect(JSON.parse(dados.get(SAVE)!).concluidos).toEqual(['dreamcore']);
  });

  test('se nem apagar funciona, o arquivo apagado não ressuscita nesta visita', () => {
    const { armazenamento } = navegador({ [SAVE]: texto({ concluidos: ['dreamcore'] }) });
    const d = criarDeposito({
      ...armazenamento,
      removeItem: () => {
        throw new Error('bloqueado');
      },
    });
    d.apagar(1);
    expect(d.persistente).toBe(false);
    expect(d.ler(1)).toEqual(savePadrao());
  });

  test('sem armazenamento nenhum o jogo segue em memória', () => {
    const d = criarDeposito(null);
    d.gravar(com({ tempo: 5 }));
    expect(d.persistente).toBe(false);
    expect(d.carregar().tempo).toBe(5);
  });
});

describe('duas abas abertas', () => {
  test('a aba atrasada não apaga o que a outra conquistou, nem na segunda gravação', () => {
    const { armazenamento } = navegador({ [SAVE]: texto({ tempo: 10 }) });
    const a = criarDeposito(armazenamento);
    const b = criarDeposito(armazenamento);
    const daA = a.carregar();
    b.carregar();
    b.gravar(com({ concluidos: ['dreamcore'], lembrancas: ['dreamcore'], tempo: 900 }));
    a.ler(1); // Abrir o menu mostra o resumo, mas a aba A continua com o save velho.
    a.gravar({ ...daA, olhos: ['dreamcore'], tempo: 20 });
    a.gravar({ ...daA, olhos: ['dreamcore'], tempo: 30 });
    expect(criarDeposito(armazenamento).carregar()).toEqual(
      com({ concluidos: ['dreamcore'], lembrancas: ['dreamcore'], olhos: ['dreamcore'], tempo: 900 }),
    );
  });

  test('recomeçar do zero não traz de volta o progresso antigo', () => {
    const { armazenamento } = navegador({ [SAVE]: texto({ concluidos: ['dreamcore'] }) });
    const d = criarDeposito(armazenamento);
    d.carregar();
    d.apagar(1);
    d.gravar(savePadrao());
    expect(d.carregar()).toEqual(savePadrao());
  });

  test('o que outra aba gravou num arquivo não vaza para os outros', () => {
    const { armazenamento } = navegador();
    const a = criarDeposito(armazenamento);
    const b = criarDeposito(armazenamento);
    a.carregar();
    b.gravar(com({ concluidos: ['dreamcore'] }));
    a.gravar(savePadrao());
    a.usarArquivo(2);
    a.gravar(a.carregar());
    expect(a.ler(2)).toEqual(savePadrao());
    expect(a.ler(1).concluidos).toEqual(['dreamcore']);
  });
});

test('o nível de qualidade aprendido vale por uma semana e ignora lixo', () => {
  const m = new Map<string, string>();
  const d = criarDeposito({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) });
  expect(d.nivelAprendido()).toBeNull();
  d.lembrarNivel('medio', 1000);
  expect(d.nivelAprendido(2000)).toBe('medio');
  expect(d.nivelAprendido(1000 + 8 * 24 * 3600 * 1000)).toBeNull();
  for (const lixo of ['', 'medio', 'medio|x', 'ultra|1', '__proto__|1']) {
    m.set('portazero.nivel', lixo);
    expect(d.nivelAprendido(2)).toBeNull();
  }
});
