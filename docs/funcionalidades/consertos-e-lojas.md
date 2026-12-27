# Consertos e lojas
Trazer a praça de volta: arrumar o que quebrou e reabrir as portas fechadas.

## O que é
**Consertos.** A praça tem 8, um por área: banco ($15), mesa do café ($50), carrinho de pipoca ($300), canteiro ($1.200), balanço ($3.500), ponto de ônibus ($10.000), poste ($20.000) e fonte ($45.000). O chão em volta precisa estar limpo num raio de 2,5 metros. Segura-se E por 2,4 segundos. Com um morador a até 12 metros, volta uma caixinha de 10%.

**Lojas.** Também são 8. Cada uma libera quando a área dela fica limpa. Paga-se uma vez, arrancam-se três tábuas segurando E, e a porta sobe.

| Loja | Preço | O que dá para sempre |
|---|---|---|
| Padaria | $70 | andar 10% mais rápido |
| Mercado | $300 | mochila 15% maior |
| Sorveteria | $1.500 | o "Sem parar" espera 0,8 segundo a mais |
| Floricultura | $5.500 | consertos 15% mais baratos |
| Livraria | $16.000 | mostra quantos raros faltam |
| Barbearia | $48.000 | pedidos pagam 25% a mais |
| Farmácia | $100.000 | 10% mais força |
| Bar | $220.000 | carga cheia paga 20% a mais |

Loja aberta paga **aluguel**: 0,6% do preço por minuto, juntando até 8 minutos. Passar perto da porta recolhe, com pelo menos 1 minuto e $2 juntados; os centavos continuam juntando. Várias lojas em sequência somam num aviso só, "Aluguel: $1.240". Na porta, no mapa e no caderno, a ficha da loja diz a vantagem e quanto ela rende por minuto (`src/interface/pecas/ficha-da-loja.ts`).

## Como funciona
1. `src/regras/reabertura/passo-do-conserto.ts` recebe o E segurado e vê o que está ao alcance.
2. `src/regras/reabertura/limpo-em-volta.ts` olha se o chão em volta já dá.
3. `src/regras/reabertura/consertos.ts` cobra e avisa com `consertoPronto`. `src/regras/reabertura/lojas.ts` faz o mesmo com `tabuaDaLoja` e `lojaAberta`.
4. `src/regras/reabertura/vantagens-das-lojas.ts` soma o que as lojas abertas dão.
5. `src/desenho/reabertura/consertos-na-cena.ts` troca a peça quebrada pela inteira. `src/desenho/reabertura/porta-da-loja.ts` solta as tábuas.

Exemplo: parou na segunda tábua? As duas ficam arrancadas e o preço não é cobrado de novo.

As barracas da feira e as plantas do parque usam a mesma regra dos consertos.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| lista, lugar e preço dos consertos | `src/configuracao/reabertura/consertos.ts` |
| lista, preço, vantagens e aluguel das lojas | `src/configuracao/reabertura/lojas.ts` |
| avisos na tela | `src/configuracao/painel/avisos-da-reabertura.ts` |

## Cuidados
- A ordem das duas listas segue a das áreas e está no arquivo salvo. Não reordene.
- O primeiro conserto não espera o concreto nem as manchas, porque quem está começando não tem como tirá-los.
- As listas de feito e não feito podem ter buracos. Percorra a tabela da região, não a lista guardada.
