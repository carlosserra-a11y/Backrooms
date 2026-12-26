# Vistoria do jogo: defeitos e roteiro de teste

Rodada 2, 25/12/2026, com todo o trabalho juntado. Feita lendo o código e com testes automáticos (`tests/vistoria.test.ts`). **Ninguém jogou nesta vistoria.** O jogo ainda muda: os números de linha podem andar.

- **Confirmado**: um teste mostra o defeito. Enquanto não é corrigido, fica marcado como `test.fails`; depois vira `test` comum. **Hoje não há nenhum em aberto.**
- **Suspeita**: vista na leitura, sem prova.

# Rodada 2

## Defeitos confirmados (os quatro já corrigidos)

Os testes deles passam como `test` comum. As linhas são de antes da correção. Falta ver no jogo o 12 (sem tranco quando O Vizinho surge) e o 14.

| # | Situação | Gravidade | Onde | Como acontece | Correção sugerida na época |
|---|---|---|---|---|---|
| 12 | Corrigido | Média | `src/render/personagens.ts:142` (a luz nasce em `src/render/entidades.ts:137`) | Andar 1: a lamparina do Vizinho é uma luz dentro do grupo que fica invisível até ele surgir. Quando ele aparece, a cena passa a ter uma luz a mais, e o Three.js precisa compilar de novo os shaders iluminados. O teste prova a mudança na conta de luzes; o tamanho do tranco não foi medido. | Tirar a luz do grupo e deixá-la sempre na cena, com força 0 enquanto ele não existe, como já se faz na lanterna e na Sala dos Fundos. Ela precisa seguir a posição dele. |
| 13 | Corrigido | Média | `src/render/renderizador.ts:350-357` (`baixarPara`) | A qualidade automática está caindo de alta para média e o jogador escolhe "baixo" ou "médio". O laço continua e religa as sombras a cada lote. No fim, a função sai sem desfazer: as sombras ficam ligadas num nível que não tem sombra. | Parar o laço quando `!this.automatico` ou `this.nivel !== antigo`, e restaurar com `this.webgl.shadowMap.enabled = this.comSombra`, não `true`. |
| 14 | Corrigido | Média | `src/app/jogo.ts:627-631` (`webglcontextlost`) | A placa de vídeo reinicia durante o carregamento. A tela "A imagem parou" aparece, mas o nível fica pronto, fecha essa tela e começa a jogar com a imagem perdida. | Guardar que a placa caiu e não entrar no nível (`preparar`) enquanto isso valer. |
| 15 | Corrigido | Baixa | `src/app/jogo.ts:273-274` (`preparar`) | O andar não consegue ser montado. O jogo volta ao menu sem explicação: `abrirMenu` esconde o painel antes de a mensagem ser escrita nele. | Mostrar o aviso numa tela do menu. |

## Suspeitas

| Gravidade | Onde | O que pode acontecer |
|---|---|---|
| Média | `src/app/jogo.ts` (`pausar` durante `carregando`) | Trocar de aba ou perder o foco na espera não pausa. O andar pode começar sozinho, talvez sem o mouse preso. Esc também não cancela a espera. |
| Baixa | `src/render/renderizador.ts:347-362` | Se a compilação der erro no meio da queda, `baixando` fica ligado: a qualidade automática não baixa mais. Usar `try/finally`. |
| Baixa | `src/app/nivel.ts:113` | Cada espera pela placa de vídeo pode durar até 25 s. Sem botão de cancelar, parece travado. |
| Baixa | `src/app/nivel.ts` (`planejar`, menu guardado) | Voltar ao menu depois de mudar a qualidade pode dar um tranco: o menu guardado entra sem preparo. |
| Baixa | `src/render/camera.ts:49-51` | Em 3ª pessoa, a lista de caixas é recriada a cada quadro. Pode pesar em aparelho fraco; não foi medido. |
| Baixa | `src/entity/entidade.ts` | Sem caminho, a pausa da isca vira 3 s, mesmo que faltassem 10 (vem da rodada 1). |
| Baixa | `src/app/jogo.ts` (`quadro`) | Abrir e fechar o diário muito rápido pode pausar o jogo (vem da rodada 1). |

