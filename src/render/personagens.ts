import * as THREE from 'three';
import { APARENCIAS_DE_CHEFE, ehChefe, TRAJE_PADRAO, type AparenciaDeChefe, type CorDoTraje } from '../core/traje';
import type { Entidade } from '../entity/entidade';
import type { Jogador } from '../player/jogador';
import { darBote } from './chefes';
import { ENTIDADES } from './entidades';
import { sombraDeContato } from './malhas';
import { alturaNoChao, cadencia, pose, QUADRIL, type EntradaDaPose, type Pose } from './pose';
import { criarTraje } from './traje';

/** Balanço suave de ângulo para o modelo não "teleportar" a rotação. */
const girar = (objeto: THREE.Object3D, yaw: number, dt: number): number => {
  const diferenca = Math.atan2(Math.sin(yaw - objeto.rotation.y), Math.cos(yaw - objeto.rotation.y));
  const passo = diferenca * Math.min(1, dt * 12);
  objeto.rotation.y += passo;
  return passo;
};

/** Abertura dos braços e das pernas em pé: o traje é largo e não deixa colar. */
const BRACO_ABERTO = 0.17;
const PERNA_ABERTA = 0.035;

/** Altura de quem veste a aparência de um chefe: um pouco maior que gente, mas passa nas portas. */
const ALTURA_DO_DISFARCE = 2.02;

/** A aparência de um chefe vencido, andando com os comandos de quem joga. */
function criarDisfarce(id: AparenciaDeChefe) {
  const { criar, altura } = ENTIDADES[APARENCIAS_DE_CHEFE.findIndex((a) => a.id === id)]!;
  const modelo = criar();
  modelo.grupo.userData.vestido = true;
  const { grupo } = modelo;
  // A luz do chefe fica com o chefe: uma a mais pesaria em todos os materiais do andar.
  const luzes: THREE.Object3D[] = [];
  grupo.traverse((o) => void (o instanceof THREE.Light && luzes.push(o)));
  luzes.forEach((l) => l.removeFromParent());
  const escala = ALTURA_DO_DISFARCE / altura;
  let [pes, agitacao, baixo] = [0, 0, 1];
  return {
    grupo,
    trocarCor: (_: CorDoTraje): void => {},
    atualizar(j: Jogador, dt: number, _medo: number, tempo: number, _naAgua = false): void {
      pes = Math.abs(j.altura - pes) > 1.5 ? j.altura : pes + (j.altura - pes) * Math.min(1, dt * (j.noAr ? 24 : 10));
      const alvo = !j.movendo || j.sentado ? 0 : j.correndo ? 0.9 : 0.42;
      agitacao += (alvo - agitacao) * Math.min(1, dt * 6);
      baixo += ((j.agachado || j.sentado ? 0.68 : 1) - baixo) * Math.min(1, dt * 10);
      grupo.scale.set(escala, escala * baixo, escala);
      girar(grupo, j.yaw, dt);
      modelo.animar(tempo, agitacao);
      grupo.position.set(j.pos.x, pes, j.pos.z);
    },
  };
}

/** Quem joga: o cientista na cor escolhida ou a aparência de um chefe vencido. */
export const criarProtagonista = (traje: CorDoTraje = TRAJE_PADRAO) => (ehChefe(traje) ? criarDisfarce(traje) : criarCientista(traje));

/**
 * Protagonista: cientista de traje de proteção, uma malha só vestida em ossos.
 * Os ângulos vêm de `pose`; ao mudar de movimento, a diferença some aos poucos.
 */
