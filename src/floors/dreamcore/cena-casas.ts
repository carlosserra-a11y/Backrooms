import * as THREE from 'three';
import type { Vec2 } from '../../core/math';
import { bloco, fosco, malha } from '../../render/malhas';
import { escrita, madeira } from '../../render/texturas';
import { CASA, CASAS_FECHADAS, PONTOS } from './layout';

const PASTEIS = ['#ffd6e0', '#cfe8ff', '#fff1b8', '#d9f7c8', '#ead9ff'];

function telhado(largura: number, fundo: number, cor: string, x: number, z: number): THREE.Mesh {
  const geometria = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4);
  geometria.rotateY(Math.PI / 4);
  const m = malha(geometria, fosco(cor, { side: THREE.DoubleSide, flatShading: true }), x, 4.2, z);
  m.scale.set(largura + 0.8, 2.4, fundo + 0.8);
  return m;
}

/** Casas iguais demais: a mesma porta e as mesmas duas janelas apagadas. */
function casaFechada(c: Vec2, cor: string): THREE.Group {
  const grupo = new THREE.Group();
  const vidro = fosco('#3f4a78', { roughness: 0.2, metalness: 0.3 });
  grupo.add(
    bloco(7, 3, 6, fosco(cor), c.x, 1.5, c.z),
    telhado(7, 6, '#b86b86', c.x, c.z),
    bloco(1.2, 2.1, 0.08, fosco('#8c6a8f'), c.x, 1.05, c.z + 3.03),
    bloco(1.2, 1.1, 0.08, vidro, c.x - 2.2, 1.7, c.z + 3.03),
    bloco(1.2, 1.1, 0.08, vidro, c.x + 2.2, 1.7, c.z + 3.03),
  );
  return grupo;
}

function abajur(ponto: Vec2) {
  const cupula = fosco('#d9d2c0', { emissive: '#ffc978', emissiveIntensity: 0, side: THREE.DoubleSide });
  const dx = ponto.x < 12 ? -0.45 : 0.45;
  const dz = ponto.z < -10 ? -0.45 : 0.45;
  const grupo = new THREE.Group();
  grupo.position.set(ponto.x + dx, 0, ponto.z + dz);
  const luz = new THREE.PointLight('#ffc978', 0, 9, 1.8);
  luz.position.y = 1.7;
  grupo.add(
    bloco(0.08, 1.5, 0.08, fosco('#5a4636'), 0, 0.75, 0),
    malha(new THREE.CylinderGeometry(0.2, 0.34, 0.4, 16, 1, true), cupula, 0, 1.65, 0),
    luz,
  );
  return {
    grupo,
    acender(acesa: boolean): void {
      cupula.emissiveIntensity = acesa ? 1.6 : 0;
      luz.intensity = acesa ? 9 : 0;
    },
  };
}

function cascaDaCasaAberta(): THREE.Group {
  const grupo = new THREE.Group();
  const paredes = fosco('#ffc4d6');
  const x = (CASA.minX + CASA.maxX) / 2;
  const z = (CASA.minZ + CASA.maxZ) / 2;
  const piso = bloco(9, 0.06, 8, fosco('#b98e72'), x, 0.03, z);
  grupo.add(
    piso,
    bloco(9.3, 3, 0.3, paredes, x, 1.5, CASA.minZ),
    bloco(3.5, 3, 0.3, paredes, 9.25, 1.5, CASA.maxZ),
    bloco(3.5, 3, 0.3, paredes, 14.75, 1.5, CASA.maxZ),
    bloco(2, 0.7, 0.3, paredes, 12, 2.65, CASA.maxZ),
    bloco(0.3, 3, 8, paredes, CASA.minX, 1.5, z),
    bloco(0.3, 3, 8, paredes, CASA.maxX, 1.5, z),
    telhado(9, 8, '#d6537a', x, z),
  );
  return grupo;
}

export function criarCasas() {
  const grupo = new THREE.Group();
  CASAS_FECHADAS.forEach((c, i) => grupo.add(casaFechada(c, PASTEIS[i % PASTEIS.length]!)));

  const dobradica = new THREE.Group();
  dobradica.position.set(11, 0, -6);
  dobradica.rotation.y = 1.65;
  dobradica.add(
    bloco(2, 2.28, 0.1, fosco('#ffffff', { map: madeira('#c2242f') }), 1, 1.14, 0),
    malha(new THREE.SphereGeometry(0.07), fosco('#f2d27a', { metalness: 0.8, roughness: 0.3 }), 1.8, 1.05, 0.1),
  );
  const vidro = fosco('#bfe3ff', { emissive: '#ffc978', emissiveIntensity: 0.05 });
  const moldura = fosco('#fdf8f2');
  for (const z of [-13.83, -14.17]) {
    grupo.add(
      bloco(1.7, 1.2, 0.02, vidro, 12, 1.45, z),
      bloco(0.08, 1.3, 0.05, moldura, 12, 1.45, z),
      bloco(1.8, 0.08, 0.05, moldura, 12, 1.45, z),
      bloco(1.9, 0.12, 0.2, moldura, 12, 0.82, z),
    );
  }
  for (const x of [9.3, 14.7]) grupo.add(bloco(1.3, 1.1, 0.04, vidro, x, 1.6, -5.83));

  const abajures = PONTOS.interruptores.map(abajur);
  const segredo = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 1.6),
    new THREE.MeshBasicMaterial({ map: escrita('SAIA PELA\nJANELA'), transparent: true }),
  );
  segredo.position.set(16.67, 1.7, -10);
  segredo.rotation.y = Math.PI / 2;
  segredo.layers.set(1); // Só a câmera fotográfica enxerga.
  grupo.add(cascaDaCasaAberta(), dobradica, segredo, ...abajures.map((a) => a.grupo));

  return {
    grupo,
    atualizar(dt: number, portaAberta: boolean, luzes: readonly boolean[]): void {
      const alvo = portaAberta ? 1.65 : 0;
      dobradica.rotation.y += (alvo - dobradica.rotation.y) * Math.min(1, dt * 9);
      abajures.forEach((a, i) => a.acender(luzes[i] === true));
      vidro.emissiveIntensity = 0.05 + luzes.filter(Boolean).length * 0.3;
    },
  };
}
