/**
 * Ângulos das juntas do personagem. Ângulo positivo leva o membro para a frente:
 * o joelho só dobra para trás (negativo) e o cotovelo só para a frente (positivo).
 */
export const QUADRIL = 0.92;
export const COXA = 0.42;
export const CANELA = 0.42;

/** Sola da bota vista do tornozelo: altura e pontas do bico e do salto. */
const SOLA = QUADRIL - COXA - CANELA;
const BICO = 0.18;
const SALTO = 0.08;

const PASSADA = { andar: 0.5, correr: 0.8, agachar: 0.32 } as const;

export interface EntradaDaPose {
  fase: number;
  movendo: boolean;
  correndo: boolean;
  agachado: boolean;
  tempo: number;
  pitch: number;
}

export interface Pose {
  quadrilE: number;
  quadrilD: number;
  joelhoE: number;
  joelhoD: number;
  tornozeloE: number;
  tornozeloD: number;
  ombroE: number;
  ombroD: number;
  cotoveloE: number;
  cotoveloD: number;
  /** Inclinação do tronco (negativo = para a frente) e torção dos ombros. */
  tronco: number;
  torcao: number;
  /** Balanço do tronco para o lado do pé de apoio. */
  gingado: number;
  cabeca: number;
  /** Salto da corrida, somado ao pé de apoio. */
  voo: number;
  /** Quanto o quadril sobe ou desce, em metros. */
  altura: number;
}

const passadaDe = (correndo: boolean, agachado: boolean): number =>
  agachado ? PASSADA.agachar : correndo ? PASSADA.correr : PASSADA.andar;

/** Radianos de passada por metro andado, para o pé de apoio não patinar no chão. */
export function cadencia(correndo: boolean, agachado: boolean): number {
  const perna = agachado ? 0.55 : COXA + CANELA;
  // Correndo, parte do metro é vencida no ar.
  const noAr = correndo && !agachado ? 1.35 : 1;
  return Math.PI / (2 * perna * Math.sin(passadaDe(correndo, agachado)) * noAr);
}

/** Vai e volta em velocidade quase constante, como o pé preso ao chão pede. */
const vaivem = (fase: number): number => Math.asin(0.94 * Math.sin(fase)) / Math.asin(0.94);

/** Distância do quadril ao ponto mais baixo da sola desta perna. */
function alcance(quadril: number, joelho: number, tornozelo: number): number {
  const sola = quadril + joelho + tornozelo;
  const ponta = Math.max(-BICO * Math.sin(sola), SALTO * Math.sin(sola));
  return COXA * Math.cos(quadril) + CANELA * Math.cos(quadril + joelho) + SOLA * Math.cos(sola) + ponta;
}

/** Altura do quadril que deixa a sola mais baixa encostada no chão. */
export const alturaNoChao = (p: Pose): number =>
  Math.max(alcance(p.quadrilE, p.joelhoE, p.tornozeloE), alcance(p.quadrilD, p.joelhoD, p.tornozeloD)) - QUADRIL;

/** Calcula a pose; passe `saida` para reaproveitar o mesmo objeto a cada quadro. */
export function pose({ fase, movendo, correndo, agachado, tempo, pitch }: EntradaDaPose, saida = {} as Pose): Pose {
  const corrida = movendo && correndo && !agachado;
  const passada = movendo ? passadaDe(correndo, agachado) : 0;
  const onda = vaivem(fase);
  const avanco = Math.cos(fase);
  const agacha = agachado ? 1 : 0;
  const respira = movendo ? 0 : Math.sin(tempo * 1.6);

  const perna = (lado: 1 | -1) => {
    const passo = passada * onda * lado;
    const quadril = passo + agacha;
    // O joelho dobra enquanto a perna avança, para a bota não arrastar.
    const dobra = passada * (corrida ? 1.75 : 1.4) * Math.max(0, avanco * lado);
    const joelho = -(0.05 + (corrida ? 0.2 : 0) + dobra + agacha * 1.8);
    // Pisa de calcanhar, rola e sai pela ponta.
    const sola = passo * (passo > 0 ? 0.4 : 0.75) - dobra * 0.5;
    return { quadril, joelho, tornozelo: sola - quadril - joelho };
  };
  const e = perna(1);
  const d = perna(-1);
  const balanco = passada * onda * (corrida ? 0.95 : 0.75);
  const cotovelo = (lado: number) =>
    (corrida ? 1.25 : 0.24) + passada * 0.45 * Math.max(0, -onda * lado) + agacha * 0.55;
  const tronco = -((corrida ? 0.22 : movendo ? 0.07 : 0.015) + agacha * 0.45) + respira * 0.006;

  saida.quadrilE = e.quadril;
  saida.quadrilD = d.quadril;
  saida.joelhoE = e.joelho;
  saida.joelhoD = d.joelho;
  saida.tornozeloE = e.tornozelo;
  saida.tornozeloD = d.tornozelo;
  saida.ombroE = -balanco + agacha * 0.4 + respira * 0.015;
  saida.ombroD = balanco + agacha * 0.4 + respira * 0.015;
  saida.cotoveloE = cotovelo(1);
  saida.cotoveloD = cotovelo(-1);
  saida.tronco = tronco;
  saida.torcao = passada * onda * 0.24;
  saida.gingado = movendo ? avanco * (corrida ? 0.035 : 0.05) : Math.sin(tempo * 0.55) * 0.012;
  saida.cabeca = pitch * 0.55 - tronco * 0.9;
  saida.voo = corrida ? 0.05 * onda * onda : 0;
  saida.altura = alturaNoChao(saida) + saida.voo;
  return saida;
}
