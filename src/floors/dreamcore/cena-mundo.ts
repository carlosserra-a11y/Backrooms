import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarRng } from '../../core/rng';
import { desgastar } from '../../render/desgaste';
import { bloco, fosco, malha } from '../../render/malhas';
import { criarObra } from '../../render/obra';
import { acabado } from '../../render/superficies';
import { placaPare } from '../../render/texturas';
import { achatar } from '../salazero/cena';
import { criarCeu, type EstadoDoCeu } from './cena-ceu';
import { criarSonho } from './cena-sonho';
import { criarVegetacao } from './cena-vegetacao';
import { CAMINHOS, PONTOS, colinasDoAndar1 } from './layout';

/** Colinas com faixas de corte e contorno irregular, em vez de esferas perfeitas. */
function colinas(): THREE.Mesh {
  const material = desgastar(acabado('grama', { color: '#c3d6a0' }, [18, 9]), { gramado: 'volta' });
  // Só a calota: o centro fica enterrado a 55% do raio, e o resto nunca aparece.
  const CALOTA = 0.36;
  const pecas = colinasDoAndar1().map(({ x, z, raio, altura }, n) => {
    const g = new THREE.SphereGeometry(raio, 48, 10, 0, Math.PI * 2, 0, Math.PI * CALOTA);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (1 - uv.getY(i)) * CALOTA);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const [px, py, pz] = [p.getX(i), p.getY(i), p.getZ(i)];
      const onda = 1 + 0.05 * Math.sin(px * 0.31 + n) * Math.cos(pz * 0.27 - n * 2) + 0.025 * Math.sin(px * 0.83 + pz * 0.71 + n);
      p.setXYZ(i, px * onda * 1.25, py * onda, pz * onda * 1.1);
    }
    g.computeVertexNormals();
    return g.translate(x, -altura, z);
  });
  const todas = mergeGeometries(pecas, false);
  if (!todas) throw new Error('Não consegui juntar as colinas.');
  const colina = malha(todas, material);
  colina.castShadow = false;
  return colina;
}

