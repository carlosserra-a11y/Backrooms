import { APARENCIAS_DE_CHEFE, CORES_DO_TRAJE, hexDoTraje, nomeDoTraje, type CorDoTraje } from '../core/traje';
import { ARQUIVOS, type Arquivo, type Opcoes } from '../core/save';
import { ANDARES, andarPorId, numeroDoAndar } from '../floors/registro';
import type { PaginaDoDiario } from '../floors/tipos';
import { FICHAS } from '../app/galeria';
import { limparCodigo, TAMANHO_DO_CODIGO } from '../rede/ligacao';
import { botao, el, vizinhoNaGrade } from './dom';
import { ABA_DE_CONTROLES, painelDeOpcoes } from './opcoes';
import { confirmaApagar, type Resumo } from './resumo';

export interface AcoesDeMenu {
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
  /** Abre o modo de arrastar os botões da tela; ao terminar, volta para onde estava. */
  arrumarBotoes(aoTerminar: () => void): void;
  /** O navegador recusou gravar: o progresso não fica. */
  semSave(): boolean;
  /** Andares já vencidos em qualquer arquivo deste aparelho: cada um libera a aparência do seu chefe. */
  vencidos(): ReadonlySet<string>;
  /** Os botões na tela estão ligados (celular). */
  toque(): boolean;
  /** Este navegador sabe se ligar a outro. */
  podeDupla(): boolean;
  abrirSala(): void;
  entrarNaSala(codigo: string): void;
  sairDaSala(): void;
  comecarDupla(id: string): void;
  /** iPhone aberto no Safari: vale ensinar o ícone na Tela de Início. */
  ensinarIcone(): boolean;
}

export interface Diario extends PaginaDoDiario {
  fotos: readonly string[];
  olho: boolean;
}

const VISOES = [
  { id: 'primeira', nome: '1ª pessoa', texto: 'Pelos seus olhos. Mais medo.' },
  { id: 'terceira', nome: '3ª pessoa', texto: 'Câmera atrás de você. Dá para olhar em volta.' },
] as const;

const NOME_DO_JOGO = 'Backroom';
/** Igual à grade `.cores` do CSS. */
const COLUNAS_DE_CORES = 5;

