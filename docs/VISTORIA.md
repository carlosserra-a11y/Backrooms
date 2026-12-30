# Vistoria: bugs possíveis e como evitar

Problemas que este tipo de jogo costuma ter, já com a prevenção. Marcado = conferido no andar 1 por teste automático ou no navegador; o resto ainda precisa de teste.

## Navegador
- [x] **Áudio mudo ao abrir.** Só iniciar o áudio no primeiro clique ou tecla, já no menu.
- [ ] **Mouse solto depois do Esc.** Perder o travamento do mouse pausa o jogo; voltar exige clique; se o navegador recusar o travamento logo após o Esc, tentar de novo no próximo clique.
- [ ] **Aba em segundo plano.** Pausar, suspender o áudio e limitar o `dt` ao voltar.
- [ ] **Tecla presa após Alt+Tab.** Zerar as teclas quando a janela perde o foco.
- [ ] **Botão direito abre o menu do navegador** ao mirar a câmera instantânea: bloquear no jogo.
- [x] **Tab sai do jogo** em vez de abrir o diário: bloquear o padrão do navegador.
- [ ] **Camadas da música desencontradas.** Iniciar as três juntas e só mexer no volume.
- [ ] **Perda do contexto WebGL.** Tratar o evento e recarregar do último salvamento.
- [ ] **Navegador sem suporte.** Mostrar mensagem clara em vez de tela preta.
- [ ] **Funciona no PC, quebra publicado.** Nomes de arquivo sensíveis a maiúsculas e `base: '/Backrooms/'`.

## Movimento e câmera
- [ ] Atravessar parede quando o jogo engasga: física em passo fixo.
- [ ] Cair fora do mapa: plano de segurança que devolve ao último ponto seguro.
- [x] Ficar preso em um canto: opção "Destravar" na pausa.
- [x] Câmera em 3ª pessoa dentro da parede: braço de mola.
- [ ] Trocar de câmera encostado na parede ou em lugar baixo.
- [ ] Levantar debaixo de teto baixo: só levantar se houver espaço.
- [ ] Mesma velocidade a 30, 60 e 144 fps.

## Entidade e tensão
- [ ] Entidade presa em porta ou objeto: detector de travamento e reposicionamento fora da visão.
- [x] Nascer em cima do jogador ou na frente da entrada: raio mínimo e carência de 8 s.
- [x] Captura através de parede ou vidro: exigir distância **e** linha de visão.
- [x] Captura repetida sem saída: carência e reinício longe.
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
- [x] Sair e voltar no meio do ritual mantém o estado correto.
- [x] Ser capturado dentro da casa do andar 1 ou no tanque do andar 3 não deixa porta ou água no estado errado.
- [x] Opção "Reiniciar andar" sempre disponível.
- [ ] Todo enigma de cor também tem símbolo; todo sinal de som também tem sinal visual.
- [x] Câmera instantânea sem limite de fotos (senão o andar 4 pode travar).

## Salvamento
- [ ] Salvar só em pontos seguros (entrada, pista, ritual, saída).
- [x] Salvamento corrompido: usar a cópia de reserva, nunca tela preta.
- [x] Navegador sem espaço ou em modo anônimo: jogar em memória e avisar.
- [ ] Atualização do jogo não apaga o progresso (versão e migração).
- [ ] Inserir um andar novo no meio não bagunça quem já jogava (`id` fixo).
- [x] "Novo jogo" pede confirmação antes de apagar.

## Desempenho e memória
- [ ] Trocar de andar libera geometrias, texturas, materiais, sons e corpos físicos.
- [ ] Ir e voltar 10 vezes entre andares não aumenta a memória.
- [x] Engasgo ao abrir a porta: carregar e compilar o próximo andar no corredor.
- [ ] Azulejos e pisos tremendo (z-fighting).
- [ ] Água e espelhos com qualidade reduzida no preset Baixo.
- [ ] Nenhum arquivo acima de 100 MB (limite do GitHub).

## Casas, menu e arquivos
- [x] Dá para entrar andando em cada uma das nove casas, e a porta fechada bloqueia (teste automático).
- [x] Todo lugar importante tem caminho a partir da entrada, com móveis e árvores no mapa.
- [x] Não dá para fechar a porta com o Vizinho dentro ou no vão.
- [x] Ele nunca surge nem escolhe destino dentro de uma casa fechada.
- [x] Escondido, o jogador não é capturado através da porta.
- [x] Cada arquivo de save é independente; quem já jogava continua no arquivo 1.
- [x] Câmera em 3ª pessoa não entra na copa das árvores.
- [ ] Jogar o andar 1 inteiro com mouse de verdade e com som (só o usuário consegue).