function fita(pontos: [number, number][], largura: number, material: THREE.Material): THREE.Mesh {
  const curva = new THREE.CatmullRomCurve3(pontos.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const trechos = 140;
  const comprimento = curva.getLength();
  const posicoes: number[] = [];
  const uvs: number[] = [];
  const bordas: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= trechos; i++) {
    const t = i / trechos;
    const p = curva.getPointAt(t);
    const d = curva.getTangentAt(t);
    for (const lado of [-1, 1]) {
      posicoes.push(p.x + d.z * lado * (largura / 2), 0.02, p.z - d.x * lado * (largura / 2));
      uvs.push(((lado + 1) / 2) * (largura / 1.6), (t * comprimento) / 1.6);
      bordas.push(lado);
    }
    if (i < trechos) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geometria.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometria.setAttribute('borda', new THREE.Float32BufferAttribute(bordas, 1));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  const malhaDoCaminho = new THREE.Mesh(geometria, material);
  malhaDoCaminho.receiveShadow = true;
  return malhaDoCaminho;
}

/** Terra que se desfaz no gramado: a borda é recortada por ruído, não por uma linha. */
function terraBatida(): THREE.MeshStandardMaterial {
  const material = desgastar(
    acabado('terra', { color: '#ecd6d2', side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    { umido: 0.4 },
  );
  const anterior = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    anterior.call(material, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float borda;\nvarying float vBorda;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBorda = borda;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vBorda;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float beira = abs(vBorda) + (dgManchas(vMundo.xz * 2.4) - 0.5) * 0.42 + (dgRuido(vMundo.xz * 17.0) - 0.5) * 0.16;
        diffuseColor.a = 1.0 - smoothstep(0.76, 0.9, beira);
        diffuseColor.rgb *= 1.0 - 0.35 * smoothstep(0.45, 0.85, beira);
        diffuseColor.rgb *= 1.0 - 0.12 * smoothstep(0.16, 0.0, abs(abs(vBorda) - 0.38));`,
      );
  };
  material.customProgramCacheKey = () => 'terra-batida';
  return material;
}

/** Cerca de ripas pontudas, com pequenas diferenças de altura e prumo. */
function cerca(): THREE.Group {
  const rng = criarRng(83);
  const lugares: [number, number, number][] = [];
  const passo = 0.26;
  for (let n = -40; n <= 40; n += passo) lugares.push([n, -40, 0], [n, 40, 0], [-40, n, 1], [40, n, 1]);
  for (let z = 28; z < 40; z += passo) lugares.push([-3, z, 1], [3, z, 1]);
  const perfil = new THREE.Shape([[-0.045, 0], [0.045, 0], [0.045, 0.95], [0, 1.05], [-0.045, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)));
  const ripa = new THREE.ExtrudeGeometry(perfil, { depth: 0.022, bevelEnabled: false }).translate(0, 0, 0.03);
  const tinta = acabado('madeira', { color: '#f3ece0' });
  const estacas = new THREE.InstancedMesh(ripa, tinta, lugares.length);
  const matriz = new THREE.Matrix4();
  const cor = new THREE.Color();
  lugares.forEach(([x, z, lado], i) => {
    const giro = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, lado ? Math.PI / 2 : 0, (rng() - 0.5) * 0.035, 'YXZ'));
    estacas.setMatrixAt(i, matriz.compose(new THREE.Vector3(x, 0, z), giro, new THREE.Vector3(1, 0.96 + rng() * 0.07, 1)));
    estacas.setColorAt(i, cor.setScalar(0.84 + rng() * 0.16));
  });
  estacas.castShadow = true;
  estacas.receiveShadow = true;
  const travessas = new THREE.Group();
  for (const y of [0.3, 0.78]) {
    for (const s of [-40, 40]) travessas.add(bloco(80, 0.075, 0.04, tinta, 0, y, s), bloco(0.04, 0.075, 80, tinta, s, y, 0));
    for (const x of [-3, 3]) travessas.add(bloco(0.04, 0.075, 11.6, tinta, x, y, 33.8));
  }
  const grupo = new THREE.Group();
  grupo.add(estacas, achatar(travessas));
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
  const obra = criarObra();
  const c = obra.em(x, z);
  const pau = '#d8c4a4';
  for (const lado of [-0.4, 0.4]) c.caixa(0.09, 26, 0.09, pau, lado, 13, 0, 'madeira');
  for (let y = 0.4; y < 26; y += 0.45) c.cil(0.026, 0.026, 0.8, pau, 0, y, 0, 'madeira', [0, 0, Math.PI / 2]);
  c.caixa(2.6, 0.3, 2.6, '#6f5a86', 0, 26.2, 0, 'madeira');
  grupo.add(obra.construir());
  return grupo;
}

export function* criarMundo() {
  const grupo = new THREE.Group();
  const relvado = desgastar(acabado('grama', { color: '#c3d6a0' }, [110, 110]), { gramado: 'mundo' });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), relvado);
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  yield;
  const rosa = terraBatida();
  yield;
  const ceu = yield* criarCeu();
  yield;
  const planta = yield* criarVegetacao();
  yield;
  const sonho = criarSonho();
  yield;
  grupo.add(
    ceu.grupo,
    chao,
    colinas(),
    planta.grupo,
    sonho.grupo,
    ...CAMINHOS.map(({ largura, pontos }) => fita(pontos.map(([x, z]) => [x, z]), largura * 1.3, rosa)),
    cerca(),
    placaEEscada(),
  );
  return {
    grupo,
    reflexo: ceu.reflexo,
    luz: ceu.luz,
    atualizar(dt: number, tempo: number, camera: THREE.Camera, estado: EstadoDoCeu): void {
      ceu.atualizar(dt, tempo, camera, estado);
      planta.atualizar(tempo, camera, ceu.luz.noite, ceu.luz.astro);
      sonho.atualizar(dt, tempo, camera, ceu.luz.noite, ceu.luz.astro);
    },
  };
}
