import * as THREE from 'three';
import { criarRng } from '../../core/rng';
import { METROS_DO_AZULEJO } from '../../render/azulejo';
import type { LuzDoAndar } from '../../render/desgaste';
import { fosco, projetarUv } from '../../render/malhas';
import type { criarObra } from '../../render/obra';
import { unir } from '../backroom/cena-fundos';
import { NIVEL, TETO } from './agua';
import { ALTO, CANOS, chaoEm, ESPIRAL, ladoDe, QUEDAS, RASO, TOBOGAS, TUNEIS, TUNEL } from './layout';
import type { Andar3 } from './regras';

/** O que veio na ampliação: escada branca, túneis de anéis, tobogãs, quedas-d'água e canos de bolinhas. */

/** Pé-direito do salão da escada branca. */
export const ALTO_DO_SUL = 6;

const BRANCO = new THREE.Color('#f1f5ee');
const PEDRA = new THREE.Color('#e3eae0');
const VERDE = new THREE.Color('#b9d2bd');
const FUNDO_VERDE = new THREE.Color('#8fb39c');

/** Acaba uma peça para entrar na malha única da piscina: sem índice, com cor e azulejo em tamanho real. */
function peca(g: THREE.BufferGeometry, cor: THREE.Color, projetada = true): THREE.BufferGeometry {
  const pronta = g.index ? g.toNonIndexed() : g;
  if (projetada) projetarUv(pronta, METROS_DO_AZULEJO);
  const total = pronta.getAttribute('position').count;
  const cores = new Float32Array(total * 3);
  for (let i = 0; i < total; i++) cor.toArray(cores, i * 3);
  pronta.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  return pronta;
}

/** Degrau em fatia de anel, de `a0` a `a1`, com o topo em `topo`. Mesmo ângulo da planta. */
function fatia(a0: number, a1: number, r0: number, r1: number, topo: number, grosso: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const n = Math.max(2, Math.ceil((a1 - a0) / 0.09));
  const p = (a: number, r: number): [number, number] => [Math.sin(a) * r, Math.cos(a) * r];
  s.moveTo(...p(a0, r0));
  for (let i = 0; i <= n; i++) s.lineTo(...p(a0 + ((a1 - a0) * i) / n, r1));
  for (let i = n; i >= 1; i--) s.lineTo(...p(a0 + ((a1 - a0) * i) / n, r0));
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: grosso, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 1 })
    .rotateX(-Math.PI / 2)
    .translate(ESPIRAL.x, topo - grosso, ESPIRAL.z);
}

function escadaBranca(): THREE.BufferGeometry[] {
  const { x, z, dentro, fora, volta, patamar, topo } = ESPIRAL;
  const alto = ALTO_DO_SUL - RASO;
  const coluna = new THREE.CylinderGeometry(dentro, dentro, alto, 40, 1, true).translate(x, RASO + alto / 2, z);
  const uv = coluna.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, (uv.getY(i) * alto) / METROS_DO_AZULEJO);
  const pecas = [peca(coluna, BRANCO, false)];
  const DEGRAUS = 14;
  const passo = (volta - patamar) / DEGRAUS;
  const sobe = (topo - RASO) / DEGRAUS;
  for (let i = 0; i < DEGRAUS; i++) pecas.push(peca(fatia(i * passo, (i + 1) * passo + 0.03, dentro - 0.05, fora, RASO + (i + 0.62) * sobe, 0.24), BRANCO));
  pecas.push(peca(fatia(volta - patamar, volta, dentro - 0.05, fora, topo, 0.26), BRANCO));
  // Dali para cima faltam degraus: a escada continua até a claraboia, sem ninguém poder seguir.
  for (let i = 4; topo + i * sobe < ALTO_DO_SUL + 0.1; i++) pecas.push(peca(fatia(volta + i * passo, volta + (i + 1) * passo + 0.03, dentro - 0.05, fora, topo + i * sobe, 0.24), BRANCO));
  return pecas;
}

