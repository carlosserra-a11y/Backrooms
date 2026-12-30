# PROMPT MESTRE: BACKROOM

> Como usar: abra o Claude Code na pasta deste repositório e envie:
> **"Leia o PROMPT.md e o docs/VISTORIA.md e comece a Fase 0."**
> Este arquivo é o design completo do jogo. O que mudar no jogo, mude aqui primeiro.

---

## 1. Seu papel

Você é o desenvolvedor principal deste jogo e vai criá-lo junto comigo. Fale comigo em português do Brasil. Trabalhe **uma fase por vez** (seção 15): planeje, implemente, teste, rode no navegador, me mostre capturas de tela, faça commit e push, e **pare para eu jogar antes de começar a próxima fase**.

Antes de escrever código com qualquer biblioteca, confira a documentação atual dela (Context7 ou site oficial) e fixe a versão no `package.json`.

## 2. O jogo em uma frase

Um jogo 3D de **suspense psicológico**, em primeira e terceira pessoa, em que você atravessa andares de estéticas de sonho, um por porta, e precisa descobrir como vencer a entidade de cada um antes que ela te alcance.

- **Título:** BACKROOM (antes "Porta Zero"; o repositório se chama Backrooms). As chaves de save continuam com o nome antigo (`portazero.*`), para ninguém perder o progresso.
- **Sensação principal:** apreensão. "Estou em um lugar bonito e tem alguma coisa errada."
- **Plataforma:** navegador de computador (teclado + mouse e controle) e de celular (toque), com instalação como app.
- **Duração:** 8 a 12 minutos por andar, cerca de 2 horas no total
- **Público:** 16+
- **Idioma:** português do Brasil, com textos separados em arquivo para traduzir depois

### Pilares (use para decidir qualquer dúvida)
1. **Suspense antes de susto.** Sem sangue e sem gore. O medo vem do som, do vazio, da espera e do que quase se vê. O que aparece de surpresa são os **vultos**: quase sempre lentos e meio escondidos, sem ataque, com volume moderado e que podem ser desligados.
2. **Bonito e errado.** Cada andar é um lugar que dá vontade de fotografar, com um detalhe que não deveria existir.
3. **Cada andar ensina uma regra nova.** A entidade de cada um é vencida de um jeito diferente.
4. **Fácil de vencer, difícil de relaxar.** Nenhuma entidade exige reflexo preciso. Exige atenção.

### Fora do escopo da versão 1
Multijogador com mais de 2 pessoas, combate com armas, inventário complexo, mundo aberto, microtransações.

## 3. A história (contada sem textão)

Você é um cientista de traje de proteção e acorda em uma sala amarela e vazia. Há **uma única porta**, comum. Atrás de cada porta existe um andar, e acima de todos eles existe **o Olho**, que observa. Os andares são lembranças embaralhadas de alguém. No fim, descobre-se de quem.

A história aparece só pelo cenário: fotos, desenhos, fitas, telefonemas e **Lembranças** (colecionáveis). Nada de cena longa que trave o jogador.

## 4. Ciclo do jogo

```
Sala Zero → [ Entrar no andar → Explorar em calma → A entidade aparece
              → Achar a Sala dos Fundos e as pistas → Executar o ritual
              → A entidade se desfaz → A porta de saída abre ] → próximo andar
```

A entidade só aparece depois de cerca de 90 segundos no andar.

### 4.1 Sala Zero (início)
Sala pequena, carpete amarelo, papel de parede amarelado, uma luz fluorescente zumbindo e **uma porta de madeira normal**. Nada mais. Ela ensina a olhar, andar e interagir sem nenhum texto de tutorial além do ícone de interação. Ao abrir a porta, o jogo começa. Atrás dela há um corredor de transição, e o andar 1 é preparado antes de você atravessar a porta (seção 10).

### 4.2 Salas dos Fundos (as pistas)
Em **todo andar** há uma porta amarela escondida que leva a uma **Sala dos Fundos**: uma backroom igual à Sala Zero, um pouco diferente a cada andar.
- A entidade **não entra**. É o respiro do jogo.
- Contém **3 pistas**: o que ela é, o que a enfraquece e como executar o ritual.
- As pistas são visuais (desenho, foto, fita, recado) e vão sozinhas para o **Diário**.
- É o ponto de salvamento do andar (há um telefone vermelho e uma TV de tubo).
- Quem descobrir a solução sem ler as pistas também vence. A pista orienta, nunca bloqueia.

### 4.3 Ser capturado
Se a entidade te alcança (menos de 1,2 m e com linha de visão): a tela escurece em 1,5 s, o som some e você acorda na Sala dos Fundos do andar (ou na entrada, se ainda não a achou). **Nada do progresso se perde.** Ao voltar, há 8 s de carência e a entidade reaparece longe.
Depois de 3 capturas no mesmo andar, o telefone toca com uma dica direta e a entidade fica 15% mais lenta.

### 4.3.1 O dia de cada andar
Cada andar dura no máximo **15 minutos**: 5 de manhã, 5 de tarde e 5 de noite. A luz, o céu e a cor da imagem acompanham, e o relógio fica acima do objetivo na tela.
- Nos **3 últimos minutos** o chefe fica mais rápido e vê e ouve de mais longe, aos poucos. A tela avisa por escrito ("Ele está mais forte").
- Aos 15 minutos ele acha você onde estiver, grita, e o andar **recomeça**. Conquistas já guardadas ficam.
- A hora é salva junto com o andar. Com o chefe vencido, o relógio para. Pausa também para o relógio. Regras em `src/core/dia.ts`.

### 4.4 Vencer
Completado o ritual, a entidade se desfaz, a música fica calma e a porta de saída se abre. Atravessá-la salva o andar como concluído e **leva direto ao próximo**, sem voltar ao menu. Só o último andar pronto termina em uma tela de fim. Andares concluídos podem ser rejogados em **Fases**. O jogo mostra o tempo do andar e guarda o **recorde** de cada um.

## 5. Sistema de tensão (o coração do jogo)

Um único valor, `medo`, de 0 a 1, controla música, câmera, respiração e tela.

- Calculado pela **distância do caminho** até a entidade (pela malha de navegação, não em linha reta, para não disparar através de paredes).
- `medo = 1` a 4 m ou menos; `medo = 0` a 30 m ou mais.
- Sobe rápido (cerca de 0,6 s) e desce devagar (cerca de 2,5 s), sem oscilar.
- Na Sala dos Fundos, cai a zero.

