import * as THREE from 'three';
import { criarRng } from '../../core/rng';
import { fosco } from '../../render/malhas';
import { criarObra } from '../../render/obra';
import { criarFundos, mesinha, portaNaObra, unir } from '../backroom/cena-fundos';
import { telefone } from '../backroom/cena-objetos';
import { atlasDeRecados, recortar } from '../backroom/texturas';
import { detalhes } from './cena-detalhes';
import { cidade, estacao, gramado, parquinho, vagao } from './cena-lugares';
import { BALCAO, ESCADA, GONDOLAS, LIMITES, PONTOS, QUADRADO, quadrados } from './layout';
import { RECADOS_4 } from './recados';
import type { Andar4 } from './regras';
import { atlasDoShopping, mapaDoShopping, PLACAS_4, TELA_DO_MAPA } from './texturas';

type Obra = ReturnType<typeof criarObra>;
const [LESTE, OESTE, NORTE, SUL] = [Math.PI / 2, -Math.PI / 2, Math.PI, 0];
const colar = (r: Parameters<typeof recortar>[2], l: number, a: number, x: number, y: number, z: number, giro: number): THREE.BufferGeometry =>
  recortar(l, a, r, PLACAS_4.tamanho).rotateY(giro).translate(x, y, z);

/** Lojas fechadas do átrio: centro, giro e largura. Entre uma e outra ficam os recados. */
const FACHADAS = [
  [-16, 0.4, LESTE, 3.8], [-16, 5.2, LESTE, 3.8], [-16, 12, LESTE, 3],
  [16, 4.5, OESTE, 2.6], [16, 12, OESTE, 3.4],
  [-13.4, -8, SUL, 4], [12, -8, SUL, 4.6], [-13.4, 14, NORTE, 3.6],
] as const;

function lojasFechadas(obra: Obra, apagadas: THREE.BufferGeometry[]): void {
  FACHADAS.forEach(([x, z, giro, l], i) => {
    const c = obra.em(x, z, giro);
    const [sx, sz] = [Math.sin(giro), Math.cos(giro)];
    apagadas.push(
      colar(PLACAS_4.vitrine(i), l - 0.2, 2.4, x + sx * 0.03, 1.32, z + sz * 0.03, giro),
      colar(PLACAS_4.letreiro(i), Math.min(l, 3.2), 0.5, x + sx * 0.135, 2.92, z + sz * 0.135, giro),
    );
    c.caixa(l + 0.16, 0.62, 0.12, '#3a342b', 0, 2.92, 0.06);
    c.caixa(l + 0.16, 0.14, 0.14, '#3a342b', 0, 0.07, 0.07);
    for (const s of [-1, 1]) c.caixa(0.1, 2.6, 0.12, '#8a7a5e', s * (l / 2), 1.3, 0.06);
    c.caixa(0.05, 2.4, 0.09, '#8a7a5e', l * 0.12, 1.3, 0.05);
    // Em algumas, a grade de enrolar parou no meio.
    if (i % 3 === 1) for (let k = 0; k < 9; k++) c.caixa(l - 0.2, 0.035, 0.03, '#8d9290', 0, 2.5 - k * 0.12, 0.07);
  });
}