/** Telas cheias: menus, personagem, pausa, opções, créditos, diário e fim do andar. */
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
  /** O nome do jogo, em papel de parede sob uma lâmpada cansada. */
  const letreiro = (): HTMLElement => el('h1', 'titulo letreiro', NOME_DO_JOGO);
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

  function principal(aviso?: string): void {
    const n = acoes.arquivoAtual();
    const resumo = acoes.resumo(n);
    const continuar = resumo.vazio
      ? []
      : [botao(resumo.vencido ? 'Jogar de novo' : 'Continuar', () => acoes.jogarArquivo(n), 'botao destaque'), nota(`Arquivo ${n} · ${resumo.titulo} · ${resumo.detalhe}`)];
    abrir('menu principal', [
      el('p', 'chamada', 'ele ainda está esperando'),
      letreiro(),
      ...(aviso ? [nota(aviso)] : []),
      el('nav', 'lista', [
        ...continuar,
        botao('Jogar', () => entrada(n), resumo.vazio ? 'botao destaque' : 'botao'),
        ...(acoes.podeDupla() ? [botao('Jogar em dupla', () => dupla())] : []),
        botao('Personagem', () => personagem()),
        botao('Escolher andar', () => andares()),
        botao('Galeria', () => galeria(0)),
        botao('Opções', () => opcoes(() => principal())),
        botao('Créditos', () => creditos()),
        ...(acoes.ensinarIcone() ? [botao('Tela cheia no iPhone', () => icone())] : []),
      ]),
      nota('Cores fortes, imagem ondulando e sons que sobem de repente. Sensível a luzes? Ative "Reduzir flashes" nas opções.'),
      ...(acoes.semSave() ? [nota('Seu navegador bloqueou o armazenamento: o progresso vale só até fechar a página.')] : []),
    ]);
  }

  /** Dois aparelhos, uma partida: criar a sala ou entrar com o código. */
  function dupla(aviso?: string, codigo = ''): void {
    const campo = el('input', 'codigo-campo');
    campo.type = 'text';
    campo.value = codigo;
    campo.maxLength = 12;
    campo.autocomplete = 'off';
    campo.spellcheck = false;
    campo.placeholder = 'CÓDIGO';
    campo.setAttribute('aria-label', 'Código da sala');
    campo.setAttribute('autocapitalize', 'characters');
    const dica = nota(aviso ?? 'Cada um joga no seu aparelho, celular ou computador. Um cria a sala, o outro digita o código. Melhor com os dois no mesmo Wi-Fi.');
    dica.setAttribute('role', 'status');
    const entrar = (): void => {
      const limpo = limparCodigo(campo.value);
      if (limpo.length < TAMANHO_DO_CODIGO) {
        dica.textContent = `O código tem ${TAMANHO_DO_CODIGO} letras ou números.`;
        return campo.focus();
      }
      abrir('menu', [titulo('Entrando na sala'), el('p', 'codigo', limpo), nota('Procurando o outro aparelho…'), botao('Cancelar', sairDaDupla)]);
      acoes.entrarNaSala(limpo);
    };
    campo.addEventListener('keydown', (e) => e.key === 'Enter' && entrar());
    abrir(
      'menu',
      [
        titulo('Jogar em dupla'),
        dica,
        el('nav', 'fileira', [
          botao('Criar sala', () => {
            abrir('menu', [titulo('Sua sala'), nota('Abrindo a sala…'), botao('Cancelar', sairDaDupla)]);
            acoes.abrirSala();
          }, codigo ? 'botao' : 'botao destaque'),
        ]),
        secao('Já tenho um código'),
        el('div', 'fileira', [campo, botao('Entrar', entrar, codigo ? 'botao destaque entrar-na-sala' : 'botao entrar-na-sala')]),
        nota('Os dois precisam de internet para se encontrar. Um serviço gratuito (PeerServer) só apresenta os aparelhos; o jogo vai direto de um para o outro.'),
        botao('Voltar', () => principal()),
      ],
      codigo ? '.entrar-na-sala' : 'button',
    );
  }

  function sairDaDupla(): void {
    acoes.sairDaSala();
    dupla();
  }

  /** A sala está aberta: mostra o código e espera. */
  function sala(codigo: string): void {
    const convite = `${location.origin}${location.pathname}?sala=${codigo}`;
    const dica = nota('Esperando o outro jogador entrar. Deixe esta tela aberta.');
    dica.setAttribute('role', 'status');
    const mandar = async (): Promise<void> => {
      try {
        if (navigator.share) await navigator.share({ title: NOME_DO_JOGO, text: `Entra na minha sala do Backroom. Código: ${codigo}`, url: convite });
        else {
          await navigator.clipboard.writeText(convite);
          dica.textContent = 'Convite copiado. Cole numa conversa com o outro jogador e deixe esta tela aberta.';
        }
      } catch {
        dica.textContent = `Diga o código ${codigo} ao outro jogador. Esperando ele entrar.`;
      }
    };
    abrir('menu', [
      titulo('Sua sala'),
      nota('No outro aparelho: abra o jogo, toque em "Jogar em dupla" e digite este código.'),
      el('p', 'codigo', codigo),
      dica,
      el('nav', 'fileira', [botao('Mandar convite', () => void mandar(), 'botao destaque'), botao('Cancelar', sairDaDupla)]),
    ]);
  }

  /** Os dois se acharam: quem criou a sala escolhe o andar. */
  function duplaPronta(anfitriao: boolean, emAndamento: string | null): void {
    if (!anfitriao) {
      return abrir('menu', [
        titulo('Vocês estão ligados'),
        nota('Quem criou a sala está escolhendo o andar. O jogo abre sozinho aqui.'),
        ...(acoes.toque() ? [] : [nota('Quando começar, clique na tela para olhar com o mouse.')]),
        botao('Sair da sala', sairDaDupla),
      ]);
    }
    const itens = ANDARES.filter((a) => a.disponivel).map((a) => botao(`${numeroDoAndar(a.id)}. ${a.nome}${a.id === emAndamento ? ' · continuar' : ''}`, () => acoes.comecarDupla(a.id)));
    abrir('menu', [titulo('Vocês estão ligados'), nota('Escolha o andar. O outro jogador entra junto.'), el('nav', 'lista duas-colunas', itens), botao('Sair da sala', sairDaDupla)]);
  }

  /** O Safari do iPhone não deixa página nenhuma ocupar a tela inteira; o ícone deixa. */
  function icone(): void {
    abrir('menu', [
      titulo('Tela cheia no iPhone'),
      el('ol', 'nota passos', [
        el('li', '', 'No Safari, toque em Compartilhar (o quadrado com a seta para cima). Em alguns iPhones ele fica dentro dos três pontinhos.'),
        el('li', '', 'Escolha "Adicionar à Tela de Início" e confirme.'),
        el('li', '', 'Abra o Backroom pelo ícone novo: ele abre sem barra nenhuma.'),
      ]),
      nota('O jogo do ícone guarda o progresso separado do Safari.'),
      botao('Voltar', () => principal()),
    ]);
  }

  /** Escolher a cor do traje, com o personagem no palco. `depois` abre outra tela por cima do menu ao voltar. */
  function personagem(depois?: () => void): void {
    const nome = el('p', 'cor-atual');
    nome.setAttribute('aria-live', 'polite');
    const bolas = CORES_DO_TRAJE.map((c, i) => {
      const b = botao('', () => escolher(i), 'cor');
      b.style.backgroundColor = c.cor;
      b.setAttribute('aria-label', c.nome);
      b.title = c.nome;
      // As setas só levam o foco; Enter escolhe. Assim segurar a seta não refaz o boneco sem parar.
      b.addEventListener('keydown', (e) => {
        const destino = vizinhoNaGrade(e.key, i, CORES_DO_TRAJE.length, COLUNAS_DE_CORES);
        if (destino === null) return;
        e.preventDefault();
        bolas[destino]!.focus();
      });
      return b;
    });
    const vencidos = acoes.vencidos();
    const chefes = APARENCIAS_DE_CHEFE.map((c) => {
      const livre = vencidos.has(c.andar);
      const n = numeroDoAndar(c.andar);
      const b = botao(livre ? c.nome : `??? · vença o andar ${n}`, () => vestir(c.id), 'botao chefe');
      b.disabled = !livre;
      return b;
    });
    const marcar = (): void => {
      const atual = acoes.opcoes().traje;
      nome.textContent = `Usando: ${nomeDoTraje(atual)}`;
      bolas.forEach((b, i) => b.setAttribute('aria-pressed', String(CORES_DO_TRAJE[i]!.id === atual)));
      chefes.forEach((b, i) => b.setAttribute('aria-pressed', String(APARENCIAS_DE_CHEFE[i]!.id === atual)));
    };
    const escolher = (i: number): void => vestir(CORES_DO_TRAJE[i]!.id);
    function vestir(id: CorDoTraje): void {
      if (id === acoes.opcoes().traje) return;
      acoes.mudarOpcoes({ ...acoes.opcoes(), traje: id });
      acoes.verEntidade(0);
      marcar();
    }
    marcar();
    acoes.verEntidade(0);
    const grade = el('div', 'cores', bolas);
    grade.setAttribute('role', 'group');
    grade.setAttribute('aria-label', 'Cor do traje');
    abrir(
      'menu personagem',
      [
        titulo('Personagem'),
        nota('Escolha a cor do traje de proteção.'),
        grade,
        secao('Chefes vencidos'),
        nota('Venceu a entidade e passou de andar? A aparência dela é sua. Aparece na 3ª pessoa e para quem joga em dupla com você.'),
        el('div', 'chefes', chefes),
        nome,
        botao('Voltar', () => {
          acoes.sair();
          depois?.();
        }),
      ],
      '[aria-pressed="true"]',
    );
  }

  /** A cor em uso e o atalho para trocar. */
  function traje(voltar: () => void): HTMLElement {
    const amostra = el('span', 'amostra');
    amostra.style.backgroundColor = hexDoTraje(acoes.opcoes().traje);
    return el('div', 'fileira', [
      secao('Seu traje'),
      el('span', 'traje-atual', [amostra, nomeDoTraje(acoes.opcoes().traje)]),
      botao('Trocar', () => personagem(voltar), 'botao trocar-cor'),
    ]);
  }

  let apagarArmadoEm = 0;

  /** Antes de entrar: a visão, o traje e o arquivo de save. */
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
        traje(() => entrada(escolhido, '.trocar-cor')),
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
    // A ficha 0 é o personagem; as outras seguem a ordem dos andares.
    const emBreve = indice > 0 && !ANDARES[indice - 1]?.disponivel;
    acoes.verEntidade(indice);
    abrir(
      'menu bestiario',
      [
        el('p', 'chamada', ficha.andar),
        titulo(ficha.nome),
        nota(ficha.texto),
        ...(emBreve ? [nota('Este andar chega numa próxima atualização.')] : []),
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
    const { emAndamento } = acoes.resumo(acoes.arquivoAtual());
    const itens = ANDARES.map((a, i) => {
      const situacao = !a.disponivel ? ' · em breve' : a.id === emAndamento ? ' · continuar' : '';
      const b = botao(`${i + 1}. ${a.nome}${situacao}`, () => {
        if (emAndamento && emAndamento !== a.id) trocarDeAndar(emAndamento, a.id);
        else acoes.escolher(a.id);
      });
      b.disabled = !a.disponivel;
      return b;
    });
    abrir('menu', [titulo('Andares'), el('nav', 'lista duas-colunas', itens), botao('Voltar', () => principal())]);
  }

  /** O arquivo guarda um andar por vez: entrar em outro apaga o que está no meio. */
  function trocarDeAndar(atual: string, novo: string): void {
    const nome = (id: string): string => `andar ${numeroDoAndar(id)}, ${andarPorId(id)!.nome}`;
    abrir('menu', [
      titulo('Trocar de andar?'),
      nota(`Você está no meio do ${nome(atual)}. Se entrar no ${nome(novo)}, esse progresso se perde.`),
      el('nav', 'lista', [
        botao(`Continuar no andar ${numeroDoAndar(atual)}`, () => acoes.escolher(atual), 'botao destaque'),
        botao(`Ir para o andar ${numeroDoAndar(novo)}`, () => acoes.escolher(novo)),
        botao('Voltar', () => andares()),
      ]),
    ]);
  }

  function creditos(): void {
    abrir('menu', [
      titulo('Créditos'),
      nota('Backroom: ideia e direção do dono do repositório; feito em parceria com o Claude.'),
      nota('Imagens, sons e músicas são gerados pelo próprio jogo. Motor gráfico: Three.js (licença MIT).'),
      botao('Voltar', () => principal()),
    ]);
  }

  function opcoes(voltar: () => void, aba = 0): void {
    const arrumar = (): void => acoes.arrumarBotoes(() => opcoes(voltar, ABA_DE_CONTROLES));
    abrir('menu', [titulo('Configurações'), painelDeOpcoes(acoes.opcoes(), (o) => acoes.mudarOpcoes(o), arrumar, aba), botao('Voltar', voltar)]);
  }

  let reiniciarArmadoEm = 0;

  /** `convidado`: o andar é de quem criou a sala, só ele recomeça. */
  function pausa(noAndar: boolean, convidado = false, confirmando = false): void {
    const reiniciar = botao(
      confirmando ? 'Perder o que fez no andar? Clique de novo' : 'Reiniciar andar',
      () => {
        if (!confirmando) {
          reiniciarArmadoEm = performance.now();
          return pausa(noAndar, convidado, true);
        }
        if (confirmaApagar(reiniciarArmadoEm, performance.now())) acoes.reiniciar();
      },
      'botao reiniciar',
    );
    const tela = [
      titulo('Pausa'),
      nota(
        acoes.toque()
          ? 'Joystick anda (passando da borda, corre) · arraste do outro lado para olhar · botão Correr: corre sozinho, e o joystick escolhe a direção · toque de novo para parar · botões, sensibilidade e qualidade: em Configurações'
          : 'WASD anda · Shift corre · R corre sozinho · Espaço pula · C agacha · E interage · F luz da câmera · V troca a visão · Tab diário · botão direito + clique fotografa',
      ),
      el('nav', 'lista', [
        botao('Continuar', () => acoes.retomar()),
        botao('Configurações', () => opcoes(() => pausa(noAndar, convidado))),
        ...(noAndar ? [botao('Destravar (volta à entrada)', () => acoes.destravar()), ...(convidado ? [] : [reiniciar])] : []),
        botao('Sair para o menu', () => acoes.sair()),
      ]),
    ];
    if (confirmando) abrir('pausa', tela, '.reiniciar');
    else abrir('pausa', tela);
  }

  /** A placa de vídeo reiniciou: sem isto o jogador só veria a tela parada. */
  function imagemPerdida(): void {
    abrir('menu', [
      titulo('A imagem parou'),
      nota('A placa de vídeo do aparelho reiniciou. Seu progresso está guardado.'),
      botao('Recarregar o jogo', () => location.reload(), 'botao destaque'),
    ]);
  }

  function diario(d: Diario): void {
    const pistas = d.pistas.map((texto) => el('li', texto ? '' : 'faltando', texto ?? '· · · página em branco · · ·'));
    const fotos = d.fotos.map((url, i) => {
      const img = el('img', 'foto');
      img.src = url;
      img.alt = `Fotografia ${i + 1}`;
      return img;
    });
    const achados = d.achados.frases.map((frase) => el('li', '', `"${frase}"`));
    abrir('diario', [
      titulo('Diário'),
      el('ul', 'pistas', pistas),
      secao(d.achados.titulo),
      achados.length ? el('ul', 'pistas', achados) : nota(d.achados.vazio),
      secao('Fotografias'),
      el('div', 'album', fotos.length ? fotos : [nota('Nenhuma foto ainda.')]),
      nota(`Lembrança: ${d.lembranca ?? 'ainda não encontrada'} · O Olho: ${d.olho ? 'registrado' : 'não fotografado'}`),
      botao('Fechar', () => acoes.retomar()),
    ]);
  }

  /** Venceu o último andar que existe. */
  function fim(vencido: string, premio = ''): void {
    const trancado = ANDARES.find((a) => !a.disponivel);
    abrir('menu', [
      titulo(`${vencido} vencido`),
      nota(
        trancado
          ? `A porta do andar ${numeroDoAndar(trancado.id)}, ${trancado.nome}, ainda está trancada. Ela abre numa próxima atualização.`
          : 'Não há mais portas. Por enquanto.',
      ),
      ...(premio ? [nota(premio)] : []),
      nota('Seu progresso está guardado. Para jogar um andar de novo, use "Escolher andar".'),
      botao('Voltar ao menu', () => acoes.sair()),
    ]);
  }

  return {
    principal,
    dupla,
    sala,
    duplaPronta,
    pausa,
    diario,
    fim,
    imagemPerdida,
    erro: (texto: string) => abrir('aviso', [letreiro(), nota(texto)]),
    fechar: () => {
      tela.className = 'tela';
      tela.replaceChildren();
    },
  };
}