| medo | Música | Personagem e tela |
|---|---|---|
| 0 a 0,25 | Só a camada base, baixa | Calmo |
| 0,25 a 0,5 | Volume sobe; entra a camada de pulso | Batimento leve; a etiqueta de pano do traje treme |
| 0,5 a 0,75 | Mais alta; entra a distorção | Respiração audível; campo de visão +4°; cores saturam; leve aberração cromática |
| 0,75 a 1 | No máximo (com limitador, sem estourar) | **Eufórico:** coração disparado, mãos e câmera tremem de leve, visão em túnel, 8% mais rápido, legenda de respiração ofegante |

Cada entidade tem uma **assinatura de som 3D** própria, ouvida antes de ser vista, para o jogador saber de onde ela vem.

Referência de velocidade: jogador anda a 2,5 m/s e corre a 4,5 m/s (com fôlego de 6 s); a entidade ronda a 1,6 m/s e persegue a 3,45 m/s (na dificuldade Normal). Correndo dá para abrir distância, e a entidade desiste depois de 5 s sem ver nem ouvir o jogador. Onde o chão atrasa o jogador (água, bolinhas), atrasa a entidade na mesma proporção.

### 4.5 Como o chefe caça
- **Encara:** a cabeça acompanha quem joga; o corpo gira com peso, sem virar num estalo.
- **Corta caminho:** mira um pouco à frente de quem corre, não onde a pessoa está.
- **Procura:** ao perder você de vista, revista até 3 cantos por perto antes de desistir.
- **Bote (andares com perseguição comum):** entre 2,4 m e 4,6 m ele se encolhe por 0,5 s, com som e legenda, e se atira por 0,55 s. Depois fica 1 s cansado e só repete após 9 s. Sair para o lado no aviso sempre salva.
- **Dificuldade** (Opções > Jogo, vale na hora): **Tranquilo**, **Normal** e **Pesadelo** mudam velocidade, visão, ouvido e bote. O reforço do fim do dia somado à dificuldade tem teto, para todo andar continuar vencível.

## 6. Música e som

- Cada andar tem **uma música psicodélica original**, em loop sem emenda, com **3 camadas** (base, pulso, distorção) misturadas pelo `medo`.
- Gere a música por código (Web Audio: osciladores, filtros, eco, desafinação lenta) ou use faixas com licença CC0 que eu aprovar. Nunca use música com direitos autorais.
- Sons de ambiente por andar, passos que mudam com o piso, eco por tamanho da sala, abafamento atrás de paredes.
- Volumes separados: geral, música, efeitos, voz.
- O áudio só começa no **primeiro clique ou tecla** (regra dos navegadores): é o toque que sai da abertura.

## 7. Os andares

Cada andar tem um `id` fixo. A ordem fica em uma lista separada.

### Andar 1: Dream Core (`dreamcore`)
- **Visual:** colinas verdes, casinhas pastel repetidas, caminho rosa sinuoso, nuvens rosa volumosas, arco-íris de manhã, estrelas e lua à noite, o Olho no céu (com pálpebras, cílios, íris de fibras e veias), casa rosa de porta vermelha, escada que sobe até um alçapão no céu, cerca branca, placa de PARE sozinha. Árvores crescidas galho por galho (raiz, tronco torto, pernadas, ramos e folhas de verdade, que balançam com o vento), de várias espécies; relva em tufos, musgo e casca com relevo. Um parquinho vazio em que o balanço se mexe só, balões de rosto sorridente que se viram para você, rodas de cogumelos, postes que acendem à noite, pólen de dia e vaga-lumes no escuro.
- **Objetivo na tela:** como nos outros andares, sempre diz o próximo passo e aponta o lugar.
- **Música:** caixinha de música lenta com fita desafinando, 70 BPM.
- **Entidade: O Vizinho.** Alto, com uma casa torta no lugar da cabeça. Rondando, a porta fica encostada e às vezes alguém espia; caçando, ela se abre e sai um rosto de olhos sem pálpebra e sorriso largo demais. Ao ver você ele para, grita e só então corre.
- **Como vencer (atrair e trancar):** achar a única casa com a porta aberta, acender as 3 luzes dela, deixá-lo entrar, sair pela janela e fechar a porta.
- **Aprende-se:** interagir, fugir, ler pistas. A **câmera instantânea** está sobre uma cadeira na entrada, no único caminho, e é impossível seguir sem pegá-la.
- **Casas:** dá para entrar em todas. São nove, além da casa do ritual, cada uma com um tema por dentro (sala, quarto, cozinha, brinquedos, música, estudo), móveis, janelas de vidro, telhado, varanda e jardineiras. As portas abrem e fecham.
- **Esconderijo:** com a porta fechada, o Vizinho não entra. Ele bate três vezes, espera cerca de 9 s e vai embora. Abrir a porta enquanto ele bate é um erro.
- **Recados:** catorze escritos nas paredes, quase todos dentro das casas, ensinam os passos para vencer (`src/floors/dreamcore/recados.ts`). Lidos com o botão de interagir, vão para o Diário, na mesma lista dos desenhos. A Sala dos Fundos com as pistas I, II e III continua: quem não a achar ainda aprende pelos recados.
- **Desenhos:** um desenho de criança por casa conta a história dele. Vão para o Diário; achar os nove revela que a casa acesa era a sua.

