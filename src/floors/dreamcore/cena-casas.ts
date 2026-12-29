import * as THREE from 'three';
import { criarRng } from '../../core/rng';
import type { Vec2 } from '../../core/math';
import { bloco, fosco, malha } from '../../render/malhas';
import { criarObra, type Balde, type Canto } from '../../render/obra';
import { portaDeMadeira } from '../../render/fluorescente';
import { desenho, escrita, textura } from '../../render/texturas';
import { achatar, criarMarcas, materialDasMarcas } from '../salazero/cena';
import { CASAS, dentroDe, ladoDaJanelaAberta, MEIA_LARGURA, MEIO_FUNDO, MOVEIS, PAREDE, VAO, type Casa, type Movel, type Tema } from './casas';
import { MONTAR, type Paleta } from './cena-moveis';
import { PONTOS } from './layout';
import type { Andar1 } from './regras';

const ALTURA = 3;
const BRANCO = '#fdf8f2';

type Obra = ReturnType<typeof criarObra>;

/** `casca`: o que se vê da rua. `recheio`: o que só importa de perto. */
interface Obras {
  casca: Obra;
  recheio: Obra;
}

interface Ambiente extends Paleta {
  parede: string;
  piso: string;
  tapete: string;
}

const AMBIENTES: Record<Tema, Ambiente> = {
  sala: { parede: '#f0cbdc', piso: '#b98a63', tapete: '#b8506a', madeira: '#8a5a3c', tecido: '#7a5fa8', detalhe: '#f2c14e' },
  quarto: { parede: '#cadcf8', piso: '#c49a73', tapete: '#5d6fa8', madeira: '#9a6b45', tecido: '#4f74c0', detalhe: '#f08a9c' },
  cozinha: { parede: '#fae8a8', piso: '#d8c4a0', tapete: '#c96f4a', madeira: '#a5714a', tecido: '#63a79a', detalhe: '#e86a5a' },
  brinquedos: { parede: '#d0f0c8', piso: '#caa27c', tapete: '#6b9fd6', madeira: '#b5835a', tecido: '#f08a4b', detalhe: '#5b8fd6' },
  musica: { parede: '#ddc8f2', piso: '#8f6248', tapete: '#5a3f7a', madeira: '#5a3a2a', tecido: '#8c3f6b', detalhe: '#e2c04f' },
  estudo: { parede: '#f6d6ae', piso: '#9a6c4a', tapete: '#8a3f46', madeira: '#6b4630', tecido: '#3f7f6a', detalhe: '#c2503c' },
};

/** Abertura na parede, em coordenadas ao longo dela. */
interface Vao {
  em: number;
  largura: number;
  base: number;
  topo: number;
}

interface Parede {
  /** Canto local: x ao longo da parede, +z para fora, z = 0 na face externa. */
  c: Canto;
  /** O mesmo canto na obra do recheio, que some quando a casa está longe. */
  recheio: Canto;
  comprimento: number;
  espessura: number;
}

function paredeComVaos({ c, comprimento, espessura }: Parede, vaos: readonly Vao[], fora: string, dentro: string): void {
  const meia = espessura / 2;
  const trecho = (de: number, ate: number, base: number, topo: number) => {
    if (ate - de < 0.01 || topo - base < 0.01) return;
    const [x, y] = [(de + ate) / 2, (base + topo) / 2];
    c.caixa(ate - de, topo - base, meia, fora, x, y, -meia / 2, 'fachada');
    c.caixa(ate - de, topo - base, meia, dentro, x, y, -meia * 1.5, 'parede');
  };
  let cursor = -comprimento / 2;
  for (const vao of [...vaos].sort((a, b) => a.em - b.em)) {
    const [de, ate] = [vao.em - vao.largura / 2, vao.em + vao.largura / 2];
    trecho(cursor, de, 0, ALTURA);
    trecho(de, ate, 0, vao.base);
    trecho(de, ate, vao.topo, ALTURA);
    cursor = ate;
  }
  trecho(cursor, comprimento / 2, 0, ALTURA);
}

interface Janela {
  vao: Vao;
  moldura?: string;
  venezianas: string;
  cortina: string;
  vidro: boolean;
  aberta?: boolean;
}

function janela({ c, recheio, espessura }: Parede, { vao, venezianas, cortina, vidro, aberta = false }: Janela): void {
  const { em, largura, base, topo } = vao;
  const [meio, alto, fundo] = [(base + topo) / 2, topo - base, espessura + 0.06];
  const z = -espessura / 2;
  for (const y of [base, topo]) c.caixa(largura + 0.14, 0.08, fundo, BRANCO, em, y, z);
  for (const lado of [-1, 1]) c.caixa(0.08, alto, fundo, BRANCO, em + (lado * largura) / 2, meio, z);
  if (aberta) {
    // Guilhotina levantada e emperrada: o vão de baixo fica livre.
    for (const dz of [-0.03, 0.03]) {
      for (const dy of [-0.13, 0.13]) c.caixa(largura - 0.06, 0.045, 0.04, BRANCO, em, topo - 0.18 + dy, z + dz);
      c.caixa(largura - 0.1, 0.22, 0.014, '#bfe3ff', em, topo - 0.18, z + dz, 'vidro');
    }
  } else {
    c.caixa(0.05, alto, 0.05, BRANCO, em, meio, z);
    c.caixa(largura, 0.05, 0.05, BRANCO, em, meio, z);
  }
  if (vidro) c.caixa(largura, alto, 0.02, '#bfe3ff', em, meio, z, 'vidro');
  c.caixa(largura + 0.3, 0.07, 0.18, BRANCO, em, base - 0.05, 0.06);
  for (const lado of [-1, 1]) {
    const x = em + lado * (largura / 2 + 0.24);
    c.caixa(0.34, alto + 0.08, 0.06, venezianas, x, meio, 0.035);
    for (let i = 1; i < 5; i++) c.caixa(0.28, 0.03, 0.02, BRANCO, x, base + (alto * i) / 5, 0.075);
    // Cortinas presas do lado de dentro.
    recheio.caixa(0.24, alto + 0.34, 0.08, cortina, em + lado * (largura / 2 + 0.04), meio - 0.06, -espessura - 0.06);
  }
  recheio.cil(0.018, 0.018, largura + 0.5, '#8a6a4a', em, topo + 0.14, -espessura - 0.08, 'liso', [0, 0, Math.PI / 2]);
}

