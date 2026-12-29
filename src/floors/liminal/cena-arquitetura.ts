import * as THREE from 'three';
import { dist, type Vec2 } from '../../core/math';
import { azulejo, METROS_DO_AZULEJO } from '../../render/azulejo';
import { desgastar, iluminarPorMapa } from '../../render/desgaste';
import { LUZ_DA_HORA } from '../../render/hora';
import { criarMapaDeLuz } from '../../render/fluorescente';
import { criarFolha } from '../../render/folha';
import { fosco } from '../../render/malhas';
import { reboco as massa } from '../../render/reboco';
import { ruido } from '../../render/ruido';
import { acabado } from '../../render/superficies';
import { CAIXAS_FIXAS, ESCADA, letraEm, LIMITES, MAPA, PE_DIREITO, QUADRADO, quadrados, RAIO_DO_PILAR, VAGAO, zonaDe, type Zona } from './layout';
import { AJUSTE_4, carpeteDoParquinho, ceuPintado, horizonte, METROS_DO_CARPETE, METROS_DO_CEU, METROS_DO_PISO, nuvensDeBaixo, pisoEncerado, type EspelhoDoPiso } from './materiais';
import type { Andar4 } from './regras';

const [COLUNAS, LINHAS] = [MAPA[0].length, MAPA.length];
const [X0, Z0] = [LIMITES.minX, LIMITES.minZ];
const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const cor = (hex: string): THREE.Color => new THREE.Color(hex);

const BRANCO = cor('#ffffff');
const PAREDE: Record<Zona, { rodape: THREE.Color; baixo: THREE.Color; alto: THREE.Color; faixa: THREE.Color; ate: number }> = {
  atrio: { rodape: cor('#4b3a2c'), baixo: cor('#a98f72'), alto: cor('#d9c9ab'), faixa: cor('#7a5f49'), ate: 1.05 },
  corredor: { rodape: cor('#4b3a2c'), baixo: cor('#a98f72'), alto: cor('#d4c5a8'), faixa: cor('#2f8580'), ate: 1.05 },
  loja: { rodape: cor('#50545a'), baixo: cor('#dcd8cc'), alto: cor('#e9e5d8'), faixa: cor('#c23b3b'), ate: 2.5 },
  parquinho: { rodape: cor('#2b1f4a'), baixo: cor('#5f69a3'), alto: cor('#a596bf'), faixa: cor('#e2b43a'), ate: 1.2 },
  estacao: { rodape: cor('#26313a'), baixo: cor('#5f8a86'), alto: cor('#c9d3cc'), faixa: cor('#274b57'), ate: 1.3 },
  gramado: { rodape: BRANCO, baixo: BRANCO, alto: BRANCO, faixa: BRANCO, ate: 1 },
};
const GESSO = cor('#d3d6e0');
/** Losangos claros e escuros do átrio, com uma cercadura verde em volta. */
const PLACAS = { clara: cor('#e9dcc4'), escura: cor('#c7ae8c'), verde: cor('#5f8f86') } as const;

type Tipo = 'globo' | 'painel' | 'ceu' | 'fraca' | 'vagao';
interface Lampada extends Vec2 { tipo: Tipo; forca: number; y: number }
const grade = (xs: readonly number[], zs: readonly number[], tipo: Tipo, forca: number, y: number): Lampada[] => xs.flatMap((x) => zs.map((z) => ({ x, z, tipo, forca, y })));
const LAMPADAS: readonly Lampada[] = [
  ...grade([-12, -4.5, 4.5, 12], [-5, 2, 9.5], 'globo', 1.05, 5.1),
  ...grade([-10, -3.4, 3.4, 10], [-25, -18.5, -12], 'ceu', 1.35, 7),
  ...grade([-29, -21], [-12], 'painel', 0.8, PE_DIREITO.corredor),
  ...grade([-28, -17], [20], 'painel', 0.62, PE_DIREITO.corredor),
  ...grade([-5, 1], [20.5], 'painel', 0.95, PE_DIREITO.corredor),
  ...grade([9, 13.4], [18, 22.4], 'painel', 1.25, PE_DIREITO.loja),
  ...grade([21], [-24, -16, -8, 0, 8], 'painel', 0.85, PE_DIREITO.estacao),
  { x: 21, z: 12.6, tipo: 'painel', forca: 0.4, y: PE_DIREITO.estacao },
  ...grade([26], [-17, -9, -1], 'vagao', 0.8, VAGAO.teto),
  ...grade([-29.5, -21], [-4, 7.6], 'fraca', 1, PE_DIREITO.parquinho),
];
const COM_VIDRO = LAMPADAS.flatMap((l, i) => (l.tipo === 'ceu' ? [] : [i]));
const GLOBOS = COM_VIDRO.filter((i) => LAMPADAS[i]!.tipo === 'globo');
const CHAPAS = COM_VIDRO.filter((i) => LAMPADAS[i]!.tipo !== 'globo');