## Vultos, personagem e galeria
- [x] Vulto nunca surge dentro de parede, atrás do jogador ou durante perseguição (teste automático).
- [x] Vultos podem ser desligados nas opções.
- [x] Joelho e cotovelo do personagem nunca dobram para o lado errado (teste automático).
- [x] Abrir e fechar a galeria várias vezes não aumenta a memória da placa de vídeo.
- [x] Casa fechada abafa o som: o Vizinho não trava na porta.
- [x] Ele alcança quem se encosta em cantos atrás de móveis.
- [x] Duplo clique não apaga o arquivo de save.
- [ ] Ouvir a música do menu e o susto do vulto com fones (só o usuário consegue).

## Andar 2 (Backroom)
Itens novos, ainda sem conferir.
- [ ] Dá para ir andando da chegada a cada disjuntor, monitor, telefone, porta amarela, Lembrança e saída, com os móveis no mapa.
- [x] O andar inteiro termina: monitor, três disjuntores na ordem e porta de saída.
- [ ] A ordem do monitor é a mesma que os disjuntores aceitam, e continua a mesma depois de salvar, sair e voltar.
- [ ] Disjuntor errado não deixa o andar impossível de terminar, e o jogo avisa com texto além do som.
- [ ] O setor apagado fica apagado na imagem e nas regras ao mesmo tempo.
- [ ] O Zumbido não captura ninguém em setor apagado nem na Sala dos Fundos.
- [ ] A lâmpada que falha na tela é a mesma que dá presença ao Zumbido nas regras.
- [ ] Com os setores apagados, a lanterna basta para achar o caminho, também no brilho baixo.
- [ ] Captura no meio da ordem dos disjuntores: nada do progresso se perde.
- [ ] Ninguém cai no buraco nem atravessa o guarda-corpo.
- [ ] A câmera em 3ª pessoa não passa do forro, nem no trecho rebaixado de 2,2 m.
- [ ] O Olho no céu acima do buraco pode ser fotografado e fica registrado.
- [ ] A Lembrança "a etiqueta de preço" pode ser pega e continua no save.
- [ ] O papel e o carpete não cintilam de longe.
- [ ] Nenhum logotipo, nome, criatura ou cena do filme aparece no andar.
- [ ] Dentro do orçamento: até 300 draw calls e 500 mil triângulos.

## Andares 6 e 7
- [x] Um robô termina o andar em 8 partidas sorteadas usando só o objetivo da tela (teste automático).
- [x] Tudo que importa se alcança a pé, e a entidade chega aos lugares do ritual (teste automático).
- [x] Todo recado está inteiro numa parede, sem cair em porta ou janela (teste automático).
- [x] O número de luzes nunca muda, para não travar ao trocar de cômodo (teste automático).
- [x] Andar 6: errar o lugar de um objeto não trava o andar; ele continua podendo ser pego.
- [x] Andar 7: paredes, árvores e a sombra das cadeiras cortam o olhar; depois de prender ele dá descanso.
- [x] Andar 7: o raio só segue depois do espelho certo, e a seta aponta para onde ele deve ir.
- [x] Em dupla, espelho travado não destrava por pacote atrasado.
- [x] Uma conta estourada num ponto da tela não apaga a imagem inteira (o brilho filtra o valor).
- [x] Conferidos em imagem: manhã, tarde, noite, 3ª pessoa, Sala dos Fundos e tela de celular.
- [ ] Ouvir as músicas e os sons novos com fones (só o usuário consegue).
- [ ] Jogar os dois inteiros num celular de verdade (só o usuário consegue).

## Andar 8
- [x] Um robô joga o andar inteiro sozinho em 8 partidas sorteadas; o enigma fecha em 40.
- [x] Parede ou lençol no meio corta o sono; água fria acorda; cabana esconde.
- [x] As pálpebras não tapam nem travam os botões do celular, e somem ao acordar.
- [x] Caçando, ele está sempre de frente para você.
- [x] Peso: menos de 300 mil triângulos e luzes sempre em mesmo número.
- [x] Dupla ligada de verdade (computador + celular simulado): os dois se veem e o progresso soma.
- [x] Conferidos em imagem: manhã, tarde, noite, susto, vitória, aparência no menu e tela de celular.
- [ ] Ouvir a canção de ninar, o bocejo e os despertadores com fones (só o usuário consegue).
- [ ] Jogar num celular de verdade (só o usuário consegue).