/** Tubo de perfil `perfil` (pares x, raio), deitado ao longo de x e visto por dentro. */
function tubo(perfil: readonly (readonly [number, number])[], cor: THREE.Color): THREE.BufferGeometry {
  const VOLTA = 44;
  const [p, n, uv]: [number[], number[], number[]] = [[], [], []];
  let corrido = 0;
  for (let i = 0; i < perfil.length - 1; i++) {
    const [[xa, ra], [xb, rb]] = [perfil[i]!, perfil[i + 1]!];
    const l = Math.hypot(xb - xa, rb - ra);
    // Normal para dentro do túnel.
    const [nx, nr] = [(rb - ra) / l, -(xb - xa) / l];
    for (let k = 0; k < VOLTA; k++) {
      const cantos = [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]] as const;
      for (const [s, t] of cantos) {
        const a = ((k + t) / VOLTA) * Math.PI * 2;
        const [x, r] = s ? [xb, rb] : [xa, ra];
        p.push(x, TUNEL.y + Math.sin(a) * r, TUNEL.z + Math.cos(a) * r);
        n.push(nx, Math.sin(a) * nr, Math.cos(a) * nr);
        uv.push((corrido + s * l) / METROS_DO_AZULEJO, ((a / (Math.PI * 2)) * 6 * 2) / METROS_DO_AZULEJO);
      }
    }
    corrido += l;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return peca(g, cor, false);
}

/** Túnel de anéis: arcos estreitos e câmaras largas, um depois do outro, até o escuro. */
function tuneis(): THREE.BufferGeometry[] {
  const { z, y, raio } = TUNEL;
  return TUNEIS.flatMap(({ x0, x1 }) => {
    const ANEL = 0.55;
    const vao = 14 / 6;
    const pecas: THREE.BufferGeometry[] = [];
    for (let i = 0; i <= 6; i++) {
      const meio = x0 + i * vao;
      const [a, b] = [Math.max(x0, meio - ANEL / 2), Math.min(x1, meio + ANEL / 2)];
      pecas.push(tubo([[a, raio], [b, raio]], BRANCO));
      if (i < 6) pecas.push(tubo([[b, raio], [b + 0.001, 2.42], [meio + vao - ANEL / 2 - 0.001, 2.42], [meio + vao - ANEL / 2, raio]], VERDE));
    }
    const piso = new THREE.PlaneGeometry(x1 - x0, 3.9).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, RASO, z);
    pecas.push(peca(piso, FUNDO_VERDE));
    // As duas bocas: parede inteira com o furo redondo.
    for (const [x, dentro] of [[x0, -1], [x1, 1]] as const) {
      const alto = Math.abs(x) < 10 ? ALTO_DO_SUL : TETO;
      const s = new THREE.Shape([[-2, RASO], [2, RASO], [2, alto], [-2, alto]].map(([a, b]) => new THREE.Vector2(a!, b!)));
      const furo = new THREE.Path();
      // O furo para no piso: abaixo da água a boca é reta.
      const corte = Math.asin((RASO + 0.002 - y) / raio);
      furo.absarc(0, y, raio - 0.002, corte, Math.PI - corte, false);
      furo.closePath();
      s.holes.push(furo);
      const g = new THREE.ShapeGeometry(s, 40).rotateY((dentro * Math.PI) / 2).translate(x, 0, z);
      pecas.push(peca(g, PEDRA));
    }
    return pecas;
  });
}

/** Peças azulejadas que entram na malha única da piscina. */
export const azulejosDaAmpliacao = (): THREE.BufferGeometry[] => [...escadaBranca(), ...tuneis()];

/** Claraboia redonda e o vão escuro que ninguém sabe aonde vai dar. */
export function claraboia() {
  const { x, z } = ESPIRAL;
  const vidro = new THREE.Mesh(new THREE.RingGeometry(ESPIRAL.dentro, 3.05, 56).rotateX(Math.PI / 2).translate(x, ALTO_DO_SUL - 0.02, z), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.85, 1.8), fog: false }));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.09, 10, 56).rotateX(Math.PI / 2).translate(x, ALTO_DO_SUL - 0.03, z), fosco('#eef3ec', { roughness: 0.5 }));
  // Luz que se vê no ar úmido: um cone quase transparente.
  const feixe = new THREE.Mesh(
    new THREE.CylinderGeometry(3, 3.9, ALTO_DO_SUL, 40, 1, true).translate(x, ALTO_DO_SUL / 2, z),
    new THREE.ShaderMaterial({
      uniforms: { forca: { value: 1 } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main() { vY = position.y / 6.0; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.0); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform float forca; varying float vY; varying vec3 vN; varying vec3 vV; void main() { float beira = pow(abs(dot(normalize(vN), vV)), 1.6); gl_FragColor = vec4(vec3(0.62, 0.9, 0.86) * 0.13 * beira * vY * vY * forca, 1.0); }',
    }),
  );
  feixe.renderOrder = 6;
  const boca = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.1).rotateY(Math.PI).translate(5, 1.06, 31.985), new THREE.MeshBasicMaterial({ color: '#010505' }));
  return {
    pecas: [vidro, aro, feixe, boca],
    acender(b: number): void {
      (vidro.material as THREE.MeshBasicMaterial).color.setRGB(1.7, 1.85, 1.8).multiplyScalar(0.06 + b);
      feixe.material.uniforms.forca!.value = b;
    },
  };
}

