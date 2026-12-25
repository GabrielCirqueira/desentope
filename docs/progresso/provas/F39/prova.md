# F39: O robô termina tudo

## O que mudou
O que o robô deixava para trás, o motivo e onde corrigi:

| O que faltou | Motivo | Onde corrigi |
|---|---|---|
| Loja 7 da praça | nada voltava à praça depois do final | robô: uma última volta nas três regiões |
| Barracas 5 a 7 da feira | o robô desistia para sempre depois de uma tentativa presa | robô: tenta os quatro lados e tenta de novo na última volta |
| Muda `tree-7` e um brinquedo do parque | preso: a barraca e a caçamba ficavam com o E (travaria uma pessoa também) | jogo: o conserto pronto e mais perto vence a estação |
| Cidade 100% mesmo com tudo feito | o jogo só media no instante em que a última região ficava limpa | jogo: mede também depois, com fogos e troféu |

A conta da Cidade 100% também passou a olhar as lojas e a não aceitar lista com buracos.

## O que vi
`saida.txt`, de `scripts/cidade-100.ts`: nas sementes 1, 2 e 3, praça com 8 consertos e 8 lojas, feira com 8 barracas, parque com 21 plantas e brinquedos e Cidade 100%. O tempo total foi de 4h02 a 4h08.
