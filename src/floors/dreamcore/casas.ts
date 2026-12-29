import { caixa, type Caixa } from '../../core/colisao';
import { v, type Vec2 } from '../../core/math';

/**
 * As casas em que dá para entrar. Regras e cena 3D leem daqui, então a parede
 * que você vê é a mesma que colide. A porta de todas fica virada para +z.
 */
export const MEIA_LARGURA = 4;
export const MEIO_FUNDO = 3.5;
export const PAREDE = 0.25;
export const VAO = 1.6;

export type Tema = 'sala' | 'quarto' | 'cozinha' | 'brinquedos' | 'musica' | 'estudo';

export type TipoDeMovel =
  | 'sofa' | 'mesinha' | 'tv' | 'estante' | 'planta' | 'abajur' | 'cama' | 'criado' | 'guardaroupa' | 'bau'
  | 'escrivaninha' | 'cadeira' | 'bancada' | 'geladeira' | 'mesa' | 'armario' | 'cavalinho' | 'blocos'
  | 'barraca' | 'piano' | 'banco' | 'vitrola' | 'poltrona' | 'globo';

/** `x`/`z` relativos ao centro da casa; `l`/`p` são o tamanho nos eixos x e z. */
export interface Movel {
  tipo: TipoDeMovel;
  x: number;
  z: number;
  l: number;
  p: number;
  altura: number;
}

export interface Casa {
  centro: Vec2;
  tema: Tema;
  cor: string;
  telhado: string;
}

const movel = (tipo: TipoDeMovel, x: number, z: number, l: number, p: number, altura = 1): Movel => ({ tipo, x, z, l, p, altura });

/** O corredor |x| < 1 e a parede do fundo (onde fica o desenho) ficam livres. */
export const MOVEIS: Record<Tema, readonly Movel[]> = {
  sala: [
    movel('sofa', -3.2, -0.6, 0.9, 2.4),
    movel('mesinha', -1.9, -0.6, 0.7, 1.1, 0.5),
    movel('tv', 3.25, -0.6, 0.7, 1.4, 1.3),
    movel('estante', -2.6, -2.95, 1.8, 0.45, 2.2),
    movel('planta', 3.3, 2.7, 0.5, 0.5),
    movel('abajur', 2.9, -2.8, 0.4, 0.4),
  ],
  quarto: [
    movel('cama', -2.7, -1.9, 1.8, 2.5, 0.8),
    movel('criado', -1.4, -2.9, 0.5, 0.5, 0.7),
    movel('guardaroupa', 3.25, -1.8, 0.8, 1.8, 2.3),
    movel('bau', -3.1, 1.9, 0.9, 0.6, 0.6),
    movel('escrivaninha', 2.9, 2.4, 1.4, 0.6, 0.8),
  ],
  cozinha: [
    movel('bancada', -3.3, -1.2, 0.8, 3.2),
    movel('geladeira', -3.3, 1.4, 0.8, 0.8, 2),
    movel('mesa', 2.4, -0.8, 1.2, 1.6, 0.8),
    movel('cadeira', 1.45, -0.8, 0.45, 0.45),
    movel('cadeira', 3.4, -0.8, 0.45, 0.45),
    movel('armario', 2.6, -2.95, 1.8, 0.45, 2.2),
  ],
  brinquedos: [
    movel('cavalinho', -2.6, -1.2, 0.6, 1.2),
    movel('blocos', 2.6, 0.8, 1, 1, 0.6),
    movel('mesinha', 2.7, -2.2, 1, 1, 0.5),
    movel('estante', -2.7, -2.95, 1.8, 0.45, 1.4),
    movel('barraca', -2.8, 1.8, 1.4, 1.4, 1.6),
  ],
  musica: [
    movel('piano', -3.15, -1.4, 0.9, 2.2, 1.3),
    movel('banco', -2.2, -1.4, 0.45, 0.9, 0.5),
    movel('vitrola', 3.3, -0.5, 0.7, 1, 0.9),
    movel('poltrona', 2.8, 1.9, 1, 1),
    movel('planta', -3.3, 2.7, 0.5, 0.5),
  ],
  estudo: [
    movel('escrivaninha', 2.9, -2.6, 1.4, 0.8, 0.8),
    movel('cadeira', 2.9, -1.7, 0.45, 0.45),
    movel('estante', -3.4, -1, 0.45, 2.6, 2.2),
    movel('globo', -2.7, 2.4, 0.6, 0.6),
    movel('poltrona', 2.8, 1.7, 1, 1),
  ],
};

