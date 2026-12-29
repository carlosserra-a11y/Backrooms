import * as THREE from 'three';
import { criarRng } from '../core/rng';
import { esfera, grupoEm } from './anatomia';
import { fio, fundir } from './chefes';
import type { Modelo } from './entidades';
import { fosco, malha } from './malhas';
import { espasmo } from './partes';
import { encarnado } from './pele';
import { textura } from './texturas';

export interface Animador extends Modelo {
  /** Quanto cada cor já murchou, de 0 a 1: vermelho, amarelo, azul, verde, roxo. */
  murchar(partes: readonly number[]): void;
  /** 0 em pé, 1 só a pele no chão. */
  esvaziar(quanto: number): void;
}

const LATEX = ['#a51f29', '#c08818', '#234f9c', '#2a7d45', '#6a328c'] as const;
const suave = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Altura do sorriso riscado num ponto do rosto (x de -1 a 1): os cantos sobem demais. */
const sorriso = (x: number): number => -0.36 + 0.62 * x * x;
const [LARGURA_DA_BOCA, TRACO] = [0.66, 0.045];
const cova = (x: number, y: number, cx: number, cy: number, l: number, a: number): number => Math.exp(-(((x - cx) / l) ** 2) - ((y - cy) / a) ** 2);

/** Látex encardido com o rosto riscado de caneta preta. O meio da imagem fica para trás; 3/4 é a frente. */
const pele = (): THREE.CanvasTexture =>
  textura(1024, 512, (g, w, h) => {
    const rng = criarRng(71);
    const fundo = g.createLinearGradient(0, 0, 0, h);
    fundo.addColorStop(0, '#d9c4b0');
    fundo.addColorStop(0.6, '#c9ab98');
    fundo.addColorStop(1, '#7d5a4c');
    g.fillStyle = fundo;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const [x, y, r] = [rng() * w, rng() * h, 8 + rng() * 46];
      const m = g.createRadialGradient(x, y, 0, x, y, r);
      m.addColorStop(0, `rgba(${rng() < 0.4 ? '122,52,50' : '70,52,38'},${0.05 + rng() * 0.09})`);
      m.addColorStop(1, 'rgba(70,52,38,0)');
      g.fillStyle = m;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    /** Do rosto (x, y de -1 a 1, vistos de frente) para a imagem. */
    const ponto = (x: number, y: number): [number, number] => [w * (0.75 - Math.asin(Math.max(-1, Math.min(1, x / Math.sqrt(Math.max(0.05, 1 - y * y))))) / (Math.PI * 2)), (h * Math.acos(y)) / Math.PI];
    for (const s of [-1, 1]) {
      const [x, y] = ponto(s * 0.62, -0.12);
      const m = g.createRadialGradient(x, y, 2, x, y, 40);
      m.addColorStop(0, 'rgba(168,38,44,0.75)');
      m.addColorStop(1, 'rgba(168,38,44,0)');
      g.fillStyle = m;
      g.fillRect(x - 40, y - 40, 80, 80);
    }
    g.strokeStyle = g.fillStyle = '#0a0605';
    g.lineCap = 'round';
    // Boca: o traço preto que depois vira o buraco.
    g.beginPath();
    const beira = (sinal: number): void => { for (let k = -30; k <= 30; k++) { const x = (k / 30) * LARGURA_DA_BOCA * sinal; g.lineTo(...ponto(x, sorriso(x) + sinal * TRACO * Math.sqrt(1 - (k / 30.5) ** 2))); } };
    beira(1); beira(-1);
    g.fill();
    g.lineWidth = 5;
    for (const s of [-1, 1]) {
      const [x, y] = ponto(s * LARGURA_DA_BOCA, sorriso(LARGURA_DA_BOCA));
      g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 9, y + 7); g.stroke();
    }
    // Olhos: ovais riscados com força, um deles refeito e escorrido.
    for (const s of [-1, 1]) {
      const [x, y] = ponto(s * 0.33, 0.24);
      g.lineWidth = 4;
      for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(x + (rng() - 0.5) * 6, y + (rng() - 0.5) * 8, 15 + rng() * 4, 25 + rng() * 6, 0, 0, 6.3); g.stroke(); }
      g.beginPath(); g.ellipse(x, y, 16, 26, 0, 0, 6.3); g.fill();
      for (let k = 0; k < (s > 0 ? 3 : 1); k++) { g.lineWidth = 2 + rng() * 2; g.beginPath(); g.moveTo(x - 8 + k * 8, y + 20); g.lineTo(x - 8 + k * 8, y + 52 + rng() * 40); g.stroke(); }
      g.lineWidth = 7;
      g.beginPath(); g.moveTo(...ponto(s * 0.18, 0.62)); g.lineTo(...ponto(s * 0.44, 0.52)); g.stroke();
    }
  });

