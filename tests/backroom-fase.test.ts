import { describe, expect, test } from 'vitest';
import { PARTIDA } from '../src/core/config';
import { dist, v, yawPara, type Vec2 } from '../src/core/math';
import { acharCaminho } from '../src/core/nav';
import { criarRng } from '../src/core/rng';
import { criarEntidade } from '../src/entity/entidade';
import { BURACO, centroDe, LAMPADAS, PONTOS, setorDe } from '../src/floors/backroom/layout';
import { ritmoDaPresenca } from '../src/floors/backroom/luz';
import { RECADOS } from '../src/floors/backroom/recados';
import { Andar2, PRESENCA_PLENA } from '../src/floors/backroom/regras';
import type { Evento } from '../src/floors/tipos';

const DT = 1 / 30;
const parado = { frente: 0, lado: 0, correr: false, agachar: false };
const tipos = (eventos: Evento[]) => eventos.map((e) => e.tipo);
const textos = (eventos: Evento[]) => eventos.flatMap((e) => (e.tipo === 'mensagem' ? [e.texto] : []));
const sons = (eventos: Evento[]) => eventos.flatMap((e) => (e.tipo === 'som' ? [e.nome] : []));

/** Anda de verdade (teclas + colisão). Para se for capturado no caminho. */
function irAte(andar: Andar2, alvo: Vec2, perto = 1, maxSegundos = 90): Evento[] {
  const eventos: Evento[] = [];
  const { zona } = andar;
  let caminho: Vec2[] = [];
  for (let i = 0; i < maxSegundos / DT && dist(andar.jogador.pos, alvo) > perto && andar.zona === zona; i++) {
    if (i % 15 === 0) caminho = (zona === 'fora' && acharCaminho(andar.grade, andar.jogador.pos, alvo)) || [alvo];
    while (caminho.length > 1 && dist(andar.jogador.pos, caminho[0]!) < 0.4) caminho.shift();
    andar.mirar(yawPara(andar.jogador.pos, caminho[0] ?? alvo), 0);
    eventos.push(...andar.atualizar(DT, { ...parado, frente: 1 }));
  }
  return eventos;
}

const teleportar = (andar: Andar2, pos: Vec2): void => void (andar.jogador = { ...andar.jogador, pos });

function usar(andar: Andar2, pos: Vec2): Evento[] {
  teleportar(andar, pos);
  return andar.interagir();
}

const desligar = (andar: Andar2, i: number): Evento[] => usar(andar, PONTOS.disjuntores[i]!);

function esperar(andar: Andar2, segundos: number, aCada?: () => void): Evento[] {
  const eventos: Evento[] = [];
  for (let i = 0; i < segundos / DT; i++) {
    eventos.push(...andar.atualizar(DT, parado));
    aCada?.();
  }
  return eventos;
}

/** Passou a carência e O Zumbido está colado no jogador, na presença pedida. */
function encostar(andar: Andar2, pos: Vec2, presenca: number, segundos: number): Evento[] {
  andar.estado.entidadeAtiva = true;
  // Durante a carência ele fica longe: senão já chega caçando quem nasce parado.
  const longe = () => void (andar.entidade = { ...criarEntidade(centroDe(11, 4)), modo: 'rondando' });
  longe();
  esperar(andar, PARTIDA.graca + 1, longe);
  const eventos: Evento[] = [];
  for (let i = 0; i < segundos / DT; i++) {
    if (andar.estado.capturas) break;
    teleportar(andar, pos);
    andar.entidade = { ...andar.entidade, pos: v(pos.x + 0.6, pos.z) };
    andar.presenca = presenca;
    eventos.push(...andar.atualizar(DT, parado));
  }
  return eventos;
}

/** Chão livre no setor SUL. */
const ABERTO = centroDe(9, 18);

