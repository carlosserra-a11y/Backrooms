import { Efeitos } from '../audio/efeitos';
import { Motor } from '../audio/motor';
import { Musica } from '../audio/musica';
import { JOGADOR } from '../core/config';
import { criarEntrada, type Comando } from '../core/entrada';
import { diferencaAngular, limitar, yawPara, type Vec2 } from '../core/math';
import { criarRng } from '../core/rng';
import { criarDeposito, savePadrao, type Arquivo, type Armazenamento, type Opcoes, type Save } from '../core/save';
import { PONTOS } from '../floors/dreamcore/layout';
import { andarPendente, andarPorId, numeroDoAndar, proximoAndar } from '../floors/registro';
import { ehAndar, type AndarSim, type Evento } from '../floors/tipos';
import { criarVultos, passoVultos } from '../fear/vultos';
import { CameraJogo } from '../render/camera';
import { descartarCena } from '../render/malhas';
import { Renderizador } from '../render/renderizador';
import { criarFigura } from '../render/vulto';
import { TEXTOS } from '../textos';
import { criarHud } from '../ui/hud';
import { criarToque } from '../ui/toque';
import { aparelhoDeToque, fovParaTela, modoDeToque } from '../core/toque';
import { resumoDoArquivo } from '../ui/resumo';
import { criarTelas } from '../ui/telas';
import { criarGaleria, type Galeria } from './galeria';
import { criarLanterna } from './lanterna';
import { criarAndar, criarMenu, criarSalaZero, type Nivel } from './nivel';
import { criarSensacoes } from './sensacoes';

type Estado = 'menu' | 'jogando' | 'pausado' | 'diario' | 'fim';
type MenuDeFundo = ReturnType<typeof criarMenu>;
const PASSO = 1 / 60;