interface Telhado {
  largura: number;
  fundo: number;
  cor: string;
  oitao: string;
}

/** Duas águas com a empena virada para a porta, como num desenho de criança. */
function telhado(c: Canto, { largura, fundo, cor, oitao }: Telhado): void {
  const altura = 2.1;
  const beiral = 0.5;
  const meia = largura / 2 + beiral;
  const angulo = Math.atan(altura / (largura / 2));
  const cumeeira = ALTURA + altura + 0.06;
  for (const lado of [-1, 1]) {
    c.caixa(meia / Math.cos(angulo), 0.14, fundo + beiral * 2, cor, (lado * meia) / 2, cumeeira - (meia / 2) * Math.tan(angulo), 0, 'telha', [0, 0, -lado * angulo]);
  }
  c.caixa(0.22, 0.14, fundo + beiral * 2 + 0.06, BRANCO, 0, cumeeira + 0.08, 0);
  const triangulo = new THREE.Shape();
  triangulo.moveTo(-largura / 2, 0);
  triangulo.lineTo(largura / 2, 0);
  triangulo.lineTo(0, altura);
  for (const z of [fundo / 2 - PAREDE, -fundo / 2]) {
    c.peca(new THREE.ExtrudeGeometry(triangulo, { depth: PAREDE, bevelEnabled: false }), oitao, 0, ALTURA, z, 'fachada');
  }
  const olhoDoSotao = ALTURA + altura * 0.4;
  c.cil(0.42, 0.42, 0.08, BRANCO, 0, olhoDoSotao, fundo / 2, 'liso', [Math.PI / 2, 0, 0]);
  c.cil(0.31, 0.31, 0.1, '#2b3358', 0, olhoDoSotao, fundo / 2, 'liso', [Math.PI / 2, 0, 0]);
  c.caixa(0.62, 0.05, 0.05, BRANCO, 0, olhoDoSotao, fundo / 2 + 0.06);
  c.caixa(0.05, 0.62, 0.05, BRANCO, 0, olhoDoSotao, fundo / 2 + 0.06);
  c.caixa(0.62, 1.5, 0.62, '#9c6250', largura * 0.26, ALTURA + 1.55, -fundo * 0.2, 'casca');
  c.caixa(0.78, 0.14, 0.78, '#8a4436', largura * 0.26, ALTURA + 2.34, -fundo * 0.2);
  c.caixa(largura - 0.1, 0.12, fundo - 0.1, '#fffaf2', 0, ALTURA + 0.06, 0);
}

/** Detalhes de fora: cantoneiras, rodapé, varanda, toldo e lanterna. */
function fachada(c: Canto, largura: number, fundo: number, vaoDaPorta: number, corToldo: string): void {
  const frente = fundo / 2;
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) c.caixa(0.22, ALTURA, 0.22, BRANCO, (x * (largura - 0.12)) / 2, ALTURA / 2, (z * (fundo - 0.12)) / 2);
  }
  const rodape = '#8a8078';
  c.caixa(largura + 0.12, 0.26, 0.1, rodape, 0, 0.13, -frente - 0.02);
  for (const lado of [-1, 1]) {
    c.caixa(0.1, 0.26, fundo, rodape, lado * (largura / 2 + 0.02), 0.13, 0);
    const trecho = (largura - vaoDaPorta) / 2;
    c.caixa(trecho, 0.26, 0.1, rodape, lado * (vaoDaPorta / 2 + trecho / 2), 0.13, frente + 0.02);
    c.caixa(0.1, 0.1, 0.62, BRANCO, lado * (vaoDaPorta / 2 + 0.22), 2.42, frente + 0.24, 'liso', [-0.7, 0, 0]);
  }
  c.caixa(vaoDaPorta + 1.1, 0.04, 1.3, '#d8b08a', 0, 0.02, frente + 0.66, 'piso');
  c.caixa(vaoDaPorta - 0.2, 0.02, 0.5, '#a5574f', 0, 0.05, frente + 0.42);
  c.caixa(vaoDaPorta + 0.9, 0.09, 1.05, corToldo, 0, 2.62, frente + 0.46, 'telha', [0.24, 0, 0]);
  const lanterna = vaoDaPorta / 2 + 0.3;
  c.caixa(0.16, 0.22, 0.12, '#ffd98a', lanterna, 1.95, frente + 0.1, 'brilho');
  c.caixa(0.22, 0.05, 0.18, '#3a3440', lanterna, 2.09, frente + 0.1);
}

function floreira(c: Canto, x: number, z: number, rng: () => number): void {
  c.caixa(1.45, 0.22, 0.26, '#9a6248', x, 0.78, z);
  for (let i = 0; i < 9; i++) {
    const px = x - 0.62 + i * 0.155;
    // Poucos lados: são 324 bolinhas na vila, vistas de longe.
    c.peca(new THREE.SphereGeometry(0.07, 7, 5), '#5da85a', px, 0.92, z);
    c.bola(0.05, ['#ff7a8a', '#ffd34e', '#ffffff', '#c58cf0'][Math.floor(rng() * 4)]!, px, 0.99 + rng() * 0.07, z + rng() * 0.06);
  }
}

/** Para que lado o móvel olha: sempre para o meio da sala. */
function giroDe(m: Movel, todos: readonly Movel[]): number {
  if (m.tipo === 'cama' || m.tipo === 'cavalinho') return 0;
  if (m.tipo === 'cadeira') {
    const mesa = todos.find((o) => o.tipo === 'mesa' || o.tipo === 'escrivaninha');
    if (mesa) return Math.round(Math.atan2(mesa.x - m.x, mesa.z - m.z) / (Math.PI / 2)) * (Math.PI / 2);
  }
  if (m.z <= -2.5) return 0;
  if (m.z >= 2.3 && m.l > m.p) return Math.PI;
  return m.x < 0 ? Math.PI / 2 : -Math.PI / 2;
}

