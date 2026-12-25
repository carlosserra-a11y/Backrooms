import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarRng } from '../../core/rng';
import { textura } from '../../render/texturas';
import { RECADOS_DA_VILA } from '../../textos';
import { RECADOS, type Recado, type Seta } from './recados';
import type { Andar1 } from './regras';

type Tela = CanvasRenderingContext2D;
type Rng = () => number;

/** Um atlas só para todos: a vila inteira de recados custa um desenho. */
const COLUNAS = 4;
const LINHAS = 4;
const CELULA = { l: 512, a: 256 };
const MARGEM = 6;
const AFASTAR = 0.015;
/** Fração da largura reservada para a seta. */
const LUGAR_DA_SETA = 0.22;

const FONTE = '"Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive';
const TINTA: Record<Recado['estilo'], string> = { carvao: '#1b171d', giz: '#37356e', tinta: '#7d1020', papel: '#2a2430' };

/** Retângulo do recado no atlas, em pixels, com a proporção que ele tem na parede. */
function lugarNoAtlas({ largura, altura }: Recado, i: number) {
  const escala = Math.min((CELULA.l - MARGEM * 2) / largura, (CELULA.a - MARGEM * 2) / altura);
  return {
    x: (i % COLUNAS) * CELULA.l + MARGEM,
    y: Math.floor(i / COLUNAS) * CELULA.a + MARGEM,
    l: largura * escala,
    a: altura * escala,
  };
}

function folha(g: Tela, l: number, a: number, rng: Rng): void {
  const torto = () => rng() * 5;
  g.fillStyle = '#e8dcbb';
  g.beginPath();
  g.moveTo(torto(), 6 + torto());
  g.lineTo(l - torto(), 6 + torto());
  g.lineTo(l - torto(), a - torto());
  g.lineTo(torto(), a - torto());
  g.fill();
  // Umidade e dobras, só onde há papel.
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 5; i++) {
    const [x, y, r] = [rng() * l, rng() * a, 20 + rng() * 50];
    const mancha = g.createRadialGradient(x, y, r * 0.3, x, y, r);
    mancha.addColorStop(0, 'rgba(140,100,50,0.16)');
    mancha.addColorStop(1, 'rgba(140,100,50,0)');
    g.fillStyle = mancha;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.fillStyle = 'rgba(90,70,40,0.22)';
  g.fillRect(l * 0.5, 0, 1.5, a);
  g.fillRect(0, a * 0.52, l, 1.5);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(214,190,120,0.9)';
  for (const x of [l * 0.06, l * 0.82]) g.fillRect(x, 0, l * 0.12, 13);
}

/** Letra por letra, cada uma um pouco torta e repassada, como quem escreve com pressa. */
function letras(g: Tela, texto: string, x0: number, l: number, a: number, estilo: Recado['estilo'], rng: Rng): void {
  const linhas = (estilo === 'papel' ? texto : texto.toUpperCase()).split('\n');
  const larguraDe = (linha: string) => [...linha].reduce((soma, c) => soma + g.measureText(c).width, 0);
  g.font = `bold 100px ${FONTE}`;
  const corpo = Math.min((a * 0.86) / linhas.length / 1.2, (l * 0.92 * 100) / Math.max(...linhas.map(larguraDe)));
  g.font = `bold ${corpo}px ${FONTE}`;
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  const passo = corpo * 1.2;
  linhas.forEach((linha, n) => {
    let x = x0 + (l - larguraDe(linha)) / 2;
    const y = a / 2 + (n - (linhas.length - 1) / 2) * passo;
    for (const letra of linha) {
      const largura = g.measureText(letra).width;
      const [px, py] = [x + largura / 2, y + (rng() - 0.5) * corpo * 0.1];
      g.save();
      g.translate(px, py);
      g.rotate((rng() - 0.5) * 0.13);
      for (let i = 0; i < 2; i++) g.fillText(letra, (rng() - 0.5) * 2, (rng() - 0.5) * 2);
      g.restore();
      if (estilo === 'tinta' && letra !== ' ' && rng() < 0.3) escorrer(g, px, py + corpo * 0.25, corpo * (0.3 + rng() * 0.7));
      x += largura;
    }
  });
}

