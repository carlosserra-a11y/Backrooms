import * as THREE from 'three';
import { criarRng } from '../../core/rng';
import type { LuzDoAndar } from '../../render/desgaste';
import { fosco } from '../../render/malhas';
import { criarObra, type Canto } from '../../render/obra';
import { criarFundos, mesinha, portaNaObra, unir } from '../backroom/cena-fundos';
import { telefone } from '../backroom/cena-objetos';
import { atlasDeRecados, recortar } from '../backroom/texturas';
import { NIVEL, TETO } from './agua';
import { criarBolinhas, criarQuedas, criarTobogas } from './cena-ampliacao';
import { COGUMELOS } from './cena-arquitetura';
import { ANGULO_DO_DRENO, CARACOL, ESCORREGADORES, ESPIRAL, PONTOS, RASO, VESTIARIO } from './layout';
import { RECADOS_3 } from './recados';
import type { Andar3 } from './regras';
import { atlasDaPiscina, NUMEROS, PLACAS_3 } from './texturas';

type Obra = ReturnType<typeof criarObra>;
const colar = (r: Parameters<typeof recortar>[2], l: number, a: number, x: number, y: number, z: number, giro: number): THREE.BufferGeometry =>
  recortar(l, a, r, PLACAS_3.tamanho).rotateY(giro).translate(x, y, z);

/** Canos, válvula e placa de cada dreno. O volante gira quando se abre. */
function criarDrenos(obra: Obra, placas: THREE.BufferGeometry[]) {
  const roda = unir([
    new THREE.TorusGeometry(0.27, 0.028, 10, 32),
    ...[0, 1, 2].map((i) => new THREE.CylinderGeometry(0.014, 0.014, 0.52, 8).rotateZ((i * Math.PI) / 3)),
    new THREE.CylinderGeometry(0.05, 0.05, 0.08, 14).rotateX(Math.PI / 2),
  ]);
  const vermelho = fosco('#b3241c', { roughness: 0.35 });
  const volantes: THREE.Object3D[] = PONTOS.valvulas.slice(0, 2).map(({ x }, i) => {
    const c = obra.em(x, -20);
    c.cil(0.13, 0.13, TETO, '#5f7f80', -0.5, TETO / 2, 0.2);
    c.cil(0.13, 0.13, 1, '#5f7f80', 0, 1.2, 0.2, 'liso', [0, 0, Math.PI / 2]);
    c.cil(0.13, 0.13, 1.2, '#5f7f80', 0.5, 0.6, 0.2);
    for (const [px, py] of [[-0.5, 0.35], [-0.5, 2.4], [0.5, 0.35], [-0.28, 1.2], [0.28, 1.2]] as const) {
      c.cil(0.17, 0.17, 0.06, '#48605f', px, py, 0.2, 'liso', Math.abs(px) < 0.4 ? [0, 0, Math.PI / 2] : undefined);
    }
    c.cil(0.035, 0.035, 0.3, '#8a8f86', 0, 1.2, 0.36, 'liso', [Math.PI / 2, 0, 0]);
    c.cil(0.1, 0.1, 0.04, '#e9efe6', 0.02, 1.62, 0.3, 'liso', [Math.PI / 2, 0, 0]);
    placas.push(colar(PLACAS_3.dreno(i), 1.2, 0.8, x + 0.4, 2.45, -19.96, 0));
    const volante = new THREE.Mesh(roda, vermelho);
    volante.position.set(x, 1.2, -19.48);
    return volante;
  });
  // O do sul sai da coluna da escada branca, na altura do patamar.
  {
    const giroDaColuna = Math.PI - ANGULO_DO_DRENO;
    const { x, z, topo, dentro } = ESPIRAL;
    const c = obra.em(x, z, giroDaColuna, topo);
    const frente = dentro + 0.08;
    c.cil(0.1, 0.1, 2.2, '#5f7f80', 0, 1.1, frente);
    for (const y of [0.25, 0.85, 1.45, 2.1]) c.cil(0.14, 0.14, 0.06, '#48605f', 0, y, frente);
    c.cil(0.035, 0.035, 0.22, '#8a8f86', 0, 1.15, frente + 0.13, 'liso', [Math.PI / 2, 0, 0]);
    placas.push(recortar(0.96, 0.64, PLACAS_3.dreno(2), PLACAS_3.tamanho).translate(0, topo + 2.3, frente + 0.12).rotateY(giroDaColuna).translate(x, 0, z));
    const volante = new THREE.Mesh(roda, vermelho);
    const suporte = new THREE.Group();
    suporte.add(volante);
    suporte.rotation.y = giroDaColuna;
    suporte.position.set(x + Math.sin(giroDaColuna) * (frente + 0.24), topo + 1.15, z + Math.cos(giroDaColuna) * (frente + 0.24));
    volantes.push(suporte);
  }
  // Placas na chegada e em cima da passagem para o sul, e a dos tobogãs.
  placas.push(
    colar(PLACAS_3.dreno(2), 1.2, 0.8, 0, 3.55, 19.97, Math.PI),
    colar(PLACAS_3.dreno(2), 1.2, 0.8, 0, 2.2, ESPIRAL.z - ESPIRAL.dentro - 0.02, Math.PI),
    colar(PLACAS_3.tobogas, 1.2, 0.8, 22.03, 2.6, -8.9 + 2, Math.PI / 2),
  );
  // A mesma placa na mureta do caminho, antes de cada arco.
  placas.push(colar(PLACAS_3.dreno(0), 0.96, 0.64, -9.97, 2.5, -10.9, Math.PI / 2), colar(PLACAS_3.dreno(1), 0.96, 0.64, 9.97, 2.5, -10.9, -Math.PI / 2));
  const giro = [-1, -1, -1];
  return {
    volantes,
    atualizar(dt: number, secos: readonly boolean[]): void {
      volantes.forEach((v, i) => {
        const alvo = secos[i] ? 1 : 0;
        giro[i] = giro[i]! < 0 ? alvo : giro[i]! + (alvo - giro[i]!) * Math.min(1, dt * 1.6);
        (v.children[0] ?? v).rotation.z = -giro[i]! * Math.PI * 3;
      });
    },
  };
}