function abertoParaLuz(x: number, z: number): boolean {
  const [c, l] = [Math.floor((x - X0) / QUADRADO), Math.floor((z - Z0) / QUADRADO)];
  const letra = letraEm(c, l);
  if ('#vj'.includes(letra)) return false;
  if (letra !== 'P') return true;
  return Math.hypot(x - (X0 + (c + 0.5) * QUADRADO), z - (Z0 + (l + 0.5) * QUADRADO)) > RAIO_DO_PILAR - 0.02;
}

/** Sombra de contato (abaixo de 0,5) junto do que encosta no chão e encardido (acima) onde se pisa. */
function usoDoChao(): (x: number, z: number) => number {
  const encosta = CAIXAS_FIXAS.filter((c) => c.maxX < 100 && c.altura >= 0.4 && c.altura !== 1);
  const n = 128;
  const sujo = ruido(n, 14, 14, 441);
  return (x, z) => {
    let perto = 1.2;
    for (const c of encosta) {
      const [dx, dz] = [Math.max(c.minX - x, 0, x - c.maxX), Math.max(c.minZ - z, 0, z - c.maxZ)];
      if (dx < perto && dz < perto) perto = Math.min(perto, Math.hypot(dx, dz));
    }
    const mancha = sujo[(Math.floor((z - Z0) * 1.8) % n) * n + (Math.floor((x - X0) * 1.8) % n)]!;
    return 0.5 - 0.42 * Math.exp(-perto * 3.4) + 0.34 * Math.max(0, mancha - 0.45) * Math.min(1, perto);
  };
}

const VAZIO = 'ntL';
const FECHADO = '#v';

