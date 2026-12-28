# Áreas e lixo
Como a praça se divide e como o lixo se espalha por ela.

## O que é
A praça tem **8 áreas**, cada uma com um material. Quanto mais adiante, mais duro de tirar e mais valioso.

| Área | Material | Peças | Vale por peça | Objetos grandes |
|---|---|---|---|---|
| 1 | Folhas | 150 | $1 | não |
| 2 | Sacos | 350 | $2 | não |
| 3 | Garrafas | 700 | $6 | não |
| 4 | Lama | 1.100 | $14 | não |
| 5 | Lama e garrafas | 1.500 | $31 | não |
| 6 | Pneus | 1.900 | $77 | sim |
| 7 | Metal | 2.100 | $181 | sim |
| 8 | Pneus e metal | 2.200 | $432 | sim |

São 10.000 peças ao todo, divididas em soltos no chão, montes, objetos grandes e um ralo por área. A praça não tem madeira, concreto nem mancha. A feira e o parque têm 6 áreas cada, com dois materiais misturados: a feira não tem concreto, e no parque ele aparece nas áreas 1, 4 e 5.

**Cada lixo na fase da ferramenta dele.** Partida salva antes do lote 21 continua no mapa antigo (praça com Madeira e Concreto nas áreas 5 e 8, e manchas). A escolha é feita num lugar só, `src/configuracao/regioes/areas-por-mapa.ts`, pela versão do mapa guardada na partida.

A última área rende tanto que os montes e os objetos grandes dela só saem com 4 áreas limpas.

Quando faltam 10 peças ou menos, um feixe de luz mostra onde elas estão. Uma área fica pronta sem peça, sem raro esperando e com o chão limpo.

A mancha é óleo (preto brilhante, com um colorido fraco só de lado), limo (verde) ou ferrugem (laranja escura e fosca), para não ser confundida com o lodo. É pintura no piso, sem grossura: não boia, não fica em banco, carro ou parede (`src/regras/lixo/espalhamento/deitar-manchas.ts` a leva para o chão livre mais próximo) e some de fora para dentro. Olhando uma com outra ferramenta, a mira diz "Mancha" e a tecla certa.

## Como funciona
No começo da partida, `src/regras/lixo/espalhamento/espalhar.ts` sorteia o lugar de cada coisa, pela semente:

1. `src/regras/lixo/espalhamento/lugares.ts` acha os pontos aonde a pessoa consegue chegar.
2. `src/regras/lixo/espalhamento/espalhar-montes-e-grandes.ts` põe os maiores primeiro.
3. `src/regras/lixo/espalhamento/espalhar-sujeira.ts` e `src/regras/lixo/espalhamento/espalhar-soltos.ts` preenchem o resto.
4. `src/regras/lixo/espalhamento/lugar-livre.ts` garante que nada cai em parede, caminho ou em cima de outro.

Durante o jogo, `src/regras/lixo/areas/area-pronta.ts` percebe quando uma área acabou e avisa com `areaLimpa`. A luz do que falta é `src/desenho/lixo/areas/localizador-do-que-falta.ts`.

### O que falta numa área quase limpa

Com 95% das peças tiradas (sem contar o ralo), o cartão troca a porcentagem pela lista do que falta, uma seta em volta da mira aponta o resto mais perto e ele ganha um contorno claro que pulsa. O contorno aparece através de banco e bicicleta, onde o resto costuma ficar. Primeiro vem o que se pega ou se lava, depois o ralo e, por último, a lama, que escorre sozinha quando sobra pouca. O pedido aceito e a missão marcada passam na frente da seta.

### As últimas três coisas da região

Com até três coisas faltando na região inteira, cada uma ganha uma coluna de luz que atravessa os objetos, e o cartão diz o nome e o lugar da mais perto: "Última mancha: atrás do banco, a 12 m". As regras estão em `src/regras/lixo/areas/ultimos-da-regiao.ts` e os objetos que servem de referência em `src/configuracao/missoes/referencias-do-mapa.ts`.

A seta é sempre uma só (`src/interface/painel/mira/qual-seta.ts`): a da caçamba com a mochila cheia, o resto de uma área com 95% ou mais (mesmo com a pessoa em outra área), o pedido aceito ou a missão marcada. Marcada outra missão no caderno, ela passa na frente do resto. Com o lugar atrás da pessoa ela fica presa na beira da tela, e some a 3 metros dele.

Um lixo aonde ninguém chega conta como limpo, é pago, e o lugar dele sai no console como aviso.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| quantas peças, montes e manchas há em cada área | `src/configuracao/lixo/areas-da-praca.ts` e `src/configuracao/regioes/areas-por-mapa.ts` |
| quanto vale e quanto resiste cada material | `src/configuracao/lixo/areas-da-praca.ts` |
| onde fica o centro de cada área e o caminho livre do começo | `src/configuracao/lixo/espalhamento.ts` |
| a seta e o contorno do resto | `src/configuracao/lixo/resto-da-area.ts` |
| quando o feixe de luz aparece | `src/configuracao/lixo/area-quase-limpa.ts` |

## Cuidados
- **A ordem do sorteio não pode mudar.** Uma chamada a mais ao sorteio muda o lugar de tudo que vem depois, e as partidas salvas deixam de combinar com o mapa.
- Se mudar as quantidades de propósito, aumente `versaoDoMapa` em `src/configuracao/partida/salvamento.ts` e acrescente a tabela em `areas-por-mapa.ts`; as versões antigas continuam lá para as partidas salvas abrirem.
- `indiceDaArea` conta de 0 a 7 na ordem da tabela. Em alguns lugares o número mostrado para a pessoa começa em 1.
