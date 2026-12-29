import * as THREE from 'three';
import { criarRng } from '../core/rng';
import { enrugar, grupoEm, osso, torneado } from './anatomia';
import { fio, fundir } from './chefes';
import type { Modelo } from './entidades';
import { bloco, fosco, malha } from './malhas';
import { braco, garra } from './partes';
import { encarnado, globo, olhoVivo } from './pele';

export interface Viajante extends Modelo {
  rosto: THREE.Object3D;
  /** 0 = de pé; 1 = só o terno vazio no chão, com o chapéu e a mala ao lado. */
  esvaziar(quanto: number): void;
}

const cova = (x: number, y: number, cx: number, cy: number, lx: number, ly: number): number => {
  const d = ((x - cx) / lx) ** 2 + ((y - cy) / ly) ** 2;
  return Math.exp(-d * d);
};

/** Meia largura da fenda, do queixo à testa, em fração do rosto. */
const fenda = (abertura: number): number => 0.07 + abertura * 0.13;
const MEIO_DA_FENDA = -0.1;
const ALTURA_DA_FENDA = 0.62;

/**
 * Rosto liso e comprido demais: onde haveria olhos só há pele esticada. No lugar do nariz,
 * uma fenda em pé que vai do queixo à testa. O alvo de deformação 0 é ela aberta.
 */
function esculpir(l: number, a: number, f: number): THREE.Mesh {
  const g = new THREE.SphereGeometry(1, 72, 56).rotateY(Math.PI / 2);
  const p = g.getAttribute('position');
  const cores = new Float32Array(p.count * 3);
  const cor = new THREE.Color();
  const forma = (abertura: number, pintar: boolean): Float32Array => {
    const saida = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const face = Math.min(1, Math.max(0, -z) * 2.2);
      const boca = cova(x, y, 0, MEIO_DA_FENDA, fenda(abertura), ALTURA_DA_FENDA);
      const labio = Math.max(0, cova(x, y, 0, MEIO_DA_FENDA, fenda(abertura) + 0.13, ALTURA_DA_FENDA + 0.12) - boca);
      const orbita = cova(x, y, -0.45, 0.24, 0.24, 0.2) + cova(x, y, 0.45, 0.24, 0.24, 0.2);
      const malar = cova(x, y, -0.62, -0.06, 0.2, 0.14) + cova(x, y, 0.62, -0.06, 0.2, 0.14);
      const chupada = cova(x, y, -0.55, -0.42, 0.2, 0.28) + cova(x, y, 0.55, -0.42, 0.2, 0.28);
      // Rugas que correm todas para a fenda, como tecido puxado.
      const puxa = Math.sin(y * 34 + Math.abs(x) * 9) * 0.008 * Math.exp(-Math.abs(x) * 2.4);
      const fundo = 1 - face * (boca * (0.66 + abertura * 0.12) - labio * 0.09 + orbita * 0.17 + chupada * 0.13 - malar * 0.08 + puxa);
      const queixo = 1 - Math.max(0, -y - 0.25) * 0.34 - Math.max(0, y - 0.42) * 0.2;
      // Aberta, a pele corre para os lados e o breu do meio se alarga.
      const rasgo = abertura * face * 0.34 * Math.sqrt(Math.max(0, 1 - ((y - MEIO_DA_FENDA) / 0.74) ** 2)) * (1 - Math.min(1, Math.abs(x)));
      saida[i * 3] = (x + (x / (Math.abs(x) + 0.05)) * rasgo) * l * queixo * (1 + 0.16 * abertura * (1 - Math.abs(y)));
      // Crânio chato no alto: tem que caber no chapéu.
      const raso = Math.max(0, y - 0.42);
      saida[i * 3 + 1] = (y - raso * 0.6) * a * (1 + 0.1 * abertura);
      saida[i * 3 + 2] = z * f * fundo * (1 - Math.max(0, y - 0.42) * 0.2);
      if (!pintar) continue;
      const breu = Math.min(1, face * cova(x, y, 0, MEIO_DA_FENDA, 0.17, ALTURA_DA_FENDA) * 1.5);
      const veia = Math.max(0, Math.sin(x * 21 + Math.sin(y * 11) * 2.4) - 0.9) * 2.4;
      const roxo = face * (orbita * 0.5 + chupada * 0.32 + labio * 0.3);
      cor.setRGB(0.5 * (1 - roxo * 0.8), 0.43 * (1 - roxo), 0.38 * (1 - roxo * 0.86)).multiplyScalar((1 - breu) * (1 - veia * 0.25) * (0.86 + 0.14 * y));
      cores.set([Math.max(0.002, cor.r), Math.max(0.0015, cor.g), Math.max(0.0015, cor.b)], i * 3);
    }
    return saida;
  };
  const normais = (posicoes: Float32Array): THREE.BufferAttribute => {
    const copia = new THREE.BufferGeometry();
    copia.setIndex(g.index);
    copia.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    copia.computeVertexNormals();
    return copia.getAttribute('normal') as THREE.BufferAttribute;
  };
  const [calma, grito] = [forma(0, true), forma(1, false)];
  g.setAttribute('position', new THREE.BufferAttribute(calma, 3));
  g.setAttribute('normal', normais(calma));
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  g.morphAttributes.position = [new THREE.BufferAttribute(grito, 3)];
  g.morphAttributes.normal = [normais(grito)];
  return malha(g, fosco('#ffffff', { vertexColors: true, roughness: 0.52 }));
}