describe('andar 2 do começo ao fim', () => {
  test.each([1, 2, 3, 4, 5, 6])('dá para zerar andando de verdade (semente %i)', (semente) => {
    const andar = new Andar2(criarRng(semente));
    const voltar = () => {
      if (andar.zona !== 'fundos') return;
      irAte(andar, PONTOS.portaFundos, 1.2);
      andar.interagir();
    };
    irAte(andar, RECADOS[0]!.pos, 1.2);
    expect(andar.acaoDisponivel()?.id).toBe('recado');
    andar.interagir();
    for (let t = 0; t < 10 && !andar.estado.viuMonitor; t++) {
      voltar();
      irAte(andar, PONTOS.monitor, 1.3);
      if (andar.acaoDisponivel()?.id === 'monitor') andar.interagir();
    }
    expect(andar.estado.viuMonitor).toBe(true);
    const ordem = [...andar.estado.ordem];
    for (let t = 0; t < 30 && !andar.resolvido; t++) {
      voltar();
      irAte(andar, PONTOS.disjuntores[ordem[andar.estado.desligados]!]!, 1);
      if (andar.acaoDisponivel()?.id === 'disjuntor') andar.interagir();
    }
    expect(andar.resolvido).toBe(true);
    expect(andar.apagados).toEqual([true, true, true]);
    expect(andar.entidade.modo).toBe('vencida');
    irAte(andar, PONTOS.saida, 1.2);
    expect(tipos(andar.interagir())).toEqual(['andarConcluido']);
  });

  test('a ordem muda de partida para partida e nunca é 1-2-3', () => {
    const ordens = Array.from({ length: 30 }, (_, i) => new Andar2(criarRng(i)).estado.ordem.join(''));
    expect(new Set(ordens).size).toBe(5);
    expect(ordens).not.toContain('012');
  });

  test('a primeira mensagem diz o objetivo, uma vez só', () => {
    const andar = new Andar2(criarRng(1));
    expect(textos(andar.atualizar(DT, parado))[0]).toContain('monitor');
    expect(textos(esperar(andar, 2))).toEqual([]);
  });
});

describe('disjuntores', () => {
  test('os relógios dão a ordem: o mais cedo é o primeiro', () => {
    const andar = new Andar2(criarRng(1));
    andar.estado.ordem = [2, 0, 1];
    const [texto] = textos(usar(andar, PONTOS.monitor));
    expect(texto).toContain('mais cedo ao mais tarde');
    expect(andar.objetivo().linhas.map((l) => l.texto).join()).toContain('relógio não visto');
    PONTOS.relogios.forEach((r) => {
      irAte(andar, v(r.x, r.z - Math.sign(r.z) * 1.5), 0.6);
      andar.mirar(yawPara(andar.jogador.pos, r), 0);
      andar.atualizar(DT, parado);
    });
    expect(andar.estado.relogios).toEqual([0, 1, 2]);
    expect(andar.objetivo().linhas.map((l) => l.texto)).toEqual(['1 NOROESTE: parou às 5h40', '2 SUL: parou às 9h25', '3 NORDESTE: parou às 2h10']);
    expect(andar.diario().achados.frases[0]).toBe(texto);
    teleportar(andar, PONTOS.disjuntores[2]!);
    expect(andar.acaoDisponivel()?.rotulo).toContain('2h10');
  });

  test('cada acerto apaga só o seu setor; o último dá o apagão', () => {
    const andar = new Andar2(criarRng(1));
    andar.estado.ordem = [2, 0, 1];
    expect(sons(desligar(andar, 2))).toEqual(['disjuntor']);
    expect(andar.apagados).toEqual([false, false, true]);
    expect(andar.acaoDisponivel()).toBeNull();
    expect(textos(desligar(andar, 0))[0]).toContain('luz da câmera');
    expect(andar.apagados).toEqual([true, false, true]);
    expect(andar.noBreu).toBe(true);
    const fim = desligar(andar, 1);
    expect(sons(fim)).toEqual(['disjuntor', 'apagao']);
    expect(tipos(fim)).toContain('resolvido');
  });

  test('ordem errada religa tudo e atrai O Zumbido para lá', () => {
    const andar = new Andar2(criarRng(1));
    andar.estado.ordem = [2, 0, 1];
    desligar(andar, 2);
    const eventos = desligar(andar, 1);
    expect(sons(eventos)).toEqual(['erro']);
    expect(tipos(eventos)).toContain('salvar');
    expect(andar.apagados).toEqual([false, false, false]);
    teleportar(andar, PONTOS.nascimento);
    let menor = Infinity;
    esperar(andar, 30, () => (menor = Math.min(menor, dist(andar.entidade.pos, PONTOS.disjuntores[1]!))));
    expect(menor).toBeLessThan(3);
  });

  test('a saída fica trancada até o fim', () => {
    const andar = new Andar2(criarRng(1));
    const eventos = usar(andar, PONTOS.saida);
    expect(textos(eventos)[0]).toContain('Trancada');
    expect(tipos(eventos)).not.toContain('andarConcluido');
  });
});

