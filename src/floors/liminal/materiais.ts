import * as THREE from 'three';
import type { Vec2 } from '../../core/math';
import { iluminarPorMapa, type AjusteDaLuz, type LuzDoAndar } from '../../render/desgaste';
import { camadas, normaisDe, ruido } from '../../render/ruido';
import { textura } from '../../render/texturas';
import { quadrados, RAIO_DO_PILAR } from './layout';

const suave = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const acaso = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function mapaDe(dados: Uint8Array, lado: number, emCores: boolean): THREE.DataTexture {
  const m = new THREE.DataTexture(dados, lado, lado);
  m.wrapS = m.wrapT = THREE.RepeatWrapping;
  m.magFilter = THREE.LinearFilter;
  m.minFilter = THREE.LinearMipmapLinearFilter;
  m.generateMipmaps = true;
  m.anisotropy = 8;
  if (emCores) m.colorSpace = THREE.SRGBColorSpace;
  m.needsUpdate = true;
  return m;
}

/** Luz de cada parte: creme no átrio, meio-dia no gramado, fria na estação, violeta no parquinho. */
export const AJUSTE_4: AjusteDaLuz = {
  teto: 7.2,
  tom: 'mix(mix(mix(vec3(1.0, 0.93, 0.8), vec3(1.0, 0.98, 0.86), step(vLuzPonto.z, -10.0) * step(abs(vLuzPonto.x), 14.5)), vec3(0.76, 0.9, 1.0), smoothstep(16.5, 18.5, vLuzPonto.x)), vec3(0.9, 0.78, 1.0), smoothstep(-16.5, -18.5, vLuzPonto.x) * step(-8.1, vLuzPonto.z) * step(vLuzPonto.z, 14.1))',
  minimo: 'vec3(0.045, 0.047, 0.056)',
};

/** Metros cobertos por uma repetição do céu pintado. */
export const METROS_DO_CEU = 20;
/** Céu de tinta sobre placas de forro: nuvens gordas demais e as emendas à mostra. */
export function ceuPintado(): THREE.DataTexture {
  const t = 512;
  const nuvem = camadas(t, 4, 3, 6, 401);
  const fina = camadas(t, 9, 9, 4, 402);
  const gasto = camadas(t, 5, 5, 3, 403);
  const cores = new Uint8Array(t * t * 4);
  for (let i = 0; i < t * t; i++) {
    const [x, y] = [i % t, Math.floor(i / t)];
    const n = nuvem[i]! * 0.8 + fina[i]! * 0.2;
    const cheia = suave(0.5, 0.66, n);
    // A barriga da nuvem é mais escura que a beira: foi pintada por quem já viu uma.
    const barriga = suave(0.62, 0.85, n) * 0.2;
    const beira = Math.min(x % 64, 64 - (x % 64), y % 64, 64 - (y % 64));
    // Cada placa desbotou de um jeito, e a água entrou por algumas emendas.
    const placa = acaso(Math.floor(x / 64), Math.floor(y / 64));
    const emenda = beira < 1 ? 0.62 : 0.97 + placa * 0.05;
    const agua = gasto[i]! + (placa > 0.8 ? 0.07 : -0.12) - beira * 0.005;
    const mancha = suave(0.56, 0.6, agua);
    const anel = mancha * (1 - suave(0.6, 0.66, agua));
    const tinta = emenda * (0.9 + fina[i]! * 0.12) * (1 - mancha * 0.07 - anel * 0.16);
    const cor = (azul: number, branco: number): number => Math.min(255, (azul + (branco * (1 - barriga) - azul) * cheia) * tinta);
    cores.set([cor(118, 226) * (1 + mancha * 0.06 + anel * 0.12), cor(154, 222), cor(188, 212) * (1 - mancha * 0.1 - anel * 0.22), 255], i * 4);
  }
  return mapaDe(cores, t, true);
}

