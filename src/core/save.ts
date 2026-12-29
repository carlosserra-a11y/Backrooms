import { LIMITE_DO_ANDAR, type Dificuldade } from './dia';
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
  andar: { id: string; estado: unknown; /** Segundos já gastos do dia daquele andar. */ hora?: number } | null;
  /** Segundos jogados, mostrado no menu de arquivos. */
  tempo?: number;
  /** Menor tempo, em segundos, em que cada andar foi vencido. */
  recordes?: Record<string, number>;
}

export const ARQUIVOS = [1, 2, 3] as const;
export type Arquivo = (typeof ARQUIVOS)[number];

export const QUALIDADES = ['auto', 'minimo', 'baixo', 'medio', 'alto', 'ultra'] as const;
export type Qualidade = (typeof QUALIDADES)[number];

/** Controles da tela que a pessoa pode arrastar para outro lugar. */
export const LUGAR_MOVEL = ['joystick', 'correr', 'pular', 'agachar', 'foto', 'lanterna', 'interagir', 'topo'] as const;
export type NomeDoBotao = (typeof LUGAR_MOVEL)[number];
/** Centro de cada botão, em frações da largura e da altura da tela. Quem falta fica no lugar de fábrica. */
export type LugaresDosBotoes = Partial<Record<NomeDoBotao, readonly [number, number]>>;

export interface Opcoes {
  /** O quanto o chefe corre e percebe. */
  dificuldade: Dificuldade;
  qualidade: Qualidade;
  fov: number;
  /** Nitidez da imagem: fração da resolução do nível escolhido. */
  nitidez: number;
  /** Segura em 30 quadros por segundo: esquenta e gasta menos no celular. */
  trintaQuadros: boolean;
  sensibilidade: number;
  /** O dedo tem a sua: quem joga nos dois não precisa refazer. */
  sensibilidadeToque: number;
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
  lugaresToque: LugaresDosBotoes;
}

export const savePadrao = (): Save => ({ versao: 1, concluidos: [], lembrancas: [], olhos: [], andar: null });

export const opcoesPadrao = (): Opcoes => ({
  dificuldade: 'normal',
  qualidade: 'auto',
  fov: 75,
  nitidez: 1,
  trintaQuadros: false,
  sensibilidade: 1,
  sensibilidadeToque: 1,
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
  lugaresToque: {},
});

// O nome antigo do jogo (portazero) fica nas chaves de propósito: trocar faria quem já joga perder os saves.
const CHAVE = 'portazero.save';
const CHAVE_ARQUIVO = 'portazero.arquivo';
/** O arquivo 1 usa a chave antiga, para quem já jogava não perder nada. */
const chaveDe = (arquivo: Arquivo): string => (arquivo === 1 ? CHAVE : `${CHAVE}.${arquivo}`);
const CHAVE_OPCOES = 'portazero.opcoes';
const TESTE = 'portazero.teste';

/** Um save de verdade tem cerca de 1 mil caracteres; muito acima disso é lixo e nem vale interpretar. */
const LIMITE_TEXTO = 200_000;
const LIMITE_LISTA = 100;
const LIMITE_FUNDO = 8;
const LIMITE_TEMPO = 360_000_000; // 100 mil horas, em segundos.

type Bruto = Record<string, unknown>;

const ehObjeto = (valor: unknown): valor is Bruto => typeof valor === 'object' && valor !== null && !Array.isArray(valor);

function objeto(bruto: string | null): Bruto | null {
  if (!bruto || bruto.length > LIMITE_TEXTO) return null;
  try {
    const valor: unknown = JSON.parse(bruto);
    return ehObjeto(valor) ? valor : null;
  } catch {
    return null; // JSON corrompido: quem chamou tenta o backup.
  }
}

/** Nome de andar: curto, simples e que não exista em todo objeto, como "constructor". */
const ehNome = (n: unknown): n is string => typeof n === 'string' && /^[a-z0-9_-]{1,40}$/i.test(n) && !(n in {});

const nomes = (n: unknown): string[] => (Array.isArray(n) ? [...new Set(n.filter(ehNome))].slice(0, LIMITE_LISTA) : []);

