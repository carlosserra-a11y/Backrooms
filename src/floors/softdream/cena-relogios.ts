import * as THREE from 'three';
import { fundir } from '../../render/chefes';
import { grupoEm } from '../../render/anatomia';
import { bloco, fosco, malha } from '../../render/malhas';
import { unir } from '../backroom/cena-fundos';
import { certo, lugarDe } from './estado';
import { CAMPO, comodoDe, DESPERTADORES, limitesDe, RELOGIO } from './layout';
import type { Andar8 } from './regras';

const girar = (hora: number): number => -(hora / 12) * Math.PI * 2;

/** Despertador de corda, de duas campainhas. Maior do que devia, para se ver de longe. */
function despertador(cor: string) {
  const [lata, latao, papel, tinta] = [fosco(cor, { roughness: 0.32 }), fosco('#d9b56a', { roughness: 0.28, metalness: 0.7 }), fosco('#fdf8ee', { roughness: 0.7, emissive: '#fdf0da', emissiveIntensity: 0.16 }), fosco('#33273a')];
  const riscos = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const m = bloco(i % 3 ? 0.007 : 0.012, i % 3 ? 0.02 : 0.034, 0.004, tinta, Math.sin(a) * 0.112, Math.cos(a) * 0.112, 0.066);
    m.rotation.z = -a;
    return m;
  });
  const corpo = fundir(grupoEm(0, 0, 0,
    malha(new THREE.CylinderGeometry(0.155, 0.155, 0.11, 34).rotateX(Math.PI / 2), lata),
    malha(new THREE.TorusGeometry(0.148, 0.014, 8, 34), latao, 0, 0, 0.057),
    malha(new THREE.CylinderGeometry(0.14, 0.14, 0.006, 34).rotateX(Math.PI / 2), papel, 0, 0, 0.06),
    ...riscos,
    ...[-1, 1].map((s) => { const m = malha(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 8), latao, s * 0.09, -0.165, 0); m.rotation.z = s * 0.4; return m; }),
  ));
  const sinos = fundir(grupoEm(0, 0, 0,
    ...[-1, 1].map((s) => { const m = malha(new THREE.SphereGeometry(0.066, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), latao, s * 0.085, 0.16, 0); m.rotation.z = -s * 0.42; return m; }),
    malha(new THREE.TorusGeometry(0.05, 0.007, 6, 18, Math.PI), latao, 0, 0.235, 0),
    bloco(0.012, 0.06, 0.012, latao, 0, 0.19, 0), malha(new THREE.SphereGeometry(0.018, 10, 8), latao, 0, 0.222, 0),
  ));
  const curto = grupoEm(0, 0, 0.07, fundir(grupoEm(0, 0, 0, bloco(0.015, 0.075, 0.005, tinta, 0, 0.034, 0))));
  const longo = grupoEm(0, 0, 0.076, fundir(grupoEm(0, 0, 0, bloco(0.009, 0.108, 0.005, tinta, 0, 0.05, 0))));
  return { grupo: grupoEm(0, 0, 0, corpo, sinos, curto, longo), sinos, curto, longo, hora: 0 };
}

/** Os três despertadores nos lugares sorteados, e os ponteiros do relógio grande. */
export function criarRelogios(andar: Andar8) {
  const grupo = new THREE.Group();
  const todos = DESPERTADORES.map((_, i) => {
    const d = despertador(['#e79ab0', '#8fb2e2', '#f0cf7c'][i]!);
    const { pos } = lugarDe(andar.estado, i);
    d.grupo.position.set(pos.x, 0.79, pos.z);
    // De costas para o canto: o mostrador olha para quem chega.
    const quarto = comodoDe(pos);
    const [x, z] = quarto ? limitesDe(quarto) : [0, (CAMPO.z0 + CAMPO.z1) / 2];
    d.grupo.rotation.y = Math.atan2(x - pos.x, z - pos.z);
    d.hora = andar.estado.marca[i]!;
    grupo.add(d.grupo);
    return d;
  });
  const tinta = new THREE.MeshStandardMaterial({ color: '#33273a', roughness: 0.6 });
  const ponteiro = (l: number, g: number, giro: number): THREE.BufferGeometry => new THREE.BoxGeometry(g, l, 0.008).translate(0, l / 2 - 0.02, 0).rotateZ(giro);
  const parado = new THREE.Mesh(unir([ponteiro(0.14, 0.024, girar(andar.estado.hora)), ponteiro(0.2, 0.014, 0)]), tinta);
  parado.position.set(RELOGIO.pos.x + Math.sin(RELOGIO.giro) * 0.235, 1.92, RELOGIO.pos.z + Math.cos(RELOGIO.giro) * 0.235);
  parado.rotation.y = RELOGIO.giro;
  grupo.add(parado);
  let tocando = 0;
  return {
    grupo,
    atualizar(dt: number, tempo: number): void {
      tocando = andar.resolvido ? tocando + dt : 0;
      todos.forEach((d, i) => {
        const { marca } = andar.estado;
        const falta = (((marca[i]! - d.hora) % 12) + 12) % 12;
        d.hora = falta > 6 ? marca[i]! : d.hora + Math.min(falta, dt * 5);
        const anda = certo(andar.estado, i);
        d.curto.rotation.z = girar(d.hora);
        // Certo, ele volta a andar: o ponteiro dos segundos bate.
        d.longo.rotation.z = anda ? -Math.floor(tempo * 2) * (Math.PI / 30) : -(d.hora % 1) * Math.PI * 2;
        const toca = andar.resolvido && tocando < 7;
        d.sinos.rotation.z = toca ? Math.sin(tempo * 70 + i) * 0.07 : 0;
        d.grupo.position.y = 0.79 + (toca ? Math.abs(Math.sin(tempo * 31 + i)) * 0.02 : 0);
        d.grupo.rotation.z = anda ? Math.sin(tempo * Math.PI * 2) * 0.012 : 0;
      });
    },
  };
}
