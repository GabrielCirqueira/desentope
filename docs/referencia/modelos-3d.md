# Modelos 3D: pastas, registro, carga e uso

Gerado por `scripts/registro/documento-dos-modelos.ts` em 2026-12-24. Para refazer: `npx vite-node scripts/registro/documento-dos-modelos.ts`.

## Como o jogo usa as duas pastas

- `public/models/` é o original (alvos vistos de perto, ferramentas, raros, estações). `public/models-light/` é o leve, com os mesmos nomes, partes e encaixes.
- `config/quality.ts` aponta `modelsDir: 'models'` nos três níveis (Leve, Normal, Alta): a pasta do nível é sempre a normal. A leve é carregada à parte (`ModelStore.loadLight`, em `render/model-loader.ts`).
- Carga na abertura (`app/main.ts`): a pasta normal recebe as camadas, ferramentas, raros, alvos e ferramentas de chão; a leve recebe os alvos com detalhe e o mapa da praça. O mapa só existe na versão leve: a normal dele não é carregada.
- O mapa (`render/layout-view.ts`) desenha **sempre a leve**. Solto, monte e objeto grande (`render/target-pools.ts`) usam a leve de longe e a normal dentro de `normalDrawMeters` (5, 9 ou 25 m por nível). Sujeira e ralo ficam na normal.

## Resumo

| O quê | Quantidade |
|---|---|
| Arquivos em `public/models/` | 319 |
| Arquivos em `public/models-light/` | 319 |
| Modelos no registro (`config/models.ts`) | 319 |
| Com as duas versões | 319 |
| Carregados no jogo (normal) | 109 |
| Carregados no jogo (leve) | 111 |
| Cadastrados e guardados, sem carga (reserva) | 156 |
| Com algum achado abaixo | 4 |

## Tabela completa

Colunas: **N** e **L** = existe o arquivo normal / leve. **Reg.** = está em `config/models.ts`. **Carga N / L** = o jogo carrega a versão. **Código** = o nome aparece entre aspas em `src/`. **Papel** = como o desenho usa. **Achado** = o que revisar.

### `big/` (20)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `arcade` | lote9 | 76 | 46 | sim | **não** | **não** | **não** | — | sem uso |
| `bathtub` | lote3 | 31 | 23 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `concrete-mixer` | lote9 | 79 | 65 | sim | **não** | **não** | **não** | — | sem uso |
| `filing-cabinet` | lote9 | 76 | 36 | sim | **não** | **não** | **não** | — | sem uso |
| `fridge` | lote3 | 33 | 23 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `kiddie-pool` | lote9 | 53 | 39 | sim | **não** | **não** | **não** | — | sem uso |
| `mattress` | lote3 | 26 | 26 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `old-tv` | lote3 | 29 | 22 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `piano` | lote9 | 129 | 60 | sim | **não** | **não** | **não** | — | sem uso |
| `pool-table` | lote9 | 108 | 70 | sim | **não** | **não** | **não** | — | sem uso |
| `rowboat` | lote9 | 59 | 37 | sim | **não** | **não** | **não** | — | sem uso |
| `shopping-cart` | lote3 | 48 | 30 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `sofa` | lote3 | 32 | 22 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `stove` | lote3 | 41 | 29 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `toilet` | lote3 | 27 | 20 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `tractor-tire` | lote3 | 28 | 26 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `vending-machine` | lote9 | 145 | 72 | sim | **não** | **não** | **não** | — | sem uso |
| `wardrobe` | lote3 | 32 | 20 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `washing-machine` | lote3 | 26 | 20 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `water-tank` | lote9 | 50 | 36 | sim | **não** | **não** | **não** | — | sem uso |