/** A janela lateral vai onde nenhum móvel alto a esconde. */
function lugarLivre(tema: Tema, lado: number, candidatos: readonly number[]): number | null {
  const altos = MOVEIS[tema].filter((m) => m.altura > 1.2 && Math.sign(m.x) === lado && Math.abs(m.x) > 2.5);
  return candidatos.find((z) => altos.every((m) => Math.abs(m.z - z) > m.p / 2 + 0.75)) ?? null;
}

function quadro(c: Canto, x: number, z: number, y: number, paraDireita: boolean, cor: string): void {
  const d = paraDireita ? 1 : -1;
  c.caixa(0.05, 0.62, 0.82, '#8a6a3c', x, y, z);
  c.caixa(0.02, 0.5, 0.7, '#fbf3e2', x + d * 0.03, y, z);
  c.caixa(0.02, 0.2, 0.3, cor, x + d * 0.042, y - 0.04, z);
  c.caixa(0.02, 0.14, 0.14, '#ffd34e', x + d * 0.042, y + 0.13, z - 0.18);
}

interface Medidas {
  largura: number;
  fundo: number;
  espessura: number;
  vaoDaPorta: number;
}

function relogio(c: Canto, z: number): void {
  c.cil(0.24, 0.24, 0.06, '#8a6a3c', 0, 2.62, z, 'liso', [Math.PI / 2, 0, 0]);
  c.cil(0.2, 0.2, 0.07, BRANCO, 0, 2.62, z, 'liso', [Math.PI / 2, 0, 0]);
  c.caixa(0.025, 0.14, 0.02, '#22202c', 0, 2.68, z - 0.045);
  c.caixa(0.1, 0.025, 0.02, '#22202c', 0.04, 2.62, z - 0.045);
}

function interior(c: Canto, ambiente: Ambiente, { largura, fundo, espessura, vaoDaPorta }: Medidas): void {
  const [il, ip] = [largura - espessura * 2, fundo - espessura * 2];
  for (const lado of [-1, 1]) {
    c.caixa(0.05, 0.16, ip, BRANCO, lado * (il / 2 - 0.025), 0.14, 0);
    c.caixa(0.08, 0.1, ip, BRANCO, lado * (il / 2 - 0.04), ALTURA - 0.05, 0);
  }
  c.caixa(il, 0.16, 0.05, BRANCO, 0, 0.14, -ip / 2 + 0.025);
  const aoLado = (il - vaoDaPorta) / 2 - 0.05;
  for (const lado of [-1, 1]) c.caixa(aoLado, 0.16, 0.05, BRANCO, lado * (il - aoLado) / 2, 0.14, ip / 2 - 0.025);
  for (const z of [-ip / 3, 0, ip / 3]) c.caixa(il, 0.12, 0.18, ambiente.madeira, 0, ALTURA - 0.06, z, 'madeira');
  c.caixa(3.5, 0.012, 2.9, ambiente.detalhe, 0, 0.064, 0.2, 'estofado');
  c.caixa(3.1, 0.014, 2.5, ambiente.tapete, 0, 0.07, 0.2, 'estofado');
  c.caixa(1.4, 0.016, 1.1, ambiente.parede, 0, 0.074, 0.2, 'estofado', [0, Math.PI / 4, 0]);
  c.cil(0.012, 0.012, 0.42, '#3a3440', 0, ALTURA - 0.3, 0);
  c.cil(0.1, 0.3, 0.24, '#e8b36a', 0, ALTURA - 0.6, 0, 'brilho');
  relogio(c, ip / 2 - 0.04);
}

/** Madeira ganha veio e tecido ganha trama, sem cada móvel precisar pedir. */
export function comMaterialDeVerdade(c: Canto, { madeira: pau, tecido: pano }: Paleta): Canto {
  const balde = (cor: THREE.ColorRepresentation, pedido?: Balde): Balde | undefined =>
    pedido ?? (cor === pau ? 'madeira' : cor === pano ? 'estofado' : undefined);
  return {
    peca: (g, cor, x, y, z, b, giro) => c.peca(g, cor, x, y, z, balde(cor, b), giro),
    caixa: (l, a, p, cor, x, y, z, b, giro) => c.caixa(l, a, p, cor, x, y, z, balde(cor, b), giro),
    cil: (r1, r2, a, cor, x, y, z, b, giro) => c.cil(r1, r2, a, cor, x, y, z, balde(cor, b), giro),
    bola: (r, cor, x, y, z, b) => c.bola(r, cor, x, y, z, balde(cor, b)),
  };
}

function moveis(obra: Obra, casa: Casa, ambiente: Ambiente, rng: () => number): void {
  const todos = MOVEIS[casa.tema];
  for (const m of todos) {
    const giro = giroDe(m, todos);
    const deLado = Math.abs(Math.sin(giro)) > 0.5;
    const canto = obra.em(casa.centro.x + m.x, casa.centro.z + m.z, giro, 0.05);
    MONTAR[m.tipo](comMaterialDeVerdade(canto, ambiente), deLado ? m.p : m.l, deLado ? m.l : m.p, ambiente, rng);
  }
}

/** As quatro paredes como cantos locais, com +z apontando para fora. */
function paredes({ casca, recheio }: Obras, c: Vec2, largura: number, fundo: number, espessura: number) {
  const [mx, mz] = [largura / 2, fundo / 2];
  const nova = (x: number, z: number, giro: number, comprimento: number): Parede => ({
    c: casca.em(x, z, giro),
    recheio: recheio.em(x, z, giro),
    comprimento,
    espessura,
  });
  return {
    frente: nova(c.x, c.z + mz, 0, largura),
    tras: nova(c.x, c.z - mz, Math.PI, largura),
    // Na direita, x local = -z do mundo; na esquerda, x local = +z.
    direita: nova(c.x + mx, c.z, Math.PI / 2, fundo - espessura * 2),
    esquerda: nova(c.x - mx, c.z, -Math.PI / 2, fundo - espessura * 2),
  };
}

