import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { criarRng } from '../../core/rng';
import { criarPoeira } from '../../render/hora';
import { criarObra } from '../../render/obra';
import { BALANCO, ESCORREGADOR, GANGORRA, POSTES, terrenoLivre } from './layout';

/** As coisas de Dream Core espalhadas pela vila: parquinho vazio, balões com rosto, cogumelos e postes. */

const pintada = (g: THREE.BufferGeometry, cor: THREE.ColorRepresentation): THREE.BufferGeometry => {
  const solta = g.index ? g.toNonIndexed() : g;
  if (solta !== g) g.dispose();
  const c = new THREE.Color(cor);
  const n = solta.getAttribute('position').count;
  const dados = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) dados.set([c.r, c.g, c.b], i * 3);
  return solta.setAttribute('color', new THREE.BufferAttribute(dados, 3));
};
const juntar = (pecas: THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const unida = mergeGeometries(pecas);
  pecas.forEach((g) => g.dispose());
  return unida;
};

const ROSA = '#e58fae';
const AZUL = '#7fb2d9';
const AMARELO = '#e9c65f';
const LILAS = '#a98fd0';

/** Assento e correntes, com a origem na barra de cima: assim o vaivém é só um giro. */
function assento(cor: string): THREE.Group {
  const obra = criarObra();
  const c = obra.em();
  for (const x of [-0.24, 0.24]) c.cil(0.009, 0.009, 1.75, '#8d9096', x, -0.875, 0);
  c.caixa(0.56, 0.035, 0.2, cor, 0, -1.76, 0);
  return obra.construir();
}

function parquinho() {
  const obra = criarObra();
  const b = obra.em(BALANCO.x, BALANCO.z);
  for (const x of [-1.9, 1.9]) {
    for (const s of [-1, 1]) b.cil(0.045, 0.05, 2.46, ROSA, x, 1.18, s * 0.4, 'liso', [-s * 0.33, 0, 0]);
    b.cil(0.025, 0.025, 0.78, ROSA, x, 0.75, 0, 'liso', [Math.PI / 2, 0, 0]);
  }
  b.cil(0.05, 0.05, 4, AMARELO, 0, 2.33, 0, 'liso', [0, 0, Math.PI / 2]);

  const e = obra.em(ESCORREGADOR.x, ESCORREGADOR.z);
  for (const x of [-0.34, 0.34]) {
    for (const z of [-1.5, -0.86]) e.cil(0.035, 0.035, z < -1 ? 2.2 : 2.2, AZUL, x, 1.1, z);
    e.cil(0.022, 0.022, 0.64, AZUL, x, 2.18, -1.18, 'liso', [Math.PI / 2, 0, 0]);
    e.caixa(0.035, 0.17, 2.75, '#d9566f', x, 0.86, 0.32, 'liso', [0.51, 0, 0]);
  }
  for (let y = 0.28; y < 1.5; y += 0.27) e.cil(0.02, 0.02, 0.68, AMARELO, 0, y, -1.5, 'liso', [0, 0, Math.PI / 2]);
  e.caixa(0.7, 0.05, 0.72, '#c9b58f', 0, 1.53, -1.18, 'madeira');
  e.caixa(0.68, 0.03, 2.75, '#e4788e', 0, 0.82, 0.32, 'liso', [0.51, 0, 0]);
  e.caixa(0.68, 0.03, 0.5, '#e4788e', 0, 0.16, 1.72);

  const g = obra.em(GANGORRA.x, GANGORRA.z);
  g.cil(0.05, 0.17, 0.5, LILAS, 0, 0.25, 0);
  g.caixa(0.24, 0.05, 2.9, AMARELO, 0, 0.52, 0, 'madeira', [0.2, 0, 0]);
  for (const s of [-1, 1]) g.cil(0.018, 0.018, 0.3, '#8d9096', 0, 0.68 - s * 0.24, s * 1.12, 'liso', [0, 0, Math.PI / 2]);

  const grupo = obra.construir();
  const assentos = [-0.85, 0.85].map((x, i) => {
    const a = assento(i ? AZUL : LILAS);
    a.position.set(BALANCO.x + x, 2.31, BALANCO.z);
    grupo.add(a);
    return a;
  });
  return {
    grupo,
    /** Ninguém no balanço, e ele não para. */
    atualizar: (tempo: number): void => {
      assentos[0]!.rotation.x = Math.sin(tempo * 1.9) * 0.34;
      assentos[1]!.rotation.x = Math.sin(tempo * 1.9 + 2.1) * 0.05;
    },
  };
}

