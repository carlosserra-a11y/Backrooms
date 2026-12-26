import * as THREE from 'three';
import { degrauSuave, limitar } from '../core/math';
import { lateralDe, MEIO_CORPO, MEIO_ROSTO, type Vulto } from '../fear/vultos';
import { textura } from './texturas';

type Ponto = readonly [number, number];

const ALTURA_CORPO = 2.04;
const ALTURA_ROSTO = 0.9;
const MEIO_DO_ROSTO = 1.5;
const ALTURA_DA_MAO = 1.36;
/** O rosto ocupa a parte esquerda da textura; a mão, o canto de cima à direita. */
const PARTE_DO_ROSTO = 2 / 3;
const [DEDOS, PUNHO, ALTURA_MAO] = [0.13, 0.04, 0.255];

function traco(g: CanvasRenderingContext2D, cor: string, largura: number, pontos: readonly Ponto[]): void {
  g.strokeStyle = cor;
  g.lineWidth = largura;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  for (const [x, y] of pontos) g.lineTo(x, y);
  g.stroke();
}

function mancha(g: CanvasRenderingContext2D, cor: string, x: number, y: number, rx: number, ry: number, giro = 0): void {
  g.fillStyle = cor;
  g.beginPath();
  g.ellipse(x, y, rx, ry, giro, 0, Math.PI * 2);
  g.fill();
}

/** Cabeça comprida, caída para o lado: órbitas fundas e dois olhos pálidos. `r` = meia largura. */
function cabeca(g: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  g.save();
  g.translate(x, y);
  g.rotate(0.27);
  g.shadowColor = '#08070b';
  g.shadowBlur = r * 0.16;
  const pele = g.createRadialGradient(r * 0.15, -r * 0.1, r * 0.1, 0, 0, r * 1.6);
  pele.addColorStop(0, '#2b272d');
  pele.addColorStop(0.6, '#18151b');
  pele.addColorStop(1, '#09080c');
  g.fillStyle = pele;
  g.beginPath();
  g.moveTo(0, -r * 1.5);
  g.bezierCurveTo(r * 1.15, -r * 1.5, r * 1.1, -r * 0.1, r * 0.72, r * 0.62);
  g.bezierCurveTo(r * 0.5, r * 1.35, r * 0.2, r * 1.62, 0, r * 1.62);
  g.bezierCurveTo(-r * 0.2, r * 1.62, -r * 0.5, r * 1.35, -r * 0.72, r * 0.62);
  g.bezierCurveTo(-r * 1.1, -r * 0.1, -r * 1.15, -r * 1.5, 0, -r * 1.5);
  g.fill();
  g.shadowBlur = r * 0.2;
  for (const s of [-1, 1]) {
    mancha(g, '#050407', s * r * 0.42, -r * 0.12, r * 0.27, r * 0.33, s * 0.2);
    mancha(g, 'rgba(6,5,8,0.55)', s * r * 0.5, r * 0.6, r * 0.16, r * 0.42, s * 0.25);
  }
  mancha(g, 'rgba(6,5,8,0.7)', 0, r * 0.45, r * 0.11, r * 0.16);
  mancha(g, '#050407', 0, r * 1.02, r * 0.24, r * 0.1);
  g.shadowColor = '#8f8a9c';
  g.shadowBlur = r * 0.1;
  for (const s of [-1, 1]) mancha(g, '#b8b3c0', s * r * 0.4, -r * 0.1, r * 0.062, r * 0.062);
  g.restore();
}

