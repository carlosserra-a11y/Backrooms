import type { Objetivo } from '../floors/tipos';
import { el } from './dom';

/** Linha do objetivo já medida: `giro` em radianos (0 = à frente, positivo = à direita). */
export interface Rumo {
  giro: number;
  metros: number;
}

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
  const atalhos = el('div', 'hud-atalhos', 'Espaço pula · C agacha · Tab diário · V visão · F luz · Esc pausa');
  const tituloDoObjetivo = el('div', 'hud-objetivo-titulo');
  const linhasDoObjetivo = el('div');
  const periodo = el('span', 'hud-hora-nome');
  const falta = el('span', 'hud-hora-falta');
  const hora = el('div', 'hud-hora', [periodo, falta]);
  const setaDele = el('span', 'hud-objetivo-seta', '↑');
  const nomeDele = el('span');
  const metrosDele = el('span', 'hud-objetivo-metros');
  const linhaDele = el('div', 'hud-objetivo-linha hud-parceiro', [setaDele, nomeDele, metrosDele]);
  linhaDele.hidden = true;
  const objetivo = el('div', 'hud-objetivo', [hora, tituloDoObjetivo, linhasDoObjetivo, linhaDele]);
  const semLuz = el('div', 'hud-sem-luz');
  // Duas pálpebras por cima de tudo: fecham quando o sono pega.
  const palpebras = [el('div', 'hud-palpebra de-cima'), el('div', 'hud-palpebra de-baixo')];
  const sono = el('div', 'hud-sono', palpebras);
  sono.hidden = true;
  const miraDica = mira.querySelector('.hud-mira-dica')!;
  const painel = el('div', 'hud', [
    sono,
    el('div', 'hud-ponto'),
    acao,
    mensagem,
    legenda,
    folego,
    mira,
    foto,
    flash,
    atalhos,
    objetivo,
    semLuz,
  ]);
  const numeroDoCapitulo = el('span');
  const nomeDoCapitulo = el('strong');
  const capitulo = el('div', 'hud-capitulo', [numeroDoCapitulo, nomeDoCapitulo]);
  painel.append(capitulo);
  raiz.append(painel);

  let toque = false;
  let fimMensagem = 0;
  let fimLegenda = 0;
  let fimFoto = 0;
  let relogio = 0;

  let sonoAntes = 0;
  let textoDaAcao = '';
  let larguraDoFolego = '';
  let textoDoObjetivo = '';
  let textoDaHora = '';
  let setas: { seta: HTMLElement; metros: HTMLElement }[] = [];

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
    /** O objetivo à vista, com seta e distância em cada linha que tem lugar. */
    objetivo(o: Objetivo | null, rumos: readonly (Rumo | null)[]): void {
      mostrar(objetivo, o !== null);
      if (!o) return;
      const novo = [o.titulo, ...o.linhas.map((l) => l.texto)].join('|');
      if (novo !== textoDoObjetivo) {
        textoDoObjetivo = novo;
        tituloDoObjetivo.textContent = o.titulo;
        setas = o.linhas.map(() => ({ seta: el('span', 'hud-objetivo-seta', '↑'), metros: el('span', 'hud-objetivo-metros') }));
        linhasDoObjetivo.replaceChildren(...o.linhas.map((l, i) => el('div', 'hud-objetivo-linha', [setas[i]!.seta, el('span', '', l.texto), setas[i]!.metros])));
      }
      rumos.forEach((rumo, i) => {
        const linha = setas[i];
        if (!linha) return;
        linha.seta.style.visibility = rumo ? 'visible' : 'hidden';
        if (!rumo) return;
        linha.seta.style.transform = `rotate(${Math.round((rumo.giro * 180) / Math.PI)}deg)`;
        const metros = `${Math.round(rumo.metros)} m`;
        if (linha.metros.textContent !== metros) linha.metros.textContent = metros;
      });
    },
    /** O relógio do andar: o período do dia e quanto falta. `pouco`: a reta final. */
    hora(nome: string, resta: string, pouco: boolean): void {
      const texto = `${nome}|${resta}`;
      if (texto === textoDaHora) return;
      textoDaHora = texto;
      periodo.textContent = pouco ? 'Ele está mais forte' : nome;
      falta.textContent = resta;
      hora.classList.toggle('pouco', pouco);
    },
    /** Em dupla: para que lado está o outro jogador. */
    parceiro(r: (Rumo & { parado: boolean }) | null): void {
      linhaDele.hidden = r === null;
      if (!r) return;
      setaDele.style.transform = `rotate(${Math.round((r.giro * 180) / Math.PI)}deg)`;
      const nome = r.parado ? 'Seu parceiro (parado)' : 'Seu parceiro';
      if (nomeDele.textContent !== nome) nomeDele.textContent = nome;
      const metros = `${Math.round(r.metros)} m`;
      if (metrosDele.textContent !== metros) metrosDele.textContent = metros;
    },
    /** Lembrete de quem apagou a luz no escuro. */
    semLuz(ver: boolean): void {
      if (ver) semLuz.textContent = toque ? 'Toque na lanterna para acender a luz da câmera' : '[F] Acender a luz da câmera';
      mostrar(semLuz, ver);
    },
    /** O nome do andar, grande, por uns segundos ao chegar. */
    capitulo(numero: string, nome: string): void {
      numeroDoCapitulo.textContent = numero;
      nomeDoCapitulo.textContent = nome;
      capitulo.classList.remove('ativo');
      void capitulo.offsetWidth; // Reinicia a animação.
      capitulo.classList.add('ativo');
    },
    limpar(): void {
      fimMensagem = fimLegenda = fimFoto = 0;
    },
    atualizar(dt: number, estado: { acao: string | null; /** O que o pulo faria agora, se não for um pulo comum. */ pulo: string | null; folego: number; mirando: boolean; /** De 0 (desperto) a 1 (dormiu). */ sono: number }): void {
      relogio += dt;
      // Reescrever o mesmo texto obriga o navegador a refazer o layout a cada quadro.
      const novaAcao = toque ? '' : [estado.acao && `[E] ${estado.acao}`, estado.pulo && `[Espaço] ${estado.pulo}`].filter(Boolean).join('   ');
      if (novaAcao !== textoDaAcao) acao.textContent = textoDaAcao = novaAcao;
      const largura = `scaleX(${estado.folego.toFixed(3)})`;
      if (largura !== larguraDoFolego) barra.style.transform = larguraDoFolego = largura;
      const fecha = estado.sono < 0.02 ? 0 : estado.sono;
      if (Math.abs(fecha - sonoAntes) > 0.004 || (fecha === 0 && sonoAntes)) {
        sonoAntes = fecha;
        sono.hidden = fecha === 0;
        // No começo quase não se nota; no fim sobra uma fresta.
        const quanto = fecha ** 1.35;
        palpebras.forEach((p, i) => (p.style.transform = `translateY(${(i ? 1 : -1) * (100 - quanto * 100)}%)`));
        sono.style.opacity = String(Math.min(1, 0.35 + fecha * 1.3));
      }
      mostrar(folego, estado.folego < 0.99);
      mostrar(mira, estado.mirando);
      mostrar(mensagem, relogio < fimMensagem);
      mostrar(legenda, relogio < fimLegenda);
      mostrar(foto, relogio < fimFoto);
    },
  };
}

export type Hud = ReturnType<typeof criarHud>;
