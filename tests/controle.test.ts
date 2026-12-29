import { describe, expect, it, vi } from 'vitest';
import { criarControle, eixo, type Aparelho } from '../src/core/controle';
import { criarEntrada } from '../src/core/entrada';

const solto = (): { axes: number[]; buttons: { pressed: boolean }[] } => ({ axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) });

vi.stubGlobal('window', new EventTarget());
vi.stubGlobal('document', { pointerLockElement: null });

function montar() {
  const entrada = criarEntrada(new EventTarget() as HTMLCanvasElement, () => true, () => false);
  const menu = { andar: vi.fn(), apertar: vi.fn(), voltar: vi.fn() };
  let pad: Aparelho | null = solto();
  const controle = criarControle(entrada, () => pad, menu);
  return { entrada, menu, controle, por: (novo: Aparelho | null) => void (pad = novo) };
}

describe('controle de videogame', () => {
  it('ignora a folga do analógico e chega ao máximo na borda', () => {
    expect(eixo(0.1)).toBeCloseTo(0);
    expect(eixo(1)).toBeCloseTo(1);
    expect(eixo(-1)).toBeCloseTo(-1);
  });

  it('anda, corre e olha ao mesmo tempo', () => {
    const { entrada, controle, por } = montar();
    const p = solto();
    p.axes = [0, -1, 1, 0];
    p.buttons[5]!.pressed = true;
    por(p);
    controle.atualizar(0.016, true);
    expect(entrada.intencao()).toMatchObject({ frente: 1, correr: true });
    expect(entrada.consumirOlhar().x).toBeGreaterThan(5);
  });

  it('segurar um botão manda o comando uma vez só', () => {
    const { entrada, controle, por } = montar();
    const p = solto();
    p.buttons[0]!.pressed = true;
    por(p);
    for (let i = 0; i < 5; i++) controle.atualizar(0.016, true);
    expect(entrada.consumirComandos()).toEqual(['interagir']);
  });

  it('parado na mesa não atrapalha o teclado', () => {
    const { entrada, controle } = montar();
    entrada.definirMovimento({ frente: 1, lado: 0, correr: false });
    controle.atualizar(0.016, true);
    expect(entrada.intencao().frente).toBe(1);
  });

  it('soltar o analógico ou desligar o controle para o personagem', () => {
    const { entrada, controle, por } = montar();
    const p = solto();
    p.axes = [0, -1, 0, 0];
    por(p);
    controle.atualizar(0.016, true);
    por(solto());
    controle.atualizar(0.016, true);
    expect(entrada.intencao().frente).toBeCloseTo(0);
    por(p);
    controle.atualizar(0.016, true);
    por(null);
    controle.atualizar(0.016, true);
    expect(entrada.intencao().frente).toBeCloseTo(0);
    expect(entrada.consumirComandos()).toContain('pausa');
  });

  it('nos menus, passeia pelos botões, confirma e volta', () => {
    const { controle, por, menu } = montar();
    const p = solto();
    p.buttons[13]!.pressed = true;
    por(p);
    controle.atualizar(0.016, false);
    controle.atualizar(0.016, false);
    expect(menu.andar).toHaveBeenCalledTimes(1);
    expect(menu.andar).toHaveBeenCalledWith(0, 1);
    const a = solto();
    a.buttons[0]!.pressed = true;
    por(a);
    controle.atualizar(0.016, false);
    expect(menu.apertar).toHaveBeenCalledTimes(1);
  });
});
