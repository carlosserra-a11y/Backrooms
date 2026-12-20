import { ARQUIVOS, type Arquivo, type Opcoes } from '../core/save';
import { ANDARES } from '../floors/registro';
import { FICHAS } from '../app/galeria';
import { PISTAS } from '../textos';
import { botao, el } from './dom';
import { painelDeOpcoes } from './opcoes';
import { confirmaApagar, type Resumo } from './resumo';

export interface AcoesDeMenu {
  entrar(): void;
  /** Entra no arquivo escolhido: continua a partida ou começa uma nova. */
  jogarArquivo(n: Arquivo): void;
  recomecar(n: Arquivo): void;
  apagarArquivo(n: Arquivo): void;
  arquivoAtual(): Arquivo;
  resumo(n: Arquivo): Resumo;
  escolher(id: string): void;
  retomar(): void;
  destravar(): void;
  reiniciar(): void;
  sair(): void;
  /** Mostra a entidade no palco do Bestiário. */
  verEntidade(indice: number): void;
  opcoes(): Opcoes;
  mudarOpcoes(o: Opcoes): void;
  /** Os botões na tela estão ligados (celular). */
  toque(): boolean;
}

export interface Diario {
  pistas: readonly number[];
  desenhos: readonly string[];
  fotos: readonly string[];
  olho: boolean;
  lembranca: boolean;
}

const VISOES = [
  { id: 'primeira', nome: '1ª pessoa', texto: 'Pelos seus olhos. Mais medo.' },
  { id: 'terceira', nome: '3ª pessoa', texto: 'Câmera atrás de você. Dá para olhar em volta.' },
] as const;

