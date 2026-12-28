import * as THREE from 'three';
import { criarRng } from '../../core/rng';
import { cartaEm, criarBosque, folhagem, VENTO, type CartaDeFolha, type Folha, type NomeDaEspecie } from '../../render/arvore';
import { criarObra } from '../../render/obra';
import { CASAS } from './casas';
import { ARVORES, CAMINHOS, LAGOA, VARAL, colinasDoAndar1, terrenoLivre } from './layout';
import { RECADOS } from './recados';

/**
 * O jardim do andar 1: árvores de verdade, moitas floridas, tapete de pétalas, lagoa que
 * reflete o céu, pedras, varal com lençóis e o bosque ao longe nas colinas.
 */

const ESPECIE_DA_ARVORE: readonly NomeDaEspecie[] = ['cerejeira', 'jacaranda', 'cerejeira', 'olmo', 'cerejeira', 'bordo', 'jacaranda', 'olmo'];
const especieDe = (i: number): NomeDaEspecie => ESPECIE_DA_ARVORE[i % ESPECIE_DA_ARVORE.length]!;
const PETALA: Partial<Record<NomeDaEspecie, string>> = { cerejeira: '#f6c6d4', jacaranda: '#b39ddb', bordo: '#c9682f' };

/** Moita redonda: folhas por fora de um domo e, em algumas, cachos de hortênsia. */
function moita(cartas: CartaDeFolha[], rng: () => number, x: number, z: number, raio: number, flor: Folha | null): void {
  const quantas = Math.round(24 + raio * 26);
  for (let i = 0; i < quantas; i++) {
    const volta = rng() * 6.283;
    const sobe = rng() ** 0.7 * 1.45;
    const fora = new THREE.Vector3(Math.cos(volta) * Math.cos(sobe), Math.sin(sobe), Math.sin(volta) * Math.cos(sobe));
    const fundo = 0.35 + rng() * 0.4;
    const pos = new THREE.Vector3(x + fora.x * raio * fundo, fora.y * raio * fundo * 0.95, z + fora.z * raio * fundo);
    const florida = flor && fora.y > 0.25 && rng() < 0.42;
    const rumo = fora.clone().add(new THREE.Vector3(rng() - 0.5, rng() * 0.5, rng() - 0.5)).normalize();
    const luz = (florida ? 0.85 : 0.62) * (0.7 + 0.35 * fora.y) * (0.88 + rng() * 0.24);
    cartas.push({
      matriz: cartaEm(pos, rumo, fora.clone().addScaledVector(rumo, -0.4), raio * (florida ? 0.62 : 0.78) * (0.85 + rng() * 0.3)),
      cor: new THREE.Color(luz, luz, luz),
      normal: fora.clone().addScaledVector(new THREE.Vector3(0, 1, 0), 0.4).normalize(),
      folha: florida ? flor : 'verde',
    });
  }
}

function plantarMoitas(cartas: CartaDeFolha[]): void {
  const rng = criarRng(211);
  const flores: readonly (Folha | null)[] = ['cerejeira', null, 'jacaranda', 'cerejeira', null];
  // Nenhuma moita na frente de um recado: as pistas ficam sempre à vista.
  const tapa = (x: number, z: number): boolean => RECADOS.some((r) => Math.hypot(r.pos.x - x, r.pos.z - z) < 2.2);
  const plantar = (x: number, z: number, raio: number): void => {
    if (!tapa(x, z)) moita(cartas, rng, x, z, raio, flores[Math.floor(rng() * flores.length)]!);
  };
  for (const { centro } of CASAS) {
    for (const lado of [-1, 1]) for (const z of [-2.7, -0.9, 1, 2.8]) plantar(centro.x + lado * (4.6 + rng() * 0.15), centro.z + z + rng() * 0.4, 0.5 + rng() * 0.3);
  }
  for (const z of [-13, -11.2, -9, -7.4]) plantar(6.8, z, 0.55 + rng() * 0.3);
  // Touceiras ao pé da cerca, em grupos.
  for (let i = 0; i < 26; i++) {
    const ao = (i / 26) * 4;
    const n = (ao % 1) * 76 - 38;
    const [x, z] = [[n, -39.1], [39.1, n], [-n, 39.1], [-39.1, -n]][Math.floor(ao)]! as [number, number];
    if (Math.abs(x) < 5 && z > 0) continue;
    for (let k = 0; k < 2; k++) plantar(x + (rng() - 0.5) * 1.6, z + (rng() - 0.5) * (Math.abs(z) > 39 ? 0.3 : 1.6), 0.5 + rng() * 0.45);
  }
}

