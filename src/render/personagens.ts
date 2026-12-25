import * as THREE from 'three';
import { TRAJE_PADRAO, type CorDoTraje } from '../core/traje';
import type { Entidade } from '../entity/entidade';
import type { Jogador } from '../player/jogador';
import { capsula, cone, esfera, grupoEm, osso, torneado } from './anatomia';
import { ENTIDADES } from './entidades';
import { bloco, fosco, malha, sombraDeContato } from './malhas';
import { CANELA, COXA, pose, QUADRIL, type Pose } from './pose';

/** Balanço suave de ângulo para o modelo não "teleportar" a rotação. */
const girar = (objeto: THREE.Object3D, yaw: number, dt: number): number => {
  const diferenca = Math.atan2(Math.sin(yaw - objeto.rotation.y), Math.cos(yaw - objeto.rotation.y));
  const passo = diferenca * Math.min(1, dt * 12);
  objeto.rotation.y += passo;
  return passo;
};

const achatada = (objeto: THREE.Object3D, x: number, y: number, z: number): THREE.Object3D => {
  objeto.scale.set(x, y, z);
  return objeto;
};

function paleta() {
  return {
    casaco: fosco('#34466e', { roughness: 0.82 }),
    forro: fosco('#26324f', { roughness: 0.9 }),
    camisa: fosco('#c9c2b4', { roughness: 0.95 }),
    pele: fosco('#d6a283', { roughness: 0.6 }),
    labio: fosco('#a9645c', { roughness: 0.45 }),
    cabelo: fosco('#2e1d18', { roughness: 0.55 }),
    jeans: fosco('#27344a', { roughness: 0.88 }),
    tenis: fosco('#e8e2d6', { roughness: 0.45 }),
    sola: fosco('#8d877c', { roughness: 0.8 }),
    cachecol: fosco('#b8323f', { roughness: 0.95 }),
    couro: fosco('#7d4a38', { roughness: 0.55 }),
    metal: fosco('#caa86a', { roughness: 0.3, metalness: 0.85 }),
    olho: fosco('#f4f0ea', { roughness: 0.15 }),
    iris: fosco('#2c1a12', { roughness: 0.1 }),
  };
}
type Paleta = ReturnType<typeof paleta>;

/** Cabeça com olhos que piscam, sobrancelhas, nariz, boca, orelhas e cabelo em mechas. */
function cabecaDe(p: Paleta) {
  const olhos = [-0.052, 0.052].map((x) =>
    grupoEm(x, 0.118, -0.128, achatada(esfera(0.026, p.olho), 1, 0.75, 0.6), esfera(0.0125, p.iris, 0, 0, -0.016)),
  );
  const mechas = Array.from({ length: 11 }, (_, i) => {
    const x = -0.12 + i * 0.024;
    const mecha = cone(0.028, 0.09 + ((i * 5) % 3) * 0.022, p.cabelo, x, 0.205 - Math.abs(x) * 0.2, -0.125 + x * x * 2, 6);
    mecha.rotation.set(Math.PI - 0.35, 0, x * 2.2 + 0.25);
    return mecha;
  });
  const nariz = cone(0.02, 0.06, p.pele, 0, 0.082, -0.15, 10);
  nariz.rotation.x = -0.35;
  const grupo = grupoEm(
    0,
    0,
    0,
    achatada(esfera(0.15, p.pele, 0, 0.11, 0), 0.94, 1.1, 0.97),
    achatada(esfera(0.085, p.pele, 0, 0.03, -0.05), 1, 0.8, 1),
    ...olhos,
    ...[-0.053, 0.053].map((x) => {
      const sobrancelha = bloco(0.052, 0.012, 0.014, p.cabelo, x, 0.157, -0.14);
      sobrancelha.rotation.z = x * -1.6;
      return sobrancelha;
    }),
    nariz,
    achatada(esfera(0.026, p.labio, 0, 0.038, -0.13), 1.35, 0.42, 0.5),
    ...[-0.142, 0.142].map((x) => achatada(esfera(0.035, p.pele, x, 0.1, 0.005), 0.45, 1, 0.75)),
    malha(new THREE.SphereGeometry(0.163, 28, 20, 0, Math.PI * 2, 0, Math.PI / 2.1), p.cabelo, 0, 0.142, 0.012),
    achatada(esfera(0.135, p.cabelo, 0, 0.11, 0.045), 1.08, 1.05, 0.95),
    ...mechas,
    ...Array.from({ length: 14 }, (_, i) => {
      const a = -1.45 + (i % 7) * 0.48;
      const mecha = cone(0.035, 0.11, p.cabelo, Math.sin(a) * 0.13, (i < 7 ? 0.07 : 0.14) + (i % 3) * 0.008, 0.035 + Math.cos(a) * 0.125, 6);
      mecha.rotation.set(Math.PI - 0.25, a, 0);
      return mecha;
    }),
    ...[-0.135, 0.135].map((x) => achatada(esfera(0.055, p.cabelo, x, 0.13, 0.03), 0.55, 1.5, 0.9)),
  );
  grupo.children[grupo.children.length - 1]!.position.y = 0.13;
  return { grupo, olhos };
}

