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