/** Pétalas caídas em volta de cada árvore florida. */
function tapeteDePetalas(): THREE.InstancedMesh {
  const rng = criarRng(212);
  const lugares: { x: number; z: number; cor: string }[] = [];
  ARVORES.forEach(({ x, z, tamanho }, i) => {
    const cor = PETALA[especieDe(i)];
    if (!cor) return;
    for (let k = 0; k < 74; k++) {
      const [volta, longe] = [rng() * 6.283, (0.3 + Math.sqrt(rng()) * 2.4) * tamanho];
      lugares.push({ x: x + Math.cos(volta) * longe, z: z + Math.sin(volta) * longe, cor });
    }
  });
  const g = new THREE.CircleGeometry(0.036, 5).scale(1, 0.7, 1).rotateX(-Math.PI / 2);
  const malha = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), lugares.length);
  const [m, giro, cor] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Color()];
  lugares.forEach((p, i) => {
    const t = 0.7 + rng() * 0.8;
    giro.setFromEuler(new THREE.Euler((rng() - 0.5) * 0.9, rng() * 6.283, (rng() - 0.5) * 0.9));
    malha.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, 0.03 + rng() * 0.07, p.z), giro, new THREE.Vector3(t, t, t)));
    malha.setColorAt(i, cor.set(p.cor).multiplyScalar(0.8 + rng() * 0.25));
  });
  malha.receiveShadow = true;
  malha.userData.porQualidade = [0.4, 0.7, 1, 1].map((p) => Math.floor(lugares.length * p));
  return malha;
}

/** Pétalas que caem girando em volta de quem anda. */
function chuvaDePetalas() {
  const quantas = 130;
  const LADO = 24;
  const rng = criarRng(213);
  const base = new THREE.PlaneGeometry(0.055, 0.042);
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute('position', base.getAttribute('position'));
  g.setAttribute('semente', new THREE.InstancedBufferAttribute(Float32Array.from({ length: quantas * 4 }, () => rng()), 4));
  g.instanceCount = quantas;
  const u = { tempo: { value: 0 }, centro: { value: new THREE.Vector2() }, luz: { value: new THREE.Color('#ffffff') } };
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: u,
    vertexShader: /* glsl */ `
      uniform float tempo; uniform vec2 centro; attribute vec4 semente; varying float tom;
      void main() {
        float t = tempo * (0.7 + semente.w * 0.5) + semente.w * 40.0;
        vec3 lugar = vec3(semente.x * ${LADO}.0, 5.5 - mod(semente.y * 5.5 + t * 0.42, 5.5), semente.z * ${LADO}.0);
        lugar.xz += vec2(sin(t * 1.1 + semente.x * 9.0), cos(t * 0.8 + semente.z * 7.0)) * 0.5 + vec2(tempo * 0.35, tempo * 0.16);
        lugar.xz = mod(lugar.xz - centro, ${LADO}.0) - ${LADO / 2}.0;
        float some = 1.0 - smoothstep(0.8, 1.0, length(lugar.xz) / ${LADO / 2}.0);
        lugar.xz += centro;
        float a = t * 2.3; float b = t * 1.7;
        vec3 p = position * some;
        p.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.yz;
        p.xz = mat2(cos(b), sin(b), -sin(b), cos(b)) * p.xz;
        tom = semente.w;
        gl_Position = projectionMatrix * viewMatrix * vec4(lugar + p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 luz; varying float tom;
      void main() { gl_FragColor = vec4(mix(vec3(0.86, 0.5, 0.6), vec3(0.5, 0.38, 0.75), step(0.68, tom)) * luz, 1.0); }`,
  });
  const malha = new THREE.Mesh(g, material);
  malha.frustumCulled = false;
  return { malha, u };
}

