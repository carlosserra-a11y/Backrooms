# Vistoria do jogo: defeitos e roteiro de teste

Rodada 1, 25/12/2026. Feita lendo o código e com testes automáticos (`tests/vistoria.test.ts`). **Ninguém jogou nesta rodada**, e outros agentes ainda estavam mexendo nos arquivos: os números de linha podem ter andado.

- **Confirmado**: um teste mostra o defeito. Ele está marcado como `test.fails`; quando alguém corrigir, o teste acusa e deve virar `test` comum.
- **Suspeita**: vista na leitura, sem prova.
- As correções são sugestões. Nenhuma foi aplicada nem testada.

## Defeitos confirmados

| # | Gravidade | Onde | Como acontece | Correção sugerida |
|---|---|---|---|---|
| 1 | **Alta** | `src/app/jogo.ts`, funções `imersivo` e `acordar` (linha 600) | iPhone: o primeiro toque pede tela cheia. Onde o navegador não tem `requestFullscreen`, a chamada dá erro antes de `motor.iniciar`, e o jogo fica **sem som**. O teste simula a falta da função; falta confirmar num iPhone. | Em `acordar`, chamar `motor.iniciar(opcoes)` antes de `imersivo()`. Em `imersivo`, começar com `if (!toqueLigado \|\| !document.documentElement.requestFullscreen) return;`. O botão "Tela cheia" (`src/ui/opcoes.ts:96`) tem a mesma chamada sem proteção: não criar o botão quando a função não existe. |
| 2 | Média | `src/render/camera.ts:43` | 3ª pessoa: andando rente à parede da direita, a câmera fica a 3,6 cm dela e a imagem precisa de 13,6 cm. A parede é cortada e se vê o outro lado. Em posições sorteadas, a folga foi menor que 12 cm em 7 de 600 no andar 1 e em 38 de 600 no andar 2. | Testar o braço contra caixas aumentadas em cerca de 0,2 m de cada lado, em vez de descontar 8% do comprimento. |
| 3 | Média | `src/render/camera.ts:18` e `48` | Andar 2: com teto baixo a câmera sobe até 2,7 m, mas o forro rebaixado fica a 2,2 m. Olhando para baixo, ela passa do forro. | Trocar `tetoBaixo: boolean` por `teto: number`, com a altura do forro onde o jogador está, e limitar a câmera a `teto - 0.15`. |
| 4 | Média | `src/render/camera.ts:43` | Olhando para cima, a câmera desce e entra em sofá, cama ou mesa: o braço ignora tudo com menos de 1,6 m. Aconteceu em 2 de 600 posições sorteadas em cada andar. | Calcular `altura` antes e passar `Math.min(1.6, altura)` como altura mínima de `primeiraBatida`. |
| 5 | Média | `src/core/nav.ts:51-68` | O caminho até quem está atrás da barraca (casa 4 do andar 1, ponto -9,83 / -19,10) termina **do lado de fora da casa**: a célula livre mais próxima é escolhida sem olhar paredes. A entidade pode ir para o lado errado da parede. | Em `livreMaisProxima`, preferir células sem parede entre elas e o ponto; só usar as outras se não houver nenhuma. |
| 6 | Média | `src/app/jogo.ts:566` (`quadro`) | Girar o celular ou mudar a janela com a pausa ou o diário aberto: o jogo não desenha de novo. Mudar o tamanho limpa a imagem, então o fundo deve ficar preto até continuar. O teste prova a falta do desenho; o preto precisa ser visto. | Na pausa e no diário, chamar `desenhar(0)` no quadro seguinte a uma mudança de tamanho ou de qualidade. |
| 7 | Média | `src/app/jogo.ts:606` (`visibilitychange`) | Trocar de aba ou bloquear o celular no menu não chama o silêncio: só o estado "jogando" reage. A música pode seguir tocando. | Com a página escondida, chamar sempre `motor.suspender()`. Ao voltar, chamar `motor.retomar()` se o estado não for pausa. |
| 8 | Baixa | `src/ui/toque.ts:57-61` e `src/core/entrada.ts:26-32` | Celular: agachado, a janela perde o foco. O personagem levanta, mas o botão continua aceso e o toque seguinte não faz nada. | Fazer o botão ler o estado de `entrada`, ou chamar o `soltarTudo` do toque também no `blur` e no `mostrar(true)`. |
| 9 | Baixa | `src/player/jogador.ts:61-65` | Joystick pela metade: anda a 1,25 m/s, mas informa 2,5. Passos e pernas ficam rápidos demais. | `velocidade = base * bonus * Math.min(1, tamanho)` e `passo = (base * bonus * dt) / Math.max(1, tamanho)`. |
| 10 | Baixa | `src/render/camera.ts:45` | 3ª pessoa: olhando para os próprios pés, o corpo some, porque o braço só conta a distância no chão. | Incluir a diferença de altura entre a câmera e os olhos no `Math.hypot`. |
| 11 | Baixa | `src/floors/registro.ts:26-29` | `proximoAndar` de um andar desconhecido devolve o andar 1 em vez de nenhum. Não achei caminho no jogo atual que chegue aqui. | `const n = numeroDoAndar(id); if (!n) return null;` |