/** Rumo dos raios do sol por metro de descida; o sol da cena vem de (30, 27, 20). */
const SOL = { x: -30 / 27, z: -20 / 27 };

type Ponto = readonly [number, number, number];

/** Sujeira e luz de janela de uma casa, em dois desenhos sem conta de luz. */
function criarDetalhes(centro: Vec2, medidas: Medidas) {
  const [il, ip] = [medidas.largura - medidas.espessura * 2, medidas.fundo - medidas.espessura * 2];
  const marcas = criarMarcas();
  const [posicoes, uvs, cores]: [number[], number[], number[]] = [[], [], []];
  const quente = new THREE.Color('#ffce8c');
  /** Quatro pontos na ordem do contorno e a força da luz em cada um. */
  const plano = (pontos: readonly [Ponto, Ponto, Ponto, Ponto], forcas: readonly [number, number, number, number]): void => {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [x, y, z] = pontos[i]!;
      posicoes.push(centro.x + x, y, centro.z + z);
      // O pó tem o mesmo tamanho em qualquer janela.
      uvs.push((x + z) * 0.6, y * 0.6 + (x - z) * 0.2);
      cores.push(quente.r * forcas[i]!, quente.g * forcas[i]!, quente.b * forcas[i]!);
    }
  };
  /** Onde o raio que sai deste ponto da janela para: no chão ou na parede da esquerda. */
  const chegada = ([x, y, z]: Ponto): { ponto: Ponto; onde: 'chao' | 'parede' } => {
    const ateChao = y - 0.095;
    const ateParede = (-il / 2 + 0.02 - x) / SOL.x;
    const desce = Math.min(ateChao, ateParede);
    return { ponto: [x + SOL.x * desce, y - desce, z + SOL.z * desce], onde: desce === ateChao ? 'chao' : 'parede' };
  };
  return {
    marcas,
    il,
    ip,
    /** Facho com poeira e o desenho da janela no chão; `em` corre ao longo da parede. */
    facho(parede: 'frente' | 'direita', { em, largura, base, topo }: Vao): void {
      const na = (ao: number, y: number): Ponto => (parede === 'frente' ? [ao, y, ip / 2] : [il / 2, y, ao]);
      const meia = largura / 2 - 0.05;
      for (const ao of [em - meia, em - meia * 0.33, em + meia * 0.33, em + meia]) {
        const [cima, baixo] = [na(ao, topo), na(ao, base)];
        plano([cima, baixo, chegada(baixo).ponto, chegada(cima).ponto], [0.13, 0.13, 0.02, 0.02]);
      }
      const meio = (base + topo) / 2;
      for (const [y0, y1] of [[base + 0.05, meio - 0.03], [meio + 0.03, topo - 0.05]] as const) {
        for (const [a, b] of [[em - meia, em - 0.03], [em + 0.03, em + meia]] as const) {
          const cantos = [na(a, y0), na(b, y0), na(b, y1), na(a, y1)].map(chegada);
          // Vidraça que cairia dobrada na quina não é desenhada.
          if (cantos.some((c) => c.onde !== cantos[0]!.onde)) continue;
          plano(cantos.map((c) => c.ponto) as [Ponto, Ponto, Ponto, Ponto], [0.3, 0.3, 0.22, 0.22]);
        }
      }
    },
    construir(sujeira: THREE.Material, luz: THREE.Material): { sujo: THREE.Mesh; claro: THREE.Mesh } {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
      const claro = new THREE.Mesh(g, luz);
      claro.renderOrder = 1;
      return { sujo: marcas.construir(sujeira), claro };
    },
    /** Marca numa parede da casa, em medidas a partir do centro dela. */
    naParede(marca: Parameters<typeof marcas.naParede>[0], lado: 'fundo' | 'direita' | 'esquerda', ao: number, y: number, l: number, a: number, forca: number): void {
      const onde: Record<typeof lado, readonly [Ponto, number]> = {
        fundo: [[centro.x + ao, y, centro.z - ip / 2 + 0.006], 0],
        direita: [[centro.x + il / 2 - 0.006, y, centro.z + ao], -Math.PI / 2],
        esquerda: [[centro.x - il / 2 + 0.006, y, centro.z + ao], Math.PI / 2],
      };
      marcas.naParede(marca, ...onde[lado], l, a, forca);
    },
    centro,
  };
}
type Detalhes = ReturnType<typeof criarDetalhes>;

/** Goteira no canto, rodapé encardido, teto manchado e o caminho gasto da porta. */
function envelhecer(d: Detalhes, rng: () => number): void {
  const { marcas, centro, il, ip } = d;
  // No meio da parede do fundo ficam o desenho e os escritos: ali só em cima e embaixo.
  for (const lado of [-1, 1]) {
    d.naParede('escorrido', 'fundo', lado * (1.5 + rng() * 1.1), 2.5, 1 + rng() * 0.6, 0.95, 0.5 + rng() * 0.4);
    d.naParede('umidade', 'fundo', lado * (1.3 + rng() * 1.2), 0.52, 1.7, 0.75, 0.55 + rng() * 0.4);
  }
  const canto = rng() < 0.5 ? -1 : 1;
  marcas.noTeto('umidade', [centro.x + canto * (il / 2 - 1.1), ALTURA - 0.006, centro.z - ip / 2 + 1.1], 2.2, 2.1, 0.9);
  marcas.noChao('umidade', [centro.x + (rng() - 0.5) * 0.3, 0.066, centro.z + ip / 2 - 0.8], 1.5, 1.6, rng(), 0.9);
  marcas.noChao('umidade', [centro.x - canto * (il / 2 - 1.2), 0.066, centro.z + ip / 2 - 1], 1.8, 1.5, rng() * 3, 0.6);
}