/** Escada rolante dupla, parada, que sobe até o céu pintado. */
function escadaRolante(obra: Obra): void {
  const c = obra.em(0, 8, Math.PI);
  const [DEGRAUS, ALTO, CORRE] = [24, 5.6, 8.6];
  const inclina = Math.atan2(ALTO, CORRE);
  const comprido = Math.hypot(ALTO, CORRE);
  for (const s of [-1, 1]) {
    for (let i = 0; i < DEGRAUS; i++) {
      const [y, z] = [((i + 1) * ALTO) / DEGRAUS, 0.7 + ((i + 0.5) * CORRE) / DEGRAUS];
      c.caixa(1.14, 0.05, 0.37, '#4b5051', s * 0.98, y, z);
      c.caixa(1.14, 0.22, 0.02, '#33383a', s * 0.98, y - 0.11, z - 0.18);
      c.caixa(1.14, 0.012, 0.03, '#d8a92c', s * 0.98, y + 0.027, z - 0.165);
    }
    for (const d of [-0.72, 0.72]) {
      const x = s * 0.98 + d;
      const [y, z] = [ALTO / 2, 0.7 + CORRE / 2];
      c.caixa(0.16, 0.7, comprido, '#a9a28f', x, y - 0.12, z, 'liso', [-inclina, 0, 0]);
      c.caixa(0.03, 0.75, comprido - 0.2, '#a9c4c4', x, y + 0.6, z, 'vidro', [-inclina, 0, 0]);
      c.caixa(0.09, 0.07, comprido, '#17181a', x, y + 1.02, z, 'liso', [-inclina, 0, 0]);
      c.cil(0.045, 0.045, 0.95, '#17181a', x, 0.5, 0.62);
    }
  }
  // Barriga fechada até o chão: é parede, não passagem.
  c.caixa(3.5, 0.5, comprido, '#c9bfa8', 0, ALTO / 2 - 0.62, 0.95 + CORRE / 2, 'liso', [-inclina, 0, 0]);
  c.caixa(3.5, ALTO - 0.7, 0.2, '#c9bfa8', 0, (ALTO - 0.7) / 2, 9.7);
  for (const s of [-1, 1]) c.peca(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0.9, 0), new THREE.Vector2(9.7, 0), new THREE.Vector2(9.7, 5.1), new THREE.Vector2(0.9, 0)]), { depth: 0.08, bevelEnabled: false }), '#bfb49b', s * 1.72 + 0.04, 0, 0, 'liso', [0, -Math.PI / 2, 0]);
  c.caixa(3.8, 0.24, 0.9, '#c9bfa8', 0, ALTO - 0.12, 9.6);
  for (const s of [-0.98, 0.98]) c.caixa(1.24, 0.03, 0.75, '#6d7274', s, 0.015, 0.34);
}

function atrio(obra: Obra): void {
  const rng = criarRng(414);
  for (const { centro: { x, z } } of quadrados('Q')) {
    const c = obra.em(x, z, x < 0 ? LESTE : OESTE);
    c.caixa(1.8, 0.95, 1.8, '#7a5a3c', 0, 0.475, 0, 'madeira');
    c.caixa(1.9, 0.06, 1.9, '#e4d9c0', 0, 0.98, 0);
    for (const a of [-0.86, 0.86]) for (const b of [-0.86, 0.86]) c.cil(0.03, 0.03, 1.4, '#b9ad92', a, 1.68, b);
    // Toldo em gomos.
    for (let i = 0; i < 8; i++) c.caixa(0.2375, 0.1, 1.95, i % 2 ? '#efe6d0' : '#2f8580', -0.83 + i * 0.2375, 2.4, 0);
    for (let i = 0; i < 6; i++) c.cil(0.05, 0.035, 0.12, i % 2 ? '#c23b3b' : '#e4d9c0', -0.6 + i * 0.24, 1.07, 0.6);
    c.caixa(0.4, 0.3, 0.34, '#3c3f40', 0.3, 1.16, -0.3);
  }
  for (const { centro: { x, z } } of quadrados('y')) {
    const c = obra.em(x, z);
    c.cil(0.54, 0.42, 0.62, '#c4b496', 0, 0.31, 0);
    c.cil(0.48, 0.48, 0.03, '#2c2118', 0, 0.61, 0);
    c.cil(0.05, 0.075, 1.15, '#6d5236', 0, 1.15, 0, 'casca', [0.05, 0, 0.04]);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4;
      const [cai, longa] = [0.3 + rng() * 0.75, 0.75 + rng() * 0.35];
      const folha = new THREE.PlaneGeometry(0.16, longa, 2, 5);
      const p = folha.getAttribute('position');
      for (let k = 0; k < p.count; k++) {
        const t = p.getY(k) / longa + 0.5;
        p.setXYZ(k, p.getX(k) * Math.sin(Math.min(1, t * 0.9 + 0.12) * Math.PI), t * longa * Math.cos(cai * t), t * longa * Math.sin(cai * t) + Math.abs(p.getX(k)) * 0.5);
      }
      folha.computeVertexNormals();
      // As duas faces: planta de plástico também tem costas.
      const costas = folha.clone();
      costas.index!.array.reverse();
      costas.computeVertexNormals();
      for (const g of [folha, costas]) c.peca(g, i % 3 ? '#44603a' : '#66744a', 0, 1.6, 0, 'liso', [0.25 + rng() * 0.02, a, 0]);
    }
  }
  for (const { centro: { x, z } } of quadrados('b')) {
    const c = obra.em(x, z);
    for (const d of [-0.2, 0, 0.2]) c.caixa(1.8, 0.05, 0.16, '#9a6b40', 0, 0.43, d, 'madeira');
    for (const s of [-0.7, 0.7]) c.caixa(0.08, 0.4, 0.5, '#3a3f40', s, 0.2, 0);
  }
  // Placa suspensa de direções.
  const c = obra.em(0, 10.8);
  c.caixa(6.2, 0.8, 0.1, '#2b2b28', 0, 4, 0);
  for (const s of [-2.6, 2.6]) c.cil(0.015, 0.015, 2.6, '#8d8674', s, 5.7, 0);
}