### `clog/` (11)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `drain` | lote1 | 238 | 97 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `final-plug` | lote2 | 143 | 70 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `layer-1-leaves` | lote1 | 1617 | 515 | sim | **não** | **não** | **não** | — | sem uso |
| `layer-2-bags` | lote1 | 1573 | 478 | sim | **não** | **não** | **não** | — | sem uso |
| `layer-3-bottles` | lote2 | 1690 | 653 | sim | **não** | **não** | **não** | — | sem uso |
| `layer-4-mud` | lote2 | 1487 | 360 | sim | **não** | **não** | **não** | — | sem uso |
| `layer-5-wood` | lote2 | 2030 | 745 | sim | **não** | **não** | **não** | — | sem uso |
| `layer-6-tires` | lote2 | 1550 | 255 | sim | **não** | **não** | **não** | — | sem uso |
| `layer-7-metal` | lote2 | 1833 | 671 | sim | **não** | **não** | **não** | — | sem uso |
| `layer-8-concrete` | lote2 | 2004 | 528 | sim | **não** | **não** | **não** | — | sem uso |
| `pipe` | lote1 | 128 | 58 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |

### `dirt/` (7)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `moss-patch` | lote3 | 20 | 15 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `mud-splat-a` | lote3 | 21 | 15 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `mud-splat-b` | lote3 | 21 | 16 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `mud-splat-c` | lote3 | 20 | 16 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `oil-stain` | lote3 | 16 | 14 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `puddle` | lote3 | 16 | 14 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `weeds` | lote3 | 25 | 14 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |

### `drains/` (4)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `clog-leaves` | lote3 | 118 | 74 | sim | **não** | **não** | **não** | — | sem uso |
| `clog-trash` | lote3 | 187 | 84 | sim | **não** | **não** | **não** | — | sem uso |
| `drain-gutter` | lote3 | 25 | 25 | sim | **não** | **não** | **não** | — | sem uso |
| `drain-small` | lote3 | 52 | 28 | sim | sim | sim | sim | mapa da praça: desenhado com a versão leve | normal carregada sem ser desenhada |

