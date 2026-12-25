import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  grelha, luminaria, METROS, papelDeChevron, PE_DIREITO, portaDeMadeira, reflexoAmarelo, tomada,
} from '../../render/fluorescente';
import { criarRng } from '../../core/rng';
import type { CorDoTraje } from '../../core/traje';
import { desgastar } from '../../render/desgaste';
import { bloco, placa } from '../../render/malhas';
import type { LimitesDoComodo } from '../../render/obra';
import { criarProtagonista } from '../../render/personagens';
import { acabado } from '../../render/superficies';
import { textura } from '../../render/texturas';
import type { CenaDeFase } from '../tipos';
import type { SalaZero } from './regras';

const ALTURA = PE_DIREITO;

/** Dois materiais com a mesma assinatura desenham igual: um deles basta. */
function assinatura(m: THREE.Material): string {
  if (!(m instanceof THREE.MeshStandardMaterial)) return m.uuid;
  const imagem = (t: THREE.Texture | null) => (t ? `${t.source.uuid}*${t.repeat.x}*${t.repeat.y}` : '-');
  return [
    m.color.getHexString(), m.emissive.getHexString(), m.emissiveIntensity, m.roughness, m.metalness, m.envMapIntensity,
    m.opacity, m.transparent, m.side, m.vertexColors, m.bumpScale, imagem(m.map), imagem(m.normalMap), imagem(m.bumpMap), m.customProgramCacheKey(),
  ].join('|');
}

/**
 * Junta as malhas paradas de `raiz` que têm o mesmo acabamento: uma porta de 14
 * peças vira dois desenhos. Só para o que não se mexe por dentro.
 */
export function achatar<T extends THREE.Object3D>(raiz: T): T {
  raiz.updateMatrixWorld(true);
  const volta = raiz.matrixWorld.clone().invert();
  const montes = new Map<string, THREE.Mesh[]>();
  raiz.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || Array.isArray(o.material)) return;
    const g = o.geometry as THREE.BufferGeometry;
    const chave = [assinatura(o.material as THREE.Material), Object.keys(g.attributes).sort().join(), g.index !== null, o.castShadow, o.receiveShadow].join('#');
    const monte = montes.get(chave);
    if (monte) monte.push(o);
    else montes.set(chave, [o]);
  });
  for (const monte of montes.values()) {
    if (monte.length < 2) continue;
    const pecas = monte.map((m) => (m.geometry as THREE.BufferGeometry).clone().applyMatrix4(volta.clone().multiply(m.matrixWorld)));
    const unida = mergeGeometries(pecas, false);
    if (!unida) throw new Error('Não consegui juntar as peças paradas da cena.');
    const nova = new THREE.Mesh(unida, monte[0]!.material);
    nova.castShadow = monte[0]!.castShadow;
    nova.receiveShadow = monte[0]!.receiveShadow;
    monte.forEach((m) => m.removeFromParent());
    raiz.add(nova);
  }
  return raiz;
}

const MARCAS = ['umidade', 'escorrido', 'quadro', 'rachadura'] as const;
export type Marca = (typeof MARCAS)[number];

let folhaDeMarcas: THREE.Texture | null = null;

