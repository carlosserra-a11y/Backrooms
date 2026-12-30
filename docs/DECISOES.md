# Decisões para conferir

Escolhas feitas na primeira versão do design. Troque o que não gostar.

## Tecnologia: opções consideradas

| Opção | A favor | Contra |
|---|---|---|
| **Navegador com Three.js** (recomendada) | Joga por um link; todo o projeto é texto, então a IA escreve e testa tudo; roda na RX 570; publica no GitHub Pages | Menos realista que Unreal; personagens e animações dão mais trabalho |
| Godot 4 | Gratuito, gera `.exe`, editor visual bom | Parte do trabalho é manual no editor; versão web mais fraca |
| Unreal Engine 5 | Melhor imagem possível | Pesado para 4 GB de vídeo; arquivos enormes para o GitHub; muito trabalho manual |

## O que eu interpretei
- **"Nas backrooms terá as pistas":** cada andar tem uma Sala dos Fundos escondida, igual à sala inicial, com as pistas.
- **"Personagem um pouco mais eufórico":** ele fica agitado (coração, respiração, tremor, visão).
- **"Jogo 360":** mundo 3D completo, com giro livre da câmera.
- **Weed Core é o 10º e Dark Fantasy o 11º.**

## O que eu acrescentei
O título provisório "Porta Zero" (trocado depois, veja abaixo), o Olho como personagem, câmera instantânea, telefone vermelho, diário, Lembranças, três finais, as entidades e a forma de vencer cada uma.

## Na construção do andar 1
- **Sem Rapier, recast e pmndrs:** colisão, caminho e efeitos ficaram em código próprio e pequeno, mais fácil de testar. Se um andar futuro precisar de física de verdade, revemos.
- **O Vizinho espera 15 s dentro da casa** antes de sair, e enquanto vai atrás da isca só muda para perseguição se você passar a menos de 3 m. Sem isso, a armadilha ficava difícil demais. Os números estão em `src/core/config.ts`.

## Andar 2 e o pedido novo do dono
- **O jogo se chama "Backroom".** As chaves de save continuam `portazero.*`: trocar apagaria o progresso de quem já joga, e ninguém vê esse nome.
- **Sem tela da porta.** O jogo abre no menu e o som entra no primeiro clique ou tecla. Era um clique a mais só para liberar o áudio. O aviso de fotossensibilidade foi para o rodapé do menu, para não sumir junto.
- **Cientista de traje de proteção.** Combina com o tema e esconde o rosto, a parte mais difícil de fazer bem por código. O traje é genérico, sem emblema, para não copiar o filme.
- **10 cores, nas opções e não no save.** A cor é gosto do jogador, vale para os três arquivos e não muda regra nenhuma.
- **Vultos lentos.** Uma figura que se esconde e espia dá mais apreensão que um susto rápido, e cansa menos. O rápido ficou raro para ainda surpreender.
- **Recados nas paredes no andar 1.** Muita gente vence sem entender ou trava antes de achar a Sala dos Fundos. Os recados ensinam no caminho; a sala continua como respiro e resumo.
- **Vencer leva direto ao próximo andar.** Voltar ao menu quebrava o clima e parecia fim de jogo.
- **Luzes sem regularidade no andar 2.** É o que as fontes contam do filme e da foto; grade certinha parece escritório comum.
- **Setor apagado é seguro.** O Zumbido vive da luz que falha; sem luz, ele não existe. Isso inverte o medo do escuro e ensina a regra do andar.
- **O próximo andar é preparado antes da porta.** Montar tudo na hora de atravessar congelava a imagem em computador fraco.
- **Lanterna sempre na cena, com força zero quando apagada.** Ligar e desligar a luz de verdade obrigava a compilar todos os shaders duas vezes, com trancos de até 0,6 s.
- **A luz da câmera acende sozinha no escuro.** No teste, o setor apagado deixava a tela preta e a tecla F não era descoberta. O escuro também ganhou um mínimo de luz.
- **Relógios parados no lugar da lista pronta.** O monitor dava a resposta e o resto era caminhada. Agora ele dá a regra e o jogador acha as três horas; o objetivo na tela impede que trave.
- **O Zumbido não some mais durante a caçada.** Existir só debaixo de cada lâmpada ruim parecia defeito. Ele escurece as lâmpadas em volta, em degraus, sem piscar.
- **"Reiniciar andar" pergunta antes.** Um clique errado apagava o progresso do andar.

## Andar 3
- **Água por conta, sem espelho de verdade.** Um reflexo real desenharia a cena duas vezes e pesaria em computador fraco. A água calcula onde ficam os painéis do teto e desenha só o brilho deles.
- **O corpo desce.** Um chão liso com água pintada por cima parecia cenário. A colisão continua plana; só câmera e personagem mudam de altura, com suavidade.
- **Escorregadores e escada têm colisão, inclusive para O Banhista.** Atravessar um pilar foi o tipo de defeito apontado no chefe do andar 2.
- **Terceiro dreno no alto.** Os dois primeiros testam o silêncio; este testa a subida e serve de descanso, porque O Banhista não sobe. Quem já tinha vencido com dois drenos continua vencedor.
- **Pular vale em todos os andares.** O pulo é baixo (75 cm): vence vãos e degraus, nunca paredes nem móveis. Ninguém cai de lugar alto andando; para descer é preciso pular.
- **Som de água feito de bolhas.** Cada passo soma dezenas de bolhas que cantam uma nota curta, como na água de verdade, sobre o espirro. São várias gravações sorteadas, feitas fora do jogo para não travar.
- **O grito do susto obedece às opções.** Com "Sustos" desligado a tela escurece sem o rosto; com menos flashes, nada treme.
- **No celular, correr é passar da borda do joystick.** Encostar nela já era correr, e na piscina correr chama o chefe.
- **Meia-luz na caçada, nunca preto.** O susto precisa do escuro, mas o jogador precisa ver por onde fugir.

