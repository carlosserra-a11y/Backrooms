import * as THREE from 'three';
import type { Vulto } from '../fear/vultos';
import { textura } from './texturas';

/** Silhueta curvada, de braços compridos demais, borrada nas bordas. */
const silhueta = () =>
  textura(256, 512, (g) => {
    g.shadowColor = '#000';
    g.shadowBlur = 26;
    g.fillStyle = 'rgba(2,0,6,0.96)';
    g.strokeStyle = 'rgba(2,0,6,0.92)';
    g.lineCap = 'round';
    const membro = (largura: number, pontos: [number, number][]) => {
      g.lineWidth = largura;
      g.beginPath();
      for (const [x, y] of pontos) g.lineTo(x, y);
      g.stroke();
    };
    g.beginPath();
    g.ellipse(138, 82, 30, 40, 0.35, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(118, 112);
    g.quadraticCurveTo(70, 150, 98, 290);
    g.lineTo(160, 292);
    g.quadraticCurveTo(186, 170, 148, 116);
    g.fill();
    membro(15, [[100, 150], [62, 250], [54, 372]]);
    membro(15, [[158, 148], [196, 240], [188, 386]]);
    for (const [x, y] of [[54, 372], [188, 386]] as const) {
      for (let i = -1; i <= 1; i++) membro(5, [[x, y], [x + i * 13, y + 46]]);
    }
    membro(24, [[112, 280], [100, 390], [108, 488]]);
    membro(24, [[146, 282], [160, 384], [150, 488]]);
    g.shadowColor = '#fff';
    g.shadowBlur = 9;
    g.fillStyle = '#e9e4ff';
    for (const x of [128, 152]) {
      g.beginPath();
      g.arc(x, 78, 3.4, 0, Math.PI * 2);
      g.fill();
    }
  });

export function criarFigura() {
  const material = new THREE.MeshBasicMaterial({ map: silhueta(), transparent: true, depthWrite: false, opacity: 0 });
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 2.3), material);
  malha.visible = false;

  return {
    malha,
    atualizar(vulto: Vulto | null, tempo: number, camera: THREE.Camera): void {
      malha.visible = vulto !== null;
      if (!vulto) return;
      // Entra e some num instante, tremendo como fita estragada.
      const fase = 1 - vulto.resta / vulto.duracao;
      material.opacity = Math.min(1, fase * 6, (1 - fase) * 3) * (0.8 + 0.2 * Math.sin(tempo * 47));
      malha.position.set(vulto.pos.x + Math.sin(tempo * 61) * 0.025, 1.15, vulto.pos.z);
      malha.rotation.y = Math.atan2(camera.position.x - vulto.pos.x, camera.position.z - vulto.pos.z);
    },
  };
}
