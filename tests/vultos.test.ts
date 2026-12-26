import { describe, expect, test } from 'vitest';
import { caixa, temLinhaDeVisao, type Caixa } from '../src/core/colisao';
import { diferencaAngular, direitaDe, dist, v, yawPara, type Vec2 } from '../src/core/math';
import { criarRng } from '../src/core/rng';
import { criarVultos, lateralDe, MEIO_CORPO, MEIO_ROSTO, passoVultos, type ContextoVultos, type EstadoVultos, type Vulto } from '../src/fear/vultos';
import { CASAS, pontosDaCasa } from '../src/floors/dreamcore/casas';
import { ARVORES, CAIXAS_FIXAS, CAMINHOS } from '../src/floors/dreamcore/layout';
import type { Esconderijo } from '../src/floors/tipos';

const PASSO = 0.05;
const paredes = [caixa(-6, -12, 6, -11.6), caixa(-6, 6, 6, 6.4), caixa(-6.4, -12, -6, 6), caixa(6, -12, 6.4, 6)];
const contexto = (extra: Partial<ContextoVultos> = {}): ContextoVultos => ({
  jogador: { pos: v(0, 2), yaw: 0 },
  caixas: paredes,
  rng: criarRng(4),
  calmo: true,
  ...extra,
});

const quina = (x: number, z: number): Esconderijo => ({ tipo: 'quina', pos: v(x, z), raio: 0.25 });
const tronco = (x: number, z: number): Caixa => caixa(x - 0.25, z - 0.25, x + 0.25, z + 0.25);
const bosque = [quina(-3, -8), quina(0, -10), quina(3, -7), quina(5, -14)];
const caixasDoBosque = [tronco(-3, -8), tronco(0, -10), tronco(3, -7), tronco(5, -14)];
const noBosque = (extra: Partial<ContextoVultos> = {}) => contexto({ caixas: caixasDoBosque, esconderijos: bosque, ...extra });

const porta: Esconderijo = { tipo: 'porta', pos: v(0, -8), fora: v(0, 1), indice: 3 };
const caixasDaCasa = [caixa(-4, -8.1, -0.8, -7.9), caixa(0.8, -8.1, 4, -7.9), caixa(-0.8, -8.1, 0.8, -7.9)];
const naCasa = (extra: Partial<ContextoVultos> = {}) => contexto({ caixas: caixasDaCasa, esconderijos: [porta], ...extra });

/** Cada aparição, quadro a quadro. */
function aparicoes(segundos: number, ctx: ContextoVultos, mover?: (t: number) => void): Vulto[][] {
  let estado: EstadoVultos = criarVultos(5);
  const todas: Vulto[][] = [];
  for (let t = 0; t < segundos; t += PASSO) {
    mover?.(t);
    const passo = passoVultos(estado, ctx, PASSO);
    estado = passo.estado;
    if (passo.surgiu) todas.push([]);
    if (estado.vulto) todas.at(-1)!.push(estado.vulto);
  }
  // A última pode ter ficado pela metade.
  return estado.vulto ? todas.slice(0, -1) : todas;
}

function ate(ctx: ContextoVultos, serve: (vulto: Vulto) => boolean): EstadoVultos {
  let estado: EstadoVultos = criarVultos(1);
  for (let t = 0; t < 2000; t += PASSO) {
    estado = passoVultos(estado, ctx, PASSO).estado;
    if (estado.vulto && serve(estado.vulto)) return estado;
  }
  throw new Error('nenhum vulto serviu');
}

function atePassar(inicio: EstadoVultos, ctx: ContextoVultos): Vulto[] {
  const quadros = [inicio.vulto!];
  let estado = inicio;
  while (estado.vulto) {
    estado = passoVultos(estado, ctx, PASSO).estado;
    if (estado.vulto) quadros.push(estado.vulto);
  }
  return quadros;
}

const segundos = (quadros: Vulto[]) => quadros.length * PASSO;
const meioDe = (vulto: Vulto) => (vulto.abrigo!.espia ? MEIO_ROSTO : MEIO_CORPO);
/** Quanto do desenho passa da beirada de quem o tapa. */
const aMostra = (vulto: Vulto) => lateralDe(vulto.abrigo!) + meioDe(vulto) - vulto.abrigo!.borda;