/** x, z, altura e cor. O rosto vira devagar para quem está olhando. */
const BALOES: readonly (readonly [number, number, number, string])[] = [
  [-3, 29.5, 2.15, '#f7d44a'], [3, 33, 2.3, '#f29bb8'], [BALANCO.x - 1.9, BALANCO.z, 3.35, '#f7d44a'], [GANGORRA.x, GANGORRA.z, 2.2, '#9cc7ee'],
  [11, -5.75, 3.05, '#f7d44a'], [2.9, -29.3, 2.2, '#c7a6ec'], [-22.9, -7.6, 2.5, '#f29bb8'],
];

function baloes() {
  const casca = new THREE.SphereGeometry(0.27, 22, 16);
  const p = casca.getAttribute('position');
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setXYZ(i, p.getX(i) * (1 + p.getY(i) * 0.55), p.getY(i) * 1.28, p.getZ(i) * (1 + p.getY(i) * 0.55));
  casca.computeVertexNormals();
  const pecas = [pintada(casca, '#ffffff'), pintada(new THREE.ConeGeometry(0.03, 0.05, 8).translate(0, -0.36, 0), '#d8d8d8')];
  for (const s of [-1, 1]) pecas.push(pintada(new THREE.SphereGeometry(0.03, 10, 8).scale(0.8, 1.7, 0.4).rotateX(-0.25).rotateY(s * 0.34).translate(s * 0.088, 0.075, 0.243), '#05050a'));
  // O sorriso acompanha a curva do balão.
  const boca = new THREE.TorusGeometry(0.135, 0.0095, 6, 26, Math.PI * 0.86).rotateZ(Math.PI * 1.07);
  const b = boca.getAttribute('position');
  for (let i = 0; i < b.count; i++) {
    const [x, y] = [b.getX(i), b.getY(i) + 0.015];
    b.setXYZ(i, x, y, Math.sqrt(Math.max(0, 0.0729 - x * x - y * y)) + b.getZ(i) * 0.5 - 0.002);
  }
  boca.computeVertexNormals();
  pecas.push(pintada(boca, '#05050a'));
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, envMapIntensity: 1.5 });
  const corpos = new THREE.InstancedMesh(juntar(pecas), material, BALOES.length);
  const fios = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 4, 1, true).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: '#f4f0ea' }), BALOES.length);
  BALOES.forEach(([, , , cor], i) => corpos.setColorAt(i, new THREE.Color(cor)));
  corpos.castShadow = true;
  corpos.frustumCulled = fios.frustumCulled = false;
  const [lugar, giro, um, matriz, cima, rumo] = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1), new THREE.Matrix4(), new THREE.Vector3(0, 1, 0), new THREE.Vector3()];
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const virado = BALOES.map(() => 0);
  const grupo = new THREE.Group();
  grupo.add(corpos, fios);
  return {
    grupo,
    atualizar(dt: number, tempo: number, camera: THREE.Camera): void {
      BALOES.forEach(([x, z, y], i) => {
        const [bx, bz] = [Math.sin(tempo * 0.7 + i * 2) * 0.13, Math.cos(tempo * 0.53 + i) * 0.11];
        lugar.set(x + bx, y + Math.sin(tempo * 0.9 + i) * 0.04, z + bz);
        const alvo = Math.atan2(camera.position.x - lugar.x, camera.position.z - lugar.z);
        const falta = Math.atan2(Math.sin(alvo - virado[i]!), Math.cos(alvo - virado[i]!));
        virado[i] = virado[i]! + falta * Math.min(1, dt * 0.8);
        euler.set(bz * 0.6, virado[i]!, -bx * 0.6);
        corpos.setMatrixAt(i, matriz.compose(lugar, giro.setFromEuler(euler), um));
        const no = lugar.y - 0.38;
        const pe = i === 2 ? 2.35 : i === 4 ? 2.6 : 0.95;
        rumo.set(bx, no - pe, bz).normalize();
        lugar.y = no;
        fios.setMatrixAt(i, matriz.compose(lugar, giro.setFromUnitVectors(cima, rumo), new THREE.Vector3(1, no - pe, 1)));
      });
      corpos.instanceMatrix.needsUpdate = fios.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Rodas de cogumelos vermelhos de pinta branca, do tamanho de um palmo até o joelho. */
function cogumelos(): THREE.InstancedMesh {
  const chapeu = new THREE.SphereGeometry(0.2, 16, 6, 0, Math.PI * 2, 0, Math.PI * 0.52).scale(1, 0.78, 1).translate(0, 0.27, 0);
  const pecas = [
    pintada(new THREE.CylinderGeometry(0.035, 0.062, 0.29, 8, 1, true).translate(0, 0.145, 0), '#f1e6d2'),
    pintada(chapeu, '#c22a2f'),
    pintada(new THREE.CircleGeometry(0.197, 20).rotateX(Math.PI / 2).translate(0, 0.262, 0), '#e6d3b8'),
    pintada(new THREE.ConeGeometry(0.075, 0.05, 12, 1, true).translate(0, 0.2, 0), '#f6eddc'),
  ];
  const sorte = criarRng(12);
  for (let i = 0; i < 11; i++) {
    const [volta, abre] = [i * 2.4, 0.18 + (i / 11) * 1.12];
    const n = new THREE.Vector3(Math.sin(abre) * Math.cos(volta), Math.cos(abre), Math.sin(abre) * Math.sin(volta));
    const pinta = new THREE.OctahedronGeometry(0.018 + sorte() * 0.014, 1).scale(1, 0.4, 1);
    pinta.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n));
    pecas.push(pintada(pinta.translate(n.x * 0.2, 0.27 + n.y * 0.156, n.z * 0.2), '#fff6e6'));
  }
  const lugares: [number, number, number][] = [];
  const rng = criarRng(77);
  for (const [cx, cz, raio] of [[-6, 24, 1.3], [6.5, 9, 1.1], [-14, -11.5, 1.2], [5.5, -22, 1.4], [-30, 2, 1.5], [21, -12, 1.2], [-9, -27, 1.1], [17, 21, 1.2]] as const) {
    for (let i = 0; i < 11; i++) {
      const volta = (i / 11) * Math.PI * 2 + rng() * 0.3;
      const p = { x: cx + Math.cos(volta) * raio * (0.85 + rng() * 0.3), z: cz + Math.sin(volta) * raio * (0.85 + rng() * 0.3) };
      if (terrenoLivre(p)) lugares.push([p.x, p.z, 0.45 + rng() * rng() * 1.2]);
    }
  }
  const malha = new THREE.InstancedMesh(juntar(pecas), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, side: THREE.DoubleSide }), lugares.length);
  lugares.forEach(([x, z, t], i) =>
    malha.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, -0.01, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((rng() - 0.5) * 0.3, rng() * 6.28, (rng() - 0.5) * 0.3)), new THREE.Vector3(t, t * (0.9 + rng() * 0.4), t))),
  );
  malha.castShadow = malha.receiveShadow = true;
  return malha;
}