function lojaAcesa(obra: Obra): void {
  const rng = criarRng(415);
  const cores = ['#a8443a', '#c09a3e', '#41718f', '#56804f', '#b98495', '#d9d2bf'];
  for (const g of GONDOLAS) {
    const c = obra.em((g.minX + g.maxX) / 2, (g.minZ + g.maxZ) / 2);
    c.caixa(0.08, 1.35, 2.4, '#d9d6cb', 0, 0.675, 0);
    for (const s of [-1, 1]) for (const y of [0.1, 0.48, 0.86]) {
      c.caixa(0.44, 0.03, 2.4, '#d9d6cb', s * 0.26, y, 0);
      for (let i = 0; i < 11; i++) {
        // Um buraco na prateleira: alguém comprou.
        if (rng() < 0.12) continue;
        const h = 0.17 + rng() * 0.11;
        const [tom, pz] = [cores[Math.floor(i / 2 + y * 7 + (s > 0 ? 2 : 0)) % cores.length]!, -1.06 + i * 0.21];
        // Lata, garrafa ou caixa, com o rótulo virado para fora.
        const tipo = Math.floor(i / 3 + y * 5) % 3;
        if (tipo === 0) c.caixa(0.22, h, 0.16, tom, s * 0.33, y + 0.02 + h / 2, pz);
        else if (tipo === 1) c.cil(0.06, 0.06, h * 0.8, tom, s * 0.38, y + 0.02 + h * 0.4, pz);
        else {
          c.cil(0.05, 0.055, h * 0.72, tom, s * 0.38, y + 0.02 + h * 0.36, pz);
          c.cil(0.018, 0.045, h * 0.3, '#d9d2bf', s * 0.38, y + 0.02 + h * 0.87, pz);
        }
        if (tipo === 0) c.caixa(0.004, h * 0.4, 0.11, '#ece5d2', s * 0.442, y + 0.02 + h * 0.55, pz);
      }
    }
  }
  const b = obra.em((BALCAO.minX + BALCAO.maxX) / 2, (BALCAO.minZ + BALCAO.maxZ) / 2);
  b.caixa(1.4, 0.95, 1.4, '#c23b3b', 0, 0.475, 0);
  b.caixa(1.46, 0.05, 1.46, '#ece6d6', 0, 0.975, 0);
  b.caixa(0.36, 0.26, 0.34, '#30343a', -0.2, 1.13, 0.1);
  b.caixa(0.3, 0.18, 0.02, '#9fd6c4', -0.2, 1.3, -0.05, 'brilho', [-0.3, 0, 0]);
  // Geladeiras acesas na parede do fundo.
  for (let i = 0; i < 4; i++) {
    const c = obra.em(7.3 + i * 1.5, 24, NORTE);
    c.caixa(1.44, 2.2, 0.1, '#e7f1f2', 0, 1.1, 0.05, 'brilho');
    for (const y of [0.35, 0.8, 1.25, 1.7]) {
      c.caixa(1.36, 0.02, 0.32, '#c9d2d2', 0, y, 0.24);
      for (let k = 0; k < 9; k++) c.cil(0.045, 0.045, 0.24, cores[(k * 7 + i * 3 + Math.floor(y * 9)) % 5]!, -0.6 + k * 0.15, y + 0.13, 0.26);
    }
    for (const s of [-1, 1]) c.caixa(0.06, 2.3, 0.46, '#4a4f55', s * 0.72, 1.15, 0.23);
    c.caixa(1.5, 0.14, 0.46, '#4a4f55', 0, 2.27, 0.23);
    c.caixa(1.36, 2, 0.02, '#cfe6ea', 0, 1.1, 0.45, 'vidro');
  }
  const mesa = obra.em(17.62, PONTOS.telefone.z, OESTE);
  mesinha(mesa, '#8a5a3c');
  telefone(mesa);
}