/** Parede lateral: marca de um quadro que alguém levou, rachadura e escorrido, longe da janela. */
function envelhecerParede(d: Detalhes, lado: number, ocupados: readonly (number | null)[], rng: () => number): void {
  const qual = lado === 1 ? 'direita' : 'esquerda';
  const livre = [2.5, 0.8, -0.9, -2.4].filter((z) => ocupados.every((o) => o === null || Math.abs(o - z) > 1.25));
  livre.slice(0, 2).forEach((z, i) => {
    if (i === 0) d.naParede('quadro', qual, z, 1.8, 0.95, 0.9, 0.7);
    else d.naParede('rachadura', qual, z, 2.2, 1, 1.5, 0.75);
  });
  d.naParede('escorrido', qual, -d.ip / 2 + 0.55 + rng() * 0.3, 2.35, 1, 1.25, 0.8);
}

/** Folhas caídas perto da porta: finas como papel, não atrapalham o passo. */
function papeisNoChao(c: Canto, rng: () => number): void {
  for (let i = 0; i < 4; i++) {
    c.caixa(0.21, 0.004, 0.29, i % 3 ? '#e9e0c6' : '#d8c9a4', -1.3 + rng() * 2.6, 0.068 + i * 0.002, 2 + rng(), 'liso', [0, rng() * 6, 0]);
  }
}

/** Guarnição, encosto e soleira: a folha fecha contra um degrau, sem luz na fresta. */
function batente(c: Canto, frente: number): void {
  const meio = frente - PAREDE / 2;
  const escuro = '#4a3f38';
  for (const s of [-1, 1]) {
    c.caixa(0.1, 2.32, PAREDE + 0.06, BRANCO, s * 0.8, 1.16, meio);
    c.caixa(0.05, 2.27, 0.03, BRANCO, s * 0.73, 1.14, meio + 0.085);
    c.caixa(0.012, 2.27, 0.03, escuro, s * 0.7, 1.14, meio + 0.075);
    c.caixa(0.16, 2.4, 0.035, BRANCO, s * 0.88, 1.2, frente + 0.03);
  }
  c.caixa(VAO + 0.1, 0.1, PAREDE + 0.06, BRANCO, 0, 2.32, meio);
  c.caixa(VAO - 0.1, 0.05, 0.03, BRANCO, 0, 2.255, meio + 0.085);
  c.caixa(VAO + 0.42, 0.17, 0.05, BRANCO, 0, 2.44, frente + 0.035);
  c.caixa(VAO - 0.1, 0.025, PAREDE + 0.04, '#8a6a4e', 0, 0.072, meio, 'madeira');
  // Chapa da fechadura e, do lado das dobradiças, o latão que sobra.
  c.caixa(0.006, 0.16, 0.05, '#a8894a', 0.749, 1.05, meio - 0.02);
}

function construirCasa(obras: Obras, casa: Casa, indice: number): Detalhes {
  const rng = criarRng(300 + indice);
  const ambiente = AMBIENTES[casa.tema];
  const [largura, fundo] = [MEIA_LARGURA * 2, MEIO_FUNDO * 2];
  const { casca, recheio } = obras;
  for (const obra of [casca, recheio]) obra.dentroDe([casa.centro.x, casa.centro.z, MEIA_LARGURA - PAREDE, MEIO_FUNDO - PAREDE]);
  const { frente, tras, direita, esquerda } = paredes(obras, casa.centro, largura, fundo, PAREDE);
  const centro = casca.em(casa.centro.x, casa.centro.z);
  const dentro = recheio.em(casa.centro.x, casa.centro.z);
  const detalhes = criarDetalhes(casa.centro, { largura, fundo, espessura: PAREDE, vaoDaPorta: VAO });
  const janelaEm = (em: number, largo = 1.3): Vao => ({ em, largura: largo, base: 1.05, topo: 2.25 });
  const vestir = (parede: Parede, vaos: readonly Vao[]) => {
    paredeComVaos(parede, vaos, casa.cor, ambiente.parede);
    for (const vao of vaos) {
      if (vao.base > 0) {
        const livre = parede === frente && Math.sign(vao.em) === ladoDaJanelaAberta(casa.tema);
        janela(parede, { vao, venezianas: casa.telhado, cortina: ambiente.tecido, vidro: !livre, aberta: livre });
      }
    }
  };

  const porta: Vao = { em: 0, largura: VAO, base: 0, topo: 2.3 };
  vestir(frente, [porta, janelaEm(-2.55), janelaEm(2.55)]);
  vestir(tras, []);
  for (const x of [-2.55, 2.55]) detalhes.facho('frente', janelaEm(x));
  for (const [parede, lado] of [[direita, 1], [esquerda, -1]] as const) {
    const z = lugarLivre(casa.tema, lado, [1.3, -0.2, -1.5, 2.1]);
    vestir(parede, z === null ? [] : [janelaEm(lado === 1 ? -z : z)]);
    if (lado === 1 && z !== null) detalhes.facho('direita', janelaEm(z));
    const zQuadro = lugarLivre(casa.tema, lado, [-1.4, 1.8, 0.1].filter((q) => z === null || Math.abs(q - z) > 1.6));
    if (zQuadro !== null) quadro(dentro, lado * (largura / 2 - PAREDE - 0.04), zQuadro, 1.85, lado < 0, ambiente.detalhe);
    envelhecerParede(detalhes, lado, [z, zQuadro], rng);
  }
  envelhecer(detalhes, rng);
  papeisNoChao(dentro, rng);
  batente(centro, fundo / 2);
  centro.caixa(largura - PAREDE * 2, 0.06, fundo - PAREDE * 2, ambiente.piso, 0, 0.03, 0, 'piso');

  telhado(centro, { largura, fundo, cor: casa.telhado, oitao: casa.cor });
  fachada(centro, largura, fundo, VAO, casa.telhado);
  // A da janela aberta foi arrancada: é por ali que se passa.
  floreira(centro, -2.55 * ladoDaJanelaAberta(casa.tema), fundo / 2 + 0.15, rng);
  interior(dentro, ambiente, { largura, fundo, espessura: PAREDE, vaoDaPorta: VAO });
  moveis(recheio, casa, ambiente, rng);
  // Fita adesiva segurando o desenho na parede do fundo.
  for (const x of [-0.5, 0.5]) dentro.caixa(0.22, 0.08, 0.02, '#f2e3a0', x, 1.93, -fundo / 2 + PAREDE + 0.03, 'liso', [0, 0, -x]);
  return detalhes;
}

