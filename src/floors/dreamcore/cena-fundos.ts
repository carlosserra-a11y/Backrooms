import * as THREE from 'three';
import { luminaria, materiaisDaSala, METROS, papelDeChevron, PE_DIREITO, portaDeMadeira, tomada } from '../../render/fluorescente';
import { fosco, malha, placa } from '../../render/malhas';
import { criarObra } from '../../render/obra';
import { desgastar } from '../../render/desgaste';
import { estatica, papel } from '../../render/texturas';
import { achatar } from '../salazero/cena';
import { PONTOS } from './layout';

/** A Sala dos Fundos: sala segura com pistas, telefone vermelho e TV de tubo. */
function sala() {
  const grupo = new THREE.Group();
  const comodo = { min: [195, 0, -4], max: [205, PE_DIREITO, 4] } as const;
  const m = materiaisDaSala(comodo);
  const chevron = desgastar(papelDeChevron(), { comodo, sujeira: 0.75 });
  const parede = (l: number, p: number, x: number, z: number) => placa(l, PE_DIREITO, p, chevron, x, PE_DIREITO / 2, z, METROS.papel);
  const rodape = (l: number, p: number, x: number, z: number) => placa(l, 0.11, p, m.rodape, x, 0.075, z, METROS.rodape);
  grupo.add(
    placa(10, 0.2, 8, m.carpete, 200, -0.08, 0, METROS.carpete),
    placa(10, 0.2, 8, m.forro, 200, PE_DIREITO + 0.1, 0, METROS.forro),
    parede(10.6, 0.3, 200, -4.15),
    parede(10.6, 0.3, 200, 4.15),
    parede(0.3, 8, 194.85, 0),
    parede(0.3, 8, 205.15, 0),
    rodape(10, 0.03, 200, -3.985),
    rodape(4.2, 0.03, 197.1, 3.985),
    rodape(4.2, 0.03, 202.9, 3.985),
    rodape(0.03, 8, 195.015, 0),
    rodape(0.03, 8, 204.985, 0),
    tomada(195.006, 1.4, 1),
  );
  const luzes = [luminaria(197.7, 0.6, 30, false, 200.1), luminaria(202.5, 0.6, 0)];
  grupo.add(...luzes.map((l) => l.grupo));
  // A luz fica fora do grupo: sumir com ela mudaria a conta de luzes e recompilaria a vila toda.
  const luz = new THREE.Group();
  const soltas: THREE.Object3D[] = [];
  grupo.traverse((o) => {
    if (o instanceof THREE.SpotLight) soltas.push(o, o.target);
  });
  luz.add(...soltas);
  return { grupo, luzes, luz };
}

