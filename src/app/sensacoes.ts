import type { Efeitos } from '../audio/efeitos';
import { ehAndar, type Evento, type FaseSim } from '../floors/tipos';
import { cadencia } from '../render/pose';
import { TEXTOS } from '../textos';

/** Passos, coração, respiração e a assinatura sonora da entidade, no ritmo de cada um. */
export function criarSensacoes(efeitos: Efeitos) {
  let passo = 0;
  let voava = false;
  let atravessava = false;
  let investia = false;
  let avisos = 0;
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
    if (j.noAr && !voava && j.subindo > 0) efeitos.pulo();
    if (j.travessia && !atravessava) efeitos.travessia();
    atravessava = j.travessia !== null;
    if (!j.noAr && voava) efeitos.pouso(sim.naAgua === true);
    voava = j.noAr;
    passo = j.movendo && !j.noAr ? passo + dt * j.velocidade : 0;
    // O som cai junto com o pé: uma passada é meia volta do ciclo das pernas.
    if (passo > Math.PI / cadencia(j.correndo, j.agachado)) {
      passo = 0;
      efeitos.passo(j.correndo, j.agachado, sim.naAgua);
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
    const investe = ehAndar(sim) && sim.entidade.investida > 0;
    if (investe && !investia) {
      efeitos.investida(sim.entidade.pos);
      eventos.push({ tipo: 'legenda', texto: TEXTOS.legendaBote, pos: sim.entidade.pos });
      if (avisos++ === 0) eventos.push({ tipo: 'mensagem', texto: TEXTOS.avisoBote });
    }
    investia = investe;
    presenca -= dt;
    if (!ehAndar(sim) || presenca > 0 || sim.resolvido || sim.entidade.modo === 'ausente') return eventos;
    presenca = sim.entidade.modo === 'perseguindo' ? 1.8 : sim.assinatura.pausa;
    if (sim.aSalvo || sim.calada) return eventos;
    efeitos.tocar(sim.assinatura.som, sim.entidade.pos);
    if (avisoBatidas <= 0) {
      eventos.push({ tipo: 'legenda', texto: sim.assinatura.legenda, pos: sim.entidade.pos });
      avisoBatidas = 6;
    }
    return eventos;
  };
}
