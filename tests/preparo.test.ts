import * as THREE from 'three';
import { describe, expect, test, vi } from 'vitest';
import { chaveDe, criarAntessala, criarPreparo, type Etapa } from '../src/app/nivel';
import { descartarCena } from '../src/render/malhas';
import { criarTraje, moldarAosPoucos, semVestir } from '../src/render/traje';
import { texturasDe, virarDeCabecaParaBaixo, type Trabalho } from '../src/render/renderizador';

/** Relógio de mentira: cada fatia custa `custo` ms. */
function bancada(custo: number) {
  let agora = 0;
  const feitas: string[] = [];
  const etapa = (nome: string, fatias: number): Etapa => ({
    nome,
    *trabalho() {
      for (let i = 0; i < fatias; i++) {
        agora += custo;
        feitas.push(nome);
        yield;
      }
    },
  });
  return { relogio: () => agora, feitas, etapa };
}

describe('preparo em fatias', () => {
  test('para quando o orçamento do quadro acaba e continua no seguinte', () => {
    const { relogio, feitas, etapa } = bancada(3);
    const preparo = criarPreparo([etapa('a', 3), etapa('b', 1)], relogio);
    preparo.avancar(4);
    expect(feitas).toEqual(['a', 'a']);
    expect(preparo.pronto).toBe(false);
    preparo.avancar(100);
    expect(feitas).toEqual(['a', 'a', 'a', 'b']);
    expect(preparo.pronto).toBe(true);
    expect(preparo.tempos.map(({ nome, ms, maior }) => [nome, ms, maior])).toEqual([['a', 9, 3], ['b', 3, 3]]);
  });

  test('espera a placa de vídeo sem prender o quadro', async () => {
    let liberar = (): void => {};
    const placa = new Promise<void>((r) => (liberar = r));
    const preparo = criarPreparo([{ nome: 'shaders', *trabalho(): Trabalho { yield placa; } }]);
    preparo.avancar(100);
    preparo.avancar(100);
    expect(preparo.pronto).toBe(false);
    liberar();
    await vi.waitFor(() => {
      preparo.avancar(100);
      expect(preparo.pronto).toBe(true);
    });
  });

  test('uma etapa que falha não derruba o laço do jogo', () => {
    const preparo = criarPreparo([{ nome: 'cena', *trabalho(): Trabalho { throw new Error('quebrou'); } }]);
    expect(() => preparo.avancar(10)).not.toThrow();
    expect(preparo.falha).toBeInstanceOf(Error);
    expect(preparo.pronto).toBe(false);
  });
});

describe('antessala', () => {
  function* nada(): Trabalho {}
  const placaFalsa = () => ({
    camera: new THREE.PerspectiveCamera(),
    comSombra: true,
    prepararReflexo: vi.fn(nada),
    prepararShaders: vi.fn(nada),
    enviarTexturas: vi.fn(nada),
    aquecer: vi.fn(nada),
    soltarCena: vi.fn(),
  });

  test('o mesmo destino reaproveita o preparo; traje ou save diferente, não', () => {
    const andar = { tipo: 'andar', id: 'dreamcore' } as const;
    expect(chaveDe(andar, 'amarelo')).toBe(chaveDe({ ...andar, salvo: undefined }, 'amarelo'));
    expect(chaveDe(andar, 'amarelo')).not.toBe(chaveDe({ ...andar, salvo: { x: 1 } }, 'amarelo'));
    expect(chaveDe({ tipo: 'salazero' }, 'amarelo')).not.toBe(chaveDe({ tipo: 'salazero' }, 'preto'));
    expect(chaveDe({ tipo: 'menu' }, 'amarelo')).toBe(chaveDe({ tipo: 'menu' }, 'preto'));
  });

  test('andar que não existe vira falha, sem nível pela metade', () => {
    const antessala = criarAntessala(placaFalsa(), [], true);
    antessala.planejar({ tipo: 'andar', id: 'nenhum' }, 'amarelo');
    antessala.avancar(1000);
    expect(antessala.pronto).toBe(false);
    expect(antessala.falha).toBeInstanceOf(Error);
  });

  test('cena descartada solta também o que ficou no renderizador', () => {
    const placa = placaFalsa();
    const antessala = criarAntessala(placa, [], true);
    const scene = new THREE.Scene();
    antessala.descartar({ id: 'galeria', sim: {} as never, cena: { scene, terceira() {}, atualizar() {} } });
    expect(placa.soltarCena).not.toHaveBeenCalled(); // Fica para o quadro seguinte.
    antessala.avancar(1);
    expect(placa.soltarCena).toHaveBeenCalledWith(scene);
  });
});

describe('traje no preparo', () => {
  const pecas = (t: ReturnType<typeof criarTraje>): THREE.SkinnedMesh[] =>
    t.grupo.children.filter((o): o is THREE.SkinnedMesh => o instanceof THREE.SkinnedMesh);

  test('o fundo do menu não paga o molde; o preparo paga em fatias e a cena descartada não o leva', () => {
    expect(pecas(semVestir(() => criarTraje('amarelo')))).toHaveLength(0);
    let fatias = 0;
    for (const _ of moldarAosPoucos()) fatias++;
    expect(fatias).toBeGreaterThan(10);
    expect([...moldarAosPoucos()]).toHaveLength(0);
    const traje = criarTraje('amarelo');
    const [macacao] = pecas(traje);
    const solto = vi.fn();
    macacao!.geometry.addEventListener('dispose', solto);
    descartarCena(new THREE.Scene().add(traje.grupo));
    expect(solto).not.toHaveBeenCalled();
    expect(pecas(criarTraje('azul'))[0]!.geometry).toBe(macacao!.geometry);
  });
});

describe('memória da placa', () => {
  test('descartar a cena poupa as texturas divididas entre andares', () => {
    const [propria, dividida] = [new THREE.Texture(), new THREE.Texture()];
    dividida.userData.compartilhada = true;
    const soltas: string[] = [];
    propria.addEventListener('dispose', () => soltas.push('propria'));
    dividida.addEventListener('dispose', () => soltas.push('dividida'));
    const cena = new THREE.Scene();
    cena.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ map: propria, bumpMap: dividida })));
    descartarCena(cena);
    expect(soltas).toEqual(['propria']);
  });

  test('acha as texturas do material e as dos uniformes', () => {
    const t = new THREE.Texture();
    expect(texturasDe(new THREE.MeshBasicMaterial({ map: t }))).toEqual([t]);
    expect(texturasDe(new THREE.ShaderMaterial({ uniforms: { a: { value: t }, b: { value: 1 } } }))).toEqual([t]);
  });
});

test('a foto sai de cabeça para cima e opaca', () => {
  const pixels = new Uint8Array([1, 1, 1, 0, 2, 2, 2, 9]); // 1 x 2: a primeira linha é a de baixo.
  expect([...virarDeCabecaParaBaixo(pixels, 1, 2)]).toEqual([2, 2, 2, 255, 1, 1, 1, 255]);
});
