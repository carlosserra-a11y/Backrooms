import * as THREE from 'three';
import { criarRng } from '../core/rng';

/** Todas as texturas são desenhadas em canvas: nada baixado, nada de terceiros. */
type Desenho = (g: CanvasRenderingContext2D, largura: number, altura: number) => void;

export function textura(largura: number, altura: number, desenhar: Desenho) {
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('Canvas 2D indisponível neste navegador.');
  desenhar(g, largura, altura);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/**
 * Desenha uma vez e devolve cópias que dividem a mesma imagem na placa de vídeo.
 * Quem recebe pode mudar repetição e deslocamento sem afetar os outros.
 */
function guardada<A extends string | number>(desenhar: (chave: A) => THREE.Texture) {
  const prontas = new Map<A | undefined, THREE.Texture>();
  return (chave?: A): THREE.Texture => {
    let base = prontas.get(chave);
    if (!base) {
      base = desenhar(chave as A);
      base.userData.compartilhada = true;
      prontas.set(chave, base);
    }
    return base.clone();
  };
}

function granulado(g: CanvasRenderingContext2D, w: number, h: number, forca: number, semente = 3): void {
  const rng = criarRng(semente);
  for (let i = 0; i < (w * h) / 12; i++) {
    g.fillStyle = rng() < 0.5 ? `rgba(0,0,0,${forca})` : `rgba(255,255,255,${forca})`;
    g.fillRect(rng() * w, rng() * h, 2, 2);
  }
}

/** Ruído fino que vira relevo: tira o aspecto de plástico liso das superfícies. */
export const grao = guardada(() => {
  const t = textura(256, 256, (g, w, h) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    granulado(g, w, h, 0.28, 71);
  });
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
});

/** Mancha escura e difusa: o contato do que está em pé com o chão. */
export const sombraMacia = guardada(() =>
  textura(64, 64, (g, w, h) => {
    const mancha = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    mancha.addColorStop(0, 'rgba(0,0,0,0.7)');
    mancha.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = mancha;
    g.fillRect(0, 0, w, h);
  }),
);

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

/** Desenho de criança, em giz de cera, contando um pedaço da história. */
export const desenho = guardada((indice: number) =>
  textura(256, 192, (g, w, h) => {
    const rng = criarRng(100 + indice);
    g.fillStyle = '#fbf6e8';
    g.fillRect(0, 0, w, h);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const traco = (cor: string, pontos: [number, number][], largura = 5) => {
      g.strokeStyle = cor;
      g.lineWidth = largura;
      g.beginPath();
      for (const [x, y] of pontos) g.lineTo(x + rng() * 4 - 2, y + rng() * 4 - 2);
      g.stroke();
    };
    const casinha = (x: number, y: number, acesa: boolean) => {
      traco('#8a4b2d', [[x, y], [x + 70, y], [x + 70, y + 55], [x, y + 55], [x, y]]);
      traco('#c2324a', [[x - 8, y + 2], [x + 35, y - 34], [x + 78, y + 2]]);
      g.fillStyle = acesa ? '#ffd23f' : '#3b4166';
      g.fillRect(x + 12, y + 16, 20, 20);
      traco('#8a4b2d', [[x + 45, y + 55], [x + 45, y + 24], [x + 60, y + 24], [x + 60, y + 55]], 4);
    };
    const vizinho = (x: number) => {
      traco('#3a2a48', [[x, 90], [x, 140], [x - 12, 165]]);
      traco('#3a2a48', [[x, 140], [x + 12, 165]]);
      traco('#3a2a48', [[x - 28, 135], [x, 100], [x + 28, 135]]);
      casinha(x - 17, 66, true);
    };
    traco('#4a9c4a', [[0, 172], [w, 170]], 7);
    casinha(indice % 2 === 0 ? 30 : 150, 112, indice !== 1);
    if (indice > 0) vizinho(indice % 2 === 0 ? 180 : 70);
    if (indice === 5 || indice === 8) {
      traco('#2c3f7a', [[80, 34], [128, 12], [176, 34], [128, 56], [80, 34]], 4);
      g.fillStyle = '#2c3f7a';
      g.beginPath();
      g.arc(128, 34, 12, 0, Math.PI * 2);
      g.fill();
    } else {
      traco('#f2a93b', [[212, 20], [230, 32], [218, 48], [200, 36], [212, 20]], 6);
    }
    if (indice === 2) for (let i = 0; i < 3; i++) traco('#111', [[104 + i * 14, 108], [104 + i * 14, 126]], 4);
    if (indice === 8) traco('#f2a93b', [[30, 70], [60, 92], [110, 92]], 4);
  }),
);
