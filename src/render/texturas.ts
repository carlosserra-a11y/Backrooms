import * as THREE from 'three';
import { criarRng } from '../core/rng';

/** Todas as texturas são desenhadas em canvas: nada baixado, nada de terceiros. */
type Desenho = (g: CanvasRenderingContext2D, largura: number, altura: number) => void;

export function textura(largura: number, altura: number, desenhar: Desenho, repetir?: [number, number]) {
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('Canvas 2D indisponível neste navegador.');
  desenhar(g, largura, altura);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repetir) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repetir);
  }
  return t;
}

function granulado(g: CanvasRenderingContext2D, w: number, h: number, forca: number, semente = 3): void {
  const rng = criarRng(semente);
  for (let i = 0; i < (w * h) / 12; i++) {
    g.fillStyle = rng() < 0.5 ? `rgba(0,0,0,${forca})` : `rgba(255,255,255,${forca})`;
    g.fillRect(rng() * w, rng() * h, 2, 2);
  }
}

const listras = (cores: [string, string], quantas: number): Desenho => (g, w, h) => {
  for (let i = 0; i < quantas; i++) {
    g.fillStyle = cores[i % 2]!;
    g.fillRect((i * w) / quantas, 0, w / quantas + 1, h);
  }
  granulado(g, w, h, 0.05);
};

export const grama = (repetir: [number, number]) => textura(256, 256, listras(['#7fcf6a', '#68bd5c'], 4), repetir);

export const caminho = () =>
  textura(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#f0a7bd';
      g.fillRect(0, 0, w, h);
      granulado(g, w, h, 0.09, 8);
    },
    [1, 30],
  );

export const papelDeParede = (repetir: [number, number]) =>
  textura(
    256,
    256,
    (g, w, h) => {
      listras(['#c9b45a', '#bfa94f'], 16)(g, w, h);
      g.fillStyle = 'rgba(90,70,20,0.18)';
      for (let y = 8; y < h; y += 32) for (let x = 8; x < w; x += 32) g.fillRect(x, y, 3, 9);
    },
    repetir,
  );

export const carpete = (repetir: [number, number]) =>
  textura(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#8a7a3c';
      g.fillRect(0, 0, w, h);
      granulado(g, w, h, 0.2, 11);
    },
    repetir,
  );

export const madeira = (base: string) =>
  textura(128, 256, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.28)';
    g.lineWidth = 3;
    g.strokeRect(18, 18, w - 36, 90);
    g.strokeRect(18, 130, w - 36, 108);
    granulado(g, w, h, 0.07, 5);
  });

export const placaPare = () =>
  textura(256, 256, (g, w, h) => {
    g.fillStyle = '#c8252c';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff';
    g.font = 'bold 84px Arial';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('PARE', w / 2, h / 2);
  });

export const olho = () =>
  textura(512, 256, (g, w, h) => {
    g.translate(w / 2, h / 2);
    g.fillStyle = '#fdf6ee';
    g.beginPath();
    g.moveTo(-240, 0);
    g.quadraticCurveTo(0, -150, 240, 0);
    g.quadraticCurveTo(0, 150, -240, 0);
    g.fill();
    g.strokeStyle = '#7a4a66';
    g.lineWidth = 8;
    g.stroke();
    for (const [raio, cor] of [[68, '#5b7fd6'], [46, '#2c3f7a'], [26, '#0b0b16']] as const) {
      g.fillStyle = cor;
      g.beginPath();
      g.arc(0, 0, raio, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(-22, -24, 14, 0, Math.PI * 2);
    g.fill();
  });

export const nuvem = () =>
  textura(256, 128, (g) => {
    const rng = criarRng(21);
    for (let i = 0; i < 26; i++) {
      const [x, y, r] = [50 + rng() * 156, 52 + rng() * 34, 18 + rng() * 26];
      const luz = g.createRadialGradient(x, y, 0, x, y, r);
      luz.addColorStop(0, 'rgba(255,196,221,0.95)');
      luz.addColorStop(1, 'rgba(255,196,221,0)');
      g.fillStyle = luz;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });

export const estatica = () => {
  const t = textura(128, 96, (g, w, h) => {
    g.fillStyle = '#6d7b80';
    g.fillRect(0, 0, w, h);
    granulado(g, w, h, 0.6, 33);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

export const papel = (marca: string) =>
  textura(128, 160, (g, w, h) => {
    g.fillStyle = '#efe6c8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#4a3a2a';
    g.lineWidth = 2;
    for (let y = 56; y < h - 12; y += 14) {
      g.beginPath();
      g.moveTo(14, y);
      g.lineTo(w - 14 - ((y * 7) % 30), y);
      g.stroke();
    }
    g.fillStyle = '#8c2f2f';
    g.font = 'bold 34px Georgia';
    g.textAlign = 'center';
    g.fillText(marca, w / 2, 40);
  });

export const escrita = (texto: string) =>
  textura(512, 160, (g, w, h) => {
    g.fillStyle = '#b3122a';
    g.font = 'bold italic 56px Georgia';
    g.textAlign = 'center';
    texto.split('\n').forEach((linha, i) => g.fillText(linha, w / 2, h / 2 - 12 + i * 62));
  });
