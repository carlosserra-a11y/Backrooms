import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarRng } from '../core/rng';
import { cone, enrugar, esfera, grupoEm, osso, torneado } from './anatomia';
import type { Modelo } from './entidades';
import { bloco, fosco, malha } from './malhas';
import { braco, dentes, espasmo, farrapos, garra } from './partes';
import { acenderSusto, encarnado, globo, olhoVivo } from './pele';

/**
 * Os dois primeiros chefes. O medo vem do rosto humano demais no corpo errado: desenhos
 * originais, sem sangue e sem copiar criatura de filme.
 */

/** Junta as peças paradas de um grupo numa malha por material: menos chamadas de desenho. */
export function fundir(grupo: THREE.Object3D): THREE.Group {
  grupo.updateMatrixWorld(true);
  const inverso = grupo.matrixWorld.clone().invert();
  const pecas = new Map<THREE.Material, THREE.BufferGeometry[]>();
  grupo.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const g = (o.geometry as THREE.BufferGeometry).clone().applyMatrix4(inverso.clone().multiply(o.matrixWorld));
    for (const nome of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(nome)) g.deleteAttribute(nome);
    const material = o.material as THREE.Material;
    pecas.set(material, [...(pecas.get(material) ?? []), g.index ? g.toNonIndexed() : g]);
    o.geometry.dispose();
  });
  const pronto = new THREE.Group();
  for (const [material, lista] of pecas) {
    const unida = mergeGeometries(lista, false);
    if (!unida) throw new Error('Não consegui montar o chefe.');
    lista.forEach((g) => g.dispose());
    pronto.add(malha(unida, material));
  }
  return pronto;
}

/** Como `fundir`, mas mantém o deslocamento do próprio grupo dentro da malha. */
export const fundirSolto = (grupo: THREE.Object3D): THREE.Group => fundir(new THREE.Group().add(grupo));

interface Rosto {
  /** Largura, altura e fundo do crânio, em metros. */
  medidas: readonly [number, number, number];
  /** Cor da pele e do fundo dos buracos. */
  pele: string;
  /** Quanto a boca já é aberta em repouso (0 a 1). */
  boca: number;
  /** Sorriso largo demais, de orelha a orelha; ou goela, da base do nariz até o peito. */
  tipo: 'sorriso' | 'goela' | 'afogado';
}

/** O sorriso do lado errado: os cantos caem até o queixo. */
export const curvaInvertida = (x: number): number => -0.3 - 0.7 * x * x;

/** Altura do sorriso em cada ponto da boca: os cantos sobem. */
const curvaDoSorriso = (x: number): number => -0.47 + 0.62 * x * x;

/** Cova macia em torno de um ponto do rosto, em coordenadas da esfera de raio 1. */
const cova = (x: number, y: number, cx: number, cy: number, lx: number, ly: number): number => {
  const d = ((x - cx) / lx) ** 2 + ((y - cy) / ly) ** 2;
  return Math.exp(-d * d);
};

/**
 * Rosto esculpido numa esfera: órbitas, malares, nariz comido e a boca. O alvo de deformação 0
 * é a caça: o sorriso se arreganha ou a goela desce muito além do que uma boca humana abre.
 */
