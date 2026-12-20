import * as THREE from 'three';
import { bloco, fosco, malha } from '../../render/malhas';
import { carpete, estatica, madeira, papel, papelDeParede } from '../../render/texturas';
import { PONTOS } from './layout';

/** A Sala dos Fundos: sala segura com pistas, telefone vermelho e TV de tubo. */
function sala(): THREE.Group {
  const grupo = new THREE.Group();
  const paredes = fosco('#cfc08a', { map: papelDeParede([5, 1]) });
  const teto = fosco('#b9b084');
  grupo.add(
    bloco(10, 0.2, 8, fosco('#c2b581', { map: carpete([6, 5]) }), 200, -0.08, 0),
    bloco(10, 0.2, 8, teto, 200, 3.1, 0),
    bloco(10.6, 3, 0.3, paredes, 200, 1.5, -4.15),
    bloco(10.6, 3, 0.3, paredes, 200, 1.5, 4.15),
    bloco(0.3, 3, 8, paredes, 194.85, 1.5, 0),
    bloco(0.3, 3, 8, paredes, 205.15, 1.5, 0),
  );
  const painel = fosco('#fffbe0', { emissive: '#fff3b0', emissiveIntensity: 0.9 });
  for (const x of [197.5, 202.5]) grupo.add(bloco(1.4, 0.05, 0.5, painel, x, 2.98, 0));
  const luz = new THREE.PointLight('#fff0b8', 10, 12, 1.6);
  luz.position.set(200, 2.6, 0);
  grupo.add(luz);
  return grupo;
}

function mesa(x: number, z: number): THREE.Mesh {
  return bloco(0.8, 0.7, 0.6, fosco('#6b4a32'), x, 0.35, z);
}

export function criarFundos() {
  const grupo = sala();
  const telefone = fosco('#b3121f', { roughness: 0.35 });
  const chiado = estatica();
  const tela = new THREE.MeshBasicMaterial({ map: chiado });
  const { telefone: t, tv } = PONTOS;
  grupo.add(
    mesa(t.x, t.z - 0.7),
    bloco(0.34, 0.14, 0.26, telefone, t.x, 0.77, t.z - 0.7),
    bloco(0.42, 0.08, 0.09, telefone, t.x, 0.9, t.z - 0.7),
    mesa(tv.x, tv.z - 0.7),
    bloco(0.9, 0.7, 0.55, fosco('#3a332c'), tv.x, 1.06, tv.z - 0.7),
    bloco(0.62, 0.48, 0.02, tela, tv.x - 0.08, 1.08, tv.z - 0.42),
  );
  PONTOS.pistas.forEach((ponto, i) => {
    const folha = malha(new THREE.PlaneGeometry(0.55, 0.7), fosco('#ffffff', { map: papel('I'.repeat(i + 1)) }), ponto.x, 1.5, -3.98);
    folha.rotation.z = (i - 1) * 0.07;
    grupo.add(folha);
  });
  const porta = PONTOS.portaFundos;
  grupo.add(
    bloco(1.4, 2.4, 0.06, fosco('#4a3420'), porta.x, 1.2, porta.z - 0.03),
    bloco(1.2, 2.2, 0.06, fosco('#ffffff', { map: madeira('#d9b42c') }), porta.x, 1.1, porta.z - 0.06),
  );
  return {
    grupo,
    atualizar(tempo: number): void {
      chiado.offset.set((tempo * 7.3) % 1, (tempo * 11.9) % 1);
    },
  };
}
