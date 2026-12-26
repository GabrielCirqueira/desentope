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

`npx vite-node scripts/medir/lama.ts`: andando reto, a passo normal, com a força que costuma acompanhar cada tamanho. As três colunas são lamas cada vez mais grossas (1ª, 4ª e 6ª áreas).

| Escovão | Força | 1ª área | 4ª área | 6ª área |
|---|---|---|---|---|
| 1 | 2 | 0,07 | 0,03 | 0,03 |
| 3 | 5 | 0,31 | 0,06 | 0,06 |
| 5 | 8 | 1,46 | 0,24 | 0,14 |
| 7 | 11 | 2,56 | 1,05 | 0,26 |
| 9 | 14 | 4,22 | 3,77 | 1,43 |
| 11 | 16 | 5,53 | 5,36 | 4,16 |
| 15 | 22 | 7,34 | 7,34 | 7,33 |
| 20 | 29 | 8,48 | 8,48 | 8,48 |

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
