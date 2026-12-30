import { Efeitos } from '../audio/efeitos';
import type { VozDoChefe } from '../audio/receitas';
import { Motor } from '../audio/motor';
import { Musica } from '../audio/musica';
import { moverComColisao } from '../core/colisao';
import { ENTIDADE, JOGADOR } from '../core/config';
import { controleLigado, criarControle } from '../core/controle';
import { criarEntrada, type Comando } from '../core/entrada';
import { diferencaAngular, dist, limitar, yawPara, type Vec2 } from '../core/math';
import { criarRng } from '../core/rng';
import { APARENCIAS_DE_CHEFE } from '../core/traje';
import { ARQUIVOS, criarDeposito, savePadrao, type Arquivo, type Armazenamento, type Opcoes, type Save } from '../core/save';
import { PONTOS } from '../floors/dreamcore/layout';
import type { Andar1 } from '../floors/dreamcore/regras';
import { avisosEntre, ceuDaHora, definirDificuldade, FURIA_EM, LIMITE_DO_ANDAR, NOME_DO_PERIODO, periodoDe, quantoFalta, TEMPO_ESGOTADO } from '../core/dia';
import { andarPendente, andarPorId, numeroDoAndar, proximoAndar } from '../floors/registro';
import { ehAndar, type AndarSim, type Evento } from '../floors/tipos';
import { criarVultos, passoVultos } from '../fear/vultos';
import { sentir } from '../render/pele';
import { CameraJogo } from '../render/camera';
import { Renderizador } from '../render/renderizador';
import type { Entidade } from '../entity/entidade';
import { travessiaDaqui, type Jogador } from '../player/jogador';
import { criarFigura } from '../render/vulto';
import { TEXTOS } from '../textos';
import { criarHud } from '../ui/hud';
import { criarToque } from '../ui/toque';
import { aparelhoDeToque, fovParaTela, modoDeToque } from '../core/toque';
import { aoMudarPalco, ligarPalco } from '../core/palco';
import { andarComFoco, voltarComFoco } from '../ui/foco';
import { criarTelaCheia } from '../ui/telacheia';
import { relogio, resumoCompleto } from '../ui/resumo';
import { criarTelas } from '../ui/telas';
import { criarGaleria, type Galeria } from './galeria';
import { criarLanterna } from './lanterna';
import { criarParceria } from './parceria';
import { limparCodigo, podeLigar } from '../rede/ligacao';
import { criarAntessala, criarVazio, type Destino, type Nivel } from './nivel';
import { criarSensacoes } from './sensacoes';

type Estado = 'menu' | 'carregando' | 'jogando' | 'pausado' | 'diario' | 'fim';
type MenuDeFundo = Nivel & { sim: Andar1 };
const PASSO = 1 / 60;
/** Milissegundos por quadro para preparar o próximo nível: pouco jogando, mais quando nada se mexe. */
const FOLGA = { jogando: 4, menu: 8, parado: 14, carregando: 26 } as const;