/** Corpo inteiro, alto e magro. O lado que aparece é o direito do desenho. */
const corpoInteiro = () =>
  textura(384, 1152, (g, w) => {
    const sombra = g.createLinearGradient(0, 0, w, 0);
    sombra.addColorStop(0.3, '#060509');
    sombra.addColorStop(0.72, '#141218');
    sombra.addColorStop(1, '#09080c');
    g.shadowColor = '#060509';
    g.shadowBlur = 9;
    const membro = (largura: number, pontos: readonly Ponto[]) => traco(g, '#0c0a0f', largura, pontos);
    membro(44, [[172, 610], [162, 860], [170, 1118]]);
    membro(44, [[222, 610], [236, 850], [224, 1118]]);
    membro(20, [[166, 1126], [140, 1136]]);
    membro(20, [[228, 1126], [256, 1136]]);
    // O braço de dentro sobe até a beirada em que ele se segura.
    membro(26, [[146, 262], [92, 400], [60, 392]]);
    g.fillStyle = sombra;
    g.beginPath();
    g.moveTo(206, 176);
    g.bezierCurveTo(168, 220, 122, 214, 132, 290);
    g.bezierCurveTo(150, 420, 148, 500, 146, 640);
    g.lineTo(250, 640);
    g.bezierCurveTo(244, 500, 268, 400, 272, 290);
    g.bezierCurveTo(280, 224, 250, 214, 238, 176);
    g.fill();
    membro(25, [[262, 266], [290, 440], [286, 640]]);
    for (const [i, comprido] of [84, 104, 98, 76].entries()) {
      const x = 274 + i * 8;
      traco(g, '#100e13', 8, [[x, 640], [x + (i - 1.5) * 5, 640 + comprido * 0.5], [x + (i - 1.5) * 3, 640 + comprido]]);
    }
    traco(g, '#0e0c11', 32, [[222, 210], [232, 150]]);
    cabeca(g, 237, 112, 41);
    // Costelas de leve: de perto não é um recorte chapado.
    for (let i = 0; i < 5; i++) traco(g, 'rgba(44,39,46,0.35)', 4, [[214, 322 + i * 25], [236, 330 + i * 25], [254, 322 + i * 25]]);
  });

/** Rosto que espia, com o ombro caindo para trás do abrigo, e a mão que segura a beirada. */
const rostoEMao = () =>
  textura(768, 768, (g) => {
    g.shadowColor = '#060509';
    g.shadowBlur = 12;
    g.fillStyle = '#0b090e';
    g.beginPath();
    g.moveTo(296, 300);
    g.bezierCurveTo(270, 420, 130, 430, 12, 520);
    g.lineTo(12, 756);
    g.lineTo(120, 756);
    g.bezierCurveTo(250, 690, 340, 560, 352, 330);
    g.fill();
    cabeca(g, 341, 247, 78);
    // Dedos longos, da direita (atrás da beirada) para a esquerda.
    g.shadowBlur = 6;
    traco(g, '#121015', 74, [[742, 150], [742, 250]]);
    const dedos: readonly (readonly Ponto[])[] = [
      [[736, 112], [664, 74], [590, 66], [552, 78]],
      [[732, 160], [648, 134], [570, 136], [528, 152]],
      [[732, 208], [650, 196], [574, 206], [534, 226]],
      [[736, 256], [664, 258], [604, 278], [572, 300]],
    ];
    for (const dedo of dedos) {
      traco(g, '#17141a', 23, dedo);
      traco(g, '#2b272d', 7, dedo.slice(0, 3).map(([x, y]) => [x, y - 5] as const));
      const [x, y] = dedo[2]!;
      mancha(g, '#211d23', x, y, 14, 13);
    }
  });

const folha = (largura: number, altura: number) => new THREE.PlaneGeometry(largura, altura);

/** Corta o que já passou do eixo do abrigo, para não sobrar nada do outro lado de um tronco fino. */
function cortar(geometria: THREE.BufferGeometry, meio: number, parte: number, inicio: number): void {
  const pos = geometria.getAttribute('position');
  const uv = geometria.getAttribute('uv');
  const x = limitar(inicio, -meio, meio);
  for (const i of [0, 2]) {
    pos.setX(i, x);
    uv.setX(i, ((x + meio) / (2 * meio)) * parte);
    uv.setX(i + 1, parte);
  }
  pos.needsUpdate = uv.needsUpdate = true;
}