### `kit/` (63)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `bollard` | lote3 | 11 | 11 | sim | **não** | **não** | **não** | — | sem uso |
| `building-a-balcony` | lote3 | 28 | 28 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-a-blank` | lote3 | 6 | 6 | sim | **não** | **não** | **não** | — | sem uso |
| `building-a-windows` | lote3 | 34 | 34 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-b-balcony` | lote3 | 31 | 31 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-b-blank` | lote3 | 12 | 12 | sim | **não** | **não** | **não** | — | sem uso |
| `building-b-windows` | lote3 | 14 | 14 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-c-balcony` | lote3 | 31 | 31 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-c-blank` | lote3 | 6 | 6 | sim | **não** | **não** | **não** | — | sem uso |
| `building-c-windows` | lote3 | 14 | 14 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-door` | lote3 | 32 | 21 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-roof` | lote3 | 10 | 10 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-roof-tank` | lote3 | 23 | 23 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-shop-blue` | lote3 | 27 | 27 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-shop-green` | lote3 | 27 | 27 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `building-shop-red` | lote3 | 27 | 27 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `curb-corner` | lote3 | 8 | 8 | sim | **não** | **não** | **não** | — | sem uso |
| `curb-ramp` | lote3 | 7 | 7 | sim | **não** | **não** | **não** | — | sem uso |
| `curb-straight` | lote3 | 8 | 8 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `edge-pipe` | lote3 | 16 | 16 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `edge-post` | lote3 | 12 | 12 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `edge-ramp` | lote3 | 14 | 14 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `edge-stairs` | lote3 | 12 | 12 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `edge-wall` | lote3 | 9 | 9 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `fence-gate` | lote3 | 23 | 23 | sim | **não** | **não** | **não** | — | sem uso |
| `fence-post` | lote3 | 11 | 11 | sim | **não** | **não** | **não** | — | sem uso |
| `fence-rail` | lote3 | 18 | 18 | sim | **não** | **não** | **não** | — | sem uso |
| `floor-border` | lote3 | 16 | 16 | sim | **não** | **não** | **não** | — | sem uso |
| `floor-border-corner` | lote3 | 16 | 16 | sim | **não** | **não** | **não** | — | sem uso |
| `floor-brick` | lote3 | 30 | 30 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `floor-center` | lote3 | 97 | 97 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `floor-deck` | lote3 | 12 | 12 | sim | **não** | **não** | **não** | — | sem uso |
| `floor-dirt` | lote3 | 16 | 16 | sim | **não** | **não** | **não** | — | sem uso |
| `floor-drain` | lote3 | 14 | 14 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `floor-grass` | lote3 | 22 | 22 | sim | **não** | **não** | **não** | — | sem uso |
| `floor-large` | lote3 | 8 | 8 | sim | **não** | **não** | **não** | — | sem uso |
| `floor-plain` | lote3 | 16 | 16 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `floor-plain-b` | lote3 | 16 | 16 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `floor-star` | lote3 | 19 | 19 | sim | **não** | **não** | **não** | — | sem uso |
| `floor-wave` | lote3 | 11 | 11 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `hedge` | lote3 | 22 | 22 | sim | **não** | **não** | **não** | — | sem uso |
| `hedge-post` | lote3 | 13 | 13 | sim | **não** | **não** | **não** | — | sem uso |
| `road-corner` | lote3 | 9 | 9 | sim | **não** | **não** | **não** | — | sem uso |
| `road-cross` | lote3 | 8 | 8 | sim | **não** | **não** | **não** | — | sem uso |
| `road-crosswalk` | lote3 | 14 | 14 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `road-end` | lote3 | 13 | 13 | sim | **não** | **não** | **não** | — | sem uso |
| `road-straight` | lote3 | 10 | 10 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `road-tee` | lote3 | 9 | 9 | sim | **não** | **não** | **não** | — | sem uso |
| `rope-post` | lote3 | 8 | 8 | sim | **não** | **não** | **não** | — | sem uso |
| `rope-rail` | lote3 | 17 | 17 | sim | **não** | **não** | **não** | — | sem uso |
| `shop-bakery` | lote9 | 95 | 72 | sim | **não** | **não** | **não** | — | sem uso |
| `shop-bar` | lote9 | 114 | 80 | sim | **não** | **não** | **não** | — | sem uso |
| `shop-barber` | lote9 | 105 | 73 | sim | **não** | **não** | **não** | — | sem uso |
| `shop-bookstore` | lote9 | 169 | 117 | sim | **não** | **não** | **não** | — | sem uso |
| `shop-closed` | lote9 | 163 | 55 | sim | **não** | **não** | **não** | — | sem uso |
| `shop-florist` | lote9 | 139 | 122 | sim | **não** | **não** | **não** | — | sem uso |
| `shop-icecream` | lote9 | 108 | 69 | sim | **não** | **não** | **não** | — | sem uso |
| `shop-market` | lote9 | 147 | 108 | sim | **não** | **não** | **não** | — | sem uso |
| `shop-pharmacy` | lote9 | 157 | 85 | sim | **não** | **não** | **não** | — | sem uso |
| `sidewalk-plain` | lote3 | 8 | 8 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `sidewalk-tree` | lote3 | 23 | 23 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `wall-low` | lote3 | 12 | 12 | sim | **não** | **não** | **não** | — | sem uso |
| `wall-low-post` | lote3 | 10 | 10 | sim | **não** | **não** | **não** | — | sem uso |

### `people/` (6)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `baker` | lote9 | 90 | 60 | sim | **não** | **não** | **não** | — | sem uso |
| `cat` | lote9 | 62 | 60 | sim | **não** | **não** | **não** | — | sem uso |
| `dog` | lote9 | 60 | 59 | sim | **não** | **não** | **não** | — | sem uso |
| `grandma` | lote9 | 94 | 60 | sim | **não** | **não** | **não** | — | sem uso |
| `kid` | lote9 | 91 | 60 | sim | **não** | **não** | **não** | — | sem uso |
| `man` | lote9 | 83 | 58 | sim | **não** | **não** | **não** | — | sem uso |

