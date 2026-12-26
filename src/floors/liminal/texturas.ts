import * as THREE from 'three';
import type { Vec2 } from '../../core/math';
import { textura } from '../../render/texturas';
import type { Recorte } from '../backroom/texturas';
import { MAPA } from './layout';

export const LOJAS = ['SONHO & CIA', 'FOTO ONTEM', 'MODA NINGUÉM', 'BRINQUEDOS'] as const;

export const PLACAS_4 = {
  tamanho: [1024, 1280],
  /** Vitrines apagadas, 2 x 2. */
  vitrine: (i: number): Recorte => [(i % 2) * 512, Math.floor((i % 4) / 2) * 384, 512, 384],
  letreiro: (i: number): Recorte => [(i % 2) * 512, 768 + Math.floor((i % 4) / 2) * 96, 512, 96],
  direcoes: [0, 960, 1024, 128],
  volta: [0, 1088, 512, 64],
  aberto: [512, 1088, 512, 96],
  saida: [0, 1152, 256, 96],
  bilhete: [256, 1152, 192, 96],
  estacao: [512, 1184, 512, 96],
} as const;

function vitrine(g: CanvasRenderingContext2D, x: number, y: number, i: number): void {
  const [l, a] = [512, 384];
  const fundo = g.createLinearGradient(0, y, 0, y + a);
  fundo.addColorStop(0, '#0b0e12');
  fundo.addColorStop(1, '#23231f');
  g.fillStyle = fundo;
  g.fillRect(x, y, l, a);
  // Fundo da loja em perspectiva: some no escuro.
  g.fillStyle = '#14171a';
  g.fillRect(x + 90, y + 50, l - 180, 220);
  g.strokeStyle = '#2d3234';
  g.lineWidth = 2;
  for (const [cx, cy, px, py] of [[0, 0, 90, 50], [l, 0, l - 90, 50], [0, a, 90, 270], [l, a, l - 90, 270]] as const) {
    g.beginPath();
    g.moveTo(x + cx, y + cy);
    g.lineTo(x + px, y + py);
    g.stroke();
  }
  if (i === 2 || i === 0) {
    // Manequins: um deles está mais perto do vidro que os outros.
    [[130, 0.8], [250, 0.72], [390, 1]].forEach(([mx, e], k) => {
      g.fillStyle = k === 2 ? '#4d4a43' : '#34342f';
      const [px, py] = [x + mx!, y + 360];
      g.beginPath();
      g.ellipse(px, py - 268 * e!, 17 * e!, 24 * e!, 0, 0, 6.3);
      g.fill();
      g.fillRect(px - 6 * e!, py - 246 * e!, 12 * e!, 18 * e!);
      g.beginPath();
      g.moveTo(px - 42 * e!, py - 226 * e!);
      g.lineTo(px + 42 * e!, py - 226 * e!);
      g.lineTo(px + 26 * e!, py - 110 * e!);
      g.lineTo(px + 38 * e!, py);
      g.lineTo(px - 38 * e!, py);
      g.lineTo(px - 26 * e!, py - 110 * e!);
      g.fill();
    });
  } else {
    for (let p = 0; p < 3; p++) {
      g.fillStyle = '#3a3831';
      g.fillRect(x + 60, y + 150 + p * 76, l - 120, 7);
      for (let k = 0; k < 9; k++) {
        const h = 22 + ((k * 37 + p * 53) % 34);
        g.fillStyle = ['#4b3a35', '#33424a', '#4a4632', '#3b3148'][(k + p + i) % 4]!;
        g.fillRect(x + 74 + k * 42, y + 150 + p * 76 - h, 28, h);
      }
    }
  }
  // Reflexo do corredor no vidro.
  const brilho = g.createLinearGradient(x, y, x + l, y + a);
  brilho.addColorStop(0.2, 'rgba(210,230,240,0)');
  brilho.addColorStop(0.36, 'rgba(210,230,240,0.13)');
  brilho.addColorStop(0.44, 'rgba(210,230,240,0.02)');
  brilho.addColorStop(0.6, 'rgba(210,230,240,0.08)');
  brilho.addColorStop(0.7, 'rgba(210,230,240,0)');
  g.fillStyle = brilho;
  g.fillRect(x, y, l, a);
  if (i === 1) {
    g.fillStyle = '#c9c2a8';
    g.fillRect(x + 190, y + 120, 132, 74);
    g.fillStyle = '#5a1a16';
    g.font = 'bold 24px Arial';
    g.fillText('VOLTO', x + 256, y + 146);
    g.fillText('JÁ', x + 256, y + 174);
  }
}

