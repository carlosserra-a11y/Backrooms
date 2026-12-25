/* Cache para jogar sem internet depois da primeira visita.
 * Páginas: rede primeiro (assim a versão nova chega); arquivos com hash: cache primeiro. */
// Mudou ícone, manifest ou este arquivo? Suba o número: a ativação apaga todo cache com outro nome.
const VERSAO = 'backroom-v2';

/** Guarda a página e o que ela pede. `reload` ignora o cache do navegador, que poderia devolver a versão velha. */
async function guardarTudo() {
  const cache = await caches.open(VERSAO);
  const buscar = (url) => new Request(url, { cache: 'reload' });
  await cache.addAll(['./', 'manifest.webmanifest'].map(buscar));
  const html = await (await cache.match('./')).text();
  const arquivos = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css|png))"/g)].map((m) => m[1]);
  await cache.addAll([...new Set(arquivos)].map(buscar));
}

self.addEventListener('install', (evento) => {
  evento.waitUntil(guardarTudo());
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET' || new URL(pedido.url).origin !== self.location.origin) return;

  if (pedido.mode === 'navigate') {
    evento.respondWith(
      fetch(pedido)
        .then((resposta) => {
          const copia = resposta.clone();
          void caches.open(VERSAO).then((cache) => cache.put('./', copia));
          return resposta;
        })
        .catch(() => caches.match('./')),
    );
    return;
  }

  evento.respondWith(
    caches.match(pedido).then(
      (guardado) =>
        guardado ??
        fetch(pedido).then((resposta) => {
          if (resposta.ok) {
            const copia = resposta.clone();
            void caches.open(VERSAO).then((cache) => cache.put(pedido, copia));
          }
          return resposta;
        }),
    ),
  );
});
