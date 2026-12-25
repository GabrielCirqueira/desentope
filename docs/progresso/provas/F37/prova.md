# F37: Sons que faltam ligar

## O que mudou
- Os sons do pacote novo já estavam ligados (festa, pé de cabra, pá, piano, fliperama, piscina); a tecla J toca o do cartão.
- Na praça, os canteiros e as covas das árvores soam como grama, e o café e a pipoca como deck.
- Trocando de região, as músicas cruzam em 1 s, sem esperar o compasso.
- Uma fanfarra por vez, em fila, com a música baixa enquanto toca.
- A porta de aço enrola em 2,2 s, o tempo do som dela. As marteladas da barraca caem nos encaixes; no conserto, a segunda batida cai quando a peça assenta.
- Limite do `make audio` em 28 MB.

## O que vi
`saida.txt`: os 59 acontecimentos tocam o que deviam, nenhum sem exemplo, a tabela de tempo de cada som contra a animação e o `audio:check` com 27,5 MB de 28.
No jogo aberto pelo roteiro, a porta da padaria apareceu subindo em três momentos e o console ficou sem erro. A fila das fanfarras, a troca de música e os passos foram conferidos pelo código, sem escuta: não há saída de áudio aqui.
