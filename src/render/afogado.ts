import * as THREE from 'three';
import { criarRng } from '../core/rng';
import { enrugar, esfera, grupoEm, osso, torneado } from './anatomia';
import { curvaInvertida, esculpirRosto, fio, fundir } from './chefes';
import type { Modelo } from './entidades';
import { bloco, fosco, malha } from './malhas';
import { braco, espasmo, garra } from './partes';
import { encarnado, globo, olhoVivo } from './pele';

export interface Afogado extends Modelo {
  rosto: THREE.Object3D;
  /** 1 = estendido na água, só as costas e o cabelo de fora; 0 = de pé. */
  nadar(quanto: number): void;
}

/** Perfil do tronco inchado: [raio, altura]. */
const PERFIL = [[0.03, -0.16], [0.2, -0.08], [0.25, 0.08], [0.29, 0.24], [0.27, 0.42], [0.24, 0.56], [0.25, 0.7], [0.19, 0.82], [0.07, 0.9]] as const;
const raioEm = (y: number): number => {
  const i = PERFIL.findIndex(([, h]) => h >= y);
  if (i <= 0) return PERFIL[0][0];
  const [[r0, y0], [r1, y1]] = [PERFIL[i - 1]!, PERFIL[i]!];
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
};

/**
 * 3. O Banhista: afogado antigo, de maiô listrado e boia na cintura. Pele de quem ficou tempo
 * demais na água, olhos de leite e o sorriso virado para baixo.
 */
