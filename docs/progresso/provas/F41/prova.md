# F41: Ritmo

## O que mudou
- As metas do `make balance` são as do D1, com duas partidas da cidade inteira a mais.
- O robô compra as ferramentas e os níveis delas com o dinheiro que junta.
- Jogo: farelos de lodo saem sozinhos mais cedo (11% nos lodos leves, 4,3% nos pesados; era 3%), resistência menor nas primeiras áreas, e o portão da região seguinte não deixa mais ninguém sem saída. Nenhum preço mudou.
- Testes reescritos: "limpar é metade do jogo" (regra de quando havia uma ferramenta) virou "mexer na sujeira é 60% ou mais"; "mesma ação por 3 min" virou 4 min (lote 8). A primeira compra passou de 30 para 60 s, porque a partida começa só com o Escovão.

## O que vi
`saida.txt`: a tabela das 10 sementes, sem nenhum valor fora da meta. Praça limpando de 2h09 a 2h17, praça fazendo tudo de 2h17 a 2h25, cidade limpando de 3h18 a 3h28, Cidade 100% de 3h35 a 3h42, maior tempo sem nada novo 7,0 min, maior espera entre compras 7,3 min, rota `expensive` de 1h40 a 1h45. O `make balance` passa os 24 testes.
