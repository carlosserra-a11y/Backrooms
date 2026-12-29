import * as THREE from 'three';
import { criarRng } from '../core/rng';
import { capsula, enrugar, esfera, grupoEm, osso, torneado } from './anatomia';
import { esculpirRosto, fio, fundir } from './chefes';
import type { Modelo } from './entidades';
import { bloco, fosco, malha } from './malhas';
import { braco, dentes, espasmo, garra } from './partes';
import { encarnado, globo, olhoVivo } from './pele';

export interface Mae extends Modelo {
  rosto: THREE.Object3D;
  /** 0 = de pé; 1 = sentada à mesa, mãos no colo, em paz. */
  sentar(quanto: number): void;
}

/** Altura do quadril em pé. */
const QUADRIL = 1.14;

/** 6. Quem Chama Para o Jantar: avental passado, coque, colher de pau e uma boca que desce demais quando chama. */
export function quemChama(): Mae {
  const rng = criarRng(66);
  const vestido = fosco('#6d3431', { roughness: 0.94 });
  const estampa = fosco('#c79a72', { roughness: 0.94 });
  const linho = fosco('#d8cbad', { roughness: 0.96 });
  const renda = fosco('#ece2cb', { roughness: 0.98 });
  const pele = fosco('#b39a87', { roughness: 0.5 });
  const unha = fosco('#6b1f1e', { roughness: 0.25 });
  const cabelo = fosco('#3d281b', { roughness: 0.46 });
  const grisalho = fosco('#8d8074', { roughness: 0.5 });
  const madeira = fosco('#7f5836', { roughness: 0.75 });
  const perola = fosco('#e8dfcc', { roughness: 0.18 });
  const breu = fosco('#070404', { roughness: 0.6 });

  const busto = torneado([[0.15, -0.02], [0.148, 0.06], [0.165, 0.2], [0.2, 0.36], [0.215, 0.48], [0.2, 0.6], [0.13, 0.7], [0.062, 0.74]], vestido);
  busto.scale.z = 0.74;
  enrugar(busto, 0.012, 9);
  const gola = [-1, 1].map((s) => {
    const m = malha(new THREE.SphereGeometry(1, 14, 8).scale(0.075, 0.014, 0.05), renda, s * 0.062, 0.7, -0.09);
    m.rotation.set(0.75, s * 0.5, s * -0.28);
    return m;
  });
  const colar = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 14 - 0.5) * 2.6;
    return malha(new THREE.SphereGeometry(0.0095, 8, 6), perola, Math.sin(a) * 0.082, 0.735 - Math.cos(a) * 0.055, -0.035 - Math.cos(a) * 0.075);
  });
  const peitilho = bloco(0.23, 0.36, 0.014, linho, 0, 0.27, -0.156);
  peitilho.rotation.x = -0.1;
  const tiras = [-1, 1].map((s) => fio([[s * 0.1, 0.44, -0.172], [s * 0.125, 0.6, -0.14], [s * 0.12, 0.7, -0.02], [s * 0.05, 0.46, 0.17], [0, 0.04, 0.13]], 0.011, linho));
  const cintura = malha(new THREE.CylinderGeometry(0.156, 0.16, 0.06, 28).scale(1, 1, 0.78), linho, 0, 0.03, 0);
  // Laço grande nas costas: por trás ela ainda parece alguém.
  const laco = [-1, 1].flatMap((s) => {
    const alca = malha(new THREE.TorusGeometry(0.075, 0.024, 8, 18).scale(1, 0.62, 0.5), linho, s * 0.085, 0.045, 0.145);
    alca.rotation.z = s * 0.3;
    const ponta = bloco(0.05, 0.42, 0.01, linho, s * 0.05, -0.18, 0.165);
    ponta.rotation.set(0.12, 0, s * 0.12);
    return [alca, ponta];
  });
  const tronco = fundir(grupoEm(0, 0, 0, busto, ...gola, ...colar, peitilho, ...tiras, cintura, ...laco));

  const pano = torneado([[0.36, -0.86], [0.355, -0.83], [0.31, -0.6], [0.26, -0.3], [0.2, -0.08], [0.155, 0.02]], vestido);
  enrugar(pano, 0.022, 23);
  const flores = Array.from({ length: 54 }, () => {
    const [a, y] = [rng() * Math.PI * 2, -0.8 + rng() * 0.7];
    const r = 0.2 + (-y / 0.86) * 0.165;
    const f = malha(new THREE.CircleGeometry(0.013 + rng() * 0.008, 6), estampa, Math.sin(a) * (r + 0.006), y, Math.cos(a) * (r + 0.006));
    f.rotation.set(-0.2, a, 0, 'YXZ');
    return f;
  });
  const avental = malha(new THREE.CylinderGeometry(0.212, 0.366, 0.66, 18, 6, true, Math.PI - 0.72, 1.44), linho, 0, -0.35, -0.006);
  linho.side = THREE.DoubleSide;
  const babado = malha(new THREE.CylinderGeometry(0.366, 0.4, 0.075, 40, 1, true, Math.PI - 0.72, 1.44), renda, 0, -0.71, -0.006);
  renda.side = THREE.DoubleSide;
  const bolso = bloco(0.15, 0.12, 0.012, renda, 0.07, -0.33, -0.302);
  bolso.rotation.x = 0.21;
  const saia = fundir(grupoEm(0, 0, 0, pano, ...flores, avental, babado, bolso));

  const pernas = [-1, 1].map((lado) => {
    const pe = grupoEm(0, -0.52, 0, malha(new THREE.SphereGeometry(1, 14, 10).scale(0.052, 0.042, 0.125), breu, 0, -0.03, -0.05), bloco(0.05, 0.06, 0.05, breu, 0, -0.055, 0.06));
    const canela = grupoEm(0, -0.52, 0, osso(0.52, 0.055, 0.036, pele), fundir(pe));
    return { coxa: grupoEm(lado * 0.09, 0, 0, osso(0.52, 0.085, 0.058, pele), canela), canela };
  });

  // Colher de pau, comprida como tudo nela.
  const colher = fundir(grupoEm(0, -0.1, -0.015, capsula(0.011, 0.58, madeira, 0, -0.16, 0), malha(new THREE.SphereGeometry(1, 14, 10).scale(0.042, 0.066, 0.018), madeira, 0, -0.5, 0)));
  colher.rotation.x = -0.9;
  const punho = fundir(garra(pele, unha, 0.95));
  const bracos = [-1, 1].map((lado) => ({
    lado,
    ...braco(lado, 0.205, 0.6, 0.56, pele, lado > 0 ? grupoEm(0, 0, 0, fundir(garra(pele, unha, 0.8)), colher) : punho),
  }));
  for (const { ombro, lado } of bracos) {
    const manga = malha(new THREE.SphereGeometry(1, 18, 12).scale(0.095, 0.115, 0.095), vestido, lado * -0.004, -0.045, 0);
    enrugar(manga, 0.03, 3 + lado);
    ombro.add(fundir(grupoEm(0, 0, 0, manga, malha(new THREE.TorusGeometry(0.066, 0.012, 6, 18).rotateX(Math.PI / 2), renda, 0, -0.145, 0))));
  }

  const [l, a, f] = [0.112, 0.162, 0.13] as const;
  const cara = esculpirRosto({ medidas: [l, a, f], pele: '#bda592', boca: 0.05, tipo: 'goela' });
  const olhar = olhoVivo('#4a3216', 0.2, '#a8967a', 0.1);
  const olhos = fundir(grupoEm(0, 0, 0, globo(0.022, olhar, -l * 0.39, a * 0.2, -f * 0.47, 0.05), globo(0.021, olhar, l * 0.37, a * 0.17, -f * 0.47, -0.16)));
  const marfim = fosco('#b7a67f', { roughness: 0.3 });
  const deCima = fundir(grupoEm(0, 0, 0, dentes(0.074, 9, true, marfim, 12)));
  const deBaixo = fundir(grupoEm(0, 0, 0, dentes(0.062, 8, false, marfim, 13)));
  const casco = malha(new THREE.SphereGeometry(1, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(l * 1.05, a * 0.86, f * 1.05), breu, 0, a * 0.14, 0.022);
  casco.rotation.x = 0.5;
  enrugar(casco, 0.03, 31);
  // Mechas penteadas da testa e das têmporas até o coque.
  const mechas = Array.from({ length: 58 }, (_, i) => {
    const t = (i / 57) * 2 - 1;
    const lado = t * 1.62;
    const [x, y] = [Math.sin(lado) * l * 1.06, a * (0.5 + Math.cos(lado) * 0.14 - Math.abs(t) ** 3 * 0.42)];
    const z = -f * Math.cos(lado) * 0.86 + 0.012;
    const solta = (rng() - 0.5) * 0.012;
    return fio([[x, y, z], [x * 1.04 + solta, y + a * 0.2, z * 0.45 + 0.02], [x * 0.72, a * (0.95 + rng() * 0.05), 0.045], [x * 0.2, a * 0.78, 0.1]], 0.0046 + rng() * 0.0036, rng() < 0.3 ? grisalho : cabelo);
  });
  const coque = malha(new THREE.SphereGeometry(0.078, 20, 14).scale(1.05, 0.9, 1), cabelo, 0, a * 0.72, 0.1);
  enrugar(coque, 0.09, 41);
  const ondas = Array.from({ length: 5 }, (_, i) => {
    const m = malha(new THREE.TorusGeometry(0.05 + i * 0.006, 0.009, 6, 20), cabelo, 0, a * 0.72, 0.1);
    m.rotation.set(0.5 + i * 0.5, i * 0.7, 0);
    return m;
  });
  const soltos = Array.from({ length: 12 }, (_, i) => {
    const s = i % 2 ? 1 : -1;
    const [x, z] = [s * (l * 0.92 + rng() * 0.012), -0.05 + rng() * 0.09];
    return fio([[x * 0.75, a * 0.72, z], [x * 1.08, a * 0.2, z - 0.01], [x * (1.05 + rng() * 0.2), -a * (0.5 + rng() * 0.7), z - rng() * 0.03]], 0.0022, cabelo);
  });
  const brincos = [-1, 1].map((s) => esfera(0.011, perola, s * l * 1.01, -a * 0.32, 0.012));
  const cabeleira = fundir(grupoEm(0, 0, 0, casco, ...mechas, coque, ...ondas, ...soltos, ...brincos));
  const cabeca = grupoEm(0, 0.23, -0.02, cara, olhos, deCima, deBaixo, cabeleira);
  const mira = grupoEm(0, -0.03, 0);
  cabeca.add(mira);
  const pescoco = grupoEm(0, 0.7, 0, osso(0.17, 0.042, 0.055, pele).translateY(0.17), cabeca);
  const corpo = grupoEm(0, QUADRIL, 0, tronco, saia, ...pernas.map((p) => p.coxa), ...bracos.map((b) => b.ombro), pescoco);
  const grupo = grupoEm(0, 0, 0, corpo);
  let senta = 0;

  return encarnado<Mae>({
    grupo,
    rosto: mira,
    cabeca,
    escancarar: () => void (senta = 0),
    sentar: (quanto) => void (senta = quanto),
    animar(tempo, agitacao) {
      const s = senta * senta * (3 - 2 * senta);
      const pe = 1 - s;
      const passo = Math.sin(tempo * 3.4);
      const respira = Math.sin(tempo * 1.1) * 0.012;
      // De tempos em tempos ela chama: a mão convida e a boca desce.
      const chama = Math.max(0, Math.sin(tempo * 1.2)) ** 2 * pe;
      corpo.position.set(0, QUADRIL - s * 0.56 - Math.abs(passo) * 0.02 * pe, 0);
      corpo.rotation.set((-0.05 - agitacao * 0.2) * pe, passo * 0.05 * pe, passo * 0.022 * pe);
      tronco.scale.z = 1 + respira;
      // Sentada, o pano cai sobre o colo.
      saia.scale.set(1, 1 - s * 0.56, 1 + s * 0.42);
      saia.position.z = -s * 0.13;
      pernas.forEach(({ coxa, canela }, i) => {
        const anda = passo * (i ? -1 : 1) * pe;
        coxa.rotation.x = anda * 0.36 + s * 1.48;
        canela.rotation.x = -Math.max(0, -anda) * 0.6 - s * 1.45;
      });
      bracos.forEach(({ lado, ombro, antebraco }, i) => {
        const convida = i === 0 ? chama * (1 - agitacao) : 0;
        ombro.rotation.x = (0.12 + convida * 1.05 + Math.min(1, agitacao * 1.2) * (i ? 1.05 : 1.42)) * pe + s * 0.55;
        ombro.rotation.z = lado * (0.12 + agitacao * 0.1 * pe) - lado * s * 0.24;
        ombro.rotation.y = lado * s * 0.32;
        antebraco.rotation.x = (0.35 + convida * (0.65 + Math.sin(tempo * 5) * 0.35) + (i ? 0.3 : 0)) * pe + s * 1.05;
      });
      punho.rotation.x = chama * Math.sin(tempo * 5) * 0.6 * (1 - agitacao);
      colher.visible = s < 0.6;
      pescoco.scale.y = 1 + agitacao * 0.85 * pe;
      pescoco.rotation.x = agitacao * 0.16 * pe - s * 0.05;
      // A cabeça pende como quem espera resposta.
      cabeca.rotation.set(agitacao * 0.05 - s * 0.16, 0, (-0.3 + espasmo(tempo, 6) * 0.26 + Math.sin(tempo * 0.8) * 0.07) * (1 - agitacao * 0.8) * pe);
      const abre = Math.min(1, (chama * 0.55 * (1 - agitacao) + agitacao * agitacao * 1.15) * pe);
      cara.morphTargetInfluences![0] = abre;
      deCima.position.set(0, -a * (0.31 - abre * 0.13), -f * (0.72 + abre * 0.1));
      deCima.scale.set(1 + abre * 0.25, 0.3 + abre * 0.42, 1);
      deBaixo.position.set(0, -a * (0.56 + abre * 0.8), -f * (0.66 - abre * 0.12));
      deBaixo.scale.set(1, 0.3 + abre * 0.5, 1);
      olhos.scale.setScalar(1);
      olhos.visible = s < 0.75;
    },
  });
}