type Obra = ReturnType<typeof criarObra>;

/** Calhas em que se desce, com postes, corrimãos da plataforma e o fio de água que corre nelas. */
export function criarTobogas(obra: Obra): THREE.Object3D[] {
  const CORTE = 14;
  const RAIO = 0.5;
  const cores = ['#2f7fd0', '#e0608f'];
  const c = obra.em();
  const malhas = TOBOGAS.map(({ pontos }, qual) => {
    const [p, indices]: [number[], number[]] = [[], []];
    pontos.forEach((ponto, i) => {
      const [a, b] = [pontos[Math.max(0, i - 1)]!, pontos[Math.min(pontos.length - 1, i + 1)]!];
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
      const [lx, lz] = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l];
      for (let k = 0; k <= CORTE; k++) {
        // Um pouco mais que meia-cana: a beira passa da cintura de quem senta.
        const g = -0.25 + (Math.PI + 0.5) * (k / CORTE);
        const lado = Math.cos(g) * RAIO;
        p.push(ponto[0] + lx * lado, ponto[1] + 0.44 - Math.sin(g) * RAIO, ponto[2] + lz * lado);
        if (i < pontos.length - 1 && k < CORTE) {
          const n = i * (CORTE + 1) + k;
          indices.push(n, n + 1, n + CORTE + 1, n + 1, n + CORTE + 2, n + CORTE + 1);
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    pontos.forEach(([x, y, z], i) => {
      if (i % 12 !== 6 || y < 0.5) return;
      c.cil(0.05, 0.06, y - RASO, '#dfe8e2', x, RASO + (y - RASO) / 2 - 0.05, z);
      c.cil(0.14, 0.16, 0.06, '#8fa8a5', x, RASO + 0.03, z);
    });
    return new THREE.Mesh(g, fosco(cores[qual]!, { roughness: 0.14, side: THREE.DoubleSide }));
  });
  // Guarda-corpo: aberto só na escada e na boca de cada tobogã.
  const { altura: y, pe, alto } = ALTO;
  const barra = (x0: number, z0: number, x1: number, z1: number, ya: number, yb: number): void => {
    const [l, meio] = [Math.hypot(x1 - x0, yb - ya, z1 - z0), [(x0 + x1) / 2, (ya + yb) / 2, (z0 + z1) / 2] as const];
    const giro = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x1 - x0, yb - ya, z1 - z0).normalize()));
    for (const sobra of [0.5, 1]) c.cil(0.024, 0.024, l, '#e8efe9', meio[0], meio[1] + sobra, meio[2], 'liso', [giro.x, giro.y, giro.z]);
    const n = Math.max(1, Math.round(l / 1.1));
    for (let i = 0; i <= n; i++) c.cil(0.02, 0.02, 1, '#e8efe9', x0 + ((x1 - x0) * i) / n, ya + ((yb - ya) * i) / n + 0.5, z0 + ((z1 - z0) * i) / n);
  };
  const beiras = [24.05, TOBOGAS[0]!.pontos[0]![0] - 0.6, TOBOGAS[0]!.pontos[0]![0] + 0.6, TOBOGAS[1]!.pontos[0]![0] - 0.6, TOBOGAS[1]!.pontos[0]![0] + 0.6, 31.95];
  for (let i = 0; i < beiras.length; i += 2) barra(beiras[i]!, alto - 0.06, beiras[i + 1]!, alto - 0.06, y, y);
  barra(23.95, pe, 23.95, alto, 0, y);
  return malhas;
}

