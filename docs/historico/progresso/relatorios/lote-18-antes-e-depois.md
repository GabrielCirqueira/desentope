# Lote 18 — antes e depois

Os números de antes são da marca `antes-do-lote-18`, medidos em 26/12/2026 no computador do dono.

## Quadros por segundo

Volta fixa de `make medir` na praça, luz Realista, limpando o tempo todo. Uma medição por vez.

| Nível | Antes | Depois |
|---|---|---|
| Leve | 232,6 | |
| Normal | 163,9 | |
| Ultra | 117,6 | |

## Um quadro com lama na tela toda

Praça cheia, olhando para o chão a 43° para baixo, esperando a placa terminar cada quadro. É o número que mostra quanto a lama pesa sozinha.

| Nível | Antes (mediana) | Depois |
|---|---|---|
| Leve | 3,0 ms | |
| Normal | 5,1 ms | |
| Ultra | 8,2 ms | |

## Metros quadrados de lama por segundo

`npx vite-node scripts/medir/lama.ts`: andando reto, a passo normal, com a força que costuma acompanhar cada tamanho. As três colunas são lamas cada vez mais grossas (1ª, 4ª e 6ª áreas). Em cada uma, antes → depois do tópico 333.

A primeira versão desta tabela, no 329, estava errada: a pista acabava numa parede e a pessoa ficava parada. Os números de antes foram medidos de novo na marca `antes-do-lote-18`.

| Escovão | Força | 1ª área | 4ª área | 6ª área |
|---|---|---|---|---|
| 1 | 2 | 0,19 → 1,93 | 0,07 → 1,93 | 0,07 → 1,93 |
| 3 | 5 | 1,05 → 2,92 | 0,16 → 2,92 | 0,16 → 2,92 |
| 5 | 8 | 5,69 → 5,74 | 0,63 → 4,15 | 0,37 → 4,15 |
| 7 | 11 | 9,71 → 9,69 | 3,48 → 5,97 | 0,83 → 5,97 |
| 9 | 14 | 15,19 → 15,18 | 14,08 → 15,18 | 4,49 → 9,33 |
| 11 | 16 | 18,95 → 18,81 | 18,69 → 18,81 | 15,02 → 14,39 |
| 15 | 22 | 24,83 → 24,85 | 24,83 → 24,85 | 24,91 → 24,85 |
| 20 | 29 | 27,47 → 27,42 | 27,47 → 27,42 | 27,47 → 27,42 |

Onde o depois é bem maior, a conta pediria menos de 60% do passo, e o roteiro manda aceitar limpar mais rápido.

## Tempo do robô (`make balance`)

| Rota | Antes | Depois |
|---|---|---|
| Praça, das áreas fáceis para as difíceis | 1h38m31s | |
| Praça, das difíceis para as fáceis | 1h00m01s | |
| Praça, ordem sorteada | 1h11m23s | |
| Praça, comprando ao acaso | 1h39m08s | |
| Cidade, só limpando | 2h39m33s | |
| Cidade, fazendo tudo | 2h45m25s | |

Antes: 23 dos 24 testes passam. O que falha é o mínimo de 1h10 da rota que começa pelas áreas difíceis, e já falhava no fim do lote 17.

## Fotos

Os 6 pontos (cheio, meia passada, passada inteira, borda, embaixo de um monte tirado e área limpa) nos três níveis estão em `art/ensaios/lama-antes/`, fora do Git.
