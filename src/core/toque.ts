/** Regras puras do jogo no celular: joystick, detecção de toque e limites de desempenho. */

export type EscolhaDeToque = 'auto' | 'sim' | 'nao';

/** Fração do raio dentro da qual o polegar ainda não conta (evita andar sozinho). */
const ZONA_MORTA = 0.12;
/** Passar o dedo da borda do joystick, até aqui, vira corrida: encostar na borda ainda é andar. */
const LIMIAR_DE_CORRIDA = 1.3;

export interface VetorDeMovimento {
  frente: number;
  lado: number;
  correr: boolean;
}

/** `dx` e `dy` são o deslocamento do polegar em pixels, com y para baixo. */
export function vetorDoJoystick(dx: number, dy: number, raio: number): VetorDeMovimento {
  const forca = Math.min(1, Math.hypot(dx, dy) / raio);
  if (forca < ZONA_MORTA) return { frente: 0, lado: 0, correr: false };
  const comprimento = Math.hypot(dx, dy);
  return { frente: -dy / comprimento * forca, lado: (dx / comprimento) * forca, correr: comprimento / raio >= LIMIAR_DE_CORRIDA };
}

/** Aparelho cujo dedo é o ponteiro principal. `?toque=1` força, para testar no computador. */
export function aparelhoDeToque(janela: Pick<Window, 'matchMedia' | 'location'> = window): boolean {
  if (new URLSearchParams(janela.location.search).get('toque') === '1') return true;
  return janela.matchMedia('(pointer: coarse)').matches;
}

export const modoDeToque = (escolha: EscolhaDeToque, aparelhoEhDeToque: boolean): boolean =>
  escolha === 'sim' || (escolha === 'auto' && aparelhoEhDeToque);

/**
 * Celular tem placa de vídeo menor: começa na média. O da Apple aguenta a alta.
 * Nos dois, o modo automático baixa se precisar.
 */
export const nivelInicial = (toque: boolean, agente = ''): 'medio' | 'alto' => (toque && !/iPhone|iPad|Macintosh/.test(agente) ? 'medio' : 'alto');

/** Telas de celular têm 3 pixels por ponto: 2 já somem com o serrilhado sem pesar como 3. */
export const limiteDeResolucao = (proporcaoDoAparelho: number, toque: boolean): number =>
  Math.min(proporcaoDoAparelho, toque ? 2 : 1.5);

const FOV_MAXIMO_EM_PE = 100;

/** Em tela estreita (celular em pé) o campo vertical sobe: só assim cabe algo dos lados. */
export const fovParaTela = (fov: number, aspecto: number): number =>
  aspecto >= 1 ? fov : fov + Math.max(0, FOV_MAXIMO_EM_PE - fov) * (1 - Math.max(0, aspecto));
