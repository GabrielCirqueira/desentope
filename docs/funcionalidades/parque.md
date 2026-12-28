# Parque
A terceira região: plantar, regar, montar os brinquedos e sentar.

**Cara própria.** Em volta não há vitrine: o térreo é parede cega com sebe, muro baixo com grade e árvores (`region-park.json`). A lama é um oliva claro com folhas por cima, e a sujeira cobre pouco as peças dos montes (`aparencia-das-regioes.ts`).

## O que é
O parque tem 6 áreas e 21 lugares vazios: 10 árvores, 8 canteiros e 3 brinquedos.

**Plantar** custa **adubo**, não dinheiro. Cada peça de folha ou lama vendida no parque dá 1 de adubo. Segura-se E por 1 segundo, a pá bate três vezes e a muda cresce em 2 segundos. Regada em até 1 minuto, a árvore fica 15% maior e paga $120.

**Brinquedos.** Balanço ($6.000), escorregador ($7.000) e gangorra ($5.500). Montados, E usa: a câmera vai junto. O coreto e os bancos também se usam.

Quanto mais plantas, mais borboletas e passarinhos. Com o parque meio limpo, crianças brincam, e os visitantes se sentam às mesas e ao coreto.

O parque também paga o aluguel das barracas da feira a quem passa por elas.

## Como funciona
1. `src/regras/reabertura/consertos.ts` cuida de plantar e montar, com o preço em adubo quando é planta.
2. `src/regras/parque/rega.ts` liga o jato da mangueira às mudas novas.
3. `src/regras/parque/brinquedo-perto.ts` acha o brinquedo ao alcance, e `src/regras/parque/brinquedos.ts` começa o uso.
4. `src/regras/parque/movimento-dos-brinquedos.ts` tem o caminho de cada brinquedo. A **mesma conta** serve à câmera, ao Léo e às crianças.
5. `src/desenho/parque/passeio-no-brinquedo.ts` leva a câmera. `src/desenho/parque/planta-crescendo.ts` faz a muda subir. `src/desenho/parque/vida-do-parque.ts` traz os bichos.

Exemplo: a primeira árvore custa $800 na tabela. Dividido por 20, são 40 de adubo.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| peças e valor das áreas | `src/configuracao/parque/areas-do-parque.ts` |
| preço das plantas e brinquedos | `src/configuracao/regioes/o-que-fazer-nos-lugares-vazios.ts` |
| tempo de plantar e crescer | `src/configuracao/parque/plantio.ts` |
| rega e adubo | `src/configuracao/parque/rega.ts` |
| o movimento dos brinquedos | `src/configuracao/parque/movimento-dos-brinquedos.ts` |

## Cuidados
- Mudar o caminho de um brinquedo muda a câmera e as crianças juntas. Olhe os dois.
- Usar um brinquedo não move a pessoa no mundo: só a câmera passeia. Ao sair, ela está onde estava.
- Sem folha e lama à venda não há adubo. Se diminuir esses materiais, as plantas podem ficar impossíveis.