const CASA_VERMELHA = { centro: { x: 12, z: -10 }, largura: 9.3, fundo: 8.3, parede: 0.3 } as const;

/** A casa do ritual: maior, rosa, com porta vermelha e janela nos fundos. */
function construirCasaDoRitual(obras: Obras): Detalhes {
  const { centro: c, largura, fundo, parede: espessura } = CASA_VERMELHA;
  const ambiente: Ambiente = { parede: '#ffd6e2', piso: '#b98e72', tapete: '#c04a62', madeira: '#7a4a38', tecido: '#d6537a', detalhe: '#fff1b8' };
  const fora = '#ffc4d6';
  const telha = '#d6537a';
  const medidas: Medidas = { largura, fundo, espessura, vaoDaPorta: 2 };
  for (const obra of [obras.casca, obras.recheio]) obra.dentroDe([c.x, c.z, largura / 2 - espessura, fundo / 2 - espessura]);
  const { frente, tras, direita, esquerda } = paredes(obras, c, largura, fundo, espessura);
  const centro = obras.casca.em(c.x, c.z);
  const dentro = obras.recheio.em(c.x, c.z);
  const detalhes = criarDetalhes(c, medidas);
  const rng = criarRng(340);
  const porta: Vao = { em: 0, largura: 2, base: 0, topo: 2.3 };
  const vitrine = (em: number): Vao => ({ em, largura: 1.3, base: 1.05, topo: 2.15 });
  const saida: Vao = { em: 0, largura: 1.7, base: 0.85, topo: 2.05 };
  const lateral: Vao = { em: 0, largura: 1.3, base: 1.05, topo: 2.25 };

  paredeComVaos(frente, [porta, vitrine(-2.7), vitrine(2.7)], fora, ambiente.parede);
  paredeComVaos(tras, [saida], fora, ambiente.parede);
  paredeComVaos(direita, [], fora, ambiente.parede);
  paredeComVaos(esquerda, [lateral], fora, ambiente.parede);
  const enfeite = { venezianas: telha, cortina: ambiente.tecido, vidro: false };
  for (const x of [-2.7, 2.7]) {
    janela(frente, { ...enfeite, vao: vitrine(x) });
    detalhes.facho('frente', vitrine(x));
  }
  janela(tras, { ...enfeite, vao: saida });
  janela(esquerda, { ...enfeite, vao: lateral, vidro: true });
  for (const x of [-1, 1]) centro.caixa(0.12, 2.32, espessura + 0.06, BRANCO, x, 1.16, fundo / 2 - espessura / 2);
  centro.caixa(2.14, 0.12, espessura + 0.06, BRANCO, 0, 2.33, fundo / 2 - espessura / 2);

  telhado(centro, { largura, fundo, cor: telha, oitao: fora });
  fachada(centro, largura, fundo, 2, telha);
  centro.caixa(largura - espessura * 2, 0.06, fundo - espessura * 2, ambiente.piso, 0, 0.03, 0, 'piso');
  interior(dentro, ambiente, medidas);
  envelhecer(detalhes, rng);
  const meiaInterna = largura / 2 - espessura - 0.04;
  quadro(dentro, meiaInterna, 2.2, 1.9, false, '#5b8fd6');
  quadro(dentro, -meiaInterna, -2.2, 1.9, true, '#6fbf73');
  // Prateleiras altas, fora do caminho: não colidem.
  dentro.caixa(0.26, 0.06, 1.8, ambiente.madeira, meiaInterna - 0.1, 2.3, -2, 'madeira');
  for (let i = 0; i < 5; i++) dentro.cil(0.09, 0.07, 0.24, i % 2 ? '#5b8fd6' : '#f2c14e', meiaInterna - 0.1, 2.45, -2.7 + i * 0.34);
  return detalhes;
}

function abajur(ponto: Vec2) {
  const cupula = fosco('#d9d2c0', { emissive: '#ffc978', emissiveIntensity: 0, side: THREE.DoubleSide });
  const lugar = new THREE.Vector3(ponto.x + (ponto.x < 12 ? -0.45 : 0.45), 0, ponto.z + (ponto.z < -10 ? -0.45 : 0.45));
  const grupo = new THREE.Group();
  grupo.position.copy(lugar);
  grupo.add(
    bloco(0.08, 1.5, 0.08, fosco('#5a4636'), 0, 0.75, 0),
    malha(new THREE.CylinderGeometry(0.2, 0.34, 0.4, 16, 1, true), cupula, 0, 1.65, 0),
  );
  const luz = new THREE.PointLight('#ffc978', 0, 9, 1.8);
  luz.position.copy(lugar).setY(1.7);
  return { grupo, cupula, luz, lugar: luz.position.clone() };
}

const VERMELHO = '#ff0000';
const AZUL = '#0000ff';

/**
 * Folha com seis almofadas, dobradiças, roseta, maçaneta e buraco da fechadura. Montada uma
 * vez: vermelho e azul marcam onde cada casa põe as cores dela.
 */
