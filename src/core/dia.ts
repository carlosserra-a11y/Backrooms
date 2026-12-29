import { limitar } from './math';

/** Cada andar é um dia: começa de manhã, passa pela tarde e acaba na noite, em 15 minutos. */
export const LIMITE_DO_ANDAR = 15 * 60;
/** A partir daqui o chefe fica mais forte, cada vez mais, até o fim. */
export const FURIA_EM = 12 * 60;

export type Periodo = 'manha' | 'tarde' | 'noite';
export const NOME_DO_PERIODO: Record<Periodo, string> = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' };

/** `hora`: segundos jogados no andar. */
export const periodoDe = (hora: number): Periodo => (hora < LIMITE_DO_ANDAR / 3 ? 'manha' : hora < (LIMITE_DO_ANDAR * 2) / 3 ? 'tarde' : 'noite');

export type Dificuldade = 'tranquilo' | 'normal' | 'pesadelo';
const AJUSTE: Record<Dificuldade, { ritmo: number; faro: number }> = { tranquilo: { ritmo: 0.84, faro: 0.8 }, normal: { ritmo: 1, faro: 1 }, pesadelo: { ritmo: 1.1, faro: 1.25 } };
let ajuste = AJUSTE.normal;
/** Escolhida nas Opções; vale para o chefe de todos os andares. */
export const definirDificuldade = (d: Dificuldade): void => void (ajuste = AJUSTE[d]);
/** Correndo, quem joga é sempre mais rápido que ele. */
const TETO_DA_PRESSA = 1.28;

const furia = (hora: number): number => limitar((hora - FURIA_EM) / (LIMITE_DO_ANDAR - FURIA_EM), 0, 1);

/** Quanto o chefe anda a mais: até 28%. Correndo, quem joga ainda é mais rápido. */
export const pressa = (hora: number): number => Math.min(TETO_DA_PRESSA, (hora < FURIA_EM ? 1 : 1.1 + 0.18 * furia(hora)) * ajuste.ritmo);
/** Quanto ele vê e ouve mais longe: até 60%. */
export const faro = (hora: number): number => (hora < FURIA_EM ? 1 : 1.15 + 0.45 * furia(hora)) * ajuste.faro;

/** Tempo que falta, como num relógio de parede: 14:05. */
export function quantoFalta(hora: number): string {
  const s = Math.max(0, Math.ceil(LIMITE_DO_ANDAR - hora));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Hora do dia como número contínuo: 0 = amanhecer, 1 = tarde dourada, 2 = noite fechada. */
export function ceuDaHora(hora: number): number {
  const t = limitar(hora / LIMITE_DO_ANDAR, 0, 1);
  // Cada período tem um miolo parado; a passagem de um para o outro leva uns dois minutos.
  const passar = (de: number, ate: number): number => {
    const x = limitar((t - de) / (ate - de), 0, 1);
    return x * x * (3 - 2 * x);
  };
  return passar(0.16, 0.42) + passar(0.56, 0.72);
}

/** Avisos na tela, cada um dito uma vez por andar. */
export const AVISOS_DA_HORA: readonly { em: number; texto: string }[] = [
  { em: 300, texto: 'A tarde caiu. Faltam 10 minutos.' },
  { em: 600, texto: 'Anoiteceu. Faltam 5 minutos.' },
  { em: FURIA_EM, texto: 'Faltam 3 minutos. Ele ficou mais rápido e percebe de mais longe.' },
  { em: 840, texto: 'Último minuto. Ache a saída.' },
];
export const TEMPO_ESGOTADO = 'O tempo acabou e ele te achou. O andar recomeça, de manhã.';

/** Os avisos entre dois instantes. */
export const avisosEntre = (antes: number, agora: number): string[] => AVISOS_DA_HORA.filter(({ em }) => antes < em && agora >= em).map((a) => a.texto);
