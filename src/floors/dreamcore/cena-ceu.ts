import * as THREE from 'three';
import { aberturaDoOlho, aproximarOlho, olhinhosAbertos } from './olho-regras';
import type { Reflexo } from '../../render/malhas';
import { PONTOS } from './layout';

/** Céu vivo (nuvens, sol, estrelas) e os olhos, tudo desenhado por shader. */
const RUIDO = /* glsl */ `
  float acaso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + vec2(1, 1)), f.x), f.y);
  }
  float nevoa(vec2 p) {
    float soma = 0.0;
    float peso = 0.5;
    for (int i = 0; i < 5; i++) {
      soma += ruido(p) * peso;
      p = p * 2.03 + 11.7;
      peso *= 0.5;
    }
    return soma;
  }
`;

const FIM = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

function domo() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { tempo: { value: 0 }, medo: { value: 0 }, noite: { value: 0 } },
    vertexShader: `varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float tempo;
      uniform float medo;
      uniform float noite;
      varying vec3 p;
      ${RUIDO}
      void main() {
        vec3 d = normalize(p);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 horizonte = vec3(1.05, 0.68, 0.6);
        vec3 rosa = vec3(0.86, 0.52, 0.64);
        vec3 meio = vec3(0.4, 0.5, 0.8);
        vec3 topo = vec3(0.09, 0.08, 0.34);
        vec3 cor = mix(horizonte, rosa, smoothstep(0.0, 0.14, h));
        cor = mix(cor, meio, smoothstep(0.1, 0.38, h));
        cor = mix(cor, topo, smoothstep(0.34, 0.95, h));

        // Faixas de aurora bem leves, lá no alto.
        if (h > 0.3) {
          float faixa = nevoa(vec2(atan(d.z, d.x) * 3.0, d.y * 9.0 - tempo * 0.03));
          cor += vec3(0.1, 0.35, 0.4) * smoothstep(0.55, 0.85, faixa) * smoothstep(0.3, 0.6, h) * (1.0 - smoothstep(0.7, 1.0, h));
        }

        vec2 celula = vec2(atan(d.z, d.x) * 90.0, d.y * 160.0);
        float estrela = step(0.992, acaso(floor(celula))) * smoothstep(0.35, 0.05, length(fract(celula) - 0.5));
        cor += vec3(0.8) * estrela * smoothstep(0.32, 0.62, h) * (0.6 + 0.4 * sin(tempo * 2.0 + acaso(floor(celula)) * 30.0));

        vec3 sol = normalize(vec3(25.0, 16.0, 18.0));
        float brilho = max(dot(d, sol), 0.0);
        cor += vec3(1.0, 0.72, 0.45) * (pow(brilho, 600.0) * 2.2 + pow(brilho, 12.0) * 0.28);

        // Abaixo do horizonte e no topo não há nuvem: nem calcula.
        if (h > 0.015 && h < 0.9) {
        vec2 plano = d.xz / (h + 0.16);
        float densa = nevoa(plano * 1.25 + vec2(tempo * 0.012, tempo * 0.004));
        float fina = nevoa(plano * 3.1 - vec2(tempo * 0.02, 0.0));
        float nuvem = smoothstep(0.46, 0.74, densa * 0.78 + fina * 0.22) * smoothstep(0.015, 0.14, h) * (1.0 - smoothstep(0.55, 0.9, h));
        // Volume: onde há mais nuvem na direção do sol, este ponto está na sombra dela.
        float rumoAoSol = nevoa(plano * 1.25 + normalize(sol.xz) * 0.16 + vec2(tempo * 0.012, tempo * 0.004));
        float luz = clamp(0.62 + (densa - rumoAoSol) * 3.4 + (fina - 0.5) * 0.35, 0.0, 1.0);
        vec3 sombra = mix(vec3(0.5, 0.42, 0.62), vec3(0.72, 0.5, 0.6), 1.0 - h);
        vec3 clara = vec3(1.12, 0.92, 0.88) + vec3(0.55, 0.32, 0.12) * pow(brilho, 3.0);
        cor = mix(cor, mix(sombra, clara, luz), nuvem * 0.94);
        }

        cor = mix(cor, cor * vec3(0.6, 0.3, 0.42), medo * 0.75);
        cor = mix(cor, cor * vec3(0.2, 0.09, 0.2), noite);
        gl_FragColor = vec4(cor, 1.0);
        ${FIM}
      }`,
  });
  const malha = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), material);
  // Por último entre os opacos: o que casa, chão e árvore já taparam não paga as nuvens.
  malha.renderOrder = 1;
  return { malha, u: material.uniforms };
}