export function criarFundos() {
  const { grupo, luzes, luz } = sala();
  const chiado = estatica();
  const { telefone: t, tv } = PONTOS;
  const obra = criarObra();
  const pau = '#7a5638';
  const vermelho = '#a5141f';
  const mesa = (x: number, z: number) => {
    const c = obra.em(x, z);
    c.caixa(0.86, 0.045, 0.62, pau, 0, 0.68, 0, 'madeira');
    c.caixa(0.76, 0.12, 0.52, pau, 0, 0.6, 0, 'madeira');
    c.caixa(0.3, 0.075, 0.012, '#94704c', 0, 0.6, 0.266, 'madeira');
    c.bola(0.016, '#c9a354', 0, 0.6, 0.285);
    for (const dx of [-0.36, 0.36]) for (const dz of [-0.24, 0.24]) c.cil(0.026, 0.018, 0.56, pau, dx, 0.28, dz, 'madeira');
    return c;
  };
  const f = mesa(t.x, t.z - 0.7);
  // Telefone de disco: base inclinada, disco furado, gancho e fio em espiral.
  f.caixa(0.24, 0.05, 0.22, vermelho, 0, 0.73, 0);
  f.caixa(0.2, 0.06, 0.15, vermelho, 0, 0.77, -0.02, 'liso', [0.35, 0, 0]);
  f.cil(0.062, 0.066, 0.014, '#e8dfc8', 0, 0.79, 0.045, 'liso', [0.6, 0, 0]);
  f.cil(0.024, 0.024, 0.02, vermelho, 0, 0.793, 0.047, 'liso', [0.6, 0, 0]);
  for (let i = 0; i < 10; i++) f.bola(0.008, '#1c1512', Math.sin(i * 0.55 - 2.4) * 0.045, 0.797 + Math.cos(i * 0.55 - 2.4) * 0.026, 0.05 - Math.cos(i * 0.55 - 2.4) * 0.036);
  f.cil(0.017, 0.017, 0.2, vermelho, 0, 0.86, -0.05, 'liso', [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) {
    f.cil(0.034, 0.028, 0.045, vermelho, s * 0.108, 0.842, -0.05);
    f.caixa(0.02, 0.05, 0.03, vermelho, s * 0.05, 0.825, -0.05);
  }
  for (let i = 0; i < 16; i++) f.bola(0.009, '#6d0d14', -0.13 - i * 0.011, 0.74 + Math.sin(i * 1.9) * 0.012 - (i > 11 ? (i - 11) * 0.012 : 0), 0.03 + Math.cos(i * 1.9) * 0.012);

  const a = mesa(tv.x, tv.z - 0.7);
  a.caixa(0.8, 0.6, 0.3, '#4a3527', 0, 1.01, 0.08, 'madeira');
  a.caixa(0.62, 0.46, 0.24, '#2a2420', 0, 1.0, -0.16);
  a.caixa(0.56, 0.48, 0.03, '#191613', -0.08, 1.02, 0.235);
  a.caixa(0.13, 0.48, 0.02, '#8d8372', 0.3, 1.02, 0.235);
  for (const y of [1.18, 1.07]) a.cil(0.034, 0.038, 0.03, '#c9c0a8', 0.3, y, 0.255, 'liso', [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 7; i++) a.caixa(0.09, 0.008, 0.01, '#2a2420', 0.3, 0.83 + i * 0.022, 0.248);
  for (const s of [-1, 1]) a.cil(0.004, 0.006, 0.5, '#c9ccd6', s * 0.13, 1.54, 0.02, 'liso', [0, 0, -s * 0.5]);
  grupo.add(obra.construir());

  // Tela abaulada, como um tubo de imagem.
  const vidroDaTela = new THREE.SphereGeometry(0.85, 24, 16, Math.PI / 2 - 0.29, 0.58, Math.PI / 2 - 0.23, 0.46);
  const tela = new THREE.Mesh(vidroDaTela, new THREE.MeshBasicMaterial({ map: chiado, color: new THREE.Color(1.25, 1.35, 1.45) }));
  tela.position.set(tv.x - 0.08, 1.02, tv.z - 0.7 + 0.3 - 0.85);
  grupo.add(tela);
  PONTOS.pistas.forEach((ponto, i) => {
    const folha = malha(new THREE.PlaneGeometry(0.55, 0.7), fosco('#ffffff', { map: papel('I'.repeat(i + 1)) }), ponto.x, 1.5, -3.98);
    folha.rotation.z = (i - 1) * 0.07;
    grupo.add(folha);
  });
  const lugar = PONTOS.portaFundos;
  const batente = fosco('#5b4124');
  const folha = portaDeMadeira('#d9b42c');
  folha.position.set(lugar.x - 0.6, 0, lugar.z - 0.05);
  grupo.add(
    folha,
    malha(new THREE.BoxGeometry(0.1, 2.3, 0.1), batente, lugar.x - 0.65, 1.15, lugar.z - 0.04),
    malha(new THREE.BoxGeometry(0.1, 2.3, 0.1), batente, lugar.x + 0.65, 1.15, lugar.z - 0.04),
    malha(new THREE.BoxGeometry(1.4, 0.1, 0.1), batente, lugar.x, 2.26, lugar.z - 0.04),
  );
  achatar(grupo);
  return {
    grupo,
    luz,
    atualizar(tempo: number): void {
      luzes[1]!.brilho(Math.sin(tempo * 0.9 + 2) > 0.99 ? 0.5 : 1);
      chiado.offset.set((tempo * 7.3) % 1, (tempo * 11.9) % 1);
    },
  };
}
