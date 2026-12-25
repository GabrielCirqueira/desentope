# F40: Área 8 presa no começo

## O que mudou
A regra da D8 já estava no jogo (F07: o concreto só libera com 4 áreas limpas, e a mira diz quantas faltam). Mudou o robô: ele agora compra as ferramentas com o dinheiro que junta, em uma ordem dada, deixa para depois o que ainda não consegue (sem ferramenta, preso, ou duro demais) e solta o botão entre um lançamento e outro do gancho.

## O que vi
`saida.txt`, de `scripts/ordens.ts`, semente 1: as cinco ordens de compra terminam a praça, em 2h24, 2h26, 2h40, 2h27 e 2h27. A rota `expensive` leva 1h43m, acima do mínimo de 1h40. As ordens comprando tudo passam da faixa de 2h20 do D1; o ritmo é o próximo item.