### Andar 2: Backroom (`backroom`)
- **Visual:** corredores amarelos sem fim, papel de parede com chevron, carpete úmido, pilares, fluorescentes espalhadas **sem regularidade**, forro a 2,8 m que desce para 2,2 m no centro, móveis gastos dos anos 90, buraco no chão com cadeiras e, embaixo, o mesmo andar repetido, cadeira cravada na parede, monitor de computador antigo com texto verde, telefone vermelho, mezanino com alguém parado lá em cima e forro aberto para um céu com uma porta. Cada setor tem um marco só dele: a plateia de cadeiras (noroeste), a torre de móveis (nordeste) e o buraco (sul). Clima do filme de 2026, sem copiar criatura, marca ou cena (seção 14).
- **Planta:** 24 × 24 quadrados de 2 m (48 × 48 m), em `src/floors/backroom/layout.ts`; a imagem e as regras leem a mesma planta. Chega-se pelo sul. O monitor fica na salinha do centro, com entrada pelo leste. A saída fica no meio da parede norte. O buraco tem guarda-corpo: não se cai nele.
- **Três setores de luz:** noroeste (disjuntor 1), sul (disjuntor 2) e nordeste (disjuntor 3).
- **Música:** zumbido elétrico que vira melodia, 60 BPM.
- **Entidade: O Zumbido.** Magro, curvado e alto demais, com cabos nas costas, sem olhos (só pele esticada) e uma luz no fundo da goela. Ganha corpo onde a luz falha; quando caça, leva a falha com ele: as lâmpadas próximas baixam, sem piscar, e ele não some no meio do caminho. Ao notar você ele para, guincha por cerca de 1 s e corre. Surge longe depois de 90 s, ou antes, se você mexer em um disjuntor.
  - **Presença:** cresce perto de uma lâmpada ruim (até 5 m) enquanto ela falha e cai no resto do tempo, mais rápido sob luz firme. Sem presença ele só vagueia, devagar, sem ver nem ouvir.
  - **Com metade da presença ou mais** ele vê, persegue e pode capturar, mas só depois de 1,2 s existindo: ninguém é pego por algo que acabou de surgir.
  - As falhas são apagões lentos, sempre bem abaixo de 3 por segundo (`luz.ts`).
- **Como vencer (sequência):** ao lado de cada um dos 3 disjuntores há um **relógio parado** (2h10, 5h40 e 9h25). O monitor explica: desligue do mais cedo ao mais tarde. Olhar um relógio de perto já anota a hora no Diário, no monitor, no objetivo e no próprio disjuntor. A ordem é sorteada ao começar o andar, nunca é 1-2-3 e fica no save. Cada acerto apaga um setor.
- **Objetivo na tela:** no canto superior esquerdo, o que fazer agora, com seta e distância até cada lugar. Mostra onde ficam as coisas, nunca qual disjuntor vem primeiro.
- **Luz da câmera:** acende sozinha ao entrar num setor apagado e apaga ao voltar para a luz; também acende ao mirar a câmera. F liga e desliga. Com ela desligada no escuro, a tela lembra a tecla.
  - **Setor apagado é seguro:** ele não entra e não captura lá dentro, e o medo cai.
  - **Ordem errada:** tudo religa, a sequência volta ao começo e ele vai até aquele disjuntor. O andar nunca fica impossível de terminar.
  - O terceiro apaga tudo, ele se desfaz, a fechadura elétrica da saída solta e a placa SAÍDA brilha no escuro.
  - Quem já sabe a ordem pode desligar sem ler o monitor nem os relógios.
- **Recados:** doze escritos nas paredes, no caminho, de alguém que passou por ali. Apontam o monitor, a porta amarela, os relógios, a passagem para cada disjuntor, o telefone e o perigo das lâmpadas que falham. Os lidos vão para o Diário, junto com as horas dos relógios.
- **Sala dos Fundos:** porta amarela no canto sudoeste, com as 3 pistas e a TV que salva.
- **Telefone vermelho:** no canto sudoeste do andar. A dica muda conforme o que falta. Na terceira captura ele toca, passa a dizer o próximo disjuntor e O Zumbido fica 15% mais lento.
- **Lembrança:** a etiqueta de preço de uma loja de móveis, no canto sudeste.
- **O Olho:** está no céu, acima do buraco. Só a câmera o enxerga: chegue perto do buraco e fotografe para cima. O Zumbido também aparece em foto, se estiver existindo na hora.

### Andar 3: Pool Room (`poolroom`)
- **Visual:** azulejos brancos com uma faixa azul, água verde-azulada com reflexo dançando no teto e nas paredes, arcos fundos, escada em espiral que sobe para um buraco preto, escorregadores rosa e azul, boias, quedas-d'água que entram pela parede e nunca enchem a piscina, vestiário com um armário faltando na contagem. A oeste e a leste, dois jardins aquáticos onde é sempre noite: estrelas, lua, vitórias-régias e cogumelos gigantes acesos.
- **Salão da escada branca (sul):** escada em caracol de degraus soltos em volta de uma coluna, dentro da água turquesa, com uma claraboia redonda acesa por cima e um vão preto na parede do fundo.
- **Salão de colunas (oeste):** colunas grossas de azulejo saindo da água verde-escura, vãos de luz no teto e uma faixa seca com falhas de 2 m, que se vencem pulando.
- **Túneis de anéis:** dois túneis redondos de azulejo, com água verde, ligam a escada branca às alas.
- **Tobogãs (leste):** uma plataforma com escada e dois tobogãs em que se desce sentado. A queda na água faz barulho.
- **Bolinhas:** a cada 26 s um de três canos amarelos cospe 80 bolinhas coloridas, que espirram, boiam e somem.
- **Altura de verdade:** o jogador desce 40 cm na água rasa. O tanque tem rampa ao sul, fundo a 1,7 m e uma escada que sobe até a saída; uma mureta deixa entrar só pelo meio.
- **Música:** pads aquáticos e gotas em eco, 66 BPM.
- **Entidade: O Banhista.** Afogado antigo de maiô listrado, boia de criança na cintura, cabelo na cara, olhos de leite e boca caída. É cego e segue o barulho. Rondando, só aparecem as costas e o cabelo; ao ouvir você ele se levanta, urra e a piscina inteira cai a meia-luz, sem piscar e sem ficar preta.
- **Como vencer (silêncio e nível da água):** andar sem correr, abrir 3 válvulas de dreno e esvaziar o tanque onde ele está. Boias servem de isca: jogue uma e ele vai atrás.
- **Planta:** 34 × 28 quadrados de 2 m. Chega-se pelo meio; dois drenos ficam a noroeste e a nordeste, depois da água rasa, e o terceiro ao sul, no alto da escada branca, aonde O Banhista não alcança. A saída fica atrás do tanque, ao norte: só se chega nela com o tanque seco.
- **Barulho:** correndo na água ele ouve a 22 m; andando, a 7 m; correndo no seco, a 9 m; cair na água, 22 m. Agachado não faz barulho. Na água anda-se 30% mais devagar.
- **Drenos:** cada um seca uma parte da água (oeste, leste e sul) e ali fica seguro, mas o ronco do ralo chama O Banhista. Com os três abertos o tanque esvazia e ele para.
- **Boias:** leva-se uma por vez, das quatro pilhas. Jogada na água, prende a atenção dele por 12 s.
- **Recados:** dezessete nas paredes, no caminho: os três drenos, a escada branca, os túneis, os vãos, os tobogãs, como não ser ouvido, a boia, a porta amarela, o telefone e a saída. Cada dreno tem placa com nome, seta e símbolo.
- **O Olho:** fica na água do tanque. Só a câmera o enxerga.