## Já resolvido por outros

- "Escolher andar" apagava sem aviso a partida em andamento. Agora `src/ui/telas.ts` pergunta antes. O arquivo ainda guarda um andar por vez: depois de confirmar, o progresso se perde mesmo. Há teste.

## Suspeitas

| Gravidade | Onde | O que pode acontecer |
|---|---|---|
| Média | `src/ui/telas.ts:293` | "Reiniciar andar" zera o andar com um clique, sem perguntar. É assim no código; falta decidir se é intencional. |
| Média | `src/app/jogo.ts` (`webglcontextlost`) | O aviso de placa de vídeo reiniciada vai para o painel do jogo, que fica escondido na pausa e no menu. O jogador pode só ver a tela parada. |
| Baixa | `src/entity/entidade.ts:165-170` | A entidade entalada "reaparece fora de vista", mas o código só confere 20 m de distância. Em campo aberto pode surgir à vista. |
| Baixa | `src/entity/entidade.ts:186` | Sem caminho, a pausa da isca vira 3 s, mesmo que faltassem 10. |
| Baixa | `src/app/jogo.ts` (`quadro`) | Abrir e fechar o diário muito rápido pode pausar o jogo, porque soltar o mouse demora um pouco. |
| Baixa | `src/app/jogo.ts` (`carregando`) | O carregamento em fatias é novo. Falta ver o que acontece ao trocar de aba ou apertar Esc durante a espera. |
| Baixa | `src/app/jogo.ts` (traje) | Mudar a cor do traje na pausa pode não valer para o andar já aberto. |

## Conferido sem achar defeito

Por teste:
- Sair do andar 1 abre o andar 2 e grava os dois fatos. Apertar E quatro vezes não pula o andar 2.
- Save antigo de quem já venceu o andar 1 continua no andar 2. Save que aponta para andar inexistente não quebra.
- O último andar mostra o fim e volta ao menu.
- Pausar e perder o foco soltam as teclas. Segurar E não repete a ação.
- O diário para o tempo e fecha com Tab. Esconder a aba jogando pausa e silencia.
- A porta da primeira casa do andar 1 não fecha em cima do jogador.

Por sorteio, nos dois andares (amostra pequena, não prova que nunca acontece):
- O jogador não atravessou paredes nem saiu do mapa em 15 corridas por andar.
- Os 40 pontos sorteados por andar tinham caminho.
- A entidade não ficou presa em 200 s simulados por andar.

Esses testes trocam o carregamento, a placa de vídeo e as regras do andar 2 por versões simples. A passagem com o andar 2 de verdade fica para a rodada 2.

---

# Roteiro da rodada 2

**[C]** dá para testar em código. **[J]** só jogando. Em cada parte, olhar também o console do navegador: não pode haver erro.

## Menu
- [C] Todo botão abre uma tela, e "Voltar" retorna à tela certa.
- [C] Arquivos 1, 2 e 3 mostram o resumo certo. Apagar pede confirmação e só apaga o escolhido.
- [C] Trocar de andar com partida em andamento pede confirmação.
- [J] Abertura sem tela preta demorada; vila, música e textos legíveis.
- [J] Trocar de aba no menu silencia o som (defeito 7).
- [J] Usar o menu só pelo teclado, com o foco sempre visível.

