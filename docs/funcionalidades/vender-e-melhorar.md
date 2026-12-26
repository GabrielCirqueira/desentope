# Vender e melhorar
De onde vem o dinheiro e no que ele vira.

## O que é
**Vender.** Diante da caçamba, segurar E joga o lixo da mochila aos poucos. A peça só paga quando cai. Vender com a mochila cheia paga 10% a mais. Leva até 2 segundos, e dá para andar enquanto isso, a meia velocidade.

**Melhorar.** Quatro melhorias, compradas em qualquer lugar pelas teclas 1 a 4 depois de E:

| Melhoria | Começa em | Cada nível | Primeiro preço | Preço seguinte |
|---|---|---|---|---|
| Tamanho | faixa de 55 cm | +24% | $22 | 2,72 vezes |
| Força | 2 | +35% | $19 | 2,05 vezes |
| Velocidade | 1,6 puxada por segundo | +9% | $38 | 3,95 vezes |
| Mochila | 28 peças | +25% | $45 | 2,12 vezes |

A Velocidade também apressa o passo. Cada região aberta libera 5 níveis a mais.

**A barraca** vende as ferramentas e os níveis delas.

## Como funciona
1. `src/regras/comercio/venda.ts` conta quantas peças já caíram e paga. Avisa com `vendaCaiu` e, no fim, `vendido`.
2. `src/regras/comercio/melhorias.ts` calcula o preço: base vezes crescimento elevado ao nível atual.
3. `src/regras/comercio/numeros-das-melhorias.ts` junta melhorias e lojas abertas nos números que o resto usa.
4. `src/desenho/comercio/venda.ts` faz o lixo voar, e `src/desenho/comercio/tampa-da-cacamba.ts` bate a tampa.
5. `src/interface/telas/barraca/barraca.ts` é a tela da barraca. `src/interface/painel/bolso/compra-rapida.ts` são os cartões rápidos.

Exemplo: Força no nível 3 custa 19 × 2,05³, perto de $164.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| preço e efeito das melhorias | `src/configuracao/comercio/melhorias.ts` |
| tempo da venda e bônus de carga cheia | `src/configuracao/comercio/venda.ts` |
| preço das ferramentas | `src/configuracao/ferramentas/comum/ferramentas.ts` |
| a tela da barraca | `src/interface/telas/barraca/barraca.ts` |

## Cuidados
- Dinheiro só muda em `src/regras/`. A tela nunca soma nem desconta.
- Todo preço mexe no ritmo da partida inteira. Leia `docs/guias/mudar-precos-e-ritmo.md` antes.
- Os códigos `size`, `strength`, `speed` e `backpack` estão no arquivo salvo.
