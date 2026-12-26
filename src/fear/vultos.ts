import { temLinhaDeVisao, type Caixa } from '../core/colisao';
import { degrauSuave, diferencaAngular, direitaDe, dist, frenteDe, v, yawPara, type Vec2 } from '../core/math';
import type { Esconderijo, Fresta } from '../floors/tipos';

/**
 * Vultos: aparições só para assustar. Quase sempre alguém que se esconde bem
 * devagar; raramente, um que passa correndo. Não colidem, não atacam e não
 * mudam nada no jogo.
 */
export interface Vulto {
  pos: Vec2;
  yaw: number;
  resta: number;
  duracao: number;
  /** Como aparece: cruza correndo, espia atrás de algo ou por uma porta. */
  jeito: 'passa' | 'atras' | 'porta';
  fresta?: Fresta;
  /** Atravessa a vista enquanto some. */
  vel: Vec2;
  /** Só os lentos têm: o que os tapa e o quanto estão à mostra. */
  abrigo?: Abrigo;
}

export interface Abrigo {
  /** Eixo vertical que o tapa: o meio do tronco, a beirada da folha ou o batente da porta. */
  centro: Vec2;
  /** De que lado do eixo ele aparece, visto pelo jogador (1 = direita). */
  lado: 1 | -1;
  /** Do eixo até a beirada visível de quem o tapa. */
  borda: number;
  /** Quanto fica para trás do eixo. */
  recuo: number;
  /** 0 = todo escondido, 1 = o máximo que ele se mostra. */
  exposto: number;
  /** Só põe o rosto e a mão para fora, em vez do corpo inteiro. */
  espia: boolean;
}

export interface EstadoVultos {
  /** Segundos até o próximo. */
  espera: number;
  vulto: Vulto | null;
  /** Onde foi o último, para não repetir em seguida. */
  ultimo?: Vec2;
  /** Segundos já gastos esperando um esconderijo entrar na vista. */
  procura?: number;
  /** Segundos desde que o último sumiu. */
  desde?: number;
  /** Aparições seguidas que não foram numa porta. */
  semPorta?: number;
}

export interface ContextoVultos {
  jogador: { pos: Vec2; yaw: number };
  caixas: readonly Caixa[];
  /** Lugares de onde dá para espiar devagar. */
  esconderijos?: readonly Esconderijo[];
  rng: () => number;
  /** Falso durante perseguição ou captura: susto em cima de susto não. */
  calmo: boolean;
}

type Faixa = readonly [number, number];
type Porta = Extract<Esconderijo, { tipo: 'porta' }>;
type Quina = Extract<Esconderijo, { tipo: 'quina' }>;

const INTERVALO: Faixa = [14, 30];
const TENTAR_DE_NOVO = 2;

const CHANCE_DE_PASSAR = 0.15;
const DURACAO: Faixa = [0.28, 0.6];
const DISTANCIA: Faixa = [3, 11];
const ABERTURA = 0.75;
const TENTATIVAS = 16;

const DURACAO_ATRAS: Faixa = [5, 8];
const DURACAO_PORTA: Faixa = [6.5, 9];
const DISTANCIA_LENTOS: Faixa = [7, 24];
/** Mais longe que isto o rosto na porta vira um pontinho. */
const ALCANCE_DA_PORTA = 24;
const VISTA_DOS_LENTOS = 0.7;
const CHANCE_DE_ESPIAR = 0.4;
/** Porta que sirva é rara no mapa: quando há uma, quase sempre vale. */
const CHANCE_DA_PORTA = 0.75;
/** Sem esconderijo na vista, espera um pouco antes de se contentar com um que passa. */
const PACIENCIA = 20;
const PAUSA_DA_PROCURA = 1;
/** Depois de tantas aparições sem porta, espera um pouco por uma antes de aceitar outro tronco. */
const CANSOU_DE_ARVORE = 2;
const ESPERA_PELA_PORTA = 15;

const PERTO_DEMAIS = 5;
/** Quantas vezes mais rápido ele se recolhe. */
const RECOLHE_SE_PERTO = 4;
const RECOLHE_SE_ASSUSTA = 6;

/** Metade da largura do desenho: o vulto só some quando ela toda passou do eixo. */
export const MEIO_CORPO = 0.34;
export const MEIO_ROSTO = 0.3;
const PARA_FORA_CORPO = 0.12;
const PARA_FORA_ROSTO = 0.08;

