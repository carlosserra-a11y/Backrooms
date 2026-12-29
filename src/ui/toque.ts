import type { Comando, Entrada } from '../core/entrada';
import { medidas, noPalco } from '../core/palco';
import { LUGAR_MOVEL, type LugaresDosBotoes, type NomeDoBotao } from '../core/save';
import { limitar } from '../core/math';
import { vetorDoJoystick } from '../core/toque';
import { el } from './dom';

/** Raio do joystick em pixels (antes do ajuste de tamanho). */
const RAIO = 54;
/** O dedo anda menos que o mouse: a mesma arrastada vira mais. */
const GIRO_DO_DEDO = 1.9;
/** A parte esquerda da tela é do joystick; a direita, da visão. */
const DIVISAO = 0.45;

export interface EstadoDoToque {
  /** O pulo, agora, passa por cima de algo ou por uma janela: o botão acende. */
  passagem: boolean;
  acao: string | null;
  temCamera: boolean;
  lanterna: boolean;
  terceira: boolean;
}

interface Dedo {
  tipo: 'joystick' | 'olhar';
  x: number;
  y: number;
  origemX: number;
  origemY: number;
}

/**
 * Controles na tela para celular: joystick flutuante à esquerda, arrastar à
 * direita para olhar, corrida solta, e os botões no arco do polegar. Tudo vira as mesmas ordens do teclado.
 */
