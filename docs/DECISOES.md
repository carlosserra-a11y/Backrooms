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
Título provisório "Porta Zero", o Olho como personagem, câmera instantânea, telefone vermelho, diário, Lembranças, três finais, as entidades e a forma de vencer cada uma.

## Na construção do andar 1
- **Sem Rapier, recast e pmndrs:** colisão, caminho e efeitos ficaram em código próprio e pequeno, mais fácil de testar. Se um andar futuro precisar de física de verdade, revemos.
- **O Vizinho espera 15 s dentro da casa** antes de sair, e enquanto vai atrás da isca só muda para perseguição se você passar a menos de 3 m. Sem isso, a armadilha ficava difícil demais. Os números estão em `src/core/config.ts`.

## Pontos de atenção
- **Publicação:** no plano gratuito, o GitHub Pages exige repositório público. Se ele for privado, publicamos pela Vercel.
- **Nome:** "Backrooms" é usado por muitos jogos e por um filme da A24. Como nome do repositório não atrapalha; como título publicado, um nome próprio é mais seguro.
- **Weed Core:** tema ligado a maconha pode subir a classificação indicativa e restringir lojas e anúncios. O andar foi desenhado como viagem visual, sem mostrar consumo.
- **Personagens:** é a parte mais difícil de deixar bonita só com código. Por isso as entidades são silhuetas fortes.
