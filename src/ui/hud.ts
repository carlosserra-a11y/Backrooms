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
  // Fora do painel: aparece também com o resto escondido, vindo do menu. A opacidade
  // anima no compositor do navegador e segue viva mesmo num quadro demorado.
  const carregando = el('div');
  carregando.setAttribute('role', 'status');
  carregando.style.cssText =
    'position:fixed;left:0;right:0;bottom:14vh;text-align:center;letter-spacing:0.12em;pointer-events:none;opacity:0;transition:opacity 400ms';
  const pulso = carregando.animate?.([{ opacity: 0.35 }, { opacity: 0.9 }], { duration: 1100, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
  pulso?.cancel();
  raiz.append(painel, carregando);

  let toque = false;
  let fimMensagem = 0;
  let fimLegenda = 0;
  let fimFoto = 0;
  let relogio = 0;

  let textoDaAcao = '';
  let larguraDoFolego = '';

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
    /** O clarão sai na hora do clique; a imagem chega depois, em `polaroid`. */
    clarao(): void {
      flash.classList.remove('ativo');
      void flash.offsetWidth; // Reinicia a animação.
      flash.classList.add('ativo');
    },
    polaroid(url: string): void {
      foto.src = url;
      fimFoto = relogio + 3.5;
    },
    carregando(ver: boolean): void {
      if (ver) carregando.textContent = 'Abrindo a porta…';
      carregando.style.opacity = ver ? '0.8' : '0';
      if (ver) pulso?.play();
      else pulso?.cancel();
    },
    limpar(): void {
      fimMensagem = fimLegenda = fimFoto = 0;
    },
    atualizar(dt: number, estado: { acao: string | null; folego: number; mirando: boolean }): void {
      relogio += dt;
      // Reescrever o mesmo texto obriga o navegador a refazer o layout a cada quadro.
      const novaAcao = estado.acao && !toque ? `[E] ${estado.acao}` : '';
      if (novaAcao !== textoDaAcao) acao.textContent = textoDaAcao = novaAcao;
      const largura = `scaleX(${estado.folego.toFixed(3)})`;
      if (largura !== larguraDoFolego) barra.style.transform = larguraDoFolego = largura;
      mostrar(folego, estado.folego < 0.99);
      mostrar(mira, estado.mirando);
      mostrar(mensagem, relogio < fimMensagem);
      mostrar(legenda, relogio < fimLegenda);
      mostrar(foto, relogio < fimFoto);
    },
  };
}

export type Hud = ReturnType<typeof criarHud>;
