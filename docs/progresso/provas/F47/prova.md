# F47: Salvar no meio

## O que mudou
O carrinho da feira não ia para o arquivo: quem salvava com ele cheio perdia o lixo. Agora vão o lugar e a carga (`src/sim/snapshot.ts`), conferidos na abertura (`src/platform/save-schema.ts`). Partida antiga, sem o campo, abre igual.

## O que vi
`saida.txt`, de `scripts/salvar-no-meio.ts`: os dez casos, com o antes e o depois. Em cada um comparei a partida que seguiu sem fechar com a que foi salva e aberta, na hora e 3 segundos depois: dinheiro, peças no chão, mochila, rastelo, carrinho, lodo, áreas, tábuas, lojas, consertos, aluguel, pedido, cachorro, adubo e raros. Nenhuma diferença.
O que é gesto do momento recomeça ao abrir: a carga da pá, o gancho no ar e o tempo segurando o E ao plantar. As peças continuam no monte e nada foi cobrado.