export function banhista(): Afogado {
  const rng = criarRng(33);
  const torto = (forca: number): number => (rng() - 0.5) * forca;
  const pele = fosco('#56645b', { roughness: 0.34 });
  const unha = fosco('#26302c', { roughness: 0.2 });
  const breu = fosco('#020303', { roughness: 0.5 });
  const listras = [fosco('#141c2e', { roughness: 0.4 }), fosco('#b9b39c', { roughness: 0.45 })] as const;
  const quadril = grupoEm(0, 1.02, 0);

  // Maiô: fatias alternadas do mesmo corpo. O que sobra em cima é pele.
  const alturas = Array.from({ length: 11 }, (_, i) => -0.16 + i * 0.08);
  const fatias = alturas.slice(1).map((y, i) => torneado([0, 0.25, 0.5, 0.75, 1].map((t) => alturas[i]! + (y - alturas[i]!) * t).map((h) => [raioEm(h), h] as const), listras[i % 2]!));
  const ombros = torneado([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => 0.64 + 0.26 * t).map((h) => [raioEm(h), h] as const), pele);
  for (const parte of [...fatias, ombros]) {
    parte.scale.z = 0.74;
    enrugar(parte, 0.016, 13);
  }
  const alcas = [-1, 1].flatMap((s) => [-0.17, 0.17].map((z) => bloco(0.055, 0.26, 0.012, listras[0], s * 0.12, 0.72, z)));
  const vertebras = Array.from({ length: 6 }, (_, i) => esfera(0.024, pele, 0, 0.62 + i * 0.055, 0.17 - i * 0.017));
  const torso = fundir(grupoEm(0, 0, 0, ...fatias, ombros, ...alcas, ...vertebras));

  // Boia de criança, apertada demais para esse corpo.
  const [rosa, creme] = [fosco('#a8566a', { roughness: 0.3 }), fosco('#c9c0a2', { roughness: 0.35 })];
  const gomos = Array.from({ length: 8 }, (_, i) => {
    const g = malha(new THREE.TorusGeometry(0.36, 0.085, 12, 7, Math.PI / 4), i % 2 ? creme : rosa);
    g.rotation.set(Math.PI / 2, 0, (i * Math.PI) / 4);
    return g;
  });
  const boia = fundir(grupoEm(0, 0, 0, ...gomos));
  boia.position.y = 0.2;

  const bracos = [-1, 1].map((lado) => ({ lado, ...braco(lado, 0.26, 0.76, 0.68, pele, fundir(garra(pele, unha, 1.55))) }));
  const pernas = [-1, 1].map((lado) => {
    const pe = grupoEm(0, -0.5, 0, malha(new THREE.SphereGeometry(1, 14, 10).scale(0.075, 0.035, 0.19), pele, 0, -0.02, -0.1));
    const canela = grupoEm(0, -0.5, 0, osso(0.5, 0.07, 0.045, pele), pe);
    return { coxa: grupoEm(lado * 0.13, 0, 0, osso(0.5, 0.115, 0.07, pele), canela), canela, pe };
  });

  const [l, a, f] = [0.17, 0.215, 0.19] as const;
  const cara = esculpirRosto({ medidas: [l, a, f], pele: '#8b998c', boca: 0.5, tipo: 'afogado' });
  // Olhos de leite no fundo das órbitas: brilham um pouco, e são vistos antes do corpo.
  const leite = olhoVivo('#7f9a92', 0.1, '#a9bab2', 0.7);
  const olhos = fundir(grupoEm(0, 0, 0, ...[-1, 1].map((s) => globo(0.021, leite, s * 0.061, 0.032, -0.104, s * 0.12))));
  const marfim = fosco('#8d8461', { roughness: 0.3 });
  // Dentes compridos e tortos, presos na borda de cima e na de baixo da boca caída.
  const fileira = (s: 1 | -1): THREE.Group => {
    const g = new THREE.Group();
    for (let i = -7; i <= 7; i++) {
      const x = (i / 7) * 0.44;
      const alto = 0.026 + rng() * 0.02;
      const y = curvaInvertida(x) + (s > 0 ? 0.11 : -0.36);
      const dente = malha(new THREE.CylinderGeometry(s > 0 ? 0.0065 : 0.002, s > 0 ? 0.002 : 0.0065, alto, 6), marfim, x * l, a * y - s * alto * 0.4, -f * Math.sqrt(Math.max(0.1, 1 - x * x - y * y)) * 0.84);
      dente.rotation.set(torto(0.2), 0, torto(0.35));
      g.add(dente);
    }
    return fundir(g);
  };
  const deCima = fileira(1);
  const deBaixo = fileira(-1);
  // Cabelo encharcado: mechas finas coladas na cara, abrindo só onde os olhos e a boca aparecem.
  const cabelo: THREE.Object3D[] = Array.from({ length: 84 }, (_, i) => {
    const ang = (i / 84) * Math.PI * 2 + torto(0.1);
    const [x, z] = [Math.sin(ang), Math.cos(ang)];
    const naCara = z < -0.45;
    const some = naCara && (Math.abs(x) < 0.5 ? i % 4 !== 0 : i % 3 === 0);
    if (some) return [];
    const fim = -0.24 - rng() * 0.4;
    const cola = 1.02 + rng() * 0.07;
    return [fio([[x * 0.03, a + 0.004, z * 0.03], [x * l * 0.78, a * 0.74, z * f * 0.82], [x * l * cola, 0.03 + torto(0.03), z * f * cola], [x * l * cola + torto(0.05), fim, z * f * (naCara ? 1.04 : 1.12) + torto(0.03)]], 0.0028 + rng() * 0.0042, breu)];
  }).flat();
  cabelo.push(malha(new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, 0.72).scale(l * 1.04, a * 1.03, f * 1.04), breu));
  const cabeca = grupoEm(0, 0.19, -0.04, cara, olhos, deCima, deBaixo, fundir(grupoEm(0, 0, 0, ...cabelo)));
  const pescoco = grupoEm(0, 0.86, 0, osso(0.24, 0.07, 0.09, pele).translateY(0.17), cabeca);
  quadril.add(torso, boia, ...bracos.map((b) => b.ombro), pescoco, ...pernas.map((p) => p.coxa));
  const gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.013, 6, 5), fosco('#d5f2f4', { roughness: 0.05, metalness: 0.3 }), 14);
  gotas.frustumCulled = false;
  const grupo = grupoEm(0, 0, 0, quadril, gotas);
  const lugar = new THREE.Matrix4();
  let nado = 0;

  return encarnado<Afogado>({
    grupo,
    rosto: cabeca,
    cabeca,
    nadar: (quanto) => void (nado = quanto),
    escancarar: () => void (nado = 0),
    animar(tempo, agitacao) {
      const emPe = 1 - nado;
      const passo = Math.sin(tempo * (1.7 + agitacao * 4.6));
      const respira = Math.sin(tempo * 1.1) * 0.03;
      torso.scale.set(1 + respira, 1, 1 + respira);
      quadril.position.y = 0.13 * nado + emPe * (1.02 - agitacao * 0.08 - Math.abs(passo) * 0.04);
      quadril.rotation.set(-1.42 * nado - emPe * (0.12 + agitacao * 0.34), passo * 0.08, passo * (0.05 + nado * 0.1));
      pernas.forEach(({ coxa, canela, pe }, i) => {
        const s = passo * (i ? -1 : 1);
        coxa.rotation.x = emPe * (s * (0.16 + agitacao * 0.42) + 0.14 + agitacao * 0.3) + nado * s * 0.2;
        canela.rotation.x = -emPe * (0.2 + Math.max(0, -s) * (0.2 + agitacao * 0.6)) - nado * 0.12;
        pe.rotation.x = -nado * 1.1;
      });
      // Nadando, os braços se revezam para a frente; de pé, vêm os dois para o seu pescoço.
      bracos.forEach(({ lado, ombro, antebraco }, i) => {
        const vez = Math.sin(tempo * 1.7 + i * Math.PI);
        ombro.rotation.x = emPe * (0.1 + agitacao * 1.3 + espasmo(tempo, i + 2) * 0.2) + nado * (2.35 + vez * 0.5);
        ombro.rotation.z = lado * (0.16 + agitacao * 0.1 + nado * 0.28);
        antebraco.rotation.x = 0.25 + agitacao * 0.4 + nado * (0.2 - vez * 0.25);
      });
      // Deitado, o pescoço dobra para trás: o rosto vem à frente, rente à água.
      pescoco.rotation.x = nado * 0.72 + emPe * 0.05;
      cabeca.rotation.set(nado * 0.6 + emPe * (0.06 + agitacao * 0.28), 0, Math.sin(tempo * 0.45) * 0.3 * (1 - agitacao * 0.6) + espasmo(tempo, 3) * 0.3);
      const abre = Math.min(1, agitacao * (0.9 + 0.1 * Math.sin(tempo * 8)));
      cara.morphTargetInfluences![0] = abre;
      deBaixo.position.y = -abre * 0.075;
      boia.rotation.y = Math.sin(tempo * 0.5) * 0.2;
      gotas.visible = emPe > 0.5;
      if (!gotas.visible) return;
      for (let i = 0; i < 14; i++) {
        const queda = (tempo * 0.7 + i * 0.173) % 1;
        gotas.setMatrixAt(i, lugar.makeTranslation(Math.sin(i * 2.4) * 0.34, 1.7 * (1 - queda * queda), Math.cos(i * 2.4) * 0.3 - agitacao * 0.15));
      }
      gotas.instanceMatrix.needsUpdate = true;
    },
  });
}

