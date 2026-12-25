import { describe, expect, test } from 'vitest';
import { dist, frenteDe, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { CASAS, moveisDe, pontosDaCasa } from '../src/floors/dreamcore/casas';
import { geometriaDosRecados } from '../src/floors/dreamcore/cena-recados';
import { lerEstado } from '../src/floors/dreamcore/estado';
import { CAIXAS_FIXAS, dentroDaCasa, PONTOS } from '../src/floors/dreamcore/layout';
import { fraseDoRecado, RECADOS, type Recado } from '../src/floors/dreamcore/recados';
import { Andar1 } from '../src/floors/dreamcore/regras';
import { RECADOS_DA_VILA, TEXTOS } from '../src/textos';
import type { Evento } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };
const casos = RECADOS.map((r) => [r.id, r] as const);

function novo(temCamera = true): Andar1 {
  const andar = new Andar1(criarRng(1));
  andar.temCamera = temCamera;
  andar.portas = CASAS.map(() => true);
  return andar;
}

const por = (andar: Andar1, pos: Vec2, yaw: number) => void (andar.jogador = { ...andar.jogador, pos, yaw });
const mensagens = (eventos: Evento[]) => eventos.flatMap((e) => (e.tipo === 'mensagem' ? [e.texto] : []));

/** Anda `perto` metros para longe da parede e `lado` metros ao longo dela. */
function diante(r: Recado, perto: number, lado = 0): Vec2 {
  const f = frenteDe(r.yaw);
  return v(r.pos.x - f.x * perto - f.z * lado, r.pos.z - f.z * perto + f.x * lado);
}

const caixaEm = (p: Vec2) => CAIXAS_FIXAS.find((c) => p.x > c.minX && p.x < c.maxX && p.z > c.minZ && p.z < c.maxZ);

/** Lugares livres, com caminho desde a entrada, de onde dá para ler. */
function lugaresDeLeitura(andar: Andar1, r: Recado): Vec2[] {
  const lugares: Vec2[] = [];
  for (const perto of [0.8, 1.2, 1.6, 2]) {
    for (const lado of [-1, -0.5, 0, 0.5, 1]) {
      const p = diante(r, perto, lado);
      por(andar, p, yawPara(p, r.pos));
      if (andar.acaoDisponivel()?.id !== 'recado') continue;
      const caminho = acharCaminho(andar.grade, PONTOS.entrada, p);
      if (caminho && dist(caminho.at(-1) ?? PONTOS.entrada, p) < 0.6) lugares.push(p);
    }
  }
  return lugares;
}

