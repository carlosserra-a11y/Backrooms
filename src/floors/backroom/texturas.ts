import * as THREE from 'three';
import { criarRng } from '../../core/rng';
import { textura } from '../../render/texturas';
import type { Recado } from './recados';

type Pincel = CanvasRenderingContext2D;
/** Pedaço de um atlas, em pixels: x, y, largura, altura (origem no canto de cima). */
export type Recorte = readonly [number, number, number, number];

export const SETORES = ['NOROESTE', 'SUL', 'NORDESTE'] as const;
const A_MAO = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';

/** Plano que mostra só um pedaço do atlas: muitos cartazes, uma malha só. */
export function recortar(l: number, a: number, r: Recorte, atlas: readonly [number, number]): THREE.PlaneGeometry {
  const g = new THREE.PlaneGeometry(l, a);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (r[0] + uv.getX(i) * r[2]) / atlas[0], 1 - (r[1] + (1 - uv.getY(i)) * r[3]) / atlas[1]);
  }
  return g;
}

/** Letra por letra, cada uma um pouco torta: parece gente com pressa. */
function escreverAMao(g: Pincel, texto: string, x: number, y: number, tamanho: number, rng: () => number): void {
  g.font = `bold ${tamanho}px ${A_MAO}`;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  let onde = x;
  for (const letra of texto) {
    g.save();
    g.translate(onde, y + (rng() - 0.5) * tamanho * 0.16);
    g.rotate((rng() - 0.5) * 0.16);
    g.fillText(letra, 0, 0);
    g.restore();
    onde += g.measureText(letra).width;
  }
}

function quebrar(g: Pincel, texto: string, largura: number): string[] {
  const linhas: string[] = [];
  for (const trecho of texto.split('\n')) {
    let linha = '';
    for (const palavra of trecho.split(' ')) {
      const junta = linha ? `${linha} ${palavra}` : palavra;
      if (linha && g.measureText(junta).width > largura) {
        linhas.push(linha);
        linha = palavra;
      } else linha = junta;
    }
    linhas.push(linha);
  }
  return linhas;
}

const CELULA = [512, 256] as const;

/** Todos os recados numa imagem só, em duas colunas. */
export function atlasDeRecados(recados: readonly Recado[]) {
  const linhas = Math.max(1, Math.ceil(recados.length / 2));
  const tamanho = [CELULA[0] * 2, CELULA[1] * linhas] as const;
  const recorte = (i: number): Recorte => [(i % 2) * CELULA[0], Math.floor(i / 2) * CELULA[1], CELULA[0], CELULA[1]];
  const mapa = textura(tamanho[0], tamanho[1], (g) => {
    recados.forEach((recado, i) => {
      const [x, y, l, a] = recorte(i);
      const rng = criarRng(500 + i);
      let corpo = 60;
      let partes: string[] = [];
      // Diminui a letra até o texto caber no pedaço dele.
      for (; corpo > 18; corpo -= 4) {
        g.font = `bold ${corpo}px ${A_MAO}`;
        partes = quebrar(g, recado.texto, l - 60);
        const larga = Math.max(...partes.map((p) => g.measureText(p).width));
        if (partes.length * corpo * 1.2 < a - 24 && larga < l - 40) break;
      }
      g.fillStyle = i % 3 === 2 ? '#5c1510' : '#24170d';
      const alto = corpo * 1.2;
      partes.forEach((parte, n) => {
        g.font = `bold ${corpo}px ${A_MAO}`;
        const inicio = x + (l - g.measureText(parte).width) / 2;
        const meio = y + a / 2 + (n - (partes.length - 1) / 2) * alto;
        // Duas passadas de caneta.
        escreverAMao(g, parte, inicio, meio, corpo, rng);
        g.globalAlpha = 0.4;
        escreverAMao(g, parte, inicio + 1.5, meio + 1, corpo, rng);
        g.globalAlpha = 1;
      });
    });
  });
  return { mapa, tamanho, recorte };
}

