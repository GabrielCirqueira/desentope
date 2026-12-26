# regras
O que acontece no jogo. Recebe o que a pessoa quer fazer, muda o estado e avisa o que aconteceu.

- **Entra:** limpar, vender, comprar, consertar, andar.
- **Não entra:** Three.js, HTML, relógio do computador e sorteio próprio. Tempo e semente chegam por parâmetro, para a partida poder se repetir igual.
- **Pode usar:** `configuracao`.

Exemplo: `comercio/venda.ts` soma o dinheiro e avisa `vendido`. Quem toca a moeda é `som`. Comece por `partida/passo.ts`, a lista do que roda em cada passo.