export function criarToque(raiz: HTMLElement, entrada: Entrada) {
  const zona = el('div', 'toque-zona');
  const base = el('div', 'joy-base', [el('div', 'joy-botao')]);
  const botaoJoy = base.firstElementChild as HTMLElement;
  const rotuloDaAcao = el('span', 'toque-rotulo');
  const interagir = el('button', 'toque-botao toque-interagir', [el('span', 'toque-icone icone-mao'), rotuloDaAcao]);

  const dedos = new Map<number, Dedo>();
  let agachado = false;
  let corria = false;
  let tamanho = 1;

  /** `icone`: um dos desenhos `.icone-*` do CSS. `legenda`: a palavra embaixo, só nos botões grandes. */
  function botao(icone: string, nome: string, classe: string, aoTocar: () => void, legenda = ''): HTMLButtonElement {
    const b = el('button', `toque-botao ${classe}`, [el('span', `toque-icone icone-${icone}`), ...(legenda ? [el('span', 'toque-legenda', legenda)] : [])]);
    b.type = 'button';
    b.setAttribute('aria-label', nome);
    // pointerdown responde na hora; "click" espera o atraso do toque.
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      aoTocar();
    });
    return b;
  }
  const ordem = (c: Comando) => () => entrada.comandar(c);

  const foto = botao('foto', 'Fotografar', 'toque-foto', ordem('foto'));
  const lanterna = botao('luz', 'Lanterna', 'toque-lanterna', ordem('lanterna'));
  const vista = botao('olho', 'Trocar visão', 'toque-vista', ordem('vista'));
  const agachar = botao('agachar', 'Agachar', 'toque-agachar', () => mudarAgachar(!agachado), 'Agachar');
  /** Um toque e o personagem corre sozinho; a visão e o joystick continuam guiando. Outro toque para. */
  const correr = botao('correr', 'Correr sozinho', 'toque-correr', () => entrada.soltarCorrida(!entrada.corridaSolta), 'Correr');
  function mudarAgachar(novo: boolean): void {
    agachado = novo;
    entrada.definirAgachar(novo);
    agachar.setAttribute('aria-pressed', String(novo));
  }
  // Agachado, o pulo primeiro levanta: um toque só resolve.
  const pular = botao(
    'pular',
    'Pular',
    'toque-pular',
    () => {
      if (agachado) mudarAgachar(false);
      entrada.definirPular(true);
    },
    'Pular',
  );
  for (const fim of ['pointerup', 'pointercancel', 'pointerleave'] as const) pular.addEventListener(fim, () => entrada.definirPular(false));
  // Ao perder o foco a entrada solta tudo: o botão precisa acompanhar.
  window.addEventListener('blur', () => mudarAgachar(false));
  agachar.setAttribute('aria-pressed', 'false');
  const diario = botao('diario', 'Diário', 'toque-diario', ordem('diario'));
  const pausa = botao('pausa', 'Pausar', 'toque-pausa', ordem('pausa'));
  interagir.type = 'button';
  interagir.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    entrada.comandar('interagir');
  });
  interagir.hidden = true;

  const topo = el('div', 'toque-topo', [vista, diario, pausa]);
  const painel = el('div', 'toque', [zona, base, correr, interagir, lanterna, foto, agachar, pular, topo]);
  raiz.append(painel);

  /** O que a pessoa pode pôr em outro lugar da tela. */
  const moveis: Record<NomeDoBotao, HTMLElement> = { joystick: base, correr, pular, agachar, foto, lanterna, interagir, topo };
  let lugares: LugaresDosBotoes = {};
  let sensibilidade = 1;
  let editando = false;
  let movendo: { nome: NomeDoBotao; dedo: number } | null = null;

  function colocar(): void {
    for (const nome of LUGAR_MOVEL) {
      const { style } = moveis[nome];
      const lugar = lugares[nome];
      const [x, y] = lugar ? lugar.map((n) => `${(n * 100).toFixed(2)}%`) : ['', ''];
      if (nome === 'joystick') {
        if (lugar) {
          style.setProperty('--rx', x!);
          style.setProperty('--ry', y!);
        } else {
          style.removeProperty('--rx');
          style.removeProperty('--ry');
        }
        continue;
      }
      Object.assign(style, { left: x, top: y, right: lugar ? 'auto' : '', bottom: lugar ? 'auto' : '', translate: lugar ? '-50% -50%' : '' });
    }
  }

  // No modo de arrumar, o painel ouve antes de todos: nenhum botão age, só muda de lugar.
  painel.addEventListener(
    'pointerdown',
    (e) => {
      if (!editando) return;
      const alvo = e.target as HTMLElement;
      const nome = LUGAR_MOVEL.find((n) => moveis[n].contains(alvo));
      if (!nome) return;
      e.preventDefault();
      e.stopPropagation();
      movendo = { nome, dedo: e.pointerId };
      painel.setPointerCapture(e.pointerId);
      moveis[nome].classList.add('movendo');
    },
    true,
  );
  painel.addEventListener('pointermove', (e) => {
    if (!movendo || movendo.dedo !== e.pointerId) return;
    const { x, y } = noPalco(e);
    const { largura, altura } = medidas();
    const caixa = moveis[movendo.nome];
    // offset*: as medidas de dentro do palco, que não mudam com ele virado.
    const [mx, my] = [Math.min(0.45, caixa.offsetWidth / 2 / largura), Math.min(0.45, caixa.offsetHeight / 2 / altura)];
    lugares = { ...lugares, [movendo.nome]: [limitar(x / largura, mx, 1 - mx), limitar(y / altura, my, 1 - my)] };
    colocar();
  });
  const largar = (e: PointerEvent): void => {
    if (!movendo || movendo.dedo !== e.pointerId) return;
    moveis[movendo.nome].classList.remove('movendo');
    movendo = null;
  };
  painel.addEventListener('pointerup', largar);
  painel.addEventListener('pointercancel', largar);
  const raio = (): number => RAIO * tamanho;

  function posicionarJoystick(x: number, y: number): void {
    base.style.setProperty('--x', `${x}px`);
    base.style.setProperty('--y', `${y}px`);
  }

  function moverJoystick(dedo: Dedo): void {
    const dx = dedo.x - dedo.origemX;
    const dy = dedo.y - dedo.origemY;
    const comprimento = Math.hypot(dx, dy) || 1;
    const alcance = Math.min(comprimento, raio());
    botaoJoy.style.transform = `translate(${(dx / comprimento) * alcance}px, ${(dy / comprimento) * alcance}px)`;
    const v = vetorDoJoystick(dx, dy, raio());
    base.classList.toggle('correndo', v.correr);
    entrada.definirMovimento(v);
  }

  function soltarJoystick(): void {
    base.classList.remove('ativo', 'correndo');
    botaoJoy.style.transform = '';
    base.style.removeProperty('--x');
    base.style.removeProperty('--y');
    entrada.definirMovimento({ frente: 0, lado: 0, correr: false });
  }

  zona.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (editando) return;
    zona.setPointerCapture(e.pointerId);
    const joystickLivre = ![...dedos.values()].some((d) => d.tipo === 'joystick');
    const { x, y } = noPalco(e);
    // O joystick vale do lado em que ele descansa: canhoto pode levá-lo para a direita.
    const { largura } = medidas();
    const doJoystick = (lugares.joystick?.[0] ?? 0) < 0.5 ? x < largura * DIVISAO : x > largura * (1 - DIVISAO);
    const dedo: Dedo = {
      tipo: doJoystick && joystickLivre ? 'joystick' : 'olhar',
      x,
      y,
      origemX: x,
      origemY: y,
    };
    dedos.set(e.pointerId, dedo);
    if (dedo.tipo === 'joystick') {
      posicionarJoystick(x, y);
      base.classList.add('ativo');
    }
  });

  zona.addEventListener('pointermove', (e) => {
    const dedo = dedos.get(e.pointerId);
    if (!dedo) return;
    e.preventDefault();
    const { x, y } = noPalco(e);
    if (dedo.tipo === 'olhar') entrada.girar((x - dedo.x) * GIRO_DO_DEDO * sensibilidade, (y - dedo.y) * GIRO_DO_DEDO * sensibilidade);
    dedo.x = x;
    dedo.y = y;
    if (dedo.tipo === 'joystick') moverJoystick(dedo);
  });

  const soltar = (e: PointerEvent): void => {
    const dedo = dedos.get(e.pointerId);
    if (!dedo) return;
    dedos.delete(e.pointerId);
    if (dedo.tipo === 'joystick') soltarJoystick();
  };
  zona.addEventListener('pointerup', soltar);
  zona.addEventListener('pointercancel', soltar);

  // Sem isto o navegador puxa a página, dá zoom e abre menu de segurar.
  painel.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  painel.addEventListener('contextmenu', (e) => e.preventDefault());

  function soltarTudo(): void {
    dedos.clear();
    soltarJoystick();
    agachado = false;
    entrada.soltarCorrida(false);
    entrada.definirAgachar(false);
    entrada.definirPular(false);
    agachar.setAttribute('aria-pressed', 'false');
  }

  return {
    mostrar(ver: boolean): void {
      painel.classList.toggle('visivel', ver);
      if (!ver) soltarTudo();
    },
    /** Quanto a visão vira por arrastada, em relação ao mouse. */
    definirSensibilidade: (n: number) => void (sensibilidade = n),
    definirLugares(novos: LugaresDosBotoes): void {
      if (editando) return;
      lugares = novos;
      colocar();
    },
    /** Mostra todos os botões soltos na tela para arrastar. `aoTerminar` recebe os lugares novos. */
    arrumar(aoTerminar: (novos: LugaresDosBotoes) => void): void {
      if (editando) return;
      soltarTudo();
      editando = true;
      const eram = [interagir.hidden, foto.hidden] as const;
      interagir.hidden = foto.hidden = false;
      rotuloDaAcao.textContent = 'Usar';
      const acao = (texto: string, fazer: () => void, classe = 'botao'): HTMLElement => {
        const b = el('button', classe, texto);
        b.type = 'button';
        b.addEventListener('click', fazer);
        return b;
      };
      const fim = (): void => {
        editando = false;
        movendo = null;
        painel.classList.remove('arrumando');
        barra.remove();
        [interagir.hidden, foto.hidden] = eram;
        aoTerminar(lugares);
      };
      const barra = el('div', 'arrumar-barra', [
        el('p', '', 'Arraste cada botão para onde quiser. O analógico também: do lado em que ele ficar, ele vale.'),
        el('div', 'fileira', [
          acao('Pronto', fim, 'botao destaque'),
          acao('Voltar ao padrão', () => {
            lugares = {};
            colocar();
          }),
        ]),
      ]);
      painel.append(barra);
      painel.classList.add('arrumando');
    },
    /** 0,7 a 1,5: escala dos botões e do joystick. */
    definirTamanho(escala: number): void {
      tamanho = escala;
      painel.style.setProperty('--escala', String(escala));
    },
    atualizar(estado: EstadoDoToque): void {
      if (editando) return;
      interagir.hidden = estado.acao === null;
      if (estado.acao !== null) rotuloDaAcao.textContent = estado.acao;
      foto.hidden = !estado.temCamera;
      if (corria !== entrada.corridaSolta) correr.setAttribute('aria-pressed', String((corria = entrada.corridaSolta)));
      pular.classList.toggle('ligada', estado.passagem);
      lanterna.classList.toggle('ligada', estado.lanterna);
      vista.classList.toggle('ligada', estado.terceira);
    },
  };
}

export type Toque = ReturnType<typeof criarToque>;