const OLHO = /* glsl */ `
  uniform float tempo;
  uniform float aberto;
  uniform float pupila;
  uniform float medo;
  uniform vec2 olhar;
  varying vec2 vUv;
  ${RUIDO}
  void main() {
    vec2 p = (vUv - 0.5) * vec2(2.8, 1.8);
    float curva = pow(max(0.0, 1.0 - p.x * p.x), 0.8);
    float cima = 0.5 * curva * aberto;
    float baixo = -0.38 * curva * aberto;
    float dentro = step(abs(p.x), 1.0) * smoothstep(baixo - 0.008, baixo + 0.008, p.y) * (1.0 - smoothstep(cima - 0.008, cima + 0.008, p.y));

    // Halo rosado em volta, respirando.
    float longe = length(p * vec2(0.8, 1.35));
    float halo = exp(-longe * longe * 2.6) * (0.55 + 0.12 * sin(tempo * 1.3));
    vec3 cor = mix(vec3(1.0, 0.55, 0.75), vec3(0.9, 0.12, 0.2), medo);
    float alfa = halo * 0.75;

    // Pálpebras e cílios.
    float borda = step(abs(p.x), 1.08);
    float palpebra = borda * smoothstep(0.2, 0.0, max(p.y - cima, 0.0)) * step(cima, p.y);
    cor = mix(cor, vec3(0.42, 0.18, 0.36), palpebra * 0.85);
    alfa = max(alfa, palpebra * 0.85 * (1.0 - smoothstep(0.9, 1.08, abs(p.x))));
    float contorno = borda * (smoothstep(0.028, 0.0, abs(p.y - cima)) + smoothstep(0.018, 0.0, abs(p.y - baixo)));
    float torto = p.x + (p.y - cima) * p.x * 0.9;
    float cilio = step(0.78, abs(sin(torto * 24.0))) * step(cima, p.y) * step(p.y, cima + 0.13 * (0.4 + curva)) * step(abs(p.x), 0.97);
    float risco = clamp(contorno + cilio, 0.0, 1.0);
    cor = mix(cor, vec3(0.12, 0.03, 0.14), risco);
    alfa = max(alfa, risco);

    if (dentro > 0.0) {
      vec3 branco = mix(vec3(1.05, 0.98, 0.92), vec3(0.85, 0.55, 0.62), smoothstep(0.35, 1.0, abs(p.x)));
      float veia = smoothstep(0.035, 0.0, abs(nevoa(p * vec2(4.0, 7.0)) - 0.5)) * smoothstep(0.3, 0.9, abs(p.x));
      branco = mix(branco, vec3(0.75, 0.16, 0.22), veia * (0.45 + 0.5 * medo));
      vec2 centro = olhar * vec2(0.2, 0.08);
      vec2 q = p - centro;
      float r = length(q);
      float angulo = atan(q.y, q.x);
      float fibra = nevoa(vec2(angulo * 9.0, r * 14.0 - tempo * 0.15));
      vec3 iris = mix(vec3(1.1, 0.72, 0.18), vec3(0.08, 0.55, 0.62), smoothstep(0.09, 0.22, r));
      iris = mix(iris, vec3(0.24, 0.12, 0.55), smoothstep(0.2, 0.34, r));
      iris = mix(iris, vec3(0.75, 0.08, 0.16), medo * 0.7);
      iris *= 0.55 + fibra * 1.0;
      iris *= 1.0 - smoothstep(0.29, 0.35, r) * 0.75;
      vec3 olho = mix(branco, iris, 1.0 - smoothstep(0.33, 0.35, r));
      float raio = mix(0.085, 0.19, pupila);
      olho = mix(olho, vec3(0.02, 0.0, 0.05), 1.0 - smoothstep(raio - 0.012, raio + 0.012, r));
      olho *= 1.0 - 0.5 * smoothstep(cima - 0.2, cima, p.y);
      olho += vec3(1.6) * (1.0 - smoothstep(0.035, 0.06, length(q - vec2(-0.11, 0.11))));
      olho += vec3(0.9) * (1.0 - smoothstep(0.014, 0.028, length(q - vec2(0.1, -0.08))));
      cor = mix(cor, olho, dentro * (1.0 - clamp(contorno, 0.0, 1.0)));
      alfa = max(alfa, dentro);
    }
    if (alfa < 0.01) discard;
    gl_FragColor = vec4(cor, alfa);
    ${FIM}
  }
`;

