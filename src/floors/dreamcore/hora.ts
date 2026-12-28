import * as THREE from 'three';
import { limitar } from '../../core/math';

/**
 * A luz da vila ao longo do dia. `ceu` vem de `ceuDaHora`: 0 = manhã de pastel,
 * 1 = tarde dourada, 2 = noite de luar. Tudo aqui é cor e direção, sem malha nenhuma.
 */
export interface LuzDaHora {
  horizonte: THREE.Color;
  meio: THREE.Color;
  topo: THREE.Color;
  nuvemClara: THREE.Color;
  nuvemSombra: THREE.Color;
  nevoa: THREE.Color;
  /** Sol de dia, lua de noite. */
  astro: THREE.Color;
  forca: number;
  ceuEmbaixo: THREE.Color;
  chao: THREE.Color;
  ambiente: number;
  reflexo: number;
  direcao: THREE.Vector3;
  /** 0 de dia, 1 de noite: estrelas, lua, postes. */
  noite: number;
}

type Cor = readonly [number, number, number];
export interface PaletaDoCeu {
  horizonte: Cor;
  meio: Cor;
  topo: Cor;
  nuvemClara: Cor;
  nuvemSombra: Cor;
  nevoa: Cor;
  astro: Cor;
  forca: number;
  ceuEmbaixo: Cor;
  chao: Cor;
  ambiente: number;
  reflexo: number;
}

export type Dia = readonly [PaletaDoCeu, PaletaDoCeu, PaletaDoCeu];
const PALETAS: Dia = [
  {
    horizonte: [0.8, 0.6, 0.62], meio: [0.36, 0.54, 0.86], topo: [0.09, 0.24, 0.62],
    nuvemClara: [0.98, 0.86, 0.84], nuvemSombra: [0.36, 0.38, 0.62], nevoa: [0.62, 0.53, 0.6],
    astro: [1, 0.87, 0.72], forca: 3.3, ceuEmbaixo: [0.72, 0.8, 1], chao: [0.44, 0.42, 0.3], ambiente: 0.55, reflexo: 0.62,
  },
  {
    horizonte: [1.02, 0.46, 0.27], meio: [0.72, 0.33, 0.44], topo: [0.27, 0.22, 0.56],
    nuvemClara: [1.18, 0.62, 0.44], nuvemSombra: [0.3, 0.17, 0.36], nevoa: [0.66, 0.35, 0.33],
    astro: [1, 0.62, 0.32], forca: 3.5, ceuEmbaixo: [0.8, 0.56, 0.72], chao: [0.44, 0.3, 0.22], ambiente: 0.5, reflexo: 0.52,
  },
  {
    horizonte: [0.12, 0.13, 0.3], meio: [0.045, 0.06, 0.19], topo: [0.012, 0.018, 0.08],
    nuvemClara: [0.26, 0.29, 0.5], nuvemSombra: [0.035, 0.04, 0.12], nevoa: [0.06, 0.07, 0.17],
    astro: [0.6, 0.72, 1], forca: 1.15, ceuEmbaixo: [0.32, 0.4, 0.85], chao: [0.1, 0.11, 0.17], ambiente: 0.42, reflexo: 0.2,
  },
];
const CORES = ['horizonte', 'meio', 'topo', 'nuvemClara', 'nuvemSombra', 'nevoa', 'astro', 'ceuEmbaixo', 'chao'] as const;

/** De noite a lua fica à direita do Olho grande. */
const LUA = new THREE.Vector3(0.52, 0.56, -0.64).normalize();
/** Hora do céu em que o sol já se foi e a lua ainda não ilumina. */
const CREPUSCULO = 1.5;

export function criarLuzDaHora(): LuzDaHora {
  const nova = {} as Record<(typeof CORES)[number], THREE.Color>;
  for (const c of CORES) nova[c] = new THREE.Color();
  return { ...nova, forca: 0, ambiente: 0, reflexo: 0, noite: 0, direcao: new THREE.Vector3() };
}

/** Sem `rumo`, o sol faz o arco da vila. `rumo` recebe a hora do céu e aponta para o sol. */
export function acertarHora(luz: LuzDaHora, ceu: number, PALETAS_DO_DIA: Dia = PALETAS, rumo?: (ceu: number, para: THREE.Vector3) => void): LuzDaHora {
  const i = ceu >= 1 ? 1 : 0;
  const t = limitar(ceu - i, 0, 1);
  const [a, b] = [PALETAS_DO_DIA[i]!, PALETAS_DO_DIA[i + 1]!];
  const entre = (x: number, y: number): number => x + (y - x) * t;
  for (const c of CORES) luz[c].setRGB(entre(a[c][0], b[c][0]), entre(a[c][1], b[c][1]), entre(a[c][2], b[c][2]));
  luz.ambiente = entre(a.ambiente, b.ambiente);
  luz.reflexo = entre(a.reflexo, b.reflexo);
  luz.noite = limitar(ceu - 1, 0, 1);
  const deNoite = ceu > CREPUSCULO;
  // Sol e lua são a mesma luz: ela só troca de lado quando está apagada.
  luz.forca = ceu <= 1 ? entre(a.forca, b.forca) : deNoite ? (PALETAS_DO_DIA[2].forca * (ceu - CREPUSCULO)) / 0.5 : (PALETAS_DO_DIA[1].forca * (CREPUSCULO - ceu)) / 0.5;
  if (deNoite) luz.direcao.copy(LUA);
  else if (rumo) rumo(ceu, luz.direcao);
  else {
    const arco = THREE.MathUtils.degToRad(42 + 116 * Math.min(1, ceu) + 24 * Math.max(0, ceu - 1));
    luz.direcao.set(Math.cos(arco), Math.max(0.06, Math.sin(arco)), 0.46).normalize();
  }
  return luz;
}
