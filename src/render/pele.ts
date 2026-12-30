import * as THREE from 'three';
import type { Modelo } from './entidades';

/**
 * Pele, pano e olho dos chefes, calculados ponto a ponto: poros, veias, manchas e umidade que
 * nenhuma textura repetida dá. Sem luz nova na cena: a do susto é uma conta dentro do material.
 */

/** 1 durante o bote: uma luz fria vinda de baixo revela o rosto mesmo no escuro. */
const SUSTO = { value: 0 };

/** 0 a 1: o quanto ele quer você. As veias saltam e o peito sobe e desce mais depressa. */
const RAIVA = { value: 0 };
const FOLEGO = { value: 0 };

/** O que o chefe da vez está sentindo. Vale só para ele: disfarces e estátuas da galeria ficam de fora. */
export interface Instinto {
  /** Onde está quem ele persegue, no chão. */
  alvo: { x: number; z: number };
  /** Encara o alvo (caçando ou desconfiado), de 0 a 1. */
  encara: number;
  /** Tempo do bote (0 fora dele) e a duração do aviso e da disparada. */
  investida: number;
  aviso: number;
  dispara: number;
}
let instinto: Instinto | null = null;
export const sentir = (novo: Instinto | null): void => void (instinto = novo);

export const RUIDO = /* glsl */ `
  float plAcaso(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float plRuido(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(plAcaso(i), plAcaso(i + vec3(1, 0, 0)), f.x), mix(plAcaso(i + vec3(0, 1, 0)), plAcaso(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(plAcaso(i + vec3(0, 0, 1)), plAcaso(i + vec3(1, 0, 1)), f.x), mix(plAcaso(i + vec3(0, 1, 1)), plAcaso(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
`;

type Tipo = 'pele' | 'pano' | 'liso' | 'tabua';

/** Cor, relevo (em metros) e brilho de cada superfície, em GLSL. */
const RECEITAS: Record<Tipo, string> = {
  pele: /* glsl */ `
    float plMancha = plRuido(p * 11.0) * 0.6 + plRuido(p * 27.0) * 0.4;
    float plFio = abs(plRuido(p * 19.0 + plRuido(p * 8.0) * 2.4) - 0.5);
    float plVeia = smoothstep(0.045, 0.0, plFio) * smoothstep(0.35, 0.65, plRuido(p * 6.0 + 4.0));
    float plPoro = plRuido(p * 330.0);
    float plRuga = plRuido(p * vec3(46.0, 130.0, 46.0));
    diffuseColor.rgb *= 0.66 + 0.62 * plMancha;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.78, 0.32, 0.36), smoothstep(0.56, 0.8, plRuido(p * 15.0 + 9.0)) * 0.55);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(vec3(0.34, 0.3, 0.52), vec3(0.3, 0.12, 0.2), raiva), plVeia * (0.75 + 0.22 * raiva));
    diffuseColor.rgb *= 0.88 + 0.24 * plPoro;
    // Suor que escorre: riscos finos e brilhantes de cima para baixo.
    float plSuor = smoothstep(0.62, 0.78, plRuido(vec3(p.x * 70.0, p.y * 9.0 + folego * 0.05, p.z * 70.0)));
    plAltura = plVeia * (0.0011 + 0.0014 * raiva) + plSuor * 0.0006 + plPoro * 0.00045 + plRuga * 0.0011 + plMancha * 0.0016;
    plBrilho = mix(0.62, 1.25, plRuido(p * 21.0 + 2.0)) * (1.0 - 0.6 * plSuor);`,
  pano: /* glsl */ `
    float plMancha = plRuido(p * 7.0) * 0.6 + plRuido(p * 19.0) * 0.4;
    float plTrama = sin(p.y * 900.0) * sin((p.x + p.z) * 900.0);
    diffuseColor.rgb *= 0.55 + 0.8 * plMancha;
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.75, 0.68, 0.56), smoothstep(0.55, 0.75, plRuido(p * 5.0 + 3.0)));
    plAltura = plMancha * 0.004 + plRuido(p * 60.0) * 0.0012 + plTrama * 0.00012;
    plBrilho = mix(0.8, 1.05, plMancha);`,
  // Tábua velha: veio comprido, nós, tinta descascada e chuva escorrida.
  tabua: /* glsl */ `
    float plMancha = plRuido(p * 6.0) * 0.6 + plRuido(p * 21.0) * 0.4;
    float plVeio = plRuido(vec3(p.x * 9.0, p.y * 95.0 + plRuido(p * 7.0) * 7.0, p.z * 9.0));
    float plLasca = smoothstep(0.57, 0.7, plRuido(p * vec3(24.0, 70.0, 24.0) + 7.0) * 0.5 + plRuido(p * 9.0 + 2.0) * 0.3 + plRuido(p * 160.0) * 0.2);
    float plChuva = plRuido(vec3(p.x * 42.0, p.y * 2.5, p.z * 42.0));
    vec3 plCrua = mix(diffuseColor.rgb, vec3(0.13, 0.1, 0.075), 0.6) * (0.5 + 0.9 * plVeio);
    diffuseColor.rgb = mix(diffuseColor.rgb * (0.6 + 0.4 * plMancha + 0.35 * plVeio), plCrua, plLasca * 0.8);
    diffuseColor.rgb *= 0.55 + 0.6 * plChuva;
    plAltura = plVeio * 0.0016 - plLasca * 0.0018 + plMancha * 0.001;
    plBrilho = mix(0.8, 1.15, plLasca);`,
  liso: /* glsl */ `
    float plMancha = plRuido(p * 24.0) * 0.55 + plRuido(p * 75.0) * 0.45;
    diffuseColor.rgb *= 0.62 + 0.62 * plMancha;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.6, 0.46, 0.3), smoothstep(0.52, 0.78, plRuido(p * 38.0 + 5.0)) * 0.6);
    plAltura = plRuido(p * 120.0) * 0.0004;
    plBrilho = mix(0.8, 2.1, smoothstep(0.35, 0.75, plMancha));`,
};

