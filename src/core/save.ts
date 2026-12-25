import { limitar } from './math';
import { ehCorDoTraje, TRAJE_PADRAO, type CorDoTraje } from './traje';

export interface Armazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  removeItem(chave: string): void;
}

export interface Save {
  versao: 1;
  concluidos: string[];
  lembrancas: string[];
  olhos: string[];
  /** Andar em andamento; o conteúdo de `estado` é validado pelo próprio andar. */
  andar: { id: string; estado: unknown } | null;
  /** Segundos jogados, mostrado no menu de arquivos. */
  tempo?: number;
}

export const ARQUIVOS = [1, 2, 3] as const;
export type Arquivo = (typeof ARQUIVOS)[number];

export const QUALIDADES = ['auto', 'baixo', 'medio', 'alto', 'ultra'] as const;
export type Qualidade = (typeof QUALIDADES)[number];

export interface Opcoes {
  qualidade: Qualidade;
  fov: number;
  sensibilidade: number;
  inverterY: boolean;
  volumeGeral: number;
  volumeMusica: number;
  volumeEfeitos: number;
  volumeVoz: number;
  balanco: boolean;
  tremor: boolean;
  psicodelia: number;
  reduzirFlashes: boolean;
  vista: 'primeira' | 'terceira';
  /** Cor do traje do personagem. */
  traje: CorDoTraje;
  /** Vultos que aparecem de repente. */
  sustos: boolean;
  /** Botões na tela: automático liga só em aparelho de toque. */
  toque: 'auto' | 'sim' | 'nao';
  tamanhoToque: number;
}

export const savePadrao = (): Save => ({ versao: 1, concluidos: [], lembrancas: [], olhos: [], andar: null });

export const opcoesPadrao = (): Opcoes => ({
  qualidade: 'auto',
  fov: 75,
  sensibilidade: 1,
  inverterY: false,
  volumeGeral: 0.8,
  volumeMusica: 0.8,
  volumeEfeitos: 0.9,
  volumeVoz: 0.9,
  balanco: true,
  tremor: true,
  psicodelia: 1,
  reduzirFlashes: false,
  vista: 'primeira',
  traje: TRAJE_PADRAO,
  sustos: true,
  toque: 'auto',
  tamanhoToque: 1,
});

const CHAVE = 'portazero.save';
const CHAVE_ARQUIVO = 'portazero.arquivo';
/** O arquivo 1 usa a chave antiga, para quem já jogava não perder nada. */
const chaveDe = (arquivo: Arquivo): string => (arquivo === 1 ? CHAVE : `${CHAVE}.${arquivo}`);
const CHAVE_OPCOES = 'portazero.opcoes';
const TESTE = 'portazero.teste';

const objeto = (bruto: string | null): Record<string, unknown> | null => {
  if (!bruto) return null;
  try {
    const valor: unknown = JSON.parse(bruto);
    return valor && typeof valor === 'object' ? (valor as Record<string, unknown>) : null;
  } catch {
    return null; // JSON corrompido: quem chamou tenta o backup.
  }
};

const textos = (n: unknown): string[] => (Array.isArray(n) ? n.filter((t) => typeof t === 'string') : []);

function lerSave(bruto: string | null): Save | null {
  const o = objeto(bruto);
  if (!o || o.versao !== 1) return null;
  const andar = o.andar as Save['andar'];
  return {
    versao: 1,
    concluidos: textos(o.concluidos),
    lembrancas: textos(o.lembrancas),
    olhos: textos(o.olhos),
    andar: andar && typeof andar.id === 'string' ? andar : null,
    ...(typeof o.tempo === 'number' && o.tempo > 0 ? { tempo: o.tempo } : {}),
  };
}

