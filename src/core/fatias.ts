/** Conta longa partida em fatias: cada `yield` devolve o quadro ao jogo. */
export type EmFatias<T> = Generator<undefined, T>;

/** Faz tudo de uma vez, para testes e para quem pode esperar. */
export function concluir<T>(conta: EmFatias<T>): T {
  for (;;) {
    const passo = conta.next();
    if (passo.done) return passo.value;
  }
}