function armazenamentoDoNavegador(): Armazenamento | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Junta simulação, imagem, som e telas, e roda o laço principal. */
export function criarJogo(canvas: HTMLCanvasElement, raiz: HTMLElement) {
  const deposito = criarDeposito(armazenamentoDoNavegador());
  let opcoes: Opcoes = deposito.carregarOpcoes();
  let save: Save = deposito.carregar();
  const aparelho = aparelhoDeToque();
  let toqueLigado = modoDeToque(opcoes.toque, aparelho);
  const render = new Renderizador(canvas, aparelho);
  const camera = new CameraJogo();
  const motor = new Motor();
  const efeitos = new Efeitos(motor);
  const musica = new Musica(motor);
  const sensacoes = criarSensacoes(efeitos);
  const lanterna = criarLanterna(render.camera);
  const hud = criarHud(raiz);
  const figura = criarFigura();
  const rngDosVultos = criarRng(Date.now() + 7);
  let vultos = criarVultos(8);

  let estado: Estado = 'menu';
  let nivel: Nivel = criarMenu(render.camera, opcoes.traje);
  /** O andar em jogo, ou null na Sala Zero, no menu e na galeria. */
  const andarAtual = (): AndarSim | null => (nivel.id === 'andar' && ehAndar(nivel.sim) ? nivel.sim : null);
  let terceira = opcoes.vista === 'terceira';
  let galeria: Galeria | null = null;
  /** Segundos jogados desde a última gravação. */
  let jogado = 0;
  let fotos: string[] = [];
  let acumulado = 0;
  let tempo = 0;
  let escuro = 0;
  let branco = 0;
  let tinhaTrava = false;
  let paradoEm = 0;
  let proximaFoto = 0;
  const entrada = criarEntrada(
    canvas,
    () => estado === 'jogando',
    () => estado === 'diario',
  );

  const toque = criarToque(raiz, entrada);

  function aplicarToque(): void {
    toqueLigado = modoDeToque(opcoes.toque, aparelho);
    hud.modoToque(toqueLigado);
    toque.definirTamanho(opcoes.tamanhoToque);
    raiz.classList.toggle('modo-toque', toqueLigado);
    toque.mostrar(toqueLigado && estado === 'jogando');
  }

  /** Celular: tela cheia e deitado, se o navegador deixar (iPhone não deixa; o jogo funciona igual). */
  function imersivo(): void {
    if (!toqueLigado) return;
    const orientacao = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    void document.documentElement
      .requestFullscreen()
      .then(() => orientacao.lock?.('landscape'))
      .catch(() => undefined); // Recusar é normal; o jogo continua em janela.
  }

  const telas = criarTelas(raiz, {
    toque: () => toqueLigado,
    semSave: () => !deposito.persistente,
    jogarArquivo(n) {
      usarArquivo(n);
      const pendente = andarPendente(save.concluidos);
      if (save.andar && andarPorId(save.andar.id)?.disponivel) carregarAndar(save.andar.id, save.andar.estado);
      else if (pendente) carregarAndar(pendente.id);
      else comecarSalaZero();
    },
    recomecar(n) {
      usarArquivo(n);
      apagarArquivo(n);
      comecarSalaZero();
    },
    apagarArquivo: (n) => apagarArquivo(n),
    arquivoAtual: () => deposito.arquivo,
    resumo: (n) => resumoDoArquivo(deposito.ler(n)),
    // Se há uma partida em andamento neste andar, continua dela. Zerar é "Reiniciar andar".
    escolher: (id) => carregarAndar(id, save.andar?.id === id ? save.andar.estado : undefined),
    retomar: () => jogar(),
    destravar() {
      tratar(andarAtual()?.destravar() ?? []);
      jogar();
    },
    reiniciar: () => carregarAndar(andarAtual()?.id ?? 'dreamcore'),
    sair: () => abrirMenu(),
    verEntidade(indice) {
      if (!galeria || nivel !== galeria) {
        galeria = criarGaleria();
        trocarNivel(galeria);
        branco = 0;
      }
      escuro = 0.45;
      galeria.mostrar(indice, opcoes.traje);
    },
    opcoes: () => opcoes,
    mudarOpcoes(novas) {
      const mudouQualidade = novas.qualidade !== opcoes.qualidade;
      opcoes = novas;
      terceira = novas.vista === 'terceira';
      aplicarToque();
      deposito.gravarOpcoes(novas);
      motor.volumes(novas);
      if (mudouQualidade) render.definirQualidade(novas.qualidade);
    },
  });

  function usarArquivo(n: Arquivo): void {
    if (n !== deposito.arquivo) fotos = [];
    deposito.usarArquivo(n);
    save = deposito.carregar();
  }

  function apagarArquivo(n: Arquivo): void {
    deposito.apagar(n);
    if (n !== deposito.arquivo) return;
    save = savePadrao();
    fotos = [];
  }

  /** Soma o tempo de jogo ao arquivo, sem mexer no ponto salvo do andar. */
  function guardarTempo(): void {
    if (jogado < 1 || (!save.andar && !save.concluidos.length)) return;
    save = { ...save, tempo: (save.tempo ?? 0) + jogado };
    jogado = 0;
    deposito.gravar(save);
  }

  function trocarNivel(novo: Nivel): void {
    render.camera.removeFromParent();
    figura.malha.removeFromParent();
    descartarCena(nivel.cena.scene);
    nivel = novo;
    nivel.cena.scene.add(render.camera, figura.malha); // A lanterna é filha da câmera.
    // Na Sala Zero o primeiro susto vem cedo, já no corredor.
    vultos = criarVultos(novo.id === 'salazero' ? 6 : 14);
    render.usarCena(nivel.cena.scene, nivel.cena.reflexo);
    hud.limpar();
    lanterna.desligar();
    branco = 1;
    escuro = 0;
  }

  function jogar(): void {
    estado = 'jogando';
    telas.fechar();
    hud.visivel(true);
    toque.mostrar(toqueLigado);
    motor.retomar();
    const andar = andarAtual();
    musica.usarTema(andar && !andar.resolvido ? andar.tema : 'zumbido');
    tinhaTrava = false;
    entrada.soltarTudo();
    entrada.consumirComandos();
    entrada.consumirOlhar();
    if (!toqueLigado) entrada.travar();
  }

  function parar(novoEstado: Estado): void {
    estado = novoEstado;
    guardarTempo();
    paradoEm = performance.now();
    hud.visivel(false);
    toque.mostrar(false);
    entrada.soltarTudo();
    entrada.soltarMouse();
    tinhaTrava = false;
  }

  function abrirMenu(): void {
    parar('menu');
    if (nivel.id !== 'menu') trocarNivel(criarMenu(render.camera, opcoes.traje));
    jogado = 0;
    musica.usarTema('terror');
    motor.retomar();
    telas.principal();
  }

  function pausar(): void {
    if (estado !== 'jogando') return;
    parar('pausado');
    motor.suspender();
    telas.pausa(nivel.id === 'andar');
  }

  function comecarSalaZero(): void {
    trocarNivel(criarSalaZero(opcoes.traje));
    jogar();
  }

  function carregarAndar(id: string, salvo?: unknown): void {
    trocarNivel(criarAndar(id, render.camera, opcoes.traje, salvo));
    persistir();
    jogar();
  }

  function persistir(): void {
    const andar = andarAtual();
    if (!andar) return;
    const { id } = andar;
    save = {
      ...save,
      andar: { id, estado: andar.salvar() },
      lembrancas: andar.lembranca ? [...new Set([...save.lembrancas, id])] : save.lembrancas,
      olhos: andar.olho ? [...new Set([...save.olhos, id])] : save.olhos,
    };
    deposito.gravar(save);
  }

  /** Distâncias em que o Vizinho aparece no menu: cada vez mais perto, até sumir. */
  const APARICOES = [
    { ate: 7, longe: 17, lado: 0.34 },
    { ate: 12, longe: 10, lado: 0.12 },
    { ate: 15, longe: 4.6, lado: 0.4 },
  ] as const;
  let aparicao = 0;

  /** A câmera respira devagar e, numa piscada de escuro, ele está mais perto. */
  function camaraDoMenu(): void {
    const c = render.camera;
    c.position.set(1 + Math.sin(tempo * 0.09) * 0.7, 2.5 + Math.sin(tempo * 0.6) * 0.05, 22);
    const yaw = yawPara({ x: c.position.x, z: c.position.z }, PONTOS.olho) + 0.3;
    c.rotation.set(0.13, yaw, Math.sin(tempo * 0.21) * 0.012, 'YXZ');
    const { sim } = nivel as MenuDeFundo;
    const agora = APARICOES.findIndex((a) => tempo % 15 < a.ate);
    if (agora !== aparicao) escuro = 0.35;
    aparicao = agora;
    const { longe, lado } = APARICOES[agora]!;
    const rumo = yaw - lado;
    const pos = { x: c.position.x - Math.sin(rumo) * longe, z: c.position.z - Math.cos(rumo) * longe };
    sim.entidade = { ...sim.entidade, pos, yaw: yawPara(pos, { x: c.position.x, z: c.position.z }) };
  }

  function concluirAndar(): void {
    const andar = andarAtual();
    if (!andar) return;
    persistir();
    save = { ...save, andar: null, concluidos: [...new Set([...save.concluidos, andar.id])] };
    deposito.gravar(save);
    const proximo = proximoAndar(andar.id);
    if (proximo) {
      carregarAndar(proximo.id);
      return hud.mensagem(`Andar ${numeroDoAndar(proximo.id)}. ${proximo.nome}.`);
    }
    parar('fim');
    telas.fim(`Andar ${numeroDoAndar(andar.id)}`);
  }

  function direcaoDe(pos: Vec2): string {
    const rel = diferencaAngular(yawPara(nivel.sim.jogador.pos, pos), nivel.sim.jogador.yaw);
    if (Math.abs(rel) > 2.4) return 'atrás de você';
    if (Math.abs(rel) < 0.6) return 'à frente';
    return rel > 0 ? 'à esquerda' : 'à direita';
  }

  const reacoes: { [T in Evento['tipo']]: (e: Extract<Evento, { tipo: T }>) => void } = {
    mensagem: (e) => hud.mensagem(toqueLigado && e.texto === TEXTOS.pegouCamera ? TEXTOS.pegouCameraToque : e.texto),
    legenda: (e) => hud.legenda(e.pos ? `${e.texto}, ${direcaoDe(e.pos)}` : e.texto),
    som: (e) => efeitos.tocar(e.nome, e.pos),
    pista: () => {},
    salvar: () => persistir(),
    entidadeSurgiu: () => efeitos.tocar(andarAtual()?.assinatura.som ?? 'batidasLonge'),
    capturado: () => {
      efeitos.captura();
      escuro = 1.4;
      hud.mensagem('Você acorda. Nada foi perdido.');
    },
    resolvido: () => musica.usarTema('zumbido'),
    andarConcluido: () => concluirAndar(),
    entrarNoAndar: () => carregarAndar('dreamcore'),
  };

  const tratar = (eventos: Evento[]): void => {
    for (const e of eventos) (reacoes[e.tipo] as (evento: Evento) => void)(e);
  };

  function fotografar(): void {
    const andar = andarAtual();
    if (!andar?.temCamera || tempo < proximaFoto) return;
    proximaFoto = tempo + 0.6; // Segura o clarão abaixo de 3 piscadas por segundo.
    const { aviso } = andar.fotografar();
    camera.primeiraPessoa(render.camera, andar.jogador);
    nivel.cena.terceira(false);
    const url = render.fotografar();
    fotos = [...fotos, url].slice(-8);
    hud.polaroid(url, !opcoes.reduzirFlashes);
    efeitos.tocar('obturador');
    if (aviso) hud.mensagem(aviso);
    persistir();
  }

  function comando(c: Comando): void {
    const sim = nivel.sim;
    if (c === 'pausa') {
      if (estado === 'jogando') return pausar();
      // O mesmo Esc que solta o mouse (e já pausou) não pode despausar logo em seguida.
      if (estado !== 'menu' && estado !== 'fim' && performance.now() - paradoEm > 300) jogar();
      return;
    }
    if (c === 'diario') {
      if (estado === 'diario') return jogar();
      const andar = andarAtual();
      if (estado !== 'jogando' || !andar) return;
      parar('diario');
      return telas.diario({ ...andar.diario(), fotos, olho: andar.olho });
    }
    if (estado !== 'jogando') return;
    if (c === 'interagir') tratar(sim.interagir());
    if (c === 'vista') {
      terceira = !terceira;
      opcoes = { ...opcoes, vista: terceira ? 'terceira' : 'primeira' };
      deposito.gravarOpcoes(opcoes);
    }
    if (c === 'lanterna') lanterna.alternar();
    if (c === 'foto') fotografar();
  }

  function virar(dt: number): void {
    const olhar = entrada.consumirOlhar();
    const giro = entrada.giroPorSetas() * dt * 2.4;
    const sens = 0.0022 * opcoes.sensibilidade;
    const j = nivel.sim.jogador;
    nivel.sim.mirar(j.yaw - olhar.x * sens + giro, j.pitch - olhar.y * sens * (opcoes.inverterY ? -1 : 1));
  }

  function simular(dt: number): void {
    virar(dt);
    acumulado = Math.min(acumulado + dt, 0.25);
    const atual = nivel;
    while (acumulado >= PASSO && estado === 'jogando' && nivel === atual) {
      acumulado -= PASSO;
      tratar(nivel.sim.atualizar(PASSO, entrada.intencao()));
      if (nivel === atual) assombrar(PASSO);
    }
  }

  function assombrar(dt: number): void {
    const sim = nivel.sim;
    if (!opcoes.sustos) {
      vultos = { ...vultos, vulto: null };
      sim.fresta = null;
      return;
    }
    const andar = andarAtual();
    const caca = andar !== null && ['perseguindo', 'batendo', 'na_casa'].includes(andar.entidade.modo);
    const calmo = sim.medo < 0.35 && escuro <= 0 && !caca;
    const passo = passoVultos(vultos, { jogador: sim.jogador, caixas: sim.caixas(), esconderijos: sim.esconderijos?.() ?? [], rng: rngDosVultos, calmo }, dt);
    vultos = passo.estado;
    sim.fresta = vultos.vulto?.fresta ?? null;
    if (!passo.surgiu || !vultos.vulto) return;
    const { pos, jeito } = vultos.vulto;
    // Quem se esconde devagar não faz barulho: quem viu, viu. A porta range.
    if (jeito === 'atras') return;
    efeitos.tocar(jeito === 'porta' ? 'rangido' : 'vulto', pos);
    hud.legenda(`${jeito === 'porta' ? TEXTOS.legendaRangido : TEXTOS.legendaVulto}, ${direcaoDe(pos)}`);
  }

  function desenhar(dt: number): void {
    const sim = nivel.sim;
    // No menu o céu fica no pior dos medos, mas a imagem só ondula um pouco.
    const medo = (nivel.id === 'menu' ? 0.3 : sim.medo) * opcoes.psicodelia;
    raiz.classList.toggle('calmo', opcoes.reduzirFlashes);
    const andar = andarAtual();
    // Euforia: o campo de visão abre um pouco quando o medo passa da metade.
    const euforia = 4 * limitar((medo - 0.5) / 0.25, 0, 1);
    render.definirFov(fovParaTela(entrada.mirando && andar?.temCamera ? opcoes.fov * 0.75 : opcoes.fov + euforia, render.camera.aspect));
    if (nivel.id === 'menu') {
      camaraDoMenu();
      nivel.cena.terceira(false);
    } else if (galeria && nivel === galeria) {
      galeria.enquadrar(render.camera);
    } else {
      camera.aplicar(render.camera, sim.jogador, dt, {
        terceira,
        caixas: sim.caixas(),
        balanco: opcoes.balanco,
        tremor: opcoes.tremor ? medo : 0,
        tetoBaixo: andar ? andar.tetoBaixo : true,
      });
      nivel.cena.terceira(camera.emTerceira);
    }
    nivel.cena.atualizar(dt, tempo);
    figura.atualizar(vultos.vulto, tempo, render.camera);
    escuro = Math.max(0, escuro - dt);
    branco = Math.max(0, branco - dt * 1.6);
    const clarao = opcoes.reduzirFlashes ? 0 : Math.min(1, branco);
    const fade = Math.min(1, escuro + (opcoes.reduzirFlashes ? branco : 0));
    render.desenhar({ tempo, medo: opcoes.reduzirFlashes ? medo * 0.5 : medo, escurecer: fade, branco: clarao }, dt);
  }

  function quadro(dt: number): void {
    for (const c of entrada.consumirComandos()) comando(c);
    // Perder a captura do mouse (Esc) pausa o jogo.
    // Só vale durante o jogo: soltar o mouse é assíncrono e ainda aparece preso no quadro em que o diário abre.
    if (estado === 'jogando') {
      if (document.pointerLockElement) tinhaTrava = true;
      else if (tinhaTrava) pausar();
    }
    if (estado === 'pausado' || estado === 'diario') return;
    tempo += dt;
    const sim = nivel.sim;
    if (estado === 'jogando') {
      jogado += dt;
      simular(dt);
      tratar(sensacoes(sim, dt));
    }
    motor.ouvinte(nivel.sim.jogador.pos, nivel.sim.jogador.yaw);
    musica.atualizar(nivel.sim.medo, opcoes.psicodelia);
    const andar = andarAtual();
    hud.atualizar(dt, {
      acao: nivel.sim.acaoDisponivel()?.rotulo ?? null,
      folego: nivel.sim.jogador.folego / JOGADOR.folego,
      mirando: entrada.mirando && Boolean(andar?.temCamera),
    });
    toque.atualizar({
      acao: nivel.sim.acaoDisponivel()?.rotulo ?? null,
      temCamera: Boolean(andar?.temCamera),
      lanterna: lanterna.ligada(),
      terceira,
    });
    desenhar(dt);
  }

  function iniciar(): void {
    aplicarToque();
    nivel.cena.scene.add(render.camera, figura.malha);
    render.usarCena(nivel.cena.scene, nivel.cena.reflexo);
    render.definirQualidade(opcoes.qualidade);
    abrirMenu();
    // O navegador só libera som depois do primeiro gesto do jogador.
    const acordar = (): void => {
      imersivo();
      motor.iniciar(opcoes);
      if (estado === 'menu') musica.usarTema('terror');
    };
    for (const gesto of ['pointerup', 'keydown']) window.addEventListener(gesto, acordar, { once: true, capture: true });
    document.addEventListener('visibilitychange', () => document.hidden && pausar());
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      pausar();
      hud.mensagem('A placa de vídeo reiniciou. Recarregue a página se a imagem não voltar.');
    });
    let anterior = performance.now();
    const laco = (agora: number): void => {
      quadro(Math.min(0.1, Math.max(0, (agora - anterior) / 1000)));
      anterior = agora;
      requestAnimationFrame(laco);
    };
    requestAnimationFrame(laco);
  }

  return {
    iniciar,
    /** Usado só pela depuração em desenvolvimento. */
    interno: {
      render,
      nivel: () => nivel,
      estado: () => estado,
      comando,
      quadro,
      entrar: () => abrirMenu(),
      salaZero: comecarSalaZero,
      andar: (id = 'dreamcore', salvo?: unknown) => carregarAndar(id, salvo),
      terceira: (ver: boolean) => (terceira = ver),
      toque: () => toqueLigado,
      aviso: () => TEXTOS,
    },
  };
}

export type Jogo = ReturnType<typeof criarJogo>;
