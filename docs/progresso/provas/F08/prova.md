# F08 Vender com gosto

## O que mudou

- Segurando E, as peças saem da mochila em arco e caem na caçamba, devagar no começo e rápido no fim. Cada uma paga ao cair, com a moeda mais aguda a cada queda (`src/sim/selling.ts`, `src/render/sale-flight.ts`).
- O anel da mira enche com a venda. O visor da caçamba conta junto.
- No fim a tampa cai, quica e bate. Acima da mira, "+$194" e "Carga cheia +10%".
- Vale também na feira e no parque, que antes não mostravam nada ao vender.

## O que vi

Uma venda só, mochila cheia de 68 peças, em cinco momentos:

1. `1-antes`: $100, mochila "CHEIA", tampa aberta.
2. `2-comeco`: $107, mochila em 62. Sacolas em arco, da mochila à caçamba, e o anel começando.
3. `3-no-meio`: $157, mochila em 32. Agora voam garrafas, muito mais juntas, e o anel passou da metade.
4. `4-tampa-caindo`: $294, mochila em 0, a tampa já inclinada, "+$194" e "Carga cheia +10%".
5. `5-fechada`: a tampa deitada na borda, e o visor da caçamba em 194.

Vi também uma venda na feira, com tábuas, e soltei no meio: parou em $182 com 43 das 68 na mochila.

Medido pelas regras: 5 peças em 0,9 s, 28 em 1,2 s, 208 em 2,48 s; 7.411 peças levam o mesmo que 208. O som eu não ouvi, só conferi que o tom vai de 1 a 1,9 na conta.

Robô, semente 1: só limpar 2h03m27 (era 2h02m54), porque vender pouco agora leva um pouco mais. Fazendo tudo, 2h16m35.