## Andar 4
- **Vale o que está na tela.** "Olhar" usa a câmera de verdade, com paredes e pilares tapando, e um ombro à mostra já conta. Vê-lo começar a andar estragaria a regra.
- **A pose só muda sem ninguém vendo.** Quanto mais perto ele estava quando você olhou, mais os braços já vinham.
- **O lado é medido no mundo.** Se dependesse de para onde ele está virado, ele giraria e as três fotos nunca sairiam.
- **Mapa do shopping no lugar dos espelhos.** Espelho de verdade desenha a cena duas vezes e pesa em computador fraco. O mapa cumpre a mesma função, não perdê-lo de vista, e também mostra o caminho.
- **Encarar tem custo.** Sem isso, bastava ficar parado olhando para ele e o andar não dava medo. O aviso vem antes da queda.
- **Piso que reflete por cálculo.** Cada ponto do chão segue o raio até o teto pintado, os pilares, a loja ou O Passageiro.
- **Ele não sobe a escada do muro.** Todo andar precisa de um lugar para respirar.

## Pontos de atenção
- **Publicação:** no plano gratuito, o GitHub Pages exige repositório público. Se ele for privado, publicamos pela Vercel.
- **Nome:** o dono escolheu "Backroom". O termo é usado por muitos jogos e por um filme da A24, então fica difícil de achar na busca e pode gerar confusão com o filme. Vale rever antes de publicar em loja.
- **Weed Core:** tema ligado a maconha pode subir a classificação indicativa e restringir lojas e anúncios. O andar foi desenhado como viagem visual, sem mostrar consumo.
- **Personagens:** é a parte mais difícil de deixar bonita só com código. Por isso as entidades são silhuetas fortes.

## Andar 5
- **A ordem é obrigatória, mas errar não trava:** o balão errado volta em 5 s. O objetivo na tela já mostra a cor da vez depois do desenho, para o andar sempre poder ser terminado.
- **O barulho chama:** estourar leva o chefe até o lugar do estouro, mesmo com você escondido. É o que obriga a sair de perto.
- **Bolinhas de verdade só perto:** 1.936 bolinhas acompanham o jogador; longe, o chão é uma textura com as mesmas cores.
- **O chefe tem duas formas no rosto:** balão liso e rosto humano empurrando por dentro. A passagem de uma à outra é o susto; não há sangue.

## Dia, celular e dupla
- **Tempo esgotado recomeça o andar,** com o relógio de novo na manhã. Foi a leitura de "limite de 15 minutos"; dá para trocar por só deixar o chefe mais forte.
- **O chefe fica só um pouco mais forte** (até 28% mais rápido), para o andar continuar vencível.
- **Wi-Fi/internet em vez de Bluetooth:** o iPhone não tem Bluetooth no navegador.
- **Sem servidor de repasse:** em algumas redes (4G de certas operadoras, Wi-Fi de empresa) dois aparelhos podem não se achar. O jogo avisa e sugere o mesmo Wi-Fi.
- **Cada aparelho simula o seu jogador** e só um manda no chefe por vez: ninguém sente atraso ao andar.
- **Pele dos chefes por conta, não por imagem:** não repete, não baixa nada e serve para os cinco.

## Celular, opções e aparências
- **Mínima só tira relevos quando a pessoa escolhe:** trocar os materiais no meio do jogo causaria a travada que se quer evitar. O automático só baixa pixels, sombra e brilho.
- **Aparência de chefe não muda as regras** nem o tamanho de quem joga: caber nas portas vem primeiro.

## Abertura, movimento e caça
- **A abertura voltou,** a pedido de um menu mais bonito. Dura um toque, e esse toque é o que libera o som.
- **Janela só é pulável quando está desenhada aberta,** sem vidro. Atravessar vidro pareceria defeito.
- **O bote avisa antes:** mais susto e mais difícil, mas quem reage a tempo sempre escapa.
- **Dificuldade não muda enigma,** só o chefe. Ninguém perde história por jogar no Tranquilo.
- **Foto na espera em vez de barra de progresso:** o navegador não informa quanto falta, e barra falsa engana.

## Andar 6
- **Os objetos e os lugares são sorteados,** mas a foto e o objetivo na tela sempre dizem a verdade.
- **Ela é triste antes de ser má:** o fim é sentar para jantar. O susto fica para quando ela alcança.

## Andar 8
- **A captura são as suas pálpebras,** não um toque dele. Nunca fica tudo preto antes da hora: sobra uma fresta, e o aviso vem na metade.
- **Os olhos dele abrem conforme os seus fecham:** o perigo aparece no chefe, além da tela.
- **Nuvem de malha, não de fumaça transparente:** transparência empilhada trava computador fraco.
- **Claro até de noite.** O medo aqui é o conforto, não o escuro.
- **O despertador gira só para a frente,** de hora em hora. Passou da hora, dá a volta.

## Andar 7
- **O campo dentro da moldura** resolve a borda do mapa sem parede invisível: acaba onde a pintura acaba.
- **Espelho certo trava.** Girar de novo só atrapalharia, e em dupla um desfaria o do outro.
- **O olhar prende, mas ele também para.** Prender e andar ao mesmo tempo seria captura garantida.
- **O raio é cálculo, não reflexo de verdade:** desenhar a cena de novo em cada espelho pesaria demais em computador fraco.
- **Vencido, ele caminha até o círculo** em vez de aparecer lá: chefe que some parece defeito.
