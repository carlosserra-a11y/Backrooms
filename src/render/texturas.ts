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

/** Ruído fino que vira relevo: tira o aspecto de plástico liso das superfícies. */
export const grao = () => {
  const t = textura(256, 256, (g, w, h) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    granulado(g, w, h, 0.28, 71);
  });
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/** Mancha escura e difusa: o contato do que está em pé com o chão. */
export const sombraMacia = () =>
  textura(64, 64, (g, w, h) => {
    const mancha = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    mancha.addColorStop(0, 'rgba(0,0,0,0.7)');
    mancha.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = mancha;
    g.fillRect(0, 0, w, h);
  });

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

/** Placas de forro com juntas e furinhos, como de escritório antigo. */
export const forro = (repetir: [number, number]) =>
  textura(
    128,
    128,
    (g, w, h) => {
      g.fillStyle = '#d8cf9e';
      g.fillRect(0, 0, w, h);
      granulado(g, w, h, 0.12, 19);
      g.strokeStyle = 'rgba(60,50,20,0.45)';
      g.lineWidth = 3;
      g.strokeRect(0, 0, w, h);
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

const sempre: [number, number] = [1, 1];

/** Reboco claro: a cor vem da peça, a textura só dá grão. */
export const reboco = () =>
  textura(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#f2f2f2';
      g.fillRect(0, 0, w, h);
      granulado(g, w, h, 0.06, 41);
    },
    sempre,
  );

export const tabuas = () =>
  textura(
    256,
    256,
    (g, w, h) => {
      const rng = criarRng(43);
      for (let i = 0; i < 8; i++) {
        const tom = 205 + Math.floor(rng() * 45);
        g.fillStyle = `rgb(${tom},${tom},${tom})`;
        g.fillRect((i * w) / 8, 0, w / 8, h);
        g.fillStyle = 'rgba(0,0,0,0.35)';
        g.fillRect((i * w) / 8, 0, 2, h);
        g.fillRect((i * w) / 8, rng() * h, w / 8, 2);
      }
      granulado(g, w, h, 0.07, 44);
    },
    sempre,
  );

export const tecido = () =>
  textura(
    256,
    256,
    (g, w, h) => {
      listras(['#f4f4f4', '#e2e2e2'], 8)(g, w, h);
      g.fillStyle = 'rgba(0,0,0,0.14)';
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          g.beginPath();
          g.arc(x * 32 + 16 + (y % 2) * 16, y * 32 + 16, 3, 0, Math.PI * 2);
          g.fill();
        }
      }
    },
    sempre,
  );

export const telhas = () =>
  textura(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#e8e8e8';
      g.fillRect(0, 0, w, h);
      for (let fila = 0; fila < 8; fila++) {
        for (let i = -1; i < 8; i++) {
          const x = i * 32 + (fila % 2) * 16;
          g.fillStyle = `rgba(0,0,0,${0.05 + ((i + fila * 3) % 4) * 0.04})`;
          g.beginPath();
          g.roundRect(x + 1, fila * 32, 30, 32, [0, 0, 14, 14]);
          g.fill();
        }
        g.fillStyle = 'rgba(0,0,0,0.3)';
        g.fillRect(0, fila * 32, w, 3);
      }
    },
    sempre,
  );

/** Desenho de criança, em giz de cera, contando um pedaço da história. */
export const desenho = (indice: number) =>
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
  });