### Andar 4: Liminal Space (`liminal`)
- **Visual:** shopping fechado com teto pintado de céu e piso encerado que reflete, escada rolante que sobe até a tinta, uma única loja acesa, cidade em miniatura dentro de um prédio vista por uma janela, vagão de trem parado acima das nuvens, parquinho interno quase apagado, cama no meio do campo, porta preta sozinha no gramado, escada para uma porta no alto de um muro.
- **Música:** música de elevador desacelerada com muito eco, 72 BPM.
- **Entidade: O Passageiro.** Sobretudo, chapéu e mala de rodinhas; o rosto é liso e se abre em pé, do queixo à testa. Só se move quando ninguém está olhando: vale o que aparece na tela, na 1ª e na 3ª pessoa. Olhado, não mexe um dedo e não faz som. Andando, ouve-se a mala. Chega 90 s depois de você.
- **Como vencer (olhar e fotografar):** fotografá-lo de 3 lados diferentes (ao menos 60° entre as fotos). Para dar a volta você passa por pilares e paredes que o escondem, e é aí que ele se move. Sem limite de fotos. O lado é medido no mundo, não em relação a ele. Na terceira foto o terno cai vazio e a porta preta do gramado abre.
- **Queda de luz:** depois de cada foto boa as luzes caem por menos de 2 s e ele muda de lugar, nunca à vista nem a menos de 13 m. Encará-lo por 11 s sem parar cansa as lâmpadas: elas avisam por 1,6 s, caem por 1 s e ele anda. Fica uma penumbra, nunca tela preta.
- **Planta:** 34 × 28 quadrados de 2 m. Chega-se pelo sul; átrio no meio, gramado ao norte, estação a leste, parquinho a oeste e a loja acesa ao lado da entrada, com o telefone vermelho. A porta amarela fica no alto da escada do muro, aonde ele não sobe.
- **Ajudas:** a linha do objetivo diz se o lado é novo ou para que lado dar a volta; dois mapas do shopping mostram onde você e ele estão; dezesseis recados nas paredes.
- **O Olho:** pintado numa nuvem do teto do átrio. Só a câmera o enxerga.

### Andar 5: Kid Core (`kidcore`)
- **Visual:** salão de festa abandonado com mesa posta e bolo, piscina de bolinhas, piso xadrez de vinil gasto, arcos em tons pastel, balões num escritório vazio, brinquedão com escorregador, sala de giz, bichinhos pintados e descascando na parede, um setor com a luz queimada.
- **Música:** brinquedo musical rápido que vai perdendo a pilha, 100 BPM.
- **Entidade: O Animador.** Mascote de festa de quase 2,7 m, todo de balões torcidos, com o sorriso riscado a caneta. Fica parado na cabeceira da mesa desde antes de você; 90 s depois da chegada (ou no primeiro estouro) levanta. Com raiva, o látex estica e aparece o rosto de quem empurra por dentro.
- **Como vencer (cores em ordem):** cinco pedaços dele estão em balões presos pelo cenário. Estoure-os na ordem do desenho da criança, na sala de giz, sem encostar nele. A cada balão certo a parte daquela cor murcha e ele se contorce por 4 s; depois vem ver o barulho. Errou a ordem, o balão se enche de novo em 5 s e o barulho o chama. No quinto, ele esvazia até sobrar a pele e a porta de giz do salão abre. A ordem e os lugares são sorteados a cada partida. **Cada cor tem também um símbolo** (vermelho estrela, amarelo sol, azul lua, verde flor, roxo coração), para daltônicos.
- **Esconder-se:** agachado dentro das bolinhas ele não acha você (a não ser a menos de 2 m); no alto do brinquedão ele não sobe. As bolinhas atrasam os dois.
- **Planta:** 30 × 26 quadrados de 2 m. Chega-se pelo sul; salão no meio, piscina ao norte, escritório a noroeste (com a porta amarela), sala de giz a leste, setor apagado a nordeste e corredor a oeste, com o telefone vermelho.
- **Ajudas:** a linha do objetivo diz a cor, o símbolo e o lugar do balão da vez, com seta e distância; dezesseis recados nas paredes; o telefone dá a próxima dica.
- **Lembrança:** um chapéu de festa com o seu nome, no alto do brinquedão.
- **O Olho:** no lugar do olho da girafa pintada na parede da piscina. Só a câmera o enxerga.

### Andar 6: Nostalgia Core (`nostalgia`)
- **Visual:** rua de subúrbio em que todas as casas são a mesma casa, sempre em fim de tarde (a noite é azul, de poste aceso). Dentro da sua: sala com TV de tubo chiando, papel de parede florido, mesa posta para dois, quarto de criança, corredor de retratos sem rosto e garagem. Quintal com varal, balanço e cadeira de plástico; ônibus escolar parado; avião cruzando o céu.
- **Música:** piano abafado como fita cassete velha, 58 BPM.
- **Entidade: Quem Chama Para o Jantar.** Uma mãe alta demais, de vestido florido e avental, cabelo sobre o rosto e boca que abre além do possível. Começa na pia, de costas. Chama por você com voz distante e quer que você fique.
- **Como vencer (reconstruir a memória):** olhar a foto antiga na parede da sala e pôr 4 objetos (ursinho, rádio, vaso, despertador) nos lugares da foto. Só cabe um na mão; os esconderijos e os lugares são sorteados. A cada objeto certo ela para, lembrando. No quarto, senta-se à mesa e descansa, e a porta da rua abre. Sem violência.
- **Ajudas:** o objetivo aponta a foto, o próximo objeto e o lugar dele; recados nas paredes; telefone vermelho no corredor; porta amarela na garagem.
- **Lembrança:** um aviãozinho de papel. **O Olho:** na janela do sótão, só na foto.

