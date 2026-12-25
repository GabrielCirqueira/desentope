# F03 Gancho

## O que mudou

- O clique lança o gancho (`src/sim/hook.ts`): 0,3 s de ida, prende no que ele tira ou volta vazio em 0,3 s. O alcance é de 6 m e cresce com o nível.
- A garra se solta do cabo e voa; a corda é uma linha de 12 pontos, curva quando frouxa e reta quando a pessoa recua (`src/render/hook-view.ts`, `rope.ts`).
- Recuando, a força é de 100%; parado, 40%. Preso, o alvo não escapa enquanto a pessoa recua.
- Pneu e metal saem em fila e vêm rolando até a pessoa em 0,6 s (`src/render/rolling-pieces.ts`).
- O objeto grande treme, inclina aos poucos até 12 graus para quem puxa e solta com um tranco de câmera, que respeita a opção de tremor.
- Soltar o botão traz o gancho de volta e o progresso fica: o recuo antigo saiu.
- Consertado no caminho: o objeto solto atravessava a câmera quando o caminhão estava atrás; monte salvo pela metade reabria desenhado inteiro; o tremor da feira e do parque usava os números da praça; a mira não procurava alvos além de 4 m, apesar do alcance maior.

## O que vi

1. `1-voando`: a garra no ar, perto da geladeira, com a corda em curva e o cabo na mão sem a garra.
2. `2-preso`: a garra na base da geladeira e o anel começando.
3. `3-esticado`: a pessoa recuou e a corda ficou reta.
4. `4-inclinado`: anel em 93% e a geladeira tombada para a frente, com o topo aparecendo.
5. `5-solto`: ela já saiu do chão, com faíscas onde estava, e $11.403 no bolso.
6. `6-indo-embora`: a geladeira pequena no céu, à direita do contador, girando rumo ao caminhão amarelo; a garra de volta ao cabo. A bicicleta dourada é um raro que estava escondido ali.
7. `7-pneu-rolando`: um pneu em pé, de frente, rolando do monte até a pessoa, com 1 na mochila.

Medido pelas regras: em 1 s, dano de 1,60 parado e 4,00 recuando, exatamente 40%. Sem alvo, o gancho vai em 0,3 s, volta em 0,3 s e espera outro clique. Dois segundos depois de soltar o botão, o dano do objeto era o mesmo.

Robô, semente 1: só limpar 2h02m54 (antes 2h02m36) e tudo 2h16m07 (antes 2h15m48). A diferença é o tempo de lançar.
