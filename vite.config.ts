import { defineConfig, type Plugin } from 'vite';

// No Windows o watcher pode falhar com EBUSY ao salvar; só registra um aviso.
const toleraEbusy: Plugin = {
  name: 'tolera-ebusy',
  configureServer(server) {
    server.watcher.on('error', (erro) => console.warn('[watcher]', String(erro)));
  },
};

export default defineConfig(({ command }) => ({
  // GitHub Pages serve o jogo em /Backrooms/.
  base: command === 'build' ? '/Backrooms/' : '/',
  plugins: [toleraEbusy],
  server: { port: 5199, strictPort: true },
  build: { chunkSizeWarningLimit: 900 },
}));
