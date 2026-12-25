# Ritmo do lote 9 (consertos, lojas e pedidos)

24/12/2026. Robô de `tests/bot/` com o jeito novo "faz tudo": depois de cada venda e compra ele conserta o que está limpo, reabre a loja liberada (segurando E na porta) e aceita o pedido que aparece. Semente 1, compra "a mais barata primeiro". Não rodei as 20 sementes: cada partida leva alguns segundos, mas o que aparece abaixo já mostra que a meta de duração não fecha.

| Partida | Duração | Maior espera sem comprar | Consertos / lojas | Pedidos aceitos e cumpridos | Gasto em consertos e lojas |
|---|---|---|---|---|---|
| rota fácil, só limpa | 2h03 | 10m33 | 0 / 0 | 0 | 0% |
| rota fácil, faz tudo | 2h15 | 16m20 | 7 / 7 | 2 | 23% |
| rota cara primeiro, faz tudo | 3h08 | 49m31 | 8 / 8 | 1 | 37% |
| rota ao acaso, faz tudo | 2h07 | 16m43 | 8 / 8 | 5 | 34% |

## Contra as metas do roadmap

| Meta | Valor pedido | Medido | Passou? |
|---|---|---|---|
| Praça completa, fazendo tudo | 2h30 a 3h15 | 2h07 a 3h08 | só a rota cara; as outras duas ficam curtas |
| Só limpeza | 2h a 2h45 | 2h03 | sim |
| Gasto em consertos e lojas | 25 a 35% | 23 a 37% | duas de três |
| Maior tempo sem nada novo | até 6 min | 10 a 49 min | não |
| Tempo limpando | 35 a 45% | 17 a 26% ("limpar" no relatório do robô) | não |
| Chamados numa partida | 25 a 35 | 1 a 5 | não |
| Fazer tudo nunca deixa mais pobre depois da 3ª loja | — | não medi | não medido |

## O que isso quer dizer

- **O jogo de limpeza** já fecha a meta de duração (2h03), mas o `make balance` antigo continua com 10 de 20 testes falhando, como no fim do lote 8: a maior espera sem comprar passa de 10 minutos e o robô gasta pouco tempo "limpando" (26%, meta 40%) porque monte e objeto grande ocupam o resto.
- **Os pedidos** quase nunca se cumprem: o robô aceita, mas só cumpre os que acontecem sozinhos (comprar peças do material, um conserto, vender a mochila cheia). Cumprir "limpe a porta" ou "ache o lugar" pede ir até lá, e isso o robô não faz. 25 a 35 pedidos por partida não é alcançável sem isso e sem ofertas mais frequentes.
- **A rota cara primeiro** deixa o robô quase 50 minutos sem comprar nada, porque a área 8 paga pouco no começo e o dinheiro vai para as lojas. É o caso que o lote 8 já registrava como o mais frágil.
- **Preços:** a regra "loja custa de 4 a 6 minutos de ganho da área" bate nas lojas 1 a 4. Nas lojas 5 a 8 o preço fica 1,3 a 1,5 vez acima disso (por exemplo, a Barbearia custa $48.000 e a área 6 paga cerca de $6.400 por minuto, o que dá 7,5 minutos). Não mexi em nenhum preço: abaixá-los encurta mais a partida completa, que já está curta.
- **Ferramentas:** nenhum preço de ferramenta foi mudado, como o roadmap pede.

## Pendente

- Calibrar preços e tempos para a faixa 2h30 a 3h15, em 20 sementes.
- Ensinar o robô a cumprir pedidos que pedem ir a um lugar.
- Medir "fazer tudo nunca deixa mais pobre depois da 3ª loja" e cada vantagem com e sem a loja.
- Reduzir a maior espera sem comprar, que já estava fora da meta no lote 8.

## A praça em seis sementes (25/12/2026)

O robô da praça (rota fácil) com as sementes 1 a 6. Só a praça, sem feira e parque.

| Semente | Só limpa | Faz tudo |
|---|---|---|
| 1 | 2h02m57 | 2h15m09 |
| 2 | 2h00m14 | 2h13m07 |
| 3 | 2h06m30 | 2h19m04 |
| 4 | 2h03m33 | 2h19m18 |
| 5 | 2h07m25 | 2h19m20 |
| 6 | 2h07m41 | 2h20m31 |

- **Só limpa:** de 2h00 a 2h08. A variação entre sementes é de 7 minutos.
- **Faz tudo:** de 2h13 a 2h21. A meta do jogo na praça é até 2h15 (`docs/jogo.md`), então 5 de 6 sementes passam dela por 4 a 6 minutos.
- Não mudei nenhum preço: ajustar isso é decisão do dono. O tópico pedia 20 sementes; rodei 6.