export function criarFigura() {
  const materialCorpo = new THREE.MeshBasicMaterial({ map: corpoInteiro(), transparent: true, depthWrite: false, opacity: 0, fog: true });
  const materialRosto = new THREE.MeshBasicMaterial({ map: rostoEMao(), transparent: true, depthWrite: false, opacity: 0, fog: true });

  const corpo = new THREE.Mesh(folha(MEIO_CORPO * 2, ALTURA_CORPO).translate(0, ALTURA_CORPO / 2, 0), materialCorpo);
  const rosto = new THREE.Mesh(folha(MEIO_ROSTO * 2, ALTURA_ROSTO), materialRosto);
  // Articulada na beirada: encolher em x é a mão escorregando para trás dela.
  const mao = new THREE.Mesh(folha(DEDOS + PUNHO, ALTURA_MAO).translate((PUNHO - DEDOS) / 2, 0, 0), materialRosto);
  const uv = mao.geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, PARTE_DO_ROSTO + uv.getX(i) * (1 - PARTE_DO_ROSTO), 0.5 + uv.getY(i) * 0.5);
  mao.renderOrder = 1;

  const malha = new THREE.Group();
  malha.add(corpo, rosto, mao);
  malha.visible = false;

  function passando(vulto: Vulto, tempo: number, camera: THREE.Camera): void {
    const fase = 1 - vulto.resta / vulto.duracao;
    corpo.visible = true;
    rosto.visible = mao.visible = false;
    cortar(corpo.geometry, MEIO_CORPO, 1, -MEIO_CORPO);
    materialCorpo.opacity = Math.min(1, fase * 6, (1 - fase) * 3);
    corpo.position.set(vulto.pos.x + Math.sin(tempo * 61) * 0.025, 0, vulto.pos.z);
    corpo.rotation.y = Math.atan2(camera.position.x - vulto.pos.x, camera.position.z - vulto.pos.z);
    corpo.scale.set(1.4, 1.08, 1);
  }

  /** Refeito a partir da câmera, e não do jogador: em terceira pessoa o tronco também precisa tapar. */
  function escondendo(vulto: Vulto, tempo: number, camera: THREE.Camera): void {
    const { centro, lado, borda, recuo, exposto, espia } = vulto.abrigo!;
    const dx = centro.x - camera.position.x;
    const dz = centro.z - camera.position.z;
    const longe = Math.hypot(dx, dz) || 1;
    const [fx, fz] = [dx / longe, dz / longe];
    const giro = Math.atan2(-fx, -fz);
    const lateral = lateralDe(vulto.abrigo!);
    const respira = Math.sin(tempo * 1.5);

    const figura = espia ? rosto : corpo;
    const meio = espia ? MEIO_ROSTO : MEIO_CORPO;
    const sumido = lateral <= -meio + 0.002;
    corpo.visible = !espia && !sumido;
    rosto.visible = espia && !sumido;
    cortar(figura.geometry, meio, espia ? PARTE_DO_ROSTO : 1, -lateral);
    // Direita de quem olha = (-fz, fx).
    figura.position.set(centro.x + fx * recuo - fz * lado * lateral, espia ? MEIO_DO_ROSTO + respira * 0.005 : 0, centro.z + fz * recuo + fx * lado * lateral);
    figura.rotation.y = giro;
    figura.scale.set(lado, 1 + respira * 0.005, 1);

    const chega = degrauSuave(0, 0.14, 1 - vulto.resta / vulto.duracao);
    const opacidade = espia ? degrauSuave(0, 0.2, exposto) : chega;
    materialCorpo.opacity = materialRosto.opacity = opacidade;

    const segura = degrauSuave(0.08, 0.5, exposto);
    mao.visible = segura > 0.02;
    // À frente do tronco, da folha ou da parede, na altura do peito.
    const frente = vulto.jeito === 'porta' ? 0.22 : recuo - 0.08;
    mao.position.set(centro.x - fx * frente - fz * lado * borda, ALTURA_DA_MAO, centro.z - fz * frente + fx * lado * borda);
    mao.rotation.y = giro;
    mao.scale.set(lado * Math.max(0.02, segura), 1, 1);
  }

  return {
    malha,
    atualizar(vulto: Vulto | null, tempo: number, camera: THREE.Camera): void {
      malha.visible = vulto !== null;
      if (!vulto) return;
      if (vulto.abrigo) escondendo(vulto, tempo, camera);
      else passando(vulto, tempo, camera);
    },
  };
}
