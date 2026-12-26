import * as THREE from 'three';
import { criarRng } from '../core/rng';
import { cone, esfera, grupoEm, osso } from './anatomia';

/** Espasmo seco de vez em quando, como um quadro pulado. */
export const espasmo = (tempo: number, semente: number): number => {
  const fase = (tempo + semente * 1.7) % (3.1 + semente * 0.4);
  return fase < 0.14 ? Math.sin(fase * 160) : 0;
};

/** Mão de dedos compridos com garras, pendurada em `y = 0`. */
export function garra(pele: THREE.Material, unha: THREE.Material, tamanho: number): THREE.Group {
  const palma = esfera(0.06 * tamanho, pele, 0, -0.04 * tamanho, 0);
  palma.scale.set(1.15, 1.3, 0.42);
  const mao = grupoEm(0, 0, 0, palma);
  [-0.06, -0.02, 0.02, 0.06].forEach((x, i) => {
    const comprimento = (0.2 + (i % 2) * 0.07) * tamanho;
    const dedo = grupoEm(x * tamanho, -0.07 * tamanho, 0, osso(comprimento, 0.014 * tamanho, 0.009 * tamanho, pele));
    const ponta = cone(0.012 * tamanho, 0.13 * tamanho, unha, 0, -comprimento - 0.06 * tamanho, 0, 5);
    ponta.rotation.x = Math.PI;
    dedo.add(ponta);
    dedo.rotation.set(0.25, 0, x * 2.4);
    mao.add(dedo);
  });
  return mao;
}

/** Braço com cotovelo; devolve o ombro e o antebraço para animar. */
export function braco(lado: number, x: number, y: number, parte: number, material: THREE.Material, mao: THREE.Object3D) {
  mao.position.y = -parte;
  const antebraco = grupoEm(0, -parte, 0, osso(parte, 0.038, 0.026, material), mao);
  const ombro = grupoEm(lado * x, y, 0, osso(parte, 0.06, 0.038, material), antebraco);
  ombro.rotation.z = lado * 0.14;
  return { ombro, antebraco };
}

/** Farrapos pendurados em roda, que balançam. */
export function farrapos(quantos: number, raio: number, y: number, comprimento: number, material: THREE.Material, semente: number) {
  const rng = criarRng(semente);
  const tiras = Array.from({ length: quantos }, (_, i) => {
    const angulo = (i / quantos) * Math.PI * 2 + rng() * 0.3;
    const alto = comprimento * (0.5 + rng() * 0.8);
    const tira = cone(0.05 + rng() * 0.06, alto, material, 0, -alto / 2, 0, 4);
    tira.rotation.x = Math.PI;
    tira.scale.z = 0.25;
    const eixo = grupoEm(Math.sin(angulo) * raio, y, Math.cos(angulo) * raio, tira);
    eixo.rotation.y = angulo;
    return eixo;
  });
  return {
    tiras,
    balancar: (tempo: number, forca: number) => tiras.forEach((t, i) => (t.rotation.x = Math.sin(tempo * 2.3 + i * 1.7) * (0.06 + forca * 0.22))),
  };
}

/** Fileira de dentes tortos, apontando para cima ou para baixo. */
export function dentes(largura: number, quantos: number, paraBaixo: boolean, material: THREE.Material, semente: number): THREE.Group {
  const rng = criarRng(semente);
  const grupo = new THREE.Group();
  for (let i = 0; i < quantos; i++) {
    const alto = 0.035 + rng() * 0.055;
    const dente = cone(largura / quantos / 2.2, alto, material, -largura / 2 + (largura / quantos) * (i + 0.5), (paraBaixo ? -alto : alto) / 2, 0, 5);
    dente.rotation.set(0, 0, (paraBaixo ? Math.PI : 0) + (rng() - 0.5) * 0.5);
    grupo.add(dente);
  }
  return grupo;
}
