import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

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
  // Simulações longas: num PC lento passam dos 5 s padrão sem haver defeito.
  test: { testTimeout: 30_000 },
}));