function moldeDaPorta(): THREE.Group {
  const obra = criarObra();
  const c = obra.em();
  const largura = VAO - 0.08;
  c.caixa(largura, 2.27, 0.062, VERMELHO, largura / 2, 1.14, 0, 'madeira');
  const [borda, meio] = [0.16, 0.14];
  const vao = (largura - borda * 2 - meio) / 2;
  const alturas = [[0.245, 0.535], [0.96, 0.72], [1.86, 0.275]] as const;
  for (const z of [-1, 1]) {
    // Montantes e travessas saltam da folha; a almofada fica no fundo do rebaixo.
    for (const [x, l] of [[borda / 2, borda], [largura / 2, meio], [largura - borda / 2, borda]] as const) {
      c.caixa(l, 2.27, 0.016, VERMELHO, x, 1.14, z * 0.038, 'madeira');
    }
    for (const [y, a] of [[0.125, 0.24], [0.87, 0.18], [1.77, 0.18], [2.2, 0.13]] as const) {
      c.caixa(largura - borda * 2, a, 0.014, VERMELHO, largura / 2, y, z * 0.037, 'madeira');
    }
    for (const [y0, a] of alturas) {
      for (const lado of [0, 1]) {
        const x = borda + vao / 2 + lado * (vao + meio);
        c.caixa(vao - 0.12, a - 0.1, 0.012, AZUL, x, y0 + a / 2, z * 0.036, 'madeira');
      }
    }
    const x = largura - 0.09;
    const deitado = [Math.PI / 2, 0, 0] as const;
    c.caixa(0.055, 0.24, 0.006, '#9c7a3e', x, 1.02, z * 0.049);
    c.cil(0.032, 0.036, 0.014, '#c9a354', x, 1.06, z * 0.056, 'liso', deitado);
    c.cil(0.012, 0.012, 0.05, '#c9a354', x, 1.06, z * 0.08, 'liso', deitado);
    c.bola(0.036, '#d8b465', x, 1.06, z * 0.112);
    c.cil(0.008, 0.008, 0.008, '#120d08', x, 0.965, z * 0.053, 'liso', deitado);
    c.caixa(0.007, 0.022, 0.008, '#120d08', x, 0.952, z * 0.053);
  }
  for (const y of [0.3, 1.14, 1.98]) c.cil(0.013, 0.013, 0.11, '#a8894a', -0.006, y, -0.04);
  // A chapa do pé, riscada de tanto empurrar.
  c.caixa(largura - 0.1, 0.16, 0.004, '#8f7440', largura / 2, 0.12, 0.049);
  return obra.construir();
}

/** Porta com dobradiça no lado esquerdo do vão; abre para dentro. */
function portaDaCasa(casa: Casa, molde: THREE.Group): THREE.Group {
  const porta = molde.clone();
  const [folha, almofada] = [new THREE.Color(casa.telhado), new THREE.Color(casa.cor)];
  porta.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const original = o.geometry as THREE.BufferGeometry;
    const cores = Float32Array.from(original.getAttribute('color').array);
    let mudou = false;
    for (let i = 0; i < cores.length; i += 3) {
      const [r, g, b] = [cores[i]!, cores[i + 1]!, cores[i + 2]!];
      if (g > 0 || r + b !== 1) continue;
      (r === 1 ? folha : almofada).toArray(cores, i);
      mudou = true;
    }
    if (!mudou) return;
    // Só a cor é da casa; o resto da geometria é o mesmo nas nove portas.
    const propria = new THREE.BufferGeometry();
    for (const [nome, atributo] of Object.entries(original.attributes)) propria.setAttribute(nome, atributo);
    propria.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    o.geometry = propria;
  });
  porta.position.set(casa.centro.x - VAO / 2 + 0.04, 0, casa.centro.z + MEIO_FUNDO - PAREDE / 2);
  return porta;
}

/**
 * O escuro atrás da porta que um vulto abre: uma caixa vista só por dentro, marrom na
 * boca e preta no fundo. Tapa a sala clara sem gastar luz nem depender da névoa.
 */
function criarBreu(): THREE.Mesh {
  const fundo = 2.3;
  const g = new THREE.BoxGeometry(3.4, 2.4, fundo, 1, 1, 5).translate(0.2, 1.275, -fundo / 2 - 0.05);
  const p = g.getAttribute('position');
  const boca = new THREE.Color('#2b2019');
  const cores = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const claro = Math.max(0, 1 + p.getZ(i) / 1.1) ** 2;
    cores.set([boca.r * claro, boca.g * claro, boca.b * claro], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  const breu = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
  breu.visible = false;
  return breu;
}

/** Pó parado no ar: um cinza com pontinhos claros. */
const poeira = () => {
  const t = textura(256, 256, (g, l, a) => {
    g.fillStyle = '#a8a8a8';
    g.fillRect(0, 0, l, a);
    const rng = criarRng(77);
    for (let i = 0; i < 260; i++) {
      const [x, y, r] = [6 + rng() * (l - 12), 6 + rng() * (a - 12), 0.6 + rng() * 1.5];
      g.fillStyle = `rgba(255,255,255,${0.35 + rng() * 0.65})`;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/** A quantos metros o recheio aparece; a casa do ritual tem porta aberta e vitrines sem vidro. */
const ALCANCE = 26;
const ALCANCE_DO_RITUAL = 42;

/**
 * Reparte cada malha do recheio entre as casas, sem copiar vértices: cada fatia desenha só
 * o seu trecho. As peças entram na ordem das casas, então basta achar onde cada uma começa.
 */
function fatiar(recheio: THREE.Group, centros: readonly Vec2[]): THREE.Group[] {
  const grupos = centros.map(() => new THREE.Group());
  for (const inteira of recheio.children as THREE.Mesh[]) {
    const p = inteira.geometry.getAttribute('position');
    const dono = (v: number): number => {
      let [melhor, menor] = [0, Infinity];
      centros.forEach((c, i) => {
        const d = Math.max(Math.abs(p.getX(v) - c.x), Math.abs(p.getZ(v) - c.z));
        if (d < menor) [melhor, menor] = [i, d];
      });
      return melhor;
    };
    let inicio = 0;
    centros.forEach((centro, i) => {
      let [de, ate] = [inicio, p.count];
      while (de < ate) {
        const meio = (de + ate) >> 1;
        if (dono(meio) <= i) de = meio + 1;
        else ate = meio;
      }
      if (de > inicio) {
        const g = new THREE.BufferGeometry();
        for (const [nome, atributo] of Object.entries(inteira.geometry.attributes)) g.setAttribute(nome, atributo);
        g.setDrawRange(inicio, de - inicio);
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3(centro.x, ALTURA / 2, centro.z), 6.6);
        const fatia = new THREE.Mesh(g, inteira.material);
        fatia.castShadow = inteira.castShadow;
        fatia.receiveShadow = inteira.receiveShadow;
        grupos[i]!.add(fatia);
      }
      inicio = de;
    });
  }
  return grupos;
}

function folhaDeDesenho(casa: Casa, indice: number) {
  const z = casa.centro.z - MEIO_FUNDO + PAREDE + 0.015;
  const folha = malha(new THREE.PlaneGeometry(1.1, 0.83), fosco('#ffffff', { map: desenho(indice) }), casa.centro.x, 1.55, z);
  folha.castShadow = false;
  const brilho = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.8) }));
  brilho.position.set(casa.centro.x, 2.2, z + 0.15);
  return { folha, brilho };
}