export function esculpirRosto({ medidas: [l, a, f], pele, boca, tipo }: Rosto): THREE.Mesh {
  const g = new THREE.SphereGeometry(1, 72, 56);
  g.rotateY(Math.PI / 2); // A costura fica na nuca.
  const p = g.getAttribute('position');
  const n = p.count;
  const cores = new Float32Array(n * 3);
  const clara = new THREE.Color(pele);
  const cor = new THREE.Color();
  const esculpir = (abertura: number, pintar: boolean): Float32Array => {
    const saida = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const frente = Math.max(0, -z);
      const face = Math.min(1, frente * 2.2);
      const sorri = tipo === 'sorriso';
      const inchado = tipo === 'afogado';
      const olhos = sorri || inchado ? cova(x, y, -0.36, 0.18, 0.25, 0.23) + cova(x, y, 0.38, 0.15, 0.25, 0.26) : 0.82 * (cova(x, y, -0.38, 0.2, 0.25, 0.2) + cova(x, y, 0.36, 0.17, 0.27, 0.24));
      const labio = inchado
        ? cova(x, y, 0, curvaInvertida(x) - abertura * 0.1, 0.56, 0.05 + abertura * 0.24)
        : sorri
        ? cova(x, y, 0, curvaDoSorriso(x) - abertura * 0.04, 0.6, 0.075 + abertura * 0.1)
        : cova(x, y, 0, -0.42 - abertura * 0.06, 0.4 + abertura * 0.1, 0.2 + abertura * 0.24);
      const nariz = cova(x, y, 0, -0.1, 0.09, 0.17);
      const malar = cova(x, y, -0.5, -0.12, 0.2, 0.13) + cova(x, y, 0.5, -0.12, 0.2, 0.13);
      const bochecha = cova(x, y, -0.52, -0.42, 0.17, 0.26) + cova(x, y, 0.52, -0.42, 0.17, 0.26);
      const testa = cova(x, y, 0, 0.36, 0.55, 0.1);
      const rugas = Math.sin(y * 46 + Math.sin(x * 7) * 1.6) * 0.006 * (1 - olhos);
      const fundo = 1 - face * (olhos * 0.42 + labio * 0.62 + nariz * 0.1 + bochecha * (inchado ? -0.12 : 0.13) - malar * 0.1 - testa * 0.07) + rugas;
      // O queixo afina e, no grito, a metade de baixo escorre.
      const baixo = Math.max(0, -y - 0.1);
      const cai = sorri ? 0.18 : inchado ? 0.5 : 0.8;
      const afina = 1 - baixo * (sorri ? 0.2 : 0.12);
      saida[i * 3] = x * l * afina * (1 - 0.1 * abertura * baixo);
      saida[i * 3 + 1] = y * a - baixo * abertura * a * cai;
      saida[i * 3 + 2] = z * f * fundo;
      if (!pintar) continue;
      // A boca do afogado é negra já do tamanho do grito.
      const buraco = inchado ? cova(x, y, 0, curvaInvertida(x) - 0.1, 0.55, 0.29) * 1.2 : labio;
      const breu = Math.min(1, face * (olhos * (sorri ? 1.1 : inchado ? 1.3 : 1.05) + buraco * 1.35 + nariz * 0.5));
      const veia = Math.max(0, Math.sin(x * 19 + y * 13 + Math.sin(y * 9) * 2) - 0.86) * 2.2;
      cor.copy(clara).multiplyScalar((1 - breu) * (1 - face * bochecha * (inchado ? 0.1 : 0.4) - veia * 0.5) * (0.82 + 0.18 * y));
      cores.set([Math.max(0.002, cor.r), Math.max(0.002, cor.g), Math.max(0.002, cor.b)], i * 3);
    }
    return saida;
  };
  const calma = esculpir(boca, true);
  const grito = esculpir(1, false);
  const normaisDe = (posicoes: Float32Array): THREE.BufferAttribute => {
    const copia = new THREE.BufferGeometry();
    copia.setIndex(g.index);
    copia.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    copia.computeVertexNormals();
    return copia.getAttribute('normal') as THREE.BufferAttribute;
  };
  g.setAttribute('position', new THREE.BufferAttribute(calma, 3));
  g.setAttribute('normal', normaisDe(calma));
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  g.morphAttributes.position = [new THREE.BufferAttribute(grito, 3)];
  g.morphAttributes.normal = [normaisDe(grito)];
  return malha(g, fosco('#ffffff', { vertexColors: true, roughness: 0.42 }));
}

/** Olhos sem pálpebra: globos inteiros à mostra, com a pupila encolhida. */
function olhosArregalados(l: number, y: number, z: number, raio: number): THREE.Object3D {
  const vivo = olhoVivo('#5d7f86', 0.11);
  // Um olha para você; o outro, um pouco para o lado.
  return fundir(grupoEm(0, 0, 0, globo(raio, vivo, -l, y, z, 0.05), globo(raio * 0.92, vivo, l * 1.04, y - 0.006, z, -0.3)));
}