describe('O Zumbido', () => {
  test('surge após 90 s, longe, ou logo no primeiro disjuntor', () => {
    const andar = new Andar2(criarRng(1));
    esperar(andar, 88);
    expect(andar.entidade.modo).toBe('ausente');
    expect(tipos(esperar(andar, 3))).toContain('entidadeSurgiu');
    expect(dist(andar.entidade.pos, andar.jogador.pos)).toBeGreaterThan(20);
    const outro = new Andar2(criarRng(1));
    expect(tipos(desligar(outro, outro.estado.ordem[0]!))).toContain('entidadeSurgiu');
  });

  test('a presença só sobe junto de lâmpada em queda; sob luz firme e no escuro ela cai', () => {
    const aceso = [false, false, false];
    const ruim = LAMPADAS.find((l) => l.ruim)!;
    const firme = LAMPADAS.find((l) => !l.ruim && LAMPADAS.every((r) => !r.ruim || dist(r, l) > 5.5))!;
    const ritmos = (p: Vec2, apagados: boolean[]) => Array.from({ length: 600 }, (_, i) => ritmoDaPresenca(p, i / 10, apagados));
    expect(Math.max(...ritmos(ruim, aceso))).toBeGreaterThan(0);
    expect(Math.min(...ritmos(ruim, aceso))).toBeLessThan(0);
    expect(Math.max(...ritmos(firme, aceso))).toBeLessThan(0);
    expect(Math.max(...ritmos(ruim, [true, true, true]))).toBeLessThan(0);
  });

  test('captura com presença plena, mas dá tempo de reagir', () => {
    const andar = new Andar2(criarRng(1));
    expect(tipos(encostar(andar, ABERTO, 1, 1))).not.toContain('capturado');
    expect(tipos(encostar(new Andar2(criarRng(1)), ABERTO, 1, 3))).toContain('capturado');
  });

  test('ao notar o jogador ele para e guincha antes de correr, sem repetir o susto', () => {
    const andar = new Andar2(criarRng(1));
    andar.estado.entidadeAtiva = true;
    esperar(andar, PARTIDA.graca + 1);
    teleportar(andar, ABERTO);
    const longe = v(ABERTO.x, ABERTO.z - 5);
    andar.entidade = { ...criarEntidade(longe), modo: 'rondando', yaw: 0 };
    andar.presenca = 1;
    const eventos: Evento[] = [];
    for (let i = 0; i < 60 && !sons(eventos).includes('guincho'); i++) {
      andar.presenca = 1;
      eventos.push(...andar.atualizar(DT, parado));
    }
    expect(sons(eventos)).toContain('guincho');
    const onde = andar.entidade.pos;
    const depois = esperar(andar, 1);
    expect(dist(andar.entidade.pos, onde)).toBeLessThan(0.3);
    expect(sons(depois)).not.toContain('guincho');
  });

  test('nunca captura com presença baixa', () => {
    const andar = new Andar2(criarRng(1));
    encostar(andar, ABERTO, PRESENCA_PLENA - 0.1, 20);
    expect(andar.estado.capturas).toBe(0);
  });

  test('nunca captura nem entra em setor apagado', () => {
    const andar = new Andar2(criarRng(1));
    andar.estado.ordem = [1, 0, 2];
    andar.estado.desligados = 1;
    encostar(andar, ABERTO, 1, 20);
    expect(andar.estado.capturas).toBe(0);
    const livre = new Andar2(criarRng(3));
    livre.estado.ordem = [1, 0, 2];
    desligar(livre, 1);
    esperar(livre, 240, () => expect(setorDe(livre.entidade.pos)).not.toBe(1));
  });

  test('ao apagar o setor onde ela está, ela vai para longe', () => {
    const andar = new Andar2(criarRng(1));
    andar.estado.ordem = [1, 0, 2];
    andar.entidade = { ...criarEntidade(PONTOS.surgimentos[2]), modo: 'rondando' };
    desligar(andar, 1);
    expect(setorDe(andar.entidade.pos)).not.toBe(1);
  });

  test('nunca captura na Sala dos Fundos', () => {
    const andar = new Andar2(criarRng(1));
    andar.irPara('fundos');
    encostar(andar, PONTOS.chegadaFundos, 1, 20);
    expect(andar.estado.capturas).toBe(0);
  });

  test('quem fica parado sob uma lâmpada ruim acaba pego', () => {
    let pegos = 0;
    for (const semente of [1, 2, 3]) {
      const andar = new Andar2(criarRng(semente));
      const alvo = LAMPADAS.find((l) => l.ruim && dist(l, centroDe(20, 9)) < 9)!;
      teleportar(andar, v(alvo.x, alvo.z));
      for (let s = 0; s < 420 && !andar.estado.capturas; s += 5) esperar(andar, 5);
      pegos += andar.estado.capturas;
    }
    expect(pegos).toBeGreaterThan(1);
  });

  test('captura não perde progresso e acorda no lugar certo', () => {
    const andar = new Andar2(criarRng(1));
    andar.estado.ordem = [2, 0, 1];
    desligar(andar, 2);
    andar.estado.recados = [0, 3];
    encostar(andar, ABERTO, 1, 5);
    expect(andar.estado).toMatchObject({ capturas: 1, desligados: 1, recados: [0, 3] });
    expect(andar.jogador.pos).toEqual(PONTOS.nascimento);
    expect(dist(andar.entidade.pos, andar.jogador.pos)).toBeGreaterThan(20);

    const comFundos = new Andar2(criarRng(1));
    comFundos.estado.achouFundos = true;
    encostar(comFundos, ABERTO, 1, 5);
    expect(comFundos.zona).toBe('fundos');
  });

  test('na terceira captura o telefone toca e passa a dizer o próximo disjuntor', () => {
    const andar = new Andar2(criarRng(1), { ordem: [2, 0, 1], capturas: 2 });
    andar.estado.capturas = 0;
    encostar(andar, ABERTO, 1, 0);
    andar.estado.capturas = 2;
    let eventos: Evento[] = [];
    for (let i = 0; i < 90 && andar.estado.capturas < 3; i++) {
      teleportar(andar, ABERTO);
      andar.entidade = { ...andar.entidade, pos: v(ABERTO.x + 0.6, ABERTO.z) };
      andar.presenca = 1;
      eventos = andar.atualizar(DT, parado);
    }
    expect(sons(eventos)).toContain('telefone');
    expect(textos(usar(andar, PONTOS.telefone))[0]).toContain('3 NORDESTE');
  });
});