/** Bosque pintado nas colinas: dois planos cruzados por árvore, vistos sempre de longe. */
function bosqueAoLonge(): THREE.InstancedMesh {
  const lado = 256;
  const canvas = document.createElement('canvas');
  canvas.width = lado * 4;
  canvas.height = lado;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) throw new Error('Canvas 2D indisponível neste navegador.');
  const rng = criarRng(214);
  const tons = [[104, 26, 32], [340, 34, 68], [88, 26, 29], [264, 20, 60]] as const;
  tons.forEach(([h, s, l], n) => {
    const cx = lado * (n + 0.5);
    g.strokeStyle = '#4a3a30';
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      g.lineWidth = i ? 3.5 : 13;
      g.beginPath();
      g.moveTo(cx, i ? 176 : 254);
      g.lineTo(cx + (i ? (i - 5) * 17 : 0), i ? 84 + Math.abs(i - 5) * 13 : 160);
      g.stroke();
    }
    // Copa em bolas de folha, de baixo e escuro para cima e claro.
    const bolas = Array.from({ length: 17 }, () => {
      const y = 34 + rng() * 128;
      // Larga no meio, estreita em cima e embaixo.
      const meia = 78 * Math.sin((0.16 + ((y - 34) / 128) * 0.72) * Math.PI);
      return [cx + (rng() * 2 - 1) * meia, y, 17 + rng() * 15] as const;
    }).sort((a, b) => b[1] - a[1]);
    for (const [bx, by, br] of bolas) {
      for (let i = 0; i < 170; i++) {
        const [a, d] = [rng() * 6.283, Math.sqrt(rng()) * br];
        const [x, y] = [bx + Math.cos(a) * d * 1.15, by + Math.sin(a) * d * 0.85];
        const alto = (by - y) / br;
        g.fillStyle = `hsl(${h + rng() * 14 - 7},${s}%,${l + alto * 11 + rng() * 9 - 6}%)`;
        g.beginPath();
        g.ellipse(x, y, 2.4 + rng() * 2.6, 1.6 + rng() * 1.6, rng() * 3, 0, 6.3);
        g.fill();
      }
    }
  });
  const dados = new Uint8Array(g.getImageData(0, 0, lado * 4, lado).data);
  for (let i = 0; i < dados.length; i += 4) if (dados[i + 3]! < 20) dados.set(Math.floor((i / 4) % (lado * 4) / lado) % 2 ? [176, 132, 158] : [74, 96, 52], i);
  const mapa = new THREE.DataTexture(dados, lado * 4, lado);
  Object.assign(mapa, { colorSpace: THREE.SRGBColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, needsUpdate: true });

  const geometria = new THREE.BufferGeometry();
  const [pos, uv, normal, indice]: [number[], number[], number[], number[]] = [[], [], [], []];
  for (const [cx, cz] of [[1, 0], [0, 1]] as const) {
    const n = pos.length / 3;
    for (const [s, y] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]] as const) {
      pos.push(cx * s, y, cz * s);
      // A imagem foi lida de cima para baixo.
      uv.push(s + 0.5, 1 - y);
      normal.push(cx * s, 0.9, cz * s);
    }
    indice.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometria.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometria.setIndex(indice);
  const lugares: [number, number, number][] = [];
  for (const c of colinasDoAndar1()) {
    for (let i = 0; i < 15; i++) {
      const [a, d] = [rng() * 6.283, Math.sqrt(rng()) * 0.78];
      const [x, z] = [c.x + Math.cos(a) * d * c.raio * 1.25, c.z + Math.sin(a) * d * c.raio * 1.1];
      const y = c.raio * Math.sqrt(1 - d * d) - c.altura - c.raio * 0.06;
      if (Math.max(Math.abs(x), Math.abs(z)) > 52) lugares.push([x, Math.max(-0.4, y), z]);
    }
  }
  const material = new THREE.MeshStandardMaterial({ map: mapa, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.95 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMapUv = vec2((uv.x + (mod(float(gl_InstanceID), 5.0) < 3.0 ? mod(float(gl_InstanceID), 2.0) * 2.0 : mod(float(gl_InstanceID), 2.0) * 2.0 + 1.0)) * 0.25, uv.y);');
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nnonPerturbedNormal = normal;');
  };
  material.customProgramCacheKey = () => 'bosque-ao-longe';
  const malha = new THREE.InstancedMesh(geometria, material, lugares.length);
  const m = new THREE.Matrix4();
  lugares.forEach(([x, y, z], i) => {
    const t = 6 + rng() * 5;
    malha.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * 3), new THREE.Vector3(t, t * (0.9 + rng() * 0.25), t)));
  });
  malha.frustumCulled = false;
  return malha;
}

