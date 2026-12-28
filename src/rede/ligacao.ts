/**
 * Liga dois aparelhos direto um no outro (WebRTC). Um serviço público e gratuito, o PeerServer,
 * só apresenta os dois: recebe um código ao acaso e o convite técnico, nunca o jogo em si.
 */
const APRESENTADOR = 'wss://0.peerjs.com/peerjs';
const REDE: RTCConfiguration = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
/** Sem 0/O, 1/I/L: o código é ditado em voz alta. */
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const TAMANHO_DO_CODIGO = 5;
const MAIOR_MENSAGEM = 20_000;
const BATIDA = 5000;
const PACIENCIA = 20_000;
const MUDO = 15_000;

export type Queda = 'sala' | 'rede' | 'saiu';
export type Mensagem = { t: string } & Record<string, unknown>;

export interface Ouvinte {
  /** A sala está aberta com este código. */
  pronta(codigo: string): void;
  ligou(): void;
  recebeu(m: Mensagem): void;
  caiu(motivo: Queda): void;
}

export interface Ligacao {
  enviar(m: Mensagem): void;
  fechar(): void;
}

const sortear = (quantas: number): string => Array.from(crypto.getRandomValues(new Uint8Array(quantas)), (n) => LETRAS[n % LETRAS.length]).join('');

/** O que o jogador digitou, só com letras que existem num código. */
export const limparCodigo = (texto: string): string =>
  [...texto.toUpperCase()].filter((c) => LETRAS.includes(c)).join('').slice(0, TAMANHO_DO_CODIGO);

/** Tudo que chega de fora passa por aqui: tamanho, formato e tipo. */
export function lerMensagem(bruto: unknown): Mensagem | null {
  if (typeof bruto !== 'string' || bruto.length > MAIOR_MENSAGEM) return null;
  try {
    const m: unknown = JSON.parse(bruto);
    return m && typeof m === 'object' && !Array.isArray(m) && typeof (m as Mensagem).t === 'string' ? (m as Mensagem) : null;
  } catch {
    return null;
  }
}

const idDaSala = (codigo: string): string => `backroom-sala-${codigo}`;

interface Sinal {
  type: string;
  src?: string;
  payload?: { sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit; connectionId?: string };
}

