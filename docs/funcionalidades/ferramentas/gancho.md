# Gancho
Uma garra com corda, para arrancar o que é pesado: madeira, pneu, metal e objeto grande.

## O que é
O clique lança o gancho a até 6 metros. Ele prende no alvo, e segurar o botão puxa a corda. Andar para trás puxa com toda a força; parado, só com 40%.

| Nível | O que muda |
|---|---|
| 5 | tira 2 peças por vez |
| 10 | recuar por 0,35 segundo arranca o objeto grande de uma vez |
| 15 | tira 4 peças por vez |
| 20 | prende um segundo objeto grande, a até 5 metros do primeiro |

## Como funciona
O gancho passa por fases, guardadas no estado: na mão, voando, preso, voltando.

1. `src/regras/lixo/usar/usar-gancho.ts` recebe o botão e escolhe o que fazer.
2. `src/regras/ferramentas/gancho/gancho.ts` conta o tempo do voo (0,3 segundo) e avisa com `ganchoJogado` e `ganchoPreso`.
3. Preso, a força vai para o monte ou para o objeto grande.
4. `src/desenho/ferramentas/gancho/gancho-lancado.ts` desenha a garra fora da mão. `src/desenho/ferramentas/gancho/corda.ts` faz a corda pender ou esticar.
5. `src/desenho/ferramentas/gancho/pecas-rolando.ts` traz pneu e metal rolando até a pessoa.

Exemplo: se a pessoa se afasta mais de 4 metros além do alcance, a corda solta sozinha e o gancho volta.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| alcance, tempo de voo, força parado | `src/configuracao/ferramentas/comum/ferramentas.ts` |
| o que cada nível faz | `src/configuracao/ferramentas/gancho/niveis-do-gancho.ts` |
| a garra, a corda e as peças rolando | `src/configuracao/ferramentas/gancho/gancho-na-tela.ts` |
| onde a garra encosta no objeto | `src/desenho/ferramentas/gancho/ancora-do-gancho.ts` |

## Cuidados
- O modelo é separado em cabo e garra pelo nome das partes, em `src/desenho/ferramentas/gancho/partes-do-gancho.ts`. Se o modelo novo não tiver essas partes, a garra não sai da mão.
- O alvo pode acabar com o gancho preso nele. Toda mudança aqui precisa soltar a corda nesse caso.
- O gancho é a única ferramenta que tira pneu e metal. Se ele falhar, duas áreas param.