/** Calha em caracol em volta do pilar, do teto até a água. */
function calha(x: number, z: number, sentido: 1 | -1): THREE.BufferGeometry {
  const [VOLTAS, ALONGO, CORTE] = [1.75, 120, 12];
  const p: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= ALONGO; i++) {
    const t = i / ALONGO;
    const a = sentido * (t * VOLTAS * Math.PI * 2 + Math.PI * 0.5);
    const y = TETO + 0.2 + (NIVEL + 0.16 - TETO) * (t - 0.055 * Math.sin(t * Math.PI));
    for (let k = 0; k <= CORTE; k++) {
      const b = Math.PI * (k / CORTE);
      const r = 0.92 - Math.cos(b) * 0.4;
      p.push(x + Math.sin(a) * r, y - Math.sin(b) * 0.32 + 0.12, z + Math.cos(a) * r);
      if (i < ALONGO && k < CORTE) {
        const n = i * (CORTE + 1) + k;
        indices.push(n, n + CORTE + 1, n + 1, n + 1, n + CORTE + 1, n + CORTE + 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function criarEscorregadores(): THREE.Object3D[] {
  const cores = ['#d9638f', '#3d7fc4'];
  return ESCORREGADORES.flatMap(({ x, z }, i) => {
    const buraco = new THREE.Mesh(new THREE.CircleGeometry(1.45, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#020505' }));
    buraco.position.set(x, TETO - 0.008, z);
    return [new THREE.Mesh(calha(x, z, i ? -1 : 1), fosco(cores[i]!, { roughness: 0.16, side: THREE.DoubleSide })), buraco];
  });
}

/** Escada de ferro que sobe em caracol para um buraco preto. */
function caracol(obra: Obra): THREE.Object3D {
  const c = obra.em(CARACOL.x, CARACOL.z);
  const [ferro, claro] = ['#2d5560', '#3f727c'];
  c.cil(0.07, 0.07, TETO, ferro, 0, TETO / 2, 0);
  const DEGRAUS = 20;
  for (let i = 0; i < DEGRAUS; i++) {
    const a = i * 0.42;
    const y = 0.2 + (i * TETO) / DEGRAUS;
    const setor = new THREE.CylinderGeometry(0.95, 0.95, 0.04, 6, 1, false, a, 0.46);
    c.peca(setor, claro, 0, y, 0);
    const fora = a + 0.23;
    c.cil(0.012, 0.012, 0.9, ferro, Math.sin(fora) * 0.9, y + 0.45, Math.cos(fora) * 0.9);
  }
  const corrimao = Array.from({ length: DEGRAUS }, (_, i) => new THREE.Vector3(Math.sin(i * 0.42 + 0.23) * 0.9, 1.1 + (i * TETO) / DEGRAUS, Math.cos(i * 0.42 + 0.23) * 0.9)).filter((v) => v.y < TETO);
  c.peca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(corrimao), 90, 0.022, 6), ferro, 0, 0, 0);
  const buraco = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#010304' }));
  buraco.position.set(CARACOL.x, TETO - 0.008, CARACOL.z);
  return buraco;
}

/** Cogumelos do jardim: chapéu escuro em cima, lamelas acesas embaixo. */
function criarCogumelos(): THREE.Object3D[] {
  const rng = criarRng(303);
  const cheio: THREE.BufferGeometry[] = [];
  const aceso: THREE.BufferGeometry[] = [];
  const pintar = (g: THREE.BufferGeometry, cor: (x: number, y: number, z: number, i: number) => THREE.Color): THREE.BufferGeometry => {
    const pos = g.getAttribute('position');
    const dados = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) cor(pos.getX(i), pos.getY(i), pos.getZ(i), i).toArray(dados, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(dados, 3));
    return g;
  };
  const [pe, topo, pinta] = [new THREE.Color('#b9c9c4'), new THREE.Color('#5a2f6b'), new THREE.Color('#d9b8d6')];
  for (const { x, z, altura, raio } of COGUMELOS) {
    const y = RASO;
    const [torceX, torceZ] = [(rng() - 0.5) * 0.12 * altura, (rng() - 0.5) * 0.12 * altura];
    const grosso = raio > 1.5 ? 0.38 : raio * 0.2;
    const haste = new THREE.LatheGeometry([[1.25, 0], [0.9, 0.12], [0.72, 0.5], [0.8, 0.86], [1.1, 1]].map(([r, h]) => new THREE.Vector2(r! * grosso, h! * (altura - y))), 20);
    cheio.push(pintar(haste.translate(x, y, z), () => pe));
    const chapeu = new THREE.LatheGeometry([[1, -0.02], [1.02, 0.03], [0.94, 0.17], [0.72, 0.32], [0.4, 0.42], [0, 0.45]].map(([r, h]) => new THREE.Vector2(r! * raio, h! * raio)), 36);
    const semente = rng() * 10;
    cheio.push(pintar(chapeu.translate(x + torceX, altura, z + torceZ), (px, py, pz) => {
      const s = Math.sin(px * 5 / raio + semente) * Math.sin(pz * 5 / raio - semente) + Math.sin(py * 11 / raio) * 0.2;
      return s > 0.62 ? pinta : topo;
    }));
    // Lamelas: claras junto da haste, apagando na borda, em gomos.
    const lamelas = new THREE.RingGeometry(grosso * 0.8, raio * 0.99, 72, 3).rotateX(Math.PI / 2);
    aceso.push(pintar(lamelas.translate(x + torceX, altura - 0.015, z + torceZ), (px, _py, pz, i) => {
      const d = Math.hypot(px - x - torceX, pz - z - torceZ) / raio;
      const gomo = i % 2 ? 1 : 0.55;
      return new THREE.Color(0.25, 1.15, 1.05).multiplyScalar((1.15 - d * 0.75) * gomo);
    }));
  }
  // Vitórias-régias.
  const folhas: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 22; i++) {
    const s = i % 2 ? 1 : -1;
    const folha = new THREE.CircleGeometry(0.18 + rng() * 0.3, 18, rng() * 6, 5.7).rotateX(-Math.PI / 2);
    folhas.push(folha.translate(s * (12.5 + rng() * 7), 0, -7.5 + rng() * 9));
  }
  const vagalumes = new THREE.BufferGeometry();
  vagalumes.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 70 }, (_, i) => [(i % 2 ? 1 : -1) * (12.4 + rng() * 7.2), 0.2 + rng() * 2.6, -7.6 + rng() * 9.2]).flat(), 3));
  const regias = new THREE.Mesh(unir(folhas), fosco('#1f5a44', { roughness: 0.5, side: THREE.DoubleSide }));
  regias.name = 'regias';
  return [
    new THREE.Mesh(unir(cheio), fosco('#ffffff', { vertexColors: true, roughness: 0.5, side: THREE.DoubleSide })),
    new THREE.Mesh(unir(aceso), new THREE.MeshBasicMaterial({ vertexColors: true })),
    regias,
    new THREE.Points(vagalumes, new THREE.PointsMaterial({ color: '#8dffe4', size: 0.05, transparent: true, opacity: 0.8, depthWrite: false })),
  ];
}

