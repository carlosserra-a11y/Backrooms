import * as THREE from 'three';
import { primeiraBatida } from '../../core/colisao';
import type { EmFatias } from '../../core/fatias';
import { diferencaAngular, dist, v, yawPara, type Vec2 } from '../../core/math';
import { criarObra } from '../../render/obra';
import { clarao } from '../nostalgia/cena-rua';
import { unir } from '../backroom/cena-fundos';
import { certo } from './estado';
import { CAIXAS_FIXAS, CAMINHO_DA_LUZ, CIRCULO, ESPELHOS, FONTE, rumoDe } from './layout';
import { OLHAR, type Andar7 } from './regras';

const ALTO = 1.55;
const OURO = '#c89a3c';
const LONGE = 34;

/** Espelho de corpo inteiro, moldura de talha. A frente é -z, e atrás também há espelho. */
function moldeDoEspelho(): THREE.Group {
  const obra = criarObra();
  const c = obra.em();
  c.peca(new THREE.TorusGeometry(0.62, 0.065, 12, 56).scale(0.82, 1.5, 1), OURO, 0, ALTO, 0);
  c.peca(new THREE.TorusGeometry(0.55, 0.022, 8, 56).scale(0.82, 1.55, 1), '#8a6524', 0, ALTO, 0);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    c.peca(new THREE.SphereGeometry(0.055, 8, 6), i % 2 ? '#e6bf66' : '#a87f30', Math.cos(a) * 0.56, ALTO + Math.sin(a) * 1.01, 0);
  }
  for (const s of [-1, 1]) {
    c.cil(0.035, 0.05, 1.6, OURO, s * 0.66, 0.95, 0);
    c.bola(0.075, '#e6bf66', s * 0.66, 1.8, 0);
    c.cil(0.02, 0.02, 0.2, '#8a6524', s * 0.58, ALTO, 0, 'liso', [0, 0, Math.PI / 2]);
  }
  c.caixa(1.45, 0.1, 0.34, OURO, 0, 0.2, 0);
  const g = obra.construir();
  const vidro = new THREE.Mesh(new THREE.SphereGeometry(0.58, 40, 20).scale(0.82, 1.62, 0.04), new THREE.MeshStandardMaterial({ color: '#dfe4ff', metalness: 1, roughness: 0.06 }));
  vidro.position.y = ALTO;
  g.add(vidro);
  return g;
}

/** Seta riscada na pedra, da base do espelho para onde a luz precisa ir. */
function seta(giro: number, { x, z }: Vec2): THREE.BufferGeometry {
  const s = new THREE.Shape([[-0.13, 0.75], [0.13, 0.75], [0.13, 1.55], [0.36, 1.55], [0, 2.12], [-0.36, 1.55], [-0.13, 1.55]].map(([a, b]) => new THREE.Vector2(a, b)));
  return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).rotateY(giro).translate(x, 0.105, z);
}

const RAIO = /* glsl */ `
  uniform vec3 cor; uniform float tempo; varying vec2 vUv; varying float vLongo;
  void main() {
    float meio = clamp(1.0 - abs(vUv.x - 0.5) * 2.0, 0.0, 1.0);
    float po = 0.82 + 0.18 * sin(vLongo * 2.6 - tempo * 3.0) * sin(vLongo * 0.9 + tempo);
    gl_FragColor = vec4(cor * (pow(meio, 3.0) * 0.55 + smoothstep(0.82, 1.0, meio) * 0.5) * po, 1.0);
  }`;

/** Três planos cruzados e uma fita no chão: um metro de luz, esticado até onde ela bate. */
function moldeDoRaio(): THREE.BufferGeometry {
  const plano = (largo: number): THREE.PlaneGeometry => new THREE.PlaneGeometry(largo, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5) as THREE.PlaneGeometry;
  return unir([0, 1, 2].map((i) => plano(0.34).rotateZ((i * Math.PI) / 3).translate(0, ALTO, 0) as THREE.BufferGeometry).concat(plano(0.7).translate(0, 0.12, 0)));
}