/** Copia só dados simples e rasos: sem `__proto__`, sem infinito, sem listas sem fim. */
function limpar(valor: unknown, fundo = 0): unknown {
  if (valor === null || typeof valor === 'boolean') return valor;
  if (typeof valor === 'string') return valor.slice(0, 1000);
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : undefined;
  if (typeof valor !== 'object' || fundo >= LIMITE_FUNDO) return undefined;
  // Na lista a posição importa (luz 0, 1, 2), então o que não presta vira null.
  if (Array.isArray(valor)) return valor.slice(0, 1000).map((v) => limpar(v, fundo + 1) ?? null);
  const pares = Object.entries(valor)
    .filter(([chave]) => !(chave in {}))
    .slice(0, LIMITE_LISTA)
    .map(([chave, v]) => [chave, limpar(v, fundo + 1)] as const);
  return Object.fromEntries(pares.filter(([, v]) => v !== undefined));
}

const VERSAO = 1;
/** Ao mudar o formato: suba VERSAO e ponha aqui, na chave da versão antiga, como passar para a seguinte. */
const MIGRACOES: Readonly<Record<number, (antigo: Bruto) => Bruto>> = {};

/** Leva um save antigo até a versão atual; null se for de uma versão futura ou desconhecida. */
export function migrar(o: Bruto, migracoes = MIGRACOES, ate = VERSAO): Bruto | null {
  const { versao } = o;
  if (typeof versao !== 'number' || !Number.isInteger(versao) || versao < 1 || versao > ate) return null;
  let atual = o;
  for (let v = versao; v < ate; v++) {
    const passo = migracoes[v];
    if (!passo) return null;
    atual = { ...passo(atual), versao: v + 1 };
  }
  return atual;
}

/** Save antigo não tem hora: o andar volta de manhã. */
const lerHora = (n: unknown): { hora?: number } => (typeof n === 'number' && n > 0 && n <= LIMITE_DO_ANDAR ? { hora: Math.floor(n) } : {});

function lerRecordes(bruto: unknown): { recordes?: Record<string, number> } {
  if (!ehObjeto(bruto)) return {};
  const bons = Object.entries(bruto).filter((p): p is [string, number] => ehNome(p[0]) && typeof p[1] === 'number' && p[1] > 0 && p[1] <= LIMITE_DO_ANDAR).slice(0, LIMITE_LISTA);
  return bons.length ? { recordes: Object.fromEntries(bons) } : {};
}

function validar(o: Bruto): Save {
  const andar = ehObjeto(o.andar) && ehNome(o.andar.id) ? { id: o.andar.id, estado: limpar(o.andar.estado), ...lerHora(o.andar.hora) } : null;
  const tempo = typeof o.tempo === 'number' && Number.isFinite(o.tempo) && o.tempo > 0 ? Math.min(o.tempo, LIMITE_TEMPO) : 0;
  return {
    versao: 1,
    concluidos: nomes(o.concluidos),
    lembrancas: nomes(o.lembrancas),
    olhos: nomes(o.olhos),
    andar,
    ...(tempo ? { tempo } : {}),
    ...lerRecordes(o.recordes),
  };
}

/** Campo que falta é save antigo; campo com o tipo trocado é estrago. */
const inteiro = (o: Bruto): boolean =>
  [o.concluidos, o.lembrancas, o.olhos].every((n) => n === undefined || Array.isArray(n)) &&
  (o.andar === undefined || o.andar === null || (ehObjeto(o.andar) && ehNome(o.andar.id)));

/** `resgate` aceita um save estragado e aproveita o que der. */
function lerSave(bruto: string | null, resgate = false): Save | null {
  const lido = objeto(bruto);
  const o = lido && migrar(lido);
  return o && (resgate || inteiro(o)) ? validar(o) : null;
}