describe('pistas, fotos e save', () => {
  test('a porta amarela leva às três pistas, à TV que salva e de volta', () => {
    const andar = new Andar2(criarRng(1));
    usar(andar, PONTOS.portaAmarela);
    expect(andar.aSalvo).toBe(true);
    for (const p of PONTOS.pistasFundos) {
      irAte(andar, p, 0.9);
      andar.interagir();
    }
    expect(andar.diario().pistas).not.toContain(null);
    irAte(andar, PONTOS.tvFundos, 1);
    expect(andar.acaoDisponivel()?.id).toBe('tv');
    expect(tipos(andar.interagir())).toContain('salvar');
    irAte(andar, PONTOS.portaFundos, 1.2);
    andar.interagir();
    expect(andar.zona).toBe('fora');
    expect(irAte(andar, centroDe(2, 20), 0.5).length).toBeGreaterThanOrEqual(0);
    expect(dist(andar.jogador.pos, centroDe(2, 20))).toBeLessThan(0.6);
  });

  test('todo recado pode ser lido e vai para o diário', () => {
    const andar = new Andar2(criarRng(1));
    RECADOS.forEach((r, i) => {
      teleportar(andar, v(r.pos.x + Math.sin(r.yaw), r.pos.z + Math.cos(r.yaw)));
      expect(andar.acaoDisponivel()?.rotulo, `recado ${i}`).toBe('Ler o recado');
      expect(textos(andar.interagir())[0]).toContain(r.texto);
    });
    expect(andar.diario().achados.frases).toEqual(RECADOS.map((r) => r.texto));
  });

  test('a Lembrança só se pega uma vez', () => {
    const andar = new Andar2(criarRng(1));
    irAte(andar, PONTOS.lembranca, 1.2);
    expect(andar.acaoDisponivel()?.id).toBe('lembranca');
    andar.interagir();
    expect(andar.lembranca).toBe(true);
    expect(andar.acaoDisponivel()).toBeNull();
  });

  test('o Olho só sai na foto do céu, perto do buraco', () => {
    const andar = new Andar2(criarRng(1));
    teleportar(andar, v(0, BURACO.maxZ + 1.5));
    andar.mirar(0, 0);
    expect(andar.fotografar().aviso).toBeNull();
    andar.mirar(Math.PI, 0.9);
    expect(andar.fotografar().aviso).toBeNull();
    andar.mirar(0, 0.9);
    expect(andar.fotografar().aviso).toContain('céu');
    expect(andar.olho).toBe(true);
    const longe = new Andar2(criarRng(1));
    longe.mirar(0, 0.9);
    longe.fotografar();
    expect(longe.olho).toBe(false);
  });

  test('fotografar O Zumbido só funciona quando ele existe', () => {
    const andar = new Andar2(criarRng(1));
    teleportar(andar, ABERTO);
    andar.mirar(0, 0);
    andar.entidade = { ...criarEntidade(v(ABERTO.x, ABERTO.z - 1.5)), modo: 'rondando' };
    expect(andar.fotografar().aviso).toBeNull();
    andar.presenca = 1;
    expect(andar.fotografar().aviso).toContain('pele esticada');
  });

  test('salvar e continuar mantém tudo, até a vitória', () => {
    const andar = new Andar2(criarRng(1));
    const { ordem } = andar.estado;
    desligar(andar, ordem[0]!);
    usar(andar, PONTOS.monitor);
    const salvo = JSON.parse(JSON.stringify(andar.salvar())) as unknown;
    const volta = new Andar2(criarRng(99), salvo);
    expect(volta.estado).toEqual(andar.estado);
    expect(volta.apagados).toEqual(andar.apagados);
    expect(volta.entidade.modo).toBe('rondando');
    desligar(volta, ordem[1]!);
    desligar(volta, ordem[2]!);
    const fim = new Andar2(criarRng(5), volta.salvar());
    expect(fim.resolvido).toBe(true);
    expect(fim.entidade.modo).toBe('vencida');
    expect(tipos(usar(fim, PONTOS.saida))).toEqual(['andarConcluido']);
  });

  test.each([
    null, 7, 'x', [], { ordem: [0, 0, 1], desligados: 3, resolvido: true }, { ordem: 'abc', desligados: 2 },
    { ordem: [2, 1, 0], desligados: NaN, capturas: NaN, recados: [99, -1, 'a'], pistas: {} }, { ordem: [2, 1, 0], desligados: 9 },
  ])('save corrompido vira um andar jogável (%j)', (bruto) => {
    const andar = new Andar2(criarRng(1), bruto);
    expect([...andar.estado.ordem].sort()).toEqual([0, 1, 2]);
    expect(andar.resolvido).toBe(false);
    expect(andar.estado.recados).toEqual([]);
    expect(andar.estado.capturas).toBe(0);
    for (const i of andar.estado.ordem.slice(andar.estado.desligados)) desligar(andar, i);
    expect(andar.resolvido).toBe(true);
  });

  test('destravar volta à chegada sem perder nada', () => {
    const andar = new Andar2(criarRng(1));
    desligar(andar, andar.estado.ordem[0]!);
    andar.irPara('fundos');
    andar.destravar();
    expect(andar.jogador.pos).toEqual(PONTOS.nascimento);
    expect(andar.zona).toBe('fora');
    expect(andar.estado.desligados).toBe(1);
  });
});