function vestiario(obra: Obra, placas: THREE.BufferGeometry[]): void {
  const { armarios: a, banco: b } = VESTIARIO;
  const passo = (a.maxX - a.minX) / NUMEROS.length;
  NUMEROS.forEach((_, i) => {
    const x = a.maxX - passo * (i + 0.5);
    const c = obra.em(x, a.maxZ, Math.PI);
    const cor = i % 2 ? '#6fa7a6' : '#c77f93';
    c.caixa(passo - 0.012, 1.9, 0.44, cor, 0, 0.95, 0.22);
    const aberto = i === 4 || i === 10;
    // Aberto: vão escuro embaixo, e a testeira continua com o número.
    if (aberto) c.caixa(passo - 0.05, 1.36, 0.02, '#0a1213', 0, 0.75, 0.448);
    else c.caixa(passo - 0.05, 1.78, 0.02, cor, 0, 0.96, 0.448);
    if (aberto) c.caixa(0.02, 1.36, passo - 0.05, cor, -passo / 2 + 0.03, 0.75, 0.44 + passo / 2);
    if (!aberto) for (let k = 0; k < 4; k++) c.caixa(passo * 0.5, 0.012, 0.012, '#233b3e', 0, 1.62 - k * 0.045, 0.462);
    if (!aberto) c.bola(0.018, '#c9d2ca', passo * 0.32, 0.98, 0.47);
    placas.push(colar(PLACAS_3.numero(i), 0.2, 0.2, x, aberto ? 1.66 : 1.32, a.maxZ - 0.462, Math.PI));
  });
  const banco = obra.em((b.minX + b.maxX) / 2, (b.minZ + b.maxZ) / 2);
  for (const z of [-0.13, 0, 0.13]) banco.caixa(b.maxX - b.minX, 0.045, 0.1, '#a8794a', 0, 0.43, z, 'madeira');
  for (const x of [-1.6, 0, 1.6]) banco.caixa(0.06, 0.4, 0.34, '#48605f', x, 0.2, 0);
  banco.caixa(0.7, 0.05, 0.36, '#c9d6cf', -1.1, 0.48, 0, 'estofado', [0, 0.2, 0]);
  // Chinelos de criança, esperando em par.
  for (const s of [-1, 1]) banco.caixa(0.075, 0.025, 0.19, '#d9638f', 0.9 + s * 0.06, 0.013, -0.45, 'liso', [0, s * 0.12, 0]);
}