/** Postes de rua antigos: apagados de dia, com poça de luz no chão de noite. */
function postes() {
  const obra = criarObra();
  for (const { x, z } of POSTES) {
    const c = obra.em(x, z);
    c.cil(0.1, 0.14, 0.34, '#2f3a42', 0, 0.17, 0);
    c.cil(0.035, 0.055, 2.7, '#35424b', 0, 1.6, 0);
    c.cil(0.09, 0.05, 0.12, '#2f3a42', 0, 2.95, 0);
    c.peca(new THREE.ConeGeometry(0.24, 0.17, 6), '#2f3a42', 0, 3.42, 0);
    for (let i = 0; i < 6; i++) c.cil(0.008, 0.008, 0.36, '#2f3a42', Math.cos((i / 6) * 6.283) * 0.15, 3.17, Math.sin((i / 6) * 6.283) * 0.15);
  }
  const grupo = obra.construir();
  const vidro = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const globos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.115, 12, 9), vidro, POSTES.length);
  const forca = { value: 0 };
  const poca = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -5,
    uniforms: { forca },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float forca; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.62, 0.27) * pow(max(0.0, 1.0 - d), 2.2) * 0.34 * forca, 1.0); }',
  });
  const pocas = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), poca, POSTES.length);
  POSTES.forEach(({ x, z }, i) => {
    globos.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 3.16, z));
    pocas.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0.05, z));
  });
  grupo.add(globos, pocas);
  return {
    grupo,
    atualizar(noite: number): void {
      forca.value = noite;
      pocas.visible = noite > 0.01;
      vidro.color.setRGB(0.62 + noite * 3.4, 0.6 + noite * 1.9, 0.55 + noite * 0.6);
    },
  };
}

export function criarSonho() {
  const parque = parquinho();
  const cheios = baloes();
  const luzes = postes();
  const ar = criarPoeira('#ffffff');
  const grupo = new THREE.Group();
  grupo.add(parque.grupo, cheios.grupo, cogumelos(), luzes.grupo, ar.pontos);
  return {
    grupo,
    atualizar(dt: number, tempo: number, camera: THREE.Camera, noite: number, astro: THREE.Color): void {
      parque.atualizar(tempo);
      cheios.atualizar(dt, tempo, camera);
      luzes.atualizar(noite);
      // De dia, pólen no sol; de noite, vaga-lumes.
      ar.atualizar(tempo, camera.position);
      ar.u.vagalume.value = noite;
      ar.u.cor.value.copy(astro);
    },
  };
}