/** Pedras roladas: na beira das trilhas e em volta da lagoa. */
function pedras(): THREE.InstancedMesh {
  const rng = criarRng(215);
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const r = 1 + 0.16 * Math.sin(x * 2.7 + z) * Math.cos(y * 3.1 - x) + 0.07 * Math.sin(z * 6.1 + y * 4);
    p.setXYZ(i, x * r, Math.max(-0.35, y * r * 0.62), z * r * 0.84);
  }
  g.computeVertexNormals();
  const lugares: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.283 + rng() * 0.12;
    const r = LAGOA.raio * (1.02 + rng() * 0.07);
    lugares.push([LAGOA.x + Math.cos(a) * r, LAGOA.z + Math.sin(a) * r, 0.17 + rng() * 0.17]);
  }
  for (const { largura, pontos } of CAMINHOS) {
    const curva = new THREE.CatmullRomCurve3(pontos.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const n = Math.round(curva.getLength() * 1.5);
    for (let i = 0; i < n; i++) {
      if (rng() < 0.35) continue;
      const t = (i + rng() * 0.8) / n;
      const [c, d] = [curva.getPointAt(Math.min(1, t)), curva.getTangentAt(Math.min(1, t))];
      const s = (rng() < 0.5 ? -1 : 1) * (largura * 0.6 + rng() * 0.25);
      lugares.push([c.x + d.z * s, c.z - d.x * s, 0.045 + rng() ** 3 * 0.15]);
    }
  }
  const malha = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.86 }), lugares.length);
  const [m, cor] = [new THREE.Matrix4(), new THREE.Color()];
  const tons = ['#a59d94', '#8d8a86', '#b8a79a', '#7f8574'];
  lugares.forEach(([x, z, t], i) => {
    malha.setMatrixAt(i, m.compose(new THREE.Vector3(x, t * 0.12, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((rng() - 0.5) * 0.3, rng() * 6.283, (rng() - 0.5) * 0.3)), new THREE.Vector3(t, t, t)));
    malha.setColorAt(i, cor.set(tons[Math.floor(rng() * tons.length)]!).multiplyScalar(0.85 + rng() * 0.3));
  });
  malha.receiveShadow = true;
  return malha;
}

