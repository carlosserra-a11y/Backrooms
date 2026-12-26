import * as THREE from 'three';
import { v, type Vec2 } from '../../core/math';
import { criarObra, type Canto } from '../../render/obra';
import { criarFundos, mesinha, portaNaObra, unir } from './cena-fundos';
import { criarZumbido } from './cena-zumbido';
import { horaDoDisjuntor, horaEscrita, type EstadoAndar2 } from './estado';
import { ALTURA_DO_FORRO, centroDe, letraDoPonto, LIMITES, PONTOS, QUADRADO } from './layout';
import { RECADOS } from './recados';
import type { Andar2 } from './regras';
import { atlasDePlacas, atlasDeRecados, atlasDeRelogios, CURSOR, luzNoChao, PLACAS, recortar, telaDoMonitor } from './texturas';

/** Pé da parede atrás de um ponto, e o giro que faz +z local apontar para a sala. */
interface Encosto extends Vec2 {
  giro: number;
}

export function encosto(p: Vec2): Encosto {
  const lados = [[0, -1, 0], [0, 1, Math.PI], [-1, 0, Math.PI / 2], [1, 0, -Math.PI / 2]] as const;
  for (const [dx, dz, giro] of lados) {
    const alem = v(p.x + dx * 0.6, p.z + dz * 0.6);
    if (letraDoPonto(alem) !== '#') continue;
    const c = centroDe(Math.floor((alem.x - LIMITES.minX) / QUADRADO), Math.floor((alem.z - LIMITES.minZ) / QUADRADO));
    return { x: dx ? c.x - dx : p.x, z: dz ? c.z - dz : p.z, giro };
  }
  return { x: p.x, z: p.z, giro: 0 };
}

const naParede = (g: THREE.BufferGeometry, e: Encosto): THREE.BufferGeometry => g.rotateY(e.giro).translate(e.x, 0, e.z);

/** Disjuntor `i` já caiu? Mesma conta de `andar.apagados`, sem criar listas a cada quadro. */
const caiu = (e: EstadoAndar2, i: number): boolean => {
  const posicao = e.ordem.indexOf(i);
  return posicao >= 0 && posicao < e.desligados;
};

const fio = (c: Canto, pontos: readonly (readonly [number, number, number])[], raio: number, cor: string): void =>
  c.peca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p))), 18, raio, 5), cor, 0, 0, 0);