/** Chuveiros da sala da porta amarela: um deles ainda pinga. */
function chuveiros(obra: Obra): void {
  for (let i = 0; i < 4; i++) {
    const c = obra.em(-18.6 + i * 1.7, 20, Math.PI);
    c.cil(0.02, 0.02, 1.3, '#8a9a98', 0, 1.65, 0.06);
    c.cil(0.02, 0.02, 0.3, '#8a9a98', 0, 2.3, 0.2, 'liso', [Math.PI / 2, 0, 0]);
    c.cil(0.03, 0.1, 0.07, '#8a9a98', 0, 2.27, 0.35);
    for (const s of [-1, 1]) c.cil(0.045, 0.045, 0.04, s < 0 ? '#a33' : '#36a', s * 0.12, 1.1, 0.05, 'liso', [Math.PI / 2, 0, 0]);
    c.caixa(0.03, 2, 0.9, '#7fb0ac', 0.85, 1.1, 0.45);
  }
}

/** Pilhas de boias listradas. */
function criarBoias(): THREE.Object3D {
  const anel = (raio: number, tubo: number, [a, b]: readonly [string, string]): THREE.BufferGeometry => {
    const g = unir(Array.from({ length: 8 }, (_, i) => {
      const gomo = new THREE.TorusGeometry(raio, tubo, 12, 6, Math.PI / 4).rotateZ((i * Math.PI) / 4).rotateX(Math.PI / 2);
      const c = new THREE.Color(i % 2 ? a : b);
      gomo.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: gomo.getAttribute('position').count }, () => [c.r, c.g, c.b]).flat(), 3));
      return gomo;
    }));
    return g;
  };
  const cores = [['#d9638f', '#efe9d8'], ['#3d7fc4', '#efe9d8'], ['#d8a53a', '#efe9d8']] as const;
  const pecas = PONTOS.boias.flatMap(({ x, z }, k) =>
    [0, 1, 2, 3].map((i) => anel(0.33, 0.095, cores[(i + k) % 3]!).rotateY(i * 1.3 + k).translate(x + Math.sin(i * 2 + k) * 0.03, 0.1 + i * 0.18, z + Math.cos(i * 3) * 0.03)),
  );
  return new THREE.Mesh(unir(pecas), fosco('#ffffff', { vertexColors: true, roughness: 0.24 }));
}