/** A cabeça é um balão. Com raiva, alguém empurra de dentro: testa, nariz e maçãs aparecem no látex, e o riso rasga. */
function esculpir(l: number, a: number, f: number): THREE.Mesh {
  const g = new THREE.SphereGeometry(1, 80, 150);
  const p = g.getAttribute('position');
  const forma = (raiva: number): Float32Array => {
    const saida = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const face = suave(0.02, 0.5, -z);
      // Pera de cabeça para baixo, com o bico amarrado embaixo.
      const gordo = 1 + 0.1 * y - 0.16 * suave(-0.4, -1, y);
      const nariz = cova(x, y, 0, 0.02, 0.13, 0.24);
      const orbita = cova(x, y, -0.33, 0.24, 0.17, 0.17) + cova(x, y, 0.33, 0.24, 0.17, 0.17);
      const malar = cova(x, y, -0.5, -0.04, 0.2, 0.16) + cova(x, y, 0.5, -0.04, 0.2, 0.16);
      const testa = cova(x, y, 0, 0.5, 0.5, 0.16);
      const queixo = cova(x, y, 0, -0.78, 0.26, 0.16);
      const dentro = 0.22 + 0.78 * raiva;
      let relevo = face * dentro * (nariz * 0.15 + malar * 0.1 + testa * 0.09 + queixo * 0.1 - orbita * 0.2);
      // Dedos empurrando o látex ao lado do rosto.
      for (let k = 0; k < 4; k++) relevo += raiva * 0.07 * cova(x, y, 0.8, 0.22 - k * 0.16, 0.07, 0.05) * suave(-0.2, 0.2, -z + 0.4);
      const rx = x / LARGURA_DA_BOCA;
      const meia = TRACO * Math.sqrt(Math.max(0, 1 - rx * rx));
      const d = y - sorriso(x);
      const dentroDaBoca = face * (1 - suave(0.85, 1.05, Math.abs(rx)));
      // O traço se abre: o preto de dentro estica e o látex em volta recua.
      const abre = raiva * dentroDaBoca * (0.44 * Math.sqrt(Math.max(0, 1 - rx * rx)));
      // O esticão cabe todo dentro do preto: a pele clara nunca vira listra.
      const miolo = meia * 0.4 + 1e-4;
      const puxa = Math.abs(d) < miolo ? d / miolo : Math.sign(d) * Math.exp(-(Math.abs(d) - miolo) * 3.2);
      const buraco = raiva * dentroDaBoca * (1 - suave(meia * 0.2, meia * 0.75, Math.abs(d))) * 0.42;
      const labio = raiva * dentroDaBoca * Math.exp(-(((Math.abs(d) - meia * 1.7) / 0.05) ** 2)) * 0.05;
      const r = gordo * (1 + relevo + labio - buraco);
      saida[i * 3] = x * l * r;
      saida[i * 3 + 1] = (y + puxa * abre * (d < 0 ? 1.25 : 0.6)) * a * (1 + relevo * 0.3);
      saida[i * 3 + 2] = z * f * r;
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
  const [calma, grito] = [forma(0), forma(1)];
  g.setAttribute('position', new THREE.BufferAttribute(calma, 3));
  g.setAttribute('normal', normais(calma));
  g.morphAttributes.position = [new THREE.BufferAttribute(grito, 3)];
  g.morphAttributes.normal = [normais(grito)];
  return malha(g, new THREE.MeshStandardMaterial({ map: pele(), roughness: 0.24, envMapIntensity: 1.1 }));
}

/** Balão comprido que pende de `y = 0`, com o torcido nas pontas. */
function salsicha(comprimento: number, raio: number, material: THREE.Material): THREE.Group {
  const perfil = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14;
    return new THREE.Vector2(0.012 + raio * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.42, -comprimento * t);
  });
  return grupoEm(0, 0, 0, malha(new THREE.LatheGeometry(perfil.reverse(), 20), material), esfera(raio * 0.36, material), esfera(raio * 0.34, material, 0, -comprimento, 0));
}

