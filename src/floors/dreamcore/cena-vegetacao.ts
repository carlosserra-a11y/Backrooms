import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarRng } from '../../core/rng';
import { criarObra } from '../../render/obra';
import { ramo } from '../../render/superficies';
import { ARVORES, terrenoLivre } from './layout';

/** Lado do quadrado de grama que acompanha a câmera, em metros. */
const TAPETE = 26;
const MEIO_MAPA = 40;
/** Mudas do nível baixo ao ultra. */
const MUDAS = [2400, 4500, 7500, 12000] as const;

const VENTO = /* glsl */ `
  float vento(vec2 p, float t) { return sin(t * 1.6 + p.x * 0.55 + p.y * 0.4) * 0.6 + sin(t * 3.7 + p.x * 1.9 - p.y * 1.3) * 0.25; }
`;

/** Mapa de onde a grama pode crescer: branco = livre, preto = casa ou trilha. */
function mascaraDoTerreno(): THREE.DataTexture {
  const lado = 256;
  const dados = new Uint8Array(lado * lado);
  const metro = (i: number): number => ((i + 0.5) / lado) * MEIO_MAPA * 2 - MEIO_MAPA;
  const livre = (i: number, j: number): number => (terrenoLivre({ x: metro(i), z: metro(j) }) ? 255 : 0);
  // Casas e trilhas são bem maiores que um bloco: com os quatro cantos iguais, o miolo é igual.
  const passo = 4;
  const n = lado / passo + 1;
  const cantos = Uint8Array.from({ length: n * n }, (_, k) => livre((k % n) * passo, Math.floor(k / n) * passo));
  for (let j = 0; j < lado; j++) {
    for (let i = 0; i < lado; i++) {
      const k = Math.floor(j / passo) * n + Math.floor(i / passo);
      const canto = cantos[k]!;
      const igual = canto === cantos[k + 1] && canto === cantos[k + n] && canto === cantos[k + n + 1];
      dados[j * lado + i] = igual ? canto : livre(i, j);
    }
  }
  const t = new THREE.DataTexture(dados, lado, lado, THREE.RedFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** Um punhado de lâminas curvas: escuras na raiz, claras na ponta. */
export function tufo(): THREE.BufferGeometry {
  const rng = criarRng(63);
  const [posicoes, cores, indices]: [number[], number[], number[]] = [[], [], []];
  for (let n = 0; n < 7; n++) {
    const [giro, alto, curva, largo] = [rng() * Math.PI * 2, 0.06 + rng() * 0.09, 0.03 + rng() * 0.07, 0.006 + rng() * 0.005];
    const [x0, z0] = [(rng() - 0.5) * 0.17, (rng() - 0.5) * 0.17];
    const [dx, dz] = [Math.cos(giro), Math.sin(giro)];
    const inicio = posicoes.length / 3;
    for (const [t, l] of [[0, 1], [0.55, 0.8], [1, 0]] as const) {
      const frente = curva * t * t;
      for (const s of l ? [-1, 1] : [0]) {
        posicoes.push(x0 + dx * frente - dz * s * largo * l, alto * t, z0 + dz * frente + dx * s * largo * l);
        const tom = 0.4 + t * 0.5;
        cores.push(tom, tom, tom * (1 - t * 0.12));
      }
    }
    indices.push(inicio, inicio + 1, inicio + 2, inicio + 1, inicio + 3, inicio + 2, inicio + 2, inicio + 3, inicio + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  // Normais para cima: a grama recebe a mesma luz do chão e não cintila.
  g.setAttribute('normal', new THREE.Float32BufferAttribute(posicoes.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setIndex(indices);
  return g;
}

/** Face de trás iluminada como a da frente (folhas finas deixam a luz passar). */
const semVerso = (fragmento: string): string =>
  fragmento.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nnonPerturbedNormal = normal;');

/** Grama densa só em volta da câmera: a mesma muda reaparece do outro lado quando você anda. */
function relva() {
  const u = { tempo: { value: 0 }, centro: { value: new THREE.Vector2() }, mascara: { value: mascaraDoTerreno() } };
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide, envMapIntensity: 0.8 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = `uniform float tempo;\nuniform vec2 centro;\nuniform sampler2D mascara;\n${VENTO}\n${shader.vertexShader}`
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec2 raiz = instanceMatrix[3].xz;
        vec2 lugar = mod(raiz - centro, ${TAPETE.toFixed(1)}) - ${(TAPETE / 2).toFixed(1)};
        float longe = length(lugar) / ${(TAPETE / 2).toFixed(1)};
        lugar += centro;
        float cresce = texture2D(mascara, clamp(lugar / ${(MEIO_MAPA * 2).toFixed(1)} + 0.5, 0.0, 1.0)).r;
        transformed *= smoothstep(0.35, 0.8, cresce) * (1.0 - smoothstep(0.72, 1.0, longe));
        vec2 salto = lugar - raiz;
        salto += vec2(0.8, 0.45) * vento(lugar, tempo) * position.y * position.y * 2.6;`,
      )
      .replace(
        '#include <project_vertex>',
        `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
        mvPosition.xz += salto;
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        #if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
          worldPosition.xz += salto;
        #endif`,
      );
    shader.fragmentShader = semVerso(shader.fragmentShader);
  };
  const total = MUDAS[3];
  const malha = new THREE.InstancedMesh(tufo(), material, total);
  const rng = criarRng(61);
  const [matriz, cor, giro, eixo] = [new THREE.Matrix4(), new THREE.Color(), new THREE.Quaternion(), new THREE.Vector3(0, 1, 0)];
  const verdes = ['#6f9443', '#5b8439', '#7f9f4a', '#668d40', '#8f9850'];
  for (let i = 0; i < total; i++) {
    const tamanho = 0.7 + rng() * 0.75;
    giro.setFromAxisAngle(eixo, rng() * Math.PI * 2);
    matriz.compose(new THREE.Vector3(rng() * TAPETE, 0, rng() * TAPETE), giro, new THREE.Vector3(tamanho, tamanho * (0.8 + rng() * 0.5), tamanho));
    malha.setMatrixAt(i, matriz);
    malha.setColorAt(i, cor.set(verdes[Math.floor(rng() * verdes.length)]!));
  }
  malha.frustumCulled = false;
  malha.receiveShadow = true;
  malha.userData.porQualidade = MUDAS;
  return {
    malha,
    atualizar(tempo: number, camera: THREE.Camera): void {
      u.tempo.value = tempo;
      u.centro.value.set(camera.position.x, camera.position.z);
      // A Sala dos Fundos fica longe do mapa e não tem gramado.
      malha.visible = camera.position.x < 100;
    },
  };
}

/** Margaridas: haste, pétalas inclinadas e miolo. */
function flores(): THREE.InstancedMesh {
  const pecas: THREE.BufferGeometry[] = [];
  const tingir = (g: THREE.BufferGeometry, hex: string): THREE.BufferGeometry => {
    const solta = g.index ? g.toNonIndexed() : g;
    const c = new THREE.Color(hex);
    const n = solta.getAttribute('position').count;
    solta.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
    return solta;
  };
  pecas.push(tingir(new THREE.CylinderGeometry(0.004, 0.006, 0.2, 3, 1, true).translate(0, 0.1, 0), '#4d7a35'));
  for (let i = 0; i < 6; i++) {
    const petala = new THREE.CircleGeometry(0.024, 5).scale(1.5, 0.75, 1).translate(0.034, 0, 0).rotateX(-Math.PI / 2).rotateZ(0.3);
    pecas.push(tingir(petala.rotateY((i / 6) * Math.PI * 2).translate(0, 0.2, 0), '#ffffff'));
  }
  pecas.push(tingir(new THREE.SphereGeometry(0.016, 5, 3).scale(1, 0.6, 1).translate(0, 0.205, 0), '#e8b030'));
  const geometria = mergeGeometries(pecas);
  pecas.forEach((g) => g.dispose());

  const quantas = 700;
  const malha = new THREE.InstancedMesh(geometria, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7 }), quantas);
  const rng = criarRng(64);
  const [matriz, cor] = [new THREE.Matrix4(), new THREE.Color()];
  const tons = ['#f7a9c2', '#fbe58c', '#ffffff', '#cdb0f2'];
  let n = 0;
  for (let i = 0; i < quantas * 4 && n < quantas; i++) {
    // Nascem em moitas, não espalhadas por igual.
    const p = { x: rng() * 78 - 39, z: rng() * 78 - 39 };
    if (Math.sin(p.x * 0.7) * Math.sin(p.z * 0.6 + 1) < 0.15 || !terrenoLivre(p)) continue;
    const t = 0.7 + rng() * 0.6;
    const giro = new THREE.Quaternion().setFromEuler(new THREE.Euler((rng() - 0.5) * 0.5, rng() * 6.28, (rng() - 0.5) * 0.5));
    malha.setMatrixAt(n, matriz.compose(new THREE.Vector3(p.x, 0, p.z), giro, new THREE.Vector3(t, t, t)));
    malha.setColorAt(n, cor.set(tons[Math.floor(rng() * tons.length)]!));
    n++;
  }
  malha.userData.porQualidade = [0.4, 0.7, 1, 1].map((parte) => Math.floor(n * parte));
  malha.count = n;
  malha.receiveShadow = true;
  return malha;
}

/**
 * Árvores floridas (cerejeira, jacarandá, bordo): tronco com galhos e a copa
 * feita de ramos de folhas, com luz redonda como a de uma copa inteira.
 */
function arvores() {
  const rng = criarRng(31);
  const copas = [
    ['#e8a3b8', '#f3c3d0', '#d98ba6'],
    ['#b3a0cc', '#c9b8de', '#a08cbc'],
    ['#7d9c5a', '#93ad68', '#6a8a4e'],
    ['#d99a5e', '#e6b377', '#c4804a'],
  ];
  const obra = criarObra();
  const cartas: { matriz: THREE.Matrix4; cor: THREE.Color; normal: THREE.Vector3 }[] = [];
  const cima = new THREE.Vector3(0, 0, 1);
  for (const { x, z, tamanho } of ARVORES) {
    const c = obra.em(x, z);
    const inicio = rng() * Math.PI * 2;
    const tons = copas[Math.floor(rng() * copas.length)]!;
    const forquilha = 1.9 + rng() * 0.5;
    c.cil(0.13 * tamanho, 0.23 * tamanho, forquilha, '#b7a596', 0, forquilha / 2, 0, 'casca');
    c.cil(0.22 * tamanho, 0.36 * tamanho, 0.28, '#a39284', 0, 0.12, 0, 'casca');
    const blocos: THREE.Vector4[] = [];
    const galhos = 5;
    for (let g = 0; g < galhos; g++) {
      const volta = inicio + (g / galhos) * Math.PI * 2 + rng() * 0.7;
      const [abre, longo] = [0.42 + rng() * 0.35, (1.5 + rng() * 0.6) * tamanho];
      const direcao = new THREE.Vector3(Math.cos(volta) * Math.sin(abre), Math.cos(abre), Math.sin(volta) * Math.sin(abre));
      const euler = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direcao));
      const meio = direcao.clone().multiplyScalar(longo / 2);
      c.cil(0.035 * tamanho, 0.09 * tamanho, longo, '#a89788', meio.x, forquilha - 0.1 + meio.y, meio.z, 'casca', [euler.x, euler.y, euler.z]);
      const ponta = direcao.multiplyScalar(longo);
      blocos.push(new THREE.Vector4(ponta.x, forquilha + ponta.y + 0.35 * tamanho, ponta.z, (0.85 + rng() * 0.3) * tamanho));
    }
    blocos.push(new THREE.Vector4(0, forquilha + 2.25 * tamanho, 0, 1.05 * tamanho));
    const centro = new THREE.Vector3(0, forquilha + 1.2 * tamanho, 0);
    for (const b of blocos) {
      for (let i = 0; i < 38; i++) {
        const d = new THREE.Vector3(rng() - 0.5, (rng() - 0.42) * 0.85, rng() - 0.5).normalize();
        const p = d.clone().multiplyScalar(b.w * (0.45 + rng() * 0.55)).add(new THREE.Vector3(b.x, b.y, b.z));
        const giro = new THREE.Quaternion()
          .setFromUnitVectors(cima, d.clone().add(new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5)).normalize())
          .multiply(new THREE.Quaternion().setFromAxisAngle(cima, rng() * 6.28));
        const lado = (0.6 + rng() * 0.35) * tamanho;
        const normal = p.clone().sub(centro).normalize().lerp(d, 0.45).normalize();
        // Miolo e parte de baixo mais escuros: é a sombra da própria copa.
        const fundo = THREE.MathUtils.clamp(p.distanceTo(new THREE.Vector3(b.x, b.y, b.z)) / b.w, 0.4, 1);
        const cor = new THREE.Color(tons[Math.floor(rng() * tons.length)]!).multiplyScalar((0.6 + 0.4 * fundo) * (0.86 + 0.22 * normal.y) * (0.92 + rng() * 0.16));
        const mundo = p.clone().add(new THREE.Vector3(x, 0, z));
        cartas.push({ matriz: new THREE.Matrix4().compose(mundo, giro, new THREE.Vector3(lado, lado, lado)), cor, normal });
      }
    }
  }

  // Embaralhadas: nas qualidades baixas todas as copas perdem folhas por igual.
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j]!, cartas[i]!];
  }
  const tempo = { value: 0 };
  const material = new THREE.MeshStandardMaterial({ map: ramo(), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 1.1 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tempo = tempo;
    shader.vertexShader = `uniform float tempo;\nattribute vec3 normalDaCopa;\n${VENTO}\n${shader.vertexShader}`
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = normalMatrix * normalDaCopa;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xy += vec2(0.05, 0.035) * vento(instanceMatrix[3].xz + position.xy, tempo);');
    // Carta vista de perfil vira fiapo: some antes disso.
    shader.fragmentShader = semVerso(shader.fragmentShader).replace(
      '#include <alphatest_fragment>',
      `#include <alphatest_fragment>
      vec3 rumo = normalize(vViewPosition);
      if (abs(dot(rumo, normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))))) < 0.22) discard;`,
    );
  };
  const folhagem = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), material, cartas.length);
  const normais = new Float32Array(cartas.length * 3);
  cartas.forEach(({ matriz, cor, normal }, i) => {
    folhagem.setMatrixAt(i, matriz);
    folhagem.setColorAt(i, cor);
    normal.toArray(normais, i * 3);
  });
  folhagem.geometry.setAttribute('normalDaCopa', new THREE.InstancedBufferAttribute(normais, 3));
  folhagem.userData.porQualidade = [0.55, 0.75, 1, 1].map((parte) => Math.floor(cartas.length * parte));
  folhagem.castShadow = true;
  folhagem.receiveShadow = true;
  folhagem.frustumCulled = false;
  const grupo = new THREE.Group();
  grupo.add(obra.construir(), folhagem);
  return { grupo, atualizar: (t: number) => void (tempo.value = t) };
}

export function* criarVegetacao() {
  const grama = relva();
  yield;
  const copas = arvores();
  yield;
  const grupo = new THREE.Group();
  grupo.add(grama.malha, flores(), copas.grupo);
  return {
    grupo,
    atualizar(tempo: number, camera: THREE.Camera): void {
      grama.atualizar(tempo, camera);
      copas.atualizar(tempo);
    },
  };
}