### Andar 7: Surreal Core (`surreal`)
- **Visual:** um campo que termina numa **moldura dourada** do tamanho de um muro. Céu azul-violeta, sol rente ao chão, sombras compridas e muito vazio. Casa isolada de telhado alto demais, a mesma casa de cabeça para baixo no céu, olho do tamanho do horizonte que acompanha você, galhos brancos secos, portas e pedras flutuando, cadeiras do tamanho de casas, relógio mole, escadas que sobem para nada, caminho de xadrez que se solta do chão. Dentro da casa: móveis no teto e lustre no chão, sala de nuvens e parede coberta de olhos que piscam e seguem você.
- **Música:** vozes sintéticas e instrumentos tocados ao contrário, 63 BPM.
- **Entidade: O Olho que Caminha.** Um olho úmido, de pálpebras e cílios, sobre quatro pernas finas de osso com três metros. Dorme em pé atrás da casa, de pálpebra fechada, como um poste. Quando caça, a pupila se abre e tem dentes.
- **O olhar:** desenhado no chão, com beira riscada e ondas (não depende da cor), cortado por paredes e árvores. Quem fica 0,4 s nele é preso por 1,5 s. Enquanto encara ele também para, por 1 s, e depois o olhar descansa 6 s: a distância sempre dá para fugir.
- **Como vencer (luz e espelhos):** a luz entra por uma janela sem parede, a oeste. Girar 3 espelhos, um oitavo de volta por vez, até o raio deitar sobre a seta riscada na pedra. Certo, o espelho trava e o clarão chama o Olho. No terceiro, a luz dá a volta na casa e cai no círculo de pedra: ele se vê, caminha até lá, fecha a pálpebra e se dobra. A porta que flutuava desce e abre.
- **Esconder-se:** agachado embaixo das cadeiras gigantes ele não vê; dentro da casa ele não cabe (mas o olhar entra pelas janelas).
- **Ajudas:** objetivo com seta e distância, telas em cavaletes ao lado de cada espelho, recados na casa, telefone vermelho na sala dos olhos, porta amarela sozinha no campo, a leste.
- **Lembrança:** uma chave com a etiqueta "isto não é uma chave". **O Olho:** atrás da porta que flutua a leste, só na foto.

### Andar 8: Soft Dream Core (`softdream`)
- **Visual:** uma casa de quartos **sem teto** pousada num mar de nuvens. Corredor com um campo de flores azuis no chão, que se abrem para você e se curvam para longe dele. Portas e janelas em arco, papel de parede, nuvem entrando pelas janelas, camas de ferro com alguém coberto (e outras camas soltas no céu), lençóis ao vento, cabanas de lençol, banheiro xadrez, berço do tamanho de um carro com móbile, luas e estrelas penduradas por fios. Rosa de manhã, pêssego à tarde, lilás estrelado à noite: claro demais em qualquer hora.
- **Música:** canção de ninar em coro suave, 54 BPM.
- **Entidade: O Sono.** Uma nuvem do tamanho de um armário, com um rosto de gente no meio, braços compridos dormentes e dezenas de pálpebras fechadas pelo corpo. Dorme no fim do corredor, à vista desde a chegada. **Quanto mais você adormece, mais os olhos dele abrem.**
- **O sono:** ele não agarra. À vista e a menos de 7,5 m, duas pálpebras fecham a tela aos poucos (cerca de 3 s colado nele, 10 s de longe). Fecharam: vale como captura, e ele grita. Uma parede ou um lençol no meio já corta. Longe, passa em 7 s. Ele é mais lento que os outros.
- **Água fria:** as pias do banheiro e a bacia do varal acabam com o sono na hora e protegem por 7 s; depois a água precisa de 16 s para esfriar.
- **Como vencer (tempo):** o relógio de pé do corredor parou numa hora sorteada. Achar os 3 despertadores (cada um num de dois lugares) e girar cada um até essa hora. Certo, ele volta a andar. Os três tocam juntos, o Sono arregala tudo e se desfaz em chuva, e a porta do campo de nuvens abre.
- **Esconder-se:** agachado dentro das cabanas de lençol ele não acha você. As camas dá para pular; ele tem de dar a volta.
- **Ajudas:** objetivo com seta e distância, recados nas paredes, telefone vermelho no quarto do berço, porta amarela no varal.
- **Lembrança:** um dente numa caixinha, no campo de nuvens. **O Olho:** no lugar da lua que escapou do móbile, só na foto.

### Andar 9: Analog Horror (`analog`)
- **Visual:** imagem de fita VHS, corredor vermelho com placa EXIT, estúdio de TV vazio, casa branca à noite, sorrisos acesos no escuro, transmissões de emergência inventadas.
- **Música:** drone de fita magnética, chiado e tons de transmissão, 50 BPM.
- **Entidade: O Locutor.** Aparece nas TVs antes de aparecer no corredor.
- **Como vencer (sintonia):** achar a fita certa, rebobinar e ajustar a antena na frequência da pista até a transmissão dele sair do ar.

### Andar 10: Weed Core (`weedcore`)
- **Visual:** estufa surreal de folhas gigantes, neblina verde, luzes de neon, sofás velhos, luminária de lava, cores que "respiram", cogumelos luminosos.
- **Música:** dub psicodélico lento com grave fundo, 75 BPM.
- **Entidade: O Jardineiro.** Gigante sonolento coberto de plantas, escondido na neblina.
- **Como vencer (vento):** ligar os ventiladores e abrir as claraboias na ordem certa para varrer a neblina. Sem ela, ele murcha.
- **Regra:** é uma viagem visual. O jogo não mostra consumo, preparo nem incentiva o uso de nada.

### Andar 11: Dark Fantasy (`darkfantasy`), chefe final
- **Visual:** castelo em ruínas, abismos, velas, vitrais, raízes, lua enorme com o Olho dentro, uma fileira com as portas de todos os andares.
- **Música:** órgão e coro sintetizado que reúne os temas anteriores, 80 BPM.
- **Entidade: O Porteiro.** O guardião de todas as portas e dono do Olho.
- **Como vencer (3 etapas com o que se aprendeu):** (1) atrair e trancar; (2) fotografar o Olho por espelhos; (3) desligar as luzes na ordem certa. Há salvamento entre as etapas.

### Finais
- **Acordar:** vencer o Porteiro tendo as 11 Lembranças.
- **Ficar:** vencer sem todas. Você passa a ser o novo Porteiro e o jogo volta à Sala Zero.
- **Secreto:** fotografar o Olho nos 11 andares.

