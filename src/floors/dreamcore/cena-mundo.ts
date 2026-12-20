import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarRng } from '../../core/rng';
import { bloco, fosco, malha } from '../../render/malhas';
import { caminho, grama, placaPare } from '../../render/texturas';
import { criarCeu, type EstadoDoCeu } from './cena-ceu';
import { criarObra } from '../../render/obra';
import { ARVORES, CAMINHOS, PONTOS, colinasDoAndar1, terrenoLivre } from './layout';

function colinas(): THREE.Group {
  const grupo = new THREE.Group();
  const material = fosco('#ffffff', { map: grama([10, 6]) });
  for (const { x, z, raio, altura } of colinasDoAndar1()) {
    const colina = malha(new THREE.SphereGeometry(raio, 24, 16), material, x, -altura, z);
    colina.castShadow = false;
    grupo.add(colina);
  }
  return grupo;
}

/** Tufos de grama que balançam e flores salpicadas, só onde não há casa nem trilha. */
function vegetacao() {
  const rng = criarRng(61);
  const laminas = [-0.07, 0, 0.07].map((x, i) => {
    const lamina = new THREE.ConeGeometry(0.035, 0.24 + i * 0.03, 3);
    lamina.rotateZ(-x * 3);
    lamina.translate(x, 0.12, (i - 1) * 0.04);
    return lamina;
  });
  const tufo = mergeGeometries(laminas);
  laminas.forEach((l) => l.dispose());

  const vento = { value: 0 };
  const verde = fosco('#ffffff');
  verde.onBeforeCompile = (shader) => {
    shader.uniforms.tempo = vento;
    shader.vertexShader = `uniform float tempo;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      transformed.x += sin(tempo * 1.7 + instanceMatrix[3].x * 0.6 + instanceMatrix[3].z * 0.4) * position.y * 0.22;`,
    );
  };

  const semear = (geometria: THREE.BufferGeometry, material: THREE.Material, quantos: number, altura: number, cores: string[]) => {
    const malhaDeInstancias = new THREE.InstancedMesh(geometria, material, quantos);
    const matriz = new THREE.Matrix4();
    const cor = new THREE.Color();
    const giro = new THREE.Quaternion();
    const eixo = new THREE.Vector3(0, 1, 0);
    let plantados = 0;
    for (let i = 0; i < quantos * 3 && plantados < quantos; i++) {
      const p = { x: rng() * 78 - 39, z: rng() * 78 - 39 };
      if (!terrenoLivre(p)) continue;
      const tamanho = 0.7 + rng() * 0.8;
      giro.setFromAxisAngle(eixo, rng() * Math.PI * 2);
      matriz.compose(new THREE.Vector3(p.x, altura, p.z), giro, new THREE.Vector3(tamanho, tamanho, tamanho));
      malhaDeInstancias.setMatrixAt(plantados, matriz);
      malhaDeInstancias.setColorAt(plantados, cor.set(cores[Math.floor(rng() * cores.length)]!));
      plantados++;
    }
    malhaDeInstancias.count = plantados;
    malhaDeInstancias.receiveShadow = true;
    return malhaDeInstancias;
  };

  const grupo = new THREE.Group();
  grupo.add(
    semear(tufo, verde, 4200, 0, ['#8fd874', '#6fc466', '#b4e682']),
    semear(new THREE.OctahedronGeometry(0.06), fosco('#ffffff'), 650, 0.17, ['#ff8fb4', '#ffe066', '#ffffff', '#c9a0ff']),
  );
  return { grupo, atualizar: (tempo: number) => void (vento.value = tempo) };
}

function fita(pontos: [number, number][], largura: number, material: THREE.Material): THREE.Mesh {
  const curva = new THREE.CatmullRomCurve3(pontos.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const trechos = 90;
  const posicoes: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= trechos; i++) {
    const t = i / trechos;
    const p = curva.getPointAt(t);
    const d = curva.getTangentAt(t);
    for (const lado of [-1, 1]) {
      posicoes.push(p.x + d.z * lado * (largura / 2), 0.02, p.z - d.x * lado * (largura / 2));
      uvs.push((lado + 1) / 2, t);
    }
    if (i < trechos) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  const malhaDoCaminho = new THREE.Mesh(geometria, material);
  malhaDoCaminho.receiveShadow = true;
  return malhaDoCaminho;
}

function cerca(): THREE.Group {
  const lugares: [number, number][] = [];
  for (let n = -40; n <= 40; n += 1.25) lugares.push([n, -40], [n, 40], [-40, n], [40, n]);
  for (let z = 28; z < 40; z += 0.6) lugares.push([-3, z], [3, z]);
  const estacas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), fosco('#fdf8f2'), lugares.length);
  const matriz = new THREE.Matrix4();
  lugares.forEach(([x, z], i) => estacas.setMatrixAt(i, matriz.makeTranslation(x, 0.55, z)));
  estacas.castShadow = true;
  const grupo = new THREE.Group();
  grupo.add(estacas);
  const material = fosco('#f4ede6');
  // Duas travessas por trecho, como numa cerca de verdade.
  for (const y of [0.38, 0.82]) {
    for (const s of [-40, 40]) grupo.add(bloco(80, 0.09, 0.05, material, 0, y, s), bloco(0.05, 0.09, 80, material, s, y, 0));
    for (const x of [-3, 3]) grupo.add(bloco(0.05, 0.09, 11.6, material, x, y, 33.8));
  }
  return grupo;
}