function criarMonitor(obra: ReturnType<typeof criarObra>) {
  const e = encosto(PONTOS.monitor);
  const c = obra.em(e.x, e.z, e.giro);
  const [bege, sombra, escuro] = ['#cfc3a0', '#b3a683', '#2a2720'];
  c.caixa(1.2, 0.04, 0.7, '#8a6a44', 0, 0.73, 0.4, 'madeira');
  for (const s of [-1, 1]) c.caixa(0.04, 0.7, 0.62, '#6f5334', s * 0.56, 0.36, 0.4, 'madeira');
  c.caixa(1.1, 0.4, 0.03, '#6f5334', 0, 0.5, 0.1, 'madeira');
  // Gabinete deitado, com fendas e disquete, e o monitor por cima.
  c.caixa(0.5, 0.13, 0.42, bege, 0, 0.815, 0.3);
  c.caixa(0.17, 0.012, 0.012, escuro, 0.13, 0.84, 0.512);
  c.caixa(0.05, 0.022, 0.014, sombra, -0.19, 0.82, 0.514);
  for (let i = 0; i < 6; i++) c.caixa(0.1, 0.004, 0.012, escuro, -0.04, 0.785 + i * 0.01, 0.511);
  c.bola(0.006, '#8dff9a', 0.215, 0.79, 0.513, 'brilho');
  c.cil(0.13, 0.16, 0.05, sombra, 0, 0.9, 0.29);
  c.caixa(0.62, 0.53, 0.2, bege, 0, 1.185, 0.33);
  c.caixa(0.46, 0.4, 0.2, sombra, 0, 1.18, 0.16);
  c.caixa(0.62, 0.055, 0.075, bege, 0, 1.4275, 0.465);
  c.caixa(0.62, 0.12, 0.075, bege, 0, 0.98, 0.465);
  for (const s of [-1, 1]) c.caixa(0.062, 0.37, 0.075, bege, s * 0.279, 1.22, 0.465);
  for (let i = 0; i < 3; i++) c.cil(0.011, 0.011, 0.014, escuro, 0.16 + i * 0.04, 0.965, 0.508, 'liso', [Math.PI / 2, 0, 0]);
  // Teclado e mouse.
  c.caixa(0.46, 0.022, 0.17, bege, -0.06, 0.763, 0.64);
  for (let l = 0; l < 4; l++) for (let k = 0; k < 14; k++) c.caixa(0.026, 0.012, 0.026, k > 0 && k < 11 ? '#e4dabd' : sombra, -0.265 + k * 0.0315, 0.779, 0.582 + l * 0.031);
  c.caixa(0.2, 0.012, 0.024, '#e4dabd', -0.1, 0.779, 0.706);
  c.caixa(0.06, 0.03, 0.1, bege, 0.3, 0.765, 0.64);
  fio(c, [[0.3, 0.77, 0.59], [0.33, 0.758, 0.45], [0.28, 0.77, 0.2]], 0.004, sombra);
  fio(c, [[-0.06, 0.765, 0.56], [-0.3, 0.757, 0.5], [-0.27, 0.79, 0.2]], 0.005, sombra);
  // Cabos que descem do forro e entram por trás do gabinete.
  const alto = ALTURA_DO_FORRO + 0.03;
  [['#17150f', 0.3, 0.014], ['#3a352b', 0.36, 0.01], ['#17150f', 0.43, 0.017], ['#6b2a1f', 0.48, 0.008], ['#23303a', 0.4, 0.009]].forEach(([cor, x, raio], i) => {
    const px = x as number;
    fio(c, [[px, alto, 0.12 + i * 0.03], [px + 0.05, 2, 0.07], [px - 0.03, 1.3, 0.09 + i * 0.012], [px + 0.04, 0.9, 0.07], [0.2, 0.83, 0.11]], raio as number, cor as string);
  });

  const grupo = new THREE.Group();
  grupo.position.set(e.x, 0, e.z);
  grupo.rotation.y = e.giro;
  const imagem = telaDoMonitor();
  const vidro = new THREE.SphereGeometry(1.1, 20, 14, Math.PI / 2 - 0.229, 0.458, Math.PI / 2 - 0.164, 0.328);
  const tela = new THREE.Mesh(vidro, new THREE.MeshBasicMaterial({ map: imagem.mapa, color: new THREE.Color(1.3, 1.3, 1.3) }));
  tela.position.set(0, 1.22, 0.482 - 1.1);
  const [L, A] = [0.5, 0.36];
  const cursor = new THREE.Mesh(new THREE.PlaneGeometry((CURSOR.l / CURSOR.tela[0]) * L, (CURSOR.a / CURSOR.tela[1]) * A), new THREE.MeshBasicMaterial({ color: '#8dffb0' }));
  cursor.position.set((CURSOR.x / CURSOR.tela[0] - 0.5) * L, 1.22 + (0.5 - CURSOR.y / CURSOR.tela[1]) * A, 0.478);
  const varredura = new THREE.Mesh(
    new THREE.PlaneGeometry(0.49, 0.05),
    new THREE.MeshBasicMaterial({ color: '#6dffa0', transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  varredura.position.z = 0.486;
  grupo.add(tela, cursor, varredura);

  return {
    grupo,
    desenhar: (e: EstadoAndar2): void =>
      imagem.desenhar([0, 1, 2].map((i) => (e.relogios.includes(i) ? horaEscrita(horaDoDisjuntor(e.ordem, i)) : null)), [0, 1, 2].map((i) => caiu(e, i)), e.resolvido),
    atualizar(tempo: number): void {
      cursor.visible = tempo % 1.1 < 0.6;
      varredura.position.y = 1.375 - ((tempo * 0.16) % 1) * 0.31;
    },
  };
}

const LIGADA = 0.62;
const DESLIGADA = Math.PI - 0.62;

function criarDisjuntores(obra: ReturnType<typeof criarObra>, cartazes: THREE.BufferGeometry[]) {
  const grupo = new THREE.Group();
  const punho = unir([
    new THREE.BoxGeometry(0.035, 0.2, 0.025).translate(0, 0.1, 0),
    new THREE.CylinderGeometry(0.022, 0.022, 0.14, 12).rotateZ(Math.PI / 2).translate(0, 0.2, 0),
  ]);
  const vermelho = new THREE.MeshStandardMaterial({ color: '#a3271f', roughness: 0.45 });
  const pilotos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 14, 10), new THREE.MeshBasicMaterial(), 3);
  const lugar = new THREE.Matrix4();
  const alavancas = PONTOS.disjuntores.map((ponto, i) => {
    const e = encosto(ponto);
    const c = obra.em(e.x, e.z, e.giro);
    c.caixa(0.58, 0.92, 0.16, '#878a80', 0, 1.4, 0.08);
    c.caixa(0.52, 0.86, 0.014, '#9da094', 0, 1.4, 0.166);
    c.caixa(0.05, 0.3, 0.012, '#15140f', 0, 1.2, 0.176);
    c.cil(0.045, 0.045, 0.012, '#24231d', -0.17, 1.2, 0.176, 'liso', [Math.PI / 2, 0, 0]);
    for (const y of [1.08, 1.72]) c.cil(0.012, 0.012, 0.09, '#5c5e56', -0.29, y, 0.166);
    // Conduíte até o forro, com luva e abraçadeira.
    c.cil(0.028, 0.028, ALTURA_DO_FORRO - 1.84, '#8f918a', 0.17, (ALTURA_DO_FORRO + 1.84) / 2, 0.06);
    c.cil(0.04, 0.04, 0.05, '#74766e', 0.17, 1.88, 0.06);
    c.caixa(0.12, 0.025, 0.012, '#74766e', 0.17, 2.6, 0.092);
    cartazes.push(
      naParede(recortar(0.32, 0.32, PLACAS.setor(i), PLACAS.tamanho).translate(-0.06, 1.63, 0.176), e),
      naParede(recortar(0.15, 0.3, PLACAS.chave, PLACAS.tamanho).translate(0.16, 1.2, 0.176), e),
      naParede(recortar(0.52, 0.52, PLACAS.setor(i), PLACAS.tamanho).translate(-0.12, 2.16, 0.02), e),
    );
    const alavanca = new THREE.Mesh(punho, vermelho);
    const frente = v(Math.sin(e.giro), Math.cos(e.giro));
    alavanca.position.set(e.x + frente.x * 0.175, 1.2, e.z + frente.z * 0.175);
    alavanca.rotation.set(LIGADA, e.giro, 0, 'YXZ');
    pilotos.setMatrixAt(i, lugar.makeTranslation(e.x + frente.x * 0.18 - frente.z * 0.17, 1.2, e.z + frente.z * 0.18 + frente.x * 0.17));
    return alavanca;
  });
  const [aceso, apagado] = [new THREE.Color('#9dff8a').multiplyScalar(1.4), new THREE.Color('#161a12')];
  for (let i = 0; i < 3; i++) pilotos.setColorAt(i, aceso);
  // As três peças ficam longe uma da outra: o limite precisa cobrir todas.
  pilotos.computeBoundingSphere();
  grupo.add(...alavancas, pilotos);
  let primeira = true;
  const antes = [false, false, false];
  return {
    grupo,
    atualizar(dt: number, estado: EstadoAndar2): void {
      for (let i = 0; i < 3; i++) {
        const baixa = caiu(estado, i);
        const alvo = baixa ? DESLIGADA : LIGADA;
        const giro = alavancas[i]!.rotation;
        // Quem continua um jogo salvo já encontra a alavanca no lugar.
        giro.x = primeira ? alvo : giro.x + (alvo - giro.x) * Math.min(1, dt * 9);
        if (!primeira && antes[i] === baixa) continue;
        antes[i] = baixa;
        pilotos.setColorAt(i, baixa ? apagado : aceso);
        pilotos.instanceColor!.needsUpdate = true;
      }
      primeira = false;
    },
  };
}

/** Relógio de escola ao lado de cada disjuntor. O mostrador brilha um pouco: dá para achar no escuro. */
function criarRelogios(obra: ReturnType<typeof criarObra>, ordem: readonly number[]): THREE.Mesh {
  const mostradores = PONTOS.relogios.map((r, i) => {
    const giro = r.z < 0 ? 0 : Math.PI;
    const c = obra.em(r.x, r.z, giro);
    c.cil(0.3, 0.3, 0.07, '#2a251c', 0, 1.75, 0.035, 'liso', [Math.PI / 2, 0, 0]);
    const face = new THREE.CircleGeometry(0.262, 32);
    const uv = face.getAttribute('uv');
    for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / 3);
    return face.translate(0, 1.75, 0.074).rotateY(giro).translate(r.x, 0, r.z);
  });
  const mapa = atlasDeRelogios([0, 1, 2].map((i) => horaDoDisjuntor(ordem, i)));
  return new THREE.Mesh(unir(mostradores), new THREE.MeshStandardMaterial({ map: mapa, color: '#a8a190', roughness: 0.9, emissive: '#ffffff', emissiveMap: mapa, emissiveIntensity: 0.05 }));
}