function criarCientista(traje: CorDoTraje) {
  const { grupo, ossos, trocarCor } = criarTraje(traje);
  // Nos testes não há canvas para desenhar a mancha do chão.
  const sombra = typeof document === 'undefined' ? null : sombraDeContato(0.42);
  if (sombra) grupo.add(sombra);
  const lados = [
    { sinal: -1, coxa: ossos.coxaE, canela: ossos.canelaE, pe: ossos.peE, ombro: ossos.ombroE, antebraco: ossos.antebracoE, mao: ossos.maoE },
    { sinal: 1, coxa: ossos.coxaD, canela: ossos.canelaD, pe: ossos.peD, ombro: ossos.ombroD, antebraco: ossos.antebracoD, mao: ossos.maoD },
  ] as const;
  const ombroY = ossos.ombroE.position.y;

  let fase = 0;
  let inclinacao = 0;
  let desvio = 0;
  let olhar = 0;
  let folegoFase = 0;
  let modo = -1;
  let ultimoX = 0;
  let ultimoZ = 0;
  let pes = 0;
  let ladeira = 0;
  let ar = 0;
  let agua = 0;
  let sentado = 0;
  let apoiado = 0;
  /** Quanto o corpo se joga para a frente ao arrancar, ou para trás ao frear. */
  let arranco = 0;
  let ritmoDeAntes = 0;
  const entrada: EntradaDaPose = { fase: 0, movendo: false, correndo: false, agachado: false, tempo: 0, pitch: 0 };
  const alvo = pose(entrada);
  const atual = { ...alvo };
  const sobra = { ...alvo };
  const chaves = Object.keys(alvo) as (keyof Pose)[];
  chaves.forEach((c) => (sobra[c] = 0));

  /** Guarda o salto entre a pose antiga e a nova e o dissolve: sem tranco e sem atraso no passo. */
  const suavizar = (j: Jogador, dt: number): void => {
    pose(entrada, alvo);
    const novo = (j.movendo ? 1 : 0) + (j.correndo ? 2 : 0) + (j.agachado ? 4 : 0);
    if (modo >= 0 && novo !== modo) for (const c of chaves) sobra[c] = atual[c] - alvo[c];
    modo = novo;
    const resta = Math.exp(-dt * 9);
    for (const c of chaves) {
      sobra[c] *= resta;
      atual[c] = alvo[c] + sobra[c];
    }
  };

  /** Lado e sentido do passo: de costas o ciclo anda ao contrário, de lado o quadril vira. */
  const rumo = (j: Jogador, dt: number): number => {
    const dx = j.pos.x - ultimoX;
    const dz = j.pos.z - ultimoZ;
    ultimoX = j.pos.x;
    ultimoZ = j.pos.z;
    const andou = Math.hypot(dx, dz);
    let sentido = 1;
    let vira = 0;
    if (j.movendo && andou > 1e-4 && andou < 1) {
      const frente = -(dx * Math.sin(j.yaw) + dz * Math.cos(j.yaw)) / andou;
      const direita = (dx * Math.cos(j.yaw) - dz * Math.sin(j.yaw)) / andou;
      sentido = frente < -0.3 ? -1 : 1;
      vira = -direita * sentido * 0.6;
    }
    desvio += (vira - desvio) * Math.min(1, dt * 8);
    return sentido;
  };

  return {
    grupo,
    trocarCor,
    atualizar(j: Jogador, dt: number, medo: number, tempo: number, naAgua = false): void {
      const antes = pes;
      if (Math.abs(j.altura - pes) > 1.5) pes = j.altura;
      else pes += (j.altura - pes) * Math.min(1, dt * (j.noAr ? 24 : 10));
      const inclina = dt > 0 && !j.noAr && j.velocidade > 0.1 ? THREE.MathUtils.clamp((pes - antes) / dt / j.velocidade, -0.7, 0.7) : 0;
      ladeira += (inclina - ladeira) * Math.min(1, dt * 7);
      apoiado += ((j.travessia ? 1 : 0) - apoiado) * Math.min(1, dt * (j.travessia ? 16 : 10));
      const puxao = dt > 0 && !j.noAr ? THREE.MathUtils.clamp(((j.velocidade - ritmoDeAntes) / dt) * 0.012, -0.16, 0.2) : 0;
      ritmoDeAntes = j.velocidade;
      arranco += (puxao - arranco) * Math.min(1, dt * 9);
      ar += ((j.noAr && !j.sentado && !j.travessia ? 1 : 0) - ar) * Math.min(1, dt * (j.noAr ? 13 : 9));
      agua += ((naAgua ? 1 : 0) - agua) * Math.min(1, dt * 6);
      sentado += ((j.sentado ? 1 : 0) - sentado) * Math.min(1, dt * 8);
      if (sombra) sombra.visible = !j.noAr;
      grupo.position.set(j.pos.x, pes, j.pos.z);
      const giro = girar(grupo, j.yaw, dt);
      // Inclina um pouco para dentro da curva.
      inclinacao += (THREE.MathUtils.clamp((giro / Math.max(dt, 0.001)) * 0.03, -0.1, 0.1) - inclinacao) * Math.min(1, dt * 6);
      fase += dt * j.velocidade * cadencia(j.correndo, j.agachado) * rumo(j, dt);
      olhar += (j.pitch - olhar) * Math.min(1, dt * 14);
      entrada.fase = fase;
      entrada.tempo = tempo;
      entrada.pitch = olhar;
      entrada.movendo = j.movendo;
      entrada.correndo = j.correndo;
      entrada.agachado = j.agachado;
      entrada.ladeira = ladeira;
      entrada.ar = ar;
      entrada.agua = agua;
      entrada.sentado = sentado;
      entrada.apoiado = apoiado;
      suavizar(j, dt);
      const a = atual;

      // A altura sai dos ângulos já suavizados: a bota de apoio fica sempre no chão.
      // Sentado, quem encosta é a bacia.
      ossos.raiz.position.y = (QUADRIL + alturaNoChao(a) + a.voo) * (1 - sentado) + 0.2 * sentado;
      ossos.raiz.rotation.y = desvio + a.bacia;
      ossos.coluna.rotation.set(a.tronco * 0.55 - arranco, a.torcao * 0.4 - desvio * 0.6 - a.bacia, a.gingado + inclinacao);
      ossos.peito.rotation.set(a.tronco * 0.45, a.torcao * 0.6 - desvio * 0.4, -a.gingado * 0.5);
      ossos.cabeca.rotation.set(a.cabeca, -a.torcao * 0.9 + Math.sin(tempo * 2.7) * medo * 0.22, -a.gingado * 0.5 - inclinacao * 0.6);

      // Com medo respira mais rápido e mais fundo, e os ombros sobem junto.
      folegoFase += dt * (1.6 + medo * 5 + (j.correndo ? 2.5 : 0));
      const folego = Math.sin(folegoFase) * (0.014 + medo * 0.03);
      ossos.folego.scale.set(1 + folego, 1, 1 + folego * 1.8);

      for (const l of lados) {
        const e = l.sinal < 0;
        l.coxa.rotation.set(e ? a.quadrilE : a.quadrilD, 0, l.sinal * PERNA_ABERTA);
        l.canela.rotation.x = e ? a.joelhoE : a.joelhoD;
        l.pe.rotation.set(e ? a.tornozeloE : a.tornozeloD, 0, -l.sinal * PERNA_ABERTA);
        const cotovelo = e ? a.cotoveloE : a.cotoveloD;
        l.ombro.position.y = ombroY + folego * 0.35 + medo * 0.012;
        l.ombro.rotation.set(e ? a.ombroE : a.ombroD, 0, l.sinal * (BRACO_ABERTO + a.asas));
        // O antebraço fecha um pouco para a frente do corpo.
        l.antebraco.rotation.set(cotovelo, 0, -l.sinal * (0.06 + cotovelo * 0.12));
        l.mao.rotation.set(cotovelo * 0.12, 0, Math.sin(tempo * 31 + l.sinal) * 0.03 * medo);
      }
      ossos.etiqueta.rotation.set(a.tronco * -0.6 + Math.sin(fase * 2) * 0.12 * Math.min(1, j.velocidade), 0, Math.sin(tempo * 38) * 0.3 * medo);
    },
  };
}