## Conferido sem achar defeito

Por teste, com o carregamento simulado:
- Fechar a página na espera entre os andares: o andar 1 fica vencido, e o andar 2 é gravado ao chegar. Apertar E, Esc, Tab ou foto na espera não faz nada.
- Continuar antes de o menu ficar pronto volta para a partida, com o progresso.
- Fechar a página enquanto o andar reinicia mantém o progresso antigo.

Por teste, com as regras e a cena reais do andar 2:
- Gravar e reabrir com 0, 1, 2 e 3 disjuntores desligados devolve o mesmo estado, em 12 partidas sorteadas.
- As cinco ordens possíveis terminam (199 partidas). Os 28 pontos e recados conferidos têm caminho desde a chegada.
- A conta de luzes não muda com O Zumbido, os disjuntores nem a Sala dos Fundos.

Por sorteio, nos dois andares (amostra pequena, não prova que nunca acontece):
- Câmera em 3ª pessoa: folga mínima de 20 cm das paredes em 600 posições por andar, nunca dentro de móvel baixo.
- O jogador não saiu do mapa nem entrou mais de 1,3 cm em parede. A entidade não ficou presa em 80 s simulados por andar.

Só por leitura: lanterna sempre na cena, nível de qualidade guardado, mapa de luz em fatias, vultos e cache offline.

**Não conferido:** a passagem com carregamento e placa de vídeo de verdade, tempo de espera, trancos, som e celular.

---

# Rodada 1

Os 11 defeitos foram **corrigidos**, e os testes deles passam como `test` comum. As linhas citadas são as da época. O 1 ainda precisa ser visto num iPhone.