/** Telefone vermelho de disco, com gancho e fio em espiral. */
export function telefone(c: Canto): void {
  const vermelho = '#a5141f';
  c.caixa(0.24, 0.05, 0.22, vermelho, 0, 0.73, 0);
  c.caixa(0.2, 0.06, 0.15, vermelho, 0, 0.77, -0.02, 'liso', [0.35, 0, 0]);
  c.cil(0.062, 0.066, 0.014, '#e8dfc8', 0, 0.79, 0.045, 'liso', [0.6, 0, 0]);
  c.cil(0.024, 0.024, 0.02, vermelho, 0, 0.793, 0.047, 'liso', [0.6, 0, 0]);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.55 - 2.4;
    c.bola(0.008, '#1c1512', Math.sin(a) * 0.045, 0.797 + Math.cos(a) * 0.026, 0.05 - Math.cos(a) * 0.036);
  }
  c.cil(0.017, 0.017, 0.2, vermelho, 0, 0.86, -0.05, 'liso', [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) {
    c.cil(0.034, 0.028, 0.045, vermelho, s * 0.108, 0.842, -0.05);
    c.caixa(0.02, 0.05, 0.03, vermelho, s * 0.05, 0.825, -0.05);
  }
  for (let i = 0; i < 16; i++) c.bola(0.009, '#6d0d14', -0.13 - i * 0.011, 0.74 + Math.sin(i * 1.9) * 0.012 - (i > 11 ? (i - 11) * 0.012 : 0), 0.03 + Math.cos(i * 1.9) * 0.012);
}