function placaEEscada(): THREE.Group {
  const grupo = new THREE.Group();
  const poste = fosco('#c9c9d2', { metalness: 0.6, roughness: 0.4 });
  const placa = malha(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 8), fosco('#c8252c'), PONTOS.placa.x, 2.2, PONTOS.placa.z);
  placa.rotation.set(Math.PI / 2, Math.PI / 8, 0);
  const letreiro = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), fosco('#ffffff', { map: placaPare() }));
  letreiro.position.set(PONTOS.placa.x, 2.2, PONTOS.placa.z + 0.04);
  grupo.add(bloco(0.09, 2.2, 0.09, poste, PONTOS.placa.x, 1.1, PONTOS.placa.z), placa, letreiro);
  const { x, z } = PONTOS.escada;
  const madeiraClara = fosco('#f3e2c4');
  for (const lado of [-0.4, 0.4]) grupo.add(bloco(0.09, 26, 0.09, madeiraClara, x + lado, 13, z));
  for (let y = 0.4; y < 26; y += 0.45) grupo.add(bloco(0.8, 0.06, 0.06, madeiraClara, x, y, z));
  grupo.add(bloco(2.6, 0.3, 2.6, fosco('#6f5a86'), x, 26.2, z));
  return grupo;
}

/** Árvores de algodão-doce, nos mesmos lugares das caixas de colisão. */
function arvores(): THREE.Group {
  const obra = criarObra();
  const rng = criarRng(31);
  const copas = ['#ff9fc0', '#c9a0ee', '#8fd9a8', '#ffc58f'];
  for (const { x, z, tamanho } of ARVORES) {
    const c = obra.em(x, z, rng() * Math.PI);
    const cor = copas[Math.floor(rng() * copas.length)]!;
    // A copa começa acima de 2,6 m para a câmera em terceira pessoa não entrar nela.
    const copa = 2.7 + 1.1 * tamanho;
    c.cil(0.14, 0.26, copa, '#7a5340', 0, copa / 2, 0);
    for (const lado of [-1, 1]) c.cil(0.04, 0.09, 1.1, '#7a5340', lado * 0.3, copa - 0.55, 0, 'liso', [0, 0, -lado * 0.75]);
    c.bola(0.95 * tamanho, cor, 0, copa, 0);
    // Copa fofa: muitos tufos, mais escuros embaixo e mais claros em cima.
    for (let i = 0; i < 22; i++) {
      const volta = i * 2.4;
      const alto = (i / 21) * 2 - 1;
      const raio = Math.sqrt(1 - alto * alto * 0.8) * 0.9;
      const tom = new THREE.Color(cor).multiplyScalar(0.8 + 0.2 * (alto + 1) + rng() * 0.12);
      const x0 = Math.cos(volta) * raio * tamanho;
      const z0 = Math.sin(volta) * raio * tamanho;
      c.bola((0.32 + rng() * 0.2) * tamanho, tom, x0, copa + alto * 0.75 * tamanho, z0);
    }
  }
  return obra.construir();
}

/** Manchas de tom no gramado, para o chão não parecer um tapete repetido. */
function manchado(geometria: THREE.PlaneGeometry): THREE.PlaneGeometry {
  const rng = criarRng(73);
  const p = geometria.getAttribute('position');
  const cores = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i), p.getY(i)];
    const onda = Math.sin(x * 0.23) * Math.sin(y * 0.19) + Math.sin(x * 0.61 + y * 0.47) * 0.5;
    const tom = 0.9 + onda * 0.09 + (rng() - 0.5) * 0.12;
    cores.set([tom, tom * 1.01, tom * 0.94], i * 3);
  }
  geometria.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  return geometria;
}

export function criarMundo() {
  const grupo = new THREE.Group();
  const chao = new THREE.Mesh(manchado(new THREE.PlaneGeometry(260, 260, 180, 180)), fosco('#ffffff', { map: grama([22, 22]), vertexColors: true }));
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  const rosa = fosco('#ffffff', { map: caminho(), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  const ceu = criarCeu();
  const planta = vegetacao();
  grupo.add(
    ceu.grupo,
    chao,
    colinas(),
    planta.grupo,
    ...CAMINHOS.map(({ largura, pontos }) => fita(pontos.map(([x, z]) => [x, z]), largura, rosa)),
    cerca(),
    placaEEscada(),
    arvores(),
  );
  return {
    grupo,
    atualizar(dt: number, tempo: number, camera: THREE.Camera, estado: EstadoDoCeu): void {
      planta.atualizar(tempo);
      ceu.atualizar(dt, tempo, camera, estado);
    },
  };
}