/** 5. O Animador: mascote de festa todo de balões torcidos. O sorriso é de caneta; o que empurra por dentro, não. */
export function animador(): Animador {
  const rng = criarRng(55);
  const latex = LATEX.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.2, envMapIntensity: 1.2 }));
  const [vermelho, amarelo, azul, verde, roxo] = latex as unknown as [THREE.Material, THREE.Material, THREE.Material, THREE.Material, THREE.Material];
  const breu = fosco('#070506', { roughness: 0.4 });
  const papel = fosco('#c9b98f', { roughness: 0.85 });
  const marfim = fosco('#cbbd92', { roughness: 0.3 });

  const barriga = fundir(grupoEm(0, 0, 0, malha(new THREE.SphereGeometry(1, 32, 24).scale(0.31, 0.3, 0.27), vermelho, 0, 1.12, -0.02), esfera(0.035, vermelho, 0, 0.84, 0)));
  const peito = fundir(grupoEm(0, 0, 0,
    malha(new THREE.SphereGeometry(1, 32, 24).scale(0.25, 0.27, 0.21), roxo, 0, 1.58, 0),
    ...[-1, 1].map((s) => malha(new THREE.SphereGeometry(1, 20, 14).scale(0.12, 0.115, 0.115), roxo, s * 0.24, 1.7, 0)),
  ));
  // Gola de papel crepom, amassada.
  const gola = new THREE.CylinderGeometry(0.1, 0.33, 0.09, 72, 2, true);
  const q = gola.getAttribute('position');
  for (let i = 0; i < q.count; i++) {
    const a = Math.atan2(q.getZ(i), q.getX(i));
    q.setY(i, q.getY(i) + Math.sin(a * 18) * 0.035 * Math.hypot(q.getX(i), q.getZ(i)) * 3 + (rng() - 0.5) * 0.008);
  }
  gola.computeVertexNormals();
  papel.side = THREE.DoubleSide;
  const daGola = malha(gola, papel, 0, 1.83, 0);
  const botoes = fundir(grupoEm(0, 0, 0, ...[1.2, 1.05].map((y) => esfera(0.034, breu, 0, y, -0.285)), esfera(0.03, breu, 0, 1.6, -0.21)));

  const mao = (material: THREE.Material): THREE.Group => {
    const g = grupoEm(0, 0, 0, esfera(0.062, material, 0, -0.05, 0));
    [-0.9, -0.3, 0.3, 0.9].forEach((a, i) => {
      const dedo = salsicha(0.24 + (i % 2) * 0.06, 0.021, material);
      dedo.position.set(a * 0.045, -0.08, 0);
      dedo.rotation.set(0.35, 0, a * 0.5);
      g.add(dedo);
    });
    return fundir(g);
  };
  const bracos = [amarelo, azul].map((material, i) => {
    const lado = i ? 1 : -1;
    const daMao = mao(material);
    daMao.position.y = -0.56;
    const antebraco = grupoEm(0, -0.52, 0, fundir(salsicha(0.55, 0.066, material)), daMao);
    const ombro = grupoEm(lado * 0.3, 1.7, 0, fundir(salsicha(0.52, 0.08, material)), antebraco);
    return { lado, ombro, antebraco };
  });
  const pernas = [-1, 1].map((lado) => {
    const pe = grupoEm(0, -0.44, 0, fundir(grupoEm(0, 0, 0, malha(new THREE.SphereGeometry(1, 20, 12).scale(0.085, 0.062, 0.2), verde, 0, -0.03, -0.1))));
    const canela = grupoEm(0, -0.44, 0, fundir(salsicha(0.45, 0.075, verde)), pe);
    return { coxa: grupoEm(lado * 0.13, 0.93, 0, fundir(salsicha(0.45, 0.092, verde)), canela), canela, pe };
  });

  const [l, a, f] = [0.27, 0.33, 0.26] as const;
  const cara = esculpir(l, a, f);
  // Dentes de gente, lado a lado, presos por dentro do rasgo.
  const fileira = (cima: boolean): THREE.Group => {
    const g = new THREE.Group();
    for (let i = -7; i <= 7; i++) {
      const x = (i / 7) * LARGURA_DA_BOCA * 0.86;
      const y = sorriso(x);
      const dente = malha(new THREE.CapsuleGeometry(0.0105 + rng() * 0.002, 0.022 + rng() * 0.014, 3, 8).scale(1, 1, 0.65), marfim, x * l, y * a, -f * Math.sqrt(Math.max(0.05, 1 - x * x - y * y)) * 0.9);
      dente.rotation.set(0, -Math.asin(x) * 0.8, (rng() - 0.5) * 0.35 + (cima ? 0 : Math.PI));
      g.add(dente);
    }
    return fundir(g);
  };
  const [deCima, deBaixo] = [fileira(true), fileira(false)];
  // Lá dentro, dois pontos que não são de caneta.
  const brasa = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const pupilas = [-1, 1].map((s) => new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), brasa));
  const nariz = esfera(0.052, vermelho, 0, 0.0, -0.285);
  const chapeu = fundir(grupoEm(0, 0, 0,
    malha(new THREE.ConeGeometry(0.115, 0.27, 24, 1, true).translate(0, 0.135, 0), papel),
    ...[0.05, 0.12, 0.19].map((y, i) => malha(new THREE.TorusGeometry(0.115 * (1 - y / 0.27) + 0.002, 0.007, 6, 24).rotateX(Math.PI / 2), latex[i]!, 0, y, 0)),
    esfera(0.033, vermelho, 0, 0.28, 0),
  ));
  chapeu.position.set(0.09, a * 0.93, 0.02);
  chapeu.rotation.set(0.1, 0, -0.3);
  const bico = fundir(grupoEm(0, -a * 0.98, 0, malha(new THREE.ConeGeometry(0.035, 0.05, 12), fosco('#8c6a5a', { roughness: 0.3 }))));
  const cabeca = grupoEm(0, 0.33, 0, cara, deCima, deBaixo, ...pupilas, nariz, chapeu, bico);
  // O bote mede a distância daqui: assim a câmera para antes do nariz.
  const rosto = grupoEm(0, -0.03, -0.17);
  cabeca.add(rosto);
  const pescoco = grupoEm(0, 1.84, 0, cabeca);
  // Barbantes de balões que já não estão ali.
  const barbantes = fundir(grupoEm(0, 0, 0, ...Array.from({ length: 6 }, (_, i) => fio([[-0.06 + i * 0.024, 1.76, 0.16], [(i - 2.5) * 0.12, 1.1, 0.32 + rng() * 0.1], [(i - 2.5) * 0.17, 0.4, 0.38 + rng() * 0.14], [(i - 2.5) * 0.24, 0.02, 0.6 + rng() * 0.3]], 0.0035, breu))));
  const tronco = grupoEm(0, 0, 0, barriga, peito, daGola, botoes, barbantes, ...bracos.map((b) => b.ombro), pescoco);
  const corpo = grupoEm(0, 0, 0, tronco, ...pernas.map((x) => x.coxa));
  const grupo = grupoEm(0, 0, 0, corpo);

  let vazio = 0;
  /** Colado na lanterna: a pele escurece para o clarão não apagar o desenho. */
  let naCara = false;
  let murchos: readonly number[] = [0, 0, 0, 0, 0];
  const fino = (cor: number): number => 1 - 0.66 * (murchos[cor] ?? 0);

  return encarnado<Animador>({
    grupo,
    rosto,
    cabeca,
    escancarar() {
      vazio = 0;
      naCara = true;
    },
    murchar: (partes) => void (murchos = partes),
    esvaziar: (quanto) => void (vazio = quanto),
    animar(tempo, agitacao) {
      const cai = vazio * vazio * (3 - 2 * vazio);
      const manco = murchos[3] ?? 0;
      const ritmo = 3.4 + agitacao * 4.2;
      const passo = Math.sin(tempo * ritmo);
      // Vazio, vira uma pele colorida espalhada no chão.
      corpo.scale.set(1 + cai * 0.7, 1 - cai * 0.955, 1 + cai * 0.7);
      // Balão quase não pesa: quica a cada passo e o corpo chega depois das pernas.
      corpo.position.y = (Math.abs(Math.cos(tempo * ritmo)) * 0.05 - manco * 0.05) * (1 - cai);
      tronco.rotation.set(-0.05 - agitacao * 0.26, passo * 0.1, passo * (0.05 + manco * 0.07) + espasmo(tempo, 4) * 0.1);
      barriga.scale.set(fino(0) + 0.06 * murchos[0]!, 1 - murchos[0]! * 0.12, fino(0));
      peito.scale.set(1 - murchos[4]! * 0.34, 1, 1 - murchos[4]! * 0.42);
      pernas.forEach(({ coxa, canela, pe }, i) => {
        const s = passo * (i ? -1 : 1);
        coxa.rotation.x = s * (0.34 + agitacao * 0.4) + 0.06;
        canela.rotation.x = -0.1 - Math.max(0, -s) * (0.5 + agitacao * 0.6);
        pe.rotation.x = 0.1 - s * 0.2;
        coxa.scale.set(1 - manco * 0.5, 1, 1 - manco * 0.5);
      });
      bracos.forEach(({ lado, ombro, antebraco }, i) => {
        const murcho = murchos[i + 1] ?? 0;
        const vivo = 1 - murcho;
        ombro.rotation.x = vivo * (0.1 + agitacao * 1.42 + Math.sin(tempo * 1.7 + i * 2.4) * 0.12 + espasmo(tempo, i + 1) * 0.3) - murcho * passo * 0.3;
        ombro.rotation.z = lado * (0.16 + vivo * (0.16 + agitacao * 0.08));
        antebraco.rotation.x = vivo * (0.3 + agitacao * 0.34 + espasmo(tempo, i + 6) * 0.4) - murcho * passo * 0.5;
        ombro.scale.set(1 - murcho * 0.7, 1 + murcho * 0.1, 1 - murcho * 0.7);
      });
      barbantes.rotation.z = -passo * 0.06;
      // A cabeça gira devagar para um lado, como quem escolhe, e volta de estalo.
      const vira = (tempo * 0.23) % 1;
      pescoco.rotation.x = 0.05 + agitacao * 0.24;
      cabeca.rotation.set(0, Math.sin(tempo * 0.7) * 0.2 * (1 - agitacao), (vira < 0.85 ? (vira / 0.85) * 0.62 : 0.62 * (1 - (vira - 0.85) / 0.15)) * (1 - agitacao * 0.85) + espasmo(tempo, 2) * 0.2);
      (cara.material as THREE.MeshStandardMaterial).color.setScalar(naCara ? 0.5 : 1);
      marfim.color.set('#cbbd92').multiplyScalar(naCara ? 0.55 : 1);
      naCara = false;
      const abre = Math.min(1, agitacao * agitacao * 1.15);
      cara.morphTargetInfluences![0] = Math.min(1, abre + (1 - abre) * 0.1 * (1 + Math.sin(tempo * 1.9)));
      deCima.visible = deBaixo.visible = abre > 0.12 && cai < 0.3;
      deCima.position.y = abre * 0.066 - 0.012;
      deBaixo.position.y = -abre * 0.142 + 0.012;
      pupilas.forEach((m, i) => {
        m.position.set((i ? 1 : -1) * 0.33 * l * 1.02, 0.24 * a, -f * (0.93 - abre * 0.1));
        m.scale.setScalar(0.25 + abre * 0.6);
        m.visible = cai < 0.3;
      });
      botoes.visible = murchos[0]! < 0.15 && murchos[4]! < 0.15;
      nariz.visible = abre < 0.5 && murchos[0]! < 0.5;
    },
  });
}
