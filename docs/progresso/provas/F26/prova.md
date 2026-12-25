# F26: Carrinho

## O que mudou
- `src/sim/cart.ts`: o carrinho vira atrás da pessoa com atraso (`turnLagSeconds = 0,15`), desce rampa 15% mais rápido (`rampDownBonus`), não sobe escada nem degrau maior que 0,18 m (`cartBlocksStep`, ligado em `sim/step.ts`) e não pula. Segurar E por 1 s, sem alvo e a mais de 20 m dele, o chama de volta (`cartPrompt` devolve `recall`). Números em `src/config/market-cart.ts`.
- Pegar peça também olha o espaço do carrinho (`sim/pick-up.ts`, `sim/slide.ts` usam `cartRoom`).
- Venda: o carrinho só entra na venda quando está nas mãos ou a até 6 m (`cartNearPlayer`); carga cheia nele paga +25% (`CART.fullBonus`).
- `src/render/cart-view.ts`: alças viradas para a pessoa, carga em 4 camadas de cores diferentes (uma por quarto de enchimento) e a caçamba vira sobre a roda enquanto a venda corre.
- O anel da mira enche com o tempo de chamar (`ui/hud/crosshair.ts`) e o aviso "Chamar o carrinho" aparece na mira.

## O que vi
1. `1-altura-1.jpg`: carrinho a 25%, uma camada marrom no fundo da caçamba.
2. `2-altura-2.jpg`: 50%, camada marrom e uma amarela por cima.
3. `3-altura-3.jpg`: 75%, três camadas, a azul passa da borda.
4. `4-altura-4.jpg`: 100%, quatro camadas, a vermelha no topo e bem acima da borda.
5. `5-virando-na-cacamba.jpg`: segurando E diante da caçamba da feira, o carrinho está inclinado sobre a roda e os sacos pretos caem na caçamba laranja, com o anel da mira enchendo. A venda terminou em 2,9 s com `$420` (112 peças × $3 × 1,25 de carga cheia) e carrinho zerado.
6. `6-anel-de-chamar.jpg`: a 30 m do carrinho, E segurado, anel amarelo enchendo e o aviso "Chamar o carrinho". Ao completar 1 s o carrinho ficou a 1,50 m da pessoa.

Medidas do teste de regras: depois de 0,15 s de giro de 1 rad, o carrinho girou 0,632 rad (63%, como um atraso de 0,15 s pede). Empurrando contra a escada da feira a altura da pessoa ficou em 0,00 m, ou seja, não subiu. Na rampa a velocidade subiu 14,7% sobre o plano.

200 voltas empurrando o carrinho, sem prender: feira 70 de 70, praça 65 de 65 e parque 65 de 65. A rota da praça sobe e desce a rampa norte e a do sul; a da feira e a do parque passam pela rampa do portão. O carrinho está liberado nas outras regiões depois da feira limpa (`cartAvailable`), e as voltas da praça e do parque rodaram com a feira limpa.