const quedaGlsl = {
  vertexShader: /* glsl */ `
    attribute float corpo;
    varying vec2 vUv; varying float vCorpo; varying vec3 vPonto;
    void main() {
      vUv = uv; vCorpo = corpo;
      vPonto = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(vPonto, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform float tempo; uniform sampler2D mapaDaLuz; uniform vec4 areaDaLuz;
    varying vec2 vUv; varying float vCorpo; varying vec3 vPonto;
    float sorte(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float ruido(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(sorte(i), sorte(i + vec2(1, 0)), f.x), mix(sorte(i + vec2(0, 1)), sorte(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      float mapa = texture2D(mapaDaLuz, (vPonto.xz - areaDaLuz.xy) * areaDaLuz.zw).r;
      float luz = 0.14 + min(mapa * mapa * 2.5, 1.1);
      float a; vec3 cor;
      if (vCorpo > 0.5) {
        // Lâmina: fios que esticam conforme a água acelera na queda.
        float y = pow(vUv.y, 0.62);
        float fios = ruido(vec2(vUv.x * 13.0, y * 3.0 - tempo * 2.3)) * 0.45 + ruido(vec2(vUv.x * 34.0 + 7.0, y * 6.0 - tempo * 4.2)) * 0.35 + ruido(vec2(vUv.x * 8.0, y * 11.0 - tempo * 6.0)) * 0.2;
        float beira = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
        float rasga = smoothstep(0.1 + vUv.y * 0.2, 0.55, fios);
        a = beira * mix(0.62, 0.38 + rasga * 0.58, smoothstep(0.0, 0.5, vUv.y));
        cor = mix(vec3(0.16, 0.5, 0.5), vec3(0.86, 1.0, 0.98), smoothstep(0.35, 0.8, fios));
      } else {
        // Espuma: anéis que se abrem de onde a água bate.
        vec2 q = (vUv - 0.5) * 2.0;
        float d = length(q);
        float bolhas = ruido(q * 9.0 + vec2(0.0, tempo * 0.7)) * 0.5 + ruido(q * 21.0 - vec2(tempo * 0.9, 0.0)) * 0.5;
        float anel = 0.5 + 0.5 * sin(d * 17.0 - tempo * 7.0);
        a = smoothstep(1.0, 0.15, d) * smoothstep(0.28 + d * 0.32, 0.72, bolhas + anel * 0.16 * (1.0 - d));
        cor = vec3(0.88, 1.0, 0.98);
      }
      gl_FragColor = vec4(cor * luz, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Água entrando pela parede: enche a piscina sem nunca encher. Uma malha por parte da água. */
export function criarQuedas(obra: Obra, luz: LuzDoAndar) {
  const tempo = { value: 0 };
  const LARGO = 1.2;
  const material = new THREE.ShaderMaterial({
    uniforms: { tempo, mapaDaLuz: luz.mapaDaLuz, areaDaLuz: luz.areaDaLuz },
    transparent: true, depthWrite: false, side: THREE.DoubleSide, ...quedaGlsl,
  });
  const partes: THREE.BufferGeometry[][] = [[], [], []];
  for (const q of QUEDAS) {
    const giro = Math.atan2(q.nx, q.nz);
    const c = obra.em(q.x, q.z, giro);
    // Boca de azulejo com o buraco escuro atrás.
    c.caixa(LARGO + 0.3, 0.12, 0.34, '#dfe9e2', 0, q.y - 0.07, 0.15);
    c.caixa(LARGO + 0.3, 0.12, 0.2, '#dfe9e2', 0, q.y + 0.38, 0.08);
    for (const s of [-1, 1]) c.caixa(0.15, 0.36, 0.26, '#dfe9e2', s * (LARGO / 2 + 0.075), q.y + 0.16, 0.12);
    c.caixa(LARGO, 0.34, 0.01, '#04100f', 0, q.y + 0.16, 0.008);
    const lamina = new THREE.PlaneGeometry(LARGO, 1, 6, 14);
    const [p, uv] = [lamina.getAttribute('position'), lamina.getAttribute('uv')];
    for (let i = 0; i < p.count; i++) {
      const desce = 1 - uv.getY(i);
      // Parábola: sai deitada e cai cada vez mais depressa.
      const t = desce < 0.12 ? 0 : (desce - 0.12) / 0.88;
      p.setXYZ(i, p.getX(i) * (1 - t * 0.1), q.y + 0.03 - (q.y + 0.03 - NIVEL) * t * t, desce < 0.12 ? desce * 2.6 : 0.31 + t * 0.42);
      uv.setY(i, desce);
    }
    const espuma = new THREE.PlaneGeometry(2.6, 2).rotateX(-Math.PI / 2).translate(0, NIVEL + 0.025, 0.95);
    [lamina, espuma].forEach((g, i) => {
      g.setAttribute('corpo', new THREE.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(1 - i), 1));
      partes[ladoDe({ x: q.x + q.nx, z: q.z + q.nz })]!.push(g.toNonIndexed().rotateY(giro).translate(q.x, 0, q.z));
    });
  }
  const malhas = partes.map((g) => new THREE.Mesh(unir(g), material));
  malhas.forEach((m) => (m.renderOrder = 7));
  return {
    malhas,
    atualizar(agora: number, secos: readonly boolean[]): void {
      tempo.value = agora;
      malhas.forEach((m, i) => (m.visible = !secos[i]));
    },
  };
}

const POR_LEVA = 80;
const VIDA_DAS_BOLAS = 24;
const CORES_DAS_BOLAS = ['#e5352f', '#f6c31c', '#2f7de0', '#2fb457', '#f0782a', '#e65aa5'];

/** Bolinhas de piscina: saem em arco, espirram, boiam espalhando e somem devagar. */
export function criarBolinhas(obra: Obra) {
  const RAIO = 0.075;
  for (const { x, z, nx, nz, y } of CANOS) {
    const c = obra.em(x, z, Math.atan2(nx, nz));
    c.cil(0.36, 0.36, 0.5, '#e2b23a', 0, y, 0.25, 'liso', [Math.PI / 2, 0, 0]);
    c.cil(0.43, 0.43, 0.09, '#c9962a', 0, y, 0.05, 'liso', [Math.PI / 2, 0, 0]);
    c.cil(0.41, 0.41, 0.08, '#c9962a', 0, y, 0.48, 'liso', [Math.PI / 2, 0, 0]);
    c.cil(0.31, 0.31, 0.012, '#050807', 0, y, 0.522, 'liso', [Math.PI / 2, 0, 0]);
  }
  const malha = new THREE.InstancedMesh(new THREE.SphereGeometry(RAIO, 12, 8), fosco('#ffffff', { roughness: 0.28 }), POR_LEVA);
  malha.frustumCulled = false;
  malha.visible = false;
  const rng = criarRng(808);
  const cor = new THREE.Color();
  const bolas = Array.from({ length: POR_LEVA }, (_, i) => {
    malha.setColorAt(i, cor.set(CORES_DAS_BOLAS[i % CORES_DAS_BOLAS.length]!));
    return { sai: 0.15 + (i / POR_LEVA) * 1.9 + rng() * 0.1, frente: 1.3 + rng() * 2.6, lado: (rng() - 0.5) * 1.8, sobe: rng() * 1.3, rumo: rng() * 6.3, vaga: 0.15 + rng() * 0.75, fase: rng() * 6.3, some: VIDA_DAS_BOLAS - 5 + rng() * 4 };
  });
  const lugar = new THREE.Matrix4();
  return {
    malha,
    atualizar(tempo: number, andar: Andar3): void {
      const leva = andar.bolas;
      malha.visible = leva !== null && leva.idade < VIDA_DAS_BOLAS;
      if (!malha.visible) return;
      const { x, z, nx, nz, y } = CANOS[leva!.cano]!;
      const seco = andar.secos[ladoDe({ x: x + nx, z: z + nz })];
      const pousa = (seco ? RASO : NIVEL) + (seco ? RAIO : RAIO * 0.45);
      bolas.forEach((b, i) => {
        const t = leva!.idade - b.sai;
        if (t < 0) return malha.setMatrixAt(i, lugar.makeScale(0, 0, 0));
        // Tempo de queda: y + sobe t - 4,9 t² = pousa.
        const cai = (b.sobe + Math.sqrt(b.sobe * b.sobe + 19.6 * (y - pousa))) / 9.8;
        const voa = Math.min(t, cai);
        const boia = Math.max(0, t - cai);
        const espalha = b.vaga * (1 - Math.exp(-boia * 0.5));
        const frente = 0.5 + b.frente * voa + Math.cos(b.rumo) * espalha + espalha;
        const lado = (i % 7 - 3) * 0.05 + b.lado * voa + Math.sin(b.rumo) * espalha * 1.5;
        const alto = boia > 0
          ? pousa + (seco ? 0.35 : 0.16) * Math.abs(Math.sin(boia * 6)) * Math.exp(-boia * 2.6) + (seco ? 0 : Math.sin(tempo * 1.8 + b.fase) * 0.016)
          : y + b.sobe * t - 4.9 * t * t;
        const some = Math.min(1, Math.max(0, (b.some - leva!.idade) / 1.2));
        lugar.makeScale(some, some, some).setPosition(x + nx * frente - nz * lado, Math.max(alto, chaoEm({ x: x + nx * frente, z: z + nz * frente }) + RAIO), z + nz * frente + nx * lado);
        malha.setMatrixAt(i, lugar);
      });
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
