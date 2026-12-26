import type * as THREE from 'three';
import { textura } from '../../render/texturas';
import type { Recorte } from '../backroom/texturas';
import { acaso } from './materiais';
import { CORES } from './textos';

type Pincel = CanvasRenderingContext2D;
export const ATLAS_5 = {
  tamanho: [2048, 1568],
  faixa: [0, 0, 2048, 160],
  /** Girafa, elefante, leão e coelho, pintados na parede. */
  bicho: (i: number): Recorte => [i * 512, 160, 512, 512],
  /** Rabiscos de giz. */
  giz: (i: number): Recorte => [(i % 8) * 256, 672, 256, 256],
  simbolo: (i: number): Recorte => [i * 128, 928, 128, 128],
  salaDeGiz: [640, 928, 512, 128],
  piscina: [1152, 928, 512, 128],
  nome: [1664, 928, 256, 128],
  porta: [0, 1056, 256, 512],
  olho: [256, 1056, 256, 256],
  confete: [512, 1056, 512, 512],
  lousa: [1024, 1056, 1024, 512],
} as const;
/** Onde fica o olho da girafa dentro do quadro dela (0 a 1, a partir do canto de cima). */
export const OLHO_DA_GIRAFA = [0.36, 0.2] as const;

const MAO = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';

/** Desenha o símbolo de uma cor num quadrado de lado 2r centrado em (x, y). */
export function simbolo(g: Pincel, i: number, x: number, y: number, r: number, cor: string): void {
  g.save();
  g.translate(x, y);
  g.fillStyle = g.strokeStyle = cor;
  g.lineWidth = r * 0.16;
  g.lineJoin = g.lineCap = 'round';
  g.beginPath();
  if (i === 0) for (let k = 0; k < 10; k++) {
    const [a, d] = [-Math.PI / 2 + (k * Math.PI) / 5, k % 2 ? r * 0.42 : r];
    g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  } else if (i === 1) {
    g.arc(0, 0, r * 0.5, 0, 6.3);
    g.fill();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      g.beginPath();
      g.moveTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68);
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      g.stroke();
    }
    g.beginPath();
  } else if (i === 2) {
    g.arc(0, 0, r * 0.9, 0.75, Math.PI * 2 - 0.75);
    g.quadraticCurveTo(-r * 0.25, 0, r * 0.66, r * 0.61);
  } else if (i === 3) {
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * Math.PI * 2) / 5;
      g.moveTo(Math.cos(a) * r * 0.55 + r * 0.38, Math.sin(a) * r * 0.55);
      g.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.38, 0, 6.3);
    }
  } else {
    g.moveTo(0, r * 0.9);
    g.bezierCurveTo(-r * 1.5, -r * 0.2, -r * 0.6, -r * 1.15, 0, -r * 0.4);
    g.bezierCurveTo(r * 0.6, -r * 1.15, r * 1.5, -r * 0.2, 0, r * 0.9);
  }
  g.closePath();
  g.fill();
  if (i === 3) {
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(0, 0, r * 0.2, 0, 6.3);
    g.fill();
  }
  g.restore();
}

const elipse = (g: Pincel, x: number, y: number, a: number, b: number, cor: string, giro = 0): void => {
  g.fillStyle = cor;
  g.beginPath();
  g.ellipse(x, y, a, b, giro, 0, 6.3);
  g.fill();
};

function sorriso(g: Pincel, x: number, y: number, r: number): void {
  g.strokeStyle = '#1c1512';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x, y - r * 0.5, r, 0.35, Math.PI - 0.35);
  g.stroke();
}

