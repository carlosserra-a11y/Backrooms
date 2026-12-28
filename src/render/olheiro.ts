import * as THREE from 'three';
import { criarRng } from '../core/rng';
import { enrugar, esfera, grupoEm, osso } from './anatomia';
import { fio, fundir } from './chefes';
import type { Modelo } from './entidades';
import { fosco, malha } from './malhas';
import { encarnado, globo, olhoVivo } from './pele';

export interface Olheiro extends Modelo {
  rosto: THREE.Object3D;
  /** 0 = aberto e de pé; 1 = pálpebra fechada, pernas dobradas. */
  fechar(quanto: number): void;
  /** Só a pálpebra: de olho fechado, em pé, ele passa por um poste. */
  dormir(sim: boolean): void;
  /** Para onde o olho aponta, além do corpo. */
  mirar(yaw: number, pitch: number): void;
}

const R = 0.46;
const [COXA, CANELA] = [0.86, 2.6];
const QUADRIL = 2.02;
const DENTES = 26;

/** Duas juntas num plano: devolve os giros que levam o pé a `reto` para fora e `desce` para baixo. */
function dobrar(reto: number, desce: number): [number, number] {
  const c = Math.min(COXA + CANELA - 0.01, Math.hypot(reto, desce));
  const alfa = Math.acos(Math.max(-1, Math.min(1, (COXA * COXA + c * c - CANELA * CANELA) / (2 * COXA * c))));
  const cima = Math.atan2(reto, desce) + alfa;
  return [cima, Math.atan2(reto - COXA * Math.sin(cima), desce - COXA * Math.cos(cima)) - cima];
}

