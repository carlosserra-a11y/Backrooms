import * as THREE from 'three';
import { dist, type Vec2 } from '../../core/math';
import { desgastar, iluminarPorMapa } from '../../render/desgaste';
import { criarMapaDeLuz } from '../../render/fluorescente';
import { criarFolha } from '../../render/folha';
import { fosco } from '../../render/malhas';
import { reboco as massa } from '../../render/reboco';
import { ruido } from '../../render/ruido';
import { acabado } from '../../render/superficies';
import { CAIXAS_FIXAS, FUNDO, letraEm, LIMITES, MAPA, PE_DIREITO, PISCINA, QUADRADO, RAIO_DA_COLUNA, RAIO_DA_TORRE, zonaDe, type Zona } from './layout';
import { AJUSTE_5, METROS_DAS_BOLINHAS, METROS_DO_VINIL, tapeteDeBolinhas, vinil } from './materiais';
import type { Andar5 } from './regras';

const [COLUNAS, LINHAS] = [MAPA[0].length, MAPA.length];
const [X0, Z0] = [LIMITES.minX, LIMITES.minZ];
const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const cor = (hex: string): THREE.Color => new THREE.Color(hex);

const PAREDE: Record<Zona, { rodape: THREE.Color; baixo: THREE.Color; faixa: THREE.Color; alto: THREE.Color; ate: number }> = {
  festa: { rodape: cor('#7a2c2c'), baixo: cor('#4f86a8'), faixa: cor('#d9a92f'), alto: cor('#e3cdb4'), ate: 1.2 },
  piscina: { rodape: cor('#31507a'), baixo: cor('#c25a4e'), faixa: cor('#e0d6bf'), alto: cor('#a9c3bd'), ate: 1.1 },
  escritorio: { rodape: cor('#3b3d40'), baixo: cor('#b9b5a4'), faixa: cor('#8d8a7d'), alto: cor('#cfcaba'), ate: 0.95 },
  corredor: { rodape: cor('#5a4630'), baixo: cor('#b58a94'), faixa: cor('#5a9a8c'), alto: cor('#ddcfae'), ate: 1.05 },
  giz: { rodape: cor('#6d4d2c'), baixo: cor('#26352e'), faixa: cor('#8a6a43'), alto: cor('#c9c2a6'), ate: 2.35 },
  apagado: { rodape: cor('#23252c'), baixo: cor('#5d6f9a'), faixa: cor('#a88a3a'), alto: cor('#8a90a6'), ate: 1.3 },
};
const FORRO: Record<Zona, THREE.Color> = { festa: cor('#cfd4dc'), piscina: cor('#c3cfd6'), escritorio: cor('#d6d8d2'), corredor: cor('#d8d2c4'), giz: cor('#cfcfc4'), apagado: cor('#8f94a4') };
/** Quadrados de vinil de cada parte, em ordem de sorteio pelo xadrez. */
const VINIL: Partial<Record<Zona, readonly THREE.Color[]>> = {
  festa: ['#b8453f', '#d8cdb4', '#c79a35', '#d8cdb4', '#3f6ca3', '#d8cdb4', '#4a8a5c', '#d8cdb4'].map(cor),
  corredor: ['#c9bfa6', '#a98f86', '#c9bfa6', '#86a096'].map(cor),
  giz: ['#7f6a86', '#b7ad98', '#6f8a7e', '#b7ad98'].map(cor),
  apagado: ['#3e4a66', '#5a5f70'].map(cor),
};
const CARPETE = new THREE.Color().setRGB(0.62, 0.78, 1.55);

