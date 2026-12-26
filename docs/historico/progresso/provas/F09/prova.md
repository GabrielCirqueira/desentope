# F09 Barraca: antes e depois

## O que mudou

- A barraca foi refeita com a tela `Barraca` do design: à esquerda as 8 ferramentas e Força, Velocidade e Mochila; à direita o escolhido, com imagem, para que serve, nível, antes e depois, próximo marco e botão (`src/ui/screens/shop.ts`, `shop-items.ts`, `shop-detail.ts`).
- Os números saem das mesmas contas que o jogo usa.
- Clique, setas e controle escolhem; apertar o já escolhido leva ao botão.

## O que vi

1. `1-ferramenta-com-nivel`: Rastelo, "Nível 3 de 10", "16 folhas → 18 folhas", o marco do nível 5 e "Melhorar $412".
2. `2-ferramenta-que-falta`: Machado apagado, "Você ainda não tem" e "Comprar $3.000".
3. `3-melhoria-comum`: Mochila, "68 peças → 85 peças", "Melhorar $916".
4. `4-sem-dinheiro`: com $90, o Gancho mostra "Falta $9.032" num botão escuro; os artigos que não dá para pagar ficam brancos ou bege.

Comparei com a tela do design: as duas colunas, o título, o dinheiro, o botão Fechar, as cores dos quadradinhos e o painel azul batem. A diferença é a grade de ferramentas, com 4 por linha em vez de 3, porque agora são 8.

Comprei o machado na foto 2: foi para a mão na hora, a loja ainda estava aberta aos 0,7 s e já fechada aos 0,9 s.