/** 7. O Olho que Caminha: um olho úmido sobre pernas de osso. A pupila, quando abre, tem dentes. */
export function olhoQueCaminha(): Olheiro {
  const rng = criarRng(77);
  const carne = fosco('#b0837a', { roughness: 0.5 });
  const crua = fosco('#8c3f3f', { roughness: 0.42 });
  const marfim = fosco('#d9d0bd', { roughness: 0.45 });
  const breu = fosco('#0c0808', { roughness: 0.5 });
  const dente = fosco('#d3c7a6', { roughness: 0.28 });
  const dilata = { value: 0.2 };

  const bola = globo(R, olhoVivo('#8a2430', 0.2, '#cdb3a2', 0.1, dilata), 0, 0, 0);
  const presas = new THREE.InstancedMesh(new THREE.ConeGeometry(0.02, 1, 7).translate(0, 0.5, 0), dente, DENTES);
  presas.frustumCulled = false;
  const tamanhos = Array.from({ length: DENTES }, () => 0.75 + rng() * 0.6);

  /** Meia casca de pele com borda grossa e cílios, um por um. A frente é -z. */
  const palpebra = (s: 1 | -1): THREE.Group => {
    const raio = R * (s > 0 ? 1.075 : 1.055);
    const casca = malha(new THREE.SphereGeometry(raio, 44, 18, 0, Math.PI * 2, 0, Math.PI / 2), carne);
    enrugar(casca, 0.018, 3 + s);
    const borda = malha(new THREE.TorusGeometry(raio, 0.02, 10, 60).rotateX(Math.PI / 2), crua);
    const quantos = s > 0 ? 27 : 19;
    const cilios = Array.from({ length: quantos }, (_, i) => {
      const a = ((i / (quantos - 1)) * 2 - 1) * 1.18 + (rng() - 0.5) * 0.04;
      const [x, z] = [Math.sin(a), -Math.cos(a)];
      const longo = (s > 0 ? 0.24 : 0.13) * (0.75 + rng() * 0.4) * (0.6 + 0.4 * Math.cos(a));
      return fio([[x * raio, 0.005, z * raio], [x * (raio + longo * 0.6), 0.02 + longo * 0.05, z * (raio + longo * 0.6)], [x * (raio + longo * 0.9), longo * 0.62, z * (raio + longo * 0.9)]], 0.0045, breu);
    });
    const meia = fundir(grupoEm(0, 0, 0, casca, borda, ...cilios));
    meia.scale.y = s;
    return grupoEm(0, 0, 0, meia);
  };
  const [cima, baixo] = [palpebra(1), palpebra(-1)];
  // Nervo óptico arrancado, que ainda pulsa e arrasta.
  const nervos = fundir(grupoEm(0, 0, 0, ...Array.from({ length: 9 }, (_, i) => {
    const [a, l] = [i * 0.7, 0.55 + rng() * 0.75];
    const [x, y] = [Math.cos(a) * 0.07, Math.sin(a) * 0.07];
    return fio([[x, y, R * 0.9], [x * 1.8, y * 1.6 - 0.05, R + 0.2], [x * 2.6 + (rng() - 0.5) * 0.2, y - l * 0.6, R + 0.34], [x * 3 + (rng() - 0.5) * 0.3, y - l, R + 0.24 + rng() * 0.2]], 0.013 + rng() * 0.017, i % 3 ? crua : carne);
  })));
  const mira = grupoEm(0, 0, -R);
  const olho = grupoEm(0, 0, 0, bola, presas, cima, baixo, nervos, mira);

  const no = malha(new THREE.SphereGeometry(0.2, 24, 16).scale(1.15, 0.8, 1.15), carne, 0, 0, 0);
  enrugar(no, 0.08, 21);
  const talo = fundir(grupoEm(0, 0, 0, no, ...Array.from({ length: 7 }, (_, i) => {
    const a = i * 0.9;
    return fio([[Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12], [Math.cos(a) * 0.17, 0.12, Math.sin(a) * 0.17], [Math.cos(a + 0.5) * 0.2, 0.26, Math.sin(a + 0.5) * 0.2]], 0.022, crua);
  })));
  const pernas = [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    // Três dedos compridos: pisa de leve, sem amassar a grama.
    const dedos = [-0.7, 0, 0.7].map((d) => fio([[0, 0, 0], [Math.sin(d) * 0.09, 0.012, -Math.cos(d) * 0.09], [Math.sin(d) * 0.2, -0.02, -Math.cos(d) * 0.2]], 0.011, marfim));
    const pe = grupoEm(0, -CANELA, 0, fundir(grupoEm(0, 0, 0, esfera(0.026, marfim), ...dedos)));
    const canela = grupoEm(0, -COXA, 0, fundir(grupoEm(0, 0, 0, osso(CANELA * 0.52, 0.034, 0.02, marfim), esfera(0.036, carne, 0, -CANELA * 0.52, 0), grupoEm(0, -CANELA * 0.52, 0, osso(CANELA * 0.48, 0.022, 0.012, marfim)))), pe);
    const coxa = grupoEm(0, 0, 0, fundir(grupoEm(0, 0, 0, osso(COXA, 0.05, 0.034, marfim), esfera(0.052, carne, 0, -COXA, 0))), canela);
    const eixo = grupoEm(-Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14, coxa);
    return { a, eixo, coxa, canela, pe };
  });
  const tronco = grupoEm(0, QUADRIL, 0, talo, ...pernas.map((p) => p.eixo));
  const corpo = grupoEm(0, 0, 0, tronco, olho);
  const grupo = grupoEm(0, 0, 0, corpo);
  const [m, q, pos, rumo, tam, Y] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(0, 1, 0)];
  let [fecha, dorme, giroY, giroX] = [0, false, 0, 0];

  return encarnado<Olheiro>({
    grupo,
    rosto: mira,
    escancarar() {
      [fecha, dorme, giroX, giroY] = [0, false, 0, 0];
    },
    fechar: (quanto) => void (fecha = quanto),
    dormir: (sim) => void (dorme = sim),
    mirar: (yaw, pitch) => void ([giroY, giroX] = [yaw, pitch]),
    animar(tempo, agitacao) {
      const f = fecha * fecha * (3 - 2 * fecha);
      const vivo = dorme ? 0 : 1 - f;
      const altura = QUADRIL - f * 0.75 + Math.sin(tempo * 1.7) * 0.03 * vivo;
      tronco.position.y = altura;
      olho.position.set(0, altura + 0.6 - f * 0.05, -0.04);
      const tremor = Math.sin(tempo * 43) * 0.012 * agitacao;
      olho.rotation.set(giroX * vivo + tremor, (giroY + Math.sin(tempo * 0.7) * 0.12 * (1 - agitacao)) * vivo, Math.sin(tempo * 0.9) * 0.06 * vivo, 'YXZ');
      const fase = (tempo + 2) % 5.3;
      const pisca = fase < 0.22 && agitacao < 0.6 ? Math.sin((fase / 0.22) * Math.PI) : 0;
      const abre = (0.72 + agitacao * 0.5) * (1 - pisca) * vivo + 0.004;
      cima.rotation.x = abre;
      baixo.rotation.x = -abre * 0.82;
      const boca = Math.max(0, agitacao - 0.45) / 0.55;
      dilata.value = 0.17 + Math.sin(tempo * 2.3) * 0.015 + agitacao * 0.09 + boca * boca * 0.24;
      presas.visible = boca > 0.02 && vivo > 0.5;
      if (presas.visible) {
        const [s, c] = [Math.sin(dilata.value), Math.cos(dilata.value)];
        for (let i = 0; i < DENTES; i++) {
          const a = (i / DENTES) * Math.PI * 2;
          const [x, y] = [Math.cos(a), Math.sin(a)];
          pos.set(x * s * R * 1.005, y * s * R * 1.005, -c * R * 1.005);
          // Seguem a curva do olho por fora: retos, ficariam enterrados nele.
          rumo.set(-x * c, -y * c, -s - 0.22 - 0.1 * Math.sin(tempo * 9 + i)).normalize();
          const longo = boca * 0.17 * tamanhos[i]!;
          presas.setMatrixAt(i, m.compose(pos, q.setFromUnitVectors(Y, rumo), tam.set(boca, longo, boca)));
        }
        presas.instanceMatrix.needsUpdate = true;
      }
      nervos.rotation.set(Math.sin(tempo * 1.3) * 0.08 * vivo, Math.sin(tempo * 0.9) * 0.12 * vivo, 0);
      const ritmo = tempo * (2.6 + agitacao * 0.6);
      pernas.forEach(({ a, eixo, coxa, canela, pe }, i) => {
        // Passo cruzado: duas pernas no chão enquanto as outras duas procuram onde pisar.
        const t = ritmo + (i % 2) * Math.PI;
        const ergue = Math.max(0, Math.sin(t)) * 0.36 * vivo;
        eixo.rotation.y = a + Math.cos(t) * 0.24 * vivo * (Math.cos(a) > 0 ? 1 : -1) * (Math.sin(a) > 0 ? 1 : -1);
        const [c, k] = dobrar(0.72 + f * 0.35 + (ergue > 0 ? 0.07 : 0), altura - ergue - 0.03);
        coxa.rotation.x = c;
        canela.rotation.x = k;
        pe.rotation.x = -(c + k);
      });
    },
  });
}
