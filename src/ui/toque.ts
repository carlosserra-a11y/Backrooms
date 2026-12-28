import type { Comando, Entrada } from '../core/entrada';
import { medidas, noPalco } from '../core/palco';
import { vetorDoJoystick } from '../core/toque';
import { el } from './dom';

/** Raio do joystick em pixels (antes do ajuste de tamanho). */
const RAIO = 54;
/** O dedo anda menos que o mouse: a mesma arrastada vira mais. */
const GIRO_DO_DEDO = 1.9;
/** A parte esquerda da tela é do joystick; a direita, da visão. */
const DIVISAO = 0.45;

export interface EstadoDoToque {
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
  /** Um toque e o personagem corre sozinho; a tela inteira passa a guiar. Outro toque, ou o joystick para trás, para. */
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
    zona.setPointerCapture(e.pointerId);
    const joystickLivre = ![...dedos.values()].some((d) => d.tipo === 'joystick');
    const { x, y } = noPalco(e);
    // Correndo sozinho não há o que fazer com o joystick: qualquer dedo guia.
    const naEsquerda = x < medidas().largura * DIVISAO && !entrada.corridaSolta;
    const dedo: Dedo = {
      tipo: naEsquerda && joystickLivre ? 'joystick' : 'olhar',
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
    if (dedo.tipo === 'olhar') entrada.girar((x - dedo.x) * GIRO_DO_DEDO, (y - dedo.y) * GIRO_DO_DEDO);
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
    /** 0,7 a 1,5: escala dos botões e do joystick. */
    definirTamanho(escala: number): void {
      tamanho = escala;
      painel.style.setProperty('--escala', String(escala));
    },
    atualizar(estado: EstadoDoToque): void {
      interagir.hidden = estado.acao === null;
      if (estado.acao !== null) rotuloDaAcao.textContent = estado.acao;
      foto.hidden = !estado.temCamera;
      if (corria !== entrada.corridaSolta) correr.setAttribute('aria-pressed', String((corria = entrada.corridaSolta)));
      lanterna.classList.toggle('ligada', estado.lanterna);
      vista.classList.toggle('ligada', estado.terceira);
    },
  };
}

export type Toque = ReturnType<typeof criarToque>;