## Aparências e opções novas
- [x] Aparência de chefe só aparece depois de vencer o andar; escolha inválida volta ao traje.
- [x] Correr com o joystick funciona junto com o botão Correr (teste automático).
- [x] Lugar dos botões, sensibilidade e qualidade ficam gravados.

## Vultos lentos
- [ ] A maioria é lenta; o que passa correndo é raro.
- [ ] Os lentos surgem só atrás de árvore, pilar ou porta, nunca no meio do nada.
- [ ] Olhar para ele ou chegar perto não o deixa parado na tela para sempre.
- [ ] A porta que o vulto abre volta a fechar e não muda a porta de verdade (casa trancada continua trancada).
- [ ] O intervalo fica perto de 14 a 30 s, sem dois seguidos.
- [ ] Desligar nas opções some com o vulto e fecha a porta que ele abria.

## Recados
- [x] Todo recado se lê de perto, na 1ª pessoa, sem ficar espelhado, cortado ou atrás de móvel.
- [ ] Só com os recados, sem a Sala dos Fundos, dá para entender como vencer o andar 1.
- [ ] As pistas I, II e III da Sala dos Fundos continuam indo para o Diário.

## Personagem e cor do traje
- [x] As 10 cores aparecem na tela Personagem, com o nome escrito e a escolhida marcada sem depender só da cor.
- [ ] A cor escolhida vale no jogo em 3ª pessoa, nas mãos em 1ª pessoa e na galeria.
- [ ] A cor continua depois de fechar e abrir o jogo; valor inválido volta ao amarelo.
- [ ] Trajes preto e cinza ainda se enxergam nos setores apagados.
- [ ] O traje não tem logotipo, sigla nem nome.

## Abertura e travadas
- [x] A abertura aparece antes do menu, e o som começa no primeiro clique ou tecla, uma vez só.
- [x] O aviso de fotossensibilidade aparece na abertura, também no celular.
- [x] A espera entre andares mostra a foto da fase, nunca tela preta nem branca.
- [ ] As fotos de `public/andares/` mostram o visual atual de cada fase.
- [ ] Quem jogava com o nome antigo encontra os três arquivos de save intactos.
- [x] Vencer o andar 1 leva direto ao andar 2, sem passar pelo menu e com o save certo.
- [x] Atravessar a porta da Sala Zero e a do fim do andar 1 não congela a imagem.
- [ ] Andar preparado e não usado (sair para o menu, escolher outro andar) é descartado da memória.
- [x] Tirar foto não trava, nem várias seguidas, e a foto mostra a cena certa.

## Interface
- [ ] Apertar E várias vezes na porta não duplica a transição.
- [ ] Pausar, abrir o diário ou perder o foco durante a transição.
- [ ] Menus navegáveis só com controle e só com teclado.
- [ ] Desconectar o controle no meio do jogo pausa.
- [ ] Textos cabem em 1366×768 e em tela ultralarga.

## Celular
- [x] Joystick, olhar, interagir, pausa e menus funcionam com o dedo (testado com emulação de celular, deitado e em pé, de 320 a 844 px de largura).
- [x] Nenhum menu transborda a tela em 320×568.
- [ ] Em celular de verdade (Android e iPhone): joystick e olhar ao mesmo tempo, sem a página rolar ou dar zoom.
- [ ] Em celular de verdade: tela cheia e travar deitado (iPhone não deixa; deve jogar igual).
- [ ] Em celular de verdade: fps aceitável na qualidade média; se cair, o automático baixa.
- [x] Instalar na tela inicial e abrir sem internet (segunda visita).
- [ ] Fones Bluetooth: som não atrasa a ponto de atrapalhar os sustos.

## Dia do andar
- [x] Relógio, avisos e recomeço aos 15 minutos (teste automático).
- [x] Os cinco andares mudam de manhã para noite.

## Dois jogadores
- [x] Criar sala, entrar com código e jogar juntos, com dois navegadores e o serviço de verdade.
- [x] Progresso dos cinco andares soma; o chefe fica no mesmo lugar nos dois (teste automático).
- [ ] Em dois aparelhos de verdade, no mesmo Wi-Fi e em redes diferentes.
- [ ] iPhone: mandar o convite por outro aplicativo e voltar sem perder a sala.

## Conforto
- [ ] Nada pisca mais de 3 vezes por segundo, mesmo com efeitos no máximo (atenção ao andar 2, que tem lâmpadas piscando).
- [ ] "Reduzir flashes e distorção" funciona em todos os andares.
- [ ] Enjoo: desligar tremor e balanço realmente desliga.
