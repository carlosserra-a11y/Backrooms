/** Valores de ajuste do jogo (PROMPT.md, seções 6 e 8). */
export const JOGADOR = {
  raio: 0.35,
  andar: 2.5,
  correr: 4.5,
  agachado: 1.4,
  folego: 6,
  recuperaPorSegundo: 1.5,
  folegoMinimo: 2,
  bonusMedo: 1.08,
  medoDoBonus: 0.75,
  olhos: 1.65,
  olhosAgachado: 1.05,
  /** Pulo: sobe uns 75 cm; correndo, vence um vão de 3 m. */
  impulso: 4.3,
  gravidade: 12.3,
  /** Sobe andando até isto; mais alto, só pulando. */
  degrau: 0.5,
  /** Não despenca andando de uma beirada mais alta que isto: para cair é preciso pular. */
  beirada: 0.9,
  pitchMaximo: (85 * Math.PI) / 180,
} as const;

export const ENTIDADE = {
  raio: 0.35,
  rondar: 1.5,
  isca: 2,
  perseguir: 3.2,
  visao: 18,
  visaoAgachado: 9,
  meioAngulo: 1.75,
  sempreNota: 3,
  ouveCorrendo: 14,
  ouveAndando: 5,
  desisteApos: 5,
  alcanceCaptura: 1.2,
  /** Barrada por um móvel e te vendo, ela estica o braço. */
  alcanceEsticado: 1.8,
  alcanceNaCasa: 0.9,
  largaIsca: 3,
  ficaNaCasa: 15,
  pausaDaIsca: 10,
  presaApos: 2,
  ouvePorta: 10,
  ficaBatendo: 9,
  pausaDaBatida: 30,
} as const;

export const PARTIDA = {
  surgeAposSegundos: 90,
  graca: 8,
  capturasParaDica: 3,
  fatorAposDica: 0.85,
} as const;