function escorrer(g: Tela, x: number, y: number, comprimento: number): void {
  const fio = g.createLinearGradient(0, y, 0, y + comprimento);
  fio.addColorStop(0, TINTA.tinta);
  fio.addColorStop(1, 'rgba(125,16,32,0)');
  g.save();
  g.fillStyle = fio;
  g.fillRect(x, y, 2.5, comprimento);
  g.restore();
}

const GIRO: Record<Seta, number> = { direita: 0, esquerda: Math.PI, cima: -Math.PI / 2 };

function seta(g: Tela, para: Seta, x: number, y: number, tamanho: number, rng: Rng): void {
  g.save();
  g.translate(x, y);
  g.rotate(GIRO[para]);
  g.lineWidth = tamanho * 0.11;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const m = tamanho / 2;
  for (let i = 0; i < 2; i++) {
    const treme = () => (rng() - 0.5) * tamanho * 0.07;
    g.beginPath();
    g.moveTo(-m + treme(), treme());
    g.quadraticCurveTo(0, treme() * 3, m, 0);
    g.moveTo(m * 0.3 + treme(), -m * 0.6 + treme());
    g.lineTo(m, 0);
    g.lineTo(m * 0.3 + treme(), m * 0.6 + treme());
    g.stroke();
  }
  g.restore();
}

/** Falhas do reboco: o traço some em pontinhos e o giz sai mais fraco. */
function gastar(g: Tela, l: number, a: number, forca: number, rng: Rng): void {
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < (l * a) / 26; i++) {
    g.fillStyle = `rgba(0,0,0,${rng() * forca})`;
    g.fillRect(rng() * l, rng() * a, 1 + rng() * 2.5, 1 + rng() * 1.5);
  }
  g.globalCompositeOperation = 'source-over';
}

function desenhar(g: Tela, r: Recado, i: number): void {
  const { x, y, l, a } = lugarNoAtlas(r, i);
  const rng = criarRng(500 + i);
  g.save();
  g.beginPath();
  g.rect(x, y, l, a);
  g.clip();
  g.translate(x, y);
  if (r.estilo === 'papel') folha(g, l, a, rng);
  g.fillStyle = g.strokeStyle = TINTA[r.estilo];
  const reserva = r.seta ? l * LUGAR_DA_SETA : 0;
  letras(g, RECADOS_DA_VILA[r.id], r.seta === 'esquerda' ? reserva : 0, l - reserva, a, r.estilo, rng);
  if (r.seta) seta(g, r.seta, r.seta === 'esquerda' ? reserva / 2 : l - reserva / 2, a / 2, reserva * 0.74, rng);
  if (r.estilo !== 'papel') gastar(g, l, a, r.estilo === 'tinta' ? 0.45 : 0.8, rng);
  g.restore();
}

/** Todos os recados numa malha só, já encostados nas paredes. */
export function geometriaDosRecados(): THREE.BufferGeometry {
  const [larguraTotal, alturaTotal] = [COLUNAS * CELULA.l, LINHAS * CELULA.a];
  const folhas = RECADOS.map((r, i) => {
    const { x, y, l, a } = lugarNoAtlas(r, i);
    const g = new THREE.PlaneGeometry(r.largura, r.altura);
    const uv = g.getAttribute('uv');
    for (let n = 0; n < uv.count; n++) {
      uv.setXY(n, (x + uv.getX(n) * l) / larguraTotal, 1 - (y + (1 - uv.getY(n)) * a) / alturaTotal);
    }
    return g.translate(0, 0, AFASTAR).rotateY(r.yaw).translate(r.pos.x, r.y, r.pos.z);
  });
  const unida = mergeGeometries(folhas, false);
  folhas.forEach((g) => g.dispose());
  return unida;
}

/** Escritos nas paredes e papéis do andar 1. */
export function criarRecados() {
  const grupo = new THREE.Group();
  const atlas = textura(COLUNAS * CELULA.l, LINHAS * CELULA.a, (g) => RECADOS.forEach((r, i) => desenhar(g, r, i)));
  atlas.anisotropy = 8; // Paredes costumam ser vistas de lado.
  const material = new THREE.MeshStandardMaterial({
    map: atlas,
    roughness: 1,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const escritos = new THREE.Mesh(geometriaDosRecados(), material);
  escritos.receiveShadow = true;
  grupo.add(escritos);
  return {
    grupo,
    atualizar(_tempo: number, andar: Andar1): void {
      grupo.visible = andar.zona === 'fora';
    },
  };
}