export const atlasDoShopping = () =>
  textura(PLACAS_4.tamanho[0], PLACAS_4.tamanho[1], (g) => {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    LOJAS.forEach((nome, i) => {
      const [vx, vy] = PLACAS_4.vitrine(i);
      vitrine(g, vx, vy, i);
      const [x, y, l, a] = PLACAS_4.letreiro(i);
      g.fillStyle = ['#5a2440', '#1f4a52', '#38332c', '#3a2d66'][i]!;
      g.fillRect(x, y, l, a);
      g.fillStyle = '#d9cfb6';
      g.font = `bold 58px ${i % 2 ? 'Georgia' : 'Arial'}`;
      g.fillText(nome, x + l / 2, y + a / 2 + 4, l - 40);
    });
    const faixa = (r: Recorte, fundo: string, letra: string, texto: string, corpo: number): void => {
      g.fillStyle = fundo;
      g.fillRect(...r);
      g.fillStyle = letra;
      g.font = `bold ${corpo}px Arial`;
      g.fillText(texto, r[0] + r[2] / 2, r[1] + r[3] / 2 + 3, r[2] - 24);
    };
    faixa(PLACAS_4.direcoes, '#17403d', '#f2ecd8', '◀ PARQUINHO     GRAMADO ▲     ESTAÇÃO ▶', 48);
    faixa(PLACAS_4.volta, '#17403d', '#f2ecd8', '◀ LOJA ABERTA · ENTRADA ▲', 34);
    faixa(PLACAS_4.aberto, '#b3251f', '#fff6e2', 'ABERTO 24 HORAS', 56);
    faixa(PLACAS_4.saida, '#17603f', '#eefbea', 'SAÍDA', 66);
    faixa(PLACAS_4.estacao, '#274b57', '#eef4ee', 'PRÓXIMO TREM: ONTEM', 42);
    faixa(PLACAS_4.bilhete, '#e8d9a8', '#5a1a16', 'SÓ IDA', 46);
    g.fillStyle = '#5a1a16';
    g.fillRect(PLACAS_4.bilhete[0] + 12, PLACAS_4.bilhete[1] + 10, 168, 4);
    g.fillRect(PLACAS_4.bilhete[0] + 12, PLACAS_4.bilhete[1] + 82, 168, 4);
  });

const COR_DO_PISO: Record<string, string> = { '#': '#1c3a3a', v: '#16232f', g: '#7fae62', k: '#8a74c4', p: '#9fc0c6', t: '#5b8390', n: '#cfe2ee', l: '#f0d58c', X: '#8c8674', j: '#16232f' };
const LADO = 14;
export const TELA_DO_MAPA = [MAPA[0].length * LADO, MAPA.length * LADO + 120] as const;

/** O mapa do shopping. Nada nele depende só da cor: você é um círculo, ele é um X, e os dois têm nome. */
export function mapaDoShopping() {
  const [l, a] = TELA_DO_MAPA;
  const tela = document.createElement('canvas');
  [tela.width, tela.height] = [l, a];
  const g = tela.getContext('2d')!;
  const mapa = new THREE.CanvasTexture(tela);
  mapa.colorSpace = THREE.SRGBColorSpace;

  function nome(texto: string, x: number, y: number, corpo = 22): void {
    g.font = `bold ${corpo}px Arial`;
    g.lineWidth = 5;
    g.strokeStyle = '#f4eeda';
    g.strokeText(texto, x, y);
    g.fillStyle = '#1b2422';
    g.fillText(texto, x, y);
  }
  /** `eu` e `ele` em quadrados do mapa (coluna, linha), com fração. */
  function desenhar(eu: Vec2 | null, ele: Vec2 | null): void {
    g.fillStyle = '#f4eeda';
    g.fillRect(0, 0, l, a);
    MAPA.forEach((linha, j) => [...linha].forEach((letra, i) => {
      g.fillStyle = COR_DO_PISO[letra] ?? '#e3d6ba';
      g.fillRect(i * LADO, 60 + j * LADO, LADO, LADO);
    }));
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#17403d';
    g.font = 'bold 34px Arial';
    g.fillText('MAPA DO SHOPPING', l / 2, 32, l - 20);
    for (const [t, x, y] of [['GRAMADO', 17, 5], ['ESTAÇÃO', 28.6, 11], ['PARQUINHO', 4.6, 15], ['LOJA', 23, 24.5], ['CIDADE', 4.6, 4]] as const) nome(t, x * LADO, 60 + y * LADO);
    const acima = !eu || !ele || eu.z <= ele.z;
    if (eu) {
      const [x, y] = [eu.x * LADO, 60 + eu.z * LADO];
      g.fillStyle = '#1d62c9';
      g.beginPath();
      g.arc(x, y, 10, 0, 6.3);
      g.fill();
      // O nome foge do dele: os dois precisam ser lidos quando ele está perto.
      nome('VOCÊ', x, y + (acima ? -21 : 23), 20);
    }
    if (ele) {
      const [x, y] = [ele.x * LADO, 60 + ele.z * LADO];
      g.strokeStyle = '#c01a1a';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(x - 10, y - 10);
      g.lineTo(x + 10, y + 10);
      g.moveTo(x + 10, y - 10);
      g.lineTo(x - 10, y + 10);
      g.stroke();
      nome('ELE', x, y + (acima ? 23 : -21), 20);
    }
    g.fillStyle = '#5a1a16';
    g.font = 'bold 24px Arial';
    g.fillText(ele ? '● você está aqui   ✕ ele está aqui' : '● você está aqui', l / 2, a - 30, l - 20);
    mapa.needsUpdate = true;
  }
  desenhar(null, null);
  return { mapa, desenhar };
}