export function* criarCasas() {
  const grupo = new THREE.Group();
  const obras: Obras = { casca: criarObra(), recheio: criarObra() };
  const detalhes: Detalhes[] = [];
  for (const [i, casa] of CASAS.entries()) {
    detalhes.push(construirCasa(obras, casa, i));
    yield;
  }
  detalhes.push(construirCasaDoRitual(obras));
  yield;

  const centros: Vec2[] = [...CASAS.map((casa) => casa.centro), CASA_VERMELHA.centro];
  const miolo = obras.recheio.construir();
  yield;
  const recheios = fatiar(miolo, centros);
  yield;
  const poNoAr = poeira();
  const sujeira = materialDasMarcas();
  const claro = new THREE.MeshBasicMaterial({
    map: poNoAr, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true,
  });
  const fachos = recheios.map((recheio, i) => {
    const planos = detalhes[i]!.construir(sujeira, claro);
    recheio.add(planos.sujo, planos.claro);
    return planos.claro;
  });

  yield;
  const molde = moldeDaPorta();
  const portas = CASAS.map((casa) => portaDaCasa(casa, molde));
  const breu = criarBreu();
  const desenhos = CASAS.map(folhaDeDesenho);
  yield;

  const dobradica = new THREE.Group();
  dobradica.position.set(11, 0, -6);
  dobradica.rotation.y = 1.65;
  dobradica.add(achatar(portaDeMadeira('#c2343c', 2, 2.28)));
  const vidro = fosco('#bfe3ff', { emissive: '#ffc978', emissiveIntensity: 0.05, transparent: true, opacity: 0.4, depthWrite: false, roughness: 0.04, metalness: 0.8, envMapIntensity: 2 });
  grupo.add(bloco(1.65, 1.15, 0.02, vidro, 12, 1.45, -14));
  for (const x of [9.3, 14.7]) grupo.add(bloco(1.25, 1.05, 0.03, vidro, x, 1.6, -6));

  const abajures = PONTOS.interruptores.map(abajur);
  const segredo = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 1.6),
    new THREE.MeshBasicMaterial({ map: escrita('SAIA PELA\nJANELA'), transparent: true }),
  );
  segredo.position.set(16.68, 1.7, -10);
  segredo.rotation.y = Math.PI / 2;
  segredo.layers.set(1); // Só a câmera fotográfica enxerga.
  yield;
  const casca = obras.casca.construir();
  yield;
  grupo.add(
    casca,
    ...recheios,
    dobradica,
    segredo,
    breu,
    ...portas,
    ...desenhos.flatMap((d) => [d.folha, d.brilho]),
    ...abajures.map((a) => a.grupo),
  );
  // Fora do grupo: esconder uma luz muda a conta delas e recompila todos os materiais.
  const luzes = new THREE.Group();
  luzes.add(...abajures.map((a) => a.luz));

  const girar = (porta: THREE.Object3D, aberta: boolean, dt: number) => {
    porta.rotation.y += ((aberta ? 1.65 : 0) - porta.rotation.y) * Math.min(1, dt * 9);
  };

  /** A primeira luz é emprestada à casa em que você está: uma luz a menos em cada pixel. */
  const iluminar = (aqui: Casa | undefined, acesas: readonly boolean[]): void => {
    abajures.forEach(({ cupula, luz, lugar }, i) => {
      const acesa = acesas[i] === true;
      cupula.emissiveIntensity = acesa ? 1.6 : 0;
      const emprestada = i === 0 && aqui !== undefined;
      luz.color.set(emprestada ? '#ffd9a0' : '#ffc978');
      luz.distance = emprestada ? 10 : 9;
      luz.decay = emprestada ? 1.6 : 1.8;
      luz.intensity = emprestada ? 7 : acesa ? 9 : 0;
      if (emprestada) luz.position.set(aqui.centro.x, 2.2, aqui.centro.z);
      else luz.position.copy(lugar);
    });
  };

  return {
    grupo,
    luzes,
    atualizar(dt: number, tempo: number, andar: Andar1, camera: THREE.Camera): void {
      girar(dobradica, andar.portaAberta, dt);
      portas.forEach((porta, i) => {
        if (andar.fresta?.indice === i) porta.rotation.y = 1.65 * andar.fresta.abertura;
        else girar(porta, andar.portas[i] === true, dt);
      });
      const espiada = andar.fresta ? CASAS[andar.fresta.indice] : undefined;
      breu.visible = espiada !== undefined;
      if (espiada) breu.position.set(espiada.centro.x, 0, espiada.centro.z + MEIO_FUNDO - PAREDE / 2);
      recheios.forEach((recheio, i) => {
        // O facho somaria luz por cima do breu.
        fachos[i]!.visible = andar.fresta?.indice !== i;
        const [dx, dz] = [camera.position.x - centros[i]!.x, camera.position.z - centros[i]!.z];
        recheio.visible = Math.hypot(dx, dz) < (i < CASAS.length ? ALCANCE : ALCANCE_DO_RITUAL);
      });
      desenhos.forEach(({ folha, brilho }, i) => {
        folha.visible = recheios[i]!.visible;
        brilho.visible = folha.visible && !andar.desenhos.includes(i);
        brilho.rotation.y = tempo * 2;
        brilho.position.y = 2.2 + Math.sin(tempo * 2 + i) * 0.04;
      });
      poNoAr.offset.set(tempo * 0.004, tempo * 0.009);
      iluminar(CASAS.find((casa) => dentroDe(casa, andar.jogador.pos)), andar.luzes);
      vidro.emissiveIntensity = 0.05 + andar.luzes.filter(Boolean).length * 0.3;
    },
  };
}