/** Medidas da folha e do giro iguais às da cena das casas. */
const DOBRADICA = 0.76;
const FOLHA = 1.52;
const GIRO = 1.65;
const FRESTA: Faixa = [0.36, 0.45];
const MEIO_VAO = 0.8;
const MEIA_PAREDE = 0.125;
/** De lado demais (tangente do ângulo) não se vê nada pela fresta. */
const ANGULO_DA_PORTA: Faixa = [-0.95, 1.2];
/** Mais à direita que isto a folha tapa quem está atrás dela: ele sai pelo batente. */
const ANGULO_DO_BATENTE = 0.12;

const entre = (rng: () => number, [min, max]: Faixa): number => min + rng() * (max - min);

export const criarVultos = (primeiraEspera: number): EstadoVultos => ({ espera: primeiraEspera, vulto: null });

const contem = (c: Caixa, p: Vec2, folga: number): boolean =>
  p.x > c.minX - folga && p.x < c.maxX + folga && p.z > c.minZ - folga && p.z < c.maxZ + folga;

const dentroDeAlguma = (p: Vec2, caixas: readonly Caixa[], folga = 0.3): boolean => caixas.some((c) => contem(c, p, folga));

/** Do eixo do abrigo até o meio do vulto, para o lado em que ele aparece. */
export function lateralDe({ borda, exposto, espia }: Abrigo): number {
  const meio = espia ? MEIO_ROSTO : MEIO_CORPO;
  return -meio + exposto * (borda + (espia ? PARA_FORA_ROSTO : PARA_FORA_CORPO) + meio);
}

/** Atrás do abrigo em relação a quem olha, deslizando de través na vista. */
function posicaoNo(abrigo: Abrigo, olho: Vec2): Vec2 {
  const yaw = yawPara(olho, abrigo.centro);
  const f = frenteDe(yaw);
  const d = direitaDe(yaw);
  const lateral = lateralDe(abrigo) * abrigo.lado;
  return v(
    abrigo.centro.x + f.x * abrigo.recuo + d.x * lateral,
    abrigo.centro.z + f.z * abrigo.recuo + d.z * lateral,
  );
}

/** Parado à mostra, depois o deslize até sumir. */
const mostraDeslizando = (p: number): number => 1 - degrauSuave(0.3, 0.97, p);
/** Ida e volta: a segunda metade é o espelho da primeira. */
const espelho = (p: number): number => Math.min(p, 1 - p);
const mostraEspiando = (p: number): number => degrauSuave(0.02, 0.32, espelho(p));
const mostraNaPorta = (p: number): number => degrauSuave(0.16, 0.38, espelho(p));
const abreAPorta = (p: number): number => degrauSuave(0, 0.28, espelho(p));

function expostoEm(vulto: Vulto, espia: boolean, p: number): number {
  if (vulto.jeito === 'porta') return mostraNaPorta(p);
  return espia ? mostraEspiando(p) : mostraDeslizando(p);
}

/** Pula para o trecho em que ele se recolhe, sem salto na posição. */
const instanteDeRecolher = (espia: boolean, p: number): number => (espia ? Math.max(p, 1 - p) : Math.max(p, 0.3));

function beiradaDaFolha({ pos, fora }: Porta, abertura: number): Vec2 {
  const aoLado = FOLHA * Math.cos(abertura * GIRO) - DOBRADICA;
  const paraDentro = FOLHA * Math.sin(abertura * GIRO);
  return v(pos.x + fora.z * aoLado - fora.x * paraDentro, pos.z - fora.x * aoLado - fora.z * paraDentro);
}

function naQuina({ pos: centro, raio }: Quina, { jogador, caixas, rng }: ContextoVultos): Vulto | null {
  // Pilar é quadrado e pode estar de quina para o jogador; tronco afina para cima.
  const borda = raio * (raio >= 0.4 ? 1.2 : 0.67);
  const espia = rng() < CHANCE_DE_ESPIAR;
  const duracao = entre(rng, DURACAO_ATRAS);
  const primeiro = rng() < 0.5 ? 1 : -1;
  // O próprio tronco é colisão: ele não conta como obstáculo.
  const outras = caixas.filter((c) => !contem(c, centro, 0));
  const yaw = yawPara(jogador.pos, centro);
  for (const lado of [primeiro, -primeiro] as (1 | -1)[]) {
    const abrigo: Abrigo = { centro, lado, borda, recuo: raio * 1.42 + 0.15, exposto: 1, espia };
    const aMostra = posicaoNo(abrigo, jogador.pos);
    const d = direitaDe(yaw);
    const beirada = v(aMostra.x + d.x * lado * 0.2, aMostra.z + d.z * lado * 0.2);
    if (dentroDeAlguma(aMostra, outras) || !temLinhaDeVisao(jogador.pos, beirada, outras)) continue;
    if (!temLinhaDeVisao(jogador.pos, aMostra, outras)) continue;
    const inicio = { ...abrigo, exposto: espia ? 0 : 1 };
    const pos = posicaoNo(inicio, jogador.pos);
    return { jeito: 'atras', pos, yaw: yawPara(pos, jogador.pos), resta: duracao, duracao, vel: v(0, 0), abrigo: inicio };
  }
  return null;
}