function erguer() {
  const [reboco, azul, painel, piso, carpete, grama, ceu, borda, forro] = [
    criarFolha(1.5), criarFolha(METROS_DO_AZULEJO), criarFolha(28, 7), criarFolha(METROS_DO_PISO),
    criarFolha(METROS_DO_CARPETE), criarFolha(2.6), criarFolha(METROS_DO_CEU), criarFolha(METROS_DO_AZULEJO), criarFolha(1.2),
  ];
  for (let l = 0; l < LINHAS; l++) {
    for (let c = 0; c < COLUNAS; c++) {
      const letra = letraEm(c, l);
      if ('#vjntL'.includes(letra)) continue;
      const [x0, z0] = [X0 + c * QUADRADO, Z0 + l * QUADRADO];
      const [x1, z1] = [x0 + QUADRADO, z0 + QUADRADO];
      const zona = zonaDe({ x: x0 + 1, z: z0 + 1 });
      const alto = PE_DIREITO[zona];
      if (zona === 'gramado') grama.chao(x0, z0, x1, z1, 0, BRANCO);
      else if (zona === 'parquinho') carpete.chao(x0, z0, x1, z1, 0, BRANCO);
      else if (zona === 'estacao') {
        azul.chao(x0, z0, x1, z1, 0, cor('#7c8886'));
        // Piso tátil amarelo, na beira de onde não se deve passar.
        if (c === 28) borda.chao(x1 - 0.75, z0, x1 - 0.3, z1, 0.004, cor('#d8a92c'));
      } else if (zona === 'loja') piso.chao(x0, z0, x1, z1, 0, cor('#e6e2d6'));
      else {
        // Quatro placas por quadrado: o desenho do átrio e a cercadura.
        for (let i = 0; i < 4; i++) {
          const [px, pz] = [x0 + (i % 2), z0 + (i >> 1)];
          const beira = zona === 'atrio' && (px === -15 || px === 14 || pz === -7 || pz === 12);
          piso.chao(px, pz, px + 1, pz + 1, 0, beira ? PLACAS.verde : (Math.floor(px / 2) + Math.floor(pz / 2)) % 2 ? PLACAS.escura : PLACAS.clara);
        }
      }
      if (alto === 7) ceu.teto(x0, z0, x1, z1, 7, BRANCO);
      else forro.teto(x0, z0, x1, z1, alto, zona === 'parquinho' ? cor('#77709a') : GESSO);

      const parede = zona === 'estacao' ? azul : zona === 'gramado' ? painel : reboco;
      const p = PAREDE[zona];
      for (const [dx, dz] of LADOS) {
        const plano = dx > 0 ? x1 : dx < 0 ? x0 : dz > 0 ? z1 : z0;
        const [de, ate] = dx ? [z0, z1] : [x0, x1];
        const outra = letraEm(c + dx, l + dz);
        const face = (y0: number, y1: number, tom: THREE.Color): void => parede.parede(-dx, -dz, plano, de, ate, y0, y1, tom);
        if (FECHADO.includes(outra)) {
          if (zona === 'gramado') {
            face(0, 7, BRANCO);
            continue;
          }
          face(0, 0.14, p.rodape);
          face(0.14, p.ate, p.baixo);
          face(p.ate, p.ate + 0.09, p.faixa);
          if (zona !== 'atrio') {
            face(p.ate + 0.09, alto, p.alto);
            continue;
          }
          // Mezanino fingido: beiral, fileira de vidros escuros e parede até o céu.
          face(1.14, 3.5, p.alto);
          face(3.5, 3.95, p.baixo);
          face(3.95, 4.5, p.alto);
          face(4.5, 6, cor('#1d2226'));
          face(6, 7, p.alto);
        } else if (outra === 'j') {
          face(0, 0.9, p.baixo);
          face(2.7, alto, p.alto);
        } else if (VAZIO.includes(outra)) {
          borda.parede(dx, dz, plano, de, ate, -1.4, 0, cor('#4c5552'));
        } else {
          const vizinho = PE_DIREITO[zonaDe({ x: x0 + 1 + dx * 2, z: z0 + 1 + dz * 2 })];
          if (vizinho < alto) face(vizinho, alto, zona === 'gramado' ? BRANCO : p.alto);
        }
      }
    }
  }
  // Testeira da cobertura da plataforma e o forro por cima da linha.
  reboco.parede(1, 0, VAGAO.x0, Z0 + 2, 14, PE_DIREITO.estacao, PE_DIREITO.estacao + 0.6, cor('#5b6664'));
  // Vão da janela da cidade.
  reboco.chao(-32, -16, -18, -14, 0.9, cor('#8f7d62'));
  reboco.teto(-32, -16, -18, -14, 2.7, GESSO);
  reboco.parede(1, 0, -32, -16, -14, 0.9, 2.7, GESSO);
  reboco.parede(-1, 0, -18, -16, -14, 0.9, 2.7, GESSO);
  // Escada do muro: degraus brancos e a porta que não devia estar lá.
  const { x0, x1, x2, z0, z1, topo, degraus } = ESCADA;
  const cal = cor('#e4ded0');
  for (let i = 0; i < degraus; i++) {
    const fundo = (x1 - x0) / degraus;
    reboco.bloco(x0 + i * fundo, 0, z0, x0 + (i + 1) * fundo, ((i + 0.75) * topo) / degraus, z1, cal, i % 2 ? cal : cor('#cfc8b6'));
  }
  reboco.bloco(x1, 0, z0, x2, topo, z1, cal);
  return { forro, reboco, azul, painel, piso, carpete, grama, ceu, borda };
}