### `piles/` (28)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `bags` | lote3 | 230 | 84 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `bags-long` | lote8 | 257 | 99 | sim | **não** | **não** | **não** | — | sem uso |
| `bags-tall` | lote8 | 218 | 82 | sim | **não** | **não** | **não** | — | sem uso |
| `bottles` | lote3 | 337 | 155 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `bottles-crates` | lote8 | 303 | 186 | sim | **não** | **não** | **não** | — | sem uso |
| `bottles-long` | lote8 | 329 | 197 | sim | **não** | **não** | **não** | — | sem uso |
| `leaves-garden` | lote8 | 369 | 164 | sim | **não** | **não** | **não** | — | sem uso |
| `leaves-large` | lote3 | 289 | 209 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `leaves-long` | lote8 | 250 | 148 | sim | **não** | **não** | **não** | — | sem uso |
| `leaves-medium` | lote3 | 206 | 154 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `leaves-small` | lote3 | 118 | 91 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `leaves-tall` | lote8 | 239 | 139 | sim | **não** | **não** | **não** | — | sem uso |
| `metal` | lote3 | 325 | 145 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `metal-long` | lote8 | 311 | 190 | sim | **não** | **não** | **não** | — | sem uso |
| `metal-tall` | lote8 | 316 | 215 | sim | **não** | **não** | **não** | — | sem uso |
| `mixed` | lote3 | 333 | 125 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `mud` | lote3 | 240 | 70 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `mud-long` | lote8 | 276 | 120 | sim | **não** | **não** | **não** | — | sem uso |
| `mud-tall` | lote8 | 249 | 86 | sim | **não** | **não** | **não** | — | sem uso |
| `rubble` | lote3 | 357 | 107 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `rubble-long` | lote8 | 338 | 113 | sim | **não** | **não** | **não** | — | sem uso |
| `rubble-tall` | lote8 | 332 | 109 | sim | **não** | **não** | **não** | — | sem uso |
| `tires` | lote3 | 237 | 43 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `tires-row` | lote8 | 260 | 179 | sim | **não** | **não** | **não** | — | sem uso |
| `tires-stacks` | lote8 | 247 | 171 | sim | **não** | **não** | **não** | — | sem uso |
| `wood` | lote3 | 391 | 142 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `wood-pallets` | lote8 | 250 | 115 | sim | **não** | **não** | **não** | — | sem uso |
| `wood-tepee` | lote8 | 326 | 131 | sim | **não** | **não** | **não** | — | sem uso |

### `props/` (42)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `bench-broken` | lote9 | 69 | 38 | sim | **não** | **não** | **não** | — | sem uso |
| `bike-rack` | lote3 | 24 | 24 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `bus-stop` | lote3 | 26 | 23 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `bus-stop-broken` | lote9 | 39 | 31 | sim | **não** | **não** | **não** | — | sem uso |
| `bush` | lote3 | 18 | 18 | sim | **não** | **não** | **não** | — | sem uso |
| `cafe-table` | lote3 | 47 | 32 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `cafe-table-broken` | lote9 | 35 | 27 | sim | **não** | **não** | **não** | — | sem uso |
| `chess-table` | lote3 | 41 | 32 | sim | **não** | **não** | **não** | — | sem uso |
| `crate-tomato` | lote9 | 93 | 47 | sim | **não** | **não** | **não** | — | sem uso |
| `crate-wood` | lote9 | 61 | 31 | sim | **não** | **não** | **não** | — | sem uso |
| `flower-bed` | lote3 | 92 | 54 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `fountain` | lote3 | 60 | 38 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `fountain-broken` | lote9 | 52 | 38 | sim | **não** | **não** | **não** | — | sem uso |
| `gazebo` | lote3 | 118 | 83 | sim | **não** | **não** | **não** | — | sem uso |
| `grain-sacks` | lote9 | 72 | 47 | sim | **não** | **não** | **não** | — | sem uso |
| `hydrant` | lote3 | 17 | 17 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `lamp-globe` | lote3 | 15 | 15 | sim | **não** | **não** | **não** | — | sem uso |
| `lamp-post-broken` | lote9 | 54 | 36 | sim | **não** | **não** | **não** | — | sem uso |
| `mailbox` | lote3 | 11 | 11 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `market-scale` | lote9 | 42 | 33 | sim | **não** | **não** | **não** | — | sem uso |
| `monument` | lote3 | 37 | 23 | sim | **não** | **não** | **não** | — | sem uso |
| `palm` | lote3 | 57 | 40 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `phone-booth` | lote3 | 28 | 18 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `picnic-table` | lote3 | 20 | 20 | sim | **não** | **não** | **não** | — | sem uso |
| `planter-square` | lote3 | 40 | 23 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `planter-square-broken` | lote9 | 43 | 26 | sim | **não** | **não** | **não** | — | sem uso |
| `popcorn-cart` | lote3 | 67 | 38 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `popcorn-cart-broken` | lote9 | 38 | 35 | sim | **não** | **não** | **não** | — | sem uso |
| `recycling-bins` | lote3 | 40 | 20 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `scoreboard` | lote6 | 67 | 67 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `seesaw` | lote3 | 23 | 23 | sim | **não** | **não** | **não** | — | sem uso |
| `shopping-trolley` | lote9 | 75 | 51 | sim | **não** | **não** | **não** | — | sem uso |
| `slide` | lote3 | 24 | 24 | sim | **não** | **não** | **não** | — | sem uso |
| `stall-fish` | lote9 | 229 | 128 | sim | **não** | **não** | **não** | — | sem uso |
| `stall-fruit` | lote9 | 246 | 173 | sim | **não** | **não** | **não** | — | sem uso |
| `stall-pastel` | lote9 | 130 | 73 | sim | **não** | **não** | **não** | — | sem uso |
| `stop-sign` | lote3 | 11 | 11 | sim | **não** | **não** | **não** | — | sem uso |
| `street-sign` | lote3 | 14 | 14 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `swing` | lote3 | 22 | 22 | sim | **não** | **não** | **não** | — | sem uso |
| `swing-broken` | lote9 | 39 | 30 | sim | **não** | **não** | **não** | — | sem uso |
| `traffic-light` | lote3 | 19 | 19 | sim | **não** | **não** | **não** | — | sem uso |
| `tree-large` | lote3 | 30 | 22 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |

### `rares/` (24)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `beach-chair` | lote2 | 62 | 41 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `clover` | lote2 | 58 | 34 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `flip-flop` | lote2 | 60 | 31 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `fossil` | lote2 | 111 | 81 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `garden-gnome` | lote2 | 127 | 46 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `glasses` | lote2 | 65 | 35 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `golden-bicycle` | lote2 | 164 | 52 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `guitar` | lote2 | 84 | 39 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `helmet` | lote2 | 74 | 29 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `kite` | lote2 | 34 | 33 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `message-bottle` | lote2 | 59 | 40 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `nest` | lote2 | 141 | 42 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `old-coin` | lote2 | 133 | 47 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `old-phone` | lote2 | 71 | 33 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `paddle` | lote2 | 38 | 29 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `rubber-duck` | lote2 | 93 | 26 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `safe` | lote2 | 87 | 40 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `skateboard` | lote2 | 86 | 38 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `soccer-ball` | lote2 | 58 | 26 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `statue` | lote2 | 127 | 43 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `trophy` | lote2 | 121 | 38 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `umbrella` | lote2 | 74 | 46 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `wallet` | lote2 | 28 | 18 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `watch` | lote2 | 215 | 48 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |

### `scenery/` (16)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `bench` | lote1 | 121 | 48 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `bicycle` | lote1 | 164 | 80 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `building-a` | lote1 | 194 | 96 | sim | **não** | **não** | **não** | — | sem uso |
| `building-b` | lote1 | 208 | 73 | sim | **não** | **não** | **não** | — | sem uso |
| `building-c` | lote1 | 180 | 72 | sim | **não** | **não** | **não** | — | sem uso |
| `car` | lote1 | 525 | 182 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `cone` | lote1 | 41 | 19 | sim | **não** | **não** | **não** | — | sem uso |
| `lamp-post` | lote1 | 185 | 73 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `newsstand` | lote1 | 1058 | 298 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `planter` | lote1 | 376 | 87 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `platform` | lote1 | 740 | 513 | sim | **não** | **não** | **não** | — | sem uso |
| `plaza-floor` | lote1 | 408 | 252 | sim | **não** | **não** | **não** | — | sem uso |
| `sidewalk` | lote1 | 764 | 339 | sim | **não** | **não** | **não** | — | sem uso |
| `trash-bin` | lote1 | 82 | 40 | sim | **não** | **não** | **não** | — | sem uso |
| `tree` | lote1 | 175 | 83 | sim | **não** | sim | **não** | mapa da praça: desenhado com a versão leve | ok |
| `vacuum-truck` | lote1 | 718 | 200 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |

### `stations/` (3)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `dumpster` | lote1 | 277 | 135 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |
| `shelf` | lote2 | 334 | 127 | sim | sim | sim | sim | mapa da praça: desenhado com a versão leve | normal carregada sem ser desenhada |
| `shop` | lote1 | 733 | 335 | sim | **não** | sim | sim | mapa da praça: desenhado com a versão leve | ok |

### `tools/` (33)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `axe` | lote8 | 38 | 38 | sim | **não** | **não** | sim | — | citado no código, mas nada o carrega |
| `axe-2` | lote8 | 44 | 44 | sim | **não** | **não** | **não** | — | sem uso |
| `axe-3` | lote8 | 74 | 74 | sim | **não** | **não** | **não** | — | sem uso |
| `broom` | lote3 | 43 | 43 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `crowbar` | lote8 | 45 | 45 | sim | **não** | **não** | **não** | — | sem uso |
| `floor-scrubber` | lote6 | 86 | 86 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `grabber` | lote3 | 40 | 40 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `grabber-2` | lote8 | 62 | 62 | sim | **não** | **não** | **não** | — | sem uso |
| `grabber-3` | lote8 | 90 | 90 | sim | **não** | **não** | **não** | — | sem uso |
| `hand` | lote1 | 132 | 80 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `hand-brush` | lote6 | 98 | 98 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `hook` | lote2 | 104 | 70 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `hook-2` | lote8 | 132 | 91 | sim | **não** | **não** | **não** | — | sem uso |
| `hook-3` | lote8 | 137 | 91 | sim | **não** | **não** | **não** | — | sem uso |
| `hose` | lote2 | 100 | 53 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `hose-2` | lote8 | 55 | 55 | sim | **não** | **não** | **não** | — | sem uso |
| `hose-3` | lote8 | 59 | 59 | sim | **não** | **não** | **não** | — | sem uso |
| `leaf-blower` | lote3 | 36 | 36 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `mega-scrubber` | lote6 | 117 | 117 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `mop` | lote6 | 122 | 122 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `push-broom` | lote6 | 99 | 99 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `rake` | lote3 | 58 | 58 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `rake-2` | lote8 | 94 | 83 | sim | **não** | **não** | **não** | — | sem uso |
| `rake-3` | lote8 | 144 | 99 | sim | **não** | **não** | **não** | — | sem uso |
| `shovel` | lote1 | 68 | 57 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `shovel-2` | lote8 | 38 | 38 | sim | **não** | **não** | **não** | — | sem uso |
| `shovel-3` | lote8 | 74 | 74 | sim | **não** | **não** | **não** | — | sem uso |
| `sledgehammer` | lote8 | 42 | 42 | sim | **não** | **não** | sim | — | citado no código, mas nada o carrega |
| `sledgehammer-2` | lote8 | 48 | 48 | sim | **não** | **não** | **não** | — | sem uso |
| `sledgehammer-3` | lote8 | 42 | 42 | sim | **não** | **não** | **não** | — | sem uso |
| `squeegee` | lote6 | 42 | 42 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `suction` | lote2 | 260 | 156 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `wheelbarrow` | lote3 | 42 | 42 | sim | **não** | **não** | **não** | — | sem uso |

### `trash/` (61)