function naPorta(porta: Porta, { jogador, caixas, rng }: ContextoVultos): Vulto | null {
  const { pos: vao, fora, indice } = porta;
  const [dx, dz] = [jogador.pos.x - vao.x, jogador.pos.z - vao.z];
  const deFrente = dx * fora.x + dz * fora.z;
  const angulo = (dx * fora.z - dz * fora.x) / deFrente;
  if (deFrente <= 0 || angulo < ANGULO_DA_PORTA[0] || angulo > ANGULO_DA_PORTA[1]) return null;
  // A folha fechada é colisão: a vista é testada até logo à frente dela.
  const soleira = v(vao.x + fora.x * 0.4, vao.z + fora.z * 0.4);
  if (!temLinhaDeVisao(jogador.pos, soleira, caixas)) return null;
  const comum = { borda: 0.02, exposto: 0, espia: true };
  const abrigo: Abrigo = angulo > ANGULO_DO_BATENTE
    ? { ...comum, centro: v(vao.x + fora.z * MEIO_VAO + fora.x * MEIA_PAREDE, vao.z - fora.x * MEIO_VAO + fora.z * MEIA_PAREDE), lado: -1, recuo: 0.42 }
    : { ...comum, centro: beiradaDaFolha(porta, 0), lado: 1, recuo: 0.14 };
  const pos = posicaoNo(abrigo, jogador.pos);
  const duracao = entre(rng, DURACAO_PORTA);
  return {
    jeito: 'porta', pos, yaw: yawPara(pos, jogador.pos), resta: duracao, duracao, vel: v(0, 0), abrigo,
    fresta: { indice, abertura: 0 },
  };
}

function esconder(ctx: ContextoVultos, ultimo: Vec2 | undefined, soPorta: boolean): { vulto: Vulto; lugar: Vec2 } | null {
  const { jogador, esconderijos = [], rng } = ctx;
  const candidatos = esconderijos
    .map((e) => ({ e, longe: dist(jogador.pos, e.pos), desvio: Math.abs(diferencaAngular(yawPara(jogador.pos, e.pos), jogador.yaw)) }))
    .filter(({ e, longe, desvio }) =>
      longe >= DISTANCIA_LENTOS[0] && longe <= (e.tipo === 'porta' ? ALCANCE_DA_PORTA : DISTANCIA_LENTOS[1]) && desvio <= VISTA_DOS_LENTOS && !(ultimo && dist(ultimo, e.pos) < 0.5))
    // Perto do centro da vista e do jogador, com um pouco de sorte para não ser sempre o mesmo.
    .map((c) => ({ ...c, nota: c.desvio + c.longe * 0.015 + rng() * 0.2 }))
    .sort((a, b) => a.nota - b.nota);
  const tentar = (tipo: Esconderijo['tipo']) => {
    for (const { e } of candidatos) {
      if (e.tipo !== tipo) continue;
      const vulto = e.tipo === 'porta' ? naPorta(e, ctx) : naQuina(e, ctx);
      if (vulto) return { vulto, lugar: e.pos };
    }
    return null;
  };
  if (soPorta) return tentar('porta');
  return rng() < CHANCE_DA_PORTA ? (tentar('porta') ?? tentar('quina')) : (tentar('quina') ?? tentar('porta'));
}

function passar({ jogador, caixas, rng }: ContextoVultos): Vulto | null {
  for (let i = 0; i < TENTATIVAS; i++) {
    const rumo = jogador.yaw + (rng() * 2 - 1) * ABERTURA;
    const longe = entre(rng, DISTANCIA);
    const f = frenteDe(rumo);
    const pos = v(jogador.pos.x + f.x * longe, jogador.pos.z + f.z * longe);
    if (dentroDeAlguma(pos, caixas) || !temLinhaDeVisao(jogador.pos, pos, caixas)) continue;
    const lado = direitaDe(rumo);
    const pressa = (rng() < 0.5 ? -1 : 1) * (2 + rng() * 4);
    const duracao = entre(rng, DURACAO);
    return { jeito: 'passa', pos, yaw: yawPara(pos, jogador.pos), resta: duracao, duracao, vel: v(lado.x * pressa, lado.z * pressa) };
  }
  return null;
}