describe('vultos', () => {
  test('aparecem algumas vezes, nunca antes da primeira espera', () => {
    expect(aparicoes(4.8, noBosque())).toHaveLength(0);
    const total = aparicoes(600, noBosque()).length;
    expect(total).toBeGreaterThanOrEqual(12);
    expect(total).toBeLessThanOrEqual(38);
  });

  test('a mesma semente dá as mesmas aparições', () => {
    expect(aparicoes(200, noBosque())).toEqual(aparicoes(200, noBosque()));
  });

  test('a maioria se esconde devagar; passar correndo é raro', () => {
    const jeitos = aparicoes(8000, noBosque({ esconderijos: [...bosque, porta] })).map((q) => q[0]!.jeito);
    const parte = (jeito: Vulto['jeito']) => jeitos.filter((j) => j === jeito).length / jeitos.length;
    expect(parte('passa')).toBeGreaterThan(0.02);
    expect(parte('passa')).toBeLessThan(0.22);
    expect(parte('porta')).toBeGreaterThan(0.05);
    expect(parte('atras')).toBeGreaterThan(parte('porta'));
    expect(parte('atras')).toBeGreaterThan(0.4);
  });

  test('cada jeito tem o seu tempo', () => {
    const todas = [...aparicoes(2000, noBosque()), ...aparicoes(2000, naCasa())];
    const faixa = { passa: [0.2, 0.7], atras: [4, 8.1], porta: [6, 9.1] } as const;
    expect(new Set(todas.map((q) => q[0]!.jeito)).size).toBe(3);
    for (const q of todas) {
      const [min, max] = faixa[q[0]!.jeito];
      expect(segundos(q)).toBeGreaterThanOrEqual(min);
      expect(segundos(q)).toBeLessThanOrEqual(max);
    }
  });

  test('não aparecem em momento de perseguição', () => {
    expect(aparicoes(200, noBosque({ calmo: false }))).toHaveLength(0);
  });

  test('não repetem o mesmo lugar em seguida', () => {
    const todas = aparicoes(3000, noBosque());
    expect(todas.length).toBeGreaterThan(20);
    todas.slice(1).forEach((q, i) => {
      const [antes, agora] = [todas[i]![0]!.abrigo, q[0]!.abrigo];
      if (antes && agora) expect(dist(antes.centro, agora.centro)).toBeGreaterThan(1);
    });
  });
});

describe('o que passa correndo', () => {
  test('sem esconderijo, surge à frente, à vista e a uma distância segura', () => {
    const ctx = contexto();
    const todas = aparicoes(400, ctx);
    expect(todas.length).toBeGreaterThan(5);
    for (const [vulto] of todas) {
      const d = dist(ctx.jogador.pos, vulto!.pos);
      expect(vulto!.jeito).toBe('passa');
      expect(d).toBeGreaterThanOrEqual(2.8);
      expect(d).toBeLessThanOrEqual(12);
      expect(Math.abs(diferencaAngular(yawPara(ctx.jogador.pos, vulto!.pos), 0))).toBeLessThan(0.8);
      expect(temLinhaDeVisao(ctx.jogador.pos, vulto!.pos, paredes)).toBe(true);
    }
  });

  test('sem lugar à vista, não inventa um dentro da parede', () => {
    const preso = [caixa(-1, -1, 1, 1.6), caixa(-1, 2.4, 1, 5), caixa(-1, 1.6, -0.4, 2.4), caixa(0.4, 1.6, 1, 2.4)];
    expect(aparicoes(120, contexto({ caixas: preso, esconderijos: [quina(0, -8), porta] }))).toHaveLength(0);
  });

  test('esconderijo atrás, perto ou longe demais não serve', () => {
    const ruins = [quina(0, 12), quina(0, -3), quina(0, -30)];
    for (const q of aparicoes(400, contexto({ caixas: [], esconderijos: ruins }))) expect(q[0]!.jeito).toBe('passa');
  });
});