function bichos(g: Pincel): void {
  // Girafa: pescoço longo, olha para o lado.
  g.save();
  g.translate(0, 160);
  elipse(g, 300, 400, 120, 80, '#d8a23a');
  g.strokeStyle = '#d8a23a';
  g.lineCap = 'round';
  for (const x of [220, 262, 340, 380]) { g.lineWidth = 26; g.beginPath(); g.moveTo(x, 430); g.lineTo(x, 498); g.stroke(); }
  g.lineWidth = 58;
  g.beginPath(); g.moveTo(225, 380); g.lineTo(200, 130); g.stroke();
  elipse(g, 180, 108, 66, 42, '#d8a23a', -0.15);
  elipse(g, 128, 124, 30, 24, '#e6c587');
  for (const x of [190, 220]) { g.lineWidth = 9; g.beginPath(); g.moveTo(x, 76); g.lineTo(x + 5, 40); g.stroke(); elipse(g, x + 5, 36, 10, 10, '#6e4320'); }
  for (let i = 0; i < 26; i++) {
    const noPescoco = i < 11;
    elipse(g, noPescoco ? 194 + acaso(i, 1) * 34 : 215 + acaso(i, 1) * 170, noPescoco ? 160 + i * 20 : 350 + acaso(i, 2) * 95, 9 + acaso(i, 3) * 8, 8 + acaso(i, 4) * 7, '#8f5526', acaso(i, 5));
  }
  elipse(g, OLHO_DA_GIRAFA[0] * 512, OLHO_DA_GIRAFA[1] * 512, 10, 12, '#1c1512');
  sorriso(g, 128, 130, 20);
  // Elefante.
  g.translate(512, 0);
  elipse(g, 290, 320, 150, 115, '#7f93ab');
  for (const x of [195, 250, 330, 385]) { g.fillStyle = '#7f93ab'; g.fillRect(x - 24, 380, 48, 116); }
  elipse(g, 165, 235, 92, 86, '#8b9fb6');
  elipse(g, 232, 222, 58, 80, '#a98fa0', 0.2);
  g.strokeStyle = '#8b9fb6'; g.lineWidth = 38;
  g.beginPath(); g.moveTo(98, 250); g.quadraticCurveTo(50, 340, 78, 420); g.stroke();
  elipse(g, 136, 212, 9, 12, '#1c1512');
  sorriso(g, 150, 285, 30);
  // Leão.
  g.translate(512, 0);
  for (let k = 0; k < 16; k++) elipse(g, 256 + Math.cos(k * 0.393) * 112, 210 + Math.sin(k * 0.393) * 112, 44, 44, k % 2 ? '#a5511f' : '#bd6526');
  elipse(g, 256, 210, 112, 106, '#dba43c');
  elipse(g, 256, 400, 92, 88, '#dba43c');
  for (const s of [-1, 1]) { elipse(g, 256 + s * 44, 186, 10, 14, '#1c1512'); elipse(g, 256 + s * 60, 474, 32, 20, '#c78f2c'); }
  elipse(g, 256, 226, 18, 12, '#5c2b16');
  sorriso(g, 256, 256, 48);
  // Coelho: sorri demais.
  g.translate(512, 0);
  for (const s of [-1, 1]) { elipse(g, 256 + s * 46, 92, 30, 92, '#d8cfc4', s * 0.14); elipse(g, 256 + s * 46, 98, 14, 66, '#cf97a0', s * 0.14); }
  elipse(g, 256, 380, 104, 112, '#d8cfc4');
  elipse(g, 256, 232, 96, 86, '#e2dacf');
  for (const s of [-1, 1]) elipse(g, 256 + s * 36, 214, 11, 16, '#1c1512');
  elipse(g, 256, 244, 12, 8, '#b8606d');
  g.strokeStyle = '#1c1512'; g.lineWidth = 6;
  g.beginPath(); g.arc(256, 216, 66, 0.25, Math.PI - 0.25); g.stroke();
  for (let k = -5; k <= 5; k++) { g.beginPath(); g.moveTo(256 + k * 10, 270 + Math.sqrt(1 - (k / 6.6) ** 2) * 8 - 12); g.lineTo(256 + k * 10, 270 + Math.sqrt(1 - (k / 6.6) ** 2) * 8 + 4); g.stroke(); }
  g.restore();
  // A tinta descascou: a parede aparece no meio do bicho.
  g.save();
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(0,0,0,${0.3 + acaso(i, 21) * 0.7})`;
    const [x, y, r] = [acaso(i, 22) * 2048, 160 + acaso(i, 23) * 512, 1 + acaso(i, 24) ** 6 * 26];
    g.beginPath();
    for (let k = 0; k < 7; k++) g.lineTo(x + Math.cos(k * 0.9) * r * (0.5 + acaso(i, k + 30)), y + Math.sin(k * 0.9) * r * (0.5 + acaso(k, i + 30)));
    g.fill();
  }
  g.restore();
}

/** Traço que treme, como mão de criança apertando o giz. */
function risco(g: Pincel, pontos: readonly (readonly [number, number])[], cor: string, largura = 5): void {
  g.strokeStyle = cor;
  g.lineCap = g.lineJoin = 'round';
  for (let passada = 0; passada < 2; passada++) {
    g.lineWidth = largura * (passada ? 0.5 : 1);
    g.globalAlpha = passada ? 0.5 : 0.85;
    g.beginPath();
    pontos.forEach(([x, y], i) => g.lineTo(x + (acaso(i + passada * 9, x) - 0.5) * 4, y + (acaso(y, i) - 0.5) * 4));
    g.stroke();
  }
  g.globalAlpha = 1;
}
const roda = (x: number, y: number, r: number, de = 0, ate = 6.4): [number, number][] => Array.from({ length: 22 }, (_, i) => [x + Math.cos(de + ((ate - de) * i) / 21) * r, y + Math.sin(de + ((ate - de) * i) / 21) * r]);

function giz(g: Pincel): void {
  const [branco, rosa, azul, amarelo] = ['#e9e6da', '#e39aa8', '#8fbbe0', '#e8cf74'];
  const boneco = (x: number, y: number, e: number, cor: string): void => {
    risco(g, roda(x, y, 20 * e), cor);
    risco(g, [[x, y + 20 * e], [x, y + 75 * e]], cor);
    risco(g, [[x - 28 * e, y + 42 * e], [x + 28 * e, y + 42 * e]], cor);
    risco(g, [[x - 22 * e, y + 112 * e], [x, y + 75 * e], [x + 22 * e, y + 112 * e]], cor);
  };
  g.save();
  g.translate(0, 672);
  // Casa com sol.
  risco(g, [[50, 220], [50, 120], [128, 60], [206, 120], [206, 220], [50, 220]], branco);
  risco(g, [[110, 220], [110, 160], [146, 160], [146, 220]], amarelo);
  risco(g, roda(215, 45, 22), amarelo);
  // Família: um deles é grande demais.
  g.translate(256, 0);
  boneco(50, 120, 0.9, rosa); boneco(105, 100, 1.1, azul); boneco(190, 40, 1.8, branco);
  // Balões.
  g.translate(256, 0);
  [[70, 70, rosa], [128, 50, azul], [186, 76, amarelo]].forEach(([x, y, c]) => { risco(g, roda(x as number, y as number, 28), c as string); risco(g, [[x as number, (y as number) + 28], [128, 225]], branco, 3); });
  // Amarelinha.
  g.translate(256, 0);
  for (let k = 0; k < 4; k++) risco(g, [[100, 20 + k * 54], [156, 20 + k * 54], [156, 74 + k * 54], [100, 74 + k * 54], [100, 20 + k * 54]], branco);
  // Espiral.
  g.translate(256, 0);
  risco(g, Array.from({ length: 70 }, (_, i) => [128 + Math.cos(i * 0.36) * i * 1.5, 128 + Math.sin(i * 0.36) * i * 1.5] as const), azul);
  // Sorriso sem rosto.
  g.translate(256, 0);
  risco(g, roda(128, 80, 96, 0.3, 2.84), rosa, 9);
  for (let k = -5; k <= 5; k++) risco(g, [[128 + k * 15, 150 + (25 - k * k) * 0.8], [128 + k * 15, 172 + (25 - k * k) * 0.4]], branco, 4);
  risco(g, roda(84, 60, 12), branco, 8); risco(g, roda(172, 60, 12), branco, 8);
  // Contagem de dias.
  g.translate(256, 0);
  for (let l = 0; l < 4; l++) for (let c = 0; c < 4; c++) {
    for (let k = 0; k < 4; k++) risco(g, [[24 + c * 56 + k * 9, 24 + l * 56], [24 + c * 56 + k * 9, 62 + l * 56]], branco, 3);
    risco(g, [[18 + c * 56, 56 + l * 56], [58 + c * 56, 30 + l * 56]], branco, 3);
  }
  // Seta.
  g.translate(256, 0);
  risco(g, [[30, 128], [210, 128], [165, 85]], amarelo, 9); risco(g, [[210, 128], [165, 172]], amarelo, 9);
  g.restore();
}

/** Tudo o que é pintado, escrito ou rabiscado na festa, numa imagem só. */
export function atlasDaFesta(): THREE.CanvasTexture {
  const t = textura(ATLAS_5.tamanho[0], ATLAS_5.tamanho[1], (g) => {
    // Bandeirinhas com letras; faltam duas.
    const [frase, tons] = ['FELIZ ANIVERSÁRIO', ['#b8332f', '#c8921f', '#2b5c9c', '#2f8450', '#8a4a9c']];
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    [...frase].forEach((letra, i) => {
      if (letra === ' ' || i === 9) return;
      const x = 60 + i * 120;
      g.save();
      g.translate(x, 8);
      g.rotate(i === 13 ? 0.5 : (acaso(i, 41) - 0.5) * 0.12);
      g.fillStyle = tons[i % 5]!;
      g.beginPath(); g.moveTo(-54, 0); g.lineTo(54, 0); g.lineTo(48, 104); g.lineTo(0, 144); g.lineTo(-48, 104); g.fill();
      g.fillStyle = '#f0e6cf';
      g.font = `bold 84px ${MAO}`;
      g.fillText(letra, 0, 62);
      g.restore();
    });
    g.fillStyle = '#d8cdb4';
    g.fillRect(0, 4, 2048, 6);
    bichos(g);
    giz(g);
    for (let i = 0; i < 5; i++) simbolo(g, i, 64 + i * 128, 992, 48, '#fff8e6');
    for (const [r, texto, fundo] of [[ATLAS_5.salaDeGiz, 'SALA DE GIZ', '#26352e'], [ATLAS_5.piscina, 'BOLINHAS', '#2b5c9c']] as const) {
      g.fillStyle = fundo;
      g.fillRect(r[0], r[1], r[2], r[3]);
      g.strokeStyle = '#e8dcc0';
      g.lineWidth = 8;
      g.strokeRect(r[0] + 10, r[1] + 10, r[2] - 20, r[3] - 20);
      g.fillStyle = '#f2e9d2';
      g.font = `bold 66px ${MAO}`;
      g.fillText(texto, r[0] + r[2] / 2, r[1] + 66);
    }
    g.fillStyle = '#e6d9bd';
    g.fillRect(1664, 928, 256, 128);
    g.fillStyle = '#9c2f36';
    g.font = `bold 40px ${MAO}`;
    g.fillText('VOCÊ', 1792, 970);
    g.fillText('6 anos', 1792, 1020);
    // Porta de giz.
    g.save();
    g.translate(0, 1056);
    risco(g, [[24, 506], [24, 16], [232, 16], [232, 506]], '#efeadb', 9);
    risco(g, [[56, 60], [200, 60], [200, 220], [56, 220], [56, 60]], '#efeadb', 5);
    risco(g, [[56, 270], [200, 270], [200, 470], [56, 470], [56, 270]], '#efeadb', 5);
    risco(g, roda(206, 262, 11), '#e8cf74', 7);
    risco(g, [[0, 508], [256, 508]], '#8fbbe0', 6);
    g.restore();
    // O Olho.
    elipse(g, 384, 1184, 118, 92, '#3c2a1c');
    elipse(g, 384, 1184, 106, 78, '#efe9dc');
    elipse(g, 384, 1184, 56, 56, '#6b4a22');
    elipse(g, 384, 1184, 46, 46, '#b1803a');
    elipse(g, 384, 1184, 22, 40, '#070505');
    elipse(g, 368, 1160, 10, 10, '#ffffff');
    g.strokeStyle = '#a2403a';
    g.lineWidth = 2;
    for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(384 + Math.cos(k * 0.52) * 102, 1184 + Math.sin(k * 0.52) * 74); g.lineTo(384 + Math.cos(k * 0.52 + 0.1) * 66, 1184 + Math.sin(k * 0.52 + 0.1) * 60); g.stroke(); }
    // Confete e serpentina pisados.
    for (let i = 0; i < 230; i++) {
      g.save();
      g.translate(520 + acaso(i, 51) * 496, 1064 + acaso(i, 52) * 496);
      g.rotate(acaso(i, 53) * 6.3);
      g.fillStyle = tons[i % 5]!;
      if (i % 9 === 0) { g.strokeStyle = tons[i % 4]!; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 22; k++) g.lineTo(k * 2 - 20, Math.sin(k * 0.9) * 7); g.stroke(); } else g.fillRect(-4, -3, 8, 6);
      g.restore();
    }
    // Lousa: a mesma frase, de castigo.
    g.fillStyle = '#e3dfd0';
    g.textAlign = 'left';
    for (let l = 0; l < 8; l++) {
      g.font = `${38 + (l > 5 ? 8 : 0)}px ${MAO}`;
      g.globalAlpha = 0.55 + acaso(l, 61) * 0.35;
      g.fillText(l === 7 ? 'a festa ainda não acabou a festa' : 'A festa ainda não acabou.', 1046 + acaso(l, 62) * 20 + (l % 2) * 14, 1092 + l * 60);
      if (l < 6) g.fillText('A festa ainda não acabou.', 1550 + acaso(l, 63) * 16, 1094 + l * 60);
    }
    g.globalAlpha = 1;
  });
  t.anisotropy = 8;
  return t;
}

/** O desenho da criança: um palhaço de balões e os cinco que ele soltou, numerados. */
export const desenhoDaCrianca = (ordem: readonly number[]): THREE.CanvasTexture =>
  textura(1024, 768, (g) => {
    g.fillStyle = '#e9e0c8';
    g.fillRect(0, 0, 1024, 768);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(110,84,46,${acaso(i, 71) * 0.07})`; g.fillRect(acaso(i, 72) * 1024, acaso(i, 73) * 768, 30 * acaso(i, 74), 24 * acaso(i, 75)); }
    g.strokeStyle = 'rgba(90,70,40,0.25)';
    g.lineWidth = 3;
    for (const [a, b, c, d] of [[512, 0, 512, 768], [0, 384, 1024, 384]] as const) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    // Giz de cera: vários traços por cima do mesmo lugar.
    const cera = (x: number, y: number, a: number, b: number, cor: string): void => {
      g.save();
      g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 6.3); g.clip();
      g.fillStyle = cor; g.globalAlpha = 0.55; g.fillRect(x - a, y - b, a * 2, b * 2);
      g.globalAlpha = 0.8; g.strokeStyle = cor; g.lineWidth = 6;
      g.beginPath();
      for (let k = 0; k < 40; k++) g.lineTo(x + (k % 2 ? a : -a) * 1.1, y - b + (k / 40) * b * 2 + acaso(k, x) * 8);
      g.stroke(); g.restore();
      risco(g, roda(0, 0, 1).map(([px, py]) => [x + px * a, y + py * b] as const), cor, 6);
    };
    cera(150, 470, 64, 90, '#7a3aa0'); cera(150, 330, 74, 70, '#d9b9a0');
    risco(g, [[205, 420], [290, 330], [330, 250]], '#2559ad', 16);
    risco(g, [[95, 420], [50, 540]], '#dba21f', 16);
    risco(g, [[120, 550], [104, 690]], '#2f8f4e', 18); risco(g, [[180, 550], [200, 690]], '#2f8f4e', 18);
    risco(g, roda(150, 320, 48, 0.2, 2.94), '#20140f', 9);
    risco(g, roda(124, 306, 7), '#20140f', 9); risco(g, roda(178, 306, 7), '#20140f', 9);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    ordem.forEach((c, i) => {
      const [x, y] = [400 + i * 130, 220 + (i % 2) * 90];
      risco(g, [[330, 250], [x - 40, 500 + i * 14], [x, y + 74]], '#5b4a36', 3);
      cera(x, y, 56, 70, CORES[c]!.hex);
      simbolo(g, c, x, y, 32, '#fff8e6');
      g.fillStyle = '#20140f';
      g.font = `bold 78px ${MAO}`;
      g.fillText(String(i + 1), x, y - 122);
    });
    g.font = `bold 44px ${MAO}`;
    g.fillText('ELE SOLTOU ASSIM', 660, 610);
    g.font = `34px ${MAO}`;
    g.fillText('se estourar na ordem ele dorme', 660, 680);
  });
