import { criarRng } from '../../core/rng';
import { textura } from '../../render/texturas';
import type { Recorte } from '../backroom/texturas';
import { LUGARES } from './layout';

type Pincel = CanvasRenderingContext2D;

export const ATLAS_6 = {
  tamanho: [1024, 1024],
  foto: [0, 0, 768, 512] as Recorte,
  retrato: (i: number): Recorte => [i * 200, 520, 192, 240],
  olho: [0, 768, 256, 256] as Recorte,
  calendario: [256, 768, 192, 256] as Recorte,
  desenho: [456, 768, 256, 192] as Recorte,
  placa: [720, 768, 192, 192] as Recorte,
  carta: [800, 0, 200, 260] as Recorte,
} as const;

/** Objetos em silhueta de duas cores: na foto eles têm de ser reconhecidos de longe. */
const DESENHOS: readonly ((g: Pincel) => void)[] = [
  (g) => {
    g.fillStyle = '#8a5530';
    for (const [x, y, r] of [[0, -18, 20], [0, -50, 17], [-13, -64, 7], [13, -64, 7], [-20, -26, 8], [20, -26, 8], [-11, -2, 9], [11, -2, 9]] as const) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#1d120a';
    for (const x of [-6, 6]) g.fillRect(x - 2, -54, 4, 4);
  },
  (g) => {
    g.fillStyle = '#7c2a22';
    g.fillRect(-34, -40, 68, 40);
    g.fillStyle = '#e8d8ac';
    g.beginPath();
    g.arc(-15, -20, 13, 0, Math.PI * 2);
    g.fill();
    g.fillRect(4, -34, 25, 11);
    g.strokeStyle = '#3a332c';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(28, -40);
    g.lineTo(44, -78);
    g.stroke();
  },
  (g) => {
    g.fillStyle = '#3c6f9a';
    g.beginPath();
    g.moveTo(-11, 0);
    g.quadraticCurveTo(-28, -24, -9, -40);
    g.lineTo(9, -40);
    g.quadraticCurveTo(28, -24, 11, 0);
    g.fill();
    for (const [x, y] of [[-18, -66], [0, -78], [19, -64]] as const) {
      g.strokeStyle = '#3f5a2c';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, -40);
      g.lineTo(x, y);
      g.stroke();
      g.fillStyle = '#fffbee';
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.arc(x + Math.cos(i * 0.9) * 8, y + Math.sin(i * 0.9) * 8, 5, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#e3a52a';
      g.beginPath();
      g.arc(x, y, 5, 0, Math.PI * 2);
      g.fill();
    }
  },
  (g) => {
    g.fillStyle = '#2f6e60';
    g.beginPath();
    g.arc(0, -26, 24, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f7ecd0';
    g.beginPath();
    g.arc(0, -26, 17, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#201a14';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, -26);
    g.lineTo(0, -13);
    g.moveTo(0, -26);
    g.lineTo(0, -39);
    g.stroke();
    g.fillStyle = '#b98c34';
    for (const x of [-15, 15]) {
      g.beginPath();
      g.arc(x, -53, 9, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(-20, -4, 7, 6);
    g.fillRect(13, -4, 7, 6);
  },
];
/** Onde cada lugar cai na foto e quanto o objeto cresce ali: mesa, cadeira, aparador, janela. */
const NA_FOTO = [[405, 306, 0.95], [190, 330, 1.05], [640, 236, 0.86], [118, 176, 0.8]] as const;

/** A sala de jantar naquela noite, em cor de foto revelada. */
function fotografia(g: Pincel, foto: readonly number[]): void {
  const [l, a] = [768, 512];
  g.save();
  g.beginPath();
  g.rect(0, 0, l, a);
  g.clip();
  g.fillStyle = '#c8a06a';
  g.fillRect(0, 0, l, a);
  g.fillStyle = 'rgba(140,84,48,0.35)';
  for (let x = 12; x < l; x += 46) for (let y = 10; y < 300; y += 42) {
    g.beginPath();
    g.arc(x + ((y / 42) % 2) * 23, y, 7, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#7d5532';
  g.fillRect(0, 300, l, a);
  g.strokeStyle = 'rgba(50,28,14,0.4)';
  g.lineWidth = 3;
  for (let i = -6; i < 16; i++) {
    g.beginPath();
    g.moveTo(330 + (i - 5) * 46, 300);
    g.lineTo(330 + (i - 5) * 128, a);
    g.stroke();
  }
  // Janela à esquerda, com o sol estourado.
  g.fillStyle = '#f3e6c8';
  g.fillRect(36, 40, 166, 146);
  g.fillStyle = '#ffd98a';
  g.fillRect(46, 50, 146, 122);
  g.fillStyle = '#f3e6c8';
  g.fillRect(114, 40, 9, 146);
  g.fillRect(24, 174, 190, 14);
  // Aparador à direita.
  g.fillStyle = '#5f3b20';
  g.fillRect(540, 234, 200, 118);
  g.fillStyle = '#4a2c17';
  for (const x of [552, 646]) g.fillRect(x, 252, 82, 88);
  // Cadeira da cabeceira e mesa.
  g.fillStyle = '#5a3519';
  g.fillRect(146, 226, 10, 200);
  g.fillRect(146, 226, 66, 12);
  g.fillRect(146, 262, 62, 9);
  g.fillRect(146, 330, 84, 13);
  g.fillRect(220, 330, 10, 96);
  g.fillStyle = '#efe0bd';
  g.beginPath();
  g.moveTo(262, 306);
  g.lineTo(560, 306);
  g.lineTo(610, 372);
  g.lineTo(226, 372);
  g.fill();
  g.fillStyle = '#d6bf90';
  g.fillRect(226, 372, 384, 30);
  g.fillStyle = '#5a3519';
  for (const x of [246, 580]) g.fillRect(x, 402, 14, 100);
  g.fillStyle = '#fffaf0';
  for (const x of [290, 520]) {
    g.beginPath();
    g.ellipse(x, 340, 32, 11, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Ela, sentada do outro lado. O rosto não saiu na foto.
  g.fillStyle = '#6e3a34';
  g.beginPath();
  g.moveTo(596, 350);
  g.quadraticCurveTo(604, 210, 652, 214);
  g.quadraticCurveTo(702, 212, 708, 400);
  g.lineTo(596, 400);
  g.fill();
  g.fillStyle = '#3a2417';
  g.beginPath();
  g.arc(652, 170, 37, 0, Math.PI * 2);
  g.arc(676, 134, 17, 0, Math.PI * 2);
  g.fill();
  const borrao = g.createRadialGradient(642, 176, 2, 642, 176, 34);
  borrao.addColorStop(0, '#f3dfbb');
  borrao.addColorStop(0.7, 'rgba(226,190,140,0.95)');
  borrao.addColorStop(1, 'rgba(226,190,140,0)');
  g.fillStyle = borrao;
  g.fillRect(600, 138, 84, 78);
  foto.forEach((lugar, i) => {
    const [x, y, t] = NA_FOTO[lugar]!;
    g.save();
    g.translate(x, y);
    g.scale(t, t);
    // Um halo claro atrás: o objeto salta do fundo mesmo sem cor.
    g.shadowColor = '#fff3d0';
    g.shadowBlur = 16;
    DESENHOS[i]!(g);
    g.restore();
  });
  // Grão, vinheta e a borda queimada de sol.
  const v = g.createRadialGradient(l / 2, a / 2, 170, l / 2, a / 2, 470);
  v.addColorStop(0, 'rgba(255,214,140,0.1)');
  v.addColorStop(1, 'rgba(70,28,8,0.62)');
  g.fillStyle = v;
  g.fillRect(0, 0, l, a);
  const rng = criarRng(616);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = rng() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,240,200,0.08)';
    g.fillRect(rng() * l, rng() * a, 2, 2);
  }
  g.fillStyle = '#ffb04a';
  g.font = 'bold 24px "Courier New", monospace';
  g.textAlign = 'right';
  g.fillText("12 28 '91  18:00", l - 26, a - 24);
  g.restore();
}

/** Retrato de família: todos sorriem, nenhum tem rosto. */
function retrato(g: Pincel, i: number): void {
  const [x0, y0, l, a] = ATLAS_6.retrato(i);
  g.save();
  g.translate(x0, y0);
  g.beginPath();
  g.rect(0, 0, l, a);
  g.clip();
  g.fillStyle = ['#8f7a58', '#7c6a5a', '#9a8460', '#7a7258'][i % 4]!;
  g.fillRect(0, 0, l, a);
  for (let p = 0; p <= i % 3; p++) {
    const x = l * (i % 3 === 0 ? 0.5 : 0.28 + p * (0.5 / (i % 3)));
    const y = 96 + ((p * 37) % 40);
    g.fillStyle = ['#4a2f2a', '#36424a', '#5e4a2c'][p]!;
    g.beginPath();
    g.ellipse(x, a + 6, 46, 96, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#2c1d13';
    g.beginPath();
    g.arc(x, y, 31, 0, Math.PI * 2);
    g.fill();
    const rosto = g.createRadialGradient(x, y + 4, 2, x, y + 4, 27);
    rosto.addColorStop(0, '#e2c196');
    rosto.addColorStop(1, 'rgba(190,148,104,0.55)');
    g.fillStyle = rosto;
    g.beginPath();
    g.arc(x, y + 5, 25, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export const atlasDaCasa = (foto: readonly number[]) =>
  textura(ATLAS_6.tamanho[0], ATLAS_6.tamanho[1], (g) => {
    if (foto.length !== LUGARES.length) throw new Error('A foto precisa dos quatro lugares.');
    fotografia(g, foto);
    for (let i = 0; i < 5; i++) retrato(g, i);
    // O Olho do sótão.
    g.save();
    g.translate(128, 896);
    const branco = g.createRadialGradient(0, 0, 10, 0, 0, 126);
    branco.addColorStop(0, '#f4e6d0');
    branco.addColorStop(0.8, '#b87a68');
    branco.addColorStop(1, 'rgba(60,10,10,0)');
    g.fillStyle = branco;
    g.beginPath();
    g.arc(0, 0, 126, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(150,20,20,0.6)';
    g.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const t = i * 0.2417;
      g.beginPath();
      g.moveTo(Math.cos(t) * 116, Math.sin(t) * 116);
      g.quadraticCurveTo(Math.cos(t + 0.2) * 88, Math.sin(t + 0.2) * 88, Math.cos(t + 0.06) * 60, Math.sin(t + 0.06) * 60);
      g.stroke();
    }
    for (let i = 0; i < 90; i++) {
      const t = i * 0.0698;
      g.strokeStyle = i % 2 ? '#c98a2c' : '#6f4312';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(Math.cos(t) * 20, Math.sin(t) * 20);
      g.lineTo(Math.cos(t) * 54, Math.sin(t) * 54);
      g.stroke();
    }
    g.fillStyle = '#050203';
    g.beginPath();
    g.arc(0, 0, 25, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(-11, -13, 7, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Calendário parado no mesmo mês, com um dia só circulado.
    const [cx, cy, cl, ca] = ATLAS_6.calendario;
    g.fillStyle = '#efe3c4';
    g.fillRect(cx, cy, cl, ca);
    g.fillStyle = '#a2392e';
    g.fillRect(cx, cy, cl, 52);
    g.fillStyle = '#fff4dc';
    g.font = 'bold 30px Georgia';
    g.textAlign = 'center';
    g.fillText('DEZEMBRO', cx + cl / 2, cy + 36, cl - 12);
    g.fillStyle = '#3a2a1c';
    g.font = '16px Georgia';
    for (let d = 1; d <= 31; d++) g.fillText('28', cx + 22 + ((d - 1) % 7) * 25, cy + 84 + Math.floor((d - 1) / 7) * 34);
    g.strokeStyle = '#b3122a';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx + 22 + 6 * 25, cy + 78 + 3 * 34, 15, 0, Math.PI * 2);
    g.stroke();
    // Desenho de criança: a casa, a rua e alguém alto demais na janela.
    const [dx, dy] = ATLAS_6.desenho;
    g.fillStyle = '#fbf4e2';
    g.fillRect(dx, dy, 256, 192);
    g.lineWidth = 6;
    g.lineCap = 'round';
    const traco = (cor: string, pontos: readonly (readonly [number, number])[]) => {
      g.strokeStyle = cor;
      g.beginPath();
      for (const [x, y] of pontos) g.lineTo(dx + x, dy + y);
      g.stroke();
    };
    traco('#4a9c4a', [[8, 172], [248, 170]]);
    traco('#a5532c', [[60, 170], [60, 90], [170, 90], [170, 170]]);
    traco('#c2324a', [[48, 92], [115, 40], [182, 92]]);
    traco('#e0a020', [[214, 30], [236, 30], [225, 18], [225, 44]]);
    traco('#2a1c30', [[100, 168], [100, 60], [92, 52], [100, 42], [108, 52], [100, 60]]);
    traco('#2a1c30', [[100, 84], [70, 130]]);
    traco('#2a1c30', [[100, 84], [140, 134]]);
    traco('#3a6fc0', [[206, 168], [206, 142], [196, 156], [206, 142], [216, 156]]);
    // Placa da rua: o nome é o mesmo nas duas pontas.
    const [px, py] = ATLAS_6.placa;
    g.fillStyle = '#2f5d49';
    g.fillRect(px, py, 192, 192);
    g.fillStyle = '#f4ecd4';
    g.font = 'bold 34px Arial';
    g.fillText('RUA', px + 96, py + 66);
    g.fillText('DE CASA', px + 96, py + 106, 176);
    g.font = '22px Arial';
    g.fillText('sem saída', px + 96, py + 146);
    // Bilhete na geladeira.
    const [bx, by, bl, ba] = ATLAS_6.carta;
    g.fillStyle = '#f7edb0';
    g.fillRect(bx, by, bl, ba);
    g.fillStyle = '#3a2f22';
    g.font = 'bold 25px "Segoe Print", "Comic Sans MS", cursive';
    ['O jantar', 'está pronto.', 'O jantar', 'está pronto.', 'O jantar está', 'pronto. Venha.'].forEach((t, i) => g.fillText(t, bx + bl / 2, by + 44 + i * 37, bl - 16));
  });
