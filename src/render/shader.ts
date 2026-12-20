/** Passe final: quanto maior o medo, mais a imagem ondula, satura e fecha nas bordas. */
export const SHADER_DO_MEDO = {
  uniforms: {
    tDiffuse: { value: null },
    tempo: { value: 0 },
    medo: { value: 0 },
    escurecer: { value: 0 },
    branco: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float tempo;
    uniform float medo;
    uniform float escurecer;
    uniform float branco;
    varying vec2 vUv;

    float ruido(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 uv = vUv + medo * 0.005 * vec2(sin(vUv.y * 17.0 + tempo * 2.3), cos(vUv.x * 14.0 + tempo * 1.9));
      vec2 centro = uv - 0.5;
      float desvio = 0.0012 + 0.009 * medo;
      vec3 cor = vec3(
        texture2D(tDiffuse, uv + centro * desvio).r,
        texture2D(tDiffuse, uv).g,
        texture2D(tDiffuse, uv - centro * desvio).b
      );
      float cinza = dot(cor, vec3(0.299, 0.587, 0.114));
      cor = mix(vec3(cinza), cor, 1.04 + 0.4 * medo);
      float pulso = 0.5 + 0.5 * sin(tempo * (3.0 + 5.0 * medo));
      float borda = smoothstep(0.25, 0.9 - 0.25 * medo - 0.06 * medo * pulso, length(centro));
      cor *= 1.0 - borda * (0.3 + 0.6 * medo);
      cor += (ruido(uv * (fract(tempo) + 1.0)) - 0.5) * (0.035 + 0.06 * medo);
      cor = mix(cor, vec3(0.0), escurecer);
      cor = mix(cor, vec3(1.0), branco);
      gl_FragColor = vec4(cor, 1.0);
    }
  `,
};