/** O Vizinho no jogo: o modelo do bestiário seguindo a simulação. */
export function criarVizinho() {
  const modelo = ENTIDADES[0]!.criar();
  const { grupo } = modelo;
  // A lamparina nunca sai da cena, só apaga: mudar a conta de luzes recompila todos os shaders, bem na hora do susto.
  const corpo = grupo.children.filter((o) => !(o instanceof THREE.Light));
  const luzes = grupo.children.filter((o) => o instanceof THREE.Light).map((luz) => ({ luz, forca: luz.intensity }));
  let agitacao = 0;

  return {
    grupo,
    atualizar(e: Entidade, dt: number, tempo: number): void {
      const presente = e.modo !== 'ausente';
      // Um pouco menor que no Bestiário, para o telhado não atravessar o teto das casas.
      grupo.scale.setScalar(0.92);
      for (const o of corpo) o.visible = presente;
      for (const { luz, forca } of luzes) luz.intensity = presente ? forca : 0;
      grupo.position.set(e.pos.x, 0, e.pos.z);
      girar(grupo, e.yaw, dt);
      const batendo = e.modo === 'batendo' && e.paradaPor > 0;
      const parado = batendo || e.modo === 'na_casa' || e.modo === 'vencida';
      const alvo = e.modo === 'perseguindo' ? 1 : parado ? 0 : 0.3;
      agitacao += (alvo - agitacao) * Math.min(1, dt * 4);
      modelo.animar(tempo, agitacao);
      // Três batidas, pausa: no mesmo ritmo do som.
      if (batendo) modelo.bater?.(tempo);
    },
    bote: (camera: THREE.Camera, tempo: number, t: number, tremer: boolean): void => darBote(modelo, camera, tempo, t, tremer),
  };
}