function lerOpcoes(bruto: string | null): Opcoes {
  const o = objeto(bruto) ?? {};
  const base = opcoesPadrao();
  const numero = (chave: keyof Opcoes, min: number, max: number): number => {
    const n = o[chave];
    return typeof n === 'number' && Number.isFinite(n) ? limitar(n, min, max) : (base[chave] as number);
  };
  const logico = (chave: keyof Opcoes): boolean =>
    typeof o[chave] === 'boolean' ? (o[chave] as boolean) : (base[chave] as boolean);
  return {
    qualidade: QUALIDADES.includes(o.qualidade as Qualidade) ? (o.qualidade as Qualidade) : base.qualidade,
    fov: numero('fov', 60, 100),
    sensibilidade: numero('sensibilidade', 0.2, 3),
    inverterY: logico('inverterY'),
    volumeGeral: numero('volumeGeral', 0, 1),
    volumeMusica: numero('volumeMusica', 0, 1),
    volumeEfeitos: numero('volumeEfeitos', 0, 1),
    volumeVoz: numero('volumeVoz', 0, 1),
    balanco: logico('balanco'),
    tremor: logico('tremor'),
    psicodelia: numero('psicodelia', 0, 1),
    reduzirFlashes: logico('reduzirFlashes'),
    vista: o.vista === 'terceira' ? 'terceira' : 'primeira',
    traje: ehCorDoTraje(o.traje) ? o.traje : base.traje,
    sustos: logico('sustos'),
    toque: o.toque === 'sim' || o.toque === 'nao' ? o.toque : 'auto',
    tamanhoToque: numero('tamanhoToque', 0.7, 1.5),
  };
}

/** Save com backup; se o navegador bloquear o armazenamento, segue em memória. */
export function criarDeposito(armazenamento: Armazenamento | null) {
  let persistente = armazenamento !== null;
  const emMemoria = new Map<Arquivo, Save>();
  let opcoesEmMemoria: Opcoes | null = null;

  const ler = (chave: string): string | null => {
    try {
      return armazenamento?.getItem(chave) ?? null;
    } catch {
      persistente = false;
      return null;
    }
  };
  const escrever = (chave: string, valor: string): void => {
    try {
      armazenamento?.setItem(chave, valor);
    } catch {
      persistente = false; // A interface avisa o jogador (save só em memória).
    }
  };

  // Descobre já na abertura se o navegador recusa gravar (cota cheia, modo restrito).
  escrever(TESTE, '1');

  const guardado = Number(ler(CHAVE_ARQUIVO));
  let atual: Arquivo = ARQUIVOS.find((n) => n === guardado) ?? 1;

  const lerArquivo = (n: Arquivo): Save => {
    const memoria = emMemoria.get(n);
    if (!persistente && memoria) return structuredClone(memoria);
    return lerSave(ler(chaveDe(n))) ?? lerSave(ler(`${chaveDe(n)}.bak`)) ?? savePadrao();
  };

  return {
    get persistente() {
      return persistente;
    },
    get arquivo(): Arquivo {
      return atual;
    },
    usarArquivo(n: Arquivo): void {
      atual = n;
      escrever(CHAVE_ARQUIVO, String(n));
    },
    ler: lerArquivo,
    carregar: (): Save => lerArquivo(atual),
    gravar(save: Save): void {
      emMemoria.set(atual, structuredClone(save));
      const chave = chaveDe(atual);
      const anterior = ler(chave);
      if (anterior && lerSave(anterior)) escrever(`${chave}.bak`, anterior);
      escrever(chave, JSON.stringify(save));
    },
    apagar(n: Arquivo = atual): void {
      emMemoria.delete(n);
      try {
        armazenamento?.removeItem(chaveDe(n));
        armazenamento?.removeItem(`${chaveDe(n)}.bak`);
      } catch {
        persistente = false;
      }
    },
    carregarOpcoes(): Opcoes {
      return opcoesEmMemoria ?? lerOpcoes(ler(CHAVE_OPCOES));
    },
    gravarOpcoes(opcoes: Opcoes): void {
      opcoesEmMemoria = { ...opcoes };
      escrever(CHAVE_OPCOES, JSON.stringify(opcoes));
    },
  };
}

export type Deposito = ReturnType<typeof criarDeposito>;