Lembranças e fotos perdidas podem ser buscadas depois em **Fases**. Nenhum final apaga o progresso.

## 8. Personagem e câmeras

- Protagonista original: um **cientista de traje de proteção genérico**, sem rosto à mostra e sem logotipo, sigla ou nome, com visor largo e escuro, máscara, luvas e botas de borracha, estojo e cilindro de ar nas costas, de onde pende uma **etiqueta de pano** que treme quando a entidade está perto. A **lanterna** vem no coldre desde o início.
- **Cor do traje:** 10 opções (amarelo, preto, verde, azul, laranja, branco, vermelho, roxo, rosa e cinza; `src/core/traje.ts`), escolhidas na tela **Personagem** do menu. O amarelo é o padrão. A cor tem nome escrito, fica gravada nas opções e não muda nada nas regras.
- **Aparência de chefe:** vencer um andar libera, para sempre naquele arquivo, jogar com o corpo do chefe dele. Escolhe-se na mesma tela Personagem; vale em 3ª pessoa e para o parceiro da dupla. Também não muda as regras.
- **Primeira pessoa** (padrão): altura dos olhos 1,65 m, campo de visão 75° (ajustável de 60° a 100°), mãos visíveis, balanço de cabeça leve (pode desligar).
- **Terceira pessoa:** por cima do ombro, 2,6 m, com braço de mola que nunca atravessa parede; o boneco fica transparente se a câmera encostar nele.
- **Trocar:** tecla V, com transição de 0,25 s, a qualquer momento. Fotos sempre são tiradas em primeira pessoa.
- Giro livre de 360° na horizontal; vertical limitado a 85°.

### Controles
| Ação | Teclado e mouse | Controle |
|---|---|---|
| Andar | W A S D | Analógico esquerdo |
| Olhar | Mouse | Analógico direito |
| Correr | Shift | L3 (até soltar o analógico) ou RB |
| Pular, atravessar janela | Espaço | X |
| Agachar | C | B |
| Interagir | E | A |
| Luz da câmera | F (ou mirar) | Y |
| Câmera instantânea | Botão direito (mirar) + esquerdo | LT + RT |
| Trocar 1ª/3ª pessoa | V | R3 |
| Diário | Tab | Select |
| Pausa | Esc | Start |

Use `event.code` (funciona em ABNT2 e outros teclados). Não use Ctrl para agachar (Ctrl+W fecha a aba). Teclas remapeáveis.

### 8.0 Movimento
- **Peso:** o corpo arranca e freia em cerca de um décimo de segundo, inclina na partida e na curva, e a visão abre um pouco na corrida.
- **Pulo que perdoa:** vale até 0,11 s depois de sair da beirada e pode ser apertado 0,14 s antes de tocar o chão.
- **Atravessar:** diante de janela aberta, balcão ou móvel baixo (até 1,3 m), a tela mostra "[Espaço] Pular a janela" ou "Passar por cima", e o personagem apoia a mão e passa. Só funciona se houver chão livre do outro lado. Cada andar lista o que é pulável em `pulaveis`. No celular o botão de pular acende.
- **Controle de videogame:** no jogo e nos menus (direcional ou analógico anda pelos botões, A confirma, B volta). Desligar no meio do jogo pausa. Código em `src/core/controle.ts`.

### 8.1 Celular (toque)
- **Detecção:** liga sozinho em aparelho cujo ponteiro principal é o dedo (`pointer: coarse`); em Opções > Controles dá para forçar "Sempre" ou "Nunca". `?toque=1` no endereço força, para testar no computador.
- **Joystick flutuante** na metade esquerda da tela (aparece onde o dedo toca; empurrar até a borda corre, para qualquer lado, sem precisar da tela). **Arrastar na metade direita** olha ao redor. Dois dedos funcionam ao mesmo tempo.
- **Botões:** interagir (aparece só quando há o que fazer, com o nome da ação), foto (só com a câmera), lanterna, trocar visão, pular, agachar (liga e desliga; pular também levanta), diário e pausa. Tamanho ajustável de 70% a 150%. Em Opções > Controles > **Lugar dos botões na tela**, cada um é arrastado para onde a pessoa quiser.
- **Correr:** um toque em Correr e o personagem corre para a frente; dá para guiar arrastando a tela **ou pelo joystick**, que continua funcionando. Outro toque, ou puxar o joystick para trás, para. No teclado é a tecla R.
- **Sempre deitado:** com o aparelho em pé, o jogo gira a própria imagem (`src/core/palco.ts`).
- **Tela cheia:** no Android, no primeiro toque. No iPhone o Safari não permite a nenhuma página; ao começar a fase o jogo pede um arrastar que recolhe as barras, e o menu ensina a abrir pelo ícone na Tela de Início, que não tem barra nenhuma (`src/ui/telacheia.ts`).
- **Sensibilidade:** a do dedo na tela é separada da do mouse.
- **Celular fraco:** qualidade **Mínima** (menos pixels, sem sombra, relevo nem brilho), ajuste de **nitidez** e trava opcional de 30 quadros.
- **Desempenho:** celular começa na qualidade média, desenha em no máximo 1,25 pixel por ponto, usa MSAA 2x; o modo automático ainda baixa se passar de lento.
- **Instalável (PWA):** manifesto, ícone original e cache offline depois da primeira visita.

### 8.2 Dois jogadores
Cooperativo, cada um no seu aparelho (celular ou computador). Um cria a sala e recebe um **código de 5 letras**; o outro digita o código ou abre o convite.
- **Ligação:** direta entre os aparelhos (WebRTC), pelo Wi-Fi ou pela internet. Um serviço gratuito só apresenta os dois. **Bluetooth não dá:** o navegador do iPhone não tem, e nos outros ele não liga dois navegadores.
- **Quem criou a sala** escolhe e reinicia o andar. Chegar à saída leva os dois ao próximo.
- **O progresso se soma:** luzes, drenos, balões, fotos e pistas valem para os dois. Portas e disjuntores seguem a mudança mais nova.
- **O chefe é um só** e vai atrás de quem estiver mais perto. Quem é pego acorda na entrada e o chefe fica com o outro. Ninguém é pego em pausa.
- **O dia é um só:** vale o relógio mais adiantado.
- Uma linha na tela mostra para que lado está o parceiro e a quantos metros.
- Se um sai, o outro continua sozinho. O arquivo de quem entrou como convidado não perde o ponto salvo.
- Código em `src/rede/` e `src/app/parceria.ts`; cada andar diz como somar o progresso em `juntar`.

