# F43: Praça cheia

## O que mudou
Lojas abertas, barracas, balanças, caixotes, vendedores e ralos iguais saem numa chamada só. Pessoas não aparecem no reflexo da água; no Leve a água reflete só o céu. Abrindo uma partida salva na feira ou no parque, os modelos dela carregam junto com os da praça. Três partidas de desenvolvimento novas: `PartidaPracaCheia`, `PartidaFeiraCheia` e `PartidaParqueCheio`.

## O que vi
`saida.txt`: com tudo consertado, aberto e plantado, as três regiões ficam dentro do D6 nos três níveis. O maior de cada: Alta 307 chamadas e 534 mil triângulos; Normal 202 e 366 mil; Leve 192 e 222 mil. Antes, a praça cheia fazia 406 chamadas na Alta.
Na primeira volta o 1% do Leve deu 8,8 ms na praça e 8,4 no parque, com outro trabalho rodando no computador. Refeito com ele livre: 6,6 e 6,5 ms (teto 8).
Abrir direto na feira leva 1,07 vez o tempo da praça, e no parque 1,12 (teto 1,15).
A feira e o parque foram medidos com 1% de sujeira, porque a última região limpa abre a tela do fim por cima do jogo.