describe('o que se esconde atrás do tronco', () => {
  const ctx = noBosque();
  const lentos = aparicoes(3000, ctx).filter((q) => q[0]!.jeito === 'atras');
  const deslizando = lentos.filter((q) => !q[0]!.abrigo!.espia);
  const espiando = lentos.filter((q) => q[0]!.abrigo!.espia);

  test('surge à frente, longe o bastante e sempre do outro lado do tronco', () => {
    for (const q of lentos) {
      const { centro } = q[0]!.abrigo!;
      expect(dist(ctx.jogador.pos, centro)).toBeGreaterThanOrEqual(7);
      expect(dist(ctx.jogador.pos, centro)).toBeLessThanOrEqual(24);
      expect(Math.abs(diferencaAngular(yawPara(ctx.jogador.pos, centro), 0))).toBeLessThanOrEqual(0.7);
      for (const { pos } of q) expect(dist(ctx.jogador.pos, pos)).toBeGreaterThan(dist(ctx.jogador.pos, centro));
    }
  });

  test('começa parado à vista, com o tronco tapando só uma parte', () => {
    expect(deslizando.length).toBeGreaterThan(5);
    for (const q of deslizando) {
      const inicio = q[0]!;
      const d = direitaDe(yawPara(ctx.jogador.pos, inicio.abrigo!.centro));
      const beirada = v(inicio.pos.x + d.x * inicio.abrigo!.lado * 0.3, inicio.pos.z + d.z * inicio.abrigo!.lado * 0.3);
      expect(temLinhaDeVisao(ctx.jogador.pos, beirada, caixasDoBosque)).toBe(true);
      expect(aMostra(inicio)).toBeGreaterThan(MEIO_CORPO);
      expect(aMostra(inicio)).toBeLessThan(MEIO_CORPO * 2);
      expect(dist(inicio.pos, q[Math.floor(1 / PASSO)]!.pos)).toBeLessThan(0.01);
    }
  });

  test('termina todo escondido, sem salto e bem devagar', () => {
    for (const q of lentos) {
      // Todo o desenho passou do meio do tronco; o que cairia do outro lado é cortado no render.
      expect(lateralDe(q.at(-1)!.abrigo!) + meioDe(q.at(-1)!)).toBeLessThan(0.02);
      q.slice(1).forEach((vulto, i) => expect(dist(vulto.pos, q[i]!.pos) / PASSO).toBeLessThan(0.9));
    }
  });

  test('a variante espia: escondido, à mostra e escondido de novo', () => {
    expect(espiando.length).toBeGreaterThan(5);
    for (const q of espiando) {
      expect(q[0]!.abrigo!.exposto).toBe(0);
      expect(Math.max(...q.map((x) => x.abrigo!.exposto))).toBeCloseTo(1, 3);
    }
  });

  test('se o jogador dá a volta, ele continua do lado oposto', () => {
    const inicio = ate(ctx, (x) => x.jeito === 'atras' && x.abrigo!.exposto > 0.9);
    const { centro } = inicio.vulto!.abrigo!;
    const outro: Vec2 = v(centro.x + 9, centro.z);
    const { vulto } = passoVultos(inicio, { ...ctx, jogador: { pos: outro, yaw: 0 } }, PASSO).estado;
    expect(vulto!.pos.x).toBeLessThan(centro.x);
  });

  test('recolhe-se depressa se o jogador chega perto ou se a caça começa', () => {
    const inicio = ate(ctx, (x) => x.jeito === 'atras' && x.abrigo!.exposto > 0.9);
    const { centro } = inicio.vulto!.abrigo!;
    const perto = atePassar(inicio, { ...ctx, jogador: { pos: v(centro.x, centro.z + 4), yaw: 0 } });
    const susto = atePassar(inicio, { ...ctx, calmo: false });
    for (const q of [perto, susto]) {
      expect(segundos(q)).toBeLessThan(1.7);
      expect(aMostra(q.at(-1)!)).toBeLessThan(0.1);
    }
  });
});

