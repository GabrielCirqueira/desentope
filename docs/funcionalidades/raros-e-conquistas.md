# Raros e conquistas
O que se acha por curiosidade e o que se ganha por insistir.

## O que é
**Raros.** São 24, três por área da praça: trevo, carteira, violão, troféu. Um fica dentro de um monte, outro embaixo de um objeto grande e outro no ralo. Achado, ele flutua girando até ser pego, paga 1% do que a área inteira rende, até 1 mochila cheia, e vai para a prateleira.

A até 4 metros de um raro escondido há uma pista: um som e um brilho rápido, a cada 3,5 segundos. O cachorro também aponta.

Na feira e no parque, o que se esconde é uma **moeda antiga** por área. Ela paga 90 segundos do ganho da pessoa, até 1 mochila cheia.

**Conquistas.** São 31: por peças tiradas, por área limpa, por tipo de Escovão, por lojas, pedidos, barracas e plantas, e pela cidade.

## Como funciona
1. `src/regras/raros/raros.ts` escolhe os esconderijos pela semente da partida, e avisa com `raroRevelado` e `raroColetado`.
2. `src/regras/raros/pista-de-raro.ts` acha o raro escondido por perto.
3. `src/desenho/raros/raro.ts` o faz girar no chão e `src/desenho/raros/prateleira.ts` mostra os já achados.
4. `src/regras/regioes/moedas-antigas.ts` cuida das moedas.
5. `src/regras/conquistas/conquistas.ts` confere o que já foi cumprido, lendo o `src/regras/conquistas/resumo-da-partida.ts`.
6. `src/aplicacao/partida/conquistas.ts` guarda a conquista fora da partida. Começar do zero não a apaga.

Exemplo: o raro de um monte aparece na metade dele, não no fim.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| a lista, o valor, o brilho e a pista | `src/configuracao/raros/raros.ts` |
| as conquistas e o que pedem | `src/configuracao/conquistas/conquistas.ts` |
| nomes e descrições | `src/textos/pt-BR/ferramentas-e-raros.ts` e `src/textos/pt-BR/progresso.ts` |

## Cuidados
- O nome do raro é o nome do modelo e está no arquivo salvo. O código da conquista (`ALL_RARES`) é o que a loja da Steam vai conhecer. Nenhum dos dois muda.
- Uma área com raro esperando não fica pronta. Se um raro cair num lugar sem alcance, a área trava.
- Raro novo entra no fim da lista da área dele, para não trocar o esconderijo dos outros.
