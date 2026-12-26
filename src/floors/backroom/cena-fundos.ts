import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { luminaria, materiaisDaSala, METROS, PE_DIREITO } from '../../render/fluorescente';
import { projetarUv } from '../../render/malhas';
import { criarObra, type Canto } from '../../render/obra';
import { estatica } from '../../render/texturas';
import { PONTOS } from './layout';
import { atlasDosFundos, PAPEIS, recortar } from './texturas';

/** Junta geometrias iguais em estrutura e solta as originais. */
export function unir(pecas: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const unida = mergeGeometries(pecas, false);
  pecas.forEach((g) => g.dispose());
  if (!unida) throw new Error('Não consegui juntar as peças do andar 2.');
  return unida;
}

/** Porta com almofadas e batente, encostada na parede (z = 0 é a face da parede). */
export function portaNaObra(c: Canto, cor: string, batente: string, y = 0): void {
  const funda = `#${new THREE.Color(cor).multiplyScalar(0.7).getHexString()}`;
  c.caixa(1.1, 2.1, 0.04, funda, 0, y + 1.05, 0.04, 'madeira');
  for (const x of [-0.48, 0, 0.48]) c.caixa(0.13, 2.1, 0.03, cor, x, y + 1.05, 0.072, 'madeira');
  for (const h of [0.1, 0.92, 2.02]) c.caixa(1.09, 0.16, 0.028, cor, 0, y + h, 0.071, 'madeira');
  for (const s of [-1, 1]) c.caixa(0.1, 2.2, 0.12, batente, s * 0.6, y + 1.1, 0.05, 'madeira');
  c.caixa(1.3, 0.1, 0.12, batente, 0, y + 2.16, 0.05, 'madeira');
  c.cil(0.034, 0.034, 0.012, '#8c6f34', 0.46, y + 1, 0.092, 'liso', [Math.PI / 2, 0, 0]);
  c.cil(0.011, 0.011, 0.05, '#8c6f34', 0.46, y + 1, 0.115, 'liso', [Math.PI / 2, 0, 0]);
  c.bola(0.032, '#b08d45', 0.46, y + 1, 0.15);
}

export function mesinha(c: Canto, cor: string): void {
  c.caixa(0.86, 0.045, 0.62, cor, 0, 0.68, 0, 'madeira');
  c.caixa(0.76, 0.12, 0.52, cor, 0, 0.6, 0, 'madeira');
  c.caixa(0.3, 0.075, 0.012, '#94704c', 0, 0.6, 0.266, 'madeira');
  c.bola(0.016, '#c9a354', 0, 0.6, 0.285);
  for (const x of [-0.36, 0.36]) for (const z of [-0.24, 0.24]) c.cil(0.026, 0.018, 0.56, cor, x, 0.28, z, 'madeira');
}

const LUMINARIAS = [[197.7, 0.6], [202.5, 0.6]] as const;
const forca = { value: 1 };

/**
 * Luz calculada dentro do próprio material: as duas luminárias iluminam a sala
 * sem criar uma luz de verdade, que custaria em todos os pixels do andar.
 */
