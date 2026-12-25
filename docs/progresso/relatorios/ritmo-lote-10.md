# Ritmo do lote 10 (praça, feira e parque)

24/12/2026. **Medida parcial**: o robô joga cada região sozinha, e as três ainda não foram encadeadas
(o final da praça ainda encerra o jogo, tópico 196). Todos os números são do robô, não de uma pessoa.

## O que foi medido

| Medida | Resultado | Meta do roteiro |
|---|---|---|
| Praça, só limpando (`easy sem`, semente 1) | 2h02m57 | — |
| Praça, faz tudo (`easy tudo`, semente 1) | 2h15m10 | — |
| 4ª área da praça pronta (a feira já pode abrir) | 36m39 (faz tudo) | feira abre entre 1h10 e 1h40 |
| Feira, 6 áreas (melhorias do zero, com carrinho) | 1h05 | — |
| Feira, 6 áreas sem carrinho | 1h06 | — |
| Parque, 6 áreas (melhorias do zero, com carrinho) | 45m | — |
| Vender na feira: tempo na caçamba, sem e com carrinho | 226 s e 124 s | o robô vende mais por viagem |

## O que isso diz

- **A feira abre cedo demais**: a regra pede 4 áreas da praça e $6.000, e o robô chega nisso aos 37 minutos.
  A meta é de 1h10 a 1h40. Para mover, é preciso subir o preço de abertura ou pedir mais áreas.
- **A feira e o parque são curtos**: 1h05 e 45 minutos, contra as 4h a 5h pedidas para as três regiões só
  limpando. O robô começou cada uma com as melhorias do zero, o que as deixa mais lentas do que
  seriam numa partida real (com a praça já jogada), então o tempo real é ainda menor.
- **Faltam os preços e os níveis 11 a 20** (tópico 195): são eles que alongam o fim do jogo.
- A feira paga 1,5 vez e o parque 2 vezes o preço do material (`MARKET_MONEY_FACTOR`, `PARK_MONEY_FACTOR`):
  provisório.

## O que não foi medido

O robô encadeado (praça, feira e parque numa partida só), "tudo 100%", maior espera entre compras e
maior tempo sem nada novo nas três regiões, e o tempo limpando. Nada de preço foi mudado.

## Calibração (25/12/2026)

Decisão minha, no modo direto, sem esperar o dono: alonguei as regiões e atrasei as aberturas.

| Mudança | Antes | Agora |
|---|---|---|
| Peças em cada monte da feira (`MARKET_PILE_FACTOR`) | 1 | 5 |
| Peças em cada monte do parque (`PARK_PILE_FACTOR`) | 1 | 8 |
| Feira abre com | 4 áreas da praça e $6.000 | 6 áreas e $15.000 |
| Parque abre com | 3 áreas da feira e $24.000 | 5 áreas e $60.000 |

Robô, melhorias do zero e com carrinho: **feira 1h30 (90 min), parque 1h08 (68 min)**. Com a praça em 2h02m57
(só limpando), a soma é de uns 4h40, dentro das 4h a 5h da meta. A praça segue idêntica.

**Ressalva:** o robô começa cada região com as melhorias do zero e compra 44 delas lá dentro, o que deixa a
região mais rápida do que numa partida encadeada; o tempo real de uma pessoa é incerto. Não encadeei as três
regiões num robô só, então "tudo 100%", maior espera e tempo limpando seguem sem medida.

## A cidade inteira numa partida só (25/12/2026)

O robô `playCity` (em `tests/bot/bot.ts`) joga a praça, abre e limpa a feira, abre e limpa o parque, tudo com o mesmo dinheiro e as mesmas melhorias, e termina com `settleCity`. Semente 1, rota fácil.

| Robô | Praça | Feira aberta | Feira limpa | Parque limpo | Encerrou |
|---|---|---|---|---|---|
| só limpa | 2h03 | 2h03 | 2h50 | 3h21 | sim |
| faz tudo | 2h15 | 2h15 | 3h10 | 3h44 | sim |

A feira leva 47 min e o parque 31 min, bem menos que sozinhos (1h30 e 1h08), porque as melhorias da praça já estão no nível alto. Ficou abaixo das 4h a 5h pretendidas. Não mexi em nenhum preço: mudar isso é decisão do dono. O robô "faz tudo" agora limpa em volta e conserta as barracas e plantas: 6 das 8 barracas e cerca de 14 das 19 plantas e brinquedos do parque (o resto fica "pronto para consertar", sem que eu saiba por quê). Os consertos custaram só 127 s ao todo.