describe('recados nas paredes', () => {
  test('há um em cada casa, um na casa do ritual e alguns do lado de fora', () => {
    expect(RECADOS).toHaveLength(14);
    expect(new Set(RECADOS.map((r) => r.id)).size).toBe(14);
    expect(Object.keys(RECADOS_DA_VILA).sort()).toEqual(RECADOS.map((r) => r.id).sort());
    for (const casa of CASAS) {
      const dentro = RECADOS.filter((r) => Math.abs(r.pos.x - casa.centro.x) < 3.9 && Math.abs(r.pos.z - casa.centro.z) < 3.4);
      expect(dentro, JSON.stringify(casa.centro)).toHaveLength(1);
    }
    expect(RECADOS.filter((r) => dentroDaCasa(diante(r, 0.5)))).toHaveLength(1);
  });

  test.each(casos)('%s está encostado numa parede de verdade, de ponta a ponta', (_id, r) => {
    for (const ponta of [-r.largura / 2, 0, r.largura / 2]) {
      const parede = caixaEm(diante(r, -0.05, ponta));
      expect(parede).toBeDefined();
      expect(parede!.altura).toBeGreaterThan(r.y + r.altura / 2 - 0.01);
      expect(caixaEm(diante(r, 0.1, ponta))?.altura ?? 0).toBeLessThan(r.y - r.altura / 2);
    }
    expect(r.y - r.altura / 2).toBeGreaterThan(0.3);
  });

  test.each(casos)('%s não fica atrás de móvel', (_id, r) => {
    const moveis = CASAS.flatMap(moveisDe).filter((m) => m.altura > r.y - r.altura / 2);
    for (let lado = -r.largura / 2; lado <= r.largura / 2; lado += 0.1) {
      for (let perto = 0.05; perto < 0.8; perto += 0.1) {
        const p = diante(r, perto, lado);
        expect(moveis.some((m) => p.x > m.minX && p.x < m.maxX && p.z > m.minZ && p.z < m.maxZ)).toBe(false);
      }
    }
  });

  test('nenhum cobre o desenho de criança', () => {
    for (const r of RECADOS) {
      for (const casa of CASAS) {
        const naParedeDoFundo = Math.abs(r.pos.z - (casa.centro.z - 3.25)) < 0.05;
        if (naParedeDoFundo && Math.abs(r.pos.x - casa.centro.x) < 4) expect(Math.abs(r.pos.x - casa.centro.x) - r.largura / 2).toBeGreaterThan(0.65);
      }
    }
  });

  test.each(casos)('%s tem letra grande para ler a 3 m', (_id, r) => {
    const linhas = RECADOS_DA_VILA[r.id].split('\n');
    const util = r.largura * (r.seta ? 0.78 : 1) * 0.92;
    const corpo = Math.min((r.altura * 0.86) / linhas.length / 1.2, util / (Math.max(...linhas.map((l) => l.length)) * 0.72));
    expect(corpo).toBeGreaterThan(0.1);
  });

  test.each(casos)('dá para chegar e ler %s', (_id, r) => {
    const andar = novo();
    const [lugar] = lugaresDeLeitura(andar, r);
    expect(lugar).toBeDefined();
    por(andar, lugar!, yawPara(lugar!, r.pos));
    expect(mensagens(andar.interagir()).join()).toContain(fraseDoRecado(r.id));
    expect(andar.recados).toEqual([r.id]);
  });

  test('o primeiro é visível do nascimento e legível antes de pegar a câmera', () => {
    const [r] = RECADOS;
    const { nascimento } = PONTOS;
    expect(dist(nascimento, r!.pos)).toBeLessThan(5.5);
    expect(Math.abs(yawPara(nascimento, r!.pos))).toBeLessThan(0.75);
    const andar = novo(false);
    expect(lugaresDeLeitura(andar, r!).length).toBeGreaterThan(0);
  });

  test('de costas ou do outro lado da parede não aparece', () => {
    const andar = novo();
    for (const r of RECADOS) {
      const p = diante(r, 1.2);
      por(andar, p, r.yaw + Math.PI);
      expect(andar.acaoDisponivel()?.id).not.toBe('recado');
      const atras = diante(r, -1.2);
      por(andar, atras, yawPara(atras, r.pos));
      expect(andar.acaoDisponivel()?.id).not.toBe('recado');
    }
  });

  test('portas, luzes, desenhos e janela têm prioridade', () => {
    const andar = novo();
    const alvos: [string, Vec2][] = [
      ...CASAS.flatMap((c): [string, Vec2][] => [['desenho', pontosDaCasa(c).desenho], ['porta', pontosDaCasa(c).frente]]),
      ...PONTOS.interruptores.map((p): [string, Vec2] => ['interruptor', p]),
      ['janela', PONTOS.janelaDentro],
      ['portaCasa', PONTOS.portaCasa],
    ];
    for (const [id, pos] of alvos) {
      for (let yaw = 0; yaw < 6.2; yaw += 0.4) {
        por(andar, pos, yaw);
        expect(andar.acaoDisponivel()?.id).toBe(id);
      }
    }
  });

  test('a malha única fica rente à parede e virada para quem lê', () => {
    const g = geometriaDosRecados();
    const [p, n, uv] = [g.getAttribute('position'), g.getAttribute('normal'), g.getAttribute('uv')];
    expect(p.count).toBe(RECADOS.length * 4);
    RECADOS.forEach((r, i) => {
      const f = frenteDe(r.yaw);
      for (let k = i * 4; k < i * 4 + 4; k++) {
        const afastado = (r.pos.x - p.getX(k)) * f.x + (r.pos.z - p.getZ(k)) * f.z;
        expect(afastado).toBeCloseTo(0.015, 4);
        expect(n.getX(k) * f.x + n.getZ(k) * f.z).toBeCloseTo(-1, 4);
        expect(Math.min(uv.getX(k), uv.getY(k))).toBeGreaterThanOrEqual(0);
        expect(Math.max(uv.getX(k), uv.getY(k))).toBeLessThanOrEqual(1);
      }
    });
  });
});

describe('recados no save e no diário', () => {
  test('o que foi lido volta depois de salvar', () => {
    const andar = novo();
    andar.lerRecado('trilha');
    expect(andar.lerRecado('camera').map((e) => e.tipo)).toContain('salvar');
    expect(andar.lerRecado('camera').map((e) => e.tipo)).not.toContain('salvar');
    const volta = new Andar1(criarRng(1), JSON.parse(JSON.stringify(andar.salvar())));
    expect(volta.recados).toEqual(['camera', 'trilha']);
  });

  test('save antigo ou adulterado não quebra', () => {
    expect(lerEstado({ temCamera: true, desenhos: [1] })).toMatchObject({ temCamera: true, desenhos: [1], recados: [] });
    expect(lerEstado({ recados: 'camera' }).recados).toEqual([]);
    expect(lerEstado({ recados: ['janela', 'x', 3, null, 'janela', 'camera'] }).recados).toEqual(['camera', 'janela']);
  });

  test('o diário junta desenhos e recados, com a contagem no título', () => {
    const andar = novo();
    andar.pegarDesenho(0);
    andar.lerRecado('janela');
    const { titulo, frases } = andar.diario().achados;
    expect(titulo).toBe('Desenhos (1 de 9) e recados (1 de 14)');
    expect(frases).toHaveLength(2);
    expect(frases[1]).toBe('Ele usa a porta. Eu usei a janela.');
  });
});

describe('objetivos do andar 1', () => {
  const rodar = (andar: Andar1, segundos: number) =>
    Array.from({ length: segundos / DT }, () => andar.atualizar(DT, parado)).flat();

  test('o começo diz uma vez o que fazer, e a câmera aponta para a casa', () => {
    const andar = novo(false);
    expect(mensagens(rodar(andar, 5))).toEqual([TEXTOS.objetivo]);
    por(andar, v(0, 32), 0);
    expect(mensagens(andar.interagir()).join()).toContain('casa de porta aberta');
  });

  test('quem já tem a câmera não ouve o primeiro objetivo', () => {
    expect(mensagens(rodar(novo(), 3))).not.toContain(TEXTOS.objetivo);
  });
});
