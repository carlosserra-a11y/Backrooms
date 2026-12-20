import { el } from './dom';

/** Informação durante o jogo: o mínimo possível, para não quebrar o suspense. */
export function criarHud(raiz: HTMLElement) {
  const acao = el('div', 'hud-acao');
  const mensagem = el('div', 'hud-mensagem');
  const legenda = el('div', 'hud-legenda');
  const barra = el('div', 'hud-folego-barra');
  const folego = el('div', 'hud-folego', [barra]);
  const mira = el('div', 'hud-mira', [el('span', '', '● REC'), el('span', 'hud-mira-dica', 'clique para fotografar')]);
  const flash = el('div', 'hud-flash');
  const foto = el('img', 'hud-polaroid');
  foto.alt = 'Última fotografia';
  const atalhos = el('div', 'hud-atalhos', 'Tab diário · V visão · Esc pausa');
  const miraDica = mira.querySelector('.hud-mira-dica')!;
  const painel = el('div', 'hud', [
    el('div', 'hud-ponto'),
    acao,
    mensagem,
    legenda,
    folego,
    mira,
    foto,
    flash,
    atalhos,
  ]);
  raiz.append(painel);

  let toque = false;
  let fimMensagem = 0;
  let fimLegenda = 0;
  let fimFoto = 0;
  let relogio = 0;

  const mostrar = (no: HTMLElement, visivel: boolean): void => void no.classList.toggle('visivel', visivel);

  return {
    visivel: (ver: boolean) => mostrar(painel, ver),
    /** No celular os botões na tela substituem os atalhos e o "[E]". */
    modoToque(ligado: boolean): void {
      toque = ligado;
      atalhos.hidden = ligado;
      miraDica.textContent = ligado ? 'toque no obturador' : 'clique para fotografar';
    },
    mensagem(texto: string): void {
      mensagem.textContent = texto;
      fimMensagem = relogio + 3 + texto.length * 0.045;
    },
    legenda(texto: string): void {
      legenda.textContent = `[${texto}]`;
      fimLegenda = relogio + 4;
    },
    polaroid(url: string, comFlash: boolean): void {
      foto.src = url;
      fimFoto = relogio + 3.5;
      flash.classList.remove('ativo');
      void flash.offsetWidth; // Reinicia a animação.
      if (comFlash) flash.classList.add('ativo');
    },
    limpar(): void {
      fimMensagem = fimLegenda = fimFoto = 0;
    },
    atualizar(dt: number, estado: { acao: string | null; folego: number; mirando: boolean }): void {
      relogio += dt;
      acao.textContent = estado.acao && !toque ? `[E] ${estado.acao}` : '';
      barra.style.transform = `scaleX(${estado.folego})`;
      mostrar(folego, estado.folego < 0.99);
      mostrar(mira, estado.mirando);
      mostrar(mensagem, relogio < fimMensagem);
      mostrar(legenda, relogio < fimLegenda);
      mostrar(foto, relogio < fimFoto);
    },
  };
}

export type Hud = ReturnType<typeof criarHud>;