export const PLACAS = {
  tamanho: [1024, 512],
  setor: (i: number): Recorte => [i * 256, 0, 256, 256],
  saida: [768, 0, 256, 96],
  chave: [768, 96, 128, 256],
  etiqueta: [0, 256, 192, 256],
  /** Um ponto escuro, para o barbante da etiqueta. */
  escuro: [204, 268, 4, 4],
} as const;

/** Placas dos disjuntores, posição da alavanca, SAÍDA e a etiqueta da Lembrança. */
export const atlasDePlacas = () =>
  textura(PLACAS.tamanho[0], PLACAS.tamanho[1], (g) => {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    SETORES.forEach((nome, i) => {
      const x = i * 256;
      g.fillStyle = '#e3d8b4';
      g.fillRect(x, 0, 256, 256);
      g.strokeStyle = '#1d1a14';
      g.lineWidth = 8;
      g.strokeRect(x + 10, 10, 236, 236);
      g.fillStyle = '#1d1a14';
      g.font = 'bold 168px Arial';
      g.fillText(String(i + 1), x + 128, 104);
      g.fillRect(x + 14, 184, 228, 58);
      g.fillStyle = '#f2e9c8';
      g.font = 'bold 38px Arial';
      g.fillText(nome, x + 128, 214, 212);
    });

    g.fillStyle = '#23573d';
    g.fillRect(768, 0, 256, 96);
    g.fillStyle = '#eef4e4';
    g.font = 'bold 66px Arial';
    g.fillText('SAÍDA', 896, 52, 230);

    g.fillStyle = '#d8d2bd';
    g.fillRect(768, 96, 128, 256);
    g.fillStyle = '#1d1a14';
    g.font = 'bold 22px Arial';
    g.fillText('LIGADO', 832, 168, 116);
    g.fillText('DESLIGADO', 832, 282, 116);
    g.font = 'bold 40px Arial';
    g.fillText('▲', 832, 130);
    g.fillText('▼', 832, 322);
    g.fillRect(780, 222, 104, 4);

    g.fillStyle = '#efe3bd';
    g.fillRect(0, 256, 192, 256);
    g.strokeStyle = '#a3271f';
    g.lineWidth = 7;
    g.strokeRect(9, 265, 174, 238);
    g.fillStyle = '#2a2118';
    g.beginPath();
    g.arc(96, 288, 9, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#a3271f';
    g.font = 'bold 29px Arial';
    g.fillText('LIQUIDAÇÃO', 96, 330, 156);
    g.fillStyle = '#2a2118';
    g.font = 'bold 50px Arial';
    g.fillText('R$ 19,90', 96, 392, 158);
    g.font = '22px Arial';
    g.fillText('sem devolução', 96, 450, 156);
    g.fillRect(200, 264, 12, 12);
  });

const [LT, AT] = [512, 384];
/** Onde o cursor pisca na tela, em pixels. */
export const CURSOR = { x: 62, y: 352, l: 16, a: 24, tela: [LT, AT] } as const;

/** A tela verde do monitor. Só é redesenhada quando `desenhar` é chamado. */
export function telaDoMonitor() {
  const mapa = textura(LT, AT, () => {});
  const g = (mapa.image as HTMLCanvasElement).getContext('2d')!;
  const [verde, claro, fraco] = ['#5dff8f', '#d3ffdd', '#2b9a53'];

  function linha(setor: number, hora: string | null, feito: boolean): void {
    const y = 134 + setor * 60;
    g.fillStyle = feito ? fraco : hora ? claro : verde;
    g.textAlign = 'left';
    g.font = 'bold 44px "Courier New", monospace';
    g.fillText(`${setor + 1} ${SETORES[setor]}`, 28, y, 280);
    // O estado vai escrito: nada depende só da cor.
    g.textAlign = 'right';
    g.font = `bold ${feito ? 24 : 40}px "Courier New", monospace`;
    g.fillText(feito ? 'DESLIGADO' : (hora ?? '--h--'), LT - 28, y);
    if (feito) g.fillRect(28, y - 2, 262, 4);
  }

  return {
    mapa,
    /** `horas`: a de cada disjuntor, ou null se o relógio ainda não foi visto. */
    desenhar(horas: readonly (string | null)[], apagados: readonly boolean[], resolvido: boolean): void {
      g.fillStyle = '#03130a';
      g.fillRect(0, 0, LT, AT);
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.fillStyle = verde;
      g.font = 'bold 27px "Courier New", monospace';
      g.fillText('RELÓGIOS PARADOS. DESLIGUE', 24, 32);
      g.fillText('DO MAIS CEDO AO MAIS TARDE', 24, 62);
      g.fillRect(24, 84, LT - 48, 2);
      horas.forEach((hora, setor) => linha(setor, hora, apagados[setor] === true));
      g.fillStyle = verde;
      g.textAlign = 'left';
      g.font = 'bold 26px "Courier New", monospace';
      g.fillText(resolvido ? 'SEM CARGA. SAÍDA ABERTA.' : `DESLIGADOS: ${apagados.filter(Boolean).length} DE 3`, 24, 318);
      g.fillText('>', 28, 352);
      g.fillStyle = 'rgba(0,0,0,0.3)';
      for (let y = 0; y < AT; y += 4) g.fillRect(0, y, LT, 1.5);
      const canto = g.createRadialGradient(LT / 2, AT / 2, AT * 0.4, LT / 2, AT / 2, LT * 0.64);
      canto.addColorStop(0, 'rgba(0,0,0,0)');
      canto.addColorStop(1, 'rgba(0,0,0,0.6)');
      g.fillStyle = canto;
      g.fillRect(0, 0, LT, AT);
      mapa.needsUpdate = true;
    },
  };
}

/** Luz que escapa por baixo da porta: forte na soleira, some pelo carpete. */
export const luzNoChao = () =>
  textura(64, 64, (g, w, h) => {
    for (let y = 0; y < h; y++) {
      const forca = (y / h) ** 2.2;
      const faixa = g.createLinearGradient(0, 0, w, 0);
      faixa.addColorStop(0, 'rgba(255,255,255,0)');
      faixa.addColorStop(0.3, `rgba(255,255,255,${forca})`);
      faixa.addColorStop(0.7, `rgba(255,255,255,${forca})`);
      faixa.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = faixa;
      g.fillRect(0, y, w, 1);
    }
  });

export const PAPEIS = {
  tamanho: [1024, 512],
  folha: (i: number): Recorte => [i * 170, 0, 160, 208],
  quadro: [512, 0, 512, 384],
} as const;

function folhaDePesquisa(g: Pincel, x: number, marca: string, rng: () => number): void {
  g.fillStyle = '#ece3c6';
  g.fillRect(x, 0, 160, 208);
  g.fillStyle = 'rgba(120,84,30,0.2)';
  g.beginPath();
  g.ellipse(x + 40 + rng() * 80, 150, 34, 28, rng(), 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#8c2f2f';
  g.font = 'bold 46px Georgia';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(marca, x + 80, 36);
  g.fillStyle = '#4a3f30';
  for (let y = 70; y < 192; y += 13) g.fillRect(x + 16, y, 84 + rng() * 44, 2.5);
}

/** Papéis da Sala dos Fundos: três folhas e o quadro de anotações. */
export const atlasDosFundos = () =>
  textura(PAPEIS.tamanho[0], PAPEIS.tamanho[1], (g) => {
    const rng = criarRng(77);
    ['I', 'II', 'III'].forEach((marca, i) => folhaDePesquisa(g, i * 170, marca, rng));
    g.save();
    g.translate(512, 0);
    g.fillStyle = '#a47c4c';
    g.fillRect(0, 0, 512, 384);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = rng() < 0.5 ? 'rgba(60,34,12,0.25)' : 'rgba(240,210,160,0.2)';
      g.fillRect(rng() * 512, rng() * 384, 3, 2);
    }
    const nota = (x: number, y: number, l: number, a: number, giro: number, cor: string, linhas: readonly string[]) => {
      g.save();
      g.translate(x, y);
      g.rotate(giro);
      g.fillStyle = 'rgba(0,0,0,0.25)';
      g.fillRect(4, 5, l, a);
      g.fillStyle = cor;
      g.fillRect(0, 0, l, a);
      g.fillStyle = '#2c2a3a';
      linhas.forEach((t, i) => escreverAMao(g, t, 12, 32 + i * 30, 19, rng));
      g.fillStyle = '#b3322a';
      g.beginPath();
      g.arc(l / 2, 7, 6, 0, Math.PI * 2);
      g.fill();
      g.restore();
    };
    nota(22, 26, 178, 112, -0.05, '#efe7cf', ['60 Hz', 'o som anda', 'sozinho']);
    nota(314, 24, 176, 112, 0.04, '#f0dc83', ['não olhar', 'para a lâmpada', 'que pisca']);
    nota(26, 246, 176, 112, 0.04, '#efe7cf', ['dia 9 ou 41?', 'a planta muda']);
    nota(318, 248, 170, 110, -0.05, '#d9e2dc', ['três caixas', 'três setores']);
    // Planta rabiscada com os três setores.
    g.fillStyle = '#f3eddb';
    g.fillRect(212, 150, 96, 108);
    g.strokeStyle = '#27324f';
    g.lineWidth = 3;
    g.strokeRect(220, 158, 80, 92);
    g.beginPath();
    g.moveTo(220, 206);
    g.lineTo(300, 206);
    g.moveTo(260, 158);
    g.lineTo(260, 206);
    g.stroke();
    g.fillStyle = '#27324f';
    [['1', 233, 183], ['3', 273, 183], ['2', 253, 230]].forEach(([n, x, y]) => escreverAMao(g, n as string, x as number, y as number, 24, rng));
    // Barbante ligando as notas à planta.
    g.strokeStyle = '#b3322a';
    g.lineWidth = 2;
    for (const [x, y] of [[111, 34], [402, 32], [114, 254], [403, 256]] as const) {
      g.beginPath();
      g.moveTo(260, 204);
      g.lineTo(x, y);
      g.stroke();
    }
    g.restore();
  });

/** Três mostradores lado a lado, cada um parado na sua hora. */
export const atlasDeRelogios = (horas: readonly (readonly [number, number])[]) =>
  textura(768, 256, (g) => {
    horas.forEach(([h, m], i) => {
      const cx = 128 + i * 256;
      g.fillStyle = '#efe6c8';
      g.fillRect(i * 256, 0, 256, 256);
      g.fillStyle = '#1b1712';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 34px Arial';
      for (let n = 1; n <= 12; n++) {
        const a = (n / 6) * Math.PI;
        g.fillText(String(n), cx + Math.sin(a) * 94, 128 - Math.cos(a) * 94);
      }
      const ponteiro = (a: number, comprimento: number, grossura: number, cor: string): void => {
        g.strokeStyle = cor;
        g.lineWidth = grossura;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx, 128);
        g.lineTo(cx + Math.sin(a) * comprimento, 128 - Math.cos(a) * comprimento);
        g.stroke();
      };
      ponteiro(((h + m / 60) / 6) * Math.PI, 50, 13, '#1b1712');
      ponteiro((m / 30) * Math.PI, 76, 8, '#1b1712');
      g.fillStyle = '#a3271f';
      g.beginPath();
      g.arc(cx, 128, 9, 0, Math.PI * 2);
      g.fill();
    });
  });
