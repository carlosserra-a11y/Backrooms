import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarRng } from '../core/rng';
import { clarao } from '../floors/nostalgia/cena-rua';
import { enrugar, esfera, grupoEm } from './anatomia';
import { esculpirRosto, fio, fundir } from './chefes';
import type { Modelo } from './entidades';
import { fosco, malha } from './malhas';
import { algodao, gomos } from './nuvem';
import { braco, dentes, espasmo, garra } from './partes';
import { encarnado, globo, olhoVivo } from './pele';

export interface Sono extends Modelo {
  /** Quanto as pálpebras dele já abriram: ele acorda conforme você dorme. */
  abrir(quanto: number): void;
  /** Enrolado no chão, ressonando. */
  dormir(sim: boolean): void;
  /** 0 = inteiro; 1 = já virou chuva. */
  desmanchar(quanto: number): void;
}

const OLHINHOS = 22;
const ROSTO = { y: 1.96, z: -0.5 } as const;

/** Contorno do corpo, de baixo para cima: [altura, raio]. Cauda fina, barriga, ombros largos, pescoço e capuz. */
const PERFIL = [[0.06, 0.02], [0.2, 0.13], [0.5, 0.26], [0.9, 0.4], [1.3, 0.5], [1.58, 0.6], [1.74, 0.52], [1.95, 0.45], [2.2, 0.41], [2.38, 0.28], [2.5, 0.02]] as const;
function raioEm(y: number): number {
  const i = Math.max(1, PERFIL.findIndex(([alto]) => alto >= y));
  const [[y0, r0], [y1, r1]] = [PERFIL[i - 1]!, PERFIL[i]!];
  const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
  return r0 + (r1 - r0) * t * t * (3 - 2 * t);
}
/** Ponto da superfície na altura `y`, na direção `giro` (0 = frente). `vinco`: quanto está fundo entre dois gomos. */
function naNuvem(giro: number, y: number): { x: number; y: number; z: number; vinco: number } {
  const [s, c] = [Math.sin(giro), Math.cos(giro)];
  const base = raioEm(y);
  const topo = gomos(s * base * 3.1 + 4, y * 2.5, -c * base * 3.1, 4);
  // O rosto mora numa cova do capuz; a beira dela avança.
  const d = Math.hypot(giro / 0.62, (y - ROSTO.y) / 0.36);
  const cova = Math.exp(-(d ** 4));
  const beira = Math.exp(-(((d - 1.25) / 0.34) ** 2)) * 0.12;
  const r = (base + (topo - 0.42) * 0.3 * Math.min(1, base * 3) + beira) * (1 - cova * 0.62);
  return { x: s * r * 1.12, y: y + (topo - 0.5) * 0.1 * Math.min(1, base * 3), z: -c * r * 0.86 + 0.02, vinco: Math.max(0, 1 - topo * 1.5) };
}
function vulto(): THREE.BufferGeometry {
  const [voltas, andares] = [96, 80];
  const [pos, cor, idx]: [number[], number[], number[]] = [[], [], []];
  for (let j = 0; j <= andares; j++) for (let i = 0; i <= voltas; i++) {
    const p = naNuvem((((i % voltas) / voltas) * 2 - 1) * Math.PI, PERFIL[0][0] + (j / andares) * (PERFIL.at(-1)![0] - PERFIL[0][0]));
    pos.push(p.x, p.y, p.z);
    const tom = 1 - p.vinco * 0.62;
    cor.push(tom, tom * (1 - p.vinco * 0.1), tom);
  }
  const n = voltas + 1;
  for (let j = 0; j < andares; j++) for (let i = 0; i < voltas; i++) {
    const k = j * n + i;
    idx.push(k, k + n, k + 1, k + 1, k + n, k + n + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // A emenda da frente com a volta inteira: as duas colunas dividem a mesma normal.
  const normal = g.getAttribute('normal');
  for (let j = 0; j <= andares; j++) {
    const [p, q] = [j * n, j * n + voltas];
    const m = new THREE.Vector3(normal.getX(p) + normal.getX(q), normal.getY(p) + normal.getY(q), normal.getZ(p) + normal.getZ(q)).normalize();
    for (const k of [p, q]) normal.setXYZ(k, m.x, m.y, m.z);
  }
  return g;
}
/** Bafo solto em volta: tira o recorte duro da silhueta. */
function bafo(rng: () => number): THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> {
  const pontos = Array.from({ length: 46 }, () => {
    const p = naNuvem(0.7 + rng() * (Math.PI * 2 - 1.4), 0.25 + rng() * 2.1);
    return [p.x * 1.02, p.y, p.z * 1.02];
  }).flat();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pontos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ map: clarao(), alphaMap: clarao(), color: '#cfc2d6', size: 0.52, transparent: true, opacity: 0.2, depthWrite: false }));
}

