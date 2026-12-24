# Ritmo da partida inteira (tópico 32)

Data: 23/12/2026. Fonte: jogador automático (`npm run balance`), já com o dinheiro dos raros.
**Nenhuma partida de pessoa foi medida.**

## Antes e depois

| | Antes | Depois |
|---|---|---|
| Quem compra bem, total | 1h52 | 1h41 |
| Quem compra ao acaso, total (semente 1) | 2h14 | 1h56 |
| Compras na última meia hora, compra bem | menos de 9 | 11 |
| Primeira compra | 1m17 | 1m17 |
| Maior espera, compra bem | 7m57 | 6m01 |

## O que mudou

Só os preços das melhorias (`src/config/upgrades.ts`). O valor das camadas ficou igual.

| Melhoria | Preço do 1º nível | Aumento por nível |
|---|---|---|
| Força | 16 → 16 | 1,9 → 1,84 |
| Velocidade | 26 → 35 | 2,4 → 2,28 |
| Mochila | 19 → 26 | 2,05 → 1,95 |
| Preço de venda | 40 → 54 | 2,4 → 2,28 |
| Botas | 48 → 65 | 3,2 → 3,04 |

## Motivo

A reta final ficava vazia. Aumento menor por nível espalha as compras até o fim; o primeiro
nível mais caro impede que o começo fique rápido demais. A Força manteve o preço inicial para
a primeira compra continuar saindo cedo.

## Em 100 sorteios de quem compra ao acaso

Medido antes de fechar os números: a mediana é de 9 compras na última meia hora e o pior caso,
6. O total vai de 1h53 a 2h10, com mediana de 2h01. O limite de 9 compras do teste vale para
quem compra bem e para a semente 1, não para todo sorteio.

## O que falta

- Medir partidas de pessoas e descobrir quanto são mais lentas que o robô. Com 15% a mais, quem
  compra bem terminaria em cerca de 1h56; com 30%, em 2h12.
- O total de quem compra bem (1h41) ficou perto do limite de baixo (1h40), contando que uma
  pessoa é mais lenta que o robô.


## Lote 3: ritmo da praça aberta (tópico 57)

Medido pelo robô de `tests/bot/` (`make balance`), que agora anda de verdade: correr entre alvos, 0,4 s para mirar num alvo novo, água funda mais lenta, Alcance diminuindo a caminhada e troca de tipo de alvo conforme o tempo gasto nos últimos 10 minutos. Três rotas: área mais fácil primeiro, área mais cara liberada primeiro e ao acaso.

| Rota (compra bem) | Antes de mexer | Depois |
|---|---|---|
| Fácil primeiro | 1h52 | 1h57m45 |
| Cara primeiro | **0h52** | 1h40m05 |
| Ao acaso | 1h27 | 1h45m45 |
| Compra ao acaso (rota fácil) | 2h14 | 2h29m52 |

- **O furo encontrado:** solto e sujeira ignoravam a Força mínima. Quem ia direto à área do concreto catava 93 soltos e lavava 9 sujeiras que pagam o valor cheio da área (249) e comprava 45 melhorias nos primeiros 15 minutos. Baixar o valor desses dois (de 1 e 1,2 para 0,3 e 0,4) mudou só 5 minutos, e deixar a Força mínima mais íngreme (×2) não mudou nada. **O que resolveu:** os dois passaram a respeitar a Força mínima (`respectsMinStrength` em `config/targets.ts`).
- **Números mexidos, um grupo por vez:** (1) preço das melhorias: custo base ×0,7 e crescimento ×0,987, mais dois ajustes finos: Mochila 19 e Alcance 22 (ver `config/upgrades.ts`); (2) Força mínima: nada além da regra acima; (3) resistência do concreto: 490 → 501.
- **Margens mínimas:** a rota cara termina 5 s acima do piso (1h40m05) e a espera máxima fica em 8m59 (teto de 9). Qualquer mudança em preço, resistência ou no próprio robô tira isso do lugar; o resultado é caótico, e 1 número muda 1 minuto. **Não são folgas de projeto.**
- **Esperas:** a maior espera de quem compra bem ficou em 8m21 a 8m59 nas três rotas. Primeira compra: 39 a 42 s.
- **Tempo por atividade:** nenhum tipo de alvo passa de 60% de uma janela de 10 minutos completa (o robô alterna de propósito; uma pessoa pode ficar só em montes, que são 8 de cada 10 lixos).
- **A trava:** sem comprar nada, a partida não termina (confere o teste "sem comprar nada a partida não termina").
- **Não vale como medida do jogo na mão:** o robô não erra mira, não para para olhar e pula de alvo em alvo. Pessoas ficam mais lentas. O teste com pessoas segue pendente.