/** Quatro marcas em fundo branco: a imagem multiplica a parede, e branco não muda nada. */
function desenharMarcas(): THREE.Texture {
  const t = 256;
  const pintores: Record<Marca, (g: CanvasRenderingContext2D, rng: () => number) => void> = {
    umidade(g, rng) {
      for (let i = 0; i < 26; i++) {
        const [a, r] = [rng() * Math.PI * 2, 14 + rng() * 34];
        const longe = rng() * 52;
        const [x, y] = [t / 2 + Math.cos(a) * longe * 1.2, t / 2 + Math.sin(a) * longe * 0.8];
        const mancha = g.createRadialGradient(x, y, 0, x, y, r);
        mancha.addColorStop(0, 'rgba(150,112,62,0.10)');
        // A beirada que secou por último fica mais escura.
        mancha.addColorStop(0.86, 'rgba(132,92,46,0.17)');
        mancha.addColorStop(1, 'rgba(132,92,46,0)');
        g.fillStyle = mancha;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    },
    escorrido(g, rng) {
      for (let i = 0; i < 16; i++) {
        const x = 34 + rng() * (t - 68);
        const [l, longo] = [2 + rng() * 9, t * (0.25 + rng() * rng() * 0.7)];
        const fio = g.createLinearGradient(0, 0, 0, longo);
        fio.addColorStop(0, 'rgba(112,80,42,0.30)');
        fio.addColorStop(1, 'rgba(112,80,42,0)');
        g.fillStyle = fio;
        g.fillRect(x - l / 2, 0, l, longo);
        g.fillRect(x - l / 6, 0, l / 3, longo * 0.8);
      }
    },
    quadro(g) {
      // Em volta de onde havia um quadro a parede sujou; atrás dele, não.
      g.shadowColor = 'rgba(92,72,50,0.85)';
      g.shadowBlur = 26;
      g.fillStyle = '#ffffff';
      g.fillRect(48, 62, 160, 132);
      g.shadowBlur = 0;
      g.fillRect(48, 62, 160, 132);
      g.strokeStyle = 'rgba(96,74,50,0.35)';
      g.lineWidth = 2;
      g.strokeRect(48, 62, 160, 132);
      g.fillStyle = 'rgba(30,24,20,0.85)';
      g.fillRect(126, 70, 4, 5);
      g.fillStyle = 'rgba(90,60,36,0.35)';
      g.fillRect(127, 75, 2, 26);
    },
    rachadura(g, rng) {
      const ramo = (x0: number, y0: number, rumo: number, passos: number, l: number): void => {
        let [x, y] = [x0, y0];
        g.lineWidth = l;
        g.beginPath();
        g.moveTo(x, y);
        for (let i = 0; i < passos; i++) {
          const a = rumo + (rng() - 0.5) * 1.5;
          [x, y] = [x + Math.cos(a) * 11, y + Math.sin(a) * 11];
          if (x < 10 || x > t - 10 || y > t - 10) break;
          g.lineTo(x, y);
          if (l > 1.2 && rng() < 0.22) {
            g.stroke();
            ramo(x, y, rumo + (rng() < 0.5 ? 0.9 : -0.9), 5, 1);
            g.lineWidth = l;
            g.beginPath();
            g.moveTo(x, y);
          }
        }
        g.stroke();
      };
      g.strokeStyle = 'rgba(52,40,30,0.75)';
      ramo(t * 0.3, 8, 1.2, 24, 2);
    },
  };
  return textura(t * 2, t * 2, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, t * 2, t * 2);
    MARCAS.forEach((marca, i) => {
      g.save();
      g.beginPath();
      g.rect((i % 2) * t + 6, Math.floor(i / 2) * t, t - 12, t - 6);
      g.clip();
      g.translate((i % 2) * t, Math.floor(i / 2) * t);
      pintores[marca](g, criarRng(501 + i));
      g.restore();
    });
  });
}

type Ponto3 = readonly [number, number, number];

/** Sujeira colada nas superfícies: todas as marcas de um cômodo num desenho só, sem luz para calcular. */
export function criarMarcas() {
  const posicoes: number[] = [];
  const uvs: number[] = [];
  const cores: number[] = [];
  function colar(marca: Marca, [x, y, z]: Ponto3, u: Ponto3, v: Ponto3, forca: number): void {
    const i = MARCAS.indexOf(marca);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) {
      posicoes.push(x + u[0] * a + v[0] * b, y + u[1] * a + v[1] * b, z + u[2] * a + v[2] * b);
      uvs.push(((i % 2) + 0.5 + a * 0.49) / 2, 1 - (Math.floor(i / 2) + 0.5 - b * 0.49) / 2);
      cores.push(1, 1, 1, forca);
    }
  }
  return {
    /** `olha`: para onde a parede dá, em radianos (0 = +z, π/2 = +x). */
    naParede(marca: Marca, centro: Ponto3, olha: number, l: number, a: number, forca = 1): void {
      colar(marca, centro, [(Math.cos(olha) * l) / 2, 0, (-Math.sin(olha) * l) / 2], [0, a / 2, 0], forca);
    },
    noChao(marca: Marca, centro: Ponto3, l: number, p: number, giro = 0, forca = 1): void {
      const [c, s] = [Math.cos(giro) / 2, Math.sin(giro) / 2];
      colar(marca, centro, [c * l, 0, -s * l], [-s * p, 0, -c * p], forca);
    },
    noTeto(marca: Marca, centro: Ponto3, l: number, p: number, forca = 1): void {
      colar(marca, centro, [l / 2, 0, 0], [0, 0, p / 2], forca);
    },
    construir(material: THREE.Material = materialDasMarcas()): THREE.Mesh {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 4));
      return new THREE.Mesh(g, material);
    },
  };
}