const RAIOS_DO_CONE = 28;
/** O olhar desenhado no chão, cortado pelo que estiver na frente. */
function criarCone() {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array((RAIOS_DO_CONE + 2) * 3);
  const uv = new Float32Array((RAIOS_DO_CONE + 2) * 2);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(Array.from({ length: RAIOS_DO_CONE }, (_, i) => [0, i + 1, i + 2]).flat());
  const u = { tempo: { value: 0 }, exposto: { value: 0 }, forca: { value: 0 } };
  const malha = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    // uv.x: de borda a borda; uv.y: metros a partir dele. Beira riscada e ondas que correm: lê-se sem depender da cor.
    fragmentShader: `uniform float tempo; uniform float exposto; uniform float forca; varying vec2 vUv;
      void main(){
        float lado = abs(vUv.x);
        float beira = smoothstep(0.9, 0.97, lado) + smoothstep(${(OLHAR.alcance - 0.35).toFixed(2)}, ${(OLHAR.alcance - 0.12).toFixed(2)}, vUv.y);
        float onda = smoothstep(0.72, 0.95, sin(vUv.y * 3.4 - tempo * 4.0) * 0.5 + 0.5);
        vec3 cor = mix(vec3(0.95, 0.9, 1.0), vec3(1.0, 0.24, 0.22), exposto);
        gl_FragColor = vec4(cor, (0.2 + onda * 0.2 + min(1.0, beira) * 0.6) * forca * smoothstep(0.0, 1.2, vUv.y));
        #include <colorspace_fragment>
      }`,
  }));
  malha.frustumCulled = false;
  malha.renderOrder = 3;
  malha.position.y = 0.13;
  let forca = 0;
  return {
    malha,
    atualizar(dt: number, tempo: number, andar: Andar7): void {
      const { modo, pos: de, yaw } = andar.entidade;
      const olha = andar.zona === 'fora' && modo !== 'ausente' && modo !== 'vencida';
      forca += ((olha ? 1 : 0) - forca) * Math.min(1, dt * 4);
      malha.visible = forca > 0.02;
      if (!malha.visible) return;
      u.tempo.value = tempo;
      u.exposto.value = Math.max(andar.exposto, andar.parado > 0 ? 1 : 0);
      u.forca.value = forca;
      pos.set([de.x, 0, de.z], 0);
      for (let i = 0; i <= RAIOS_DO_CONE; i++) {
        const lado = (i / RAIOS_DO_CONE) * 2 - 1;
        const a = yaw + lado * OLHAR.meioAngulo;
        const ate = v(de.x - Math.sin(a) * OLHAR.alcance, de.z - Math.cos(a) * OLHAR.alcance);
        const f = primeiraBatida(de, ate, andar.planta.fixas, 1.6);
        pos.set([de.x + (ate.x - de.x) * f, 0, de.z + (ate.z - de.z) * f], (i + 1) * 3);
        uv.set([lado, OLHAR.alcance * f], (i + 1) * 2);
      }
      g.getAttribute('position').needsUpdate = g.getAttribute('uv').needsUpdate = true;
    },
  };
}