/** Parede do gramado: horizonte pintado, com colinas que não ficam em lugar nenhum. Cobre 28 x 7 m. */
export const horizonte = (): THREE.CanvasTexture => {
  const t = textura(1024, 256, (g, w, h) => {
    const ceu = g.createLinearGradient(0, 0, 0, h * 0.8);
    ceu.addColorStop(0, '#7e9fbd');
    ceu.addColorStop(1, '#cfd6d2');
    g.fillStyle = ceu;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const [x, y, r] = [acaso(i, 1) * w, h * (0.12 + acaso(i, 2) * 0.42), 14 + acaso(i, 3) * 30];
      for (let k = 0; k < 7; k++) {
        const [px, py, pr] = [x + (k - 3) * r * 0.62, y - acaso(i, k + 5) * r * 0.5, r * (0.6 + acaso(k, i) * 0.6)];
        for (const volta of [-w, 0, w]) {
          const n = g.createRadialGradient(px + volta, py, 0, px + volta, py, pr);
          n.addColorStop(0, 'rgba(255,253,248,0.5)');
          n.addColorStop(1, 'rgba(255,253,248,0)');
          g.fillStyle = n;
          g.fillRect(px + volta - pr, py - pr, pr * 2, pr * 2);
        }
      }
    }
    ['#9aa89a', '#7f9170', '#64774c'].forEach((cor, c) => {
      g.fillStyle = cor;
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        const u = (x / w) * Math.PI * 2;
        g.lineTo(x, h * (0.66 + c * 0.09) + Math.sin(u * (2 + c) + c * 2) * 13 + Math.sin(u * 5 + c) * 4);
      }
      g.lineTo(w, h);
      g.fill();
    });
    // Emendas verticais do papel de parede.
    for (let x = 0; x < w; x += 64) {
      g.fillStyle = 'rgba(30,34,36,0.3)';
      g.fillRect(x, 0, 1.2, h);
      g.fillStyle = 'rgba(255,250,235,0.16)';
      g.fillRect(x + 1.2, 0, 1, h);
      // A cola amarelou e a água desceu pela emenda.
      const desce = h * (0.15 + acaso(x, 31) * 0.55);
      const agua = g.createLinearGradient(0, 0, 0, desce);
      agua.addColorStop(0, 'rgba(96,78,44,0.34)');
      agua.addColorStop(1, 'rgba(96,78,44,0)');
      g.fillStyle = agua;
      if (acaso(x, 32) > 0.4) g.fillRect(x - 5 - acaso(x, 33) * 9, 0, 9 + acaso(x, 34) * 14, desce);
    }
    const pe = g.createLinearGradient(0, h * 0.9, 0, h);
    pe.addColorStop(0, 'rgba(48,44,28,0)');
    pe.addColorStop(1, 'rgba(48,44,28,0.5)');
    g.fillStyle = pe;
    g.fillRect(0, h * 0.9, w, h * 0.1);
  });
  t.wrapS = THREE.RepeatWrapping;
  return t;
};

/** Metros de uma repetição do piso: quatro placas de 1 m. */
export const METROS_DO_PISO = 2;
function granilite() {
  const t = 512;
  const pedra = ruido(t, 128, 128, 421);
  const miuda = ruido(t, 256, 256, 422);
  const sujo = camadas(t, 3, 3, 4, 423);
  const cores = new Uint8Array(t * t * 4);
  const aspereza = new Uint8Array(t * t * 4);
  const altura = new Float32Array(t * t);
  for (let i = 0; i < t * t; i++) {
    const [u, w] = [((i % t) / t) * 2, (Math.floor(i / t) / t) * 2];
    const [x, y] = [u % 1, w % 1];
    const borda = Math.min(x, 1 - x, y, 1 - y);
    const junta = suave(0.003, 0.009, borda);
    const tom = 0.9 + acaso(Math.floor(u), Math.floor(w)) * 0.07 + (sujo[i]! - 0.5) * 0.12;
    const lasca = suave(0.66, 0.72, pedra[i]!) * -0.3 + suave(0.72, 0.78, miuda[i]!) * 0.12 - suave(0.28, 0.2, miuda[i]!) * 0.16;
    const cor = (0.5 + (tom + lasca - 0.5) * junta) * 255;
    cores.set([Math.min(255, cor), Math.min(255, cor * 0.975), Math.min(255, cor * 0.93), 255], i * 4);
    aspereza.set([255, 255 * (0.8 - junta * (0.62 - sujo[i]! * 0.2)), 0, 255], i * 4);
    altura[i] = junta * 0.6;
  }
  return { map: mapaDe(cores, t, true), normalMap: mapaDe(normaisDe(altura, t, 1), t, false), roughnessMap: mapaDe(aspereza, t, false) };
}

