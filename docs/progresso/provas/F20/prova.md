# F20: O robô cumpre os 10 pedidos

## O que mudou
- O robô vai até quem pede, aceita e cumpre só com as ferramentas da pessoa (`tests/bot/requests.ts`, roteiro `scripts/pedidos.ts`).
- O robô apontou quatro erros do jogo, consertados em `sim/request-goals.ts`: oferecia o que pedia ferramenta não comprada; oferecia objeto ou monte ainda travado; o "banco" contava os consertos por uma lista com buracos; e o "limpe o trecho" marcava onde a pessoa estava, mesmo limpo (pagava na hora), ou um chão coberto por um monte que ela não tirava.

## O que vi
Em `saida.txt`: os 10 pedidos da praça cumpridos e, em 200 sorteios com áreas e ferramentas variadas, 200 pedidos oferecidos e nenhum impossível.
O pedido do conserto só aparece quando há um conserto liberado: no roteiro, com 8 áreas limpas.