/** Porta amarela com uma divisória de escritório e tábuas largadas na frente. */
function portaEscondida(c: Canto): void {
  portaNaObra(c, '#d9b42c', '#7d6733');
  c.caixa(0.95, 1.75, 0.05, '#a3946a', -0.52, 0.88, 0.25, 'estofado', [-0.09, 0, 0]);
  for (const s of [-1, 1]) c.caixa(0.035, 1.78, 0.06, '#6d6a60', -0.52 + s * 0.48, 0.89, 0.25, 'liso', [-0.09, 0, 0]);
  c.caixa(1, 0.035, 0.06, '#6d6a60', -0.52, 1.75, 0.17, 'liso', [-0.09, 0, 0]);
  c.caixa(0.14, 2.3, 0.03, '#8d7440', 0.38, 1.14, 0.24, 'madeira', [-0.1, 0, 0.16]);
}

function criarSaida(obra: ReturnType<typeof criarObra>, cartazes: THREE.BufferGeometry[]) {
  const e = encosto(PONTOS.saida);
  const c = obra.em(e.x, e.z, e.giro);
  portaNaObra(c, '#8b8f88', '#5d6059');
  for (const s of [-1, 1]) {
    c.caixa(0.09, 0.2, 0.04, '#3c3d39', s * 0.6, 1.2, 0.13);
    c.caixa(0.09, 0.03, 0.1, '#3c3d39', s * 0.6, 1.12, 0.18);
  }
  cartazes.push(naParede(recortar(0.64, 0.24, PLACAS.saida, PLACAS.tamanho).translate(0, 2.4, 0.03), e));

  const grupo = new THREE.Group();
  grupo.position.set(e.x, 0, e.z);
  grupo.rotation.y = e.giro;
  // Tranca atravessada, com cadeado: solta, ela gira e fica pendurada de um lado só.
  const tranca = new THREE.Mesh(
    unir([
      new THREE.BoxGeometry(1.34, 0.085, 0.035).translate(0.6, 0, 0),
      new THREE.BoxGeometry(0.11, 0.12, 0.05).translate(1.08, -0.11, 0.03),
      new THREE.TorusGeometry(0.036, 0.01, 6, 14).translate(1.08, -0.04, 0.03),
    ]),
    new THREE.MeshStandardMaterial({ color: '#8c5a2a', roughness: 0.5, metalness: 0.35 }),
  );
  tranca.position.set(-0.6, 1.2, 0.18);
  const chao = new THREE.PlaneGeometry(1.7, 1.5).rotateX(-Math.PI / 2).translate(0, 0.03, 0.85);
  const fresta = new THREE.PlaneGeometry(1.06, 0.035).translate(0, 0.02, 0.092);
  const uv = fresta.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, 0.01);
  const brilho = new THREE.MeshBasicMaterial({ map: luzNoChao(), color: '#a9cbff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  // A textura é mais forte embaixo (v = 0); no chão, isso precisa cair junto da porta.
  const uvChao = chao.getAttribute('uv');
  for (let i = 0; i < uvChao.count; i++) uvChao.setY(i, 1 - uvChao.getY(i));
  const luz = new THREE.Mesh(unir([chao, fresta]), brilho);
  luz.visible = false;
  // Placa de emergência: com tudo apagado, é o que se vê de longe.
  const emergencia = new THREE.Mesh(recortar(0.96, 0.36, PLACAS.saida, PLACAS.tamanho).translate(0, 2.4, 0.05), new THREE.MeshBasicMaterial({ map: atlasDePlacas(), color: new THREE.Color(1.5, 1.7, 1.5) }));
  emergencia.visible = false;
  grupo.add(tranca, luz, emergencia);
  let solta = -1;
  return {
    grupo,
    atualizar(dt: number, tempo: number, aberta: boolean): void {
      const alvo = aberta ? 1 : 0;
      solta = solta < 0 ? alvo : solta + (alvo - solta) * Math.min(1, dt * 3);
      tranca.rotation.z = -1.42 * solta;
      luz.visible = emergencia.visible = solta > 0.01;
      brilho.opacity = solta * (0.5 + 0.06 * Math.sin(tempo * 1.3));
    },
  };
}

/** Abajur de pé sem lâmpada; a etiqueta de preço pendurada é a Lembrança. */
function criarAbajur(obra: ReturnType<typeof criarObra>, material: THREE.Material) {
  const { x, z } = PONTOS.lembranca;
  const c = obra.em(x, z);
  c.cil(0.15, 0.17, 0.035, '#6b5330', 0, 0.02, 0);
  c.cil(0.014, 0.014, 1.3, '#94753c', 0, 0.68, 0);
  c.bola(0.035, '#94753c', 0, 0.72, 0);
  c.cil(0.024, 0.02, 0.07, '#211d16', 0, 1.36, 0);
  c.cil(0.017, 0.017, 0.004, '#050403', 0, 1.397, 0);
  // Cúpula vazada: por fora, por cima da borda e de volta por dentro.
  const perfil = [[0.24, 1.22], [0.15, 1.52], [0.143, 1.52], [0.233, 1.22], [0.24, 1.22]] as const;
  c.peca(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 20), '#bfa877', 0, 0, 0, 'estofado', [0.06, 0, 0.09]);
  for (const a of [0, Math.PI / 2]) c.cil(0.004, 0.004, 0.3, '#94753c', 0, 1.5, 0, 'liso', [0, a, Math.PI / 2]);

  const frente = recortar(0.15, 0.2, PLACAS.etiqueta, PLACAS.tamanho).translate(0, -0.24, 0.002);
  const verso = recortar(0.15, 0.2, PLACAS.etiqueta, PLACAS.tamanho).rotateY(Math.PI).translate(0, -0.24, -0.002);
  const barbante = [0, Math.PI / 2].map((a) => recortar(0.005, 0.16, PLACAS.escuro, PLACAS.tamanho).rotateY(a).translate(0, -0.08, 0));
  const costas = barbante.map((g) => g.clone().rotateY(Math.PI));
  const etiqueta = new THREE.Mesh(unir([frente, verso, ...barbante, ...costas]), material);
  etiqueta.position.set(x - 0.16, 1.25, z + 0.16);
  return etiqueta;
}

