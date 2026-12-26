# Backroom

Jogo 3D de suspense psicológico, em primeira e terceira pessoa. Cada porta leva a um andar de uma estética diferente, com uma entidade que só é vencida descobrindo a regra dela.

**Jogar agora:** https://carlosserra-a11y.github.io/Backrooms/ (computador com teclado e mouse, ou celular com toque)

**Situação:** Sala Zero e andares 1 (Dream Core), 2 (Backroom), 3 (Pool Room) e 4 (Liminal Space) jogáveis. Os andares 5 a 11 ainda não existem, mas suas entidades já podem ser vistas na **Galeria** do menu.

No andar 1 dá para entrar em todas as casas, se esconder atrás de uma porta fechada e juntar os nove desenhos. O jogo abre direto no menu, que tem a cor do traje do personagem (10 opções), escolha de 1ª ou 3ª pessoa, três arquivos de save, galeria e configurações. Vultos aparecem de vez em quando (dá para desligar em Opções > Conforto).

## Jogar no celular
Abra o link no Chrome ou no Safari, toque em **Jogar** e jogue com o joystick (esquerda) e arrastando na direita para olhar. O jogo tenta ficar em tela cheia e deitado. Para instalar como app: menu do navegador > *Adicionar à tela inicial*. Depois da primeira visita ele abre mesmo sem internet. Os botões e o tamanho deles ficam em Opções > Controles.

## Jogar no computador
Precisa do [Node.js](https://nodejs.org) (testado na versão 24).

```powershell
npm install
```

```powershell
npm run dev
```

Abra o endereço que aparecer no terminal (`http://localhost:5199`).

| Ação | Tecla |
|---|---|
| Andar / correr / pular / agachar | W A S D / Shift / Espaço / C |
| Olhar | Mouse (ou setas ← →) |
| Interagir | E |
| Câmera instantânea | Segurar botão direito e clicar |
| Lanterna / trocar 1ª e 3ª pessoa | F / V |
| Diário / pausa | Tab / Esc |

Testes: `npm test`. Versão final: `npm run build`.

## Andares
1. Dream Core
2. Backroom
3. Pool Room
4. Liminal Space
5. Kid Core
6. Nostalgia Core
7. Surreal Core
8. Soft Dream Core
9. Analog Horror
10. Weed Core
11. Dark Fantasy

Novos andares entram nas atualizações.

## Documentos
- [PROMPT.md](PROMPT.md): prompt mestre com o design completo
- [docs/VISTORIA.md](docs/VISTORIA.md): bugs possíveis e como evitar
- [docs/DECISOES.md](docs/DECISOES.md): escolhas para conferir

- [CREDITS.md](CREDITS.md): origem de imagens, sons e bibliotecas
