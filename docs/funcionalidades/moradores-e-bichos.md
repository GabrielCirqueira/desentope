# Moradores e bichos
A gente que volta quando a praça melhora, o cachorro Caramelo e o gato.

## O que é
| Quem | Chega quando |
|---|---|
| Dona Cida | aos 4 minutos de jogo |
| Seu Jorge | no primeiro conserto |
| Seu Manoel | quando a padaria abre |
| Léo | quando a segunda área fica pronta |

Na feira e no parque, os quatro aparecem no primeiro conserto. Andam devagar entre dois pontos, param e olham por um instante quem passa a até 4 metros. Acenam só ao chegar e quando algo perto é consertado; no resto do tempo cruzam as mãos, põem no bolso, olham em volta ou o celular (`src/desenho/moradores/descanso.ts`). A cada duas lojas abertas vem mais uma pessoa passear. Com as oito abertas, há festa na fonte.

O **Caramelo** entra depois do pedido do Léo. Segue a pessoa a 3 metros, dá a volta em montes e objetos grandes, senta quando ela para e late para um raro escondido a até 10 metros. O **gato** dorme nos cantos limpos, muda de lugar a cada 5 minutos e foge de quem corre perto. E faz carinho nos dois.

## Como funciona
O lugar de cada morador não é guardado: sai de uma conta com o relógio da partida, em `src/regras/moradores/moradores.ts`. A mesma hora dá sempre o mesmo lugar.

Os bichos se movem a cada passo: `src/regras/moradores/cachorro.ts` e `src/regras/moradores/gato.ts`, chamados por `src/regras/moradores/bichos.ts`. O caminho do cachorro entre os montes sai de `src/regras/moradores/contornar-montes.ts` e `src/regras/moradores/achar-desvio.ts`.

No desenho, `src/desenho/moradores/multidao.ts` desenha toda a gente em grupo, `src/desenho/moradores/uma-pessoa.ts` cuida da chegada e da saída, e `src/desenho/moradores/movimentos.ts` mexe braços, pernas e cabeça. Quem senta usa uma cópia das pernas e do corpo já dobrada, feita na carga por `src/desenho/moradores/corpo-sentado.ts`.

Na praça e na feira, duas pessoas do mesmo modelo que andam ou sentam ficam a 15 metros ou mais, menos nas festas em roda. Os iguais usam roupas de cores diferentes, entre 5. No parque as mesas são perto umas das outras, e a regra é só não ficar ao lado de alguém igual.

Exemplo: Dona Cida anda entre dois pontos da calçada, a 90 centímetros por segundo, e espera 25 segundos em cada um.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| quem são, por onde andam, a festa | `src/configuracao/moradores/moradores.ts` |
| quando cada um chega | `src/regras/moradores/moradores.ts` |
| distâncias do cachorro e do gato | `src/configuracao/moradores/bichos.ts` |
| tamanho e movimento na tela | `src/configuracao/moradores/moradores-na-tela.ts` |
| fregueses da feira | `src/configuracao/feira/fregueses.ts` |

## Cuidados
- As paradas são linha reta. Confira se não atravessam banco, barraca ou objeto grande.
- Os bichos não vão para o arquivo salvo. Ao abrir, o cachorro aparece ao lado da pessoa.
- Há uma opção para o cachorro não acompanhar. Quem depende dele precisa funcionar sem ele.
- Para uma pessoa nova, siga `docs/guias/criar-um-morador.md`.