describe('o que abre a porta', () => {
  const ctx = naCasa();
  const naPorta = aparicoes(3000, ctx).filter((q) => q[0]!.jeito === 'porta');

  test('a porta abre só uma fresta, devagar, e volta a fechar', () => {
    expect(naPorta.length).toBeGreaterThan(5);
    for (const q of naPorta) {
      const aberturas = q.map((x) => x.fresta!.abertura);
      expect(q.every((x) => x.fresta!.indice === 3)).toBe(true);
      expect(aberturas[0]).toBe(0);
      expect(Math.max(...aberturas)).toBeGreaterThan(0.3);
      expect(Math.max(...aberturas)).toBeLessThanOrEqual(0.451);
      expect(aberturas.at(-1)).toBeLessThan(0.01);
      aberturas.slice(1).forEach((a, i) => expect(Math.abs(a - aberturas[i]!) / PASSO).toBeLessThan(0.5));
    }
  });

  test('o rosto só sai com a porta já aberta, e pelo lado de dentro', () => {
    for (const q of naPorta) {
      for (const { abrigo, fresta, pos } of q) {
        if (abrigo!.exposto > 0) expect(fresta!.abertura).toBeGreaterThan(0.15);
        if (abrigo!.exposto > 0.5) expect(pos.z).toBeLessThan(-8.5);
      }
      expect(Math.max(...q.map((x) => x.abrigo!.exposto))).toBeCloseTo(1, 3);
      expect(q.at(-1)!.abrigo!.exposto).toBe(0);
    }
  });

  test('no auge o rosto cabe no vão visto pelo jogador', () => {
    const auge = naPorta[0]!.reduce((a, b) => (b.abrigo!.exposto > a.abrigo!.exposto ? b : a));
    expect(auge.pos.x).toBeGreaterThan(auge.abrigo!.centro.x - 0.1);
    expect(auge.pos.x + 0.2).toBeLessThan(0.8);
  });

  test('caça no meio: fecha depressa, sem deixar a porta aberta', () => {
    for (const exposto of [0.1, 0.99]) {
      const q = atePassar(ate(ctx, (x) => x.jeito === 'porta' && x.abrigo!.exposto > exposto), { ...ctx, calmo: false });
      expect(segundos(q)).toBeLessThan(1.6);
      expect(q.at(-1)!.fresta!.abertura).toBeLessThan(0.06);
    }
  });

  test('se o jogador abre a porta, o vulto a larga na hora', () => {
    const inicio = ate(ctx, (x) => x.jeito === 'porta' && x.abrigo!.exposto > 0.5);
    expect(passoVultos(inicio, { ...ctx, esconderijos: [] }, PASSO).estado.vulto).toBeNull();
  });

  test('visto da direita, onde a folha taparia tudo, o rosto sai pelo batente', () => {
    const jogador = { pos: v(6, 2), yaw: yawPara(v(6, 2), v(0, -8)) };
    const vistos = aparicoes(1500, naCasa({ jogador })).filter((q) => q[0]!.jeito === 'porta');
    expect(vistos.length).toBeGreaterThan(3);
    for (const q of vistos) {
      expect(q[0]!.abrigo!.lado).toBe(-1);
      const auge = q.reduce((a, b) => (b.abrigo!.exposto > a.abrigo!.exposto ? b : a));
      // Dentro do vão, à frente da folha entreaberta.
      expect(auge.pos.x).toBeGreaterThan(0.4);
      expect(auge.pos.x).toBeLessThan(0.8);
      expect(auge.pos.z).toBeLessThan(-8.1);
      expect(q.at(-1)!.fresta!.abertura).toBeLessThan(0.01);
    }
  });

  test('de lado demais não acontece', () => {
    const deLado = { pos: v(10, -1), yaw: yawPara(v(10, -1), v(0, -8)) };
    expect(aparicoes(600, naCasa({ jogador: deLado })).every((q) => q[0]!.jeito === 'passa')).toBe(true);
  });
});

/** Vai e volta pela trilha a passo normal, olhando para a frente. */
function andarPelaTrilha(ctx: ContextoVultos, pontos: readonly (readonly [number, number])[]) {
  const volta = [...pontos, ...pontos.slice(1, -1).reverse()].map(([x, z]) => v(x, z));
  let alvo = 1;
  ctx.jogador = { pos: volta[0]!, yaw: 0 };
  return () => {
    const { pos } = ctx.jogador;
    const destino = volta[alvo % volta.length]!;
    const falta = dist(pos, destino);
    if (falta < 0.2) return void alvo++;
    const passo = (2.5 * PASSO) / falta;
    ctx.jogador = { pos: v(pos.x + (destino.x - pos.x) * passo, pos.z + (destino.z - pos.z) * passo), yaw: yawPara(pos, destino) };
  };
}

test('andando pelo Dream Core de verdade, as duas cenas lentas dividem as aparições', () => {
  const esconderijos: Esconderijo[] = [
    ...ARVORES.map(({ x, z, tamanho }): Esconderijo => ({ tipo: 'quina', pos: v(x, z), raio: 0.25 * tamanho })),
    ...CASAS.map((casa, indice): Esconderijo => ({ tipo: 'porta', pos: pontosDaCasa(casa).porta, fora: v(0, 1), indice })),
  ];
  // Volta pela frente das casas, dos dois lados do mapa.
  const entreAsCasas = [[0, 18], [-13, 17], [-28, 21], [-13, 17], [0, 18], [18, 26], [28, 13], [18, 26], [0, 18], [1, 0], [-1, -12], [-7, -14], [-18, -15], [-1, -12], [22, -19]] as const;
  const rotas = [...CAMINHOS.map((c) => c.pontos), entreAsCasas].map((pontos, i) => {
    const ctx = contexto({ caixas: CAIXAS_FIXAS, esconderijos, rng: criarRng(i + 1) });
    return aparicoes(2500, ctx, andarPelaTrilha(ctx, pontos)).map((q) => q[0]!.jeito);
  });
  const parte = (jeitos: Vulto['jeito'][], jeito: Vulto['jeito']) => jeitos.filter((j) => j === jeito).length / jeitos.length;
  const todos = rotas.flat();
  expect(parte(todos, 'passa')).toBeLessThan(0.18);
  expect(parte(todos, 'atras')).toBeGreaterThan(0.35);
  expect(parte(todos, 'porta')).toBeGreaterThan(0.3);
  // Em nenhuma rota a porta vira raridade.
  for (const rota of rotas) expect(parte(rota, 'porta')).toBeGreaterThan(0.25);
});