/** Junta as conquistas de duas abas. O andar em curso é o da aba que está gravando. */
function juntar(meu: Save, outro: Save): Save {
  const unir = (a: string[], b: string[]): string[] => [...new Set([...a, ...b])];
  const tempo = Math.max(meu.tempo ?? 0, outro.tempo ?? 0);
  const recordes = { ...outro.recordes };
  for (const [id, s] of Object.entries(meu.recordes ?? {})) recordes[id] = Math.min(s, recordes[id] ?? s);
  return {
    ...meu,
    concluidos: unir(meu.concluidos, outro.concluidos),
    lembrancas: unir(meu.lembrancas, outro.lembrancas),
    olhos: unir(meu.olhos, outro.olhos),
    ...(tempo ? { tempo } : {}),
    ...(Object.keys(recordes).length ? { recordes } : {}),
  };
}

function lerLugares(bruto: unknown): LugaresDosBotoes {
  if (!ehObjeto(bruto)) return {};
  const lugares: { -readonly [K in NomeDoBotao]?: [number, number] } = {};
  for (const nome of LUGAR_MOVEL) {
    const p = bruto[nome];
    if (!Array.isArray(p) || p.length !== 2 || !p.every((n) => typeof n === 'number' && Number.isFinite(n))) continue;
    lugares[nome] = [limitar(p[0] as number, 0.02, 0.98), limitar(p[1] as number, 0.02, 0.98)];
  }
  return lugares;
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
    dificuldade: o.dificuldade === 'tranquilo' || o.dificuldade === 'pesadelo' ? o.dificuldade : 'normal',
    qualidade: QUALIDADES.includes(o.qualidade as Qualidade) ? (o.qualidade as Qualidade) : base.qualidade,
    fov: numero('fov', 60, 100),
    nitidez: numero('nitidez', 0.5, 1),
    trintaQuadros: logico('trintaQuadros'),
    sensibilidade: numero('sensibilidade', 0.2, 3),
    // Antes era uma só para os dois: quem já ajustou não perde o ajuste.
    sensibilidadeToque: o.sensibilidadeToque === undefined ? numero('sensibilidade', 0.2, 3) : numero('sensibilidadeToque', 0.2, 3),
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
    lugaresToque: lerLugares(o.lugaresToque),
  };
}

/** Save com backup; se o navegador bloquear o armazenamento, segue em memória. */
const CHAVE_NIVEL = 'portazero.nivel';
/** Depois disto o automático tenta de novo do começo: a lentidão pode ter sido de um dia ruim. */
const VALIDADE_DO_NIVEL = 7 * 24 * 3600 * 1000;
const NIVEIS_APRENDIDOS = ['minimo', 'baixo', 'medio', 'alto'] as const;

