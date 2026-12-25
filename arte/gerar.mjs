// Desenha o ícone e o papel de parede do Backroom por traçado de raios (sem arquivos de terceiros).
// Uso: node gerar.mjs previa | icone | parede (o modo icone também grava os ícones do app em public/icones)
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const ALT = 2.7;
const CENAS = {
  // '#' parede; 1 caractere = 1 m; a câmera olha para -z (linha 0 = fundo)
  icone: {
    mapa: ['#######', '#######', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##', '##...##'],
    cam: [3.5, 1.28, 8.6], foco: 1.32, porta: { x: 3.5, z: 2, l: 0.62, a: 2.15, folha: 1.27 },
    luzes: [[3.5, 3.6, 2.2], [3.5, 6.2, 2.6]], olhos: 0.082, desvio: 0.2, neblina: 0.015,
  },
  parede: {
    mapa: [
      '#################', '#################', '#######...#######', '#######...#######', '#######...#######',
      '####.........####', '####.........####', '#######...#######', '#.....#...#.....#', '#...............#',
      '#...............#', '#.....#...#.....#', '#######...#######', '###...........###', '###...........###',
      '###...........###', '###...........###', '###...........###', '###...........###'],
    cam: [8.3, 1.4, 17.4], foco: 1.25, porta: { x: 8.5, z: 2, l: 0.6, a: 2.12, folha: 1.2 },
    luzes: [[8.5, 4.2, 0.5], [8.5, 7.5, 1.5], [8.5, 10.5, 0.12], [8.5, 13.6, 1.9], [3.5, 10, 1.6], [13.5, 10, 0.25], [4.6, 14.5, 0.12], [12.4, 14.5, 1.1], [5.2, 6, 1.3]],
    olhos: 0.055, desvio: 0.16, neblina: 0.05,
  },
};

const h = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const sv = (t) => t * t * (3 - 2 * t);
const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sv(x - i), v = sv(y - j); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
const fbm = (x, y) => ruido(x, y) * 0.5 + ruido(x * 2.1 + 7, y * 2.1) * 0.27 + ruido(x * 4.3, y * 4.3 + 3) * 0.15 + ruido(x * 9, y * 9) * 0.08;
const faixa = (a, b, x) => sv(Math.min(1, Math.max(0, (x - a) / (b - a))));

function pintar(cena, L, A, y0, y1, aa) {
  const { mapa, cam, porta: P, luzes, olhos } = cena;
  const cheio = (x, z) => { const l = mapa[Math.floor(z)]; return !l || (l[Math.floor(x)] ?? '#') === '#'; };
  const livre = (x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, n = Math.ceil(Math.hypot(dx, dz) * 5); for (let i = 1; i < n; i++) if (cheio(x0 + (dx * i) / n, z0 + (dz * i) / n)) return false; return true; };
  // folha da porta aberta para o lado de cá
  const ang = P.folha, fx = P.x - P.l, fz = P.z + 0.02, ux = Math.cos(ang), uz = Math.sin(ang), larg = P.l * 2;
  const luz = (x, y, z, nx, ny, nz, s) => {
    let r = 0;
    for (let k = 0; k < luzes.length; k++) {
      const [lx, lz, f] = luzes[k];
      const ax = lx + (h(s, k * 7 + 1) - 0.5) * 1.1, az = lz + (h(s, k * 7 + 2) - 0.5) * 0.55;
      const dx = ax - x, dy = ALT - 0.02 - y, dz = az - z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2);
      if (d > 9) continue;
      const c = (dx * nx + dy * ny + dz * nz) / d; if (c <= 0) continue;
      if (!livre(x + nx * 0.03, z + nz * 0.03, ax, az)) continue;
      r += (f * c * Math.max(0.06, dy / d) * 1.25) / (d2 + 0.35);
    }
    return r;
  };
  const amb = (x, z) => { let r = 0.035; for (const [lx, lz, f] of luzes) { const d2 = (lx - x) ** 2 + (lz - z) ** 2; r += (0.2 * f) / (1 + d2 * 0.55); } return r; };
  const canto = (x, z) => { let m = 1; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const d of [0.12, 0.3, 0.55]) if (cheio(x + a * d, z + b * d)) { m *= 0.86; } return m; };

  const cor = (px, py, s) => {
    const e = A * 0.5 * cena.foco * 2 / 2;
    let dx = (px - L / 2) / e * 0.5 * 1.0, dy = -(py - A / 2) / e * 0.5, dz = -1;
    const n = Math.hypot(dx, dy, dz); dx /= n; dy /= n; dz /= n;
    const [ox, oy, oz] = cam;
    // piso e teto
    let t = dy < 0 ? -oy / dy : (ALT - oy) / dy, tipo = dy < 0 ? 'piso' : 'teto', nx = 0, nz = 0;
    // paredes: caminha na grade
    let cx = Math.floor(ox), cz = Math.floor(oz); const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    let tx = ((dx > 0 ? cx + 1 : cx) - ox) / dx, tz = ((dz > 0 ? cz + 1 : cz) - oz) / dz; const ddx = Math.abs(1 / dx), ddz = Math.abs(1 / dz);
    for (let i = 0; i < 60; i++) {
      let tt, lado; if (tx < tz) { tt = tx; tx += ddx; cx += sx; lado = 0; } else { tt = tz; tz += ddz; cz += sz; lado = 1; }
      if (tt >= t) break;
      if (cheio(cx + 0.5, cz + 0.5)) { t = tt; tipo = 'parede'; nx = lado ? 0 : -sx; nz = lado ? -sz : 0; break; }
    }
    // folha da porta
    { const mx = -uz, mz = ux, q = dx * mx + dz * mz, tf = ((fx - ox) * mx + (fz - oz) * mz) / q; if (tf > 0 && tf < t) { const x = ox + dx * tf, z = oz + dz * tf, u = (x - fx) * ux + (z - fz) * uz, y = oy + dy * tf; if (u > 0 && u < larg && y > 0.01 && y < P.a) { t = tf; tipo = 'folha'; const k = q > 0 ? -1 : 1; nx = mx * k; nz = mz * k; cx = u; } } }
    const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
    let r, g, b, e2 = 0, ny = 0, ao = 1;
    if (tipo === 'parede') {
      const u = nz ? x : z, mancha = fbm(u * 1.3 + 5, y * 0.9 + (nz ? 3 : 9));
      const naPorta = nz === 1 && Math.abs(z - P.z) < 0.01 && Math.abs(x - P.x) < P.l && y < P.a;
      const batente = nz === 1 && Math.abs(z - P.z) < 0.01 && Math.abs(x - P.x) < P.l + 0.1 && y < P.a + 0.1;
      if (naPorta) {
        // escuro com dois olhos
        const oy2 = 1.62, sep = olhos * 1.75, vx = Math.abs(x - P.x - cena.desvio) - sep, vy = y - oy2;
        const d = Math.hypot(vx, vy * 1.12) / olhos; const brilho = 1 - faixa(0.72, 1, d), halo = Math.exp(-d * d * 0.22) * 0.16;
        const borda = 0.02 * faixa(0.25, 0, y);
        const v = brilho * 3.2 + halo; return [v + 0.004 + borda, v * 0.93 + 0.003 + borda * 0.8, v * 0.7 + 0.002 + borda * 0.4];
      }
      if (batente) { r = 0.62; g = 0.55; b = 0.38; }
      else {
        const f = u / 0.24, fr = f - Math.floor(f), listra = faixa(0.03, 0.09, fr) * (1 - faixa(0.42, 0.48, fr));
        const zig = Math.abs(((y / 0.16 + Math.abs(fr - 0.72) * 2.2) % 1) - 0.5) < 0.13 && fr > 0.52 ? 1 : 0;
        const k = 1 - 0.09 * listra - 0.13 * zig;
        r = 0.74 * k; g = 0.59 * k; b = 0.2 * k;
        const um = faixa(0.52, 0.72, mancha) * 0.35 + faixa(0.5, 0, y) * faixa(0.35, 0.65, mancha) * 0.4;
        r *= 1 - um * 0.75; g *= 1 - um * 0.85; b *= 1 - um * 0.8;
        if (y < 0.13) { r = 0.42; g = 0.33; b = 0.17; if (y > 0.115) { r *= 0.5; g *= 0.5; b *= 0.5; } }
      }
      ao = (0.5 + 0.5 * faixa(0, 0.45, y)) * (0.62 + 0.38 * faixa(0, 0.4, ALT - y));
    } else if (tipo === 'folha') {
      const u = cx / larg, v = y / P.a; r = 0.5; g = 0.38; b = 0.19;
      const dentro = (a, c, d, e3) => u > a && u < c && v > d && v < e3;
      const painel = dentro(0.14, 0.46, 0.08, 0.42) || dentro(0.54, 0.86, 0.08, 0.42) || dentro(0.14, 0.46, 0.5, 0.93) || dentro(0.54, 0.86, 0.5, 0.93);
      const veio = 0.85 + 0.3 * fbm(u * 26, v * 3); const k = veio * (painel ? 0.78 : 1); r *= k; g *= k; b *= k;
      if (Math.hypot((u - 0.93) * larg, (v - 0.46) * P.a) < 0.045) { r = 1.1; g = 0.85; b = 0.4; }
      ao = 0.6 + 0.4 * faixa(0, 0.3, y);
    } else if (tipo === 'piso') {
      ny = 1; const m = fbm(x * 0.9 + 2, z * 0.9), fio = 0.82 + 0.36 * h(Math.floor(x * 120), Math.floor(z * 120));
      const w = 1 - faixa(0.5, 0.68, m) * 0.5; r = 0.45 * fio * w; g = 0.345 * fio * w; b = 0.135 * fio * w; ao = canto(x, z);
    } else {
      ny = -1; const a = x / 0.6 + 0.166, c = z / 0.6, fa = a - Math.floor(a), fc = c - Math.floor(c);
      const trilho = fa < 0.045 || fc < 0.045; const p = 0.93 + 0.14 * h(Math.floor(x * 70), Math.floor(z * 70)), m = fbm(x * 1.1 + 40, z * 1.1), um = faixa(0.55, 0.7, m) * 0.3;
      r = 0.68 * p * (1 - um); g = 0.6 * p * (1 - um * 1.3); b = 0.4 * p * (1 - um * 1.7); if (trilho) { r *= 0.62; g *= 0.62; b *= 0.62; } ao = canto(x, z);
      for (const [lx, lz, f] of luzes) { const ax = Math.abs(x - lx), az = Math.abs(z - lz); if (ax < 0.6 && az < 0.3) { e2 = Math.min(f, 2.2) * 1.5 * (0.8 + 0.2 * Math.cos(az * 21)); } else if (ax < 0.65 && az < 0.35) { r = g = b = 0.3; } }
    }
    const I = (luz(x, y, z, nx, ny, nz, s) * 1.15 + amb(x, z) * (ny < 0 ? 1.25 : 1)) * ao;
    r = r * I * 1.02 + e2; g = g * I * 0.87 + e2 * 0.9; b = b * I * 0.74 + e2 * 0.62;
    const nb = 1 - Math.exp(-t * cena.neblina), q = 0.3; // névoa amarelada
    return [r + (0.42 * q - r) * nb, g + (0.29 * q - g) * nb, b + (0.12 * q - b) * nb];
  };
  const out = new Float32Array(L * (y1 - y0) * 3);
  for (let y = y0; y < y1; y++) for (let x = 0; x < L; x++) {
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < aa * aa; i++) { const c = cor(x + ((i % aa) + 0.5) / aa, y + (Math.floor(i / aa) + 0.5) / aa, y * 40503 + x * 97 + i * 13); r += Math.min(c[0], 4); g += Math.min(c[1], 4); b += Math.min(c[2], 4); }
    const k = (y - y0) * L * 3 + x * 3, n = aa * aa; out[k] = r / n; out[k + 1] = g / n; out[k + 2] = b / n;
  }
  return out;
}