export const materialDasMarcas = () =>
  new THREE.MeshBasicMaterial({
    map: (folhaDeMarcas ??= desenharMarcas()),
    vertexColors: true,
    transparent: true,
    blending: THREE.MultiplyBlending,
    premultipliedAlpha: true,
    depthWrite: false,
    fog: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

const SALA: LimitesDoComodo = [0, 0, 2.85, 3.85];
const CORREDOR: LimitesDoComodo = [0, -9.975, 0.85, 5.875];

/** O cômodo vai em cada peça: sala e corredor dividem os mesmos quatro materiais. */
function comComodo(peca: THREE.Mesh, comodo: LimitesDoComodo): THREE.Mesh {
  const total = peca.geometry.getAttribute('position').count;
  peca.geometry.setAttribute('comodo', new THREE.Float32BufferAttribute(Array.from({ length: total }, () => comodo).flat(), 4));
  return peca;
}

function cascas(): THREE.Object3D[] {
  const comodo = 'atributo';
  const m = {
    papel: desgastar(papelDeChevron(), { comodo, sujeira: 0.9 }),
    carpete: desgastar(acabado('carpete'), { comodo, umido: 0.85 }),
    forro: desgastar(acabado('forro'), { comodo, sujeira: 0 }),
    rodape: desgastar(acabado('madeira', { color: '#8d7440' }), { comodo }),
  };
  type Acabamento = keyof typeof m;
  const peca = (nome: Acabamento, l: number, a: number, p: number, x: number, y: number, z: number, lugar = SALA) =>
    comComodo(placa(l, a, p, m[nome], x, y, z, METROS[nome]), lugar);
  const papel = (l: number, a: number, p: number, x: number, y: number, z: number, lugar = SALA) => peca('papel', l, a, p, x, y, z, lugar);
  const rodape = (l: number, p: number, x: number, z: number, lugar = SALA) => peca('rodape', l, 0.11, p, x, 0.055, z, lugar);

  // Uma placa do forro cedeu de um lado e mostra o vão escuro de cima.
  const [px, pz] = [-0.9, 1.5];
  const torta = peca('forro', 0.59, 0.018, 0.59, px, ALTURA, pz);
  torta.geometry.translate(-px + 0.295, -ALTURA, -pz).rotateZ(-0.17).rotateX(0.03).translate(px - 0.295, ALTURA - 0.02, pz);
  const vao = bloco(0.58, 0.004, 0.58, new THREE.MeshBasicMaterial({ color: '#0b0905' }), px, ALTURA - 0.002, pz);
  vao.castShadow = false;

  return [
    peca('carpete', 6, 0.2, 8, 0, -0.1, 0),
    peca('carpete', 2, 0.2, 12, 0, -0.1, -10, CORREDOR),
    peca('forro', 6, 0.2, 8, 0, ALTURA + 0.1, 0),
    peca('forro', 2, 0.2, 12, 0, ALTURA + 0.1, -10, CORREDOR),
    papel(0.3, ALTURA, 8, -3, ALTURA / 2, 0),
    papel(0.3, ALTURA, 8, 3, ALTURA / 2, 0),
    papel(6, ALTURA, 0.3, 0, ALTURA / 2, 4),
    papel(2.4, ALTURA, 0.3, -1.8, ALTURA / 2, -4),
    papel(2.4, ALTURA, 0.3, 1.8, ALTURA / 2, -4),
    papel(1.2, 0.8, 0.3, 0, 2.6, -4),
    papel(0.3, ALTURA, 11.7, -1, ALTURA / 2, -10.01, CORREDOR),
    papel(0.3, ALTURA, 11.7, 1, ALTURA / 2, -10.01, CORREDOR),
    rodape(0.03, 7.7, -2.835, 0),
    rodape(0.03, 7.7, 2.835, 0),
    rodape(5.7, 0.03, 0, 3.835),
    rodape(2.13, 0.03, -1.785, -3.835),
    rodape(2.13, 0.03, 1.785, -3.835),
    rodape(0.03, 11.6, -0.835, -10, CORREDOR),
    rodape(0.03, 11.6, 0.835, -10, CORREDOR),
    // Batente e guarnição da porta.
    peca('rodape', 0.12, 2.32, 0.36, -0.66, 1.16, -4),
    peca('rodape', 0.12, 2.32, 0.36, 0.66, 1.16, -4),
    peca('rodape', 1.44, 0.12, 0.36, 0, 2.26, -4),
    torta,
    vao,
    tomada(-2.844, 1.3, 1),
    tomada(2.844, -2.1, -1),
    grelha(-2.1, 2.7),
  ];
}

/** Anos de goteira e de gente: a sala é velha, não só amarela. */
function marcas(): THREE.Mesh {
  const m = criarMarcas();
  const [leste, oeste] = [2.846, -2.846];
  m.naParede('escorrido', [oeste, 2.05, -1.7], Math.PI / 2, 1.7, 1.9, 0.9);
  m.naParede('escorrido', [leste, 2.2, 1.6], -Math.PI / 2, 1.3, 1.6, 0.8);
  m.naParede('escorrido', [-1.9, 2.3, -3.846], 0, 1.2, 1.4, 0.8);
  m.naParede('quadro', [leste, 1.7, -0.7], -Math.PI / 2, 1.1, 0.95, 0.75);
  m.naParede('quadro', [1.2, 1.65, 3.846], Math.PI, 0.9, 1, 0.65);
  m.naParede('rachadura', [oeste, 2.2, 2.6], Math.PI / 2, 1.1, 1.5, 0.7);
  m.naParede('rachadura', [2.1, 2.3, -3.846], 0, 0.9, 1.3, 0.7);
  m.naParede('umidade', [-1.7, 0.55, 3.846], Math.PI, 1.9, 1, 1);
  m.naParede('escorrido', [-0.846, 2.1, -8.4], Math.PI / 2, 1.5, 1.8, 0.9);
  m.naParede('umidade', [0.846, 0.6, -11], -Math.PI / 2, 2, 1.1, 1);
  m.noTeto('umidade', [-0.9, ALTURA - 0.004, 1.2], 2.6, 2.2, 1);
  m.noTeto('umidade', [1.9, ALTURA - 0.004, -2.6], 1.7, 1.9, 0.9);
  m.noChao('umidade', [-0.9, 0.006, 1.3], 2.2, 1.9, 0.4, 0.9);
  // O caminho de quem andou da sala até a porta, vezes demais.
  m.noChao('umidade', [0, 0.006, -2.7], 1.5, 2.8, 0, 0.7);
  return m.construir();
}

export function criarCenaSalaZero(sala: SalaZero, traje: CorDoTraje): CenaDeFase {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c0a05');
  scene.fog = new THREE.Fog('#0c0a05', 6, 22);

  const dobradica = new THREE.Group();
  dobradica.position.set(-0.6, 0, -4);
  dobradica.add(achatar(portaDeMadeira('#a0683c')));
  const fimBranco = bloco(2, 3, 0.1, new THREE.MeshBasicMaterial({ color: '#fff6e8' }), 0, 1.5, -15.9);
  // Cada painel cai numa placa do forro (malha de 60 cm), mas sem fila nem simetria.
  const frente = luminaria(0.9, -1.8, 15, true);
  const fundo = luminaria(1.5, 1.8, 15);
  const apagada = luminaria(-1.5, -0.6, 0);
  apagada.brilho(0);
  const corredor = [luminaria(0.3, -6.6, 7), luminaria(-0.3, -12.6, 7)];
  const parado = new THREE.Group();
  parado.add(...cascas(), ...[frente, fundo, apagada, ...corredor].map((l) => l.grupo));
  const protagonista = criarProtagonista(traje);
  protagonista.grupo.visible = false;
  scene.add(
    achatar(parado),
    marcas(),
    dobradica,
    fimBranco,
    new THREE.HemisphereLight('#c9b26a', '#d6bd78', 0.9),
    protagonista.grupo,
  );

  return {
    scene,
    reflexo: reflexoAmarelo(),
    terceira: (ver) => (protagonista.grupo.visible = ver),
    atualizar(dt, tempo) {
      const alvo = sala.aberta ? 1.75 : 0;
      dobradica.rotation.y += (alvo - dobradica.rotation.y) * Math.min(1, dt * 2.5);
      // Lâmpada fluorescente instável (bem abaixo de 3 piscadas por segundo).
      fundo.brilho(Math.sin(tempo * 1.3) > 0.985 ? 0.45 : 1);
      protagonista.atualizar(sala.jogador, dt, 0, tempo);
    },
  };
}
