# Áreas e lixo
Como a praça se divide e como o lixo se espalha por ela.

## O que é
A praça tem **8 áreas**, cada uma com um material. Quanto mais adiante, mais duro de tirar e mais valioso.

| Área | Peças | Vale por peça |
|---|---|---|
| Folhas | 150 | $1 |
| Sacos | 350 | $2 |
| Garrafas | 700 | $6 |
| Lama | 1.100 | $14 |
| Madeira | 1.500 | $31 |
| Pneus | 1.900 | $77 |
| Metal | 2.100 | $181 |
| Concreto | 2.200 | $432 |

São 10.000 peças ao todo, divididas em soltos no chão, montes, objetos grandes, manchas e um ralo por área. A feira e o parque têm 6 áreas cada, com dois materiais misturados.

O concreto rende tanto que os montes e os objetos grandes dele só saem com 4 áreas limpas.

Quando faltam 10 peças ou menos, um feixe de luz mostra onde elas estão. Uma área fica pronta sem peça, sem raro esperando e com o chão limpo.

A mancha é óleo (preto brilhante, com um colorido fraco só de lado), limo (verde) ou ferrugem (laranja escura e fosca), para não ser confundida com o lodo. É pintura no piso, sem grossura: não boia, não fica em banco, carro ou parede (`src/regras/lixo/espalhamento/deitar-manchas.ts` a leva para o chão livre mais próximo) e some de fora para dentro. Olhando uma com outra ferramenta, a mira diz "Mancha" e a tecla certa.

## Como funciona
No começo da partida, `src/regras/lixo/espalhamento/espalhar.ts` sorteia o lugar de cada coisa, pela semente:

1. `src/regras/lixo/espalhamento/lugares.ts` acha os pontos aonde a pessoa consegue chegar.
2. `src/regras/lixo/espalhamento/espalhar-montes-e-grandes.ts` põe os maiores primeiro.
3. `src/regras/lixo/espalhamento/espalhar-sujeira.ts` e `src/regras/lixo/espalhamento/espalhar-soltos.ts` preenchem o resto.
4. `src/regras/lixo/espalhamento/lugar-livre.ts` garante que nada cai em parede, caminho ou em cima de outro.

Durante o jogo, `src/regras/lixo/areas/area-pronta.ts` percebe quando uma área acabou e avisa com `areaLimpa`. A luz do que falta é `src/desenho/lixo/areas/localizador-do-que-falta.ts`.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| quantas peças, montes e manchas há em cada área | `src/configuracao/lixo/areas-da-praca.ts` |
| quanto vale e quanto resiste cada material | `src/configuracao/lixo/areas-da-praca.ts` |
| onde fica o centro de cada área e o caminho livre do começo | `src/configuracao/lixo/espalhamento.ts` |
| quando o feixe de luz aparece | `src/configuracao/lixo/area-quase-limpa.ts` |

## Cuidados
- **A ordem do sorteio não pode mudar.** Uma chamada a mais ao sorteio muda o lugar de tudo que vem depois, e as partidas salvas deixam de combinar com o mapa.
- Se mudar as quantidades de propósito, aumente `versaoDoMapa` em `src/configuracao/partida/salvamento.ts`. É ela que avisa que a partida antiga é de outro mapa.
- `indiceDaArea` conta de 0 a 7 na ordem da tabela. Em alguns lugares o número mostrado para a pessoa começa em 1.