/** Braço: ombro, cotovelo, punho e mão com polegar e dedos. */
function bracoDe(p: Paleta, lado: -1 | 1) {
  const dedos = [-0.027, -0.009, 0.009, 0.027].map((z) => capsula(0.0085, 0.045, p.pele, 0, -0.095, z));
  const polegar = capsula(0.01, 0.035, p.pele, -lado * 0.028, -0.05, -0.028);
  polegar.rotation.set(0.5, 0, -lado * 0.5);
  const mao = grupoEm(0, -0.27, 0, achatada(esfera(0.04, p.pele, 0, -0.045, 0), 0.6, 1.2, 1), ...dedos, polegar);
  const antebraco = grupoEm(0, -0.29, 0, osso(0.25, 0.055, 0.04, p.casaco), capsula(0.046, 0.025, p.forro, 0, -0.245, 0), mao);
  const ombro = grupoEm(lado * 0.245, 0.43, 0, osso(0.29, 0.072, 0.056, p.casaco), antebraco);
  ombro.rotation.z = lado * 0.09;
  return { ombro, antebraco, mao };
}

/** Perna: quadril, joelho e tornozelo, com tênis de sola e cadarço. */
function pernaDe(p: Paleta, lado: -1 | 1) {
  const pe = grupoEm(
    0,
    -CANELA,
    0,
    achatada(capsula(0.065, 0.12, p.tenis, 0, -0.012, -0.045), 1, 1, 0.82).rotateX(Math.PI / 2),
    bloco(0.128, 0.026, 0.25, p.sola, 0, -0.058, -0.045),
    capsula(0.053, 0.035, p.tenis, 0, 0.012, 0),
    ...[-0.075, -0.045, -0.015].map((z) => bloco(0.075, 0.008, 0.01, p.camisa, 0, 0.05, z)),
  );
  const canela = grupoEm(0, -COXA, 0, osso(CANELA, 0.072, 0.052, p.jeans), capsula(0.062, 0.02, p.jeans, 0, -CANELA + 0.06, 0), pe);
  const coxa = grupoEm(lado * 0.105, 0, 0, osso(COXA, 0.098, 0.073, p.jeans), canela);
  return { coxa, canela, pe };
}

/**
 * Protagonista articulado: quadril, coluna, ombros, cotovelos, joelhos e tornozelos.
 * Os ângulos vêm de `pose` e são suavizados a cada quadro.
 */
