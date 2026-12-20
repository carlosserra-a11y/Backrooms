import { describe, expect, test } from 'vitest';
import { caixa, temLinhaDeVisao } from '../src/core/colisao';
import { dist, v, yawPara, diferencaAngular } from '../src/core/math';
import { criarRng } from '../src/core/rng';
import { criarVultos, passoVultos, type ContextoVultos, type EstadoVultos } from '../src/fear/vultos';

const paredes = [caixa(-6, -12, 6, -11.6), caixa(-6, 6, 6, 6.4), caixa(-6.4, -12, -6, 6), caixa(6, -12, 6.4, 6)];
const contexto = (extra: Partial<ContextoVultos> = {}): ContextoVultos => ({
  jogador: { pos: v(0, 2), yaw: 0 },
  caixas: paredes,
  rng: criarRng(4),
  calmo: true,
  ...extra,
});

function rodar(segundos: number, ctx = contexto(), inicio: EstadoVultos = criarVultos(5)) {
  let estado = inicio;
  const surgidos: EstadoVultos[] = [];
  let visivel = 0;
  for (let t = 0; t < segundos; t += 0.05) {
    const passo = passoVultos(estado, ctx, 0.05);
    estado = passo.estado;
    if (passo.surgiu) surgidos.push(estado);
    if (estado.vulto) visivel += 0.05;
  }
  return { estado, surgidos, visivel };
}

describe('vultos', () => {
  test('aparecem de vez em quando, nunca antes da primeira espera', () => {
    expect(rodar(4.8).surgidos).toHaveLength(0);
    const { surgidos } = rodar(180);
    expect(surgidos.length).toBeGreaterThanOrEqual(3);
    expect(surgidos.length).toBeLessThanOrEqual(12);
  });

  test('duram só um instante', () => {
    const { surgidos, visivel } = rodar(180);
    expect(visivel / surgidos.length).toBeLessThan(0.8);
  });

  test('surgem à frente, à vista e a uma distância segura', () => {
    const ctx = contexto();
    for (const { vulto } of rodar(400, ctx).surgidos) {
      const d = dist(ctx.jogador.pos, vulto!.pos);
      expect(d).toBeGreaterThanOrEqual(2.8);
      expect(d).toBeLessThanOrEqual(12);
      expect(Math.abs(diferencaAngular(yawPara(ctx.jogador.pos, vulto!.pos), 0))).toBeLessThan(0.8);
      expect(temLinhaDeVisao(ctx.jogador.pos, vulto!.pos, paredes)).toBe(true);
    }
  });

  test('não aparecem em momento de perseguição', () => {
    expect(rodar(200, contexto({ calmo: false })).surgidos).toHaveLength(0);
  });

  test('sem lugar à vista, não inventa um dentro da parede', () => {
    const preso = [caixa(-1, -1, 1, 1.6), caixa(-1, 2.4, 1, 5), caixa(-1, 1.6, -0.4, 2.4), caixa(0.4, 1.6, 1, 2.4)];
    expect(rodar(120, contexto({ caixas: preso })).surgidos).toHaveLength(0);
  });
});