function criarBoiaSolta(): THREE.Mesh {
  const g = new THREE.TorusGeometry(0.33, 0.095, 12, 40).rotateX(Math.PI / 2);
  const p = g.getAttribute('position');
  const cores = new Float32Array(p.count * 3);
  const [a, b] = [new THREE.Color('#e2486f'), new THREE.Color('#f6f1e2')];
  for (let i = 0; i < p.count; i++) (Math.floor(((Math.atan2(p.getZ(i), p.getX(i)) + Math.PI) / Math.PI) * 4) % 2 ? a : b).toArray(cores, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  const m = new THREE.Mesh(g, fosco('#ffffff', { vertexColors: true, roughness: 0.2 }));
  m.visible = false;
  return m;
}

/** O Olho no fundo do tanque: só a câmera fotográfica enxerga (camada 1). */
function olho(): THREE.Mesh {
  const [forma, cores]: [number[], number[]] = [[], []];
  const disco = (rx: number, rz: number, y: number, cor: string, ponta = 1): void => {
    const c = new THREE.Color(cor);
    const p = (a: number): number[] => [Math.cos(a) * rx, y, -Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** ponta * rz];
    for (let i = 0; i < 40; i++) {
      forma.push(0, y, 0, ...p((i / 40) * Math.PI * 2), ...p(((i + 1) / 40) * Math.PI * 2));
      for (let k = 0; k < 3; k++) cores.push(c.r, c.g, c.b);
    }
  };
  disco(4.6, 2.9, 0, '#0a2326', 1.5);
  disco(4.3, 2.6, 0.01, '#dfeee6', 1.5);
  disco(2, 2, 0.02, '#0f5a5a');
  disco(1.8, 1.8, 0.03, '#2fb5a4');
  disco(0.8, 0.8, 0.04, '#020607');
  disco(0.22, 0.22, 0.05, '#ffffff');
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(forma, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
  m.name = 'olho';
  m.layers.set(1);
  m.position.set(0, NIVEL + 0.03, -12.6);
  return m;
}

function criarSaida(obra: Obra, atlas: THREE.Texture) {
  const c: Canto = obra.em(0, -20);
  portaNaObra(c, '#7f9a96', '#3f5c5c');
  const placa = new THREE.Mesh(recortar(1.2, 0.45, PLACAS_3.saida, PLACAS_3.tamanho), new THREE.MeshBasicMaterial({ map: atlas }));
  placa.position.set(0, 2.6, -19.96);
  return {
    placa,
    atualizar(tempo: number, aberta: boolean): void {
      (placa.material as THREE.MeshBasicMaterial).color.setScalar(aberta ? 1.6 + 0.15 * Math.sin(tempo * 1.4) : 0.35);
    },
  };
}

export function* criarObjetos(andar: Andar3, luz: LuzDoAndar) {
  const grupo = new THREE.Group();
  const obra = criarObra();
  const atlas = atlasDaPiscina();
  const placas: THREE.BufferGeometry[] = [];
  const drenos = criarDrenos(obra, placas);
  const saida = criarSaida(obra, atlas);
  placas.push(
    colar(PLACAS_3.regras, 0.9, 1.18, -9.97, 1.85, 16.9, Math.PI / 2),
    colar(PLACAS_3.regras, 0.9, 1.18, 9.97, 1.85, 16.9, -Math.PI / 2),
    ...[-4, 4].map((x) => colar(PLACAS_3.fundura, 0.8, 0.25, x, 0.55, -7.91, 0)),
  );
  const buraco = caracol(obra);
  yield;
  const tobogas = criarTobogas(obra);
  const quedas = criarQuedas(obra, luz);
  const bolinhas = criarBolinhas(obra);
  yield;
  vestiario(obra, placas);
  chuveiros(obra);
  const mesa = obra.em(PONTOS.telefone.x, 12.42);
  mesinha(mesa, '#6d8f8c');
  telefone(mesa);
  portaNaObra(obra.em(-20, PONTOS.portaAmarela.z, Math.PI / 2), '#d9b42c', '#5b4124');
  // A chave do armário 11 fica num banquinho, no arco do vestiário.
  const { x: kx, z: kz } = PONTOS.lembranca;
  const banquinho = obra.em(kx, kz);
  banquinho.cil(0.2, 0.2, 0.05, '#a8794a', 0, 0.5, 0, 'madeira');
  for (let i = 0; i < 3; i++) banquinho.cil(0.018, 0.022, 0.5, '#48605f', Math.sin(i * 2.1) * 0.13, 0.25, Math.cos(i * 2.1) * 0.13);
  const chave = new THREE.Mesh(
    unir([recortar(0.17, 0.17, PLACAS_3.chave, PLACAS_3.tamanho).rotateX(-Math.PI / 2 + 0.25).translate(0, 0.56, 0.03)]),
    new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.5, emissive: '#ffffff', emissiveMap: atlas, emissiveIntensity: 0.35 }),
  );
  chave.position.set(kx, 0, kz);
  yield;
  const { mapa, tamanho, recorte } = atlasDeRecados(RECADOS_3);
  const recados = new THREE.Mesh(
    unir(RECADOS_3.map((r, i) => recortar(1.8, 0.9, recorte(i), tamanho).rotateY(r.yaw).translate(r.pos.x + Math.sin(r.yaw) * 0.014, r.altura, r.pos.z + Math.cos(r.yaw) * 0.014))),
    new THREE.MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
  yield;
  const cogumelos = criarCogumelos();
  const regias = cogumelos.find((o) => o.name === 'regias')!;
  yield;
  const fundos = criarFundos();
  yield;
  const solta = criarBoiaSolta();
  const piscina = new THREE.Group();
  piscina.add(
    obra.construir(), new THREE.Mesh(unir(placas), new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.4 })), saida.placa, ...drenos.volantes,
    ...criarEscorregadores(), ...tobogas, ...quedas.malhas, bolinhas.malha, buraco, ...cogumelos, criarBoias(), solta, chave, recados, olho(),
  );
  grupo.add(piscina, fundos.grupo);
  let idade = 0;

  return {
    grupo,
    atualizar(dt: number, tempo: number, atual: Andar3, nivel: readonly number[]): void {
      const nosFundos = atual.zona === 'fundos';
      piscina.visible = !nosFundos;
      fundos.grupo.visible = nosFundos;
      if (nosFundos) return fundos.atualizar(tempo);
      drenos.atualizar(dt, atual.secos);
      quedas.atualizar(tempo, atual.secos);
      bolinhas.atualizar(tempo, atual);
      saida.atualizar(tempo, atual.resolvido);
      chave.visible = !atual.lembranca;
      // As folhas descem com a água do jardim.
      regias.position.y = RASO + 0.02 + (NIVEL + 0.012 - RASO - 0.02) * Math.min(nivel[0]!, nivel[1]!);
      solta.visible = atual.boia !== null;
      idade = atual.boia ? idade + dt : 0;
      if (!atual.boia) return;
      // Cai de cima, afunda um pouco e fica boiando.
      const queda = Math.max(0, 1.6 - idade * idade * 6);
      solta.position.set(atual.boia.x, NIVEL + 0.03 + queda + Math.sin(tempo * 2.1) * 0.02, atual.boia.z);
      solta.rotation.set(Math.sin(tempo * 1.7) * 0.07, tempo * 0.3, Math.cos(tempo * 1.4) * 0.07);
    },
  };
}