function acender<M extends THREE.Material>(material: M): M {
  const antes = material.onBeforeCompile;
  const chave = material.customProgramCacheKey();
  const lampadas = LUMINARIAS.map(([x, z], i) => `luz += fundosLampada(ponto, face, vec3(${x.toFixed(2)}, ${(PE_DIREITO - 0.05).toFixed(2)}, ${z.toFixed(2)}))${i ? ' * fundosForca' : ''};`);
  material.onBeforeCompile = (shader, renderizador) => {
    antes.call(material, shader, renderizador);
    shader.uniforms.fundosForca = forca;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float fundosForca;
        float fundosLampada(vec3 ponto, vec3 face, vec3 lampada) {
          vec3 raio = lampada - ponto;
          float d2 = dot(raio, raio);
          return 2.5 * (max(dot(face, raio / sqrt(d2)), 0.0) * 0.85 + 0.15) / (1.0 + d2 * 0.28);
        }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          vec3 ponto = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
          vec3 face = transformDirectionByInverseViewMatrix(normal, viewMatrix);
          float luz = 0.1;
          ${lampadas.join('\n')}
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.93, 0.74) * luz;
        }`,
      );
  };
  material.customProgramCacheKey = () => `${chave}:fundos`;
  return material;
}

type Medidas = readonly [number, number, number, number, number, number];

function casca(): THREE.Group {
  const grupo = new THREE.Group();
  const m = materiaisDaSala({ min: [195, 0, -4], max: [205, PE_DIREITO, 4] });
  const parte = (material: THREE.Material, metros: number, caixas: readonly Medidas[]) => {
    const g = unir(caixas.map(([l, a, p, x, y, z]) => new THREE.BoxGeometry(l, a, p).translate(x, y, z)));
    projetarUv(g, metros);
    grupo.add(new THREE.Mesh(g, acender(material)));
  };
  const meio = PE_DIREITO / 2;
  parte(m.carpete, METROS.carpete, [[10, 0.2, 8, 200, -0.08, 0]]);
  parte(m.forro, METROS.forro, [[10, 0.2, 8, 200, PE_DIREITO + 0.1, 0]]);
  parte(m.papel, METROS.papel, [
    [10.6, PE_DIREITO, 0.3, 200, meio, -4.15],
    [10.6, PE_DIREITO, 0.3, 200, meio, 4.15],
    [0.3, PE_DIREITO, 8, 194.85, meio, 0],
    [0.3, PE_DIREITO, 8, 205.15, meio, 0],
  ]);
  parte(m.rodape, METROS.rodape, [
    [10, 0.11, 0.03, 200, 0.075, -3.985],
    [4.3, 0.11, 0.03, 197.15, 0.075, 3.985],
    [4.3, 0.11, 0.03, 202.85, 0.075, 3.985],
    [0.03, 0.11, 8, 195.015, 0.075, 0],
    [0.03, 0.11, 8, 204.985, 0.075, 0],
  ]);
  return grupo;
}

/** Traje de proteção amarelo, vazio, pendurado num cabide. */
function traje(c: Canto): void {
  const [amarelo, sombra, escuro] = ['#d3a91f', '#a8851a', '#1a1916'];
  c.caixa(0.5, 0.09, 0.03, '#6d4d2c', 0, 2.12, 0.015, 'madeira');
  c.cil(0.008, 0.008, 0.16, '#9a9a94', 0, 2.08, 0.08, 'liso', [Math.PI / 2, 0, 0]);
  c.cil(0.007, 0.007, 0.2, '#9a9a94', 0, 1.97, 0.15);
  c.cil(0.012, 0.012, 0.46, '#6d4d2c', 0, 1.86, 0.15, 'madeira', [0, 0, Math.PI / 2]);
  const perfil = [[0.02, 0.86], [0.23, 0.9], [0.21, 1.2], [0.25, 1.6], [0.2, 1.82], [0.07, 1.9]] as const;
  c.peca(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 18).scale(1, 1, 0.5), amarelo, 0, 0, 0.15);
  for (const s of [-1, 1]) {
    c.cil(0.075, 0.062, 0.78, amarelo, s * 0.28, 1.4, 0.15, 'liso', [0, 0, s * 0.12]);
    c.cil(0.045, 0.03, 0.2, escuro, s * 0.335, 0.94, 0.15, 'liso', [0, 0, s * 0.08]);
    c.cil(0.105, 0.085, 0.72, amarelo, s * 0.115, 0.56, 0.15);
    c.cil(0.09, 0.09, 0.03, sombra, s * 0.115, 0.24, 0.15);
    c.caixa(0.13, 0.16, 0.28, escuro, s * 0.13, 0.08, 0.22);
  }
  // Capuz caído para a frente, com a janela transparente sem ninguém atrás.
  c.peca(new THREE.SphereGeometry(0.17, 16, 12).scale(1, 1.1, 0.72), amarelo, 0, 1.94, 0.24, 'liso', [0.5, 0, 0]);
  c.caixa(0.22, 0.13, 0.02, escuro, 0, 1.92, 0.36, 'liso', [0.5, 0, 0]);
  c.caixa(0.014, 0.8, 0.012, escuro, 0, 1.38, 0.272);
}

/** Gravador de fita cassete numa prateleira, com duas fitas soltas. */
function gravador(c: Canto): void {
  c.caixa(0.95, 0.035, 0.28, '#7a5638', 0, 0.95, 0.14, 'madeira');
  for (const s of [-1, 1]) c.caixa(0.03, 0.16, 0.22, '#5e4029', s * 0.36, 0.86, 0.11, 'madeira');
  c.caixa(0.36, 0.085, 0.2, '#2b2a28', -0.1, 1.01, 0.14);
  c.caixa(0.16, 0.012, 0.1, '#6f7270', -0.17, 1.056, 0.12);
  for (const x of [-0.205, -0.135]) c.cil(0.02, 0.02, 0.008, '#d8d2bd', x, 1.066, 0.12);
  for (let i = 0; i < 6; i++) c.caixa(0.034, 0.022, 0.03, i === 4 ? '#96281f' : '#bdb7a4', -0.235 + i * 0.041, 1.058, 0.215);
  for (let i = 0; i < 5; i++) c.caixa(0.1, 0.004, 0.008, '#8f8d85', 0.01, 1.055, 0.08 + i * 0.02);
  c.bola(0.008, '#ff4a32', 0.05, 1.058, 0.21, 'brilho');
  for (const [x, giro] of [[0.2, 0.2], [0.33, -0.4]] as const) c.caixa(0.105, 0.016, 0.066, '#d9d0b4', x, 0.977, 0.16, 'liso', [0, giro, 0]);
}

function televisao(c: Canto): void {
  mesinha(c, '#6d4d31');
  c.caixa(0.8, 0.6, 0.3, '#4a3527', 0, 1.01, 0.08, 'madeira');
  c.caixa(0.62, 0.46, 0.24, '#2a2420', 0, 1, -0.16);
  c.caixa(0.56, 0.48, 0.03, '#191613', -0.08, 1.02, 0.235);
  c.caixa(0.13, 0.48, 0.02, '#8d8372', 0.3, 1.02, 0.235);
  for (const y of [1.18, 1.07]) c.cil(0.034, 0.038, 0.03, '#c9c0a8', 0.3, y, 0.255, 'liso', [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 7; i++) c.caixa(0.09, 0.008, 0.01, '#2a2420', 0.3, 0.83 + i * 0.022, 0.248);
  for (const s of [-1, 1]) c.cil(0.004, 0.006, 0.5, '#c9ccd6', s * 0.13, 1.54, 0.02, 'liso', [0, 0, -s * 0.5]);
}

/** Arquivo de aço e caixas de papelão, encostados nos cantos. */
function arquivo(obra: ReturnType<typeof criarObra>): void {
  const c = obra.em(195.3, -3.72);
  c.caixa(0.46, 1.32, 0.5, '#7d8074', 0, 0.68, 0);
  for (const y of [0.25, 0.68, 1.11]) {
    c.caixa(0.42, 0.39, 0.02, '#8d9084', 0, y, 0.255);
    c.caixa(0.13, 0.02, 0.03, '#4b4d47', 0, y + 0.08, 0.275);
    c.caixa(0.1, 0.05, 0.006, '#e6dfc6', 0, y + 0.14, 0.268);
  }
  c.caixa(0.32, 0.05, 0.24, '#d9d0b4', 0.02, 1.365, 0.02, 'liso', [0, 0.2, 0]);
  const caixas = [[204.68, 3.66, 0.05, 0.02], [204.7, 3.68, -0.12, 0.37], [204.72, 3.15, 0.2, 0.02]] as const;
  for (const [x, z, giro, y] of caixas) {
    const p = obra.em(x, z, giro, y);
    p.caixa(0.5, 0.33, 0.4, '#a07c4d', 0, 0.165, 0);
    p.caixa(0.53, 0.07, 0.43, '#8d6b40', 0, 0.31, 0);
    p.caixa(0.14, 0.04, 0.44, '#2c2016', 0, 0.21, 0);
  }
}

/** Sala segura do andar 2: um escritório de pesquisa que alguém largou às pressas. */
export function criarFundos() {
  const grupo = casca();
  const { tvFundos: tv, portaFundos: porta } = PONTOS;
  const chiado = estatica();
  const obra = criarObra();
  obra.dentroDe([200, 0, 5, 4]);
  portaNaObra(obra.em(porta.x, porta.z, Math.PI), '#d9b42c', '#5b4124');
  televisao(obra.em(tv.x, tv.z - 0.7));
  traje(obra.em(195, -0.9, Math.PI / 2));
  gravador(obra.em(195, 1.7, Math.PI / 2));
  arquivo(obra);
  const quadro = obra.em(205, 0.5, -Math.PI / 2);
  for (const s of [-1, 1]) {
    quadro.caixa(1.9, 0.05, 0.035, '#6d4d2c', 0, 1.6 + s * 0.68, 0.018, 'madeira');
    quadro.caixa(0.05, 1.41, 0.035, '#6d4d2c', s * 0.93, 1.6, 0.018, 'madeira');
  }
  const moveis = obra.construir();
  moveis.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial) acender(o.material);
  });

  const folhas = PONTOS.pistasFundos.map((p, i) =>
    recortar(0.55, 0.715, PAPEIS.folha(i), PAPEIS.tamanho).rotateZ((i - 1) * 0.07).translate(p.x, 1.5, -3.985),
  );
  const mural = recortar(1.82, 1.34, PAPEIS.quadro, PAPEIS.tamanho).rotateY(-Math.PI / 2).translate(204.985, 1.6, 0.5);
  const papeis = new THREE.Mesh(unir([...folhas, mural]), acender(new THREE.MeshStandardMaterial({ map: atlasDosFundos(), roughness: 0.95 })));

  // Tela abaulada, como um tubo de imagem.
  const vidro = new THREE.SphereGeometry(0.85, 24, 16, Math.PI / 2 - 0.29, 0.58, Math.PI / 2 - 0.23, 0.46);
  const tela = new THREE.Mesh(vidro, new THREE.MeshBasicMaterial({ map: chiado, color: new THREE.Color(1.1, 1.2, 1.3) }));
  tela.position.set(tv.x - 0.08, 1.02, tv.z - 0.7 + 0.3 - 0.85);

  const luzes = LUMINARIAS.map(([x, z]) => luminaria(x, z, 0));
  grupo.add(moveis, papeis, tela, ...luzes.map((l) => l.grupo));
  return {
    grupo,
    atualizar(tempo: number): void {
      const brilho = Math.sin(tempo * 0.9 + 2) > 0.99 ? 0.6 : 1;
      forca.value = brilho;
      luzes[1]!.brilho(brilho);
      // Troca o chiado poucas vezes por segundo: granulado, sem piscar.
      const quadro = Math.floor(tempo * 12);
      chiado.offset.set((quadro * 0.37) % 1, (quadro * 0.61) % 1);
    },
  };
}