const casa = (x: number, z: number, tema: Tema, cor: string, telhado: string): Casa => ({ centro: v(x, z), tema, cor, telhado });

export const CASAS: readonly Casa[] = [
  casa(-18, -24, 'sala', '#e6bcc8', '#7d5264'),
  casa(-28, 12, 'quarto', '#b3cbdd', '#56627f'),
  casa(-13, 9, 'cozinha', '#e9d9a2', '#96604a'),
  casa(-7, -22, 'brinquedos', '#bfd6b0', '#50705f'),
  casa(22, -28, 'musica', '#cdbfdd', '#62547c'),
  casa(28, 4, 'estudo', '#ebcaae', '#8c5343'),
  casa(18, 18, 'quarto', '#b5d3ce', '#476d72'),
  casa(-22, 28, 'sala', '#e8c3b7', '#85505a'),
  casa(26, 28, 'cozinha', '#c9d3e6', '#525c7d'),
];

/** Paredes da casa; a da frente tem o vão da porta no meio. */
export function paredesDe({ centro: c }: Casa): Caixa[] {
  const [x0, x1] = [c.x - MEIA_LARGURA, c.x + MEIA_LARGURA];
  const [z0, z1] = [c.z - MEIO_FUNDO, c.z + MEIO_FUNDO];
  return [
    caixa(x0, z0, x1, z0 + PAREDE),
    caixa(x0, z0 + PAREDE, x0 + PAREDE, z1 - PAREDE),
    caixa(x1 - PAREDE, z0 + PAREDE, x1, z1 - PAREDE),
    caixa(x0, z1 - PAREDE, c.x - VAO / 2, z1),
    caixa(c.x + VAO / 2, z1 - PAREDE, x1, z1),
  ];
}

/** Uma janela da frente de cada casa ficou sem vidro: dá para entrar e sair por ela. O lado é o que não tem móvel. */
export const MEIO_DA_JANELA = 2.55;
export const PEITORIL = 1.05;
export const ladoDaJanelaAberta = (tema: Tema): 1 | -1 => (tema === 'estudo' ? 1 : -1);
export const janelaAbertaDe = ({ centro: c, tema }: Casa): Caixa => {
  const x = c.x + ladoDaJanelaAberta(tema) * MEIO_DA_JANELA;
  return caixa(x - 0.65, c.z + MEIO_FUNDO - PAREDE, x + 0.65, c.z + MEIO_FUNDO, PEITORIL);
};

export const portaDe = ({ centro: c }: Casa): Caixa =>
  caixa(c.x - VAO / 2, c.z + MEIO_FUNDO - 0.23, c.x + VAO / 2, c.z + MEIO_FUNDO - 0.02);

export const moveisDe = ({ centro: c, tema }: Casa): Caixa[] =>
  MOVEIS[tema].map((m) => caixa(c.x + m.x - m.l / 2, c.z + m.z - m.p / 2, c.x + m.x + m.l / 2, c.z + m.z + m.p / 2, m.altura));

export const dentroDe = ({ centro: c }: Casa, p: Vec2): boolean =>
  Math.abs(p.x - c.x) < MEIA_LARGURA - PAREDE && Math.abs(p.z - c.z) < MEIO_FUNDO - PAREDE;

export const naSoleira = ({ centro: c }: Casa, p: Vec2): boolean =>
  Math.abs(p.x - c.x) < VAO / 2 + 0.35 && Math.abs(p.z - (c.z + MEIO_FUNDO - PAREDE / 2)) < 0.5;

export const pontosDaCasa = ({ centro: c }: Casa) => ({
  porta: v(c.x, c.z + MEIO_FUNDO - PAREDE / 2),
  frente: v(c.x, c.z + MEIO_FUNDO + 0.9),
  dentroDaPorta: v(c.x, c.z + MEIO_FUNDO - 1.2),
  desenho: v(c.x, c.z - MEIO_FUNDO + 0.95),
});
