/* Cache para jogar sem internet depois da primeira visita.
 * Arquivos com hash (assets/): cache primeiro, nunca mudam. O resto: rede primeiro, para a versão nova chegar. */
// Mudou este arquivo? Suba o número.
const VERSAO = 'backroom-v11';
const DO_JOGO = /^(backroom|porta-zero)-/;
// O servidor pode mandar "Vary: Origin", e o script da página pede com outra origem que a da instalação.
const SEM_VARY = { ignoreVary: true };
const RAIZ = new URL('./', self.location.href);

const abrir = () => caches.open(VERSAO);

/** Guarda a página e os arquivos que ela usa; os de versões antigas saem. */
async function guardarPagina(resposta) {
  const cache = await abrir();
  const html = await resposta.clone().text();
  const usados = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map((m) => new URL(m[1], RAIZ).href);
  const guardados = (await cache.keys()).map((p) => p.url).filter((u) => u.startsWith(`${RAIZ.href}assets/`));
  await cache.addAll(usados.filter((u) => u.startsWith(RAIZ.href) && !guardados.includes(u)));
  // A oficina de sons não aparece na página, só dentro do jogo: sem ela, offline ficaria sem a água.
  for (const u of usados.filter((n) => n.endsWith('.js'))) {
    const codigo = await (await cache.match(u, SEM_VARY))?.text();
    const nome = codigo?.match(/oficina-[\w-]+\.js/)?.[0];
    if (!nome) continue;
    const oficina = `${RAIZ.href}assets/${nome}`;
    usados.push(oficina);
    if (!guardados.includes(oficina)) await cache.add(oficina);
    break;
  }
  await cache.put(RAIZ.href, resposta);
  await Promise.all(guardados.filter((u) => !usados.includes(u)).map((u) => cache.delete(u)));
}

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    fetch(RAIZ.href, { cache: 'reload' }).then((resposta) => {
      if (!resposta.ok) throw new Error(`Página respondeu ${resposta.status}`);
      return guardarPagina(resposta);
    }),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      // O endereço github.io é dividido com outros projetos: só apaga os caches deste jogo.
      .then((nomes) => Promise.all(nomes.filter((n) => DO_JOGO.test(n) && n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

/** Falta de espaço no cache não pode atrapalhar o jogo. */
const semTravar = (promessa) => promessa.catch(() => undefined);

async function redePrimeiro(evento, chave, guardar) {
  try {
    // Página: confere no servidor. O GitHub Pages deixa o navegador repetir a antiga por 10 minutos.
    const resposta = await (evento.request.mode === 'navigate' ? fetch(evento.request.url, { cache: 'no-cache' }) : fetch(evento.request));
    // Página de erro (404, 500) nunca vira a versão offline.
    if (resposta.ok) evento.waitUntil(semTravar(guardar(resposta.clone())));
    return resposta;
  } catch (erro) {
    const guardada = await (await abrir()).match(chave, SEM_VARY);
    if (guardada) return guardada;
    throw erro;
  }
}

async function cachePrimeiro(evento) {
  const cache = await abrir();
  const guardada = await cache.match(evento.request, SEM_VARY);
  if (guardada) return guardada;
  const resposta = await fetch(evento.request);
  if (resposta.ok) evento.waitUntil(semTravar(cache.put(evento.request, resposta.clone())));
  return resposta;
}

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  const url = new URL(pedido.url);
  if (pedido.method !== 'GET' || !url.href.startsWith(RAIZ.href)) return;

  if (pedido.mode === 'navigate') {
    // Só a página do jogo vira a cópia offline, não um ícone aberto em outra aba.
    if (url.pathname === RAIZ.pathname || url.pathname === `${RAIZ.pathname}index.html`) {
      evento.respondWith(redePrimeiro(evento, RAIZ.href, guardarPagina));
    }
    return;
  }
  if (url.pathname.startsWith(`${RAIZ.pathname}assets/`)) return evento.respondWith(cachePrimeiro(evento));
  evento.respondWith(redePrimeiro(evento, pedido, async (resposta) => (await abrir()).put(pedido, resposta)));
});
