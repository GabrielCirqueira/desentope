# F04 Pá

## O que mudou

- Barrinha ao lado da mira (`src/ui/hud/shovel-gauge.ts`): sobe em 0,7 s, com a faixa clara de 70 a 88%. Dentro da faixa ela fica verde; soltou fora, vermelha.
- A pá segue a barrinha: mergulha no começo, sobe com o torrão crescendo na lâmina e joga por cima do ombro (`src/render/shovel-view.ts`).
- O torrão voa pesado até a mochila em 0,55 s. É de lama ou de concreto, conforme o monte.
- Som de pá ao jogar, com um toque a mais quando cai na faixa.

## O que vi

1. `1-vazia`: barrinha no começo, faixa clara à vista, a lâmina baixa e sem torrão.
2. `2-meia`: barrinha na metade, um torrão pequeno na lâmina.
3. `3-na-faixa`: barrinha verde dentro da faixa clara, torrão maior, pá levantada.
4. `4-jogando`: a lâmina subiu à direita e o torrão já saiu dela, com 6 na mochila.
5. `5-torrao-no-ar`: o torrão no alto, vindo para a pessoa, e a pá voltando ao lugar.

Peças tiradas numa jogada, mesma partida e mesma força: 5 segurando até o fim (normal), **10 na faixa (o dobro)**, 2 soltando na metade e 2 passando da faixa. A metade de 5 é 2,5; a sobra fica guardada no monte para a próxima.

Robô, semente 1, só limpar: 2h02m54, igual a antes.
