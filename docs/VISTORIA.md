# Vistoria: bugs possíveis e como evitar

Ainda não há código, então esta é uma vistoria **do projeto**: os problemas que este tipo de jogo costuma ter, já com a prevenção. Marque cada item quando for testado.

## Navegador
- [ ] **Áudio mudo ao abrir.** Só iniciar o áudio depois do clique em "Clique para entrar".
- [ ] **Mouse solto depois do Esc.** Perder o travamento do mouse pausa o jogo; voltar exige clique; se o navegador recusar o travamento logo após o Esc, tentar de novo no próximo clique.
- [ ] **Aba em segundo plano.** Pausar, suspender o áudio e limitar o `dt` ao voltar.
- [ ] **Tecla presa após Alt+Tab.** Zerar as teclas quando a janela perde o foco.
- [ ] **Botão direito abre o menu do navegador** ao mirar a câmera instantânea: bloquear no jogo.
- [ ] **Tab sai do jogo** em vez de abrir o diário: bloquear o padrão do navegador.
- [ ] **Camadas da música desencontradas.** Iniciar as três juntas e só mexer no volume.
- [ ] **Perda do contexto WebGL.** Tratar o evento e recarregar do último salvamento.
- [ ] **Navegador sem suporte.** Mostrar mensagem clara em vez de tela preta.
- [ ] **Funciona no PC, quebra publicado.** Nomes de arquivo sensíveis a maiúsculas e `base: '/Backrooms/'`.

## Movimento e câmera
- [ ] Atravessar parede quando o jogo engasga: física em passo fixo.
- [ ] Cair fora do mapa: plano de segurança que devolve ao último ponto seguro.
- [ ] Ficar preso em um canto: opção "Destravar" na pausa.
- [ ] Câmera em 3ª pessoa dentro da parede: braço de mola.
- [ ] Trocar de câmera encostado na parede ou em lugar baixo.
- [ ] Levantar debaixo de teto baixo: só levantar se houver espaço.
- [ ] Mesma velocidade a 30, 60 e 144 fps.

## Entidade e tensão
- [ ] Entidade presa em porta ou objeto: detector de travamento e reposicionamento fora da visão.
- [ ] Nascer em cima do jogador ou na frente da entrada: raio mínimo e carência de 8 s.
- [ ] Captura através de parede ou vidro: exigir distância **e** linha de visão.
- [ ] Captura repetida sem saída: carência e reinício longe.
- [ ] Entrar na Sala dos Fundos durante a perseguição: a entidade desiste e não fica parada na porta.
- [ ] Música oscilando no limite: suavização do `medo`.
- [ ] Medo alto através de parede: usar distância do caminho.
- [ ] "Só se move quando não olho": considerar paredes, não só o ângulo da câmera.
- [ ] Foto contando através de parede ou duas vezes do mesmo lado (medir o lado no mundo, não em relação à frente da entidade, que gira).
- [ ] Na 3ª pessoa vale o que aparece na tela; conferir que trocar de câmera não vira trapaça no andar 4.
- [ ] Captura no mesmo instante em que o andar é resolvido: **a vitória vence**.

## Enigmas (nunca travar o jogo)
- [ ] Item caído na água ou fora do mapa reaparece no lugar original.
- [ ] Nenhuma ordem de ações deixa o andar impossível de terminar.
- [ ] Balão, disjuntor ou válvula errados podem ser desfeitos.
- [ ] Sair e voltar no meio do ritual mantém o estado correto.
- [ ] Ser capturado dentro da casa do andar 1 ou no tanque do andar 3 não deixa porta ou água no estado errado.
- [ ] Opção "Reiniciar andar" sempre disponível.
- [ ] Todo enigma de cor também tem símbolo; todo sinal de som também tem sinal visual.
- [ ] Câmera instantânea sem limite de fotos (senão o andar 4 pode travar).

## Salvamento
- [ ] Salvar só em pontos seguros (entrada, pista, ritual, saída).
- [ ] Salvamento corrompido: usar a cópia de reserva, nunca tela preta.
- [ ] Navegador sem espaço ou em modo anônimo: jogar em memória e avisar.
- [ ] Atualização do jogo não apaga o progresso (versão e migração).
- [ ] Inserir um andar novo no meio não bagunça quem já jogava (`id` fixo).
- [ ] "Novo jogo" pede confirmação antes de apagar.

## Desempenho e memória
- [ ] Trocar de andar libera geometrias, texturas, materiais, sons e corpos físicos.
- [ ] Ir e voltar 10 vezes entre andares não aumenta a memória.
- [ ] Engasgo ao abrir a porta: carregar e compilar o próximo andar no corredor.
- [ ] Azulejos e pisos tremendo (z-fighting).
- [ ] Água e espelhos com qualidade reduzida no preset Baixo.
- [ ] Nenhum arquivo acima de 100 MB (limite do GitHub).

## Interface
- [ ] Apertar E várias vezes na porta não duplica a transição.
- [ ] Pausar, abrir o diário ou perder o foco durante a transição.
- [ ] Menus navegáveis só com controle e só com teclado.
- [ ] Desconectar o controle no meio do jogo pausa.
- [ ] Textos cabem em 1366×768 e em tela ultralarga.

## Conforto
- [ ] Nada pisca mais de 3 vezes por segundo, mesmo com efeitos no máximo (atenção ao andar 2, que tem lâmpadas piscando).
- [ ] "Reduzir flashes e distorção" funciona em todos os andares.
- [ ] Enjoo: desligar tremor e balanço realmente desliga.
