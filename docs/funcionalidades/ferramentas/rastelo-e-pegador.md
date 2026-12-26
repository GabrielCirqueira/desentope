# Rastelo, pegador e mãos
As três formas de recolher o que é leve: juntar folhas, catar garrafas e pegar sacos.

## O que é
**Rastelo.** Segurar o botão gruda as folhas nele. Soltar manda todas para a mochila de uma vez. Andar para trás rende duas vezes e meia mais. No nível 1 cabem 12 folhas, e cada nível soma 2. Cheio, cada folha paga 25% a mais.

**Pegador.** Cata garrafas a até 3,5 metros, 6 vezes por segundo. Peças seguidas, com menos de 0,6 segundo entre elas, tocam notas cada vez mais agudas.

**Mãos.** Tecla X. Catam sacos a até 2,5 metros, 4 vezes por segundo. São de graça.

| Nível | Rastelo | Pegador |
|---|---|---|
| 5 | também junta garrafas e sacos soltos | 2 por vez |
| 10 | folha a 1,6 m vem sozinha, em redemoinho | 3 por vez |
| 15 | o redemoinho alcança 3 m | 4 por vez, e também o que está atrás |
| 20 | ao soltar, o monte mirado vem inteiro | 6 por vez, e mirar um monte já o esvazia |

## Como funciona
1. `src/regras/ferramentas/rastelo/rastelo.ts` gruda e solta. `src/regras/ferramentas/rastelo/carga-do-rastelo.ts` conta quantas estão presas e quantas cabem.
2. O que não couber na mochila cai espalhado em volta da pessoa.
3. `src/regras/ferramentas/pegador/catar.ts` serve ao pegador e às mãos. `src/regras/lixo/usar/usar-pegador.ts` decide o ritmo e a sequência.
4. No desenho, `src/desenho/ferramentas/rastelo/folhas-presas.ts` faz o volume crescer, e `src/desenho/ferramentas/rastelo/voo-das-folhas.ts` leva cada folha até a mochila.

Exemplo: rastelo nível 1 cheio leva 12 folhas de $1, que pagam 25% a mais: $15 em vez de $12.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| quantas folhas cabem, alcance, ritmo e sequência | `src/configuracao/ferramentas/comum/ferramentas.ts` |
| o que cada nível do rastelo faz | `src/configuracao/ferramentas/rastelo/niveis-do-rastelo.ts` |
| o que cada nível do pegador faz | `src/configuracao/ferramentas/pegador/niveis-do-pegador.ts` |
| a aparência das folhas presas | `src/configuracao/ferramentas/rastelo/folhas-no-rastelo.ts` |

## Cuidados
- As folhas presas ainda não estão na mochila. Quem as solta é `atualizarRastelo`, chamado em todo passo, mesmo com o botão solto. Não pule essa chamada.
- As folhas aparecem em grupo, com um limite de 24 desenhadas. O resto é volume.
