# Lote 18 — antes e depois

Os números de antes são da marca `antes-do-lote-18`, medidos em 26/12/2026 no computador do dono.

## Quadros por segundo

Volta fixa de `make medir` na praça, luz Realista, limpando o tempo todo. Uma medição por vez. As duas colunas são de 27/12/2026, uma logo depois da outra: em 26/12, antes de o computador reiniciar, a versão antiga fazia 232,6, 163,9 e 117,6.

| Nível | Antes | Depois |
|---|---|---|
| Leve | 178,6 | 188,7 |
| Normal | 137,0 | 138,9 |
| Ultra | 92,6 | 97,1 |

## Um quadro com lama na tela toda

Praça cheia, olhando para o chão a 43° para baixo, esperando a placa terminar cada quadro. É o número que mostra quanto a lama pesa sozinha. O depois é do tópico 332; a onda e o piso novos vieram mais tarde e entram só na tabela de cima.

| Nível | Antes (mediana) | Depois |
|---|---|---|
| Leve | 3,0 ms | 3,0 a 3,2 ms |
| Normal | 5,1 ms | 4,5 a 4,7 ms |
| Ultra | 8,2 ms | 7,1 a 7,5 ms |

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
| Praça, das áreas fáceis para as difíceis | 1h38m31s | 1h20m02s |
| Praça, das difíceis para as fáceis | 1h00m01s | 59m50s |
| Praça, ordem sorteada | 1h11m23s | 1h10m10s |
| Praça, comprando ao acaso | 1h39m08s | 1h17m33s |
| Cidade, só limpando | 2h39m33s | 2h21m40s (média de 3) |
| Cidade, fazendo tudo | 2h45m25s | 2h32m49s (média de 3) |

Antes: 23 dos 24 testes passam. O que falha é o mínimo de 1h10 da rota que começa pelas áreas difíceis, e já falhava no fim do lote 17.

Depois: 17 dos 24. Falham os mínimos da praça ao acaso (1h17m33s de 1h20), da praça na cidade completa (1h24m06s de 1h25) e da rota difícil; a venda em duas rotas (12,1% e 12,7% de 12%); e o tempo na sujeira em duas (59,6% e 59,8% de 60%). As metas não foram mexidas.

## Fotos

Os 6 pontos (cheio, meia passada, passada inteira, borda, embaixo de um monte tirado e área limpa) nos três níveis estão em `art/ensaios/lama-antes/`, fora do Git. Os de depois estão em `art/ensaios/F99m/d347-*`, e os dois lado a lado em `art/ensaios/lama-antes-e-depois.jpg`.

## Peças por segundo em cada nível
Medido com `scripts/medir/rendimento.ts`, segurando o botão, com a mesma pessoa em todos os níveis.

### Marreta no concreto, Força 12
| Nível | Antes | A mais | Depois | A mais |
|---|---|---|---|---|
| 1 | 9.3 | — | 9.3 | — |
| 2 | 10.5 | 12% | 11.8 | 26% |
| 3 | 11.6 | 10% | 14.8 | 26% |
| 4 | 12.8 | 10% | 18.8 | 26% |
| 5 | 13.8 | 9% | 23.6 | 26% |
| 6 | 15.0 | 8% | 29.8 | 26% |
| 7 | 16.1 | 7% | 37.5 | 26% |
| 8 | 17.3 | 7% | 47.3 | 26% |
| 9 | 18.4 | 6% | 59.6 | 26% |
| 10 | 19.5 | 6% | 75.0 | 26% |
| 11 | 20.6 | 6% | 94.6 | 26% |
| 12 | 21.8 | 6% | 119.2 | 26% |
| 13 | 22.9 | 5% | 150.2 | 26% |
| 14 | 24.0 | 5% | 189.3 | 26% |
| 15 | 25.1 | 5% | 238.4 | 26% |
| 16 | 26.3 | 5% | 272.8 | 14% |
| 17 | 27.4 | 4% | 272.8 | 0% |
| 18 | 28.5 | 4% | 272.8 | 0% |
| 19 | 29.6 | 4% | 272.8 | 0% |
| 20 | 272.8 | 822% | 272.8 | 0% |

### Machado na madeira, Força 9
| Nível | Antes | A mais | Depois | A mais |
|---|---|---|---|---|
| 1 | 24.3 | — | 24.3 | — |
| 2 | 27.3 | 12% | 28.2 | 16% |
| 3 | 30.1 | 11% | 32.7 | 16% |
| 4 | 33.0 | 10% | 38.0 | 16% |
| 5 | 36.0 | 9% | 44.0 | 16% |
| 6 | 38.9 | 8% | 51.1 | 16% |
| 7 | 41.8 | 7% | 59.3 | 16% |
| 8 | 44.8 | 7% | 68.8 | 16% |
| 9 | 47.6 | 6% | 79.8 | 16% |
| 10 | 50.6 | 6% | 92.5 | 16% |
| 11 | 53.5 | 6% | 107.3 | 16% |
| 12 | 56.4 | 5% | 124.5 | 16% |
| 13 | 59.4 | 5% | 144.4 | 16% |
| 14 | 62.3 | 5% | 167.5 | 16% |
| 15 | 161.3 | 159% | 194.3 | 16% |
| 16 | 161.3 | 0% | 225.4 | 16% |
| 17 | 161.3 | 0% | 261.5 | 16% |
| 18 | 161.3 | 0% | 303.3 | 16% |
| 19 | 161.3 | 0% | 322.5 | 6% |
| 20 | 322.5 | 100% | 322.5 | 0% |

Onde o ganho cai a zero, um golpe já leva o monte inteiro.