/** Dentes de gente, retos e apertados, seguindo a curva do sorriso. */
function dentadura(l: number, a: number, z: number, material: THREE.Material): THREE.Group {
  const grupo = new THREE.Group();
  for (let i = -8; i <= 8; i++) {
    const x = (i / 8) * 0.5;
    const alto = a * (0.115 - Math.abs(i) * 0.004);
    const fundo = z * Math.sqrt(1 - x * x * 1.5) * 0.98;
    for (const s of [-1, 1]) {
      const dente = bloco(l * 0.056, alto, 0.012, material, x * l * 0.98, a * curvaDoSorriso(x) + s * alto * 0.53, fundo);
      dente.rotation.set(0, -x * 0.9, x * 0.9);
      grupo.add(dente);
    }
  }
  return fundir(grupo);
}

const suave = (t: number): number => t * t * (3 - 2 * t);

/**
 * 1. O Vizinho: uma casa torta no lugar da cabeça. Rondando, a porta fica encostada; quando
 * caça, ela se abre e o rosto de quem mora ali sai para fora.
 */
export function vizinho(): Modelo {
  const roupa = fosco('#120c14', { roughness: 0.95 });
  const pele = fosco('#8a7f86', { roughness: 0.5 });
  const marfim = fosco('#cfc3a6', { roughness: 0.4 });
  const unha = fosco('#0d090e', { roughness: 0.25 });
  const quadril = grupoEm(0, 1.3, 0);
  const tronco = torneado([[0.02, -0.1], [0.17, 0], [0.1, 0.3], [0.23, 0.68], [0.17, 0.84], [0.05, 0.9]], roupa);
  tronco.scale.z = 0.66;
  enrugar(tronco, 0.03, 5);
  const costelas = [0.36, 0.45, 0.54, 0.63].map((y, i) => {
    const arco = malha(new THREE.TorusGeometry(0.13 + i * 0.026, 0.011, 6, 24, Math.PI * 1.25), marfim, 0, y, -0.02);
    arco.rotation.set(Math.PI / 2, 0, Math.PI * 1.875);
    arco.scale.y = 0.72;
    return arco;
  });
  const torso = fundir(grupoEm(0, 0, 0, tronco, ...costelas));
  const saia = farrapos(16, 0.17, 0.1, 0.8, roupa, 11);
  const bracos = [-1, 1].map((lado) => ({ lado, ...braco(lado, 0.25, 0.76, 0.86, pele, fundir(garra(pele, unha, 1.5))) }));
  const pernas = [-1, 1].map((lado) => {
    const pe = grupoEm(0, -0.66, 0, malha(new THREE.SphereGeometry(1, 14, 10).scale(0.055, 0.04, 0.2), unha, 0, -0.02, -0.12));
    const canela = grupoEm(0, -0.64, 0, osso(0.66, 0.04, 0.024, pele), pe);
    return { coxa: grupoEm(lado * 0.11, 0, 0, osso(0.64, 0.07, 0.04, roupa), canela), canela, pe };
  });

  // A casa: oca, de tábua velha, com o telhado afundado.
  const [parede, beiral, breu] = [fosco('#6f655b', { roughness: 1 }), fosco('#260b10', { roughness: 0.9, flatShading: true }), fosco('#050305', { roughness: 1 })];
  const folhaDaPorta = fosco('#3d1218', { roughness: 0.7 });
  for (const m of [parede, beiral, folhaDaPorta]) m.userData.tabua = true;
  const casa = new THREE.Group();
  casa.add(
    bloco(0.62, 0.03, 0.54, parede, 0, -0.24, 0),
    bloco(0.62, 0.56, 0.03, breu, 0, 0.04, 0.25),
    ...[-1, 1].flatMap((s) => [
      bloco(0.03, 0.56, 0.5, parede, s * 0.3, 0.04, 0),
      bloco(0.026, 0.54, 0.46, breu, s * 0.275, 0.04, 0),
      bloco(0.12, 0.56, 0.03, parede, s * 0.245, 0.04, -0.25),
      // Janelas de olho morto, com cruzeta.
      bloco(0.085, 0.11, 0.02, breu, s * 0.243, 0.14, -0.262),
      bloco(0.1, 0.012, 0.012, marfim, s * 0.243, 0.14, -0.276),
      bloco(0.012, 0.13, 0.012, marfim, s * 0.243, 0.14, -0.276),
    ]),
    bloco(0.62, 0.08, 0.03, parede, 0, 0.29, -0.25),
    bloco(0.1, 0.28, 0.1, breu, 0.2, 0.52, 0.08),
  );
  for (let i = 0; i < 7; i++) casa.add(bloco(0.635, 0.006, 0.515, breu, 0, -0.18 + i * 0.075, 0.012));
  const teto = cone(0.55, 0.36, beiral, 0.02, 0.49, 0, 4);
  teto.rotation.set(0.05, Math.PI / 4, -0.12);
  casa.add(teto);
  const portinha = bloco(0.36, 0.48, 0.028, folhaDaPorta, 0.18, 0, 0);
  const porta = grupoEm(-0.18, 0.01, -0.255, fundir(grupoEm(0, 0, 0, portinha, bloco(0.24, 0.15, 0.01, breu, 0.18, 0.11, -0.016), bloco(0.24, 0.15, 0.01, breu, 0.18, -0.12, -0.016), esfera(0.016, marfim, 0.32, 0, -0.03))));

  const cara = esculpirRosto({ medidas: [0.15, 0.205, 0.17], pele: '#a58c80', boca: 0.35, tipo: 'sorriso' });
  const rosto = grupoEm(0, 0.02, 0, cara, dentadura(0.15, 0.205, -0.125, fosco('#d9cda6', { roughness: 0.25 })), olhosArregalados(0.054, 0.034, -0.1, 0.0265));
  const pescocoLongo = malha(new THREE.CylinderGeometry(0.045, 0.06, 0.42, 14).rotateX(Math.PI / 2).translate(0, -0.05, 0.24), pele);
  rosto.add(pescocoLongo);
  const cabeca = grupoEm(0, 1.16, -0.06, fundir(casa), porta, rosto);
  const pescoco = grupoEm(0, 0.84, 0, malha(new THREE.CylinderGeometry(0.04, 0.055, 0.32, 12).translate(0, 0.1, -0.02), pele));
  pescoco.rotation.x = -0.2;
  quadril.add(torso, ...saia.tiras, ...bracos.map((b) => b.ombro), pescoco, cabeca, ...pernas.map((p) => p.coxa));
  // Luz de vela que vem de dentro da casa e pega o rosto por baixo.
  const luz = new THREE.PointLight('#ff8a3c', 1.1, 5, 2);
  luz.position.set(0, 2.2, -0.62);
  const grupo = grupoEm(0, 0, 0, quadril, luz);
  let abertura = 0;
  let antes = 0;

  return encarnado<Modelo>({
    grupo,
    rosto,
    cabeca,
    animar(tempo, agitacao) {
      const dt = Math.min(0.1, Math.max(0, tempo - antes));
      antes = tempo;
      // Rondando, de vez em quando a porta abre só uma fresta e alguém espia.
      const espia = Math.max(0, Math.sin(tempo * 0.55)) ** 3 * 0.34;
      const alvo = agitacao > 0.6 ? 1 : espia;
      abertura += (alvo - abertura) * Math.min(1, dt * (alvo > 0.9 ? 3.2 : 1.6));
      const a = suave(Math.min(1, Math.max(0, abertura)));
      porta.rotation.y = a * 2.25;
      rosto.position.set(Math.sin(tempo * 0.9) * 0.012, 0.02 + a * 0.01, 0.1 - a * 0.47);
      rosto.rotation.set(0.12 * a, 0, Math.sin(tempo * 0.7) * 0.18 + espasmo(tempo, 1) * 0.5 * agitacao);
      rosto.visible = a > 0.02;
      cara.morphTargetInfluences![0] = Math.min(1, Math.max(0, agitacao - 0.3) * 1.45);

      const passo = Math.sin(tempo * (2.2 + agitacao * 6));
      quadril.position.y = 1.3 - Math.abs(passo) * 0.05 * agitacao - agitacao * 0.06;
      quadril.rotation.set(-0.1 - agitacao * 0.3, 0, passo * 0.05);
      pernas.forEach(({ coxa, canela, pe }, i) => {
        const s = passo * (i ? -1 : 1);
        coxa.rotation.x = s * (0.12 + agitacao * 0.6) + 0.1 + agitacao * 0.25;
        canela.rotation.x = -0.18 - Math.max(0, -s) * (0.2 + agitacao * 0.85);
        pe.rotation.x = 0.08 - s * agitacao * 0.3;
      });
      // Rondando, as mãos quase arrastam no chão; caçando, vêm para a frente, à altura do seu pescoço.
      bracos.forEach(({ lado, ombro, antebraco }, i) => {
        ombro.rotation.x = 0.04 + agitacao * 1.08 + Math.sin(tempo * 1.1 + i * 3) * 0.07 + espasmo(tempo, i + 2) * 0.25;
        ombro.rotation.z = lado * (0.12 + agitacao * 0.3);
        antebraco.rotation.x = 0.14 + agitacao * 0.42 + espasmo(tempo, i) * 0.3;
      });
      // Contrapeso: o corpo tomba para a frente e a casa continua encarando.
      cabeca.rotation.set(0.1 + agitacao * 0.26, 0, Math.sin(tempo * 0.6) * 0.2 * (1 - agitacao * 0.6) + espasmo(tempo, 1) * 0.35);
      luz.color.setHSL(0.07 - a * 0.045, 1, 0.6);
      saia.balancar(tempo, agitacao);
    },
    escancarar: () => void (abertura = 1),
    bater(tempo) {
      const fase = tempo % 2.8;
      bracos[1]!.ombro.rotation.x = 1.45 + (fase < 1.1 ? Math.abs(Math.sin(fase * 8.5)) * 0.35 : 0);
      bracos[1]!.antebraco.rotation.x = 0.35;
    },
  });
}