function criarRecados(): THREE.Object3D | null {
  if (!RECADOS.length) return null;
  const { mapa, tamanho, recorte } = atlasDeRecados(RECADOS);
  const planos = RECADOS.map((r, i) =>
    recortar(1.8, 0.9, recorte(i), tamanho)
      .rotateY(r.yaw)
      .translate(r.pos.x + Math.sin(r.yaw) * 0.012, r.altura, r.pos.z + Math.cos(r.yaw) * 0.012),
  );
  return new THREE.Mesh(
    unir(planos),
    new THREE.MeshStandardMaterial({ map: mapa, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -4 }),
  );
}

export function* criarObjetos(andar: Andar2) {
  const grupo = new THREE.Group();
  const obra = criarObra();
  const cartazes: THREE.BufferGeometry[] = [];
  const placas = new THREE.MeshStandardMaterial({ map: atlasDePlacas(), roughness: 0.75 });

  const monitor = criarMonitor(obra);
  const disjuntores = criarDisjuntores(obra, cartazes);
  const saida = criarSaida(obra, cartazes);
  const etiqueta = criarAbajur(obra, placas);
  const mesaDoTelefone = obra.em(PONTOS.telefone.x, PONTOS.telefone.z, encosto(PONTOS.telefone).giro);
  mesinha(mesaDoTelefone, '#7a5638');
  telefone(mesaDoTelefone);
  const amarela = encosto(PONTOS.portaAmarela);
  portaEscondida(obra.em(amarela.x, amarela.z, amarela.giro));

  const relogios = criarRelogios(obra, andar.estado.ordem);
  yield;
  const recados = criarRecados();
  yield;
  const fundos = criarFundos();
  yield;
  const zumbido = criarZumbido();
  yield;
  grupo.add(obra.construir(), new THREE.Mesh(unir(cartazes), placas), monitor.grupo, disjuntores.grupo, saida.grupo, etiqueta, relogios, fundos.grupo, zumbido.grupo);
  if (recados) grupo.add(recados);

  let ultimo = '';
  function atualizar(dt: number, tempo: number, atual: Andar2): void {
    const { estado } = atual;
    const agora = `${estado.desligados}|${estado.resolvido}|${estado.relogios.length}`;
    if (agora !== ultimo) {
      ultimo = agora;
      monitor.desenhar(estado);
    }
    monitor.atualizar(tempo);
    disjuntores.atualizar(dt, estado);
    saida.atualizar(dt, tempo, atual.resolvido);
    etiqueta.visible = !atual.lembranca;
    etiqueta.rotation.set(0, -Math.PI / 4 + Math.sin(tempo * 0.7) * 0.35, Math.sin(tempo * 1.1) * 0.05);
    fundos.grupo.visible = atual.zona === 'fundos';
    if (fundos.grupo.visible) fundos.atualizar(tempo);
    zumbido.atualizar(dt, tempo, atual);
  }
  atualizar(0, 0, andar);
  return { grupo, atualizar, bote: zumbido.bote };
}