if (!isMainThread) {
  const { cena, L, A, y0, y1, aa } = workerData; const o = pintar(CENAS[cena], L, A, y0, y1, aa); parentPort.postMessage(o, [o.buffer]);
} else {
  const render = async (cena, L, A, aa, N = 3) => {
    const fatias = await Promise.all(Array.from({ length: N }, (_, i) => new Promise((ok, erro) => {
      const y0 = Math.round((A * i) / N), y1 = Math.round((A * (i + 1)) / N);
      new Worker(new URL(import.meta.url), { workerData: { cena, L, A, y0, y1, aa } }).on('message', ok).on('error', erro);
    })));
    const t = new Float32Array(L * A * 3); let p = 0; for (const f of fatias) { t.set(f, p); p += f.length; }
    return t;
  };
  const borrar = (img, L, A, raio) => { // brilho das lâmpadas
    let a = new Float32Array(img.length); for (let i = 0; i < a.length; i++) a[i] = Math.max(0, img[i] - 1.1);
    for (let v = 0; v < 2; v++) for (const [pa, n, m, po] of [[3, L, A, L * 3], [L * 3, A, L, 3]]) {
      const b = new Float32Array(a.length);
      for (let j = 0; j < m; j++) for (let c = 0; c < 3; c++) { let s = 0; const o = j * po + c; for (let i = -raio; i < n; i++) { if (i + raio < n) s += a[o + (i + raio) * pa]; if (i - raio - 1 >= 0) s -= a[o + (i - raio - 1) * pa]; if (i >= 0) b[o + i * pa] = s / (2 * raio + 1); } }
      a = b;
    }
    return a;
  };
  const aces = (x) => Math.min(1, Math.max(0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)));
  const revelar = (img, L, A, { exp, vinheta, grao }) => {
    const bl = borrar(img, L, A, Math.round(A * 0.022)), o = new Uint8Array(L * A * 4);
    for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
      const i = y * L + x, v = 1 - vinheta * Math.min(1, (((x / L - 0.5) ** 2 + (y / A - 0.5) ** 2) * 2) ** 1.1), g = (h(x, y) - 0.5) * grao;
      for (let c = 0; c < 3; c++) o[i * 4 + c] = Math.round(255 * Math.min(1, Math.max(0, aces((img[i * 3 + c] + bl[i * 3 + c] * 0.55) * exp * v) ** (1 / 2.2) + g)));
      o[i * 4 + 3] = 255;
    }
    return o;
  };
  const tab = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = tab[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const png = (px, L, A) => {
    const parte = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([n, b, c]); };
    const i = Buffer.alloc(13); i.writeUInt32BE(L, 0); i.writeUInt32BE(A, 4); i[8] = 8; i[9] = 6;
    const l = Buffer.alloc((L * 4 + 1) * A); for (let y = 0; y < A; y++) Buffer.from(px.buffer, y * L * 4, L * 4).copy(l, y * (L * 4 + 1) + 1);
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', i), parte('IDAT', deflateSync(l, { level: 9 })), parte('IEND', Buffer.alloc(0))]);
  };
  const arredondar = (px, N) => { const R = N * 0.2, m = N * 0.02; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const qx = Math.abs(x + 0.5 - N / 2) - (N / 2 - m - R), qy = Math.abs(y + 0.5 - N / 2) - (N / 2 - m - R);
    const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - R, i = (y * N + x) * 4;
    const aro = faixa(-N * 0.016, -N * 0.012, d); for (let c = 0; c < 3; c++) px[i + c] *= 1 - aro * 0.72;
    px[i + 3] = Math.round(255 * Math.min(1, Math.max(0, 0.5 - d))); } return px; };
  const reduzir = (px, N, n) => { const o = new Uint8Array(n * n * 4), k = N / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const s = [0, 0, 0, 0]; let q = 0; for (let j = Math.floor(y * k); j < (y + 1) * k; j++) for (let i = Math.floor(x * k); i < (x + 1) * k; i++) { const p = (j * N + i) * 4, a = px[p + 3]; s[0] += px[p] * a; s[1] += px[p + 1] * a; s[2] += px[p + 2] * a; s[3] += a; q++; } const p = (y * n + x) * 4; for (let c = 0; c < 3; c++) o[p + c] = s[3] ? s[c] / s[3] : 0; o[p + 3] = s[3] / q; } return o; };

  const aqui = (nome) => new URL(nome, import.meta.url);
  const modo = process.argv[2] ?? 'previa', t0 = Date.now();
  const tom = { icone: { exp: 1.25, vinheta: 0.45, grao: 0 }, parede: { exp: 1.2, vinheta: 0.95, grao: 0.022 } };
  if (modo === 'previa') {
    writeFileSync(aqui('previa-icone.png'), png(arredondar(revelar(await render('icone', 384, 384, 2), 384, 384, tom.icone), 384), 384, 384));
    writeFileSync(aqui('previa-parede.png'), png(revelar(await render('parede', 960, 540, 1), 960, 540, tom.parede), 960, 540));
  } else if (modo === 'icone') {
    const N = 1024, inteiro = revelar(await render('icone', N, N, 2), N, N, tom.icone), px = arredondar(inteiro.slice(), N);
    writeFileSync(aqui('backroom.png'), png(px, N, N));
    const ns = [256, 128, 64, 48, 32, 24, 16], im = ns.map((n) => png(reduzir(px, N, n), n, n)), c = Buffer.alloc(6 + 16 * ns.length);
    c.writeUInt16LE(1, 2); c.writeUInt16LE(ns.length, 4); let p = c.length;
    ns.forEach((n, i) => { const o = 6 + i * 16; c[o] = c[o + 1] = n & 255; c.writeUInt16LE(1, o + 4); c.writeUInt16LE(32, o + 6); c.writeUInt32LE(im[i].length, o + 8); c.writeUInt32LE(p, o + 12); p += im[i].length; });
    writeFileSync(aqui('backroom.ico'), Buffer.concat([c, ...im]));
    const app = (nome, base, n) => writeFileSync(aqui(`../public/icones/${nome}.png`), png(reduzir(base, N, n), n, n));
    app('icone-192', px, 192);
    app('icone-512', px, 512);
    // iPhone e Android recortam o ícone sozinhos: estes vão até a borda, sem transparência.
    app('apple-touch-icon', inteiro, 180);
    app('icone-mascara-512', inteiro, 512);
  } else writeFileSync(aqui('papel-de-parede.png'), png(revelar(await render('parede', 1920, 1080, 2), 1920, 1080, tom.parede), 1920, 1080));
  console.log(modo, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