/** Átrio: limites do piso que reflete (x, z mínimos e máximos) e a boca da loja acesa. */
const ATRIO = { x0: -16, z0: -8, x1: 16, z1: 14, teto: 7 } as const;
const VITRINE = { x0: 8, x1: 16, alto: 2.9 } as const;

export interface EspelhoDoPiso {
  /** Brilho do céu pintado agora. */
  brilho: { value: number };
  /** Onde ele está (x, z) e se está: o chão também o mostra. */
  ele: { value: THREE.Vector3 };
}

/**
 * Piso encerado. O reflexo é calculado: de cada ponto do chão segue-se o raio até o teto pintado,
 * os pilares, a loja acesa ou O Passageiro. Um espelho de verdade desenharia o shopping duas vezes.
 */
export function pisoEncerado(luz: LuzDoAndar, ceu: THREE.Texture, espelho: EspelhoDoPiso): THREE.MeshStandardMaterial {
  const material = iluminarPorMapa(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, ...granilite(), envMapIntensity: 0.5 }), luz, AJUSTE_4);
  const pilares: Vec2[] = quadrados('P').map((q) => q.centro).filter((c) => c.x > ATRIO.x0 && c.x < ATRIO.x1 && c.z > ATRIO.z0 && c.z < ATRIO.z1);
  const antes = material.onBeforeCompile;
  const chave = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    antes.call(material, shader, renderer);
    Object.assign(shader.uniforms, { pcCeu: { value: ceu }, pcBrilho: espelho.brilho, pcEle: espelho.ele, pcPilares: { value: pilares.map((p) => new THREE.Vector2(p.x, p.z)) } });
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D pcCeu;
        uniform float pcBrilho;
        uniform vec3 pcEle;
        uniform vec2 pcPilares[${pilares.length}];
        vec3 pcReflexo(vec3 p, vec3 r) {
          vec2 lados = mix(vec2(${ATRIO.x0}.0, ${ATRIO.z0}.0), vec2(${ATRIO.x1}.0, ${ATRIO.z1}.0), step(0.0, r.xz));
          vec2 ate = (lados - p.xz) / (abs(r.xz) + 1e-5) * sign(r.xz);
          float parede = min(ate.x, ate.y);
          float alto = ${ATRIO.teto}.0 / max(r.y, 1e-4);
          vec3 cor;
          if (alto < parede) {
            vec2 q = p.xz + r.xz * alto;
            cor = textureLod(pcCeu, q / ${METROS_DO_CEU}.0, 2.0).rgb * pcBrilho;
          } else {
            vec3 q = p + r * parede;
            float subida = q.y / ${ATRIO.teto}.0;
            cor = mix(vec3(0.2, 0.17, 0.13), vec3(0.42, 0.37, 0.3), subida) * (0.25 + 0.75 * pcBrilho);
            // A loja acesa risca o chão inteiro de luz.
            float loja = step(ate.y, ate.x) * step(0.0, r.z) * smoothstep(${VITRINE.x0}.0, ${VITRINE.x0}.3, q.x) * smoothstep(${VITRINE.x1}.0, ${VITRINE.x1 - 1}.7, q.x) * smoothstep(${VITRINE.alto}, 2.7, q.y);
            cor = mix(cor, vec3(1.7, 1.45, 1.1) * (0.3 + 0.7 * pcBrilho), loja);
            // Fio de neon na altura do mezanino.
            cor += vec3(0.1, 0.7, 0.66) * smoothstep(0.12, 0.0, abs(q.y - 3.75)) * pcBrilho * 1.2;
          }
          float fim = min(alto, parede);
          vec2 rumo = r.xz / max(length(r.xz), 1e-5);
          float corre = length(r.xz);
          for (int i = 0; i < ${pilares.length}; i++) {
            vec2 d = pcPilares[i] - p.xz;
            float t = dot(d, rumo);
            float fora = abs(d.x * rumo.y - d.y * rumo.x);
            if (t > 0.0 && fora < ${RAIO_DO_PILAR} && t < fim * corre) {
              cor = vec3(0.36, 0.33, 0.28) * (1.0 - 0.55 * fora / ${RAIO_DO_PILAR}) * (0.25 + 0.75 * pcBrilho);
              fim = t / corre;
            }
          }
          vec2 d = pcEle.xy - p.xz;
          float t = dot(d, rumo);
          float fora = abs(d.x * rumo.y - d.y * rumo.x);
          float y = t / corre * r.y;
          if (pcEle.z > 0.5 && t > 0.0 && t < fim * corre && fora < 0.3 * smoothstep(2.6, 1.7, y) + 0.06 && y < 2.5) cor = vec3(0.008);
          return cor;
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `if (vLuzPonto.x > ${ATRIO.x0}.0 && vLuzPonto.x < ${ATRIO.x1}.0 && vLuzPonto.z > ${ATRIO.z0}.0 && vLuzPonto.z < ${ATRIO.z1}.0) {
          vec3 olhar = normalize(vLuzPonto - cameraPosition);
          // Cada placa assentou um pouco torta: o reflexo quebra nas juntas.
          vec2 peca = floor(vLuzPonto.xz);
          vec2 torto = (fract(sin(vec2(dot(peca, vec2(12.9, 78.2)), dot(peca, vec2(39.3, 11.1)))) * 43758.5) - 0.5) * 0.012;
          vec3 r = normalize(vec3(olhar.x + torto.x, max(-olhar.y, 0.003), olhar.z + torto.y));
          float rasante = 0.05 + 0.8 * pow(1.0 - r.y, 4.0);
          outgoingLight = mix(outgoingLight, pcReflexo(vLuzPonto, r), rasante * (1.0 - roughnessFactor * 0.75));
        }
        #include <opaque_fragment>`,
      );
  };
  material.customProgramCacheKey = () => `${chave}:encerado`;
  return material;
}