/** Um espelho d'água: quem chega na beira vê o céu, e o Olho, olhando de baixo. */
function lagoa(tempo: { value: number }): THREE.Group {
  const grupo = new THREE.Group();
  const g = new THREE.CircleGeometry(LAGOA.raio, 56).rotateX(-Math.PI / 2);
  const agua = new THREE.MeshStandardMaterial({ color: '#5d7f8c', roughness: 0.03, metalness: 0.92, envMapIntensity: 1.5, polygonOffset: true, polygonOffsetFactor: -3 });
  agua.onBeforeCompile = (shader) => {
    shader.uniforms.tempo = tempo;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlano;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlano = position.xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float tempo;\nvarying vec2 vPlano;')
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat margem = length(vPlano) / ${LAGOA.raio.toFixed(2)};\ndiffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.4, 0.26), smoothstep(0.72, 1.0, margem));`)
      .replace(
        '#include <normal_fragment_maps>',
        `vec2 o = vec2(cos(vPlano.x * 5.0 + tempo * 0.9 + sin(vPlano.y * 3.0)), sin(vPlano.y * 6.0 - tempo * 0.7 + cos(vPlano.x * 4.0))) * 0.011;
        float gota = length(vPlano - vec2(0.7, -0.4)) - mod(tempo * 0.5, 4.0);
        o += normalize(vPlano - vec2(0.7, -0.4) + 1e-4) * sin(gota * 16.0) * exp(-gota * gota * 9.0) * 0.05;
        normal = normalize(normal + (viewMatrix * vec4(o.x, 0.0, o.y, 0.0)).xyz);`,
      );
  };
  agua.customProgramCacheKey = () => 'lagoa';
  const espelho = new THREE.Mesh(g, agua);
  espelho.position.set(LAGOA.x, 0.035, LAGOA.z);
  espelho.receiveShadow = true;
  // Vitórias-régias com nenúfares.
  const rng = criarRng(216);
  const obra = criarObra();
  const c = obra.em(LAGOA.x, LAGOA.z);
  for (let i = 0; i < 11; i++) {
    const [a, r, t] = [rng() * 6.283, LAGOA.raio * (0.35 + rng() * 0.5), 0.17 + rng() * 0.16];
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    c.peca(new THREE.CircleGeometry(t, 18, rng() * 6, 5.7).rotateX(-Math.PI / 2), i % 3 ? '#5f7d3c' : '#7a8a42', x, 0.05 + i * 0.0006, z);
    if (i % 3) continue;
    for (let k = 0; k < 12; k++) {
      const volta = (k / 6) * 6.283 + (k > 5 ? 0.5 : 0);
      c.peca(new THREE.SphereGeometry(0.065, 6, 4).scale(0.42, 0.2, 1).translate(0, 0, 0.055).rotateX(k > 5 ? -0.95 : -0.4), k > 5 ? '#f7dce6' : '#eeb0c6', x, 0.07, z, 'liso', [0, volta, 0]);
    }
    c.peca(new THREE.SphereGeometry(0.022, 6, 5), '#e8b93a', x, 0.1, z);
  }
  grupo.add(espelho, obra.construir());
  return grupo;
}

/** Lençóis no varal. De longe há alguém atrás de um deles; de perto, não há ninguém. */
function varal(tempo: { value: number }): THREE.Group {
  const grupo = new THREE.Group();
  const obra = criarObra();
  const c = obra.em(VARAL.x, VARAL.z);
  for (const s of [-1, 1]) {
    c.cil(0.045, 0.055, 2.15, '#c9b79c', s * VARAL.meia, 1.07, 0, 'madeira');
    c.caixa(0.06, 0.06, 0.8, '#c9b79c', s * VARAL.meia, 2.08, 0, 'madeira');
  }
  c.cil(0.006, 0.006, VARAL.meia * 2, '#e8e4dc', 0, 2.1, 0, 'liso', [0, 0, Math.PI / 2]);
  for (let i = 0; i < 6; i++) c.caixa(0.018, 0.08, 0.03, '#d9a86b', -1.95 + i * 0.78, 2.1, 0, 'madeira');
  const g = new THREE.BufferGeometry();
  const [pos, uv, folga, indice]: [number[], number[], number[], number[]] = [[], [], [], []];
  for (const [n, [x, l, a]] of ([[-1.55, 1.15, 1.55], [0.02, 1.35, 1.72], [1.62, 1.1, 1.45]] as const).entries()) {
    const [nx, ny] = [14, 12];
    const inicio = pos.length / 3;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      pos.push(x + (i / nx - 0.5) * l, 2.1 - (j / ny) * a, 0);
      uv.push(i / nx, 1 - j / ny);
      folga.push(n);
      if (i < nx && j < ny) {
        const q = inicio + j * (nx + 1) + i;
        indice.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2);
      }
    }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('folga', new THREE.Float32BufferAttribute(folga, 1));
  g.setIndex(indice);
  const pano = new THREE.MeshStandardMaterial({ color: '#f1ece4', roughness: 0.92, side: THREE.DoubleSide });
  pano.onBeforeCompile = (shader) => {
    shader.uniforms.tempo = tempo;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float tempo;\nattribute float folga;\nvarying float vFolga;\nvarying vec2 vPano;\nfloat dobra(vec2 p){ float solto = 1.0 - p.y; return solto * (0.16 * sin(tempo * 1.3 + p.x * 3.0 + folga * 2.0) + 0.1 * sin(tempo * 2.1 + p.y * 4.0 + folga)) + 0.022 * sin(p.x * 24.0 + folga * 3.0) * (0.4 + p.y); }')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec2 e = vec2(0.03, 0.0);\nobjectNormal = normalize(vec3(-(dobra(uv + e.xy) - dobra(uv - e.xy)) / 0.07, -(dobra(uv + e.yx) - dobra(uv - e.yx)) / 0.095, 1.0));')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPano = uv;\nvFolga = folga;\ntransformed.z += dobra(uv);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFolga;\nvarying vec2 vPano;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if (vFolga > 0.5 && vFolga < 1.5) {
          vec2 q = vec2((vPano.x - 0.5) * 1.35, vPano.y * 1.72);
          float cabeca = length((q - vec2(0.03, 1.36)) / vec2(0.115, 0.15)) - 1.0;
          float corpo = length((q - vec2(0.0, 0.45)) / vec2(0.27 - 0.08 * smoothstep(0.7, 1.15, q.y), 0.78)) - 1.0;
          float alguem = 1.0 - smoothstep(-0.18, 0.22, min(cabeca, corpo));
          diffuseColor.rgb *= 1.0 - 0.72 * alguem * smoothstep(5.0, 9.0, length(vViewPosition));
        }`,
      )
      .replace('#include <opaque_fragment>', '#if NUM_DIR_LIGHTS > 0\noutgoingLight += diffuseColor.rgb * directionalLights[0].color * 0.12 * max(0.0, -dot(normal, directionalLights[0].direction));\n#endif\n#include <opaque_fragment>');
  };
  pano.customProgramCacheKey = () => 'lencol';
  const lencois = new THREE.Mesh(g, pano);
  lencois.position.set(VARAL.x, 0, VARAL.z);
  lencois.castShadow = lencois.receiveShadow = true;
  grupo.add(obra.construir(), lencois);
  return grupo;
}