function andar(vulto: Vulto, ctx: ContextoVultos, dt: number): Vulto | null {
  const { abrigo, duracao, fresta } = vulto;
  if (!abrigo) {
    const resta = vulto.resta - dt;
    const pos = v(vulto.pos.x + vulto.vel.x * dt, vulto.pos.z + vulto.vel.z * dt);
    return resta > 0 ? { ...vulto, pos, resta } : null;
  }
  // O jogador abriu a porta (ou entrou na casa): ela não é mais do vulto.
  const porta = fresta && ctx.esconderijos?.find((e): e is Porta => e.tipo === 'porta' && e.indice === fresta.indice);
  if (fresta && !porta) return null;

  const ritmo = !ctx.calmo ? RECOLHE_SE_ASSUSTA : dist(ctx.jogador.pos, abrigo.centro) < PERTO_DEMAIS ? RECOLHE_SE_PERTO : 1;
  let p = 1 - vulto.resta / duracao;
  if (ritmo > 1) p = instanteDeRecolher(abrigo.espia, p);
  p += (dt * ritmo) / duracao;
  if (p >= 1) return null;

  // O tamanho da fresta sai da duração, já sorteada: não precisa ser guardado.
  const sorte = (duracao - DURACAO_PORTA[0]) / (DURACAO_PORTA[1] - DURACAO_PORTA[0]);
  const abertura = abreAPorta(p) * (FRESTA[0] + sorte * (FRESTA[1] - FRESTA[0]));
  const novo: Abrigo = {
    ...abrigo,
    centro: porta && abrigo.lado === 1 ? beiradaDaFolha(porta, abertura) : abrigo.centro,
    exposto: expostoEm(vulto, abrigo.espia, p),
  };
  const pos = posicaoNo(novo, ctx.jogador.pos);
  return {
    ...vulto, pos, yaw: yawPara(pos, ctx.jogador.pos), resta: duracao * (1 - p), abrigo: novo,
    ...(fresta && { fresta: { indice: fresta.indice, abertura } }),
  };
}

type Passo = { estado: EstadoVultos; surgiu: boolean };

const surgir = (vulto: Vulto, semPorta: number, ultimo?: Vec2): Passo => ({
  estado: { espera: 0, vulto, ultimo, semPorta: vulto.jeito === 'porta' ? 0 : semPorta + 1 },
  surgiu: true,
});

export function passoVultos(estado: EstadoVultos, ctx: ContextoVultos, dt: number): Passo {
  if (estado.vulto) {
    const vulto = andar(estado.vulto, ctx, dt);
    return { estado: { ...estado, vulto, espera: vulto ? 0 : entre(ctx.rng, INTERVALO), desde: 0 }, surgiu: false };
  }
  if (!ctx.calmo) return { estado, surgiu: false };
  const espera = estado.espera - dt;
  const desde = (estado.desde ?? 0) + dt;
  const semPorta = estado.semPorta ?? 0;
  if (espera > 0) {
    // Porta que serve é rara e passa logo: cumprido o intervalo mínimo, ela fura a fila.
    const olhar = semPorta >= CANSOU_DE_ARVORE && desde >= INTERVALO[0] && Math.floor(desde) !== Math.floor(desde - dt);
    const naHora = olhar ? esconder(ctx, estado.ultimo, true) : null;
    return naHora ? surgir(naHora.vulto, semPorta, naHora.lugar) : { estado: { ...estado, espera, desde }, surgiu: false };
  }

  // O sorteio vale para a aparição inteira: quem já procura lugar não sorteia de novo.
  const procura = estado.procura ?? 0;
  const querPassar = procura === 0 && ctx.rng() < CHANCE_DE_PASSAR;
  if (!querPassar && ctx.esconderijos?.length) {
    const soPorta = semPorta >= CANSOU_DE_ARVORE && procura < ESPERA_PELA_PORTA && ctx.esconderijos.some((e) => e.tipo === 'porta');
    const lento = esconder(ctx, estado.ultimo, soPorta);
    if (lento) return surgir(lento.vulto, semPorta, lento.lugar);
    if (procura < PACIENCIA) return { estado: { ...estado, espera: PAUSA_DA_PROCURA, desde, procura: procura + PAUSA_DA_PROCURA }, surgiu: false };
  }
  const vulto = passar(ctx);
  return vulto ? surgir(vulto, semPorta) : { estado: { ...estado, espera: TENTAR_DE_NOVO, desde }, surgiu: false };
}