type Ponto3 = readonly [number, number, number];
export const fio = (pontos: readonly Ponto3[], raio: number, material: THREE.Material): THREE.Mesh =>
  malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p))), 14, raio, 5), material);

/**
 * 2. O Zumbido: magro e alto demais para o forro, curvado, de pele escura e úmida. Não tem
 * olhos, só pele esticada; o que zumbe é a luz que ele guarda no fundo da goela.
 */
export function zumbido(): Modelo {
  const rng = criarRng(22);
  const torto = (forca: number): number => (rng() - 0.5) * forca;
  const pele = fosco('#241d17', { roughness: 0.34 });
  const osso_ = fosco('#4a3f31', { roughness: 0.5 });
  const cabo = fosco('#0b0a09', { roughness: 0.55 });
  const unha = fosco('#0a0807', { roughness: 0.2 });

  const quadril = grupoEm(0, 1.18, 0);
  const tronco = torneado([[0.02, -0.12], [0.15, -0.04], [0.085, 0.2], [0.1, 0.36], [0.2, 0.68], [0.17, 0.82], [0.05, 0.9]], pele);
  tronco.scale.z = 0.62;
  enrugar(tronco, 0.026, 9);
  const costelas = [0.34, 0.42, 0.5, 0.58, 0.66].map((y, i) => {
    const arco = malha(new THREE.TorusGeometry(0.112 + i * 0.019, 0.012, 6, 24, Math.PI * 1.35), osso_, 0, y, 0);
    arco.rotation.set(Math.PI / 2 - 0.12, 0, Math.PI * 1.825);
    arco.scale.y = 0.72;
    return arco;
  });
  const vertebras = Array.from({ length: 9 }, (_, i) => esfera(0.027 - Math.abs(i - 5) * 0.0016, osso_, 0, 0.02 + i * 0.094, 0.055 + Math.sin(i * 0.38) * 0.065));
  // Cabos arrancados do forro, cravados nas costas, arrastando no chão.
  const cabos = Array.from({ length: 11 }, (_, i) => {
    const lado = i % 2 ? 1 : -1;
    const x = lado * (0.03 + rng() * 0.13);
    return fio([[x, 0.72 + torto(0.2), 0.08], [x * 1.8 + torto(0.1), 0.35, 0.24 + rng() * 0.1], [x * 2.2, -0.5 + torto(0.3), 0.26 + torto(0.12)], [x * 2.6 + torto(0.2), -1.12, 0.3 + rng() * 0.42]], 0.006 + rng() * 0.007, cabo);
  });
  const peito = fundir(grupoEm(0, 0, 0, tronco, ...costelas, ...vertebras, ...cabos));
  const bracos = [-1, 1].map((lado) => ({ lado, ...braco(lado, 0.21, 0.74, 0.84, pele, fundir(garra(pele, unha, 1.75))) }));
  const pernas = [-1, 1].map((lado) => {
    const pe = grupoEm(0, -0.58, 0, malha(new THREE.SphereGeometry(1, 14, 10).scale(0.045, 0.034, 0.17), pele, 0, -0.01, -0.1));
    const canela = grupoEm(0, -0.58, 0, osso(0.58, 0.036, 0.022, pele), pe);
    return { coxa: grupoEm(lado * 0.09, 0, 0, osso(0.58, 0.062, 0.036, pele), canela), canela, pe };
  });

  const cara = esculpirRosto({ medidas: [0.15, 0.225, 0.19], pele: '#7d6845', boca: 0.1, tipo: 'goela' });
  const garganta = new THREE.MeshBasicMaterial({ color: '#fff3c0' });
  const tubo = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.12, 4, 10), garganta);
  tubo.position.set(0, -0.12, -0.098);
  const marfim = fosco('#c9b98c', { roughness: 0.3 });
  const dentesDeCima = dentes(0.13, 11, true, marfim, 4);
  dentesDeCima.position.set(0, -0.052, -0.142);
  const dentesDeBaixo = dentes(0.12, 10, false, marfim, 7);
  dentesDeBaixo.position.set(0, -0.15, -0.125);
  const dentadaDeBaixo = fundirSolto(dentesDeBaixo);
  const cabelo = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI + torto(0.2);
    const [x, z] = [Math.cos(a) * 0.12, Math.sin(a) * 0.12 + 0.03];
    return fio([[x * 0.5, 0.2, z * 0.6], [x * 1.25, 0.12, z * 1.2], [x * 1.45 + torto(0.04), -0.1, z * 1.5], [x * 1.3 + torto(0.08), -0.36 - rng() * 0.3, z * 1.6]], 0.004 + rng() * 0.004, cabo);
  });
  const cabeca = grupoEm(0, 0.2, -0.05, cara, tubo, fundirSolto(dentesDeCima), dentadaDeBaixo, fundir(grupoEm(0, 0, 0, ...cabelo)));
  // O bote mira entre as órbitas e a goela: as duas cabem na tela.
  const mira = grupoEm(0, -0.1, 0);
  cabeca.add(mira);
  const pescoco = grupoEm(0, 0.86, 0, osso(0.3, 0.036, 0.048, pele).translateY(0.24), cabeca);
  quadril.add(peito, ...bracos.map((b) => b.ombro), pescoco, ...pernas.map((p) => p.coxa));
  const grupo = grupoEm(0, 0, 0, quadril);

  // Existir menos é ficar translúcido por inteiro, sem chiado nem pedaços faltando.
  const materiais = new Set<THREE.Material>();
  grupo.traverse((o) => {
    if (o instanceof THREE.Mesh) materiais.add(o.material as THREE.Material);
  });
  for (const m of materiais) m.transparent = true;

  return encarnado<Modelo>({
    grupo,
    rosto: mira,
    cabeca,
    presenca(valor) {
      for (const m of materiais) m.opacity = valor;
    },
    animar(tempo, agitacao) {
      const passo = Math.sin(tempo * (2 + agitacao * 6.4));
      quadril.position.y = 1.18 - agitacao * 0.1 - Math.abs(passo) * 0.035 * agitacao;
      quadril.rotation.set(-0.16 - agitacao * 0.42, passo * 0.09, passo * 0.04);
      pernas.forEach(({ coxa, canela, pe }, i) => {
        const s = passo * (i ? -1 : 1);
        coxa.rotation.x = s * (0.18 + agitacao * 0.6) + 0.2 + agitacao * 0.45;
        canela.rotation.x = -0.26 - Math.max(0, -s) * (0.2 + agitacao * 0.9) - agitacao * 0.16;
        pe.rotation.x = 0.1 - s * agitacao * 0.25;
      });
      bracos.forEach(({ lado, ombro, antebraco }, i) => {
        ombro.rotation.x = 0.2 + agitacao * 1.55 + Math.sin(tempo * 0.8 + i * 2.6) * 0.09 + espasmo(tempo, i + 1) * 0.2;
        ombro.rotation.z = lado * (0.1 + agitacao * 0.06);
        antebraco.rotation.x = 0.22 + agitacao * 0.5 + espasmo(tempo, i + 3) * 0.3;
      });
      // O pescoço compensa a curva das costas: o rosto nunca deixa de olhar para você.
      pescoco.rotation.x = -0.28 + agitacao * 0.1;
      const estalo = espasmo(tempo, 2) * 0.35;
      cabeca.rotation.set(0.42 + agitacao * 0.32, Math.sin(tempo * 0.43) * 0.22 * (1 - agitacao), Math.sin(tempo * 0.37) * 0.42 * (1 - agitacao * 0.7) + estalo);
      cara.morphTargetInfluences![0] = Math.min(1, agitacao * (0.86 + 0.14 * Math.sin(tempo * 11)));
      tubo.position.y = -0.12 - agitacao * 0.05;
      dentadaDeBaixo.position.y = -agitacao * 0.13;
      // Brilho que respira devagar: nada pisca acima de 3 vezes por segundo.
      garganta.color.setRGB(1, 0.92, 0.66).multiplyScalar(0.5 + agitacao * 1.3 + 0.25 * Math.sin(tempo * 4.1));
    },
  });
}