## Personagem
- [C] A cor escolhida é gravada e volta depois de recarregar.
- [J] Cada cor aparece igual no seletor, no jogo e na galeria.
- [J] Parado, andando, correndo e agachado: pés no chão, sem partes atravessadas.

## Opções
- [C] Cada opção é gravada e vale na hora.
- [J] Volumes, campo de visão, sensibilidade, qualidade e tela cheia fazem o que dizem.
- [J] "Reduzir flashes" ligado: nenhum clarão ao fotografar ou trocar de andar.
- [J] Mudar qualidade e cor do traje durante a pausa.

## Sala Zero
- [C] Do começo até a porta sem ficar preso, por vários caminhos.
- [C] Fechar no meio e reabrir: conferir de onde recomeça.
- [J] O primeiro susto acontece e o objetivo é entendido sem ajuda.

## Andar 1 (Dream Core)
- [C] Terminar do zero, em várias partidas sorteadas.
- [C] Toda porta, em qualquer posição do jogador, não prende nem esmaga.
- [C] A entidade não captura através da parede, nem dentro do abrigo.
- [C] Isca, captura, dica após várias capturas, câmera, lembrança e olho.
- [J] Andar encostado em toda parede, canto e móvel, em 1ª e 3ª pessoa (defeitos 2 e 4).
- [J] Esconder-se atrás da barraca com a entidade por perto (defeito 5).
- [J] Conferir se os passos e a música avisam a tempo.

## Sala dos Fundos
- [C] Entrar e sair não perde itens nem objetivo; salvar lá dentro e recarregar.
- [C] A entidade não entra e não captura na saída durante a carência.
- [J] Luz, recados e saída fáceis de achar.

## Passagem do andar 1 para o 2
- [C] Refazer com o andar 2 e o carregamento de verdade.
- [C] Fechar a página durante o carregamento e reabrir no andar 2.
- [J] Tempo de espera, clarão, mensagem do andar e mouse ainda preso ao jogo.
- [J] Trocar de aba, apertar Esc e girar o celular durante a espera.

## Andar 2 (Backroom)
- [C] As seis ordens dos disjuntores terminam. O erro religa tudo.
- [C] Salvar com 0, 1 e 2 disjuntores desligados e recarregar.
- [C] O Zumbido não captura no escuro, na carência nem logo ao aparecer.
- [C] Todo recado, pista, disjuntor e porta pode ser alcançado.
- [J] Câmera sob o forro rebaixado e nos corredores estreitos (defeitos 2 e 3).
- [J] As luzes que falham avisam que O Zumbido vem; o escuro continua jogável.
- [J] Depois de vencer: tela final e volta ao menu.

## Galeria e fotos
- [C] "Próxima" e "Anterior" dão a volta completa.
- [J] Cada ficha mostra a entidade inteira, sem o texto por cima.
- [J] Abrir e fechar 20 vezes sem o jogo ficar lento.
- [J] Tirar mais de 8 fotos: o diário mostra as 8 últimas, sem imagem quebrada.

## Saves
- [C] Save antigo, estragado, vazio, de versão futura e sem espaço no navegador.
- [C] Fechar logo após salvar não perde o último ponto.
- [J] Jogar, fechar o navegador e voltar.
- [J] Janela anônima: aparece o aviso de que não vai salvar.

## Celular
- [C] Dois dedos ao mesmo tempo: andar e olhar. Perder um dedo não trava o outro.
- [J] iPhone: tem som desde o primeiro toque (defeito 1).
- [J] Android: tela cheia e deitado.
- [J] Girar o aparelho na pausa e no diário (defeito 6).
- [J] Receber ligação ou bloquear a tela agachado (defeito 8).
- [J] Botões fora do recorte da tela e grandes o bastante. Jogar 15 minutos medindo calor e lentidão.

## Offline e atualização
- [J] Abrir uma vez com internet, desligar, recarregar e jogar os dois andares.
- [J] Publicar versão nova: ela aparece depois de recarregar, sem perder o save.
- [J] Instalar como aplicativo: nome, ícone e tela inicial.
