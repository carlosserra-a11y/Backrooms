import * as THREE from 'three';
import { ehChefe, TRAJE_PADRAO, type CorDoTraje } from '../core/traje';
import { v } from '../core/math';
import type { FaseSim } from '../floors/tipos';
import { criarJogador } from '../player/jogador';
import { ENTIDADES, type Ficha, type Modelo } from '../render/entidades';
import { descartarCena, fosco, malha } from '../render/malhas';
import { criarProtagonista } from '../render/personagens';

let trajeAtual: CorDoTraje = TRAJE_PADRAO;

interface Voce extends Modelo {
  vestir(traje: CorDoTraje): void;
}
const ehVoce = (m: Modelo | null): m is Voce => m !== null && 'vestir' in m;

/** O seu personagem no palco: respira parado e, de vez em quando, anda no lugar. */
function voce(traje: CorDoTraje): Voce {
  const boneco = criarProtagonista(traje);
  const base = criarJogador(v(0, 0));
  const grupo = new THREE.Group();
  grupo.add(boneco.grupo);
  let antes = 0;
  return {
    grupo,
    vestir: boneco.trocarCor,
    animar(tempo, agitacao) {
      const dt = Math.min(0.1, Math.max(0.001, tempo - antes));
      antes = tempo;
      const movendo = agitacao > 0.5;
      boneco.atualizar({ ...base, movendo, velocidade: movendo ? 1.7 : 0 }, dt, 0.1, tempo);
    },
  };
}

export const FICHAS: readonly Ficha[] = [
  { andar: 'Seu personagem', nome: 'Quem abriu a porta', texto: 'Cientista de campo. Traje selado, ar nas costas e ninguém no rádio.', altura: 1.8, criar: () => voce(trajeAtual) },
  ...ENTIDADES.map((e, i) => ({ ...e, andar: `Andar ${i + 1} · ${e.andar}` })),
];

/** O Bestiário não tem partida: a simulação fica parada. */
const simParada = (): FaseSim => ({
  jogador: criarJogador(v(0, 0)),
  medo: 0,
  atualizar: () => [],
  acaoDisponivel: () => null,
  interagir: () => [],
  mirar: () => {},
  caixas: () => [],
});

function luz(cor: string, forca: number, x: number, y: number, z: number, sombra = false): THREE.DirectionalLight {
  const l = new THREE.DirectionalLight(cor, forca);
  l.position.set(x, y, z);
  l.castShadow = sombra;
  if (sombra) {
    l.shadow.mapSize.set(1024, 1024);
    Object.assign(l.shadow.camera, { left: -5, right: 5, top: 6, bottom: -2, near: 0.5, far: 20 });
  }
  return l;
}

/** Um palco escuro que mostra uma entidade por vez, de frente e se mexendo. */
export function criarGaleria() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#07030a');
  scene.fog = new THREE.Fog('#07030a', 9, 24);
  const chao = malha(new THREE.CircleGeometry(12, 48), fosco('#1d121b'));
  chao.rotation.x = -Math.PI / 2;
  chao.castShadow = false;
  // Luz quente na frente, vermelha por trás e azul de lado: recorta a silhueta.
  const ceu = new THREE.HemisphereLight('#7a6a96', '#12070c', 1.1);
  const frente = luz('#ffe0c0', 2.2, 2.5, 5, -4, true);
  const fundo = luz('#ff2a3d', 3.2, -3, 2.8, 4);
  const lateral = luz('#4a6bff', 1.4, 4, 1.4, 1.5);
  scene.add(chao, ceu, frente, fundo, lateral);

  /** Para escolher a cor do traje a luz fica branca: colorida, ela mentiria. */
  const iluminar = (neutra: boolean): void => {
    ceu.color.set(neutra ? '#d8d8dc' : '#7a6a96');
    ceu.groundColor.set(neutra ? '#3a3836' : '#12070c');
    frente.color.set(neutra ? '#fffaf2' : '#ffe0c0');
    fundo.color.set(neutra ? '#ffffff' : '#ff2a3d');
    fundo.intensity = neutra ? 1.6 : 3.2;
    lateral.color.set(neutra ? '#ffffff' : '#4a6bff');
    lateral.intensity = neutra ? 0.6 : 1.4;
  };

  let modelo: Modelo | null = null;
  let altura = 3;
  let agitacao = 0;
  let volta = 0;

  return {
    id: 'galeria' as const,
    sim: simParada(),
    cena: {
      scene,
      terceira: () => {},
      atualizar(dt: number, tempo: number): void {
        if (!modelo) return;
        // Quieta a maior parte do tempo; de vez em quando mostra como caça.
        agitacao += ((tempo % 9 > 6 ? 1 : 0) - agitacao) * Math.min(1, dt * 3);
        modelo.animar(tempo, agitacao);
        // Você dá a volta inteira, para ver o traje dos dois lados.
        volta += dt * 0.35;
        modelo.grupo.rotation.y = ehVoce(modelo) ? volta : Math.sin(tempo * 0.45) * 0.6;
      },
    },
    mostrar(indice: number, traje: CorDoTraje): void {
      const soTinta = !ehChefe(traje) && !ehChefe(trajeAtual);
      trajeAtual = traje;
      // O seletor de cor chama a cada clique: só a tinta muda, sem refazer o boneco.
      if (indice === 0 && soTinta && ehVoce(modelo)) return modelo.vestir(traje);
      if (modelo) {
        scene.remove(modelo.grupo);
        descartarCena(modelo.grupo);
      }
      const ficha = FICHAS[indice]!;
      modelo = ficha.criar();
      altura = ficha.altura;
      agitacao = 0;
      volta = 0.4;
      iluminar(ehVoce(modelo));
      scene.add(modelo.grupo);
    },
    /** Câmera um pouco para o lado, para o texto não cobrir a entidade. */
    enquadrar(camera: THREE.PerspectiveCamera): void {
      const longe = altura * 0.9 + 1;
      camera.position.set(longe * 0.3, altura * 0.56, -longe);
      camera.rotation.set(-0.02, Math.PI, 0, 'YXZ');
    },
  };
}

export type Galeria = ReturnType<typeof criarGaleria>;
