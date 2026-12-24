# Ritmo do lote 6

Medido pelo jogador automático (`make balance`) em 24/12/2026, uma semente. A regra nova vale: **a área só fica pronta com o lodo dela limpo**.

## Para onde vai o tempo

| Parte | Rota fácil | Compra ao acaso | Rota "caras primeiro" | Rota sorteada |
|---|---|---|---|---|
| Limpando o sujo | 37% | 37% | 22% | 28% |
| Passando no limpo | 7% | 8% | 6% | 6% |
| Montes, grandes e ralos | 32% | 31% | 52% | 46% |
| Andando | 17% | 17% | 14% | 15% |
| Vendendo | 6% | 6% | 5% | 5% |
| **Duração** | **1h28** | **1h31** | **1h01** | **1h18** |
| Maior espera sem comprar | 5,9 min | 5,8 min | 8,3 min | 7,6 min |
| 1ª compra | 16 s | 16 s | 5 s | 12 s |

Antes do lote 6, com a regra nova e os números velhos: 1h37, limpar 7%, espera de 7 min.

## Metas

| Meta | Situação |
|---|---|
| Limpar pelo menos 40% | **Não:** 37% nas rotas normais, menos nas outras |
| Partida de 1h30 a 2h15 | Compra ao acaso sim (1h31). Rota fácil fica 2 min abaixo |
| Espera máxima de 6 min | Sim nas rotas normais. Não nas outras duas |
| Vender até 10% | Sim |
| Primeira compra até 30 s | Sim |
| Robô termina com 0 exato | Sim: todas as rotas terminam |
| 10 s de escovinha tiram 3.000 | **Não:** de 230 a 1.240, andando reto a partir do começo (20 sementes) |
| Lodo paga metade do dinheiro | **Não:** cerca de 125 mil, e sobram 383 mil no bolso no fim |
| Direto para a área 8 termina no máximo 10% antes | **Não:** a rota "caras primeiro" termina 31% antes |
| Montes de 8 a 15 s | Não medido |
| 20 sementes em 3 rotas | Não feito |

`make balance` passa em 10 de 20 testes. Os limites não foram mudados.

## Decisão para você

O roadmap pede para perguntar antes de forçar quando limpar para entre 30 e 40%. Parou em 37%. Aumentar a resistência do lodo não sobe essa parte: só encurta o que se compra e estoura a espera. Os caminhos:

1. **Aceitar 37%** e jogar para ver se parece bom (recomendado).
2. Deixar os montes e os objetos grandes bem mais rápidos: sobe a parte de limpar, mas a partida fica mais curta que 1h30.
3. Aumentar a praça ou a quantidade de lodo por área, que o roadmap desaconselha.

Também para decidir: o caminho "caras primeiro" é muito mais rápido (1h01), e quase não há no que gastar o dinheiro do fim.

## Resposta do dono (24/12/2026)

O dono respondeu "pode fazer tudo" à análise que oferecia estas opções. Foi seguida a **opção 1**, a recomendada: aceitar os 37% e decidir jogando. Nenhum preço, número do jogo ou limite do `make balance` foi mudado; o teste continua passando só em parte (as rotas `expensive` e `random` ficam fora da faixa) e isso segue como pendência do tópico 116, junto com o atalho da área 8.