function pilares(material: THREE.Material): THREE.InstancedMesh[] {
  const onde = quadrados('P').map((q) => q.centro);
  const lugar = new THREE.Matrix4();
  const coluna = new THREE.LatheGeometry([[0.6, 0], [0.7, 0], [0.7, 0.28], [0.62, 0.34], [0.61, 1.08], [0.64, 1.1], [0.64, 1.18], [RAIO_DO_PILAR, 1.2], [RAIO_DO_PILAR, 1.21], [RAIO_DO_PILAR, 6.3], [0.66, 6.32], [0.84, 6.8], [0.84, 7]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
  return [coluna].map((g) => {
    const p = g.getAttribute('position');
    const tons = new Float32Array(p.count * 3);
    const [claro, escuro] = [cor('#d8cbb2'), cor('#6f9189')];
    for (let i = 0; i < p.count; i++) (p.getY(i) < 1.205 ? escuro : claro).toArray(tons, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(tons, 3));
    const m = new THREE.InstancedMesh(g, material, onde.length);
    onde.forEach((c, i) => m.setMatrixAt(i, lugar.makeTranslation(c.x, 0, c.z)));
    return m;
  });
}

/** O lado de fora da estação: amanhecer que não anda e um mar de nuvens lá embaixo. */
function ceuDeFora() {
  const g = new THREE.SphereGeometry(58, 32, 20);
  const p = g.getAttribute('position');
  const cores = new Float32Array(p.count * 3);
  const [chao, meio, alto] = [cor('#f2c9a4'), cor('#a9c3dc'), cor('#3c6ba3')];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / 58;
    c.copy(chao).lerp(meio, Math.min(1, Math.max(0, h * 4 + 0.15))).lerp(alto, Math.min(1, Math.max(0, h * 1.3 - 0.15))).toArray(cores, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  const cupula = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  cupula.position.set(26, -3, -8);
  cupula.renderOrder = -2;
  const textura = nuvensDeBaixo();
  textura.repeat.set(5, 5);
  const disco = new THREE.RingGeometry(0.1, 57, 40, 6).rotateX(-Math.PI / 2);
  const q = disco.getAttribute('position');
  const tons = new Float32Array(q.count * 3);
  for (let i = 0; i < q.count; i++) c.set('#ffffff').lerp(cor('#f4cba6'), (Math.hypot(q.getX(i), q.getZ(i)) / 57) ** 1.6).toArray(tons, i * 3);
  disco.setAttribute('color', new THREE.BufferAttribute(tons, 3));
  const nuvens = new THREE.Mesh(disco, new THREE.MeshBasicMaterial({ map: textura, vertexColors: true, fog: false }));
  nuvens.position.set(26, -7, -8);
  nuvens.renderOrder = -1;
  return { malhas: [cupula, nuvens], andar: (tempo: number): void => void textura.offset.set(tempo * 0.004, tempo * 0.0017) };
}

const PERTO_DELE = 8;
/** Força geral das lâmpadas com a luz caída: escuro, mas nunca preto. */
const PENUMBRA = 0.13;

export function* criarArquitetura() {
  const grupo = new THREE.Group();
  const folhas = erguer();
  yield;
  const mapa = yield* criarMapaDeLuz({ min: X0, lado: COLUNAS * QUADRADO, porMetro: 3, aberto: abertoParaLuz, claraboia: [0, 0, 0, 0], usoFechado: 0.1 }, LAMPADAS, usoDoChao());
  yield;
  const { luz } = mapa;
  const mapaDoCeu = ceuPintado();
  yield;
  const espelho: EspelhoDoPiso = { brilho: { value: 1 }, ele: { value: new THREE.Vector3() } };
  const pintura = new THREE.MeshBasicMaterial({ map: mapaDoCeu });
  const cal = iluminarPorMapa(desgastar(massa({ vertexColors: true }), { sujeira: 0.55 }), luz, AJUSTE_4);
  const placas = iluminarPorMapa(desgastar(acabado('forro', { vertexColors: true }), { goteira: 0.3 }), luz, AJUSTE_4);
  // Presa a um material, a textura do mapa é liberada junto com a cena.
  Object.assign(cal, { mapaDaLuz: luz.mapaDaLuz.value });
  const lustro = iluminarPorMapa(desgastar(fosco('#ffffff', { vertexColors: true, roughness: 0.42 }), { sujeira: 0.4, polido: true }), luz, { ...AJUSTE_4, frente: 0.75 });
  const encerado = pisoEncerado(luz, mapaDoCeu, espelho);
  yield;
  const horizontes = horizonte();
  const paredeDoCampo = iluminarPorMapa(new THREE.MeshStandardMaterial({ map: horizontes, roughness: 0.95 }), luz, AJUSTE_4);
  const tapete = iluminarPorMapa(new THREE.MeshStandardMaterial({ map: carpeteDoParquinho(), roughness: 1 }), luz, AJUSTE_4);
  const relva = iluminarPorMapa(desgastar(acabado('grama', { color: '#b39d84' }), { gramado: 'mundo' }), luz, AJUSTE_4);
  const ladrilho = iluminarPorMapa(azulejo({ envMapIntensity: 0.4 }), luz, AJUSTE_4);
  yield;
  const pecas: [ReturnType<typeof criarFolha>, THREE.Material][] = [
    [folhas.reboco, cal], [folhas.forro, placas], [folhas.azul, ladrilho], [folhas.borda, ladrilho], [folhas.painel, paredeDoCampo],
    [folhas.piso, encerado], [folhas.carpete, tapete], [folhas.grama, relva], [folhas.ceu, pintura],
  ];
  grupo.add(...pecas.map(([f, m]) => new THREE.Mesh(f.geometria(), m)), ...pilares(lustro));
  yield;

  // Lâmpadas: globos de vidro no átrio e chapas nas partes baixas.
  const lugar = new THREE.Matrix4();
  const globos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.27, 20, 14), new THREE.MeshBasicMaterial(), GLOBOS.length);
  const hastes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.016, 0.016, 1.7, 6).translate(0, 1.1, 0), fosco('#6e6045', { roughness: 0.4 }), GLOBOS.length);
  GLOBOS.forEach((k, i) => {
    const l = LAMPADAS[k]!;
    lugar.makeTranslation(l.x, l.y, l.z);
    globos.setMatrixAt(i, lugar);
    hastes.setMatrixAt(i, lugar);
  });
  const chapas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.2, 0.6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial(), CHAPAS.length);
  const aros = new THREE.InstancedMesh(new THREE.BoxGeometry(1.32, 0.05, 0.72), fosco('#b9b4a6', { roughness: 0.4 }), CHAPAS.length);
  CHAPAS.forEach((k, i) => {
    const l = LAMPADAS[k]!;
    aros.setMatrixAt(i, lugar.makeTranslation(l.x, l.y - 0.015, l.z));
    chapas.setMatrixAt(i, lugar.makeTranslation(l.x, l.y - 0.045, l.z));
  });
  const branco = new THREE.Color(1, 1, 1);
  GLOBOS.forEach((_, i) => globos.setColorAt(i, branco));
  CHAPAS.forEach((_, i) => chapas.setColorAt(i, branco));
  // Fio de neon na altura do mezanino.
  const neon = criarFolha(1);
  for (const [nx, nz, plano, de, ate] of [[1, 0, -15.97, -8, 14], [-1, 0, 15.97, -8, 14], [0, 1, -7.97, -16, 16], [0, -1, 13.97, -16, 16]] as const) neon.parede(nx, nz, plano, de, ate, 3.71, 3.79, BRANCO);
  const gas = new THREE.MeshBasicMaterial({ color: '#4fe0d2' });
  const fora = ceuDeFora();
  grupo.add(globos, hastes, chapas, aros, new THREE.Mesh(neon.geometria(), gas), ...fora.malhas);

  // Fora do grupo: esconder o shopping não pode mudar a conta de luzes da cena.
  const ambiente = new THREE.HemisphereLight('#fff2dc', '#9c8f7a', 0.6);
  const perto = new THREE.PointLight('#fff0d4', 0, 9, 2);
  const brilhos = new Float32Array(LAMPADAS.length).fill(1);
  const tinta = new THREE.Color();
  let primeira = true;
  let geral = 1;
  let luzAqui = 0.5;
  let susto: Vec2 | null = null;

  function acender(andar: Andar4, tempo: number): void {
    const { modo, pos } = andar.entidade;
    // Falhando, a luz balança uma vez e pouco por segundo; caída, sobra uma penumbra.
    geral = susto || andar.apagado > 0 ? PENUMBRA : andar.falhando ? 0.72 + 0.2 * Math.sign(Math.sin(tempo * 8)) : 1;
    const ele = modo === 'ausente' || modo === 'vencida' ? null : pos;
    LAMPADAS.forEach((l, i) => {
      const some = ele ? 1 - Math.round(Math.max(0, 1 - dist(l, ele) / PERTO_DELE) * 3) * 0.16 : 1;
      const alvo = l.forca * geral * some;
      const falta = alvo - brilhos[i]!;
      const passo = geral < 0.5 || falta > 0.4 ? 0.2 : 0.06;
      brilhos[i] = primeira || Math.abs(falta) <= passo ? alvo : brilhos[i]! + Math.sign(falta) * passo;
    });
    primeira = false;
    susto = null;
    if (!mapa.compor(brilhos)) return;
    GLOBOS.forEach((k, i) => globos.setColorAt(i, tinta.setRGB(1.5, 1.28, 0.95).multiplyScalar(0.05 + brilhos[k]!)));
    CHAPAS.forEach((k, i) => chapas.setColorAt(i, tinta.setRGB(1.45, 1.4, 1.26).multiplyScalar(0.05 + brilhos[k]!)));
    globos.instanceColor!.needsUpdate = chapas.instanceColor!.needsUpdate = true;
    const ceu = brilhos[13]! / 1.35;
    const tom = LUZ_DA_HORA.tomDaHora.value;
    for (const m of fora.malhas) (m.material as THREE.MeshBasicMaterial).color.setRGB(tom.x * tom.x, tom.y * tom.y, tom.z * tom.z);
    pintura.color.setRGB(tom.x ** 3, tom.y ** 3, tom.z ** 2.6).multiplyScalar(0.06 + 0.86 * ceu);
    espelho.brilho.value = 0.06 + 0.94 * ceu;
    gas.color.set('#4fe0d2').multiplyScalar(0.15 + 1.1 * ceu);
  }

  return {
    grupo,
    luzes: [ambiente, perto] as const,
    luz,
    espelho,
    luzNoJogador: () => luzAqui,
    assustar: (onde: Vec2): void => void (susto = { x: onde.x, z: onde.z }),
    atualizar(dt: number, tempo: number, andar: Andar4): void {
      const { x, z } = andar.jogador.pos;
      const fundos = x > 100;
      grupo.visible = !fundos;
      acender(andar, tempo);
      fora.andar(tempo);
      const alvo = fundos ? 1 : mapa.luzEm(x, z);
      luzAqui += (alvo - luzAqui) * Math.min(1, dt * 6);
      ambiente.intensity = fundos ? 0.9 : 0.08 + 0.42 * Math.min(1, luzAqui);
      let [melhor, menor] = [-1, 40];
      COM_VIDRO.forEach((k) => {
        const d = (LAMPADAS[k]!.x - x) ** 2 + (LAMPADAS[k]!.z - z) ** 2;
        if (d < menor) [melhor, menor] = [k, d];
      });
      const l = LAMPADAS[melhor];
      const certa = l && perto.position.x === l.x && perto.position.z === l.z;
      perto.intensity += ((certa ? 2 * brilhos[melhor]! : 0) - perto.intensity) * Math.min(1, dt * 7);
      if (l && !certa && perto.intensity < 0.05) perto.position.set(l.x, Math.min(3.6, l.y - 0.4), l.z);
    },
  };
}
