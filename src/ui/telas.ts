import type { Opcoes } from '../core/save';
import { ANDARES } from '../floors/registro';
import { PISTAS } from '../textos';
import { botao, el } from './dom';
import { painelDeOpcoes } from './opcoes';

export interface AcoesDeMenu {
  entrar(): void;
  continuar(): void;
  novoJogo(): void;
  escolher(id: string): void;
  retomar(): void;
  destravar(): void;
  reiniciar(): void;
  sair(): void;
  opcoes(): Opcoes;
  mudarOpcoes(o: Opcoes): void;
}

export interface Diario {
  pistas: readonly number[];
  fotos: readonly string[];
  olho: boolean;
  lembranca: boolean;
}

/** Telas cheias: aviso, menus, pausa, opções, créditos, diário e fim do andar. */
export function criarTelas(raiz: HTMLElement, acoes: AcoesDeMenu) {
  const tela = el('div', 'tela');
  raiz.append(tela);

  const abrir = (classe: string, filhos: Node[]): void => {
    tela.className = `tela visivel ${classe}`;
    tela.replaceChildren(el('div', 'quadro', filhos));
    tela.querySelector('button')?.focus();
  };
  const titulo = (texto: string): HTMLElement => el('h1', 'titulo', texto);
  const nota = (texto: string): HTMLElement => el('p', 'nota', texto);

  function aviso(semSave: boolean): void {
    abrir('aviso', [
      titulo('Porta Zero'),
      nota('Este jogo tem cores fortes, imagem ondulando e sons que sobem de repente. Se você é sensível a luzes, ative "Reduzir flashes" nas opções. Use fones se puder.'),
      ...(semSave ? [nota('Seu navegador bloqueou o armazenamento: o progresso vale só até fechar a página.')] : []),
      botao('Clique para entrar', () => acoes.entrar()),
    ]);
  }

  function principal(temProgresso: boolean): void {
    let confirmando = false;
    const novo = botao('Novo jogo', () => {
      if (temProgresso && !confirmando) {
        confirmando = true;
        novo.textContent = 'Apagar o progresso? Clique de novo';
      } else acoes.novoJogo();
    });
    abrir('menu', [
      titulo('Porta Zero'),
      el('nav', 'lista', [
        ...(temProgresso ? [botao('Continuar', () => acoes.continuar())] : []),
        novo,
        botao('Escolher andar', () => andares(temProgresso)),
        botao('Opções', () => opcoes(() => principal(temProgresso))),
        botao('Créditos', () => creditos(temProgresso)),
      ]),
    ]);
  }

  function andares(temProgresso: boolean): void {
    const itens = ANDARES.map((a, i) => {
      const b = botao(`${i + 1}. ${a.disponivel ? a.nome : `${a.nome} · em breve`}`, () => acoes.escolher(a.id));
      b.disabled = !a.disponivel;
      return b;
    });
    abrir('menu', [titulo('Andares'), el('nav', 'lista duas-colunas', itens), botao('Voltar', () => principal(temProgresso))]);
  }

  function creditos(temProgresso: boolean): void {
    abrir('menu', [
      titulo('Créditos'),
      nota('Porta Zero: ideia e direção do dono do repositório; feito em parceria com o Claude.'),
      nota('Imagens, sons e músicas são gerados pelo próprio jogo. Motor gráfico: Three.js (licença MIT).'),
      botao('Voltar', () => principal(temProgresso)),
    ]);
  }

  function opcoes(voltar: () => void): void {
    abrir('menu', [titulo('Opções'), painelDeOpcoes(acoes.opcoes(), (o) => acoes.mudarOpcoes(o)), botao('Voltar', voltar)]);
  }

  function pausa(noAndar: boolean): void {
    abrir('pausa', [
      titulo('Pausa'),
      nota('WASD anda · Shift corre · C agacha · E interage · F lanterna · V troca a visão · Tab diário · botão direito + clique fotografa'),
      el('nav', 'lista', [
        botao('Continuar', () => acoes.retomar()),
        botao('Opções', () => opcoes(() => pausa(noAndar))),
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
    abrir('diario', [
      titulo('Diário'),
      el('ul', 'pistas', pistas),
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
