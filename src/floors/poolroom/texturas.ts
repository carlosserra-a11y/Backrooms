import { textura } from '../../render/texturas';
import type { Recorte } from '../backroom/texturas';

export const PLACAS_3 = {
  tamanho: [1024, 768],
  dreno: (i: number): Recorte => (i === 2 ? [0, 512, 384, 256] : [i * 384, 0, 384, 256]),
  tobogas: [384, 512, 384, 256],
  saida: [768, 0, 256, 96],
  fundura: [768, 96, 256, 80],
  regras: [768, 176, 256, 336],
  chave: [0, 256, 128, 128],
  numero: (i: number): Recorte => [128 + (i % 10) * 64, 256 + Math.floor(i / 10) * 64, 64, 64],
} as const;
/** Um armário some na contagem. */
export const NUMEROS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15];

export const atlasDaPiscina = () =>
  textura(PLACAS_3.tamanho[0], PLACAS_3.tamanho[1], (g) => {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // Cada dreno tem nome, seta e um símbolo próprio: nada depende só da cor.
    [['OESTE', '◀', '#1f5f78'], ['LESTE', '▶', '#8a4b1f'], ['SUL', '▲', '#4a2f78'], ['TOBOGÃS', '▲', '#1b6b52']].forEach(([nome, seta, cor], i) => {
      const [x, y] = [(i % 2) * 384, i > 1 ? 512 : 0];
      g.fillStyle = '#e9efe6';
      g.fillRect(x, y, 384, 256);
      g.fillStyle = cor!;
      g.fillRect(x + 12, y + 12, 360, 232);
      g.fillStyle = '#f2f6ee';
      g.font = 'bold 62px Arial';
      g.fillText(i === 3 ? 'SUBA' : 'DRENO', x + 192, y + 62);
      g.font = 'bold 84px Arial';
      g.fillText(nome!, x + 192, y + 140, 330);
      g.font = 'bold 54px Arial';
      g.fillText([`${seta} ○`, `△ ${seta}`, `${seta} □ ${seta}`, `${seta} ${seta} ${seta}`][i]!, x + 192, y + 210);
    });
    g.fillStyle = '#17603f';
    g.fillRect(768, 0, 256, 96);
    g.fillStyle = '#eefbea';
    g.font = 'bold 66px Arial';
    g.fillText('SAÍDA', 896, 52, 230);
    g.fillStyle = '#e9efe6';
    g.fillRect(768, 96, 256, 80);
    g.fillStyle = '#1c2a33';
    g.font = 'bold 40px Arial';
    g.fillText('FUNDO', 896, 138, 230);
    g.fillStyle = '#e9efe6';
    g.fillRect(768, 176, 256, 336);
    g.fillStyle = '#1f5f78';
    g.fillRect(780, 188, 232, 54);
    g.fillStyle = '#f2f6ee';
    g.font = 'bold 34px Arial';
    g.fillText('REGRAS', 896, 217);
    g.fillStyle = '#1c2a33';
    g.font = 'bold 25px Arial';
    ['1. NÃO CORRA', '2. NÃO GRITE', '3. NÃO MERGULHE', '4. ELE ESTÁ', 'DESCANSANDO'].forEach((t, i) => g.fillText(t, 896, 282 + i * 44, 226));
    g.fillStyle = '#d6cfae';
    g.fillRect(0, 256, 128, 128);
    g.fillStyle = '#7b1f1f';
    g.font = 'bold 84px Arial';
    g.fillText('11', 64, 324);
    NUMEROS.forEach((n, i) => {
      const [x, y] = PLACAS_3.numero(i);
      g.fillStyle = '#dfe5dc';
      g.fillRect(x, y, 64, 64);
      g.fillStyle = '#1c2a33';
      g.font = 'bold 40px Arial';
      g.fillText(String(n), x + 32, y + 34);
    });
  });