/** A porta preta: de pé no gramado, sem parede nenhuma. Vencido ele, abre para um corredor de luz. */
function portaPreta(obra: Obra, grupo: THREE.Group) {
  const { x, z } = PONTOS.saida;
  const c = obra.em(x, z);
  for (const s of [-1, 1]) c.caixa(0.12, 2.24, 0.18, '#17161a', s * 0.58, 1.12, 0, 'madeira');
  c.caixa(1.28, 0.12, 0.18, '#17161a', 0, 2.2, 0, 'madeira');
  c.caixa(1.28, 0.05, 0.3, '#2a282d', 0, 0.025, 0);
  const folha = criarObra();
  const f = folha.em(0, 0);
  f.caixa(1.04, 2.12, 0.05, '#1b1a1f', 0.52, 1.08, 0, 'madeira');
  for (const s of [-1, 1]) {
    for (const [y, h] of [[0.52, 0.72], [1.52, 0.9]] as const) f.caixa(0.76, h, 0.02, '#26242a', 0.52, y, s * 0.03, 'madeira');
    f.bola(0.035, '#c9a354', 0.94, 1.02, s * 0.075);
    f.cil(0.014, 0.014, 0.06, '#c9a354', 0.94, 1.02, s * 0.045, 'liso', [Math.PI / 2, 0, 0]);
  }
  const dobradica = folha.construir();
  dobradica.position.set(x - 0.52, 0, z);
  const clarao = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 2.12), new THREE.MeshBasicMaterial({ color: '#fff3d2', side: THREE.DoubleSide }));
  clarao.position.set(x, 1.1, z - 0.02);
  grupo.add(dobradica, clarao);
  let aberta = -1;
  return (dt: number, tempo: number, livre: boolean, longe: number): void => {
    const alvo = livre ? 1 : 0;
    aberta = aberta < 0 ? alvo : aberta + (alvo - aberta) * Math.min(1, dt * 1.3);
    dobradica.rotation.y = -aberta * 1.75;
    clarao.visible = aberta > 0.02;
    // De perto a luz se recolhe: o fim do andar se lê em cima dela.
    (clarao.material as THREE.MeshBasicMaterial).color.set('#fff3d2').multiplyScalar(0.35 + 0.95 * Math.min(1, Math.max(0, (longe - 1) / 5)) + 0.06 * Math.sin(tempo * 1.3));
  };
}

/** Totens com o mapa: mostram onde você está e onde ele está. */
function totens(obra: Obra) {
  const { mapa, desenhar } = mapaDoShopping();
  const [l, a] = TELA_DO_MAPA;
  const alto = (0.98 * a) / l;
  const faces = PONTOS.mapas.flatMap(({ x, z }) => {
    const c = obra.em(x, z);
    c.caixa(1.1, 0.12, 0.26, '#26302f', 0, 0.06, 0);
    c.caixa(1.1, alto + 0.12, 0.12, '#26302f', 0, 1.5, 0);
    for (const s of [-0.42, 0.42]) c.caixa(0.1, 1.2, 0.1, '#26302f', s, 0.6, 0);
    return [-1, 1].map((s) => new THREE.PlaneGeometry(0.98, alto).rotateY(s > 0 ? 0 : Math.PI).translate(x, 1.5, z + s * 0.063));
  });
  const painel = new THREE.Mesh(unir(faces), new THREE.MeshBasicMaterial({ map: mapa, color: '#d8d4c8' }));
  let proxima = 0;
  const noMapa = (p: { x: number; z: number }) => ({ x: (p.x - LIMITES.minX) / QUADRADO, z: (p.z - LIMITES.minZ) / QUADRADO });
  return {
    painel,
    atualizar(tempo: number, andar: Andar4): void {
      if (tempo < proxima && proxima - tempo < 2) return;
      proxima = tempo + 1;
      // De longe ninguém lê: só se redesenha com alguém por perto.
      const { pos } = andar.jogador;
      if (!PONTOS.mapas.some((m) => Math.hypot(m.x - pos.x, m.z - pos.z) < 9)) return;
      const { modo, pos: dele } = andar.entidade;
      desenhar(noMapa(pos), modo === 'ausente' || modo === 'vencida' ? null : noMapa(dele));
    },
  };
}