/** Guardar a vila do menu custa uma cena inteira de memória: aparelho modesto monta de novo. */
function sobraMemoria(aparelho: boolean): boolean {
  const gigas = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return !aparelho && gigas >= 4;
}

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
  ligarPalco(aparelho);
  const telaCheia = criarTelaCheia();
  const render = new Renderizador(canvas, aparelho, deposito.nivelAprendido());
  render.aoBaixar = (nivel) => deposito.lembrarNivel(nivel);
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
  let nivel: Nivel = criarVazio();
  /** Esta partida não é do arquivo de quem joga: o ponto salvo dele fica como estava. */
  let visita = false;
  /** O tempo acabou aqui e o anfitrião ainda não reabriu o andar. */
  let esperandoAndar = false;
  const antessala = criarAntessala(render, [figura.malha], sobraMemoria(aparelho));
  /** O que fazer quando o nível esperado ficar pronto; null = ninguém está esperando. */
  let chegada: (() => void) | null = null;
  /** Escuro suave da espera, de 0 a 1. */
  let veu = 1;
  let apagado = false;
  /** Mudar o tamanho apaga o canvas, e em pausa ninguém o redesenha. */
  let refazerFundo = false;
  /** O andar em jogo, ou null na Sala Zero, no menu e na galeria. */
  const andarAtual = (): AndarSim | null => (nivel.id === 'andar' && ehAndar(nivel.sim) ? nivel.sim : null);
  let terceira = opcoes.vista === 'terceira';
  let galeria: Galeria | null = null;
  /** Ficha aberta no Bestiário; -1 = nenhuma. */
  let fichaVista = -1;
  /** Segundos jogados desde a última gravação. */
  let jogado = 0;
  /** Endereços de blob: quem sai da lista precisa ser revogado. */
  let fotos: string[] = [];
  let gravacaoPendente = false;
  let acumulado = 0;
  let impeto = 0;
  /** 1 no instante em que ele te vê; a vista fecha um pouco e solta. */
  let sobressalto = 0;
  let tempo = 0;
  let escuro = 0;
  let branco = 0;
  let tinhaTrava = false;
  let paradoEm = 0;
  let proximaFoto = 0;
  /** O bote do chefe depois da captura: a simulação espera e a câmera fica onde ela aconteceu. */
  let bote: { t: number; jogador: Jogador; /** O tempo acabou: depois do grito o andar recomeça. */ fim?: boolean } | null = null;
  const entrada = criarEntrada(
    canvas,
    () => estado === 'jogando' || estado === 'carregando',
    () => estado === 'diario',
  );

  const toque = criarToque(raiz, entrada);
  const controle = criarControle(entrada, controleLigado, {
    andar: (x, y) => andarComFoco(raiz, x, y),
    // Na abertura qualquer botão entra; nas outras telas, o que está com o foco.
    apertar: () => (raiz.querySelector<HTMLElement>('.abertura:not(.saindo)') ?? (document.activeElement as HTMLElement | null))?.click?.(),
    voltar: () => (estado === 'diario' ? jogar() : voltarComFoco(raiz)),
  });

  function aplicarToque(): void {
    toqueLigado = modoDeToque(opcoes.toque, aparelho);
    hud.modoToque(toqueLigado);
    toque.definirTamanho(opcoes.tamanhoToque);
    toque.definirLugares(opcoes.lugaresToque);
    // A conta do mouse já entra em `virar`: aqui vai só a diferença entre os dois.
    toque.definirSensibilidade(opcoes.sensibilidadeToque / opcoes.sensibilidade);
    raiz.classList.toggle('modo-toque', toqueLigado);
    toque.mostrar(toqueLigado && estado === 'jogando');
  }

  function aplicarDesempenho(): void {
    render.travado = opcoes.trintaQuadros;
    render.definirNitidez(opcoes.nitidez);
    refazerFundo = true;
  }

  /** Celular: qualquer toque num menu leva à tela cheia, inclusive depois de sair dela sem querer. */
  function imersivo(): void {
    if (toqueLigado && estado !== 'jogando') telaCheia.pedir();
  }

  const parceria = criarParceria({
    traje: () => opcoes.traje,
    sala: (codigo) => estado === 'menu' && telas.sala(codigo),
    ligou: (anfitriao) => {
      if (estado === 'menu') telas.duplaPronta(anfitriao, save.andar?.id ?? null);
    },
    caiu(motivo) {
      if (estado === 'menu') return telas.dupla(QUEDAS[motivo]);
      hud.parceiro(null);
      hud.mensagem('Seu parceiro saiu. Você continua sozinho.');
      if (esperandoAndar) recomecarPeloTempo();
    },
    carregar(id, salvo, hora, mensagem) {
      visita = true;
      carregarAndar(id, salvo, mensagem, hora);
    },
    preparar: (id, salvo) => !chegada && antessala.planejar({ tipo: 'andar', id, salvo }, opcoes.traje),
    concluiu: (id) => andarAtual()?.id === id && !chegada && concluirAndar(true),
    esgotou: (id) => {
      const andar = andarAtual();
      if (andar?.id === id && !chegada && !bote && !andar.resolvido && andar.hora > 60) recomecarPeloTempo();
    },
    eventos: (eventos) => tratar(eventos),
  });

  const telas = criarTelas(raiz, {
    podeDupla: podeLigar,
    abrirSala: () => parceria.abrir(),
    entrarNaSala: (codigo) => parceria.entrar(codigo),
    sairDaSala: () => parceria.encerrar(),
    comecarDupla(id) {
      const guardado = save.andar;
      // Jogar outro andar em dupla não apaga a partida que já estava no arquivo.
      visita = guardado !== null && guardado.id !== id;
      if (guardado?.id === id) carregarAndar(id, guardado.estado, undefined, guardado.hora);
      else carregarAndar(id);
    },
    toque: () => toqueLigado,
    ensinarIcone: () => telaCheia.ensinarIcone,
    semSave: () => !deposito.persistente,
    vencidos,
    jogarArquivo(n) {
      usarArquivo(n);
      const destino = destinoDaPartida();
      if (destino.tipo === 'andar') carregarAndar(destino.id, destino.salvo, undefined, destino.salvo ? save.andar?.hora : 0);
      else comecarSalaZero();
    },
    recomecar(n) {
      usarArquivo(n);
      apagarArquivo(n);
      comecarSalaZero();
    },
    apagarArquivo: (n) => apagarArquivo(n),
    arquivoAtual: () => deposito.arquivo,
    resumo: (n) => resumoCompleto(deposito.ler(n)),
    // Se há uma partida em andamento neste andar, continua dela. Zerar é "Reiniciar andar".
    escolher: (id) => (save.andar?.id === id ? carregarAndar(id, save.andar.estado, undefined, save.andar.hora) : carregarAndar(id)),
    retomar: () => jogar(),
    destravar() {
      tratar(andarAtual()?.destravar() ?? []);
      jogar();
    },
    reiniciar: () => carregarAndar(andarAtual()?.id ?? 'dreamcore'),
    sair: () => abrirMenu(),
    verEntidade(indice) {
      if (!galeria || nivel !== galeria) {
        chegada = null; // Se o menu ainda estava vindo, continua em segundo plano.
        galeria = criarGaleria();
        trocarNivel(galeria);
        branco = 0;
        fichaVista = -1;
      }
      // Trocar só a cor do traje não pisca a tela.
      if (indice !== fichaVista) escuro = 0.45;
      fichaVista = indice;
      galeria.mostrar(indice, opcoes.traje);
    },
    opcoes: () => opcoes,
    mudarOpcoes(novas) {
      const mudouQualidade = novas.qualidade !== opcoes.qualidade;
      const mudouTraje = novas.traje !== opcoes.traje;
      opcoes = novas;
      definirDificuldade(novas.dificuldade);
      terceira = novas.vista === 'terceira';
      aplicarToque();
      deposito.gravarOpcoes(novas);
      motor.volumes(novas);
      if (mudouQualidade) {
        render.definirQualidade(novas.qualidade);
        refazerFundo = true;
      }
      aplicarDesempenho();
      if (mudouTraje && !chegada) adiantar();
    },
    arrumarBotoes(aoTerminar) {
      toque.arrumar((lugaresToque) => {
        opcoes = { ...opcoes, lugaresToque };
        deposito.gravarOpcoes(opcoes);
        aoTerminar();
      });
    },
  });

  /** Andares vencidos em qualquer um dos arquivos. */
  function vencidos(): Set<string> {
    return new Set([...save.concluidos, ...ARQUIVOS.filter((n) => n !== deposito.arquivo).flatMap((n) => deposito.ler(n).concluidos)]);
  }

  function usarArquivo(n: Arquivo): void {
    gravarPendente(); // O que falta gravar é do arquivo antigo.
    if (n !== deposito.arquivo) esvaziarAlbum();
    deposito.usarArquivo(n);
    save = deposito.carregar();
  }

  function apagarArquivo(n: Arquivo): void {
    deposito.apagar(n);
    if (n !== deposito.arquivo) return;
    gravacaoPendente = false;
    save = savePadrao();
    esvaziarAlbum();
    if (nivel.id === 'menu' && !chegada) adiantar();
  }

  function esvaziarAlbum(): void {
    fotos.forEach((url) => URL.revokeObjectURL(url));
    fotos = [];
  }

  function gravarJa(): void {
    gravacaoPendente = false;
    deposito.gravar(save);
  }

  const gravarPendente = (): void => void (gravacaoPendente && gravarJa());

  /** O navegador grava parando tudo: deixa para um momento de folga, fora do quadro da ação. */
  function gravarDepois(): void {
    if (gravacaoPendente) return;
    gravacaoPendente = true;
    if ('requestIdleCallback' in window) window.requestIdleCallback(gravarPendente, { timeout: 800 });
    else setTimeout(gravarPendente, 200);
  }

  /** Para onde "Continuar" leva neste arquivo. */
  function destinoDaPartida(): Destino {
    if (save.andar && andarPorId(save.andar.id)?.disponivel) return { tipo: 'andar', id: save.andar.id, salvo: save.andar.estado };
    const pendente = andarPendente(save.concluidos);
    return pendente ? { tipo: 'andar', id: pendente.id } : { tipo: 'salazero' };
  }

  /** Prepara em segundo plano o lugar mais provável de vir depois deste. */
  function adiantar(): void {
    const andar = andarAtual();
    const proximo = andar?.resolvido ? proximoAndar(andar.id) : null;
    if (nivel.id === 'menu') antessala.planejar(destinoDaPartida(), opcoes.traje);
    else if (nivel.id === 'salazero') antessala.planejar({ tipo: 'andar', id: 'dreamcore' }, opcoes.traje);
    else if (proximo) {
      const salvo = parceria.estadoDe(proximo.id);
      if (!parceria.convidado || salvo) antessala.planejar({ tipo: 'andar', id: proximo.id, salvo }, opcoes.traje);
    }
  }

  /** Vai para um nível: na hora, se já está pronto; senão escurece e espera sem congelar. */
  function ir(destino: Destino, aoChegar: () => void): void {
    antessala.planejar(destino, opcoes.traje);
    chegada = aoChegar;
    if (antessala.pronto) return chegar();
    if (destino.tipo === 'menu') return telas.cartaz.fundo();
    estado = 'carregando';
    telas.fechar();
    hud.visivel(false);
    telas.cartaz.viagem(destino.tipo === 'andar' ? destino.id : destino.tipo);
    toque.mostrar(false);
    // O navegador só prende o mouse logo depois do clique; no fim da espera seria tarde.
    if (!toqueLigado && !document.pointerLockElement) entrada.travar();
  }

  function chegar(): void {
    const aoChegar = chegada;
    chegada = null;
    const novo = antessala.tirar();
    trocarNivel(novo);
    // O menu surge do escuro; os andares, do clarão de sempre.
    if (novo.id === 'menu') branco = 0;
    else veu = 0;
    aoChegar?.();
    telas.cartaz.sumir();
    const andar = andarAtual();
    if (andar) hud.capitulo(`Andar ${numeroDoAndar(andar.id)}`, andarPorId(andar.id)!.nome);
    // Saiu para outra janela durante a espera: o andar não começa sozinho.
    if (document.hasFocus?.() === false) pausar();
    adiantar();
  }

  /** Avança o nível em preparo e entra nele se alguém estiver esperando. */
  function preparar(): void {
    antessala.avancar(chegada ? FOLGA.carregando : estado === 'jogando' ? FOLGA.jogando : estado === 'menu' ? FOLGA.menu : FOLGA.parado);
    render.vigiar = !antessala.trabalhando;
    if (!chegada) {
      if (!antessala.ocupada && andarAtual()?.resolvido) adiantar();
      return;
    }
    if (antessala.pronto) return chegar();
    if (!antessala.falha) return;
    console.error('Não consegui montar o nível.', antessala.falha);
    chegada = null;
    if (estado !== 'carregando') return;
    abrirMenu('Não consegui abrir este andar. Tente de novo.');
  }

  /** Soma o tempo de jogo ao arquivo, sem mexer no ponto salvo do andar. */
  function guardarTempo(): void {
    if (jogado < 1 || (!save.andar && !save.concluidos.length)) return;
    const andar = andarAtual();
    if (!visita && save.andar && andar?.id === save.andar.id) save = { ...save, andar: { ...save.andar, hora: andar.hora } };
    save = { ...save, tempo: (save.tempo ?? 0) + jogado };
    jogado = 0;
    gravarJa();
  }

  function trocarNivel(novo: Nivel): void {
    render.camera.removeFromParent();
    figura.malha.removeFromParent();
    antessala.descartar(nivel);
    nivel = novo;
    nivel.cena.scene.add(render.camera, figura.malha); // A lanterna é filha da câmera.
    // Na Sala Zero o primeiro susto vem cedo, já no corredor.
    vultos = criarVultos(novo.id === 'salazero' ? 6 : 14);
    render.usarCena(nivel.cena.scene, nivel.cena.reflexo);
    hud.limpar();
    lanterna.desligar();
    bote = null;
    branco = 1;
    escuro = 0;
  }

  /** Som de quando não há mais perigo: o andar das salas amarelas termina em silêncio. */
  const temaDaCalma = () => (andarAtual()?.id === 'dreamcore' || !andarAtual() ? 'zumbido' : 'silencio');

  /** No iPhone, primeiro as barras do Safari saem do caminho. */
  function jogar(): void {
    telas.fechar();
    telaCheia.antesDeJogar(comecar);
  }

  function comecar(): void {
    estado = 'jogando';
    hud.visivel(true);
    toque.mostrar(toqueLigado);
    motor.retomar();
    const andar = andarAtual();
    musica.usarTema(andar && !andar.resolvido ? andar.tema : temaDaCalma());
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

  function abrirMenu(aviso?: string): void {
    parar('menu');
    parceria.encerrar();
    hud.parceiro(null);
    visita = esperandoAndar = false;
    jogado = 0;
    chegada = null;
    if (nivel.id === 'menu') adiantar();
    else ir({ tipo: 'menu' }, () => {});
    musica.usarTema('terror');
    motor.retomar();
    telas.principal(aviso);
  }

  function pausar(): void {
    if (estado !== 'jogando') return;
    parar('pausado');
    motor.suspender();
    telas.pausa(nivel.id === 'andar', parceria.convidado);
  }

  function comecarSalaZero(): void {
    ir({ tipo: 'salazero' }, jogar);
  }

  function carregarAndar(id: string, salvo?: unknown, mensagem?: string, hora = 0): void {
    if (!parceria.convidado && parceria.ativa) {
      salvo ??= parceria.estadoDe(id);
      parceria.abrirAndar(id, salvo, hora, mensagem);
    }
    ir({ tipo: 'andar', id, salvo }, () => {
      const novo = andarAtual();
      esperandoAndar = false;
      if (novo) {
        novo.hora = hora;
        // Os dois nascem no mesmo ponto: o convidado dá um passo para o lado.
        if (parceria.convidado) novo.jogador = { ...novo.jogador, pos: moverComColisao(novo.jogador.pos, { x: 0.8, z: 0 }, JOGADOR.raio, novo.caixas()) };
        parceria.chegou(novo, nivel.cena);
      }
      persistir();
      jogar();
      if (mensagem) hud.mensagem(mensagem);
    });
  }

  function persistir(): void {
    const andar = andarAtual();
    if (!andar) return;
    const { id } = andar;
    save = {
      ...save,
      andar: visita ? save.andar : { id, estado: andar.salvar(), hora: andar.hora },
      lembrancas: andar.lembranca ? [...new Set([...save.lembrancas, id])] : save.lembrancas,
      olhos: andar.olho ? [...new Set([...save.olhos, id])] : save.olhos,
    };
    gravarDepois();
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

  /** `junto`: foi o parceiro quem abriu a porta. */
  function concluirAndar(junto = false): void {
    const andar = andarAtual();
    if (!andar || esperandoAndar) return;
    if (!junto) parceria.avisar('concluiu');
    const chefe = APARENCIAS_DE_CHEFE.find((c) => c.andar === andar.id);
    const premio = chefe && !vencidos().has(andar.id) ? ` Aparência liberada: ${chefe.nome}. Vista no menu, em Personagem.` : '';
    persistir();
    const levou = Math.max(1, Math.floor(andar.hora));
    const antigo = save.recordes?.[andar.id];
    const tempoDaFase = `Você venceu o andar ${numeroDoAndar(andar.id)} em ${relogio(levou)}${antigo === undefined ? '' : levou < antigo ? ': seu melhor tempo' : `. Melhor: ${relogio(antigo)}`}.`;
    save = { ...save, andar: visita ? save.andar : null, concluidos: [...new Set([...save.concluidos, andar.id])], recordes: { ...save.recordes, [andar.id]: Math.min(levou, antigo ?? levou) } };
    gravarJa();
    const proximo = proximoAndar(andar.id);
    // Quem abre o próximo andar é o aparelho do anfitrião; este vai atrás.
    if (proximo && parceria.convidado) {
      esperandoAndar = true;
      escuro = 2;
      return hud.mensagem('Abrindo o próximo andar para os dois…');
    }
    if (proximo) return carregarAndar(proximo.id, undefined, `${tempoDaFase}${premio}`);
    parar('fim');
    telas.fim(`Andar ${numeroDoAndar(andar.id)}`, `${tempoDaFase}${premio}`);
  }

  function direcaoDe(pos: Vec2): string {
    const rel = diferencaAngular(yawPara(nivel.sim.jogador.pos, pos), nivel.sim.jogador.yaw);
    if (Math.abs(rel) > 2.4) return 'atrás de você';
    if (Math.abs(rel) < 0.6) return 'à frente';
    return rel > 0 ? 'à esquerda' : 'à direita';
  }

  const VOZ_DO_CHEFE: Record<string, VozDoChefe> = { dreamcore: 0, backroom: 1, poolroom: 2, liminal: 3, kidcore: 4, nostalgia: 5, surreal: 6, softdream: 7 };
  /** Só celular treme; quem reduziu os efeitos fica sem. */
  function vibrar(ritmo: number[]): void {
    if (toqueLigado && opcoes.tremor) navigator.vibrate?.(ritmo);
  }

  const reacoes: { [T in Evento['tipo']]: (e: Extract<Evento, { tipo: T }>) => void } = {
    mensagem: (e) => hud.mensagem(toqueLigado && e.texto === TEXTOS.pegouCamera ? TEXTOS.pegouCameraToque : e.texto),
    legenda: (e) => hud.legenda(e.pos ? `${e.texto}, ${direcaoDe(e.pos)}` : e.texto),
    som: (e) => efeitos.tocar(e.nome, e.pos),
    pista: () => {},
    salvar: () => persistir(),
    entidadeSurgiu: () => efeitos.tocar(andarAtual()?.assinatura.som ?? 'batidasLonge'),
    capturado: () => {
      entrada.soltarCorrida(false);
      efeitos.captura(opcoes.sustos ? (VOZ_DO_CHEFE[andarAtual()?.id ?? ''] ?? 0) : null);
      vibrar([60, 40, 420]);
      hud.mensagem('Você acorda. Nada foi perdido.');
      if (opcoes.sustos && nivel.cena.bote && antesDoPasso) bote = { t: 0, jogador: antesDoPasso };
      if (bote) hud.visivel(false);
      else escuro = 1.4;
    },
    resolvido: () => musica.usarTema(temaDaCalma()),
    andarConcluido: () => concluirAndar(),
    entrarNoAndar: () => carregarAndar('dreamcore'),
  };

  /** O dia do andar anda junto com o jogo e para quando o chefe é vencido. */
  function contarAHora(dt: number): void {
    const andar = andarAtual();
    if (!andar || andar.resolvido || estado !== 'jogando' || esperandoAndar) return;
    const antes = andar.hora;
    // Em dupla o dia é um só: vale o relógio mais adiantado.
    andar.hora = Math.min(LIMITE_DO_ANDAR, Math.max(antes + dt, parceria.hora));
    for (const texto of avisosEntre(antes, andar.hora)) hud.mensagem(texto);
    if (andar.hora >= LIMITE_DO_ANDAR) esgotar(andar);
  }

  /** Quinze minutos: ele acha você onde estiver, e o andar recomeça. */
  function esgotar(andar: AndarSim): void {
    entrada.soltarCorrida(false);
    efeitos.captura(opcoes.sustos ? (VOZ_DO_CHEFE[andar.id] ?? 0) : null);
    vibrar([60, 40, 420]);
    if (!opcoes.sustos || !nivel.cena.bote) return recomecarPeloTempo();
    bote = { t: 0, jogador: { ...andar.jogador, pitch: 0 }, fim: true };
    hud.visivel(false);
  }

  function recomecarPeloTempo(): void {
    if (!parceria.convidado) return carregarAndar(andarAtual()!.id, undefined, TEMPO_ESGOTADO);
    esperandoAndar = true;
    escuro = 2;
    parceria.avisar('esgotou');
  }

  const tratar = (eventos: Evento[]): void => {
    for (const e of eventos) (reacoes[e.tipo] as (evento: Evento) => void)(e);
  };

  const QUEDAS = {
    sala: 'Não achei essa sala. Confira o código e veja se a sala ainda está aberta no outro aparelho.',
    rede: 'Os dois aparelhos não conseguiram se ligar. Ponha os dois no mesmo Wi-Fi e tente de novo.',
    saiu: 'O outro jogador saiu da sala.',
    versao: 'Um dos aparelhos está com o jogo antigo. Feche e abra o jogo nos dois e tente de novo.',
  } as const;

  /** Objetivo na tela, com o rumo de cada lugar em relação a para onde se olha. */
  function guiar(andar: AndarSim | null): void {
    const objetivo = andar?.objetivo?.() ?? null;
    const { pos, yaw } = nivel.sim.jogador;
    hud.objetivo(objetivo, (objetivo?.linhas ?? []).map(({ alvo }) => alvo ? { giro: -diferencaAngular(yawPara(pos, alvo), yaw), metros: dist(pos, alvo) } : null));
    if (andar) hud.hora(NOME_DO_PERIODO[periodoDe(andar.hora)], quantoFalta(andar.hora), andar.hora >= FURIA_EM && !andar.resolvido);
    const dele = parceria.parceiro;
    hud.parceiro(dele && { giro: -diferencaAngular(yawPara(pos, dele.jogador.pos), yaw), metros: dist(pos, dele.jogador.pos), parado: dele.parado });
    hud.semLuz(Boolean(andar?.noBreu) && !lanterna.ligada());
  }

  function fotografar(): void {
    const andar = andarAtual();
    if (!andar?.temCamera || tempo < proximaFoto || bote) return;
    proximaFoto = tempo + 0.6; // Segura o clarão abaixo de 3 piscadas por segundo.
    const [antes, progresso] = [andar.entidade, JSON.stringify(andar.salvar())];
    const { aviso } = andar.fotografar();
    if (JSON.stringify(andar.salvar()) !== progresso) parceria.agiu(antes, [...(aviso ? [{ tipo: 'mensagem', texto: aviso } as const] : []), { tipo: 'salvar' }]);
    camera.primeiraPessoa(render.camera, andar.jogador);
    nivel.cena.terceira(false);
    void revelar(render.fotografar());
    if (!opcoes.reduzirFlashes) hud.clarao();
    efeitos.tocar('obturador');
    if (aviso) hud.mensagem(aviso);
    persistir();
  }

  /** A imagem chega alguns quadros depois do clique; o álbum guarda as 8 últimas. */
  async function revelar(foto: Promise<Blob | null>): Promise<void> {
    const dono = nivel;
    const imagem = await foto;
    if (!imagem || nivel !== dono) return;
    const url = URL.createObjectURL(imagem);
    fotos.push(url);
    while (fotos.length > 8) URL.revokeObjectURL(fotos.shift()!);
    hud.polaroid(url);
  }

  function comando(c: Comando): void {
    const sim = nivel.sim;
    if (estado === 'carregando') return;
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
    if (c === 'interagir' && !sim.jogador.travessia) {
      const andar = andarAtual();
      const antes = andar?.entidade;
      const eventos = sim.interagir();
      if (antes) parceria.agiu(antes, eventos);
      tratar(eventos);
    }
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

  const DURACAO_DO_BOTE = 1.45;
  /** Onde o jogador estava, virado para o chefe, no passo em que foi pego. */
  let antesDoPasso: Jogador | null = null;
  /** Como estavam no passo anterior: a imagem fica entre um passo e outro, e o andar sai liso em qualquer tela. */
  let atras: { sim: object; jogador: Jogador; entidade: Entidade | null } | null = null;

  /** Posição entre o passo anterior e o atual. Salto grande (acordar, trocar de zona) não se amacia. */
  function entre(a: Vec2, b: Vec2, k: number): Vec2 {
    return dist(a, b) > 1 ? b : { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
  }

  /** Roda `fazer` com todos no lugar em que a imagem deve mostrá-los, e devolve a simulação intacta. */
  function amaciado(fazer: () => void): void {
    const { sim } = nivel;
    const andar = andarAtual();
    if (estado !== 'jogando' || bote || !atras || atras.sim !== sim) return fazer();
    const k = limitar(acumulado / PASSO, 0, 1);
    const [jogador, entidade] = [sim.jogador, andar?.entidade ?? null];
    const altura = Math.abs(atras.jogador.altura - jogador.altura) > 1 ? jogador.altura : atras.jogador.altura + (jogador.altura - atras.jogador.altura) * k;
    const [dele, meu] = [{ ...jogador, pos: entre(atras.jogador.pos, jogador.pos, k), altura }, entidade && atras.entidade];
    sim.jogador = dele;
    if (andar && entidade && meu) andar.entidade = { ...entidade, pos: entre(meu.pos, entidade.pos, k) };
    try {
      fazer();
    } finally {
      sim.jogador = jogador;
      if (andar && entidade) andar.entidade = entidade;
    }
  }

  function passarBote(dt: number): void {
    if (!bote) return;
    bote.t += dt / DURACAO_DO_BOTE;
    entrada.consumirOlhar();
    if (bote.t < 1) return;
    const { fim } = bote;
    bote = null;
    if (fim) return recomecarPeloTempo();
    escuro = 1.4;
    hud.visivel(true);
  }

  function simular(dt: number): void {
    if (bote) return passarBote(dt);
    virar(dt);
    acumulado = Math.min(acumulado + dt, 0.25);
    const atual = nivel;
    while (acumulado >= PASSO && estado === 'jogando' && nivel === atual && !bote) {
      acumulado -= PASSO;
      const andar = andarAtual();
      if (andar) antesDoPasso = { ...andar.jogador, yaw: yawPara(andar.jogador.pos, andar.entidade.pos), pitch: 0 };
      const antes = andar?.entidade;
      atras = { sim: nivel.sim, jogador: nivel.sim.jogador, entidade: antes ?? null };
      const eventos = nivel.sim.atualizar(PASSO, entrada.intencao());
      if (antes) parceria.depois(PASSO, antes, eventos);
      tratar(eventos);
      if (antes && andar && antes.modo !== 'perseguindo' && andar.entidade.modo === 'perseguindo' && !andar.calada) sobressalto = 1;
      if (nivel === atual && !bote) contarAHora(PASSO);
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

  /** O que o corpo do chefe mostra: para onde olha e em que ponto do bote está. */
  function instintoDe({ entidade: e, jogador, aSalvo, resolvido }: AndarSim) {
    const { aviso, dispara } = ENTIDADE.investida;
    const encara = resolvido || aSalvo || e.modo === 'ausente' || e.modo === 'vencida' ? 0 : e.modo === 'perseguindo' ? 1 : dist(e.pos, jogador.pos) < 9 ? 0.75 : 0;
    return { alvo: jogador.pos, encara, investida: e.investida, aviso, dispara };
  }

  function desenhar(dt: number): void {
    // Já está tudo preto: a placa fica livre para preparar o próximo nível.
    if (chegada && apagado) return;
    refazerFundo = false;
    veu = limitar(veu + (chegada ? dt * 3 : -dt * 2), 0, 1);
    const sim = nivel.sim;
    // No menu o céu fica no pior dos medos, mas a imagem só ondula um pouco.
    const medo = (nivel.id === 'menu' ? 0.3 : sim.medo) * opcoes.psicodelia;
    raiz.classList.toggle('calmo', opcoes.reduzirFlashes);
    const andar = andarAtual();
    // Euforia: o campo de visão abre um pouco quando o medo passa da metade.
    // Correndo, o mesmo: a velocidade se sente nas bordas da vista.
    impeto += ((opcoes.balanco && estado === 'jogando' && sim.jogador.correndo ? 4.5 : 0) - impeto) * Math.min(1, dt * 5);
    const euforia = 4 * limitar((medo - 0.5) / 0.25, 0, 1) + impeto - (opcoes.tremor ? 9 * sobressalto * sobressalto : 0);
    sobressalto = Math.max(0, sobressalto - dt * 1.7);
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
        chaoEm: sim.chaoEm ? (p) => sim.chaoEm!(p) : undefined,
        tetoBaixo: andar ? andar.tetoBaixo : true,
        tetoEm: andar?.tetoEm ? (p) => andar.tetoEm!(p) : undefined,
      });
      nivel.cena.terceira(camera.emTerceira);
      const { fov, aspect, position } = render.camera;
      sim.enxergarDe?.(position, Math.atan(Math.tan((fov * Math.PI) / 360) * aspect));
    }
    sentir(andar ? instintoDe(andar) : null);
    if (bote) {
      // A cena ainda é a do lugar da captura; a simulação já acordou o jogador noutro ponto.
      const acordado = sim.jogador;
      sim.jogador = bote.jogador;
      camera.primeiraPessoa(render.camera, bote.jogador);
      nivel.cena.terceira(false);
      nivel.cena.atualizar(dt, tempo);
      nivel.cena.bote?.(render.camera, tempo, bote.t, opcoes.tremor && !opcoes.reduzirFlashes);
      sim.jogador = acordado;
    } else nivel.cena.atualizar(dt, tempo);
    lanterna.atualizar(dt, Boolean(bote) || Boolean(andar?.noBreu), entrada.mirando && Boolean(andar?.temCamera), bote || opcoes.reduzirFlashes ? 0 : limitar((sim.medo - 0.3) / 0.4, 0, 1));
    figura.atualizar(vultos.vulto, tempo, render.camera);
    escuro = Math.max(0, escuro - dt);
    branco = Math.max(0, branco - dt * 1.6);
    const clarao = opcoes.reduzirFlashes ? 0 : Math.min(1, branco);
    const fade = Math.max(veu, Math.min(1, escuro + (opcoes.reduzirFlashes ? branco : 0)));
    apagado = veu >= 1;
    const pavor = bote ? Math.max(medo, 0.9) : medo;
    // A vila tem céu de verdade; nos andares fechados a hora aparece na luz e na cor da imagem.
    const ceu = andar && andar.id !== 'dreamcore' ? ceuDaHora(andar.hora) : 0;
    render.desenhar({ tempo, medo: opcoes.reduzirFlashes ? medo * 0.5 : pavor, escurecer: fade, branco: clarao, ceu }, dt);
  }

  function quadro(dt: number): void {
    parceria.quadro(dt, tempo, estado !== 'jogando' || bote !== null || esperandoAndar);
    controle.atualizar(dt, estado === 'jogando');
    for (const c of entrada.consumirComandos()) comando(c);
    // Perder a captura do mouse (Esc) pausa o jogo.
    // Só vale durante o jogo: soltar o mouse é assíncrono e ainda aparece preso no quadro em que o diário abre.
    if (estado === 'jogando') {
      if (document.pointerLockElement) tinhaTrava = true;
      else if (tinhaTrava) pausar();
    }
    if (estado === 'pausado' || estado === 'diario') {
      if (refazerFundo) desenhar(0);
      return preparar();
    }
    tempo += dt;
    const sim = nivel.sim;
    if (estado === 'jogando') {
      jogado += dt;
      simular(dt);
      tratar(sensacoes(sim, dt));
    }
    motor.ouvinte(nivel.sim.jogador.pos, nivel.sim.jogador.yaw);
    musica.atualizar(nivel.sim.medo, opcoes.psicodelia);
    efeitos.ambiente(estado === 'jogando' ? (nivel.sim.cascatas ?? null) : null, nivel.sim.jogador.pos);
    const andar = andarAtual();
    const acao = nivel.sim.jogador.travessia ? null : (nivel.sim.acaoDisponivel()?.rotulo ?? null);
    const passagem = travessiaDaqui(nivel.sim.jogador, nivel.sim.caixas(), nivel.sim.chaoEm ? { pulaveis: nivel.sim.pulaveis, chao: (p) => nivel.sim.chaoEm!(p) } : { pulaveis: nivel.sim.pulaveis });
    const pulo = passagem && (passagem.fina ? 'Pular a janela' : 'Passar por cima');
    guiar(andar);
    hud.atualizar(dt, {
      acao,
      pulo,
      folego: nivel.sim.jogador.folego / JOGADOR.folego,
      mirando: entrada.mirando && Boolean(andar?.temCamera),
      sono: bote ? 0 : (nivel.sim.sono ?? 0),
    });
    toque.atualizar({
      acao,
      passagem: passagem !== null,
      temCamera: Boolean(andar?.temCamera),
      lanterna: lanterna.ligada(),
      terceira,
    });
    amaciado(() => desenhar(dt));
    preparar();
  }

  function iniciar(): void {
    definirDificuldade(opcoes.dificuldade);
    aplicarToque();
    nivel.cena.scene.add(render.camera, figura.malha);
    render.usarCena(nivel.cena.scene, nivel.cena.reflexo);
    render.definirQualidade(opcoes.qualidade);
    aplicarDesempenho();
    abrirMenu();
    // Convite recebido: abre direto na tela de entrar, com o código pronto.
    const convite = limparCodigo(new URLSearchParams(globalThis.location?.search ?? '').get('sala') ?? '');
    if (convite) telas.dupla(undefined, convite);
    else telas.abertura();
    // O navegador só libera som depois do primeiro gesto do jogador.
    const acordar = (): void => {
      motor.iniciar(opcoes);
      if (estado === 'menu') musica.usarTema('terror');
    };
    for (const gesto of ['pointerup', 'keydown']) window.addEventListener(gesto, acordar, { once: true, capture: true });
    window.addEventListener('pointerup', imersivo, { capture: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return void (estado !== 'pausado' && motor.retomar());
      pausar();
      motor.suspender();
      gravarPendente();
    });
    aoMudarPalco(() => (refazerFundo = true));
    window.addEventListener('pagehide', gravarPendente);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      chegada = null; // Nenhum andar pode chegar e tampar o aviso.
      telas.cartaz.sumir();
      parar('menu');
      motor.suspender();
      gravarPendente();
      telas.imagemPerdida();
    });
    let anterior = performance.now();
    const laco = (agora: number): void => {
      requestAnimationFrame(laco);
      // Um pouco menos que 1/30: a tela de 60 Hz entrega um quadro sim, um não.
      if (opcoes.trintaQuadros && agora - anterior < 30) return;
      quadro(Math.min(0.1, Math.max(0, (agora - anterior) / 1000)));
      anterior = agora;
    };
    requestAnimationFrame(laco);
  }

  return {
    iniciar,
    /** Usado só pela depuração em desenvolvimento. */
    interno: {
      render,
      nivel: () => nivel,
      parceria,
      telas,
      vulto: () => vultos.vulto,
      estado: () => estado,
      /** Tempo de cada etapa do preparo dos níveis, em ms (o atual e os últimos dez). */
      preparo: () => antessala.relatorio(),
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