| # | Situação | Gravidade | Onde | Como acontece | Correção sugerida na época |
|---|---|---|---|---|---|
| 1 | Corrigido | **Alta** | `src/app/jogo.ts`, funções `imersivo` e `acordar` (linha 600) | iPhone: o primeiro toque pede tela cheia. Onde o navegador não tem `requestFullscreen`, a chamada dá erro antes de `motor.iniciar`, e o jogo fica **sem som**. O teste simula a falta da função; falta confirmar num iPhone. | Em `acordar`, chamar `motor.iniciar(opcoes)` antes de `imersivo()`. Em `imersivo`, começar com `if (!toqueLigado \|\| !document.documentElement.requestFullscreen) return;`. O botão "Tela cheia" (`src/ui/opcoes.ts:96`) tem a mesma chamada sem proteção: não criar o botão quando a função não existe. |
| 2 | Corrigido | Média | `src/render/camera.ts:43` | 3ª pessoa: andando rente à parede da direita, a câmera fica a 3,6 cm dela e a imagem precisa de 13,6 cm. A parede é cortada e se vê o outro lado. Em posições sorteadas, a folga foi menor que 12 cm em 7 de 600 no andar 1 e em 38 de 600 no andar 2. | Testar o braço contra caixas aumentadas em cerca de 0,2 m de cada lado, em vez de descontar 8% do comprimento. |
| 3 | Corrigido | Média | `src/render/camera.ts:18` e `48` | Andar 2: com teto baixo a câmera sobe até 2,7 m, mas o forro rebaixado fica a 2,2 m. Olhando para baixo, ela passa do forro. | Trocar `tetoBaixo: boolean` por `teto: number`, com a altura do forro onde o jogador está, e limitar a câmera a `teto - 0.15`. |
| 4 | Corrigido | Média | `src/render/camera.ts:43` | Olhando para cima, a câmera desce e entra em sofá, cama ou mesa: o braço ignora tudo com menos de 1,6 m. Aconteceu em 2 de 600 posições sorteadas em cada andar. | Calcular `altura` antes e passar `Math.min(1.6, altura)` como altura mínima de `primeiraBatida`. |
| 5 | Corrigido | Média | `src/core/nav.ts:51-68` | O caminho até quem está atrás da barraca (casa 4 do andar 1, ponto -9,83 / -19,10) termina **do lado de fora da casa**: a célula livre mais próxima é escolhida sem olhar paredes. A entidade pode ir para o lado errado da parede. | Em `livreMaisProxima`, preferir células sem parede entre elas e o ponto; só usar as outras se não houver nenhuma. |
| 6 | Corrigido | Média | `src/app/jogo.ts:566` (`quadro`) | Girar o celular ou mudar a janela com a pausa ou o diário aberto: o jogo não desenha de novo. Mudar o tamanho limpa a imagem, então o fundo deve ficar preto até continuar. O teste prova a falta do desenho; o preto precisa ser visto. | Na pausa e no diário, chamar `desenhar(0)` no quadro seguinte a uma mudança de tamanho ou de qualidade. |
| 7 | Corrigido | Média | `src/app/jogo.ts:606` (`visibilitychange`) | Trocar de aba ou bloquear o celular no menu não chama o silêncio: só o estado "jogando" reage. A música pode seguir tocando. | Com a página escondida, chamar sempre `motor.suspender()`. Ao voltar, chamar `motor.retomar()` se o estado não for pausa. |
| 8 | Corrigido | Baixa | `src/ui/toque.ts:57-61` e `src/core/entrada.ts:26-32` | Celular: agachado, a janela perde o foco. O personagem levanta, mas o botão continua aceso e o toque seguinte não faz nada. | Fazer o botão ler o estado de `entrada`, ou chamar o `soltarTudo` do toque também no `blur` e no `mostrar(true)`. |
| 9 | Corrigido | Baixa | `src/player/jogador.ts:61-65` | Joystick pela metade: anda a 1,25 m/s, mas informa 2,5. Passos e pernas ficam rápidos demais. | `velocidade = base * bonus * Math.min(1, tamanho)` e `passo = (base * bonus * dt) / Math.max(1, tamanho)`. |
| 10 | Corrigido | Baixa | `src/render/camera.ts:45` | 3ª pessoa: olhando para os próprios pés, o corpo some, porque o braço só conta a distância no chão. | Incluir a diferença de altura entre a câmera e os olhos no `Math.hypot`. |
| 11 | Corrigido | Baixa | `src/floors/registro.ts:26-29` | `proximoAndar` de um andar desconhecido devolve o andar 1 em vez de nenhum. Não achei caminho no jogo atual que chegue aqui. | `const n = numeroDoAndar(id); if (!n) return null;` |

Também resolvidos desde então:
- "Escolher andar" e "Reiniciar andar" pedem confirmação.
- O aviso de placa de vídeo reiniciada tem tela própria.
- A entidade entalada só reaparece fora de vista, quando há onde.
- `public/sw.js`: sem internet, o jogo abria em branco quando o servidor mandava "Vary: Origin". Agora a busca no cache ignora esse cabeçalho (`ignoreVary`). Achado e corrigido pelo coordenador; a vistoria não repetiu esse teste.

---

# Roteiro do que falta testar

**[C]** dá para testar em código. **[J]** só jogando. **[ok]** conferido em código na rodada 2. Os números de defeito são os da rodada 1. Em cada parte, olhar também o console do navegador: não pode haver erro.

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
- [ok] Fechar a página durante o carregamento e reabrir no andar 2.
- [J] Tempo de espera, clarão, mensagem do andar e mouse ainda preso ao jogo.
- [J] Trocar de aba, apertar Esc e girar o celular durante a espera.

## Andar 2 (Backroom)
- [ok] As cinco ordens possíveis dos disjuntores terminam (1-2-3 nunca sai). O erro religa tudo.
- [ok] Salvar com 0, 1 e 2 disjuntores desligados e recarregar.
- [ok] O Zumbido não captura no escuro, na carência nem logo ao aparecer.
- [ok] Todo recado, pista, disjuntor e porta pode ser alcançado.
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
