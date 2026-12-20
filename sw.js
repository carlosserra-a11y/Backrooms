/* Cache para jogar sem internet depois da primeira visita.
 * Páginas: rede primeiro (assim a versão nova chega); arquivos com hash: cache primeiro. */
const VERSAO = 'porta-zero-v1';

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(VERSAO).then((cache) => cache.addAll(['./', 'manifest.webmanifest'])));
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