/** 4. O Passageiro: sobretudo, chapéu e mala de rodinhas. Espera um trem que não vem, e o rosto se abre em pé. */
export function passageiro(): Viajante {
  const rng = criarRng(44);
  const pano = fosco('#23262c', { roughness: 0.92 });
  const calca = fosco('#191a1f', { roughness: 0.9 });
  const pele = fosco('#a8978a', { roughness: 0.42 });
  const unha = fosco('#3c2f2a', { roughness: 0.25 });
  const couro = fosco('#3d2415', { roughness: 0.38 });
  const metal = fosco('#8d8674', { roughness: 0.3, metalness: 0.8 });
  const camisa = fosco('#b9b4a4', { roughness: 0.8 });
  const gravata = fosco('#5e1118', { roughness: 0.55 });
  const breu = fosco('#050405', { roughness: 0.5 });

  const saia = torneado([[0.33, 0.5], [0.315, 0.52], [0.29, 0.75], [0.245, 1.05], [0.215, 1.25], [0.235, 1.45], [0.275, 1.68], [0.285, 1.84], [0.21, 1.97], [0.1, 2.05]], pano);
  saia.scale.z = 0.66;
  enrugar(saia, 0.022, 5);
  const frente = (y: number): number => -(y > 1.6 ? 0.186 : y > 1.35 ? 0.165 : 0.152);
  const lapela = (s: number): THREE.Mesh => {
    const m = bloco(0.085, 0.42, 0.016, pano, s * 0.075, 1.72, -0.19);
    m.rotation.set(-0.06, s * -0.24, s * 0.24);
    return m;
  };
  const gola = (s: number): THREE.Mesh => {
    const m = bloco(0.13, 0.13, 0.03, pano, s * 0.105, 1.99, -0.075);
    m.rotation.set(-0.25, s * -0.5, s * 0.5);
    return m;
  };
  const tronco = fundir(grupoEm(0, 0, 0, saia,
    bloco(0.13, 0.4, 0.02, camisa, 0, 1.76, -0.181), bloco(0.05, 0.36, 0.016, gravata, 0, 1.76, -0.196), bloco(0.062, 0.05, 0.026, gravata, 0, 1.94, -0.19),
    ...[-1, 1].flatMap((s) => [lapela(s), gola(s), bloco(0.13, 0.03, 0.02, pano, s * 0.15, 1.16, -0.148)]),
    ...[1.44, 1.28, 1.12].map((y) => malha(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12).rotateX(Math.PI / 2), breu, 0.03, y, frente(y) - 0.004)),
    // Costura do meio e o cinto: o sobretudo está fechado.
    bloco(0.008, 0.78, 0.01, breu, 0.055, 1.05, -0.168), bloco(0.42, 0.045, 0.02, pano, 0, 1.24, -0.142),
  ));

  const pernas = [-1, 1].map((lado) => {
    const sapato = grupoEm(0, -0.5, 0, malha(new THREE.SphereGeometry(1, 16, 10).scale(0.062, 0.05, 0.16), breu, 0, -0.035, -0.07), bloco(0.09, 0.03, 0.09, breu, 0, -0.07, 0.03));
    const canela = grupoEm(0, -0.5, 0, osso(0.5, 0.078, 0.062, calca), fundir(sapato));
    return { coxa: grupoEm(lado * 0.1, 1.08, 0, osso(0.5, 0.1, 0.08, calca), canela), canela };
  });

  // A mala: couro velho, cantoneiras e rodinhas. É ela que se ouve.
  const mala = fundir(grupoEm(0, 0, 0,
    bloco(0.19, 0.52, 0.66, couro, 0, -0.34, 0),
    ...[-1, 1].flatMap((s) => [bloco(0.2, 0.53, 0.035, breu, 0, -0.34, s * 0.2), ...[-1, 1].map((q) => bloco(0.2, 0.07, 0.07, metal, 0, -0.34 + q * 0.23, s * 0.3))]),
    ...[-1, 1].map((s) => malha(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12).rotateZ(Math.PI / 2), breu, 0, -0.63, s * 0.25)),
    fio([[0, -0.08, -0.1], [0, 0, -0.07], [0, 0, 0.07], [0, -0.08, 0.1]], 0.014, breu),
    bloco(0.012, 0.13, 0.08, camisa, 0.1, -0.2, 0.02),
  ));
  const bracos = [-1, 1].map((lado) => ({ lado, ...braco(lado, 0.27, 1.86, 0.6, pano, fundir(garra(pele, unha, 1.25))) }));
  for (const { antebraco } of bracos) antebraco.add(malha(new THREE.CylinderGeometry(0.036, 0.042, 0.05, 14), camisa, 0, -0.565, 0));

  const [l, a, f] = [0.125, 0.235, 0.14] as const;
  const cara = esculpir(l, a, f);
  const marfim = fosco('#9a8f6e', { roughness: 0.28 });
  // Dentes de lado, uma fileira em cada beira da fenda.
  const fileira = (s: 1 | -1): THREE.Group => {
    const g = new THREE.Group();
    for (let i = -8; i <= 8; i++) {
      const y = MEIO_DA_FENDA + (i / 8) * 0.52;
      const longo = 0.024 + rng() * 0.02 - Math.abs(i) * 0.0009;
      const x = s * l * 0.1 * Math.sqrt(1 - ((i / 8) * 0.86) ** 2);
      const dente = malha(new THREE.ConeGeometry(0.0066, longo, 6), marfim, x - s * longo * 0.3, y * a, -f * Math.sqrt(1 - y * y) * 0.83);
      dente.rotation.set((rng() - 0.5) * 0.3, 0, (s * Math.PI) / 2 + (rng() - 0.5) * 0.35);
      g.add(dente);
    }
    return fundir(g);
  };
  const [direita, esquerda] = [fileira(1), fileira(-1)];
  // Lá no fundo da garganta, alguém olha de volta.
  const olho = fundir(grupoEm(0, -0.01, 0, globo(0.036, olhoVivo('#8a5a22', 0.17, '#cfc6b2', 0.3), 0, 0, 0)));
  const chapeu = fundir(grupoEm(0, a * 0.62, 0,
    torneado([[0.12, -0.004], [0.2, -0.012], [0.232, -0.002], [0.236, 0.004], [0.232, 0.008], [0.2, 0.002], [0.14, 0.012], [0.14, 0.05], [0.13, 0.13], [0.1, 0.165], [0.05, 0.15], [0.001, 0.152]], pano),
    malha(new THREE.CylinderGeometry(0.1415, 0.1425, 0.034, 28, 1, true), breu, 0, 0.028, 0),
  ));
  chapeu.rotation.x = 0.05;
  const orelhas = [-1, 1].map((s) => malha(new THREE.SphereGeometry(1, 10, 8).scale(0.012, 0.045, 0.028), pele, s * l * 0.98, 0, 0.02));
  const cabeca = grupoEm(0, 0.27, -0.03, cara, direita, esquerda, olho, fundir(grupoEm(0, 0, 0, ...orelhas)), chapeu);
  // O bote mira no meio da fenda, abaixo da aba do chapéu.
  const mira = grupoEm(0, -0.07, 0);
  cabeca.add(mira);
  const pescoco = grupoEm(0, 2, 0, osso(0.2, 0.052, 0.062, pele).translateY(0.2), cabeca);
  const corpo = grupoEm(0, 0, 0, tronco, ...bracos.map((b) => b.ombro), pescoco, ...pernas.map((p) => p.coxa));
  const daMala = grupoEm(0.36, 0.665, 0, mala);
  const grupo = grupoEm(0, 0, 0, corpo, daMala);
  let vazio = 0;

  return encarnado<Viajante>({
    grupo,
    rosto: mira,
    cabeca,
    escancarar: () => void (vazio = 0),
    esvaziar: (quanto) => void (vazio = quanto),
    animar(tempo, agitacao) {
      const passo = Math.sin(tempo * 3.1);
      const cai = vazio * vazio * (3 - 2 * vazio);
      // O terno murcha de cima para baixo e fica uma poça de pano.
      corpo.scale.set(1 + cai * 0.35, 1 - cai * 0.93, 1 + cai * 0.5);
      corpo.rotation.set(-agitacao * 0.13, passo * 0.05, passo * 0.02);
      corpo.position.set(0, Math.abs(passo) * -0.02, 0);
      cara.visible = direita.visible = esquerda.visible = olho.visible = cai < 0.5;
      pernas.forEach(({ coxa, canela }, i) => {
        const s = passo * (i ? -1 : 1);
        coxa.rotation.x = s * 0.34 + agitacao * 0.1;
        canela.rotation.x = -0.05 - Math.max(0, -s) * 0.5;
      });
      // Quanto mais perto, mais os braços já vinham para você quando você olhou.
      bracos.forEach(({ lado, ombro, antebraco }, i) => {
        const estica = Math.max(0, agitacao * 1.25 - (i ? 0.25 : 0)) * (i ? 1.1 : 1);
        ombro.rotation.x = 0.06 + Math.min(1.25, estica) * 1.28 + (i ? 0 : passo * 0.14 * (1 - agitacao));
        ombro.rotation.z = lado * (0.1 + agitacao * 0.05);
        antebraco.rotation.x = 0.12 + agitacao * 0.3;
      });
      const largou = Math.max(0, Math.min(1, agitacao * 2.2 - 1.1));
      daMala.position.set(0.36 + largou * 0.1, 0.665 - Math.max(largou, cai) * 0.02, largou * 0.35);
      daMala.rotation.set(0.12 * (1 - largou) * Math.abs(passo), largou * 0.4, 0);
      pescoco.rotation.x = agitacao * 0.06;
      pescoco.scale.y = 1 + agitacao * 0.55;
      // A cabeça pende para o lado, como quem lê um horário errado, e se endireita ao chegar.
      cabeca.rotation.set(agitacao * 0.1, 0, (0.3 + Math.sin(tempo * 0.9) * 0.16) * (1 - agitacao * 0.75));
      const abre = Math.min(1, agitacao * agitacao * 1.1);
      cara.morphTargetInfluences![0] = abre;
      direita.position.x = abre * l * 0.14;
      esquerda.position.x = -abre * l * 0.14;
      direita.scale.x = esquerda.scale.x = 1 + abre * 0.9;
      chapeu.position.y = abre * 0.03;
      olho.position.z = -0.012 - abre * 0.02;
      olho.scale.setScalar(0.4 + abre * 0.6);
    },
  });
}
