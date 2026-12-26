# Modelos leves

Data: 23/12/2026. Gerados por `art/make_light.py` a partir de `public/models/`.

Mesmos nomes de arquivo, partes, encaixes, posições e paleta dos originais. O código só troca a pasta.

## Triângulos por pasta

| Pasta | Modelos | Original | Leve |
|---|---|---|---|
| `clog` | 11 | 314.146 | 81.628 |
| `rares` | 24 | 62.154 | 17.108 |
| `scenery` | 16 | 132.376 | 44.956 |
| `stations` | 3 | 29.295 | 10.539 |
| `tools` | 5 | 22.318 | 9.338 |
| `trash` | 25 | 14.064 | 7.759 |
| **Total** | **84** | **574.353** | **171.328** |

## Cena montada (soma dos modelos, não medida no jogo)

| Camada | Original | Leve, com 60 peças soltas |
|---|---|---|
| Folhas | 315 mil | 99 mil |
| Garrafas | 338 mil | 117 mil |
| Concreto | 323 mil | 109 mil |

Não inclui os raros na prateleira. Os 24 leves somam mais 17 mil e, no fim do jogo, podem passar de 120 mil. Desenhe os raros da prateleira só quando a pessoa estiver perto.

## Conferido

- 84 arquivos no gltf-validator: 0 erros e 0 avisos.
- Partes e encaixes com nome, posição, giro e escala iguais aos originais.
- Uma paleta só, idêntica à original.
- Comparação visual lado a lado. Ver `art/previews/light-vs-original.jpg`.

## Diferenças que dá para ver

- Tábuas e caixotes da madeira ficam mais finos, e algumas pontas, mais afiadas.
- Grades das varandas quase somem de longe.
- Blocos de camada têm contorno até 28 cm diferente. A colisão usa o cilindro das regras, então não muda.

## Quadros por segundo no jogo (23/12/2026)

Chrome 159 sem janela, janela de cerca de 1904×985, servidor de desenvolvimento, 8 s parado e 10 s puxando. Colunas de quadros: média / 1% piores. Mínima e baixa usam `models-light` e 60 peças soltas; média e alta usam `models`.

Com placa: `ANGLE (AMD, AMD Radeon RX 7600, Direct3D11)`.

| Nível | Parado | Puxando | Triângulos (pico) |
|---|---|---|---|
| mínima | 59,6 / 37,1 | 59,9 / 51,1 | 98.657 |
| baixa | 59,5 / 33,0 | 59,6 / 35,6 | 98.897 |
| média | 60,0 / 55,9 | 59,8 / 47,4 | 272.290 |
| alta | 60,0 / 58,3 | 60,0 / 59,2 | 282.794 |

Os 1% piores desta primeira rodada ficaram abaixo do normal (33 a 59). Repetindo só a mínima e a baixa, com a máquina menos carregada, deu 55,7 a 59,2. A rodada com carga alta não foi investigada além disso.

Sem placa: `ANGLE (Microsoft, Microsoft Basic Render Driver, Direct3D11)`.

| Nível | Parado | Puxando | Antes dos modelos leves (puxando) |
|---|---|---|---|
| mínima | 59,0 / 29,5 | 57,9 / 28,7 | 44,2 / 21,5 |
| baixa | 48,4 / 23,1 | 50,8 / 14,5 | 39,0 / 19,9 |
| média | 7,3 / 6,0 | 8,0 / 4,0 | 11,4 / 5,5 |
| alta | 6,8 / 5,0 | 8,0 / 2,9 | 11,5 / 6,3 |

- Cena nos níveis leves: cerca de 99 mil triângulos (meta: até 120 mil) e 28 chamadas de desenho (meta: até 100).
- Sem placa, a mínima passou de 44 para 58 quadros de média, e a baixa de 39 para 51. Os 1% piores continuam entre 14 e 30: ainda não são 30 quadros estáveis.
- Média e alta sem placa seguem injogáveis, como esperado (usam os modelos originais).

## Pendente

- Olhei só a praça parada no nível mínimo (60 quadros, 105 mil triângulos, quase igual ao original). Falta olhar em movimento: raros girando, ferramenta na mão, madeira e grades de perto. Só vi capturas e números, não joguei com eles.
- Os 1% piores sem placa (14 a 30) ainda ficam abaixo de uma meta de 30 estáveis.
- Medir em celular (os níveis leves são pensados para ele).