/** Borboletas que passeiam pelas moitas; de noite dormem. */
function borboletas() {
  const rng = criarRng(217);
  const quantas = 14;
  const asa = new THREE.BufferGeometry();
  const meia = [[0, 0.02], [0.035, 0.065], [0.075, 0.06], [0.07, 0.01], [0.045, -0.005], [0.058, -0.045], [0.03, -0.06], [0, -0.02]] as const;
  const [pos, indice]: [number[], number[]] = [[], []];
  for (const s of [-1, 1]) {
    const n = pos.length / 3;
    for (const [x, z] of meia) pos.push(s * x, 0, z);
    for (let i = 1; i < meia.length - 1; i++) indice.push(n, n + i, n + i + 1);
  }
  asa.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  asa.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  asa.setIndex(indice);
  const tempo = { value: 0 };
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tempo = tempo;
    shader.vertexShader = `uniform float tempo;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat bate = 0.35 + 0.95 * sin(tempo * 17.0 + float(gl_InstanceID) * 2.0);\ntransformed = vec3(position.x * cos(bate), abs(position.x) * sin(bate), position.z);');
  };
  material.customProgramCacheKey = () => 'borboletas';
  const malha = new THREE.InstancedMesh(asa, material, quantas);
  malha.frustumCulled = false;
  const casas = Array.from({ length: quantas }, (_, i) => {
    const a = ARVORES[(i * 5) % ARVORES.length]!;
    return { x: i < 4 ? LAGOA.x : a.x, z: i < 4 ? LAGOA.z : a.z, f: rng() * 10, r: 1.4 + rng() * 1.6 };
  });
  const cor = new THREE.Color();
  for (let i = 0; i < quantas; i++) malha.setColorAt(i, cor.set(['#f4d35e', '#8fc1f0', '#ffffff', '#f2a0c0'][i % 4]!));
  const [m, q, e, um, p] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Euler(), new THREE.Vector3(1, 1, 1), new THREE.Vector3()];
  return {
    malha,
    atualizar(t: number, noite: number): void {
      malha.visible = noite < 0.5;
      if (!malha.visible) return;
      tempo.value = t;
      casas.forEach((c, i) => {
        const s = t * 0.45 + c.f;
        p.set(c.x + Math.cos(s) * c.r + Math.sin(s * 2.7) * 0.5, 0.75 + Math.sin(s * 3.1) * 0.3 + Math.sin(t * 5 + i) * 0.05, c.z + Math.sin(s * 1.3) * c.r);
        malha.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(0, -s * 1.15, 0.2)), um));
      });
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Capim alto em touceiras, onde o cortador não passa: cerca, lagoa e pé das árvores. */
function capim(tufo: THREE.BufferGeometry, tempo: { value: number }): THREE.InstancedMesh {
  const rng = criarRng(218);
  const lugares: [number, number, number][] = [];
  const touceira = (x: number, z: number, n: number, abre: number, alto: number): void => {
    for (let i = 0; i < n; i++) lugares.push([x + (rng() - 0.5) * abre, z + (rng() - 0.5) * abre, alto * (0.7 + rng() * 0.6)]);
  };
  for (let i = 0; i < 9; i++) {
    const a = 1 + (i / 9) * 3.4;
    touceira(LAGOA.x + Math.cos(a) * (LAGOA.raio + 0.25), LAGOA.z + Math.sin(a) * (LAGOA.raio + 0.25), 5, 0.35, 5);
  }
  for (const { x, z } of ARVORES) touceira(x, z, 7, 0.95, 2.4);
  for (let i = 0; i < 130; i++) {
    const n = rng() * 78 - 39;
    const [x, z] = [[n, -39.5], [39.5, n], [n, 39.5], [-39.5, n]][i % 4]! as [number, number];
    if (terrenoLivre({ x, z })) touceira(x, z, 3, 0.6, 3.4);
  }
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tempo = tempo;
    shader.vertexShader = `uniform float tempo;\n${VENTO}\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xz += vec2(0.5, 0.3) * vento(instanceMatrix[3].xz, tempo) * position.y * position.y * 1.6;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nnonPerturbedNormal = normal;');
  };
  material.customProgramCacheKey = () => 'capim';
  const malha = new THREE.InstancedMesh(tufo, material, lugares.length);
  const [m, cor] = [new THREE.Matrix4(), new THREE.Color()];
  lugares.forEach(([x, z, alto], i) => {
    malha.setMatrixAt(i, m.compose(new THREE.Vector3(x, -0.01, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * 6.283), new THREE.Vector3(1.3, alto, 1.3)));
    malha.setColorAt(i, cor.set(['#7f9a4c', '#96a35a', '#6d8c42', '#b0a865'][Math.floor(rng() * 4)]!));
  });
  malha.receiveShadow = true;
  malha.userData.porQualidade = [0.4, 0.7, 1, 1].map((p) => Math.floor(lugares.length * p));
  return malha;
}

export function* criarJardim(tufo: THREE.BufferGeometry) {
  const { tronco, cartas } = yield* criarBosque(ARVORES.map((a, i) => ({ ...a, especie: especieDe(i) })));
  plantarMoitas(cartas);
  const folhas = folhagem(cartas);
  yield;
  const tempo = { value: 0 };
  const chuva = chuvaDePetalas();
  const voo = borboletas();
  const grupo = new THREE.Group();
  grupo.add(tronco, folhas.malha, tapeteDePetalas(), chuva.malha, pedras());
  yield;
  grupo.add(bosqueAoLonge());
  yield;
  grupo.add(lagoa(tempo), varal(tempo), voo.malha, capim(tufo, tempo));
  return {
    grupo,
    atualizar(t: number, camera: THREE.Camera, noite: number, astro: THREE.Color): void {
      tempo.value = t;
      folhas.atualizar(t);
      voo.atualizar(t, noite);
      chuva.u.tempo.value = t;
      chuva.u.centro.value.set(camera.position.x, camera.position.z);
      chuva.u.luz.value.copy(astro).multiplyScalar(1 - noite * 0.72);
    },
  };
}