/** Carpete de fliperama: rabiscos e formas que só existiram por dez anos. Cobre 3 m. */
export const METROS_DO_CARPETE = 3;
export const carpeteDoParquinho = (): THREE.CanvasTexture => {
  const t = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#2a2745';
    g.fillRect(0, 0, w, h);
    const cores = ['#d8447c', '#38b6a8', '#e2b43a', '#6b5bd6', '#e4713a'];
    for (let i = 0; i < 46; i++) {
      const [x, y, giro, r] = [acaso(i, 1) * w, acaso(i, 2) * h, acaso(i, 3) * 6.28, 14 + acaso(i, 4) * 20];
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        g.save();
        g.translate(x + dx, y + dy);
        g.rotate(giro);
        g.strokeStyle = g.fillStyle = cores[i % 5]!;
        g.lineWidth = 6;
        g.beginPath();
        if (i % 4 === 0) for (let k = 0; k <= 5; k++) g.lineTo((k - 2.5) * r * 0.55, (k % 2 ? 1 : -1) * r * 0.34);
        else if (i % 4 === 1) g.arc(0, 0, r * 0.5, 0, 6.3);
        else if (i % 4 === 2) for (let k = 0; k <= 3; k++) g.lineTo(Math.cos(k * 2.094) * r * 0.7, Math.sin(k * 2.094) * r * 0.7);
        else g.arc(0, 0, r * 0.8, 0, 2.6);
        g.stroke();
        g.restore();
      }
    }
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = i % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.05)';
      g.fillRect(acaso(i, 7) * w, acaso(i, 8) * h, 2, 2);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/** Fachadas da cidade em miniatura: 8 x 8 janelas, quase todas apagadas. */
export const fachadas = (): THREE.CanvasTexture => {
  const t = textura(256, 256, (g) => {
    g.fillStyle = '#141a26';
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const s = acaso(x + 3, y + 11);
      g.fillStyle = s > 0.78 ? '#ffd48a' : s > 0.7 ? '#bcd7ff' : s > 0.35 ? '#202a3c' : '#0c111b';
      g.fillRect(x * 32 + 8, y * 32 + 6, 15, 20);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/** Mar de nuvens embaixo do trem: textura clara com transparência nas falhas. */
export function nuvensDeBaixo(): THREE.DataTexture {
  const t = 256;
  const a = camadas(t, 4, 4, 6, 431);
  const dados = new Uint8Array(t * t * 4);
  for (let i = 0; i < t * t; i++) {
    const n = suave(0.34, 0.72, a[i]!);
    dados.set([170 + n * 85, 176 + n * 70, 200 + n * 42, 255], i * 4);
  }
  return mapaDe(dados, t, true);
}