| Modelo | Grupo | N (KB) | L (KB) | Reg. | Carga N | Carga L | Código | Papel | Achado |
|---|---|---|---|---|---|---|---|---|---|
| `apple-core` | lote3 | 13 | 13 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `bag-black` | lote1 | 24 | 16 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `bag-recycle` | lote8 | 23 | 14 | sim | **não** | **não** | **não** | — | sem uso |
| `bag-torn` | lote1 | 29 | 15 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `bag-white` | lote1 | 28 | 16 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `banana-peel` | lote3 | 12 | 12 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `bike-wheel` | lote8 | 23 | 21 | sim | **não** | **não** | **não** | — | sem uso |
| `bottle` | lote2 | 22 | 18 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `bottle-crushed` | lote2 | 22 | 18 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `branch` | lote8 | 21 | 18 | sim | **não** | **não** | **não** | — | sem uso |
| `bricks` | lote8 | 21 | 21 | sim | **não** | **não** | **não** | — | sem uso |
| `bucket` | lote8 | 19 | 15 | sim | **não** | **não** | **não** | — | sem uso |
| `can` | lote2 | 20 | 19 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `cardboard-box` | lote3 | 11 | 11 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `chair-broken` | lote8 | 35 | 19 | sim | **não** | **não** | **não** | — | sem uso |
| `concrete-block` | lote2 | 31 | 19 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `concrete-pipe` | lote8 | 15 | 15 | sim | **não** | **não** | **não** | — | sem uso |
| `concrete-rebar` | lote2 | 29 | 18 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `crate-broken` | lote2 | 67 | 25 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `egg-carton` | lote3 | 32 | 22 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `fish-bone` | lote3 | 13 | 13 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `flower-pot` | lote8 | 17 | 16 | sim | **não** | **não** | **não** | — | sem uso |
| `fruit-net` | lote8 | 29 | 35 | sim | **não** | **não** | **não** | — | sem uso |
| `frying-pan` | lote8 | 15 | 15 | sim | **não** | **não** | **não** | — | sem uso |
| `gear` | lote2 | 36 | 28 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `glass-bottle` | lote8 | 13 | 13 | sim | **não** | **não** | **não** | — | sem uso |
| `hubcap` | lote2 | 30 | 18 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `inner-tube` | lote8 | 13 | 14 | sim | **não** | **não** | **não** | — | sem uso |
| `jar` | lote8 | 14 | 14 | sim | **não** | **não** | **não** | — | sem uso |
| `jug` | lote2 | 26 | 20 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `leaf-thin` | lote1 | 15 | 9 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `leaf-wide` | lote1 | 16 | 9 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `log` | lote2 | 29 | 24 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `metal-pipe` | lote2 | 28 | 17 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `metal-sheet` | lote2 | 24 | 17 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `milk-carton` | lote3 | 10 | 10 | sim | **não** | **não** | **não** | — | sem uso |
| `mud-big` | lote2 | 21 | 12 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `mud-roots` | lote8 | 28 | 19 | sim | **não** | **não** | **não** | — | sem uso |
| `mud-slab` | lote2 | 29 | 15 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `mud-small` | lote2 | 17 | 12 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `newspaper` | lote3 | 15 | 15 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `old-flowers` | lote8 | 29 | 26 | sim | **não** | **não** | **não** | — | sem uso |
| `old-shoe` | lote3 | 16 | 16 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `paint-can` | lote8 | 30 | 16 | sim | **não** | **não** | **não** | — | sem uso |
| `pallet` | lote8 | 34 | 18 | sim | **não** | **não** | **não** | — | sem uso |
| `palm-leaf` | lote8 | 26 | 24 | sim | **não** | **não** | **não** | — | sem uso |
| `paper-cup` | lote3 | 11 | 11 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `pine-cone` | lote8 | 47 | 24 | sim | **não** | **não** | **não** | — | sem uso |
| `pizza-box` | lote3 | 17 | 17 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `plank` | lote2 | 22 | 19 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `rain-boot` | lote8 | 20 | 16 | sim | **não** | **não** | **não** | — | sem uso |
| `sack-burlap` | lote8 | 21 | 13 | sim | **não** | **não** | **não** | — | sem uso |
| `shampoo` | lote8 | 19 | 19 | sim | **não** | **não** | **não** | — | sem uso |
| `snack-bag` | lote3 | 10 | 10 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `stone` | lote2 | 23 | 12 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `tile-shards` | lote8 | 13 | 13 | sim | **não** | **não** | **não** | — | sem uso |
| `tin-can` | lote3 | 15 | 18 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `tire-car` | lote2 | 32 | 20 | sim | sim | **não** | sim | só a versão do nível (normal) | ok |
| `tire-half` | lote8 | 23 | 17 | sim | **não** | **não** | **não** | — | sem uso |
| `tire-motorcycle` | lote2 | 33 | 24 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |
| `twig-leaves` | lote1 | 17 | 11 | sim | sim | sim | sim | alvo: leve de longe, normal de perto | ok |

## Revisão

### 1. Pasta × registro × código

- Arquivos sem registro: nenhum.
- Registrados sem arquivo, ou sem uma das versões: nenhum.
- As duas pastas têm a mesma quantidade de arquivos (319 e 319).

