/**
 * Ângulos das juntas do personagem. Ângulo positivo leva o membro para a frente:
 * o joelho só dobra para trás (negativo) e o cotovelo só para a frente (positivo).
 */
export const QUADRIL = 0.92;
export const COXA = 0.42;
export const CANELA = 0.42;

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
  cabeca: number;
  /** Quanto o quadril sobe ou desce, em metros. */
  altura: number;
}

export function pose({ fase, movendo, correndo, agachado, tempo, pitch }: EntradaDaPose): Pose {
  const passada = movendo ? (correndo ? 0.85 : 0.48) : 0;
  const s = Math.sin(fase);
  const agacha = agachado ? 1 : 0;

  const perna = (lado: 1 | -1) => {
    const quadril = passada * s * lado + agacha;
    // O joelho dobra enquanto a perna avança, para o pé não arrastar.
    const joelho = -(0.05 + passada * 1.5 * Math.max(0, Math.cos(fase) * lado) + agacha * 1.8);
    return { quadril, joelho, tornozelo: -(quadril + joelho) * 0.85 };
  };
  const [e, d] = [perna(1), perna(-1)];
  const balanco = passada * s * 0.85;
  const respira = Math.sin(tempo * 1.8) * 0.02;
  const cotovelo = (lado: number) => (correndo && movendo ? 1.35 : 0.22 + passada * 0.5 * Math.max(0, -s * lado)) + agacha * 0.5;
  const tronco = -((movendo ? (correndo ? 0.24 : 0.06) : 0) + agacha * 0.45);

  return {
    quadrilE: e.quadril,
    quadrilD: d.quadril,
    joelhoE: e.joelho,
    joelhoD: d.joelho,
    tornozeloE: e.tornozelo,
    tornozeloD: d.tornozelo,
    ombroE: -balanco + agacha * 0.35 + (movendo ? 0 : respira),
    ombroD: balanco + agacha * 0.35 + (movendo ? 0 : respira),
    cotoveloE: cotovelo(1),
    cotoveloD: cotovelo(-1),
    tronco,
    torcao: passada * s * 0.22,
    cabeca: pitch * 0.55 - tronco,
    altura: -agacha * 0.32 + (movendo ? -Math.abs(s) * passada * 0.09 : respira * 0.25),
  };
}
