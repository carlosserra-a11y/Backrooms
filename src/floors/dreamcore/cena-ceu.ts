import * as THREE from 'three';
import { ceuDaHora } from '../../core/dia';
import type { EmFatias } from '../../core/fatias';
import type { Reflexo } from '../../render/malhas';
import { camadasEmFatias, pedrasEmFatias } from '../../render/ruido';
import { acertarHora, criarLuzDaHora, type LuzDaHora } from './hora';
import { PONTOS } from './layout';
import { aberturaDoOlho, aproximarOlho, olhinhosAbertos } from './olho-regras';

/**
 * Céu de Dream Core: pastel de manhã, pêssego e lilás de tarde, luar de noite, com
 * torres de nuvem fofas no horizonte, arco-íris e os olhos que nascem das nuvens.
 * O ruído vem de uma textura pronta: uma leitura no lugar de cinco contas por pixel.
 */
const LADO = 256;

/** R: ruído suave. G: bolotas de nuvem. B: fiapos finos. Repete sem emenda. */
export function* tecido(): EmFatias<THREE.DataTexture> {
  const suave = yield* camadasEmFatias(LADO, 4, 4, 6, 911);
  const grandes = yield* pedrasEmFatias(LADO, 7, 37);
  const medias = yield* pedrasEmFatias(LADO, 15, 53);
  const miudas = yield* pedrasEmFatias(LADO, 31, 71);
  const fino = yield* camadasEmFatias(LADO, 16, 16, 4, 417);
  const dados = new Uint8Array(LADO * LADO * 4);
  for (let i = 0; i < LADO * LADO; i++) {
    const bolota = (1 - grandes.distancia[i]!) * 0.56 + (1 - medias.distancia[i]!) * 0.29 + (1 - miudas.distancia[i]!) * 0.15;
    dados[i * 4] = Math.min(255, Math.max(0, (suave[i]! - 0.5) * 1.7 + 0.5) * 255);
    dados[i * 4 + 1] = Math.min(255, Math.max(0, (bolota - 0.52) * 1.75 + 0.5) * 255);
    dados[i * 4 + 2] = Math.min(255, Math.max(0, (fino[i]! - 0.5) * 1.6 + 0.5) * 255);
    dados[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(dados, LADO, LADO);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

const FIM = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

type Uniformes = Record<string, THREE.IUniform>;

/** Cores e direção do dia, divididas entre o céu e os olhos. */
const uniformesDaHora = (luz: LuzDaHora, ruido: THREE.Texture): Uniformes => ({
  ruido: { value: ruido },
  horizonte: { value: luz.horizonte },
  meio: { value: luz.meio },
  topo: { value: luz.topo },
  nuvemClara: { value: luz.nuvemClara },
  nuvemSombra: { value: luz.nuvemSombra },
  astro: { value: luz.astro },
  direcao: { value: luz.direcao },
  escuro: { value: 0 },
  medo: { value: 0 },
});

const DA_HORA = /* glsl */ `
  uniform sampler2D ruido;
  uniform vec3 horizonte;
  uniform vec3 meio;
  uniform vec3 topo;
  uniform vec3 nuvemClara;
  uniform vec3 nuvemSombra;
  uniform vec3 astro;
  uniform vec3 direcao;
  uniform float escuro;
  uniform float medo;
  float acaso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

export function domo(luz: LuzDaHora, ruido: THREE.Texture) {
  const uniforms: Uniformes = { ...uniformesDaHora(luz, ruido), tempo: { value: 0 }, noite: { value: 0 }, arco: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: `varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float tempo;
      uniform float noite;
      uniform float arco;
      varying vec3 p;
      ${DA_HORA}

      /** Uma fileira de torres de nuvem: massa na alfa, luz no resto. */
      vec4 torres(float az, float h, float base, float alto, vec2 medida, float semente, float ladoDoSol) {
        vec2 q = vec2(az * medida.x + tempo * 0.0006 * medida.x + semente, h * medida.y + semente * 1.7);
        float serra = texture2D(ruido, vec2(az * 2.0 + semente * 0.37 + tempo * 0.0004, semente)).r;
        float cume = base + alto * smoothstep(0.28, 0.85, serra);
        vec3 t = texture2D(ruido, q).rgb;
        float bolota = t.g * 0.78 + t.b * 0.22;
        float massa = (cume - h) / alto * 1.5 + (bolota - 0.5) * 1.15;
        float cheia = smoothstep(0.0, 0.16, massa);
        if (cheia < 0.004) return vec4(0.0);
        // Volume: cada bolota tem um lado virado para o sol e outro na própria sombra.
        float adiante = texture2D(ruido, q + vec2(ladoDoSol * 0.022, 0.03)).g;
        float relevo = (t.g - adiante) * 2.3;
        float luz = clamp(0.5 + relevo + (h - base) / alto * 0.42 + (t.b - 0.5) * 0.18, 0.0, 1.0);
        vec3 cor = mix(nuvemSombra, nuvemClara, luz * luz * (3.0 - 2.0 * luz));
        // Fundo delas some na névoa do horizonte.
        cor = mix(horizonte, cor, smoothstep(0.0, 0.13, h) * 0.86 + 0.08);
        return vec4(cor, cheia);
      }

      void main() {
        vec3 d = normalize(p);
        float h = clamp(d.y, 0.0, 1.0);
        float sol = max(dot(d, direcao), 0.0);
        float az = atan(d.z, d.x) / 6.2831853;
        float ladoDoSol = sign(d.x * direcao.z - d.z * direcao.x) * -1.0;

        vec3 cor = mix(horizonte, meio, smoothstep(0.0, 0.3, h));
        cor = mix(cor, topo, smoothstep(0.2, 0.92, h));
        // O lado do sol é mais quente e mais claro.
        cor = mix(cor, astro * 1.15, pow(sol, 5.0) * 0.38 * (1.0 - noite * 0.75) * (1.0 - 0.5 * h));

        if (noite > 0.02 && h > 0.02) {
          // Estrelas de vários tamanhos e uma faixa leitosa.
          vec2 grade = vec2(az * 420.0, asin(d.y) * 67.0);
          vec2 cela = floor(grade);
          float sorte = acaso(cela);
          vec2 desvio = vec2(acaso(cela + 7.3), acaso(cela + 3.1)) * 0.6 + 0.2;
          float ponto = smoothstep(0.05 + 0.9 * max(0.0, sorte - 0.84), 0.0, length((fract(grade) - desvio) * vec2(sqrt(1.0 - h * h), 1.0)));
          float estrela = step(0.9, sorte) * ponto * (0.55 + 0.45 * sin(tempo * (1.0 + sorte * 2.0) + sorte * 90.0));
          float leite = smoothstep(0.42, 0.0, abs(dot(d, normalize(vec3(0.7, -0.35, 0.62))) + (texture2D(ruido, d.xz * 0.7).r - 0.5) * 0.3));
          float poeira = texture2D(ruido, d.xz * 1.6 + d.y).r;
          cor += (vec3(0.95, 0.97, 1.1) * estrela * 1.5 + vec3(0.13, 0.12, 0.26) * leite * poeira) * noite * smoothstep(0.02, 0.2, h);
        }

        // O astro: sol macio de dia, lua com mares de noite.
        if (noite < 0.5) {
          cor += astro * (pow(sol, 900.0) * 9.0 + pow(sol, 90.0) * 0.55 + pow(sol, 12.0) * 0.22) * (1.0 - noite * 2.0);
        } else {
          float raio = acos(min(1.0, sol));
          vec3 lx = normalize(cross(direcao, vec3(0.0, 1.0, 0.0)));
          vec2 disco = vec2(dot(d, lx), dot(d, cross(lx, direcao))) / 0.052;
          float cheio = smoothstep(0.052, 0.0495, raio);
          float mares = texture2D(ruido, disco * 0.16 + 0.31).r * 0.65 + texture2D(ruido, disco * 0.42).g * 0.35;
          vec3 lua = vec3(1.25, 1.22, 1.12) * (0.62 + 0.55 * mares) * (0.72 + 0.28 * sqrt(max(0.0, 1.0 - dot(disco, disco))));
          float some = noite * 2.0 - 1.0;
          cor = mix(cor, lua, cheio * some);
          cor += vec3(0.5, 0.58, 0.95) * (exp(-raio * 9.0) * 0.42 + exp(-raio * 34.0) * 0.5) * some * (1.0 - cheio);
        }

        if (h > 0.004) {
          // Nuvens altas, esticadas pelo vento.
          float some = 1.0 - smoothstep(0.62, 0.95, h);
          vec2 plano = d.xz / (h + 0.2);
          float larga = texture2D(ruido, plano * 0.11 + vec2(tempo * 0.0011, tempo * 0.0005)).r;
          float fiapo = texture2D(ruido, plano * vec2(0.36, 0.22) - vec2(tempo * 0.0016, 0.0) + larga * 0.12).b;
          float veu = smoothstep(0.44, 0.86, larga * 0.72 + fiapo * 0.34) * smoothstep(0.05, 0.3, h) * some;
          vec3 corDoVeu = mix(mix(nuvemSombra, nuvemClara, 0.42 + fiapo * 0.6), astro * 1.5, pow(sol, 7.0) * 0.6 * (1.0 - noite));
          cor = mix(cor, corDoVeu, veu * 0.72);

          // Arco-íris de papel de carta, só de manhã.
          if (arco > 0.01) {
            float giro = acos(clamp(dot(d, normalize(vec3(-0.62, -0.17, -0.77))), -1.0, 1.0));
            float faixa = (giro - 0.56) / 0.075;
            if (faixa > 0.0 && faixa < 1.0) {
              vec3 iris = 0.5 + 0.5 * cos(6.2831853 * (vec3(0.02, 0.36, 0.7) + faixa * 0.82));
              cor += iris * sin(faixa * 3.1415926) * arco * 0.3 * smoothstep(0.0, 0.1, h);
            }
          }

          // Torres de nuvem em três distâncias: as de trás claras e baixas, as da frente fofas.
          vec4 n = torres(az, h, 0.05, 0.13, vec2(9.0, 2.6), 0.13, ladoDoSol);
          cor = mix(cor, n.rgb, n.a * 0.62);
          n = torres(az, h, 0.045, 0.26, vec2(5.0, 1.5), 0.47, ladoDoSol);
          cor = mix(cor, n.rgb + astro * pow(sol, 9.0) * 0.35 * (1.0 - n.a) * (1.0 - noite), n.a * 0.93);
          n = torres(az, h, 0.0, 0.19, vec2(4.0, 1.25), 0.81, ladoDoSol);
          cor = mix(cor, n.rgb, n.a * 0.95);
          cor = mix(cor, horizonte, (1.0 - smoothstep(0.0, 0.09, h)) * 0.7);
        }

        cor = mix(cor, cor * vec3(0.72, 0.36, 0.46), medo * 0.75);
        // O pesadelo do menu.
        cor = mix(cor, cor * vec3(1.5, 0.42, 0.62) + vec3(0.012, 0.0, 0.004), escuro);
        gl_FragColor = vec4(cor, 1.0);
        ${FIM}
      }`,
  });
  const malha = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), material);
  // Por último entre os opacos: o que casa, chão e árvore já taparam não paga as nuvens.
  malha.renderOrder = 1;
  return { malha, u: uniforms };
}

/**
 * Um olho de verdade aberto numa nuvem: globo molhado com veias finas, íris de fibras
 * com relevo, pálpebras de vapor com dobra e cílios curvos, um por um.
 */
const OLHO = /* glsl */ `
  uniform float tempo;
  uniform float aberto;
  uniform float pupila;
  uniform float noite;
  uniform vec2 olhar;
  varying vec2 vUv;
  ${DA_HORA}

  float palpebraDeCima(float x) { return 0.47 * pow(max(0.0, 1.0 - x * x), 0.72) * (1.0 - 0.16 * x) * aberto - 0.03 * (1.0 - aberto); }
  float palpebraDeBaixo(float x) { return -0.31 * pow(max(0.0, 1.0 - x * x), 0.86) * (1.0 + 0.14 * x) * aberto - 0.03 * (1.0 - aberto); }

  /** Cílio mais perto deste ponto: 1 no miolo do fio, 0 fora. */
  float cilios(vec2 p, float quantos, float comprido, float lado) {
    float total = 0.0;
    float centro = floor(p.x * quantos);
    for (float k = -2.0; k <= 2.0; k++) {
      float id = centro + k;
      float sorte = acaso(vec2(id, lado * 3.0 + 11.0));
      float raiz = (id + 0.5 + (sorte - 0.5) * 0.7) / quantos;
      if (abs(raiz) > 0.94) continue;
      float borda = lado > 0.0 ? palpebraDeCima(raiz) : palpebraDeBaixo(raiz);
      float alcance = comprido * (0.62 + 0.5 * sorte) * (0.55 + 0.45 * (1.0 - raiz * raiz) + 0.25 * max(0.0, raiz));
      float t = (p.y - borda) * lado / alcance;
      if (t < 0.0 || t > 1.0) continue;
      float fio = raiz + (raiz * 0.62 + (sorte - 0.5) * 0.16) * alcance * pow(t, 1.7) * 1.9;
      float grosso = 0.0085 * (1.0 - t * 0.9);
      total = max(total, smoothstep(grosso + 0.004, grosso * 0.35, abs(p.x - fio)) * (1.0 - t * t * 0.45));
    }
    return total;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(3.0, 2.0);
    float tremor = texture2D(ruido, p * 0.21 + vec2(tempo * 0.002, 0.0)).r;
    float bolota = texture2D(ruido, p * 0.34 + vec2(0.4, tempo * 0.0012)).g;
    float cima = palpebraDeCima(p.x);
    float baixo = palpebraDeBaixo(p.x);
    float lado = abs(p.x);
    float suave = 0.012;
    float dentro = step(lado, 1.0) * smoothstep(baixo - suave, baixo + suave, p.y) * (1.0 - smoothstep(cima - suave, cima + suave, p.y));

    // A nuvem em que ele mora: esfarrapada na borda, com o relevo das bolotas.
    float longe = length(p * vec2(0.72, 1.12));
    float nuvem = smoothstep(1.02, 0.42, longe + (0.5 - bolota) * 0.62 + (0.5 - tremor) * 0.35);
    float volume = clamp(0.52 + (bolota - texture2D(ruido, p * 0.34 + vec2(0.415, tempo * 0.0012 + 0.02)).g) * 2.4 + p.y * 0.36, 0.0, 1.0);
    vec3 cor = mix(nuvemSombra, nuvemClara, volume);
    float alfa = nuvem * 0.92;

    // Pálpebras: a nuvem se dobra em pele, com vinco em cima e bolsa embaixo.
    float acima = (p.y - cima) / 0.27;
    float abaixo = (baixo - p.y) / 0.2;
    float nasLaterais = 1.0 - smoothstep(0.82, 1.16, lado);
    vec3 pele = mix(nuvemClara, vec3(1.0, 0.66, 0.68) * dot(nuvemClara, vec3(0.36)), 0.55);
    if (p.y > cima && acima < 1.4) {
      float rolo = sin(clamp(acima / 0.62, 0.0, 1.0) * 3.1415926);
      float vinco = smoothstep(0.1, 0.0, abs(acima - 0.66 - 0.05 * p.x));
      vec3 dobra = pele * (0.5 + 0.55 * rolo + 0.12 * tremor) * (1.0 - 0.55 * vinco);
      dobra *= 0.55 + 0.45 * smoothstep(0.0, 0.16, acima);
      float presenca = (1.0 - smoothstep(0.62, 1.35, acima)) * nasLaterais;
      cor = mix(cor, dobra, presenca * 0.85);
      alfa = max(alfa, presenca);
    }
    if (p.y < baixo && abaixo < 1.3) {
      float rolo = sin(clamp(abaixo / 0.75, 0.0, 1.0) * 3.1415926);
      vec3 bolsa = pele * (0.6 + 0.42 * rolo) * (1.0 - 0.3 * smoothstep(0.12, 0.0, abs(abaixo - 0.8)));
      float presenca = (1.0 - smoothstep(0.45, 1.25, abaixo)) * nasLaterais;
      cor = mix(cor, bolsa, presenca * 0.75);
      alfa = max(alfa, presenca * 0.95);
    }

    if (dentro > 0.0) {
      // Globo: esfera iluminada pelo mesmo sol da vila.
      vec3 n = vec3(p.x / 1.22, p.y / 0.92, 0.0);
      n.z = sqrt(max(0.05, 1.0 - dot(n.xy, n.xy)));
      float luz = 0.62 + 0.42 * max(0.0, dot(n, normalize(vec3(0.35, 0.55, 0.75))));
      vec3 branco = mix(vec3(0.95, 0.92, 0.88), vec3(0.86, 0.6, 0.58), smoothstep(0.45, 1.0, lado));
      // Veias: linhas onde dois ruídos se cruzam, saindo dos cantos.
      vec2 cv = vec2(p.x * 0.33, p.y * 0.62) + (tremor - 0.5) * 0.12;
      float veia = smoothstep(0.045, 0.0, abs(texture2D(ruido, cv).r - 0.5)) + 0.6 * smoothstep(0.05, 0.0, abs(texture2D(ruido, cv * 2.1 + 0.37).r - 0.52));
      branco = mix(branco, vec3(0.62, 0.1, 0.12), clamp(veia, 0.0, 1.0) * smoothstep(0.32, 0.95, lado) * (0.34 + 0.6 * medo));
      // Canto do lado de dentro: a carne rosada.
      branco = mix(branco, vec3(0.8, 0.36, 0.36), smoothstep(0.17, 0.06, length((p + vec2(0.93, 0.02)) * vec2(1.0, 1.5))));

      vec2 q = p - olhar * vec2(0.24, 0.07) - vec2(0.0, 0.05);
      q.x /= mix(1.0, 0.94, abs(olhar.x));
      float r = length(q);
      float RAIO = 0.36;
      float angulo = atan(q.y, q.x) / 6.2831853;
      float abre = mix(0.1, 0.22, pupila) * (1.0 + 0.02 * sin(tempo * 2.1));
      float t = clamp((r - abre) / (RAIO - abre), 0.0, 1.0);
      float fibra = texture2D(ruido, vec2(angulo * 6.0, t * 0.16 + 0.2)).b * 0.6 + texture2D(ruido, vec2(angulo * 14.0 + 0.3, t * 0.08)).b * 0.6;
      float cripta = texture2D(ruido, vec2(angulo * 4.0, t * 0.42 + 0.5)).g;
      vec3 fora = mix(vec3(0.16, 0.4, 0.6), vec3(0.34, 0.24, 0.62), smoothstep(0.35, 0.8, texture2D(ruido, vec2(angulo * 1.0, 0.1)).r));
      vec3 iris = mix(vec3(0.85, 0.52, 0.17), fora, smoothstep(0.06, 0.42, t + (fibra - 0.6) * 0.28));
      iris = mix(iris, vec3(0.78, 0.05, 0.07), medo * 0.72);
      iris *= 0.32 + 1.15 * fibra * (0.6 + 0.6 * cripta);
      // A luz atravessa a córnea e acende o lado oposto.
      iris *= 0.72 + 0.75 * smoothstep(-0.25, 0.32, dot(q, normalize(vec2(-0.5, -0.8))));
      iris *= 1.0 - 0.82 * smoothstep(0.7, 1.0, t);
      iris *= 0.35 + 0.65 * smoothstep(0.0, 0.1, t);
      vec3 olho = mix(branco * luz, iris * (1.0 + noite * 1.6), 1.0 - smoothstep(RAIO - 0.022, RAIO + 0.012, r));
      olho = mix(olho, vec3(0.006, 0.004, 0.012), 1.0 - smoothstep(abre - 0.01, abre + 0.012, r));
      // Sombra das pálpebras no globo e a linha de lágrima.
      olho *= mix(0.32, 1.0, smoothstep(0.0, 0.19, cima - p.y));
      olho *= mix(0.62, 1.0, smoothstep(0.0, 0.07, p.y - baixo));
      olho += nuvemClara * 0.4 * smoothstep(0.012, 0.0, abs(p.y - baixo - 0.024)) * (1.0 - lado);
      olho *= mix(1.0, 0.5, noite) * mix(vec3(1.0), nuvemClara / max(0.001, dot(nuvemClara, vec3(0.3333))), 0.5);
      // Reflexo molhado: o próprio céu, com nuvem dentro.
      vec2 brilho = (q - vec2(-0.13, 0.15)) * vec2(1.0, 1.35);
      float janela = 1.0 - smoothstep(0.06, 0.1, length(brilho) + (texture2D(ruido, q * 0.8).g - 0.5) * 0.05);
      olho += (nuvemClara * 0.95 + 0.25) * janela * (0.65 + 0.35 * bolota);
      olho += (nuvemClara * 0.5 + 0.2) * (1.0 - smoothstep(0.015, 0.032, length(q - vec2(0.15, -0.13))));
      olho += nuvemClara * 0.16 * smoothstep(0.5, 0.9, n.z) * smoothstep(0.1, 0.4, p.y) ;
      cor = mix(cor, olho, dentro);
      alfa = max(alfa, dentro);
    }

    // Risco das pálpebras e cílios.
    float risco = step(lado, 1.0) * (smoothstep(0.024, 0.004, abs(p.y - cima)) * 0.85 + smoothstep(0.014, 0.0, abs(p.y - baixo)) * 0.4);
    float fios = max(cilios(p, 25.0, 0.27, 1.0), cilios(p, 17.0, 0.085, -1.0) * 0.6);
    float traco = clamp(max(risco, fios), 0.0, 1.0);
    cor = mix(cor, mix(vec3(0.05, 0.028, 0.05), vec3(0.01, 0.01, 0.025), noite), traco * 0.93);
    alfa = max(alfa, traco * 0.93);

    cor = mix(cor, cor * vec3(1.3, 0.5, 0.55), max(escuro, medo * 0.5));
    if (alfa < 0.01) discard;
    gl_FragColor = vec4(cor, alfa);
    ${FIM}
  }
`;

const PROPORCAO = { l: 3, a: 2 } as const;

function criarOlho(luz: LuzDaHora, ruido: THREE.Texture) {
  const uniforms: Uniformes = {
    ...uniformesDaHora(luz, ruido),
    tempo: { value: 0 },
    aberto: { value: 1 },
    pupila: { value: 0.3 },
    noite: { value: 0 },
    olhar: { value: new THREE.Vector2() },
  };
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: OLHO,
  });
  return { malha: new THREE.Mesh(new THREE.PlaneGeometry(PROPORCAO.l, PROPORCAO.a), material), u: uniforms };
}

/** Os olhos pequenos que abrem conforme as luzes se acendem: azimute, elevação e tamanho. */
const EXTRAS: readonly (readonly [number, number, number])[] = [
  [-0.55, 0.52, 11],
  [1.05, 0.4, 10],
  [-1.6, 0.36, 13],
  [2.2, 0.55, 9],
  [-2.6, 0.45, 10],
  [3.1, 0.3, 14],
];

export interface EstadoDoCeu {
  medo: number;
  luzes: readonly boolean[];
  /** 1 = a versão de pesadelo usada no menu. */
  noite: number;
  /** Segundos já passados no dia do andar. */
  hora: number;
}

export function* criarCeu() {
  const ruido = yield* tecido();
  yield;
  const luz = acertarHora(criarLuzDaHora(), 0);
  const fundo = domo(luz, ruido);
  const grande = criarOlho(luz, ruido);
  const extras = EXTRAS.map(() => criarOlho(luz, ruido));
  const abertura = EXTRAS.map(() => 0);
  const grupo = new THREE.Group();
  grupo.add(fundo.malha, grande.malha, ...extras.map((e) => e.malha));
  const frente = new THREE.Vector3();
  const paraOlho = new THREE.Vector3();
  let perto = 0;

  return {
    grupo,
    /** Cores e direção da luz desta hora: sol, névoa e chão leem daqui. */
    luz,
    /** O mesmo céu, com o verde do gramado embaixo, para iluminar sombras e vidros. */
    reflexo(noite: number): Reflexo {
      const cena = new THREE.Scene();
      const { malha, u } = domo(acertarHora(criarLuzDaHora(), noite ? 2 : 0), ruido);
      u.noite!.value = u.escuro!.value = u.medo!.value = noite;
      const chao = new THREE.Mesh(new THREE.CircleGeometry(390, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: noite ? '#05040a' : '#6f7d52', fog: false }));
      chao.position.y = -14;
      cena.add(malha, chao);
      return { cena, forca: noite ? 0.3 : luz.reflexo };
    },
    atualizar(dt: number, tempo: number, camera: THREE.Camera, { medo, luzes, noite: pesadelo, hora }: EstadoDoCeu): void {
      acertarHora(luz, pesadelo ? 2 : ceuDaHora(hora));
      fundo.malha.position.copy(camera.position);
      Object.assign(fundo.u.tempo!, { value: tempo });
      fundo.u.medo!.value = medo;
      fundo.u.escuro!.value = pesadelo;
      fundo.u.noite!.value = luz.noite;
      fundo.u.arco!.value = pesadelo ? 0 : Math.max(0, 1 - ceuDaHora(hora) * 1.6);

      // A altura acompanha quem olha: assim a foto mira exatamente onde o Olho aparece.
      const { x, z } = PONTOS.olho;
      const distancia = Math.hypot(x - camera.position.x, z - camera.position.z);
      grande.malha.position.set(x, camera.position.y + Math.tan(PONTOS.olhoElevacao) * distancia, z);
      camera.getWorldDirection(frente);
      paraOlho.copy(grande.malha.position).sub(camera.position).normalize();
      perto = aproximarOlho(perto, frente.angleTo(paraOlho) < 0.35, dt);
      grande.malha.lookAt(camera.position);
      grande.malha.scale.setScalar(25 * (1 + 0.5 * perto));
      const vagar = 1 - perto;
      grande.u.tempo!.value = tempo;
      grande.u.medo!.value = medo;
      grande.u.escuro!.value = pesadelo;
      grande.u.noite!.value = luz.noite;
      grande.u.aberto!.value = aberturaDoOlho(tempo, 0);
      grande.u.pupila!.value = Math.min(1, 0.2 + medo + perto * 0.35 + luz.noite * 0.3);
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
        olho.malha.scale.setScalar(tamanho * Math.min(1, 0.3 + abertura[i]!));
        olho.u.tempo!.value = tempo + i * 13;
        olho.u.medo!.value = medo;
        olho.u.escuro!.value = pesadelo;
        olho.u.noite!.value = luz.noite;
        olho.u.aberto!.value = abertura[i]! * aberturaDoOlho(tempo, i + 1);
        olho.u.pupila!.value = 0.25 + medo * 0.6;
      });
    },
  };
}
