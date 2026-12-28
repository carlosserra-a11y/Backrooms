/** Passe final: quanto maior o medo, mais a imagem ondula, satura e fecha nas bordas. */
export const SHADER_DO_MEDO = {
  uniforms: {
    tDiffuse: { value: null },
    tempo: { value: 0 },
    medo: { value: 0 },
    escurecer: { value: 0 },
    branco: { value: 0 },
    ceu: { value: 0 },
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
    /** Hora do dia nos andares fechados: 0 = manhã, 1 = tarde, 2 = noite. */
    uniform float ceu;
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
      // Nitidez leve e acabamento de filme: mais contraste, sombra fria e luz quente.
      vec2 ponto = 1.0 / vec2(textureSize(tDiffuse, 0));
      vec3 vizinhos = texture2D(tDiffuse, uv + vec2(ponto.x, 0.0)).rgb + texture2D(tDiffuse, uv - vec2(ponto.x, 0.0)).rgb
        + texture2D(tDiffuse, uv + vec2(0.0, ponto.y)).rgb + texture2D(tDiffuse, uv - vec2(0.0, ponto.y)).rgb;
      cor += (texture2D(tDiffuse, uv).rgb - vizinhos * 0.25) * 0.35;
      // Relevo de fotografia: cada região contra a média em volta dela.
      vec2 longe = ponto * max(4.0, 0.009 / ponto.y);
      vec3 volta = texture2D(tDiffuse, uv + longe).rgb + texture2D(tDiffuse, uv - longe).rgb
        + texture2D(tDiffuse, uv + vec2(longe.x, -longe.y)).rgb + texture2D(tDiffuse, uv + vec2(-longe.x, longe.y)).rgb;
      cor += dot(texture2D(tDiffuse, uv).rgb - volta * 0.25, vec3(0.3, 0.59, 0.11)) * 0.2;
      cor = clamp(cor, 0.0, 1.0);
      cor = mix(cor, cor * cor * (3.0 - 2.0 * cor), 0.22);
      cor *= mix(vec3(0.94, 0.98, 1.08), vec3(1.04, 1.01, 0.96), smoothstep(0.1, 0.75, cinza));
      // Tarde: sombra lilás e luz de mel. Noite: tudo mais fundo e azulado, com as lâmpadas quentes.
      float tarde = 1.0 - abs(clamp(ceu, 0.0, 2.0) - 1.0);
      float noite = clamp(ceu - 1.0, 0.0, 1.0);
      cor *= mix(vec3(1.0), mix(vec3(1.0, 0.94, 1.02), vec3(1.07, 1.0, 0.86), cinza), tarde);
      cor *= mix(vec3(1.0), mix(vec3(0.72, 0.82, 1.12), vec3(1.04, 0.99, 0.94), smoothstep(0.15, 0.85, cinza)), noite);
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
