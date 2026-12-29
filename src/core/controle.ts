import type { Comando, Entrada } from './entrada';

/** Posições do mapa "standard" dos navegadores (Xbox / PlayStation). */
const BOTAO = { usar: 0, agachar: 1, pular: 2, luz: 3, correr: 5, mirar: 6, foto: 7, diario: 8, pausa: 9, correrNoAnalogico: 10, visao: 11, cima: 12, baixo: 13, esquerda: 14, direita: 15 } as const;
const COMANDOS: readonly (readonly [number, Comando])[] = [[BOTAO.usar, 'interagir'], [BOTAO.visao, 'vista'], [BOTAO.diario, 'diario'], [BOTAO.pausa, 'pausa'], [BOTAO.luz, 'lanterna'], [BOTAO.foto, 'foto']];
const FOLGA = 0.16;
/** Giro com o analógico no fundo, na mesma unidade do mouse, por segundo. */
const GIRO = { x: 1150, y: 760 } as const;

/** Tira a folga do meio e deixa a curva mais fina perto dele. */
export function eixo(n: number): number {
  const forca = Math.min(1, Math.max(0, (Math.abs(n) - FOLGA) / (1 - FOLGA)));
  return Math.sign(n) * forca * (0.45 + 0.55 * forca);
}

export interface Aparelho {
  axes: readonly number[];
  buttons: readonly { pressed: boolean }[];
}

/** Controle de videogame: anda e olha no jogo, e passeia pelos botões nos menus. */
export function criarControle(entrada: Entrada, ler: () => Aparelho | null, menu: { andar(x: number, y: number): void; apertar(): void; voltar(): void }) {
  let antes: boolean[] = [];
  let agachado = false;
  /** Apertar o analógico corre até ele voltar ao meio. */
  let disparado = false;
  let emUso = false;
  let quieto = 0;
  let repetir = 0;
  return {
    get emUso() {
      return emUso;
    },
    atualizar(dt: number, emJogo: boolean): void {
      const pad = ler();
      if (!pad) {
        // Desligou ou acabou a pilha no meio do jogo: para tudo e pausa.
        if (emUso) entrada.soltarTudo();
        if (emUso && emJogo) entrada.comandar('pausa');
        emUso = disparado = agachado = false;
        antes = [];
        return;
      }
      const agora = pad.buttons.map((b) => b.pressed);
      const apertou = (i: number): boolean => Boolean(agora[i]) && !antes[i];
      const soltou = (i: number): boolean => !agora[i] && Boolean(antes[i]);
      const [lx = 0, ly = 0, rx = 0, ry = 0] = pad.axes;
      const mexeu = Math.hypot(lx, ly) > FOLGA || Math.hypot(rx, ry) > FOLGA || agora.some(Boolean);
      // Parado na mesa, ele não disputa com o teclado nem com a tela.
      if (mexeu) emUso = true;
      if (!emUso) return void (antes = agora);
      if (emJogo) {
        const [lado, frente] = [eixo(lx), -eixo(ly)];
        if (apertou(BOTAO.correrNoAnalogico)) disparado = !disparado;
        if (!frente && !lado) disparado = false;
        entrada.definirMovimento({ frente, lado, correr: Boolean(agora[BOTAO.correr]) || disparado });
        entrada.girar(eixo(rx) * GIRO.x * dt, eixo(ry) * GIRO.y * dt);
        if (apertou(BOTAO.pular)) {
          if (agachado) entrada.definirAgachar((agachado = false));
          entrada.definirPular(true);
        }
        if (soltou(BOTAO.pular)) entrada.definirPular(false);
        if (apertou(BOTAO.agachar)) entrada.definirAgachar((agachado = !agachado));
        if (apertou(BOTAO.mirar) || soltou(BOTAO.mirar)) entrada.definirMirar(Boolean(agora[BOTAO.mirar]));
        for (const [i, c] of COMANDOS) if (apertou(i)) entrada.comandar(c);
        // Uma pausa curta não larga o controle: só assim dá para notar que ele foi desligado.
        quieto = mexeu ? 0 : quieto + dt;
        if (quieto > 20) emUso = false;
      } else {
        agachado = false;
        const x = agora[BOTAO.direita] || lx > 0.6 ? 1 : agora[BOTAO.esquerda] || lx < -0.6 ? -1 : 0;
        const y = agora[BOTAO.baixo] || ly > 0.6 ? 1 : agora[BOTAO.cima] || ly < -0.6 ? -1 : 0;
        repetir = x || y ? repetir - dt : 0;
        if ((x || y) && repetir <= 0) {
          menu.andar(x, y);
          repetir = 0.24;
        }
        if (apertou(BOTAO.usar)) menu.apertar();
        else if (apertou(BOTAO.agachar) || apertou(BOTAO.pausa)) menu.voltar();
      }
      antes = agora;
    },
  };
}

/** O primeiro controle ligado que segue o mapa padrão. */
export const controleLigado = (): Aparelho | null => [...(navigator.getGamepads?.() ?? [])].find((g) => g?.connected && g.mapping === 'standard') ?? null;
