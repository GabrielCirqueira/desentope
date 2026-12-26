# F05 Machado e marreta

## O que mudou

- Os dois entraram na barraca e na barra (teclas 7 e 8), com ícone. Antes não havia como comprá-los.
- **Machado** (`src/sim/swing.ts`): cada clique é um golpe de 0,45 s, e o dano só entra quando a lâmina encosta.
- **Marreta:** segurar levanta em 0,6 s, soltar desce em 0,15 s, com a força do quanto subiu.
- Uma tora ou um bloco de concreto fica em pé na frente do monte (`src/render/swing-view.ts`, `breakable.ts`). A tora tomba mais a cada golpe e abre em duas metades. O bloco ganha riscos escuros e quebra em 6 pedaços.
- 8 lascas por golpe. O tremor é fraco e passa pela opção de tremor da câmera.
- O dinheiro e as quatro melhorias foram para o canto de cima, porque cobriam a ferramenta.

## O que vi

1. `1-machado-levantado`: o machado no alto, à direita, inteiro, com a mira livre sobre a tora em pé.
2. `2-machado-rachando`: depois do segundo golpe, a tora tombada para a esquerda e lascas saltando.
3. `3-machado-duas-metades`: no terceiro golpe a tora abriu em duas metades caindo para os lados, com 1 na mochila; a próxima já aparece atrás.
4. `4-marreta-levantada`: a marreta no alto, inteira, e o bloco sem riscos.
5. `5-marreta-riscos`: um golpe depois, dois riscos escuros em ziguezague cruzando o bloco.
6. `6-marreta-pedacos`: o bloco quebrado em pedaços, abertos para os lados, com 1 na mochila.

Dano por golpe na partida das fotos: 4,83 do machado (a peça saiu no terceiro) e 17,6 da marreta (saiu no segundo).

Robô, semente 1, só limpar: 2h02m54, igual a antes.