const LONGE = 1.7;
const PERTO = 0.52;
const ALVO = new THREE.Vector3();
const FRENTE = new THREE.Vector3();

/** O bote: põe o chefe diante da câmera, rosto com rosto. `t` vai de 0 a 1. */
export function darBote(modelo: Modelo, camera: THREE.Camera, tempo: number, t: number, tremer: boolean): void {
  const { grupo, rosto } = modelo;
  if (!rosto) return;
  grupo.visible = true;
  for (const o of grupo.children) o.visible = true;
  grupo.scale.setScalar(1);
  modelo.presenca?.(1);
  modelo.escancarar?.();
  modelo.animar(tempo, 1);
  acenderSusto();
  grupo.rotation.x = 0;
  camera.getWorldDirection(FRENTE);
  grupo.rotation.y = camera.rotation.y + Math.PI;
  grupo.position.set(0, 0, 0);
  grupo.updateMatrixWorld(true);
  rosto.getWorldPosition(ALVO);
  const avanco = 1 - (1 - Math.min(1, t * 2.6)) ** 3;
  // Chega de uma vez, segura o grito na cara e, no fim, engole a tela.
  const fim = Math.max(0, (t - 0.72) / 0.28);
  const d = (LONGE + (PERTO - LONGE) * avanco) * (1 - 0.3 * fim * fim);
  const s = tremer ? 0.026 * avanco * (1 - 0.4 * t) : 0;
  grupo.position.set(
    camera.position.x + FRENTE.x * d - ALVO.x + Math.sin(tempo * 61) * s,
    camera.position.y - 0.05 - ALVO.y + Math.sin(tempo * 47) * s,
    camera.position.z + FRENTE.z * d - ALVO.z,
  );
  // A cabeça de quem foi pego também sacode.
  if (tremer) camera.rotation.z += Math.sin(tempo * 53) * 0.03 * avanco * (1 - t);
}