/** Os espelhos, a luz que passa por eles e o olhar dele no chão. */
export function* criarEspelhos(): EmFatias<{
  grupo: THREE.Group;
  /** Onde a luz para agora: ali acende a lâmpada da cena. */
  ponta: THREE.Vector3;
  atualizar(dt: number, tempo: number, andar: Andar7, cor: THREE.Color): void;
}> {
  const grupo = new THREE.Group();
  const obra = criarObra();
  for (const { pos } of ESPELHOS) {
    const c = obra.em(pos.x, pos.z);
    c.cil(2.2, 2.28, 0.09, '#cfcad6', 0, 0.045, 0);
    c.cil(0.62, 0.7, 0.16, '#b9b3c6', 0, 0.08, 0);
    // Oito marcas em volta: os oito jeitos de parar.
    for (let i = 0; i < 8; i++) {
      const a = rumoDe(i);
      c.caixa(0.07, 0.02, 0.24, '#8d86a4', -Math.sin(a) * 1.98, 0.095, -Math.cos(a) * 1.98, 'liso', [0, a, 0]);
    }
  }
  grupo.add(obra.construir());
  yield;
  const setas = new THREE.Mesh(unir(ESPELHOS.map((e) => seta(rumoDe(e.certo), e.pos))), new THREE.MeshStandardMaterial({ color: '#3a2a78', roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }));
  setas.receiveShadow = true;
  grupo.add(setas);
  const molde = moldeDoEspelho();
  const espelhos = ESPELHOS.map(({ pos }) => {
    const g = molde.clone();
    g.position.set(pos.x, 0.1, pos.z);
    grupo.add(g);
    return g;
  });
  yield;
  const cor = { value: new THREE.Color() };
  const relogio = { value: 0 };
  const luz = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { cor, tempo: relogio },
    vertexShader: 'varying vec2 vUv; varying float vLongo; void main(){ vUv = uv; vLongo = length(modelMatrix[2].xyz) * position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: RAIO,
  });
  const forma = moldeDoRaio();
  const raios = [FONTE, ...ESPELHOS.map((e) => e.pos)].map((de) => {
    const m = new THREE.Mesh(forma, luz);
    m.position.set(de.x, 0, de.z);
    m.frustumCulled = false;
    m.renderOrder = 2;
    grupo.add(m);
    return m;
  });
  const brilhos = raios.map(() => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
    grupo.add(s);
    return s;
  });
  const cone = criarCone();
  grupo.add(cone.malha);
  const giros: number[] = [];
  const ponta = new THREE.Vector3();

  return {
    grupo,
    ponta,
    atualizar(dt, tempo, andar, tom) {
      relogio.value = tempo;
      cor.value.copy(tom);
      cone.atualizar(dt, tempo, andar);
      let chega = true;
      raios.forEach((raio, i) => {
        const de = CAMINHO_DA_LUZ[i]!;
        let rumo = yawPara(FONTE, ESPELHOS[0].pos);
        let bate = true;
        if (i > 0) {
          const quer = rumoDe(andar.estado.giros[i - 1]!);
          const antes = giros[i - 1] ?? quer;
          rumo = giros[i - 1] = antes + diferencaAngular(quer, antes) * Math.min(1, dt * 7);
          bate = certo(andar.estado, i - 1) && Math.abs(diferencaAngular(quer, rumo)) < 0.03;
          // O vidro fica no meio do caminho entre a luz que chega e a que sai.
          const vem = yawPara(de, CAMINHO_DA_LUZ[i - 1]!);
          espelhos[i - 1]!.rotation.y = vem + diferencaAngular(rumo, vem) / 2;
        }
        raio.visible = brilhos[i]!.visible = chega;
        if (!chega) return;
        const longe = v(de.x - Math.sin(rumo) * LONGE, de.z - Math.cos(rumo) * LONGE);
        const sai = v(de.x - Math.sin(rumo) * 1.3, de.z - Math.cos(rumo) * 1.3);
        const l = bate ? dist(de, CAMINHO_DA_LUZ[i + 1]!) : 1.3 + (LONGE - 1.3) * primeiraBatida(sai, longe, CAIXAS_FIXAS, 1.2);
        raio.rotation.y = rumo;
        raio.scale.z = l;
        ponta.set(de.x - Math.sin(rumo) * l, ALTO, de.z - Math.cos(rumo) * l);
        const b = brilhos[i]!;
        b.position.copy(ponta);
        b.material.color.copy(tom);
        b.scale.setScalar(i === 3 && bate ? 4.4 : 1.7 + 0.12 * Math.sin(tempo * 2 + i));
        if (i === 3 && bate) ponta.set(CIRCULO.x, ALTO, CIRCULO.z);
        chega = bate;
      });
    },
  };
}