## 9. Interatividade (o algo a mais)

1. **Câmera instantânea:** a foto revela pistas invisíveis, registra o Olho e vai para um álbum.
2. **Telefone vermelho:** toca em momentos de calma com recados estranhos e, se você travar, com dicas.
3. **Diário com desenhos:** guarda pistas, fotos e um mapa rabiscado do que você já viu.
4. **TVs de tubo:** pontos de salvamento que às vezes mostram você de costas.
5. **O Olho:** aparece em cada andar. Quanto mais você olha, mais ele se aproxima (só visual). Ele pisca, a pupila dilata com o medo, e no andar 1 dois olhos menores se abrem a cada luz acesa.
6. **Objetos vivos:** balões, boias, cadeiras, portas e interruptores respondem ao toque.
7. **Portas que batem** ao longe quando você demora.
8. **Lembranças:** 1 escondida por andar, que muda o final.
9. **Modo Foto** e **Modo Pesadelo** (sem Sala dos Fundos segura), liberados depois de zerar.

## 10. Imagem
**Realismo:** cada superfície tem cor, relevo e aspereza próprios (`src/render/superficies.ts`), com cantos escurecidos, umidade e escorridos (`src/render/desgaste.ts`). O reflexo ambiente vem da própria cena (céu ou sala), as luminárias são embutidas no forro, móveis têm quina chanfrada, a grama acompanha a câmera e as copas são feitas de folhas. Sombra de contato sob quem está em pé, acabamento de cor de filme (nitidez, contraste, sombra fria e luz quente). O protagonista usa o traje da cor escolhida e é articulado (quadril, coluna, ombros, cotovelos, joelhos, tornozelos), com passada, corrida, agachar, respiração e piscar suavizados. A pele, o pano e os dentes das entidades têm poros, veias, manchas e umidade calculados ponto a ponto, e os olhos têm íris e veias (`src/render/pele.ts`); no bote, uma luz fria de baixo revela o rosto mesmo no escuro. As entidades têm silhueta de filme de terror, com desenho original: nenhuma copia personagem existente.

- Objetivo: aparência de render de sonho/liminal, com luz macia, névoa, reflexos e cor forte.
- Materiais PBR, poucas luzes dinâmicas (cada uma custa em todos os pixels, mesmo longe), sombras só onde importam.
- Referências visuais de cada andar em `docs/REFERENCIAS.md`.
- Pós-processamento por andar: tabela de cor (LUT), bloom, vinheta, grão, névoa; VHS só no `analog`.
- Água com reflexo e refração no `poolroom`.
- Entidades desenhadas como **silhuetas e formas fortes**, que ficam boas sem precisar de modelo realista.
- **Presets:** Mínimo, Baixo, Médio, Alto, Ultra, com escolha automática no primeiro início.
- **Metas:** 60 fps em 1080p no Alto em uma RX 570 4 GB; 30 fps no Baixo em vídeo integrado.
- **Sem travadas:** o próximo andar é montado e compilado **antes** de o jogador atravessar a porta, e a câmera instantânea tira a foto sem congelar a imagem.
- **Orçamento por andar:** até 300 draw calls, 500 mil triângulos visíveis, 40 MB de download, 3 s de carregamento.
- **Sem travar ao atravessar portas:** o próximo nível é montado em segundo plano, em pedaços pequenos (`src/app/nivel.ts`, `src/core/fatias.ts`), enquanto se joga o atual. A lanterna apagada continua na cena com força zero, para acendê-la não recompilar nada. Se a porta for aberta antes de tudo ficar pronto, aparece "Abrindo a porta…".
- **Qualidade aprendida:** no automático, o jogo baixa a qualidade se passar de lento e lembra o nível por 7 dias, para não travar de novo na próxima vez.

## 11. Menus, conforto e segurança

- **Bote na captura:** o chefe encosta o rosto na câmera por cerca de 1 s antes de tudo escurecer. Some com a opção de sustos desligada; não treme com "reduzir flashes".
- **Abertura:** o nome do jogo sob uma lâmpada que acende, o aviso de fotossensibilidade e "Aperte qualquer tecla" ("Toque para entrar"). Qualquer tecla, toque ou botão entra; convite de dupla pula direto. Ao fundo, a vila de noite: céu de pesadelo, o Olho, e o Vizinho que aparece cada vez mais perto a cada piscada de escuro. Toca uma música psicodélica de terror original (caixinha quebrada, coração, lamento).
- **Personagem:** tela para escolher a cor do traje ou a aparência de um chefe já vencido, com o boneco à vista.
- **Galeria:** mostra o seu personagem e as 11 entidades em 3D, se mexendo.
- **Menu:** o cartão **Continuar** mostra a foto da fase, o nome, o que falta, o tempo jogado e um degrau por andar jogável. Abaixo: Jogar, Fases, Jogar em dupla, Personagem, Galeria, Opções, Créditos.
- **Fases:** um cartão por andar, com foto, frase, situação (vencida, continuar, em breve) e recorde.
- **Espera entre andares:** foto da próxima fase, nome e uma dica, nunca tela preta. Ao chegar, o nome do andar aparece por alguns segundos.
- **Fotos das fases:** tiradas do próprio jogo, em `public/andares/`. Mudou o visual de um andar, refaça a foto.
- **Antes de entrar:** escolher a visão (1ª ou 3ª pessoa, gravada nas opções) e um dos **3 arquivos de save**, com andar, luzes, desenhos e tempo jogado. Apagar pede confirmação.
- **Opções** em cinco abas, cada item com uma linha de explicação: Jogo (dificuldade, visão, sustos), Vídeo (qualidade, nitidez, trava de 30 quadros, campo de visão), Áudio, Controles (botões na tela, tamanho e lugar deles, sensibilidade do dedo e do mouse) e Conforto. "Voltar esta aba ao padrão" e "Tela cheia" ficam embaixo.
- **Aviso de fotossensibilidade** na abertura e opção **Reduzir flashes e distorção**.
- Opções de conforto: tremor de câmera, balanço de cabeça, efeitos psicodélicos (0 a 100%), sensibilidade, inverter Y, campo de visão.
- Legendas para falas e sons importantes, com a direção ("respiração à esquerda").
- Nenhum enigma depende só de cor ou só de som.
- Pausa de verdade: congela jogo, som e cronômetros.