/** O Olho, pintado numa nuvem do teto: só a câmera fotográfica enxerga (camada 1). */
function olho(): THREE.Mesh {
  const [forma, cores]: [number[], number[]] = [[], []];
  const disco = (rx: number, rz: number, y: number, cor: string, ponta = 1): void => {
    const c = new THREE.Color(cor);
    const p = (a: number): number[] => [Math.cos(a) * rx, y, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** ponta * rz];
    for (let i = 0; i < 40; i++) {
      forma.push(0, y, 0, ...p((i / 40) * Math.PI * 2), ...p(((i + 1) / 40) * Math.PI * 2));
      for (let k = 0; k < 3; k++) cores.push(c.r, c.g, c.b);
    }
  };
  disco(4.4, 2.6, 0, '#51606e', 1.5);
  disco(4.1, 2.3, -0.01, '#f7f4ea', 1.5);
  disco(1.8, 1.8, -0.02, '#2b5f9a');
  disco(1.6, 1.6, -0.03, '#6fb0e4');
  disco(0.7, 0.7, -0.04, '#04060a');
  disco(0.2, 0.2, -0.05, '#ffffff');
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(forma, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }));
  m.name = 'olho';
  m.layers.set(1);
  m.position.set(PONTOS.olho.x, 6.96, PONTOS.olho.z);
  return m;
}

export function* criarObjetos() {
  const grupo = new THREE.Group();
  const shopping = new THREE.Group();
  const obra = criarObra();
  const atlas = atlasDoShopping();
  const [apagadas, acesas]: [THREE.BufferGeometry[], THREE.BufferGeometry[]] = [[], []];
  lojasFechadas(obra, apagadas);
  escadaRolante(obra);
  atrio(obra);
  yield;
  lojaAcesa(obra);
  vagao(obra);
  estacao(obra);
  yield;
  shopping.add(parquinho(obra), ...gramado(obra));
  yield;
  detalhes(obra);
  yield;
  shopping.add(...cidade());
  portaNaObra(obra.em(PONTOS.portaAmarela.x, PONTOS.portaAmarela.z), '#d9b42c', '#5b4124', ESCADA.topo);
  const porta = portaPreta(obra, shopping);
  const mapas = totens(obra);
  obra.em(12, 14, NORTE).caixa(5.2, 1, 0.16, '#2b2b28', 0, 3, 0.08);
  acesas.push(
    colar(PLACAS_4.direcoes, 6, 0.72, 0, 4, 10.86, SUL),
    colar(PLACAS_4.volta, 5.4, 0.66, 0, 4, 10.74, NORTE),
    colar(PLACAS_4.aberto, 5, 0.92, 12, 3, 13.82, NORTE),
    colar(PLACAS_4.estacao, 3.6, 0.66, 18.03, 3.5, -10, LESTE),
    // Em cima da passagem para o gramado.
    colar(PLACAS_4.saida, 1.6, 0.6, 0, 4.4, -7.95, SUL),
  );
  const { x: bx, z: bz } = PONTOS.lembranca;
  const bilhete = new THREE.Mesh(
    recortar(0.22, 0.11, PLACAS_4.bilhete, PLACAS_4.tamanho).rotateX(-Math.PI / 2 + 0.2).rotateY(OESTE).translate(bx - 0.1, 0.47, bz + 0.06),
    new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.6, emissive: '#ffffff', emissiveMap: atlas, emissiveIntensity: 0.4 }),
  );
  yield;
  const { mapa, tamanho, recorte } = atlasDeRecados(RECADOS_4);
  const recados = new THREE.Mesh(
    unir(RECADOS_4.map((r, i) => recortar(1.8, 0.9, recorte(i), tamanho).rotateY(r.yaw).translate(r.pos.x + Math.sin(r.yaw) * 0.014, r.altura, r.pos.z + Math.cos(r.yaw) * 0.014))),
    new THREE.MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  yield;
  const letreiros = new THREE.MeshBasicMaterial({ map: atlas });
  shopping.add(
    obra.construir(), new THREE.Mesh(unir(apagadas), fosco('#ffffff', { map: atlas, roughness: 0.12 })), new THREE.Mesh(unir(acesas), letreiros),
    mapas.painel, bilhete, recados, olho(),
  );
  yield;
  const fundos = criarFundos();
  grupo.add(shopping, fundos.grupo);

  return {
    grupo,
    atualizar(dt: number, tempo: number, andar: Andar4, brilho: number): void {
      const nosFundos = andar.zona === 'fundos';
      shopping.visible = !nosFundos;
      fundos.grupo.visible = nosFundos;
      if (nosFundos) return fundos.atualizar(tempo);
      porta(dt, tempo, andar.resolvido, Math.hypot(andar.jogador.pos.x - PONTOS.saida.x, andar.jogador.pos.z - PONTOS.saida.z));
      mapas.atualizar(tempo, andar);
      letreiros.color.setScalar(0.12 + 0.95 * brilho);
      bilhete.visible = !andar.lembranca;
    },
  };
}
