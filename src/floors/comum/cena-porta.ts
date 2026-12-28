import * as THREE from 'three';
import { portaDeMadeira } from '../../render/fluorescente';
import { bloco } from '../../render/malhas';
import { achatar } from '../salazero/cena';

/** A porta de saída: trancada e muda até o andar ser vencido; depois abre sozinha e derrama luz. */
export function criarPortaDeSaida(cor: string, x: number, z: number, giro: number, clarao: string) {
  const grupo = new THREE.Group();
  grupo.position.set(x, 0, z);
  grupo.rotation.y = giro;
  const folha = achatar(portaDeMadeira(cor));
  folha.position.set(-0.6, 0, 0);
  const claro = new THREE.MeshBasicMaterial({ color: '#050406', fog: false });
  const vao = bloco(1.3, 2.25, 0.03, claro, 0, 1.12, -0.2);
  vao.castShadow = vao.receiveShadow = false;
  // Luz deitada no chão, na frente da porta.
  const tapete = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 4.2).rotateX(-Math.PI / 2).translate(0, 0.045, 2.1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { forca: { value: 0 }, cor: { value: new THREE.Color(clarao) } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float forca; uniform vec3 cor; varying vec2 vUv;
        void main(){ float meio = 0.24 + 0.24 * (1.0 - vUv.y); float l = smoothstep(meio, meio * 0.55, abs(vUv.x - 0.5)); gl_FragColor = vec4(cor * l * vUv.y * vUv.y * forca * 0.6, 1.0); }`,
    }),
  );
  grupo.add(folha, vao, tapete);
  const luz = new THREE.Color(clarao).multiplyScalar(1.7);
  let aberta = 0;
  let primeira = true;
  return {
    grupo,
    atualizar(dt: number, aberto: boolean): void {
      aberta = aberto ? (primeira ? 1 : Math.min(1, aberta + dt * 0.5)) : 0;
      primeira = false;
      const suave = aberta * aberta * (3 - 2 * aberta);
      folha.rotation.y = suave * 1.75;
      claro.color.setRGB(0.012, 0.01, 0.014).lerp(luz, suave);
      (tapete.material.uniforms.forca as THREE.IUniform<number>).value = suave;
    },
  };
}