### 11.1 Vultos
Em qualquer ambiente, a cada 14 a 30 s mais ou menos, uma silhueta aparece por perto. Há três jeitos:
- **Atrás de algo:** sai devagar de trás de uma árvore ou de um pilar, olha e se esconde. Não faz barulho nem tem legenda: quem viu, viu.
- **Pela porta:** uma porta se entreabre, ele espia e ela fecha, com um rangido e a legenda "uma porta range".
- **Passando:** cruza a vista em menos de um segundo, com um sopro e a legenda "um vulto passa". Este virou **raro**: cerca de 1 em cada 7, ou quando não há onde se esconder por perto (como na Sala Zero).

Quem espia mostra a maior parte do rosto, e as portas usadas ficam a no máximo 24 m, para dar para ver. Os lentos duram de 5 a 9 s e se recolhem depressa se você chega a menos de 5 m. No andar 2 eles só usam os pilares.

O vulto nunca ataca, não colide, não muda o jogo, não surge durante perseguição e pode ser desligado em Opções > Jogo. As portas que ele abre são só imagem: não mudam a porta de verdade. A animação do menu também para com "Reduzir flashes".

## 12. Tecnologia

- **TypeScript + Vite + Three.js** (WebGL2)
- Colisão própria no plano do chão (círculo contra caixas), em passo fixo. Sem motor de física: pulo, queda e travessia são contas próprias em `src/player/jogador.ts`.
- **Imagem:** `src/render/revelacao.ts` faz cena → brilho das lâmpadas → sombra de contato → cor de filme → medo. A resolução cai aos poucos antes de baixar de nível, e volta se sobrar folga. As sombras são refeitas a cada dois quadros.
- **Superfícies:** `src/render/detalhe.ts` dá às paredes grão de perto e manchas grandes que não se repetem.
- Caminho das entidades por grade + A* com suavização.
- Efeitos de tela com o `EffectComposer` do próprio Three.js (bloom + um shader do medo), com MSAA 4x.
- Cenário fixo juntado em poucas malhas por acabamento (`src/render/obra.ts`); céu e olhos desenhados por shader.
- **Web Audio** para música em camadas e som 3D, tudo sintetizado.
- **Vitest** para a lógica; teste no navegador pela API de depuração (só em desenvolvimento). Playwright entra junto com a publicação.
- Imagens e modelos gerados por código. Arquivos glTF/KTX2 só se um andar precisar.
- Publicação em GitHub Pages (configure `base` do Vite para `/Backrooms/`)

Sem servidor na versão 1. O salvamento fica no navegador.

## 13. Arquitetura (para os próximos andares entrarem fácil)

```
src/
  core/        laço do jogo, estados, entrada, salvamento, eventos
  player/      movimento, câmeras, interação, câmera instantânea
  fear/        cálculo do medo e efeitos ligados a ele
  audio/       música em camadas, som 3D
  entity/      máquina de estados e navegação comuns a todas
  floors/
    registry.ts            ordem dos andares
    dreamcore/             cenário, entidade, pistas, ritual, música
    backroom/ ...
  ui/          menus, diário, legendas
public/assets/             um subdiretório por andar
```

Regras:
- **Um andar novo = uma pasta nova + uma linha no registro.** Nada no núcleo pode citar um andar pelo nome.
- Cada andar implementa a mesma interface: `carregar()`, `atualizar(dt)`, `estaResolvido()`, `salvarEstado()`, `restaurar(estado)`, `descartar()`.
- Estados do jogo em máquina de estados: `menu → carregando → explorando → caçado → capturado → resolvido → transição`.
- Estados da entidade: `ausente → rondando → desconfiada → perseguindo → desistindo → vencida`.
- Salvamento com número de versão, migração, cópia de reserva e `id` do andar (nunca o número).
- Valores de ajuste (velocidades, distâncias, tempos) em arquivos de configuração, sem números soltos no código.

## 14. Arte, som e direitos

- Tudo original ou com licença livre (CC0 de preferência). Registre cada arquivo em `CREDITS.md` com a fonte e a licença.
- As imagens de referência são só inspiração: não copie nem publique. Não recrie criaturas, logotipos ou cenas de filmes, jogos ou canais existentes.

## 15. Fases

| Fase | Entrega | Pronto quando |
|---|---|---|
| 0 | Projeto, renderização, movimento, colisão, câmeras 1ª/3ª, opções básicas | Ando em uma sala de teste a 60 fps e troco de câmera |
| 1 | Menu, Sala Zero, porta, corredor de transição, salvamento | Começo o jogo e atravesso a porta sem tela de carregamento |
| 2 | **Andar 1 completo**: entidade, medo, música, Sala dos Fundos, pistas, diário, câmera instantânea | Jogo do começo ao fim sem erro e **sinto apreensão** |
| 3 | Andares 2 e 3 | Os dois terminam, com salvamento |
| 4 | Andares 4, 5 e 6. **Prontos**; o 6 aguarda o teste do dono | Idem |
| 5 | Andares 7, 8 e 9. **Em andamento:** 7 e 8 feitos; o 8 aguarda o teste do dono | Idem |
| 6 | Andares 10 e 11, finais | Jogo inteiro do começo ao fim |
| 7 | Controle, acessibilidade, presets, desempenho, polimento | Passa toda a docs/VISTORIA.md |
| 8 | Publicação e página do jogo | Link público funcionando |

A **Fase 2 é a prova do jogo**: não faça o andar 2 enquanto o andar 1 não estiver gostoso de jogar.

## 16. Definição de pronto (toda fase)

1. `npm run build` e `npm test` sem erros.
2. Teste no navegador: abre, inicia, joga o trecho, sem erros no console.
3. Um teste automático resolve cada andar existente do começo ao fim (por uma API de depuração que não vai para a versão publicada).
4. Itens da `docs/VISTORIA.md` relacionados à fase conferidos.
5. Capturas de tela para eu aprovar o visual.
6. Commit e push com mensagem clara.

## 17. Como trabalhar comigo

- Se uma decisão mudar o que o jogo é, pergunte. O resto, decida e me diga em uma linha.
- Se algo deste documento ficar ruim na prática, diga e proponha a troca.
- Não diga que testou o que não testou.
