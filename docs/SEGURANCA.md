# Segurança do Backroom

Escrito para o dono do jogo, sem termos difíceis. Conferência de 25/12/2026, lendo o código no computador. Nada foi testado contra o site publicado.

## Resumo
O jogo é uma página parada: não tem servidor, conta, senha nem banco de dados. Por isso quase não há o que invadir. O bem mais valioso é o **progresso do jogador**, guardado no navegador dele. Não achei nenhum risco alto.

## O que foi conferido
- **Privacidade:** o código do jogo não coleta nem envia nada. Não há anúncios, contador de visitas nem arquivos vindos de outros sites. As fotos do jogo ficam só na memória e somem ao fechar. O GitHub, que hospeda a página, pode registrar acessos por conta própria, como qualquer hospedagem.
- **Permissões:** não pede câmera, microfone, localização nem avisos. Usa só tela cheia, tela deitada, captura do mouse e som.
- **Textos na tela:** entram sempre como texto, nunca como código.
- **Endereço da página:** aceita `?toque=1` (botões de celular), `?iphone=1` (teste) e `?sala=` (convite; só passam letras e números do código).
- **Ferramentas de teste:** não aparecem na versão montada que estava na pasta `dist`.
- **Senhas e dados pessoais:** a busca por padrões conhecidos não achou nada nos arquivos nem no histórico. O e-mail dos envios é o endereço anônimo do GitHub.
- **Peças de terceiros:** `npm audit` não apontou falha conhecida. As versões estão travadas em `package-lock.json`.

## Modo de dois jogadores (27/12/2026)
- **Só liga quando alguém cria ou entra numa sala.** Quem joga sozinho não fala com ninguém.
- **O que sai do aparelho:** um código ao acaso, a cor do traje, a posição no andar e o progresso daquele andar. Nenhum nome, e-mail ou conta.
- **Terceiros:** o PeerServer (gratuito, de outra equipe) apresenta os aparelhos, e um servidor do Google informa o endereço de rede. Os dois, e o outro jogador, ficam sabendo o endereço de internet (IP) de quem entra. Jogue só com quem você conhece.
- **Depois de ligados,** o jogo vai direto de um aparelho para o outro, criptografado pelo navegador.
- **Tudo que chega é conferido:** tamanho, tipo e limites (`src/rede/`). Mensagens inventadas não estragam o andar nem o arquivo salvo; há teste para isso.
- **O que sobra:** se o serviço gratuito sair do ar, o modo em dupla para até voltar; jogar sozinho não muda. Um parceiro com o jogo adulterado pode trapacear naquela partida.

## Riscos
| Gravidade | Risco | Situação |
|---|---|---|
| Alta | Nenhum encontrado | |
| Média | Save estragado, ou de uma versão mais nova, era apagado sem cópia | Corrigido |
| Média | Com duas abas abertas, a mais antiga apagava as conquistas da outra | Corrigido |
| Média | Uma página de erro do site podia virar a versão "sem internet" | Corrigido em `public/sw.js` |
| Baixa | Save adulterado podia mostrar valores absurdos ou causar erro | Corrigido |
| Baixa | Uma falha ao gravar deixava o aviso de "sem save" preso | Corrigido |
| Baixa | O modo sem internet apaga o cache de outros jogos seus no mesmo endereço `github.io` | Corrigido em `public/sw.js` |
| Baixa | A página não tem uma lista do que pode carregar (chamada CSP) | Corrigido em `index.html` |

## O que mudou no save
- Tudo que é lido passa por limites de tamanho, tipo e quantidade.
- O que está estragado fica guardado à parte antes de ser substituído. Ainda não há botão para recuperar: precisa de um programador.
- Se faltar espaço, o jogo avisa, segue na memória e volta a gravar quando der. As cópias estragadas são as primeiras a sair.
- As conquistas de duas abas se somam. O ponto do andar é o da aba que gravou por último.
- Os saves atuais continuam valendo.

## O que sobra
- **O jogador pode trapacear.** O save é dele e está no navegador dele. Sem ranking, isso não prejudica ninguém.
- **Limpar os dados do navegador apaga o progresso.**
- **Endereço dividido:** todos os seus projetos em `carlosserra-a11y.github.io` enxergam o mesmo armazenamento. Não publique ali código em que você não confia. Um domínio só do jogo resolveria, mas os saves não iriam junto sozinhos.
- **Se uma aba apagar um arquivo e outra ainda estiver jogando nele,** a outra grava de novo.
- **Sua conta do GitHub é a chave de tudo:** quem entrar nela troca o jogo. Ligue a verificação em duas etapas.

## Precisamos de um servidor?
**Hoje, não.** Jogar, salvar, tirar fotos e jogar sem internet funcionam sem ele. Um servidor agora só traria custo e risco.

Passaria a precisar para:

| Recurso | O que exige | Custo de segurança |
|---|---|---|
| Save na nuvem | Conta ou código secreto, banco de dados, cópias | Médio: proteger login e dados pessoais, cumprir a LGPD, permitir apagar a conta |
| Ranking | Servidor que recebe e confere resultados | Médio: o navegador pode mentir, então é preciso conferir, limitar envios e moderar nomes |
| Multijogador com desconhecidos ou muita gente | Servidor ligado o tempo todo, que decide o que é verdade | Alto: trapaça, ataques para derrubar, abuso entre jogadores e manutenção constante |

Um meio-termo sem servidor é um botão para **baixar o save em arquivo e carregar em outro aparelho**. A leitura já confere os dados, então o risco é baixo.
