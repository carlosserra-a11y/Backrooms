import { RECEITAS, type Amostra } from './receitas';

/** Roda num processo à parte: fazer os sons leva alguns segundos e não pode travar o jogo. */
for (const nome of Object.keys(RECEITAS) as Amostra[]) {
  const dados = RECEITAS[nome]();
  (self as unknown as { postMessage(m: unknown, passa: Transferable[]): void }).postMessage({ nome, dados }, [dados.buffer]);
}
self.close();
