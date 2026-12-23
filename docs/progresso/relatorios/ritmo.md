# Ritmo da partida inteira (tópico 32)

Data: 23/12/2026. Fonte: jogador automático (`npm run balance`), já com o dinheiro dos raros.
**Nenhuma partida de pessoa foi medida.**

## Antes e depois

| | Antes | Depois |
|---|---|---|
| Quem compra bem, total | 1h52 | 1h41 |
| Quem compra ao acaso, total (semente 1) | 2h14 | 1h56 |
| Compras na última meia hora, compra bem | menos de 9 | 11 |
| Primeira compra | 1m17 | 1m17 |
| Maior espera, compra bem | 7m57 | 6m01 |

## O que mudou

Só os preços das melhorias (`src/config/upgrades.ts`). O valor das camadas ficou igual.

| Melhoria | Preço do 1º nível | Aumento por nível |
|---|---|---|
| Força | 16 → 16 | 1,9 → 1,84 |
| Velocidade | 26 → 35 | 2,4 → 2,28 |
| Mochila | 19 → 26 | 2,05 → 1,95 |
| Preço de venda | 40 → 54 | 2,4 → 2,28 |
| Botas | 48 → 65 | 3,2 → 3,04 |

## Motivo

A reta final ficava vazia. Aumento menor por nível espalha as compras até o fim; o primeiro
nível mais caro impede que o começo fique rápido demais. A Força manteve o preço inicial para
a primeira compra continuar saindo cedo.

## Em 100 sorteios de quem compra ao acaso

Medido antes de fechar os números: a mediana é de 9 compras na última meia hora e o pior caso,
6. O total vai de 1h53 a 2h10, com mediana de 2h01. O limite de 9 compras do teste vale para
quem compra bem e para a semente 1, não para todo sorteio.

## O que falta

- Medir partidas de pessoas e descobrir quanto são mais lentas que o robô. Com 15% a mais, quem
  compra bem terminaria em cerca de 1h56; com 30%, em 2h12.
- O total de quem compra bem (1h41) ficou perto do limite de baixo (1h40), contando que uma
  pessoa é mais lenta que o robô.