export function criarDeposito(armazenamento: Armazenamento | null) {
  let acessivel = armazenamento !== null;
  /** Chaves cuja última gravação falhou: o que vale é a memória, não o que ficou no navegador. */
  const pendentes = new Set<string>();
  const emMemoria = new Map<Arquivo, Save>();
  let opcoesEmMemoria: Opcoes | null = null;
  /** O texto que esta aba leu ou gravou por último: se mudou, foi outra aba. */
  const vistos = new Map<Arquivo, string | null>();
  /** Conquistas vindas de outra aba, que o jogo desta aba ainda não conhece. */
  const deOutraAba = new Map<Arquivo, Save>();

  const ler = (chave: string): string | null => {
    try {
      return armazenamento?.getItem(chave) ?? null;
    } catch {
      acessivel = false;
      return null;
    }
  };
  const tentar = (chave: string, valor: string): boolean => {
    try {
      armazenamento?.setItem(chave, valor);
      return armazenamento !== null;
    } catch {
      return false;
    }
  };
  const remover = (chave: string): boolean => {
    try {
      armazenamento?.removeItem(chave);
      return true;
    } catch {
      return false;
    }
  };
  /** Falhou: a interface avisa o jogador (save só em memória). Funcionou depois: o aviso some. */
  const escrever = (chave: string, valor: string): void => {
    const copias = ARQUIVOS.flatMap((n) => [`${chaveDe(n)}.ruim`, `${chaveDe(n)}.bak.ruim`]);
    // Sem espaço, as cópias de resgate são as primeiras a sair.
    const gravou = tentar(chave, valor) || (copias.some((c) => ler(c) !== null) && copias.every(remover) && tentar(chave, valor));
    if (gravou) {
      acessivel = true;
      pendentes.delete(chave);
    } else pendentes.add(chave);
  };

  // Descobre já na abertura se o navegador recusa gravar (cota cheia, modo restrito).
  if (tentar(TESTE, '1')) remover(TESTE);
  else acessivel = false;

  const guardado = Number(ler(CHAVE_ARQUIVO));
  let atual: Arquivo = ARQUIVOS.find((n) => n === guardado) ?? 1;

  const persistente = (): boolean => acessivel && pendentes.size === 0;

  const lerArquivo = (n: Arquivo): Save => {
    const memoria = emMemoria.get(n);
    if (memoria && (!acessivel || pendentes.has(chaveDe(n)))) return structuredClone(memoria);
    const principal = ler(chaveDe(n));
    const backup = ler(`${chaveDe(n)}.bak`);
    return lerSave(principal) ?? lerSave(backup) ?? lerSave(principal, true) ?? lerSave(backup, true) ?? savePadrao();
  };

  /** Antes de gravar por cima: o que presta vira backup; o que não presta fica à parte, para um resgate. */
  function preservar(chave: string, anterior: string | null, novo: string): void {
    if (!anterior || anterior === novo) return;
    const guardar = (nome: string, texto: string | null): void => {
      if (texto && texto.length <= LIMITE_TEXTO && !lerSave(texto)) tentar(`${nome}.ruim`, texto);
    };
    if (!lerSave(anterior)) return guardar(chave, anterior);
    guardar(`${chave}.bak`, ler(`${chave}.bak`));
    tentar(`${chave}.bak`, anterior);
  }

  return {
    /** Qualidade em que o automático parou neste aparelho, se for recente. */
    nivelAprendido(agora = Date.now()): (typeof NIVEIS_APRENDIDOS)[number] | null {
      const [nivel, quando] = (ler(CHAVE_NIVEL) ?? '').split('|');
      const idade = agora - Number(quando);
      return idade >= 0 && idade < VALIDADE_DO_NIVEL ? (NIVEIS_APRENDIDOS.find((n) => n === nivel) ?? null) : null;
    },
    lembrarNivel: (nivel: string, agora = Date.now()): void => void tentar(CHAVE_NIVEL, `${nivel}|${agora}`),
    get persistente() {
      return persistente();
    },
    get arquivo(): Arquivo {
      return atual;
    },
    usarArquivo(n: Arquivo): void {
      atual = n;
      escrever(CHAVE_ARQUIVO, String(n));
    },
    /** Só espia (resumo do menu). Quem vai jogar usa `carregar`. */
    ler: lerArquivo,
    carregar(): Save {
      vistos.set(atual, ler(chaveDe(atual)));
      return lerArquivo(atual);
    },
    gravar(save: Save): void {
      const chave = chaveDe(atual);
      const anterior = ler(chave);
      const alheio = vistos.has(atual) && anterior !== vistos.get(atual) ? lerSave(anterior) : null;
      const herdado = deOutraAba.get(atual);
      if (alheio) deOutraAba.set(atual, herdado ? juntar(alheio, herdado) : alheio);
      const extra = deOutraAba.get(atual);
      const limpo = validar({ ...(extra ? juntar(save, extra) : save) });
      const novo = JSON.stringify(limpo);
      emMemoria.set(atual, limpo);
      preservar(chave, anterior, novo);
      if (novo !== anterior || pendentes.has(chave)) escrever(chave, novo);
      vistos.set(atual, ler(chave));
    },
    apagar(n: Arquivo = atual): void {
      const chave = chaveDe(n);
      emMemoria.set(n, savePadrao());
      deOutraAba.delete(n);
      const apagou = [chave, `${chave}.bak`, `${chave}.ruim`, `${chave}.bak.ruim`].map(remover).every(Boolean);
      if (apagou) pendentes.delete(chave);
      else pendentes.add(chave);
      vistos.set(n, ler(chave));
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
