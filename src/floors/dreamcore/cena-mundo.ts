import * as THREE from 'three';
import { criarRng } from '../../core/rng';
import { bloco, fosco, malha } from '../../render/malhas';
import { caminho, grama, nuvem, olho, placaPare } from '../../render/texturas';
import { criarObra } from '../../render/obra';
import { ARVORES, PONTOS, colinasDoAndar1 } from './layout';

/** Céu em degradê, o Olho, nuvens, colinas listradas, caminho e cerca. */
function ceu(): THREE.Mesh {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 p; void main(){
      float h = clamp(normalize(p).y, 0.0, 1.0);
      vec3 horizonte = vec3(1.0, 0.72, 0.68);
      vec3 meio = vec3(0.45, 0.55, 0.9);
      vec3 topo = vec3(0.19, 0.2, 0.55);
      vec3 cor = h < 0.35 ? mix(horizonte, meio, h / 0.35) : mix(meio, topo, (h - 0.35) / 0.65);
      gl_FragColor = vec4(cor, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), material);
}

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

function nuvens(): THREE.Group {
  const grupo = new THREE.Group();
  const material = new THREE.SpriteMaterial({ map: nuvem(), fog: false, depthWrite: false, opacity: 0.92 });
  const rng = criarRng(9);
  for (let i = 0; i < 18; i++) {
    const nuvemNova = new THREE.Sprite(material);
    const angulo = rng() * Math.PI * 2;
    const raio = 90 + rng() * 70;
    nuvemNova.position.set(Math.cos(angulo) * raio, 18 + rng() * 40, Math.sin(angulo) * raio);
    const largura = 30 + rng() * 40;
    nuvemNova.scale.set(largura, largura * 0.45, 1);
    grupo.add(nuvemNova);
  }
  return grupo;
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

function cerca(): THREE.InstancedMesh {
  const lugares: [number, number][] = [];
  for (let n = -40; n <= 40; n += 1.25) lugares.push([n, -40], [n, 40], [-40, n], [40, n]);
  for (let z = 28; z < 40; z += 0.6) lugares.push([-3, z], [3, z]);
  const estacas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), fosco('#fdf8f2'), lugares.length);
  const matriz = new THREE.Matrix4();
  lugares.forEach(([x, z], i) => estacas.setMatrixAt(i, matriz.makeTranslation(x, 0.55, z)));
  estacas.castShadow = true;
  return estacas;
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
    c.cil(0.16, 0.24, 2.4 * tamanho, '#8a5f4a', 0, 1.2 * tamanho, 0);
    c.bola(1.1 * tamanho, cor, 0, 2.9 * tamanho, 0);
    for (const [dx, dy, dz] of [[0.7, -0.35, 0.2], [-0.65, -0.25, -0.25], [0.1, 0.65, -0.1]] as const) {
      c.bola(0.7 * tamanho, cor, dx * tamanho, (2.9 + dy) * tamanho, dz * tamanho);
    }
  }
  return obra.construir();
}

export function criarMundo() {
  const grupo = new THREE.Group();
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), fosco('#ffffff', { map: grama([22, 22]) }));
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  const rosa = fosco('#ffffff', { map: caminho(), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  const olhoNoCeu = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 17),
    new THREE.MeshBasicMaterial({ map: olho(), transparent: true, fog: false }),
  );
  olhoNoCeu.position.set(PONTOS.olho.x, 1.65 + Math.tan(PONTOS.olhoElevacao) * Math.hypot(PONTOS.olho.x, PONTOS.olho.z), PONTOS.olho.z);
  const bandoDeNuvens = nuvens();
  grupo.add(
    ceu(),
    chao,
    colinas(),
    bandoDeNuvens,
    olhoNoCeu,
    fita([[0, 39], [0, 28], [2.5, 18], [-3, 8], [1, 0], [6, -3], [12, -4.6]], 2.2, rosa),
    fita([[-3, 8], [-12, 0], [-20, -3], [-24, -7]], 1.4, rosa),
    fita([[1, 0], [-1, -12], [1, -22], [0, -31]], 1.4, rosa),
    cerca(),
    placaEEscada(),
    arvores(),
  );
  return {
    grupo,
    atualizar(tempo: number, olhar: THREE.Vector3): void {
      bandoDeNuvens.rotation.y = tempo * 0.004;
      olhoNoCeu.lookAt(olhar);
      const piscando = tempo % 11 < 0.18;
      olhoNoCeu.scale.y = piscando ? 0.08 : 1;
    },
  };
}