type Tipo = 'cupula' | 'painel' | 'fraca';
interface Lampada extends Vec2 { tipo: Tipo; forca: number; y: number }
const grade = (xs: readonly number[], zs: readonly number[], tipo: Tipo, forca: number, y: number): Lampada[] => xs.flatMap((x) => zs.map((z) => ({ x, z, tipo, forca, y })));
const LAMPADAS: readonly Lampada[] = [
  ...grade([-12, -4, 4, 12], [-6, 1, 8], 'cupula', 1.05, 4.2),
  ...grade([-1.5, 5, 11.5], [-24.5, -18], 'cupula', 1.1, 4.4),
  ...grade([-25, -18, -11], [-24.5, -18, -12.5], 'painel', 0.78, PE_DIREITO.escritorio),
  ...grade([-23], [-6.5, 1, 8], 'painel', 0.8, PE_DIREITO.corredor),
  ...grade([-24, -16, -9.5], [17], 'painel', 0.85, PE_DIREITO.corredor),
  ...grade([20.5, 25.5], [0, 7.5], 'painel', 0.95, PE_DIREITO.giz),
  { x: 20.5, z: -25, tipo: 'fraca', forca: 0.55, y: PE_DIREITO.apagado },
  { x: 26, z: -17, tipo: 'fraca', forca: 0.42, y: PE_DIREITO.apagado },
  { x: 20.5, z: -9, tipo: 'fraca', forca: 0.4, y: PE_DIREITO.apagado },
];
const CUPULAS = LAMPADAS.flatMap((l, i) => (l.tipo === 'cupula' ? [i] : []));
const CHAPAS = LAMPADAS.flatMap((l, i) => (l.tipo === 'cupula' ? [] : [i]));

function abertoParaLuz(x: number, z: number): boolean {
  const [c, l] = [Math.floor((x - X0) / QUADRADO), Math.floor((z - Z0) / QUADRADO)];
  const letra = letraEm(c, l);
  if (letra === '#') return false;
  if (letra !== 'P' && letra !== 'B') return true;
  return Math.hypot(x - (X0 + (c + 0.5) * QUADRADO), z - (Z0 + (l + 0.5) * QUADRADO)) > (letra === 'P' ? RAIO_DA_COLUNA : RAIO_DA_TORRE) - 0.02;
}

/** Sombra de contato (abaixo de 0,5) junto do que encosta no chão e encardido (acima) onde se pisa. */
function usoDoChao(): (x: number, z: number) => number {
  const encosta = CAIXAS_FIXAS.filter((c) => c.maxX < 100);
  const n = 128;
  const sujo = ruido(n, 14, 14, 541);
  return (x, z) => {
    let perto = 1.2;
    for (const c of encosta) {
      const [dx, dz] = [Math.max(c.minX - x, 0, x - c.maxX), Math.max(c.minZ - z, 0, z - c.maxZ)];
      if (dx < perto && dz < perto) perto = Math.min(perto, Math.hypot(dx, dz));
    }
    const mancha = sujo[(Math.floor((z - Z0) * 1.8) % n) * n + (Math.floor((x - X0) * 1.8) % n)]!;
    return 0.5 - 0.42 * Math.exp(-perto * 3.4) + 0.4 * Math.max(0, mancha - 0.42) * Math.min(1, perto);
  };
}

function erguer() {
  const [parede, piso, carpete, forro, bolinhas] = [criarFolha(1.5), criarFolha(METROS_DO_VINIL), criarFolha(1.1), criarFolha(1.2), criarFolha(METROS_DAS_BOLINHAS)];
  const branco = cor('#ffffff');
  for (let l = 0; l < LINHAS; l++) {
    for (let c = 0; c < COLUNAS; c++) {
      if (letraEm(c, l) === '#') continue;
      const [x0, z0] = [X0 + c * QUADRADO, Z0 + l * QUADRADO];
      const [x1, z1] = [x0 + QUADRADO, z0 + QUADRADO];
      const zona = zonaDe({ x: x0 + 1, z: z0 + 1 });
      const alto = PE_DIREITO[zona];
      const tons = VINIL[zona];
      if (zona === 'piscina') {
        bolinhas.chao(x0, z0, x1, z1, -0.045, branco);
        piso.chao(x0, z0, x1, z1, FUNDO, cor('#31507a'));
      } else if (tons) {
        for (let i = 0; i < 4; i++) {
          const [px, pz] = [x0 + (i % 2), z0 + (i >> 1)];
          const [a, b] = [px - X0, pz - Z0];
          // Uma peça ou outra já foi trocada por uma mais nova.
          const nova = (a * 7 + b * 13) % 29 === 0 ? 1.16 : 1;
          piso.chao(px, pz, px + 1, pz + 1, 0, tons[(((a + b) % 2) + 2 * ((a >> 1) + 3 * (b >> 1))) % tons.length]!.clone().multiplyScalar(nova));
        }
      } else carpete.chao(x0, z0, x1, z1, 0, CARPETE);
      forro.teto(x0, z0, x1, z1, alto, FORRO[zona]);

      const p = PAREDE[zona];
      for (const [dx, dz] of LADOS) {
        const plano = dx > 0 ? x1 : dx < 0 ? x0 : dz > 0 ? z1 : z0;
        const [de, ate] = dx ? [z0, z1] : [x0, x1];
        const face = (y0: number, y1: number, tom: THREE.Color): void => parede.parede(-dx, -dz, plano, de, ate, y0, y1, tom);
        if (letraEm(c + dx, l + dz) === '#') {
          face(zona === 'piscina' ? -0.05 : 0, 0.13, p.rodape);
          face(0.13, p.ate, p.baixo);
          face(p.ate, p.ate + 0.1, p.faixa);
          face(p.ate + 0.1, alto, p.alto);
          continue;
        }
        const vizinho = PE_DIREITO[zonaDe({ x: x0 + 1 + dx * 2, z: z0 + 1 + dz * 2 })];
        if (vizinho < alto) face(vizinho, alto, p.alto);
      }
    }
  }
  // Beirada de espuma da piscina, vermelha e branca.
  for (let x = PISCINA.x0; x < PISCINA.x1; x += 1) parede.bloco(x, -0.05, PISCINA.z1 - 0.02, x + 1, 0.012, PISCINA.z1 + 0.3, x % 2 ? cor('#d8cdb4') : cor('#b8453f'));
  return { parede, piso, carpete, forro, bolinhas };
}