function ligar(codigoPedido: string | null, ouvinte: Ouvinte): Ligacao {
  const anfitriao = codigoPedido === null;
  let codigo = codigoPedido ?? sortear(TAMANHO_DO_CODIGO);
  let meuId = anfitriao ? idDaSala(codigo) : `backroom-${sortear(16).toLowerCase()}`;
  const senha = sortear(16).toLowerCase();
  let outro = anfitriao ? '' : idDaSala(codigo);
  let conexao = anfitriao ? '' : `dc_${sortear(12).toLowerCase()}`;
  let porta: WebSocket | null = null;
  let par: RTCPeerConnection | null = null;
  let canal: RTCDataChannel | null = null;
  let fim = false;
  let ligado = false;
  let negociandoDesde = 0;
  let ouvidoEm = 0;
  let ultimoTique = Date.now();
  const inicio = Date.now();
  const porMandar: string[] = [];
  let caminhos: RTCIceCandidateInit[] = [];

  const sinalizar = (type: string, payload: object): void => {
    const texto = JSON.stringify({ type, dst: outro, payload: { ...payload, type: 'data', connectionId: conexao } });
    if (porta?.readyState === WebSocket.OPEN) porta.send(texto);
    else porMandar.push(texto);
  };

  function encerrar(motivo: Queda | null): void {
    if (fim) return;
    fim = true;
    clearInterval(relogio);
    porta?.close();
    canal?.close();
    par?.close();
    if (motivo) ouvinte.caiu(motivo);
  }

  function criarPar(): RTCPeerConnection {
    par?.close();
    caminhos = [];
    const novo = new RTCPeerConnection(REDE);
    par = novo;
    novo.onicecandidate = (e) => e.candidate && sinalizar('CANDIDATE', { candidate: e.candidate });
    novo.onconnectionstatechange = () => {
      if (par === novo && novo.connectionState === 'failed') falhou();
    };
    return novo;
  }

  /** A sala continua aberta para outra tentativa; quem estava entrando recebe o aviso. */
  function falhou(): void {
    if (ligado || !anfitriao) return encerrar('rede');
    par?.close();
    par = null;
    outro = '';
  }

  function usar(novo: RTCDataChannel): void {
    canal = novo;
    novo.onopen = () => {
      if (fim || canal !== novo) return;
      ligado = true;
      ouvidoEm = Date.now();
      // Apresentados: o serviço não é mais necessário.
      porta?.close();
      ouvinte.ligou();
    };
    novo.onmessage = (e) => {
      ouvidoEm = Date.now();
      const m = lerMensagem(e.data);
      if (!m || fim || m.t === 'vivo') return;
      if (m.t === 'tchau') return encerrar('saiu');
      ouvinte.recebeu(m);
    };
    novo.onclose = () => canal === novo && ligado && encerrar('saiu');
  }

  async function convidar(): Promise<void> {
    const p = criarPar();
    usar(p.createDataChannel(conexao, { ordered: true }));
    await p.setLocalDescription(await p.createOffer());
    sinalizar('OFFER', { sdp: p.localDescription, label: conexao, metadata: null, serialization: 'json', reliable: true, browser: 'chrome' });
  }

  async function tratar({ type, src, payload }: Sinal): Promise<void> {
    if (type === 'OPEN') return void (anfitriao && ouvinte.pronta(codigo));
    if (type === 'ID-TAKEN' && anfitriao) {
      codigo = sortear(TAMANHO_DO_CODIGO);
      meuId = idDaSala(codigo);
      return;
    }
    // Ninguém abriu sala com este código.
    if (type === 'EXPIRE' && !anfitriao && !ligado) return encerrar('sala');
    if (!payload || typeof src !== 'string') return;
    if (type === 'OFFER' && anfitriao && payload.sdp) {
      // Só cabe um parceiro; quem travou no meio dá lugar depois de um tempo.
      if (ligado || (outro && Date.now() - negociandoDesde < 12_000)) return;
      negociandoDesde = Date.now();
      outro = src;
      conexao = String(payload.connectionId ?? '');
      const p = criarPar();
      p.ondatachannel = (e) => usar(e.channel);
      await p.setRemoteDescription(payload.sdp);
      await p.setLocalDescription(await p.createAnswer());
      sinalizar('ANSWER', { sdp: p.localDescription, browser: 'chrome' });
      await soltarCaminhos();
    } else if (src !== outro || !par) return;
    else if (type === 'ANSWER' && !anfitriao && payload.sdp && par.signalingState === 'have-local-offer') {
      await par.setRemoteDescription(payload.sdp);
      await soltarCaminhos();
    } else if (type === 'CANDIDATE' && payload.candidate) {
      if (caminhos.length < 60) caminhos.push(payload.candidate);
      if (par.remoteDescription) await soltarCaminhos();
    }
  }

  async function soltarCaminhos(): Promise<void> {
    for (const c of caminhos.splice(0)) await par?.addIceCandidate(c).catch(() => undefined);
  }

  function apresentar(): void {
    const nova = new WebSocket(`${APRESENTADOR}?key=peerjs&id=${meuId}&token=${senha}&version=1.5.4`);
    porta = nova;
    nova.onopen = () => porMandar.splice(0).forEach((texto) => nova.send(texto));
    nova.onmessage = (e) => {
      try {
        void tratar(JSON.parse(String(e.data)) as Sinal).catch(falhou);
      } catch {
        // Resposta que não é do serviço esperado: ignora.
      }
    };
    // O celular derruba a porta quando se troca de aplicativo para mandar o código: volta sozinha.
    nova.onclose = () => {
      if (!fim && !ligado && porta === nova) setTimeout(() => !fim && !ligado && apresentar(), 1200);
    };
  }

  let batidas = 0;
  const relogio = setInterval(() => {
    const agora = Date.now();
    // Aparelho que dormiu não pode culpar o outro pelo silêncio.
    if (agora - ultimoTique > 4000) ouvidoEm = agora;
    ultimoTique = agora;
    if (ligado) {
      if (canal?.readyState === 'open') canal.send('{"t":"vivo"}');
      if (agora - ouvidoEm > MUDO) encerrar('rede');
      return;
    }
    if (++batidas % (BATIDA / 1000) === 0 && porta?.readyState === WebSocket.OPEN) porta.send('{"type":"HEARTBEAT"}');
    if (!anfitriao && agora - inicio > PACIENCIA) encerrar(par?.remoteDescription ? 'rede' : 'sala');
  }, 1000);

  apresentar();
  if (!anfitriao) void convidar().catch(() => encerrar('rede'));

  return {
    enviar(m) {
      if (canal?.readyState === 'open' && canal.bufferedAmount < 200_000) canal.send(JSON.stringify(m));
    },
    fechar() {
      if (canal?.readyState === 'open') canal.send('{"t":"tchau"}');
      // O adeus precisa sair antes de a porta fechar.
      const ultimo = canal;
      canal = null;
      setTimeout(() => {
        ultimo?.close();
        encerrar(null);
      }, ligado ? 150 : 0);
    },
  };
}

export const podeLigar = (): boolean => typeof RTCPeerConnection === 'function' && typeof WebSocket === 'function';
export const abrirSala = (ouvinte: Ouvinte): Ligacao => ligar(null, ouvinte);
export const entrarNaSala = (codigo: string, ouvinte: Ouvinte): Ligacao => ligar(codigo, ouvinte);