/** Telas cheias: entrada, menus, pausa, opções, créditos, diário e fim do andar. */
export function criarTelas(raiz: HTMLElement, acoes: AcoesDeMenu) {
  const tela = el('div', 'tela');
  raiz.append(tela);

  const abrir = (classe: string, filhos: Node[], foco = 'button'): void => {
    tela.className = `tela visivel ${classe}`;
    tela.replaceChildren(el('div', 'quadro', filhos));
    tela.querySelector<HTMLElement>(foco)?.focus();
  };
  const titulo = (texto: string): HTMLElement => el('h1', 'titulo', texto);
  const nota = (texto: string): HTMLElement => el('p', 'nota', texto);
  const secao = (texto: string): HTMLElement => el('h2', 'secao', texto);

  /** Um cartão clicável; `marcado` vira o escolhido do grupo. */
  function cartao(marcado: boolean, linhas: readonly string[], classe: string, aoClicar: () => void): HTMLButtonElement {
    const b = botao('', aoClicar, `cartao ${classe}${marcado ? ' marcado' : ''}`);
    b.setAttribute('aria-pressed', String(marcado));
    const [forte, ...resto] = linhas;
    b.append(el('strong', '', forte!), ...resto.map((l) => el('span', '', l)));
    return b;
  }

  function visoes(redesenhar: () => void): HTMLElement {
    const atual = acoes.opcoes().vista;
    return el(
      'div',
      'cartoes visoes',
      VISOES.map((v) =>
        cartao(atual === v.id, [v.nome, v.texto], `visao-${v.id}`, () => {
          acoes.mudarOpcoes({ ...acoes.opcoes(), vista: v.id });
          redesenhar();
        }),
      ),
    );
  }

  function aviso(semSave: boolean): void {
    const porta = botao('', () => acoes.entrar(), 'porta-do-menu');
    porta.setAttribute('aria-label', 'Abrir a porta e entrar');
    porta.append(el('span', 'espia'), el('span', 'folha', [el('span', 'macaneta')]));
    abrir('aviso', [
      titulo('Porta Zero'),
      el('p', 'chamada', 'não abra se estiver sozinho'),
      porta,
      botao('Abrir a porta', () => acoes.entrar(), 'botao destaque'),
      nota('Este jogo tem cores fortes, imagem ondulando e sons que sobem de repente. Se você é sensível a luzes, ative "Reduzir flashes" nas opções. Use fones se puder.'),
      ...(semSave ? [nota('Seu navegador bloqueou o armazenamento: o progresso vale só até fechar a página.')] : []),
    ], '.porta-do-menu');
  }

  function principal(): void {
    const n = acoes.arquivoAtual();
    const resumo = acoes.resumo(n);
    const continuar = resumo.vazio
      ? []
      : [botao(resumo.vencido ? 'Jogar de novo' : 'Continuar', () => acoes.jogarArquivo(n), 'botao destaque'), nota(`Arquivo ${n} · ${resumo.titulo} · ${resumo.detalhe}`)];
    abrir('menu principal', [
      el('p', 'chamada', 'ele ainda está esperando'),
      titulo('Porta Zero'),
      el('nav', 'lista', [
        ...continuar,
        botao('Jogar', () => entrada(n), resumo.vazio ? 'botao destaque' : 'botao'),
        botao('Escolher andar', () => andares()),
        botao('Galeria', () => galeria(0)),
        botao('Opções', () => opcoes(() => principal())),
        botao('Créditos', () => creditos()),
      ]),
    ]);
  }

  let apagarArmadoEm = 0;

  /** Antes de entrar: a visão e o arquivo de save. */
  function entrada(escolhido: Arquivo, foco = '.cartao.marcado', confirmando = false): void {
    const resumo = acoes.resumo(escolhido);
    const arquivos = el(
      'div',
      'cartoes arquivos',
      ARQUIVOS.map((n) => {
        const r = acoes.resumo(n);
        return cartao(n === escolhido, [`Arquivo ${n}`, r.titulo, r.detalhe], `arquivo-${n}`, () => entrada(n, `.arquivo-${n}`));
      }),
    );
    const apagar = botao(
      confirmando ? 'Apagar mesmo? Clique de novo' : 'Apagar este arquivo',
      () => {
        if (!confirmando) {
          apagarArmadoEm = performance.now();
          return entrada(escolhido, '.apagar', true);
        }
        if (!confirmaApagar(apagarArmadoEm, performance.now())) return;
        acoes.apagarArquivo(escolhido);
        entrada(escolhido);
      },
      'botao apagar',
    );
    abrir(
      'menu',
      [
        titulo('Antes de entrar'),
        secao('Como você quer ver'),
        visoes(() => entrada(escolhido, `.visao-${acoes.opcoes().vista}`)),
        secao('Onde guardar'),
        arquivos,
        el('nav', 'fileira', [
          botao(resumo.vazio ? 'Começar' : resumo.vencido ? 'Jogar de novo' : 'Continuar', () => acoes.jogarArquivo(escolhido), 'botao destaque'),
          ...(resumo.vazio ? [] : [apagar]),
          botao('Configurações', () => opcoes(() => entrada(escolhido))),
          botao('Voltar', () => principal()),
        ]),
      ],
      foco,
    );
  }

  function galeria(indice: number, foco = '.proxima'): void {
    const total = FICHAS.length;
    const ficha = FICHAS[indice]!;
    acoes.verEntidade(indice);
    abrir(
      'menu bestiario',
      [
        el('p', 'chamada', ficha.andar),
        titulo(ficha.nome),
        nota(ficha.texto),
        ...(indice > 1 ? [nota('Este andar chega numa próxima atualização.')] : []),
        el('nav', 'fileira', [
          botao('Anterior', () => galeria((indice + total - 1) % total, '.anterior'), 'botao anterior'),
          botao('Próxima', () => galeria((indice + 1) % total), 'botao destaque proxima'),
          botao('Voltar', () => acoes.sair()),
        ]),
      ],
      foco,
    );
  }

  function andares(): void {
    const itens = ANDARES.map((a, i) => {
      const b = botao(`${i + 1}. ${a.disponivel ? a.nome : `${a.nome} · em breve`}`, () => acoes.escolher(a.id));
      b.disabled = !a.disponivel;
      return b;
    });
    abrir('menu', [titulo('Andares'), el('nav', 'lista duas-colunas', itens), botao('Voltar', () => principal())]);
  }

  function creditos(): void {
    abrir('menu', [
      titulo('Créditos'),
      nota('Porta Zero: ideia e direção do dono do repositório; feito em parceria com o Claude.'),
      nota('Imagens, sons e músicas são gerados pelo próprio jogo. Motor gráfico: Three.js (licença MIT).'),
      botao('Voltar', () => principal()),
    ]);
  }

  function opcoes(voltar: () => void): void {
    abrir('menu', [titulo('Configurações'), painelDeOpcoes(acoes.opcoes(), (o) => acoes.mudarOpcoes(o)), botao('Voltar', voltar)]);
  }

  function pausa(noAndar: boolean): void {
    abrir('pausa', [
      titulo('Pausa'),
      nota(
        acoes.toque()
          ? 'Joystick à esquerda anda (até a borda, corre) · arraste à direita para olhar · botões redondos: foto, lanterna, visão, agachar · ☰ diário'
          : 'WASD anda · Shift corre · C agacha · E interage · F lanterna · V troca a visão · Tab diário · botão direito + clique fotografa',
      ),
      el('nav', 'lista', [
        botao('Continuar', () => acoes.retomar()),
        botao('Configurações', () => opcoes(() => pausa(noAndar))),
        ...(noAndar ? [botao('Destravar (volta à entrada)', () => acoes.destravar()), botao('Reiniciar andar', () => acoes.reiniciar())] : []),
        botao('Sair para o menu', () => acoes.sair()),
      ]),
    ]);
  }

  function diario(d: Diario): void {
    const pistas = PISTAS.map((texto, i) => el('li', d.pistas.includes(i) ? '' : 'faltando', d.pistas.includes(i) ? texto : '· · · página em branco · · ·'));
    const fotos = d.fotos.map((url, i) => {
      const img = el('img', 'foto');
      img.src = url;
      img.alt = `Fotografia ${i + 1}`;
      return img;
    });
    const desenhos = d.desenhos.map((frase) => el('li', '', `"${frase}"`));
    abrir('diario', [
      titulo('Diário'),
      el('ul', 'pistas', pistas),
      secao('Desenhos encontrados'),
      desenhos.length ? el('ul', 'pistas', desenhos) : nota('Nenhum ainda. Há um em cada casa.'),
      secao('Fotografias'),
      el('div', 'album', fotos.length ? fotos : [nota('Nenhuma foto ainda.')]),
      nota(`Lembrança: ${d.lembranca ? 'a caixinha de música' : 'ainda não encontrada'} · O Olho: ${d.olho ? 'registrado' : 'não fotografado'}`),
      botao('Fechar', () => acoes.retomar()),
    ]);
  }

  function fim(): void {
    abrir('menu', [
      titulo('Andar 1 vencido'),
      nota('A porta de cima leva ao andar 2, Backroom, que chega na próxima atualização.'),
      botao('Voltar ao menu', () => acoes.sair()),
    ]);
  }

  return {
    aviso,
    principal,
    pausa,
    diario,
    fim,
    erro: (texto: string) => abrir('aviso', [titulo('Porta Zero'), nota(texto)]),
    fechar: () => {
      tela.className = 'tela';
      tela.replaceChildren();
    },
  };
}
