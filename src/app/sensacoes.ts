import type { Efeitos } from '../audio/efeitos';
import type { Evento, FaseSim } from '../floors/tipos';
import { Andar1 } from '../floors/dreamcore/regras';
import { TEXTOS } from '../textos';

/** Passos, coração, respiração e a assinatura sonora da entidade, no ritmo de cada um. */
export function criarSensacoes(efeitos: Efeitos) {
  let passo = 0;
  let coracao = 0;
  let folego = 0;
  let presenca = 0;
  let avisoBatidas = 0;
  let avisoFolego = 0;

  /** Toca os sons do corpo e da entidade e devolve as legendas deles. */
  return (sim: FaseSim, dt: number): Evento[] => {
    const eventos: Evento[] = [];
    avisoBatidas -= dt;
    avisoFolego -= dt;
    const j = sim.jogador;
    passo = j.movendo ? passo + dt * j.velocidade : 0;
    if (passo > 1.7) {
      passo = 0;
      efeitos.passo(j.correndo, j.agachado);
    }
    coracao -= dt;
    if (sim.medo > 0.35 && coracao <= 0) {
      efeitos.coracao(sim.medo);
      coracao = 1.15 - 0.65 * sim.medo;
    }
    folego -= dt;
    if ((sim.medo > 0.65 || j.exausto) && folego <= 0) {
      efeitos.respiracao(sim.medo);
      folego = 1.7 - 0.7 * sim.medo;
      if (sim.medo > 0.75 && avisoFolego <= 0) {
        eventos.push({ tipo: 'legenda', texto: TEXTOS.legendaOfegante });
        avisoFolego = 10;
      }
    }
    presenca -= dt;
    if (!(sim instanceof Andar1) || presenca > 0 || sim.resolvido || sim.entidade.modo === 'ausente') return eventos;
    presenca = sim.entidade.modo === 'perseguindo' ? 1.8 : 4.5;
    if (sim.zona !== 'fora') return eventos;
    efeitos.batidas(sim.entidade.pos, 0.5);
    if (avisoBatidas <= 0) {
      eventos.push({ tipo: 'legenda', texto: TEXTOS.legendaBatidas, pos: sim.entidade.pos });
      avisoBatidas = 6;
    }
    return eventos;
  };
}