const LUZ_DO_SUSTO = /* glsl */ `
  {
    vec3 plOlho = normalize(vViewPosition);
    float plRim = pow(1.0 - max(dot(normal, plOlho), 0.0), 3.0);
    // Contorno: só rebate a luz que já existe em volta, não brilha no breu.
    outgoingLight += dot(outgoingLight, vec3(0.3333)) * plRim * vec3(0.8, 0.95, 1.15) * 1.1;
    if (susto > 0.0) {
      vec3 plDe = normalize(vec3(0.3, -0.62, 0.72));
      float plClaro = max(dot(normal, plDe), 0.0);
      float plMolhado = pow(max(dot(normal, normalize(plDe + plOlho)), 0.0), mix(90.0, 12.0, roughnessFactor)) * (1.0 - roughnessFactor);
      outgoingLight += susto * (diffuseColor.rgb * vec3(0.95, 1.0, 1.08) * (plClaro * plClaro * 1.15 + 0.05) + plMolhado * 0.32);
    }
  }
  #include <opaque_fragment>`;

const RESPIRAR = 'transformed += normal * sin(folego + position.y * 2.6) * (0.0035 + 0.004 * raiva);';
const VERTICE = (corpo: string) => (fonte: string): string =>
  fonte.replace('#include <common>', '#include <common>\nvarying vec3 vPele;\nvarying vec2 vGlobo;\nuniform float raiva;\nuniform float folego;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${corpo}`);

function emendar(material: THREE.MeshStandardMaterial, chave: string, mexer: (fragmento: string) => string): void {
  const antes = material.onBeforeCompile;
  const chaveDeAntes = material.customProgramCacheKey();
  material.onBeforeCompile = (shader, renderer) => {
    antes.call(material, shader, renderer);
    shader.uniforms.susto = SUSTO;
    shader.uniforms.raiva = RAIVA;
    shader.uniforms.folego = FOLEGO;
    shader.vertexShader = VERTICE(`vPele = position; vGlobo = uv; ${chave.startsWith('carne-liso') || chave.startsWith('carne-tabua') || chave.startsWith('olho') ? '' : RESPIRAR}`)(shader.vertexShader);
    shader.fragmentShader = mexer(shader.fragmentShader)
      .replace('#include <common>', `#include <common>\nvarying vec3 vPele;\nvarying vec2 vGlobo;\nuniform float susto;\nuniform float raiva;\nuniform float folego;\n${RUIDO}`)
      .replace('#include <opaque_fragment>', LUZ_DO_SUSTO);
  };
  material.customProgramCacheKey = () => `${chaveDeAntes}:${chave}`;
  material.userData.encarnado = true;
}

function encarnar(material: THREE.MeshStandardMaterial): void {
  if (material.userData.encarnado) return;
  const tipo: Tipo = material.userData.tabua ? 'tabua' : material.roughness <= 0.32 || material.metalness > 0.3 ? 'liso' : material.roughness < 0.7 ? 'pele' : 'pano';
  emendar(material, `carne-${tipo}`, (f) =>
    f
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat plAltura = 0.0;\nfloat plBrilho = 1.0;\n{ vec3 p = vPele; ${RECEITAS[tipo]} }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * plBrilho, 0.08, 1.0);')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          vec3 plS = dFdx(-vViewPosition);
          vec3 plT = dFdy(-vViewPosition);
          vec3 plA = cross(plT, normal);
          vec3 plB = cross(normal, plS);
          float plDet = dot(plS, plA);
          vec3 plSobe = sign(plDet) * (dFdx(plAltura) * plA + dFdy(plAltura) * plB);
          // De longe o relevo some antes de virar chuvisco.
          float plPerto = 1.0 - smoothstep(2.0, 7.0, length(vViewPosition));
          normal = normalize(abs(plDet) * normal - plSobe * plPerto);
        }`,
      ),
  );
}

/** Globo ocular: branco com veias, íris de fibras e pupila. A frente é o polo de cima da esfera. */
export function olhoVivo(iris: THREE.ColorRepresentation, pupila = 0.14, branco: THREE.ColorRepresentation = '#d8cfbb', brilho = 0.12, dilata?: THREE.IUniform<number>): THREE.MeshStandardMaterial {
  const c = new THREE.Color(iris);
  const material = new THREE.MeshStandardMaterial({ color: branco, roughness: 0.07, emissive: branco, emissiveIntensity: brilho, envMapIntensity: 1.4 });
  const borda = dilata ? 'plDilata' : pupila.toFixed(3);
  if (dilata) material.onBeforeCompile = (shader) => void (shader.uniforms.plDilata = dilata);
  emendar(material, `olho-${c.getHexString()}-${dilata ? 'dilata' : pupila}`, (f) =>
    (dilata ? `uniform float plDilata;\n${f}` : f).replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      {
        float grau = (1.0 - vGlobo.y) * 3.14159;
        float volta = vGlobo.x * 6.28318;
        vec3 lado = vec3(cos(volta), sin(volta), 0.0);
        float veia = smoothstep(0.05, 0.0, abs(plRuido(vec3(lado.xy * 3.0 + grau * 0.8, grau * 2.6)) - 0.5)) * smoothstep(0.55, 1.25, grau);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.03, 0.03), veia * 0.85);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.16, 0.13), smoothstep(0.9, 1.7, grau) * 0.8);
        float fibra = plRuido(vec3(lado.xy * 9.0, grau * 3.0));
        vec3 cor = vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)}) * (0.45 + 1.1 * fibra) * (1.0 - 0.75 * smoothstep(0.36, 0.5, grau));
        diffuseColor.rgb = mix(cor, diffuseColor.rgb, smoothstep(0.47, 0.52, grau));
        diffuseColor.rgb *= smoothstep(${borda} - 0.02, ${borda} + 0.03, grau);
      }`,
    ).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;'),
  );
  return material;
}

