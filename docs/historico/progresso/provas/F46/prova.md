# F46: Partidas antigas

## O que mudou
`tests/saves/` guarda nove partidas geradas pelo robô de cada versão, nas marcas `antes-do-lote-8`, `9` e `10`: com 1, 4 e 7 áreas prontas. `scripts/partidas-antigas.ts` abre cada uma no jogo de hoje e continua com o robô. A conversão que já existia não precisou de correção.

## O que vi
`saida.txt`: as nove abrem (versões 8, 9 e 10 do arquivo), com o mesmo dinheiro e o mesmo número de áreas prontas que a versão antiga mostrava ao salvar, e as nove chegam ao fim da praça no robô.