function criarOlho() {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    uniforms: {
      tempo: { value: 0 },
      aberto: { value: 1 },
      pupila: { value: 0.3 },
      medo: { value: 0 },
      olhar: { value: new THREE.Vector2() },
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: OLHO,
  });
  return { malha: new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.8), material), u: material.uniforms };
}

/** Os olhos pequenos que abrem conforme as luzes se acendem: azimute, elevação e tamanho. */
const EXTRAS: readonly (readonly [number, number, number])[] = [
  [-0.55, 0.52, 7],
  [1.05, 0.4, 6],
  [-1.6, 0.36, 8],
  [2.2, 0.55, 5],
  [-2.6, 0.45, 6],
  [3.1, 0.3, 9],
];

export interface EstadoDoCeu {
  medo: number;
  luzes: readonly boolean[];
  /** 1 = a versão de pesadelo usada no menu. */
  noite: number;
}

export function criarCeu() {
  const fundo = domo();
  const grande = criarOlho();
  const extras = EXTRAS.map(() => criarOlho());
  const abertura = EXTRAS.map(() => 0);
  const grupo = new THREE.Group();
  grupo.add(fundo.malha, grande.malha, ...extras.map((e) => e.malha));
  const frente = new THREE.Vector3();
  const paraOlho = new THREE.Vector3();
  let perto = 0;

  return {
    grupo,
    /** O mesmo céu, com o verde do gramado embaixo, para iluminar sombras e vidros. */
    reflexo(noite: number): Reflexo {
      const cena = new THREE.Scene();
      const { malha, u } = domo();
      u.noite!.value = noite;
      u.medo!.value = noite;
      const chao = new THREE.Mesh(new THREE.CircleGeometry(390, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: noite ? '#05040a' : '#6f7d52', fog: false }));
      chao.position.y = -14;
      cena.add(malha, chao);
      return { cena, forca: noite ? 0.3 : 0.62 };
    },
    atualizar(dt: number, tempo: number, camera: THREE.Camera, { medo, luzes, noite }: EstadoDoCeu): void {
      fundo.malha.position.copy(camera.position);
      fundo.u.tempo!.value = tempo;
      fundo.u.medo!.value = medo;
      fundo.u.noite!.value = noite;

      // A altura acompanha quem olha: assim a foto mira exatamente onde o Olho aparece.
      const { x, z } = PONTOS.olho;
      const distancia = Math.hypot(x - camera.position.x, z - camera.position.z);
      grande.malha.position.set(x, camera.position.y + Math.tan(PONTOS.olhoElevacao) * distancia, z);
      camera.getWorldDirection(frente);
      paraOlho.copy(grande.malha.position).sub(camera.position).normalize();
      perto = aproximarOlho(perto, frente.angleTo(paraOlho) < 0.35, dt);
      grande.malha.lookAt(camera.position);
      grande.malha.scale.setScalar(17 * (1 + 0.65 * perto));
      const vagar = 1 - perto;
      grande.u.tempo!.value = tempo;
      grande.u.medo!.value = medo;
      grande.u.aberto!.value = aberturaDoOlho(tempo, 0);
      grande.u.pupila!.value = Math.min(1, 0.2 + medo + perto * 0.35);
      (grande.u.olhar!.value as THREE.Vector2).set(Math.sin(tempo * 0.37) * vagar, Math.sin(tempo * 0.61) * vagar);

      const abertos = olhinhosAbertos(luzes);
      extras.forEach((olho, i) => {
        abertura[i] = abertura[i]! + ((i < abertos ? 1 : 0) - abertura[i]!) * Math.min(1, dt * 0.9);
        olho.malha.visible = abertura[i]! > 0.02;
        const [azimute, elevacao, tamanho] = EXTRAS[i]!;
        olho.malha.position.set(
          camera.position.x - Math.sin(azimute) * Math.cos(elevacao) * 150,
          camera.position.y + Math.sin(elevacao) * 150,
          camera.position.z - Math.cos(azimute) * Math.cos(elevacao) * 150,
        );
        olho.malha.lookAt(camera.position);
        olho.malha.scale.setScalar(tamanho);
        olho.u.tempo!.value = tempo + i;
        olho.u.medo!.value = medo;
        olho.u.aberto!.value = abertura[i]! * aberturaDoOlho(tempo, i + 1);
        olho.u.pupila!.value = 0.25 + medo * 0.6;
      });
    },
  };
}