const PERTO_DELE = 8;

export function* criarArquitetura() {
  const grupo = new THREE.Group();
  const folhas = erguer();
  yield;
  const mapa = yield* criarMapaDeLuz({ min: X0, lado: COLUNAS * QUADRADO, porMetro: 3, aberto: abertoParaLuz, claraboia: [0, 0, 0, 0], usoFechado: 0.1 }, LAMPADAS, usoDoChao());
  yield;
  const { luz } = mapa;
  const pintura = iluminarPorMapa(desgastar(massa({ vertexColors: true }), { sujeira: 0.6 }), luz, AJUSTE_5);
  // Presa a um material, a textura do mapa é liberada junto com a cena.
  Object.assign(pintura, { mapaDaLuz: luz.mapaDaLuz.value });
  const placas = iluminarPorMapa(desgastar(acabado('forro', { vertexColors: true }), { goteira: 0.45 }), luz, AJUSTE_5);
  const tapete = iluminarPorMapa(desgastar(acabado('carpete', { vertexColors: true }), { umido: 0.5 }), luz, AJUSTE_5);
  yield;
  const plastico = iluminarPorMapa(vinil(), luz, AJUSTE_5);
  yield;
  const bolas = iluminarPorMapa(tapeteDeBolinhas(), luz, AJUSTE_5);
  yield;
  for (const [f, m] of [[folhas.parede, pintura], [folhas.forro, placas], [folhas.carpete, tapete], [folhas.piso, plastico], [folhas.bolinhas, bolas]] as const) grupo.add(new THREE.Mesh(f.geometria(), m));

  const lugar = new THREE.Matrix4();
  const branco = new THREE.Color(1, 1, 1);
  // Cúpulas esmaltadas penduradas: uma cor cada, lâmpada redonda embaixo.
  const saia = new THREE.LatheGeometry([[0.03, 0.42], [0.07, 0.36], [0.1, 0.28], [0.36, 0.08], [0.42, 0], [0.4, 0], [0.34, 0.075], [0.05, 0.27]].map(([r, y]) => new THREE.Vector2(r, y)), 28);
  const cupulas = new THREE.InstancedMesh(saia, fosco('#ffffff', { roughness: 0.28, side: THREE.DoubleSide }), CUPULAS.length);
  const bulbos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 16, 12), new THREE.MeshBasicMaterial(), CUPULAS.length);
  const fios = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 5).translate(0, 1.1, 0), fosco('#1d1b1a'), CUPULAS.length);
  CUPULAS.forEach((k, i) => {
    const l = LAMPADAS[k]!;
    lugar.makeTranslation(l.x, l.y, l.z);
    for (const m of [cupulas, fios]) m.setMatrixAt(i, lugar);
    cupulas.setColorAt(i, cor(['#a8322e', '#2c5590', '#c08a22', '#2f7a4c'][i % 4]!));
    bulbos.setMatrixAt(i, lugar.makeTranslation(l.x, l.y + 0.06, l.z));
    bulbos.setColorAt(i, branco);
  });
  const chapas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.2, 0.6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial(), CHAPAS.length);
  const aros = new THREE.InstancedMesh(new THREE.BoxGeometry(1.32, 0.05, 0.72), fosco('#b9b4a6', { roughness: 0.4 }), CHAPAS.length);
  CHAPAS.forEach((k, i) => {
    const l = LAMPADAS[k]!;
    aros.setMatrixAt(i, lugar.makeTranslation(l.x, l.y - 0.015, l.z));
    chapas.setMatrixAt(i, lugar.makeTranslation(l.x, l.y - 0.045, l.z));
    chapas.setColorAt(i, branco);
  });
  grupo.add(cupulas, bulbos, fios, chapas, aros);
  for (const m of [cupulas, fios, aros]) iluminarPorMapa(m.material as THREE.MeshStandardMaterial, luz, AJUSTE_5);

  // Fora do grupo: esconder a festa não pode mudar a conta de luzes da cena.
  const ambiente = new THREE.HemisphereLight('#fff2e2', '#a08f86', 0.6);
  const perto = new THREE.PointLight('#fff0dc', 0, 9, 2);
  const brilhos = new Float32Array(LAMPADAS.length).fill(1);
  const tinta = new THREE.Color();
  let primeira = true;
  let luzAqui = 0.5;
  let susto: Vec2 | null = null;

  function acender(andar: Andar5, tempo: number): void {
    const { modo, pos } = andar.entidade;
    const ele = susto ?? (modo === 'ausente' || modo === 'vencida' ? null : pos);
    const raio = susto ? 14 : PERTO_DELE;
    LAMPADAS.forEach((l, i) => {
      const some = ele ? 1 - Math.round(Math.max(0, 1 - dist(l, ele) / raio) * 3) * (susto ? 0.28 : 0.17) : 1;
      // As queimadas respiram devagar, fora de ritmo: nunca chegam a piscar rápido.
      const morre = l.tipo === 'fraca' ? 0.75 + 0.25 * Math.round(Math.sin(tempo * 1.3 + i * 2) + 0.4) : 1;
      const alvo = l.forca * some * morre;
      const falta = alvo - brilhos[i]!;
      brilhos[i] = primeira || Math.abs(falta) <= 0.07 ? alvo : brilhos[i]! + Math.sign(falta) * 0.07;
    });
    primeira = false;
    susto = null;
    if (!mapa.compor(brilhos)) return;
    CUPULAS.forEach((k, i) => bulbos.setColorAt(i, tinta.setRGB(1.6, 1.36, 1.05).multiplyScalar(0.05 + brilhos[k]!)));
    CHAPAS.forEach((k, i) => chapas.setColorAt(i, tinta.setRGB(1.4, 1.45, 1.32).multiplyScalar(0.05 + brilhos[k]!)));
    bulbos.instanceColor!.needsUpdate = chapas.instanceColor!.needsUpdate = true;
  }

  return {
    grupo,
    luzes: [ambiente, perto] as const,
    luz,
    luzEm: mapa.luzEm,
    luzNoJogador: () => luzAqui,
    assustar: (onde: Vec2): void => void (susto = { x: onde.x, z: onde.z }),
    atualizar(dt: number, tempo: number, andar: Andar5): void {
      const { x, z } = andar.jogador.pos;
      const fundos = x > 100;
      grupo.visible = !fundos;
      acender(andar, tempo);
      const alvo = fundos ? 1 : mapa.luzEm(x, z);
      luzAqui += (alvo - luzAqui) * Math.min(1, dt * 6);
      ambiente.intensity = fundos ? 0.9 : 0.08 + 0.42 * Math.min(1, luzAqui);
      let [melhor, menor] = [-1, 40];
      LAMPADAS.forEach((l, k) => {
        const d = (l.x - x) ** 2 + (l.z - z) ** 2;
        if (d < menor) [melhor, menor] = [k, d];
      });
      const l = LAMPADAS[melhor];
      const certa = l && perto.position.x === l.x && perto.position.z === l.z;
      perto.intensity += ((certa ? 2 * brilhos[melhor]! : 0) - perto.intensity) * Math.min(1, dt * 7);
      if (l && !certa && perto.intensity < 0.05) perto.position.set(l.x, Math.min(3.6, l.y - 0.4), l.z);
    },
  };
}
