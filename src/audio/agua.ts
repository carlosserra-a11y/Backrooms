/**
 * Som de água feito de bolhas, como a água de verdade: cada bolha de ar presa canta uma nota
 * curta que sobe enquanto some (Minnaert), e o espirro é ruído que perde os agudos.
 * Tudo aqui só faz contas: devolve amostras prontas, sem depender do navegador.
 */
export const TAXA = 32000;
type Acaso = () => number;

export const acaso = (semente: number): Acaso => {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Uma bolha: frequência pelo tamanho, e quanto menor, mais depressa some. `volta` emenda o fim no começo. */
function bolha(saida: Float32Array, inicio: number, freq: number, forca: number, sobe: number, volta: boolean): void {
  const amortece = 0.13 * freq + 0.0072 * freq ** 1.5;
  const total = Math.min(TAXA * 0.22, Math.floor((TAXA * 5.5) / amortece));
  let angulo = 0;
  for (let i = 0; i < total; i++) {
    const t = i / TAXA;
    angulo += (2 * Math.PI * freq * (1 + sobe * amortece * t)) / TAXA;
    const onde = inicio + i;
    if (onde >= saida.length && !volta) return;
    saida[onde % saida.length]! += Math.sin(angulo) * Math.exp(-amortece * t) * forca * Math.min(1, i / 12);
  }
}

/** Bolhas pequenas são muitas; as grandes, raras e mais fortes. */
const tamanho = (r: Acaso, grave: number, agudo: number): number => grave * (agudo / grave) ** (r() ** 0.8);

/** Ruído entre dois cortes que mudam com o tempo (de 0 a 1), com volume próprio. */
function espirro(saida: Float32Array, r: Acaso, inicio: number, dur: number, volume: (k: number) => number, alto: (k: number) => number, baixo: number): void {
  const n = Math.floor(dur * TAXA);
  let [a, b, c] = [0, 0, 0];
  for (let i = 0; i < n && inicio + i < saida.length; i++) {
    const k = i / n;
    const passa = 1 - Math.exp((-2 * Math.PI * alto(k)) / TAXA);
    a += (r() * 2 - 1 - a) * passa;
    b += (a - b) * passa;
    c += (b - c) * (1 - Math.exp((-2 * Math.PI * baixo) / TAXA));
    saida[inicio + i]! += (b - c) * volume(k);
  }
}

function ajustar(s: Float32Array, pico: number): Float32Array<ArrayBuffer> {
  let maior = 1e-6;
  for (const x of s) maior = Math.max(maior, Math.abs(x));
  return Float32Array.from(s, (x) => (x / maior) * pico);
}

/** Um passo com água nas canelas: o pé entra, a água fecha, e a perna sai pingando. */
export function passoNaAgua(semente: number, jeito: 'andar' | 'correr' | 'agachar'): Float32Array<ArrayBuffer> {
  const r = acaso(semente);
  const { dur, golpe, bolhas, saida } = {
    andar: { dur: 0.95, golpe: 0.6, bolhas: 60, saida: 0.45 },
    correr: { dur: 0.9, golpe: 1.25, bolhas: 95, saida: 0.6 },
    agachar: { dur: 1.05, golpe: 0.16, bolhas: 30, saida: 0.34 },
  }[jeito];
  const s = new Float32Array(Math.floor(dur * TAXA));
  // O pé entra: um tapa curto e abafado na superfície.
  espirro(s, r, 0, 0.17 + r() * 0.04, (k) => golpe * 1.5 * Math.min(1, k * 14) * Math.exp(-k * 5), (k) => 3400 * (1 - k) + 500, 150);
  bolha(s, Math.floor(0.012 * TAXA), 170 + r() * 70, golpe * 0.3, 0.05, false);
  // A água fecha em cima do pé: bolhas grandes que sobem de tom.
  for (let i = 0; i < 4; i++) bolha(s, Math.floor((0.05 + r() * 0.13) * TAXA), 300 + r() * 420, golpe * (0.2 + r() * 0.25), 0.12, false);
  // O corpo da água empurrada pela perna.
  espirro(s, r, Math.floor(0.1 * TAXA), 0.5, (k) => (0.3 + golpe * 0.35) * Math.sin(Math.PI * k ** 0.6) ** 2, (k) => 1100 + 900 * Math.sin(k * 5 + r() * 0.02), 260);
  for (let i = 0; i < bolhas; i++) bolha(s, Math.floor((0.05 + r() ** 1.5 * (dur - 0.25)) * TAXA), tamanho(r, 520, 4200), (0.03 + r() * 0.12) * (0.5 + golpe * 0.6), 0.08 * r(), false);
  // Respingos que caem de volta.
  for (let i = 0; i < bolhas / 5; i++) bolha(s, Math.floor((saida + r() * (dur - saida - 0.08)) * TAXA), tamanho(r, 1300, 5200), 0.05 + r() * 0.1, 0.1, false);
  const fim = Math.floor(0.12 * TAXA);
  for (let i = 0; i < fim; i++) s[s.length - 1 - i]! *= i / fim;
  return ajustar(s, 0.9);
}

/** Um corpo caindo na água: o baque, o buraco que se fecha e a chuva de respingos. */
export function quedaNaAgua(semente: number): Float32Array<ArrayBuffer> {
  const r = acaso(semente);
  const s = new Float32Array(Math.floor(2.1 * TAXA));
  espirro(s, r, 0, 0.42, (k) => 2.4 * Math.min(1, k * 40) * Math.exp(-k * 4.4), (k) => 5200 * (1 - k) ** 2 + 480, 90);
  bolha(s, 0, 78, 0.75, 0.02, false);
  for (let i = 0; i < 9; i++) bolha(s, Math.floor((0.12 + r() * 0.35) * TAXA), 150 + r() * 330, 0.4 + r() * 0.5, 0.1, false);
  espirro(s, r, Math.floor(0.2 * TAXA), 1.5, (k) => 0.9 * Math.sin(Math.PI * Math.min(1, k + 0.12)) ** 2 * (1 - k), (k) => 2900 - 1500 * k, 320);
  for (let i = 0; i < 330; i++) bolha(s, Math.floor((0.08 + r() ** 1.7 * 1.75) * TAXA), tamanho(r, 420, 5000), 0.04 + r() * 0.17, 0.1 * r(), false);
  const fim = Math.floor(0.3 * TAXA);
  for (let i = 0; i < fim; i++) s[s.length - 1 - i]! *= i / fim;
  return ajustar(s, 0.95);
}

/** Água caindo sem parar numa piscina. Emenda sozinha: o fim continua no começo. */
export function jorro(semente: number, segundos = 5): Float32Array<ArrayBuffer> {
  const r = acaso(semente);
  const n = Math.floor(segundos * TAXA);
  const s = new Float32Array(n);
  // Chiado da lâmina d'água, em duas camadas; o fim se mistura ao começo.
  const mistura = Math.floor(0.5 * TAXA);
  const longo = new Float32Array(n + mistura);
  let onda = 0;
  let alvo = 0;
  const balanco = (): number => {
    if (r() < 0.0004) alvo = r() * 2 - 1;
    onda += (alvo - onda) * 0.0003;
    return 1 + onda * 0.22;
  };
  espirro(longo, r, 0, longo.length / TAXA, () => 0.62 * balanco(), () => 1500, 260);
  espirro(longo, r, 0, longo.length / TAXA, () => 0.16, () => 6000, 1800);
  for (let i = 0; i < n; i++) {
    const k = i < mistura ? i / mistura : 1;
    s[i] = longo[i]! * Math.sqrt(k) + (i < mistura ? longo[n + i]! * Math.sqrt(1 - k) : 0);
  }
  for (let i = 0; i < segundos * 170; i++) bolha(s, Math.floor(r() * n), tamanho(r, 260, 3200), 0.03 + r() ** 3 * 0.32, 0.1 * r(), true);
  return ajustar(s, 0.8);
}

/** A piscina parada: água lambendo a borda, devagar, e um pingo perdido. Também emenda. */
export function marola(semente: number, segundos = 9): Float32Array<ArrayBuffer> {
  const r = acaso(semente);
  const n = Math.floor(segundos * TAXA);
  const s = new Float32Array(n);
  for (let onda = 0; onda < segundos * 0.8; onda++) {
    const quando = r() * segundos;
    const forca = 0.3 + r() * 0.7;
    for (let i = 0; i < 16; i++) bolha(s, Math.floor((quando + r() * 0.55) * TAXA) % n, tamanho(r, 260, 1500), (0.04 + r() * 0.13) * forca, 0.09, true);
  }
  for (let i = 0; i < 4; i++) {
    const quando = Math.floor(r() * n);
    const f = 900 + r() * 900;
    bolha(s, quando, f, 0.42, 0.16, true);
    bolha(s, (quando + 700) % n, f * 1.6, 0.16, 0.1, true);
  }
  return ajustar(s, 0.7);
}

/** Dezenas de bolinhas de plástico oco batendo na água e umas nas outras. */
export function bolinhas(semente: number): Float32Array<ArrayBuffer> {
  const r = acaso(semente);
  const s = new Float32Array(Math.floor(3.4 * TAXA));
  espirro(s, r, 0, 0.7, (k) => 0.5 * Math.sin(Math.PI * k), () => 900, 120);
  for (let i = 0; i < 80; i++) {
    const quando = Math.floor((0.25 + r() ** 1.2 * 2.7) * TAXA);
    // Plástico: um toque seco e oco.
    const f = 620 + r() * 780;
    for (let k = 0; k < TAXA * 0.03 && quando + k < s.length; k++) s[quando + k]! += Math.sin((2 * Math.PI * f * k) / TAXA) * Math.exp(-k / (TAXA * 0.0055)) * (0.12 + r() * 0.03);
    bolha(s, Math.min(s.length - 1, quando + 400), tamanho(r, 500, 2200), 0.1 + r() * 0.2, 0.12, false);
  }
  return ajustar(s, 0.85);
}

/** Escorregando no plástico molhado: chiado que cresce com a velocidade e água correndo junto. */
export function descidaMolhada(semente: number, segundos: number): Float32Array<ArrayBuffer> {
  const r = acaso(semente);
  const s = new Float32Array(Math.floor(segundos * TAXA));
  espirro(s, r, 0, segundos, (k) => (0.25 + k * 0.8) * Math.min(1, k * 8) * Math.min(1, (1 - k) * 14), (k) => 900 + 2100 * k, 240);
  for (let i = 0; i < segundos * 70; i++) bolha(s, Math.floor(r() * (s.length - 2000)), tamanho(r, 500, 3000), 0.04 + r() * 0.14, 0.1, false);
  return ajustar(s, 0.7);
}

/** Eco de salão azulejado: muito rebatimento no começo e uma cauda que perde os agudos. */
export function ecoDePiscina(semente: number, lado: number): Float32Array<ArrayBuffer> {
  const r = acaso(semente + lado * 97);
  const n = Math.floor(2.3 * TAXA);
  const s = new Float32Array(n);
  let a = 0;
  for (let i = 0; i < n; i++) {
    const t = i / TAXA;
    a += (r() * 2 - 1 - a) * (0.3 * Math.exp(-t * 2.2) + 0.05);
    s[i] = a * Math.exp(-t * 2.9) * Math.min(1, t * 60);
  }
  for (let i = 0; i < 9; i++) s[Math.floor((0.011 + r() * 0.07) * TAXA)]! += (r() < 0.5 ? -1 : 1) * (0.5 - i * 0.04);
  return ajustar(s, 0.8);
}

/**
 * Um grito de garganta: cordas vocais que falham (tom rachado e áspero), passando pelas
 * ressonâncias de uma boca escancarada. `corpo` maior = criatura maior e mais grave.
 */
export function grito(semente: number, corpo: number): Float32Array<ArrayBuffer> {
  const r = acaso(semente);
  const dur = 1.75;
  const n = Math.floor(dur * TAXA);
  const s = new Float32Array(n);
  const formantes = [[1050, 130, 1], [1750, 170, 0.8], [2900, 260, 0.62], [3900, 380, 0.34]] as const;
  const estados = formantes.map(() => [0, 0]);
  let [fase, sub, treme, alvo] = [0, 0, 0, 0];
  let grave = 0;
  for (let i = 0; i < n; i++) {
    const k = i / n;
    if (i % 190 === 0) alvo = r() * 2 - 1;
    treme += (alvo - treme) * 0.02;
    // Salta para o agudo na hora, racha no meio e despenca.
    const curva = k < 0.06 ? 0.55 + k * 9 : k < 0.6 ? 1.09 + 0.16 * Math.sin(k * 19) : 1.12 * (1 - (k - 0.6) * 1.25);
    const f = (690 / corpo) * curva * (1 + treme * 0.13);
    fase += f / TAXA;
    sub += (f * 0.5) / TAXA;
    const dente = 2 * (fase % 1) - 1;
    const racha = 0.55 + 0.45 * Math.sin(2 * Math.PI * (sub % 1)) * (0.6 + 0.4 * treme);
    const garganta = dente * racha + (r() * 2 - 1) * (0.42 + 0.35 * k);
    let voz = 0;
    formantes.forEach(([freq, largura, forca], q) => {
      const e = estados[q]!;
      const w = (2 * Math.PI * (freq / corpo ** 0.55) * (1 + treme * 0.05)) / TAXA;
      const rr = Math.exp((-Math.PI * largura) / TAXA);
      const y = garganta * (1 - rr) + 2 * rr * Math.cos(w) * e[0]! - rr * rr * e[1]!;
      e[1] = e[0]!;
      e[0] = y;
      voz += y * forca;
    });
    grave += (dente * 0.4 - grave) * 0.05;
    const volume = Math.min(1, k * 45) * (k < 0.72 ? 1 : ((1 - k) / 0.28) ** 1.5);
    s[i] = Math.tanh((voz * 2.6 + grave) * 2.4) * volume;
  }
  return ajustar(s, 0.95);
}