/** Esfera de olho virada para a frente do chefe (-z), com um desvio em graus de radiano. */
export function globo(raio: number, material: THREE.Material, x: number, y: number, z: number, desvio = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.SphereGeometry(raio, 28, 22).rotateX(-Math.PI / 2), material);
  m.position.set(x, y, z);
  m.rotation.set(desvio * 0.4, desvio, 0);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export const acenderSusto = (): void => void (SUSTO.value = 1);

const volta = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Por cima da animação de cada um: a cabeça acompanha quem joga, o corpo se encolhe no aviso
 * do bote e se atira para a frente na disparada.
 */
function encarar(modelo: Modelo): (dt: number) => void {
  const { grupo, cabeca } = modelo;
  let [olha, mira, dobra] = [0, 0, 0];
  grupo.rotation.order = 'YXZ';
  return (dt) => {
    const eu = instinto && !grupo.userData.vestido ? instinto : null;
    const { x, z } = grupo.position;
    const rel = eu ? volta(Math.atan2(-(eu.alvo.x - x), -(eu.alvo.z - z)) - grupo.rotation.y) : 0;
    // Atrás dele o pescoço não alcança: a cabeça volta para a frente, sem girar pelo lado errado.
    const alcanca = eu && Math.abs(rel) < 2.1 ? eu.encara : 0;
    olha += (alcanca - olha) * Math.min(1, dt * 4);
    mira += (Math.max(-1.25, Math.min(1.25, rel)) - mira) * Math.min(1, dt * 7);
    if (cabeca) cabeca.rotation.y += mira * olha;
    const t = eu?.investida ?? 0;
    const alvo = !eu || t <= 0 ? 0 : t < eu.aviso ? 0.2 : t < eu.aviso + eu.dispara ? -0.42 : -0.16;
    dobra += (alvo - dobra) * Math.min(1, dt * (alvo < -0.3 ? 18 : 8));
    grupo.rotation.x = dobra;
    const quer = eu ? Math.max(eu.encara * 0.6, t > 0 ? 1 : 0) : 0;
    RAIVA.value += (quer - RAIVA.value) * Math.min(1, dt * 3);
    FOLEGO.value = (FOLEGO.value + dt * (1.5 + RAIVA.value * 4)) % 628.3185;
  };
}

/** Veste o chefe inteiro com as superfícies acima. */
export function encarnado<M extends Modelo>(modelo: M): M {
  modelo.grupo.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial) encarnar(o.material);
  });
  const { animar } = modelo;
  const instintivo = encarar(modelo);
  let antes = 0;
  modelo.animar = (tempo, agitacao) => {
    SUSTO.value = 0;
    animar.call(modelo, tempo, agitacao);
    instintivo(Math.min(0.1, Math.max(0, tempo - antes)));
    antes = tempo;
  };
  return modelo;
}