export function criarProtagonista(_traje: CorDoTraje = TRAJE_PADRAO) {
  const p = paleta();
  const pernas = [pernaDe(p, -1), pernaDe(p, 1)] as const;
  const bracos = [bracoDe(p, -1), bracoDe(p, 1)] as const;
  const { grupo: cabeca, olhos } = cabecaDe(p);
  cabeca.position.y = 0.6;

  const jaqueta = achatada(
    torneado([[0.02, 0], [0.16, 0.01], [0.155, 0.13], [0.2, 0.34], [0.215, 0.43], [0.13, 0.52], [0.06, 0.545]], p.casaco),
    1.08,
    1,
    0.74,
  );
  const gola = malha(new THREE.TorusGeometry(0.085, 0.042, 12, 28), p.cachecol, 0, 0.545, -0.005);
  gola.rotation.x = Math.PI / 2 - 0.12;
  const pontaDoCachecol = grupoEm(
    0.085,
    0.53,
    0.14,
    bloco(0.095, 0.2, 0.028, p.cachecol, 0, -0.1, 0.01),
    ...[-0.03, 0, 0.03].map((x) => capsula(0.006, 0.05, p.cachecol, x, -0.23, 0.01)),
  );
  const capuz = achatada(esfera(0.13, p.forro, 0, 0.47, 0.11), 1.25, 0.75, 0.8);
  const mochila = grupoEm(
    0,
    0.25,
    0.215,
    achatada(capsula(0.11, 0.14, p.couro), 1.35, 1, 0.75),
    bloco(0.25, 0.09, 0.02, p.forro, 0, 0.09, 0.085),
    bloco(0.18, 0.11, 0.05, p.couro, 0, -0.07, 0.085),
    bloco(0.035, 0.03, 0.012, p.metal, 0, -0.02, 0.115),
  );
  const pingente = malha(new THREE.OctahedronGeometry(0.032), fosco('#f2d27a', { emissive: '#8a6a20' }), 0.14, -0.1, 0.02);
  mochila.add(pingente);
  const detalhes = [
    bloco(0.075, 0.2, 0.012, p.camisa, 0, 0.42, -0.148),
    bloco(0.012, 0.36, 0.012, p.metal, 0, 0.2, -0.139),
    ...[-0.043, 0.043].map((x) => {
      const lapela = bloco(0.035, 0.22, 0.014, p.forro, x, 0.42, -0.153);
      lapela.rotation.z = x * 3.4;
      return lapela;
    }),
    ...[-0.12, 0.12].map((x) => bloco(0.042, 0.42, 0.028, p.couro, x, 0.31, -0.145)),
    ...[-0.1, 0.1].map((x) => bloco(0.085, 0.012, 0.02, p.forro, x, 0.15, -0.135)),
  ];

  const ombros = grupoEm(0, 0, 0, jaqueta, gola, pontaDoCachecol, capuz, mochila, ...detalhes, capsula(0.045, 0.05, p.pele, 0, 0.575, 0), cabeca, bracos[0].ombro, bracos[1].ombro);
  const coluna = grupoEm(0, 0.02, 0, ombros);
  const corpo = grupoEm(
    0,
    QUADRIL,
    0,
    achatada(capsula(0.125, 0.07, p.jeans, 0, -0.01, 0), 1.15, 0.9, 0.8),
    achatada(malha(new THREE.TorusGeometry(0.145, 0.018, 8, 28), p.couro, 0, 0.055, 0).rotateX(Math.PI / 2), 1.08, 0.74, 1),
    bloco(0.04, 0.032, 0.012, p.metal, 0, 0.055, -0.115),
    pernas[0].coxa,
    pernas[1].coxa,
    coluna,
  );
  const grupo = grupoEm(0, 0, 0, corpo, sombraDeContato(0.42));

  let fase = 0;
  let inclinacao = 0;
  let atual: Pose | null = null;

  /** Leva cada ângulo até o alvo aos poucos: começar e parar ficam macios. */
  const suavizar = (alvo: Pose, dt: number): Pose => {
    if (!atual) return (atual = alvo);
    const k = 1 - Math.exp(-dt * 16);
    const chaves = Object.keys(alvo) as (keyof Pose)[];
    atual = Object.fromEntries(chaves.map((c) => [c, atual![c] + (alvo[c] - atual![c]) * k])) as unknown as Pose;
    return atual;
  };

  return {
    grupo,
    atualizar(j: Jogador, dt: number, medo: number, tempo: number): void {
      grupo.position.set(j.pos.x, 0, j.pos.z);
      const giro = girar(grupo, j.yaw, dt);
      // Inclina um pouco para dentro da curva.
      inclinacao += (THREE.MathUtils.clamp((giro / Math.max(dt, 0.001)) * 0.035, -0.12, 0.12) - inclinacao) * Math.min(1, dt * 6);
      fase += dt * j.velocidade * (j.correndo ? 2.3 : 3.1);
      const a = suavizar(pose({ fase, movendo: j.movendo, correndo: j.correndo, agachado: j.agachado, tempo, pitch: j.pitch }), dt);

      corpo.position.y = QUADRIL + a.altura;
      corpo.rotation.z = inclinacao;
      coluna.rotation.x = a.tronco;
      ombros.rotation.y = a.torcao;
      cabeca.rotation.set(a.cabeca, -a.torcao * 0.8 + Math.sin(tempo * 2.7) * medo * 0.22, 0);
      const angulos = [
        [a.quadrilE, a.joelhoE, a.tornozeloE, a.ombroE, a.cotoveloE],
        [a.quadrilD, a.joelhoD, a.tornozeloD, a.ombroD, a.cotoveloD],
      ] as const;
      angulos.forEach(([quadril, joelho, tornozelo, ombro, cotovelo], i) => {
        pernas[i]!.coxa.rotation.x = quadril;
        pernas[i]!.canela.rotation.x = joelho;
        pernas[i]!.pe.rotation.x = tornozelo;
        bracos[i]!.ombro.rotation.x = ombro;
        bracos[i]!.antebraco.rotation.x = cotovelo;
        bracos[i]!.mao.rotation.x = cotovelo * 0.15;
      });

      // Respira mais forte, pisca mais e treme quando tem medo.
      const folego = Math.sin(tempo * (2 + medo * 6)) * (0.012 + medo * 0.022);
      jaqueta.scale.set(1.08 + folego, 1, 0.74 + folego * 1.5);
      const piscando = tempo % (4.2 - medo * 2.5) < 0.12;
      olhos.forEach((olho) => (olho.scale.y = piscando ? 0.1 : 1));
      pontaDoCachecol.rotation.x = 0.08 + j.velocidade * 0.11 + Math.sin(tempo * 7) * 0.04 * j.velocidade;
      mochila.position.y = 0.25 + (j.movendo ? Math.abs(Math.cos(fase)) * 0.012 : 0);
      pingente.position.x = 0.14 + Math.sin(tempo * 38) * 0.02 * medo;
    },
  };
}

/** O Vizinho no jogo: o modelo do bestiário seguindo a simulação. */
export function criarVizinho() {
  const modelo = ENTIDADES[0]!.criar();
  const { grupo } = modelo;
  // Um pouco menor que no Bestiário, para o telhado não atravessar o teto das casas.
  grupo.scale.setScalar(0.92);
  let agitacao = 0;

  return {
    grupo,
    atualizar(e: Entidade, dt: number, tempo: number): void {
      grupo.visible = e.modo !== 'ausente';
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
  };
}