### 2. Carga × desenho

- **Mapa só na versão leve:** 54 modelos (kit e enfeites). `render/layout-view.ts` desenha só a leve, e desde a M20 a normal deles não é mais carregada (antes era baixada e lida sem nunca entrar na cena).
- O modelo `final-plug` e os raros são desenhados só na versão normal (a leve existe, mas não é carregada).

### 3. Reserva (cadastrados, guardados, sem carga)

São 156. Nenhum foi apagado, por decisão do dono:

- `big/`: `arcade`, `concrete-mixer`, `filing-cabinet`, `kiddie-pool`, `piano`, `pool-table`, `rowboat`, `vending-machine`, `water-tank`
- `clog/`: `layer-1-leaves`, `layer-2-bags`, `layer-3-bottles`, `layer-4-mud`, `layer-5-wood`, `layer-6-tires`, `layer-7-metal`, `layer-8-concrete`
- `drains/`: `clog-leaves`, `clog-trash`, `drain-gutter`
- `kit/`: `bollard`, `building-a-blank`, `building-b-blank`, `building-c-blank`, `curb-corner`, `curb-ramp`, `fence-gate`, `fence-post`, `fence-rail`, `floor-border`, `floor-border-corner`, `floor-deck`, `floor-dirt`, `floor-grass`, `floor-large`, `floor-star`, `hedge`, `hedge-post`, `road-corner`, `road-cross`, `road-end`, `road-tee`, `rope-post`, `rope-rail`, `shop-bakery`, `shop-bar`, `shop-barber`, `shop-bookstore`, `shop-closed`, `shop-florist`, `shop-icecream`, `shop-market`, `shop-pharmacy`, `wall-low`, `wall-low-post`
- `people/`: `baker`, `cat`, `dog`, `grandma`, `kid`, `man`
- `piles/`: `bags-long`, `bags-tall`, `bottles-crates`, `bottles-long`, `leaves-garden`, `leaves-long`, `leaves-tall`, `metal-long`, `metal-tall`, `mud-long`, `mud-tall`, `rubble-long`, `rubble-tall`, `tires-row`, `tires-stacks`, `wood-pallets`, `wood-tepee`
- `props/`: `bench-broken`, `bus-stop-broken`, `bush`, `cafe-table-broken`, `chess-table`, `crate-tomato`, `crate-wood`, `fountain-broken`, `gazebo`, `grain-sacks`, `lamp-globe`, `lamp-post-broken`, `market-scale`, `monument`, `picnic-table`, `planter-square-broken`, `popcorn-cart-broken`, `seesaw`, `shopping-trolley`, `slide`, `stall-fish`, `stall-fruit`, `stall-pastel`, `stop-sign`, `swing`, `swing-broken`, `traffic-light`
- `scenery/`: `building-a`, `building-b`, `building-c`, `cone`, `platform`, `plaza-floor`, `sidewalk`, `trash-bin`
- `tools/`: `axe`, `axe-2`, `axe-3`, `crowbar`, `grabber-2`, `grabber-3`, `hook-2`, `hook-3`, `hose-2`, `hose-3`, `rake-2`, `rake-3`, `shovel-2`, `shovel-3`, `sledgehammer`, `sledgehammer-2`, `sledgehammer-3`, `wheelbarrow`
- `trash/`: `bag-recycle`, `bike-wheel`, `branch`, `bricks`, `bucket`, `chair-broken`, `concrete-pipe`, `flower-pot`, `fruit-net`, `frying-pan`, `glass-bottle`, `inner-tube`, `jar`, `milk-carton`, `mud-roots`, `old-flowers`, `paint-can`, `pallet`, `palm-leaf`, `pine-cone`, `rain-boot`, `sack-burlap`, `shampoo`, `tile-shards`, `tire-half`

### 4. Modelos do lote 8

Chegaram 58 (ferramentas, lixos e montes). Estão cadastrados e nas duas pastas, mas **nenhum entra no sorteio da praça nem é carregado**: lixos e montes novos dependem do tópico 157, e o machado, a marreta e as versões 2 e 3 das ferramentas dos tópicos 153 e 155.