/** Uma pálpebra: meia casca de pele com a fileira de cílios na beira. */
function palpebra(r: number, lado: 1 | -1, pele: THREE.Material, pelo: THREE.Material): THREE.Group {
  const casca = new THREE.SphereGeometry(r, 26, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const pecas: THREE.Object3D[] = [malha(casca, pele), malha(new THREE.TorusGeometry(r * 0.99, r * 0.055, 6, 34).rotateX(Math.PI / 2), pele)];
  if (lado > 0) for (let i = 0; i < 13; i++) {
    const a = ((i / 12) * 2 - 1) * 1.15;
    const [x, z] = [Math.sin(a) * r, -Math.cos(a) * r];
    pecas.push(fio([[x, 0.001, z], [x * 1.16, -r * 0.16, z * 1.2], [x * 1.3, -r * (0.2 + 0.18 * Math.cos(a)), z * 1.42]], r * 0.018, pelo));
  }
  const meia = fundir(grupoEm(0, 0, 0, ...pecas));
  if (lado < 0) meia.scale.y = -1;
  return grupoEm(0, 0, 0, meia);
}

/**
 * 8. O Sono: uma nuvem do tamanho de um armário, com um rosto de gente de olhos fechados no meio,
 * mãos que pendem de sono e dezenas de pálpebras espalhadas. Ele boceja; conforme você adormece, os olhos dele abrem.
 */
export function sono(): Sono {
  const rng = criarRng(88);
  const vapor = algodao({ cor: '#e9dcea', miolo: '#4a3f5e', metros: 0.26, solta: 0.5, ondula: 0.03 });
  const nuvem = malha(vulto(), vapor.material);
  const nevoa = bafo(rng);
  const pele = fosco('#c9b4b8', { roughness: 0.46 });
  const palida = fosco('#d9c6c6', { roughness: 0.5 });
  const roxa = fosco('#a98795', { roughness: 0.44 });
  const unha = fosco('#5d4452', { roughness: 0.25 });
  const pelo = fosco('#241a22', { roughness: 0.6 });

  const [l, a, f] = [0.185, 0.27, 0.19] as const;
  const cara = esculpirRosto({ medidas: [l, a, f], pele: '#d2bcbc', boca: 0.12, tipo: 'goela' });
  const olhar = olhoVivo('#c9d2e6', 0.09, '#e9e2de', 0.32);
  const olhos = [-1, 1].map((s) => {
    const r = 0.055;
    const [cima, baixo] = [palpebra(r, 1, roxa, pelo), palpebra(r, -1, roxa, pelo)];
    const bola = globo(r * 0.93, olhar, 0, 0, 0);
    return { s, cima, baixo, bola, grupo: grupoEm(s * l * 0.4, a * (s < 0 ? 0.2 : 0.17), -f * 0.6, bola, cima, baixo) };
  });
  const marfim = fosco('#cbbd9c', { roughness: 0.3 });
  const deCima = fundir(grupoEm(0, 0, 0, dentes(0.105, 10, true, marfim, 81)));
  const deBaixo = fundir(grupoEm(0, 0, 0, dentes(0.09, 9, false, marfim, 82)));
  const mira = grupoEm(0, -0.03, 0);
  const cabeca = grupoEm(0, ROSTO.y, ROSTO.z + 0.1, cara, ...olhos.map((o) => o.grupo), deCima, deBaixo, mira);

  // Dois braços compridos demais e dois menores saindo da barriga: todos pendem, dormentes.
  const molde = garra(palida, unha, 1.25);
  molde.children.forEach((d) => (d.rotation.z *= 1.3));
  const mao = fundir(molde);
  const bracos = ([[-1, 0.5, 1.62, 0.74, -0.12], [1, 0.52, 1.58, 0.78, -0.12], [-1, 0.26, 1.06, 0.46, -0.36], [1, 0.3, 1.0, 0.44, -0.34]] as const).map(([lado, x, y, parte, z], i) => {
    const b = braco(lado, x, y, parte, pele, grupoEm(0, 0, 0, mao.clone()));
    b.ombro.position.z = z;
    if (i > 1) b.ombro.scale.setScalar(0.8);
    return { lado, ...b };
  });

  // As pálpebras espalhadas pela nuvem, cada uma com o seu globo.
  const lugares = Array.from({ length: OLHINHOS }, (_, i) => {
    const t = (i + 0.5) / OLHINHOS;
    const y = 0.55 + t * 1.2;
    const giro = (((i * 0.618) % 1) - 0.5) * 4.2;
    const r = 0.024 + rng() * 0.034;
    const p = naNuvem(giro, y);
    const normal = new THREE.Vector3(p.x, (rng() - 0.4) * 0.2, p.z).normalize();
    // Meio afundadas no vapor, como caroços sob a pele.
    return { r, normal, fase: rng() * 9, pos: new THREE.Vector3(p.x, p.y, p.z).addScaledVector(normal, -r * 0.25) };
  });
  const meia = new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const cilios = mergeGeometries([meia, ...Array.from({ length: 7 }, (_, i) => {
    const g = ((i / 6) * 2 - 1) * 1.1;
    const [x, z] = [Math.sin(g), -Math.cos(g)];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x, 0, z), new THREE.Vector3(x * 1.2, -0.16, z * 1.25), new THREE.Vector3(x * 1.32, -0.34, z * 1.42)]), 3, 0.035, 3);
  })], false)!;
  const bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.92, 14, 9).rotateX(-Math.PI / 2), olhar, OLHINHOS);
  const deSima = new THREE.InstancedMesh(cilios, roxa, OLHINHOS);
  const deSob = new THREE.InstancedMesh(meia.clone().rotateX(Math.PI), roxa, OLHINHOS);
  for (const m of [bolas, deSima, deSob]) m.frustumCulled = false;
  // Fiapos que pingam da barra da nuvem.
  const pingos = fundir(grupoEm(0, 0, 0, ...Array.from({ length: 11 }, (_, i) => {
    const g = i * 0.62;
    const [x, z] = [Math.sin(g) * (0.1 + rng() * 0.22), Math.cos(g) * (0.1 + rng() * 0.16) + 0.05];
    return fio([[x, 0.5, z], [x * 1.2, 0.26, z * 1.2], [x * 1.1 + (rng() - 0.5) * 0.1, 0.05 + rng() * 0.08, z * 1.1]], 0.011 + rng() * 0.01, palida);
  })));
  const pescoco = esfera(0.12, pele, 0, ROSTO.y - 0.2, ROSTO.z + 0.26);
  enrugar(pescoco, 0.06, 8);
  const carne = grupoEm(0, 0, 0, cabeca, pescoco, pingos, ...bracos.map((b) => b.ombro), bolas, deSima, deSob);
  const corpo = grupoEm(0, 0, 0, nuvem, nevoa, carne);
  const grupo = grupoEm(0, 0, 0, corpo);
  const [m, q, tampa, eixo, tam, frente] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Vector3(1, 0, 0), new THREE.Vector3(), new THREE.Vector3(0, 0, -1)];
  let [abre, dorme, some] = [0, false, 0];

  return encarnado<Sono>({
    grupo,
    rosto: mira,
    cabeca,
    abrir: (quanto) => void (abre = quanto),
    dormir: (sim) => void (dorme = sim),
    desmanchar: (quanto) => void (some = quanto),
    escancarar: () => void ([abre, dorme, some] = [1, false, 0]),
    animar(tempo, agitacao) {
      vapor.tempo.value = tempo;
      vapor.some.value = some;
      nevoa.material.opacity = 0.2 * (1 - some);
      nevoa.rotation.y = Math.sin(tempo * 0.4) * 0.12;
      const respira = Math.sin(tempo * (dorme ? 0.95 : 1.3 + agitacao));
      const baixo = dorme ? 1 : 0;
      corpo.position.y = 0.1 + Math.sin(tempo * 0.9) * 0.07 * (1 - baixo) - baixo * 0.12 - some * 0.35;
      corpo.scale.set(1 + respira * 0.018 + baixo * 0.22, (1 - baixo * 0.36 - some * 0.25) * (1 + respira * 0.02), 1 + respira * 0.03 + baixo * 0.2);
      corpo.rotation.set(-agitacao * 0.12, 0, Math.sin(tempo * 0.6) * 0.035);
      carne.visible = some < 0.62;
      carne.scale.setScalar(1 - some * 0.35);
      // Boceja de tempos em tempos; caçando, a boca não fecha mais.
      const fase = (tempo + 1.4) % 7.2;
      const bocejo = fase < 2.6 ? Math.sin((fase / 2.6) * Math.PI) ** 2 : 0;
      const boca = dorme ? 0.06 + 0.05 * respira : Math.min(1, Math.max(bocejo * 0.85, agitacao * 0.55 + agitacao ** 4 * 0.6));
      cara.morphTargetInfluences![0] = boca;
      deCima.position.set(0, -a * (0.3 - boca * 0.17), -f * (0.74 + boca * 0.1));
      deCima.scale.set(1 + boca * 0.2, 0.25 + boca * 0.55, 1);
      deBaixo.position.set(0, -a * (0.56 + boca * 0.92), -f * (0.68 - boca * 0.12));
      deBaixo.scale.set(1, 0.25 + boca * 0.6, 1);
      deCima.visible = deBaixo.visible = boca > 0.1;
      // Pesca: a cabeça cai de sono aos poucos e volta num tranco.
      const pesca = (tempo * 0.31) % 1;
      const cai = pesca < 0.86 ? (pesca / 0.86) ** 2 : 1 - ((pesca - 0.86) / 0.14) ** 0.5;
      const solta = (1 - agitacao) * (1 - abre * 0.7);
      cabeca.rotation.set(-cai * 0.42 * solta - baixo * 0.25 + bocejo * 0.2 * (1 - agitacao), 0, (0.24 * Math.sin(tempo * 0.42) + 0.1) * solta + espasmo(tempo, 8) * 0.22 * agitacao);
      cabeca.position.z = ROSTO.z + 0.1 - agitacao * 0.1;
      const abertura = dorme ? 0 : Math.min(1, abre * 1.05) ** 1.4;
      for (const o of olhos) {
        const treme = abertura > 0.02 && abertura < 0.98 ? Math.sin(tempo * 31 + o.s) * 0.05 : Math.sin(tempo * 2.7 + o.s) * 0.012;
        o.cima.rotation.x = Math.max(0, abertura * 1.02 + treme * 0.6);
        o.baixo.rotation.x = -Math.max(0, abertura * 0.66 + treme * 0.3);
        o.bola.rotation.y = Math.sin(tempo * 6 + o.s) * 0.35 * (1 - abertura) - o.s * 0.06;
      }
      bracos.forEach(({ lado, ombro, antebraco }, i) => {
        const [onda, maior] = [Math.sin(tempo * 0.75 + i * 1.9), i < 2];
        ombro.rotation.x = 0.18 + onda * 0.13 + agitacao * (maior ? 1.22 : 0.8) + bocejo * 0.25;
        ombro.rotation.z = lado * (0.16 + (maior ? 0.1 : 0.22) * agitacao + bocejo * 0.16);
        antebraco.rotation.x = 0.24 + onda * 0.1 + agitacao * 0.36;
      });
      const espia = abertura * 0.9;
      lugares.forEach(({ r, normal, fase: seu, pos }, i) => {
        // Uma ou outra entreabre mesmo dormindo.
        const sozinha = (tempo * 0.5 + seu) % 9 < 0.7 ? Math.sin((((tempo * 0.5 + seu) % 9) / 0.7) * Math.PI) * 0.45 : 0;
        const quanto = Math.max(sozinha * (1 - baixo), espia);
        q.setFromUnitVectors(frente, normal);
        const k = r * (1 + respira * 0.03);
        bolas.setMatrixAt(i, m.compose(pos, q, tam.setScalar(k)));
        deSima.setMatrixAt(i, m.compose(pos, q.clone().multiply(tampa.setFromAxisAngle(eixo, quanto)), tam.setScalar(k)));
        deSob.setMatrixAt(i, m.compose(pos, q.multiply(tampa.setFromAxisAngle(eixo, -quanto * 0.6)), tam.setScalar(k)));
      });
      for (const x of [bolas, deSima, deSob]) x.instanceMatrix.needsUpdate = true;
    },
  });
}
