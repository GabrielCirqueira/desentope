# Modelos 3D
Os modelos que existem, em que pastas estão e quais o jogo usa.

Gerado por script a partir do código; não edite à mão. Mudou um modelo ou onde ele aparece, rode `npx vite-node scripts/registro/documento-dos-modelos.ts`.

## Como o jogo usa as quatro pastas

| Par | De perto | De longe | Níveis |
|---|---|---|---|
| antigo | `public/models/` | `public/models-light/` | Leve |
| detalhado | `public/models-detail/` | `public/models-detail-far/` | Normal, Alto e Ultra |

- O mesmo modelo tem o mesmo nome, as mesmas partes e os mesmos encaixes nas quatro. O código pede pelo nome.
- O que falta numa pasta detalhada vem de outra, pela regra de `src/configuracao/qualidade/pastas-dos-modelos.ts`.
- O que o jogo carrega sai de `src/aplicacao/abertura/modelos-usados.ts` e, na feira e no parque, de `pegarModelosDaRegiao`.
- Qual arquivo cada nível desenha, modelo por modelo: [gráficos](../funcionalidades/graficos.md#cada-modelo-em-cada-nível).

## Resumo

São **319 modelos** cadastrados em `src/configuracao/cena/modelos.ts`: **226 em uso** e **93 guardados**.

| Pasta de `public/` | Arquivos | Em uso | Guardados |
|---|---|---|---|
| `models/` | 319 | 226 | 93 |
| `models-light/` | 319 | 226 | 93 |
| `models-detail/` | 303 | 226 | 77 |
| `models-detail-far/` | 234 | 172 | 62 |

Arquivos sem cadastro: nenhum.

## Quantas versões cada objeto tem

Um objeto tem no máximo quatro versões, uma por pasta. Nem todos têm as quatro.

| Versões | Objetos | Em uso | Guardados |
|---|---|---|---|
| 4 | 234 | 172 | 62 |
| 3 | 69 | 54 | 15 |
| 2 | 16 | 0 | 16 |

### Só 3 versões (69)

Falta: `models-detail-far`.

- `clog/` (3): `drain`, `final-plug`, `pipe`
- `dirt/` (7): `moss-patch`, `mud-splat-a`, `mud-splat-b`, `mud-splat-c`, `oil-stain`, `puddle`, `weeds`
- `drains/` (2): `drain-gutter`, `drain-small`
- `rares/` (24): `beach-chair`, `clover`, `flip-flop`, `fossil`, `garden-gnome`, `glasses`, `golden-bicycle`, `guitar`, `helmet`, `kite`, `message-bottle`, `nest`, `old-coin`, `old-phone`, `paddle`, `rubber-duck`, `safe`, `skateboard`, `soccer-ball`, `statue`, `trophy`, `umbrella`, `wallet`, `watch`
- `tools/` (33): `axe`, `axe-2`, `axe-3`, `broom`, `crowbar`, `floor-scrubber`, `grabber`, `grabber-2`, `grabber-3`, `hand`, `hand-brush`, `hook`, `hook-2`, `hook-3`, `hose`, `hose-2`, `hose-3`, `leaf-blower`, `mega-scrubber`, `mop`, `push-broom`, `rake`, `rake-2`, `rake-3`, `shovel`, `shovel-2`, `shovel-3`, `sledgehammer`, `sledgehammer-2`, `sledgehammer-3`, `squeegee`, `suction`, `wheelbarrow`

### Só 2 versões (16)

Falta: `models-detail` e `models-detail-far`.

- `clog/` (8): `layer-1-leaves`, `layer-2-bags`, `layer-3-bottles`, `layer-4-mud`, `layer-5-wood`, `layer-6-tires`, `layer-7-metal`, `layer-8-concrete`
- `drains/` (2): `clog-leaves`, `clog-trash`
- `scenery/` (6): `building-a`, `building-b`, `building-c`, `platform`, `plaza-floor`, `sidewalk`

## Todos os modelos

Os números são o tamanho do arquivo em KB; **—** quer dizer que a pasta não tem esse modelo.

### `big/` (20)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `arcade` | Objetos grandes | 76 | 46 | 218 | 38 |
| `bathtub` | Objetos grandes | 31 | 23 | 121 | 25 |
| `concrete-mixer` | Objetos grandes | 79 | 65 | 278 | 39 |
| `filing-cabinet` | Objetos grandes | 76 | 36 | 134 | 41 |
| `fridge` | Objetos grandes | 33 | 23 | 105 | 27 |
| `kiddie-pool` | Objetos grandes | 53 | 39 | 124 | 28 |
| `mattress` | Objetos grandes | 26 | 26 | 147 | 30 |
| `old-tv` | Objetos grandes | 29 | 22 | 62 | 30 |
| `piano` | Objetos grandes | 129 | 60 | 204 | 39 |
| `pool-table` | Objetos grandes | 108 | 70 | 199 | 34 |
| `rowboat` | Objetos grandes | 59 | 37 | 131 | 34 |
| `shopping-cart` | Objetos grandes | 48 | 30 | 170 | 48 |
| `sofa` | Objetos grandes | 32 | 22 | 127 | 26 |
| `stove` | Objetos grandes | 41 | 29 | 135 | 26 |
| `toilet` | Objetos grandes | 27 | 20 | 72 | 31 |
| `tractor-tire` | Objetos grandes | 28 | 26 | 223 | 54 |
| `vending-machine` | Objetos grandes | 145 | 72 | 238 | 42 |
| `wardrobe` | Objetos grandes | 32 | 20 | 76 | 36 |
| `washing-machine` | Objetos grandes | 26 | 20 | 111 | 36 |
| `water-tank` | Objetos grandes | 50 | 36 | 127 | 30 |

### `clog/` (11)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `drain` | Peças avulsas do cenário | 238 | 97 | 422 | — |
| `final-plug` | Sujeira do chão e outras peças | 143 | 70 | 292 | — |
| `layer-1-leaves` | **guardado** | 1617 | 515 | — | — |
| `layer-2-bags` | **guardado** | 1573 | 478 | — | — |
| `layer-3-bottles` | **guardado** | 1690 | 653 | — | — |
| `layer-4-mud` | **guardado** | 1487 | 360 | — | — |
| `layer-5-wood` | **guardado** | 2030 | 745 | — | — |
| `layer-6-tires` | **guardado** | 1550 | 255 | — | — |
| `layer-7-metal` | **guardado** | 1833 | 671 | — | — |
| `layer-8-concrete` | **guardado** | 2004 | 528 | — | — |
| `pipe` | Cenário em blocos | 128 | 58 | 201 | — |

### `dirt/` (7)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `moss-patch` | Sujeira do chão e outras peças | 20 | 15 | 90 | — |
| `mud-splat-a` | Sujeira do chão e outras peças | 21 | 15 | 64 | — |
| `mud-splat-b` | Sujeira do chão e outras peças | 21 | 16 | 61 | — |
| `mud-splat-c` | Sujeira do chão e outras peças | 20 | 16 | 56 | — |
| `oil-stain` | Sujeira do chão e outras peças | 16 | 14 | 58 | — |
| `puddle` | Sujeira do chão e outras peças | 16 | 14 | 62 | — |
| `weeds` | Sujeira do chão e outras peças | 25 | 14 | 29 | — |

### `drains/` (4)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `clog-leaves` | **guardado** | 118 | 74 | — | — |
| `clog-trash` | **guardado** | 187 | 84 | — | — |
| `drain-gutter` | **guardado** | 25 | 25 | 105 | — |
| `drain-small` | Peças avulsas do cenário | 52 | 28 | 88 | — |

### `kit/` (63)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `bollard` | **guardado** | 11 | 11 | 22 | 15 |
| `building-a-balcony` | Cenário em blocos | 28 | 28 | 174 | 48 |
| `building-a-blank` | Peças avulsas do cenário | 6 | 6 | 7 | 6 |
| `building-a-windows` | Cenário em blocos | 34 | 34 | 129 | 27 |
| `building-b-balcony` | Cenário em blocos | 31 | 31 | 149 | 45 |
| `building-b-blank` | **guardado** | 12 | 12 | 7 | 6 |
| `building-b-windows` | Cenário em blocos | 14 | 14 | 118 | 37 |
| `building-c-balcony` | Cenário em blocos | 31 | 31 | 173 | 48 |
| `building-c-blank` | **guardado** | 6 | 6 | 7 | 6 |
| `building-c-windows` | Cenário em blocos | 14 | 14 | 146 | 53 |
| `building-door` | Cenário em blocos | 32 | 21 | 148 | 40 |
| `building-roof` | Cenário em blocos | 10 | 10 | 26 | 14 |
| `building-roof-tank` | Cenário em blocos | 23 | 23 | 64 | 44 |
| `building-shop-blue` | Cenário em blocos | 27 | 27 | 114 | 42 |
| `building-shop-green` | Cenário em blocos | 27 | 27 | 113 | 42 |
| `building-shop-red` | Cenário em blocos | 27 | 27 | 113 | 42 |
| `curb-corner` | **guardado** | 8 | 8 | 10 | 10 |
| `curb-ramp` | **guardado** | 7 | 7 | 21 | 21 |
| `curb-straight` | Cenário em blocos | 8 | 8 | 13 | 13 |
| `edge-pipe` | Cenário em blocos | 16 | 16 | 54 | 54 |
| `edge-post` | Cenário em blocos | 12 | 12 | 15 | 15 |
| `edge-ramp` | Cenário em blocos | 14 | 14 | 42 | 21 |
| `edge-stairs` | Cenário em blocos | 12 | 12 | 26 | 15 |
| `edge-wall` | Cenário em blocos | 9 | 9 | 40 | 40 |
| `fence-gate` | Peças avulsas do cenário | 23 | 23 | 59 | 36 |
| `fence-post` | **guardado** | 11 | 11 | 15 | 12 |
| `fence-rail` | **guardado** | 18 | 18 | 84 | 31 |
| `floor-border` | **guardado** | 16 | 16 | 18 | 18 |
| `floor-border-corner` | **guardado** | 16 | 16 | 18 | 18 |
| `floor-brick` | Cenário em blocos | 30 | 30 | 83 | 38 |
| `floor-center` | Cenário em blocos | 97 | 97 | 66 | 32 |
| `floor-deck` | Cenário em blocos | 12 | 12 | 60 | 24 |
| `floor-dirt` | Cenário em blocos | 16 | 16 | 31 | 11 |
| `floor-drain` | Cenário em blocos | 14 | 14 | 22 | 19 |
| `floor-grass` | Cenário em blocos | 22 | 22 | 36 | 11 |
| `floor-large` | Cenário em blocos | 8 | 8 | 9 | 9 |
| `floor-plain` | Cenário em blocos | 16 | 16 | 22 | 22 |
| `floor-plain-b` | Cenário em blocos | 16 | 16 | 22 | 22 |
| `floor-star` | Cenário em blocos | 19 | 19 | 16 | 16 |
| `floor-wave` | Cenário em blocos | 11 | 11 | 29 | 23 |
| `hedge` | **guardado** | 22 | 22 | 250 | 38 |
| `hedge-post` | **guardado** | 13 | 13 | 102 | 25 |
| `road-corner` | **guardado** | 9 | 9 | 27 | 27 |
| `road-cross` | **guardado** | 8 | 8 | 25 | 25 |
| `road-crosswalk` | Cenário em blocos | 14 | 14 | 26 | 26 |
| `road-end` | **guardado** | 13 | 13 | 36 | 36 |
| `road-straight` | Cenário em blocos | 10 | 10 | 25 | 25 |
| `road-tee` | **guardado** | 9 | 9 | 26 | 26 |
| `rope-post` | **guardado** | 8 | 8 | 17 | 10 |
| `rope-rail` | **guardado** | 17 | 17 | 43 | 37 |
| `shop-bakery` | Peças avulsas do cenário | 95 | 72 | 473 | 261 |
| `shop-bar` | Peças avulsas do cenário | 114 | 80 | 454 | 278 |
| `shop-barber` | Peças avulsas do cenário | 105 | 73 | 345 | 232 |
| `shop-bookstore` | Peças avulsas do cenário | 169 | 117 | 428 | 274 |
| `shop-closed` | Peças avulsas do cenário | 167 | 85 | 225 | 88 |
| `shop-florist` | Peças avulsas do cenário | 139 | 122 | 694 | 322 |
| `shop-icecream` | Peças avulsas do cenário | 108 | 69 | 325 | 230 |
| `shop-market` | Peças avulsas do cenário | 147 | 108 | 520 | 309 |
| `shop-pharmacy` | Peças avulsas do cenário | 157 | 85 | 357 | 250 |
| `sidewalk-plain` | Cenário em blocos | 8 | 8 | 8 | 8 |
| `sidewalk-tree` | Cenário em blocos | 23 | 23 | 51 | 23 |
| `wall-low` | **guardado** | 12 | 12 | 65 | 28 |
| `wall-low-post` | **guardado** | 10 | 10 | 15 | 11 |

### `people/` (6)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `baker` | Gente e bichos | 90 | 60 | 427 | 133 |
| `cat` | Gente e bichos | 62 | 60 | 258 | 58 |
| `dog` | Gente e bichos | 60 | 59 | 315 | 58 |
| `grandma` | Gente e bichos | 94 | 60 | 522 | 120 |
| `kid` | Gente e bichos | 91 | 60 | 489 | 117 |
| `man` | Gente e bichos | 83 | 58 | 374 | 93 |

### `piles/` (28)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `bags` | Montes | 230 | 84 | 290 | 75 |
| `bags-long` | Montes | 257 | 99 | 321 | 79 |
| `bags-tall` | **guardado** | 218 | 82 | 320 | 78 |
| `bottles` | Montes | 337 | 155 | 518 | 119 |
| `bottles-crates` | Montes | 303 | 186 | 491 | 135 |
| `bottles-long` | **guardado** | 329 | 197 | 553 | 123 |
| `leaves-garden` | **guardado** | 369 | 164 | 543 | 110 |
| `leaves-large` | Montes | 289 | 209 | 383 | 108 |
| `leaves-long` | **guardado** | 250 | 148 | 343 | 106 |
| `leaves-medium` | Montes | 206 | 154 | 232 | 92 |
| `leaves-small` | Montes | 118 | 91 | 128 | 79 |
| `leaves-tall` | **guardado** | 239 | 139 | 320 | 104 |
| `metal` | Montes | 325 | 145 | 642 | 116 |
| `metal-long` | **guardado** | 311 | 190 | 625 | 115 |
| `metal-tall` | **guardado** | 316 | 215 | 647 | 124 |
| `mixed` | Montes | 333 | 125 | 541 | 106 |
| `mud` | Montes | 240 | 70 | 269 | 81 |
| `mud-long` | **guardado** | 276 | 120 | 285 | 78 |
| `mud-tall` | **guardado** | 249 | 86 | 283 | 77 |
| `rubble` | Montes | 357 | 107 | 485 | 121 |
| `rubble-long` | **guardado** | 338 | 113 | 559 | 124 |
| `rubble-tall` | **guardado** | 332 | 109 | 549 | 121 |
| `tires` | Montes | 237 | 43 | 366 | 87 |
| `tires-row` | **guardado** | 260 | 179 | 268 | 84 |
| `tires-stacks` | **guardado** | 247 | 171 | 210 | 68 |
| `wood` | Montes | 391 | 142 | 488 | 125 |
| `wood-pallets` | Montes | 250 | 115 | 326 | 146 |
| `wood-tepee` | **guardado** | 326 | 131 | 215 | 89 |

### `props/` (43)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `bench-broken` | Peças avulsas do cenário | 69 | 38 | 117 | 48 |
| `bike-rack` | Cenário em blocos | 24 | 24 | 74 | 33 |
| `bone` | Peças avulsas do cenário | 20 | 20 | 20 | 20 |
| `bus-stop` | Cenário em blocos | 26 | 23 | 132 | 50 |
| `bus-stop-broken` | Peças avulsas do cenário | 39 | 31 | 167 | 51 |
| `bush` | Peças avulsas do cenário | 18 | 18 | 139 | 32 |
| `cafe-table` | Cenário em blocos | 47 | 32 | 141 | 44 |
| `cafe-table-broken` | Peças avulsas do cenário | 35 | 27 | 120 | 46 |
| `chess-table` | Cenário em blocos | 41 | 32 | 195 | 31 |
| `crate-tomato` | Peças avulsas do cenário | 93 | 47 | 179 | 51 |
| `crate-wood` | **guardado** | 61 | 31 | 64 | 38 |
| `flower-bed` | Cenário em blocos | 92 | 54 | 421 | 58 |
| `fountain` | Peças avulsas do cenário | 60 | 38 | 205 | 48 |
| `fountain-broken` | Peças avulsas do cenário | 52 | 38 | 139 | 45 |
| `gazebo` | Cenário em blocos | 118 | 83 | 541 | 60 |
| `grain-sacks` | **guardado** | 72 | 47 | 175 | 30 |
| `hydrant` | Cenário em blocos | 17 | 17 | 73 | 27 |
| `lamp-globe` | Cenário em blocos | 15 | 15 | 56 | 17 |
| `lamp-post-broken` | Peças avulsas do cenário | 54 | 36 | 53 | 29 |
| `mailbox` | Cenário em blocos | 11 | 11 | 31 | 31 |
| `market-scale` | Peças avulsas do cenário | 42 | 33 | 57 | 31 |
| `monument` | **guardado** | 37 | 23 | 101 | 33 |
| `palm` | Cenário em blocos | 57 | 40 | 196 | 108 |
| `phone-booth` | Cenário em blocos | 28 | 18 | 78 | 26 |
| `picnic-table` | Cenário em blocos | 20 | 20 | 77 | 31 |
| `planter-square` | Cenário em blocos | 40 | 23 | 222 | 46 |
| `planter-square-broken` | Peças avulsas do cenário | 43 | 26 | 63 | 38 |
| `popcorn-cart` | Cenário em blocos | 67 | 38 | 230 | 48 |
| `popcorn-cart-broken` | Peças avulsas do cenário | 38 | 35 | 238 | 44 |
| `recycling-bins` | Cenário em blocos | 40 | 20 | 90 | 91 |
| `scoreboard` | Sujeira do chão e outras peças | 67 | 67 | 108 | 24 |
| `seesaw` | Cenário em blocos | 23 | 23 | 48 | 32 |
| `shopping-trolley` | Peças avulsas do cenário | 75 | 51 | 82 | 50 |
| `slide` | Cenário em blocos | 24 | 24 | 58 | 35 |
| `stall-fish` | Peças avulsas do cenário | 229 | 128 | 226 | 49 |
| `stall-fruit` | Peças avulsas do cenário | 246 | 173 | 382 | 60 |
| `stall-pastel` | Peças avulsas do cenário | 130 | 73 | 412 | 109 |
| `stop-sign` | **guardado** | 11 | 11 | 25 | 26 |
| `street-sign` | Cenário em blocos | 14 | 14 | 57 | 57 |
| `swing` | Peças avulsas do cenário | 22 | 22 | 308 | 29 |
| `swing-broken` | Peças avulsas do cenário | 39 | 30 | 290 | 39 |
| `traffic-light` | **guardado** | 19 | 19 | 50 | 19 |
| `tree-large` | Cenário em blocos | 30 | 22 | 249 | 50 |

### `rares/` (24)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `beach-chair` | Raros | 62 | 41 | 74 | — |
| `clover` | Raros | 58 | 34 | 72 | — |
| `flip-flop` | Raros | 60 | 31 | 82 | — |
| `fossil` | Raros | 111 | 81 | 173 | — |
| `garden-gnome` | Raros | 127 | 46 | 181 | — |
| `glasses` | Raros | 65 | 35 | 86 | — |
| `golden-bicycle` | Raros | 164 | 52 | 453 | — |
| `guitar` | Raros | 84 | 39 | 112 | — |
| `helmet` | Raros | 74 | 29 | 119 | — |
| `kite` | Raros | 34 | 33 | 43 | — |
| `message-bottle` | Raros | 59 | 40 | 80 | — |
| `nest` | Raros | 141 | 42 | 198 | — |
| `old-coin` | Raros | 133 | 47 | 309 | — |
| `old-phone` | Raros | 71 | 33 | 104 | — |
| `paddle` | Raros | 38 | 29 | 55 | — |
| `rubber-duck` | Raros | 93 | 26 | 118 | — |
| `safe` | Raros | 87 | 40 | 113 | — |
| `skateboard` | Raros | 86 | 38 | 111 | — |
| `soccer-ball` | Raros | 58 | 26 | 84 | — |
| `statue` | Raros | 127 | 43 | 158 | — |
| `trophy` | Raros | 121 | 38 | 165 | — |
| `umbrella` | Raros | 74 | 46 | 91 | — |
| `wallet` | Raros | 28 | 18 | 44 | — |
| `watch` | Raros | 215 | 48 | 271 | — |

### `scenery/` (16)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `bench` | Cenário em blocos | 121 | 48 | 90 | 47 |
| `bicycle` | Cenário em blocos | 164 | 80 | 537 | 331 |
| `building-a` | **guardado** | 194 | 96 | — | — |
| `building-b` | **guardado** | 208 | 73 | — | — |
| `building-c` | **guardado** | 180 | 72 | — | — |
| `car` | Cenário em blocos | 525 | 182 | 604 | 205 |
| `cone` | Peças avulsas do cenário | 41 | 19 | 34 | 20 |
| `lamp-post` | Cenário em blocos | 185 | 73 | 101 | 56 |
| `newsstand` | Cenário em blocos | 1058 | 298 | 1923 | 521 |
| `planter` | Cenário em blocos | 376 | 87 | 435 | 96 |
| `platform` | **guardado** | 740 | 513 | — | — |
| `plaza-floor` | **guardado** | 408 | 252 | — | — |
| `sidewalk` | **guardado** | 764 | 339 | — | — |
| `trash-bin` | **guardado** | 82 | 40 | 82 | 54 |
| `tree` | Cenário em blocos | 175 | 83 | 217 | 67 |
| `vacuum-truck` | Peças avulsas do cenário | 718 | 200 | 1172 | 316 |

### `stations/` (3)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `dumpster` | Peças avulsas do cenário | 277 | 135 | 547 | 547 |
| `shelf` | Peças avulsas do cenário | 334 | 127 | 583 | 117 |
| `shop` | Cenário em blocos | 733 | 335 | 1203 | 441 |

### `tools/` (33)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `axe` | Ferramentas | 38 | 38 | 51 | — |
| `axe-2` | **guardado** | 44 | 44 | 64 | — |
| `axe-3` | **guardado** | 74 | 74 | 243 | — |
| `broom` | Ferramentas | 43 | 43 | 160 | — |
| `crowbar` | Ferramentas | 45 | 45 | 59 | — |
| `floor-scrubber` | Ferramentas | 86 | 86 | 140 | — |
| `grabber` | Ferramentas | 40 | 40 | 48 | — |
| `grabber-2` | **guardado** | 62 | 62 | 75 | — |
| `grabber-3` | **guardado** | 90 | 90 | 123 | — |
| `hand` | Ferramentas | 132 | 80 | 165 | — |
| `hand-brush` | Ferramentas | 98 | 98 | 121 | — |
| `hook` | Ferramentas | 104 | 70 | 128 | — |
| `hook-2` | **guardado** | 132 | 91 | 169 | — |
| `hook-3` | **guardado** | 137 | 91 | 204 | — |
| `hose` | Ferramentas | 100 | 53 | 165 | — |
| `hose-2` | **guardado** | 55 | 55 | 70 | — |
| `hose-3` | **guardado** | 59 | 59 | 90 | — |
| `leaf-blower` | Ferramentas | 36 | 36 | 64 | — |
| `mega-scrubber` | Ferramentas | 117 | 117 | 208 | — |
| `mop` | Ferramentas | 122 | 122 | 155 | — |
| `push-broom` | Ferramentas | 99 | 99 | 126 | — |
| `rake` | Ferramentas | 58 | 58 | 75 | — |
| `rake-2` | **guardado** | 94 | 83 | 115 | — |
| `rake-3` | **guardado** | 144 | 99 | 185 | — |
| `shovel` | Ferramentas | 68 | 57 | 85 | — |
| `shovel-2` | **guardado** | 38 | 38 | 47 | — |
| `shovel-3` | **guardado** | 74 | 74 | 93 | — |
| `sledgehammer` | Ferramentas | 42 | 42 | 48 | — |
| `sledgehammer-2` | **guardado** | 48 | 48 | 64 | — |
| `sledgehammer-3` | **guardado** | 42 | 42 | 80 | — |
| `squeegee` | Ferramentas | 42 | 42 | 56 | — |
| `suction` | Ferramentas | 260 | 156 | 362 | — |
| `wheelbarrow` | Peças avulsas do cenário | 42 | 42 | 59 | — |

### `trash/` (61)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` |
|---|---|---|---|---|---|
| `apple-core` | Lixo solto | 13 | 13 | 27 | 12 |
| `bag-black` | Lixo solto | 24 | 16 | 33 | 12 |
| `bag-recycle` | **guardado** | 23 | 14 | 38 | 15 |
| `bag-torn` | Lixo solto | 29 | 15 | 75 | 15 |
| `bag-white` | Lixo solto | 28 | 16 | 31 | 13 |
| `banana-peel` | Lixo solto | 12 | 12 | 16 | 17 |
| `bike-wheel` | **guardado** | 23 | 21 | 61 | 22 |
| `bottle` | Lixo solto | 22 | 18 | 29 | 12 |
| `bottle-crushed` | Lixo solto | 22 | 18 | 30 | 12 |
| `branch` | **guardado** | 21 | 18 | 33 | 20 |
| `bricks` | **guardado** | 21 | 21 | 43 | 19 |
| `bucket` | **guardado** | 19 | 15 | 47 | 17 |
| `can` | Lixo solto | 20 | 19 | 31 | 11 |
| `cardboard-box` | Lixo solto | 11 | 11 | 54 | 20 |
| `chair-broken` | **guardado** | 35 | 19 | 36 | 23 |
| `concrete-block` | Lixo solto | 31 | 19 | 50 | 20 |
| `concrete-pipe` | **guardado** | 15 | 15 | 25 | 15 |
| `concrete-rebar` | Lixo solto | 29 | 18 | 74 | 21 |
| `crate-broken` | Lixo solto | 67 | 25 | 99 | 26 |
| `egg-carton` | Lixo solto | 32 | 22 | 96 | 23 |
| `fish-bone` | Lixo solto | 13 | 13 | 37 | 22 |
| `flower-pot` | **guardado** | 17 | 16 | 40 | 18 |
| `fruit-net` | Lixo solto | 29 | 35 | 70 | 76 |
| `frying-pan` | **guardado** | 15 | 15 | 36 | 16 |
| `gear` | Lixo solto | 36 | 28 | 63 | 22 |
| `glass-bottle` | **guardado** | 13 | 13 | 23 | 11 |
| `hubcap` | Lixo solto | 30 | 18 | 54 | 15 |
| `inner-tube` | **guardado** | 13 | 14 | 31 | 10 |
| `jar` | **guardado** | 14 | 14 | 35 | 12 |
| `jug` | Lixo solto | 26 | 20 | 27 | 14 |
| `leaf-thin` | Lixo solto | 15 | 9 | 7 | 7 |
| `leaf-wide` | Lixo solto | 16 | 9 | 7 | 7 |
| `log` | Lixo solto | 29 | 24 | 72 | 22 |
| `metal-pipe` | Lixo solto | 28 | 17 | 49 | 17 |
| `metal-sheet` | Lixo solto | 24 | 17 | 32 | 19 |
| `milk-carton` | Lixo solto | 10 | 10 | 17 | 14 |
| `mud-big` | Lixo solto | 21 | 12 | 44 | 19 |
| `mud-roots` | **guardado** | 28 | 19 | 70 | 22 |
| `mud-slab` | Sujeira do chão e outras peças | 29 | 15 | 24 | 15 |
| `mud-small` | Lixo solto | 17 | 12 | 39 | 14 |
| `newspaper` | Lixo solto | 15 | 15 | 36 | 20 |
| `old-flowers` | **guardado** | 29 | 26 | 83 | 22 |
| `old-shoe` | Lixo solto | 16 | 16 | 35 | 15 |
| `paint-can` | **guardado** | 30 | 16 | 47 | 17 |
| `pallet` | **guardado** | 34 | 18 | 74 | 26 |
| `palm-leaf` | **guardado** | 26 | 24 | 27 | 19 |
| `paper-cup` | Lixo solto | 11 | 11 | 25 | 15 |
| `pine-cone` | **guardado** | 47 | 24 | 95 | 22 |
| `pizza-box` | Lixo solto | 17 | 17 | 45 | 20 |
| `plank` | Lixo solto | 22 | 19 | 19 | 11 |
| `rain-boot` | **guardado** | 20 | 16 | 36 | 16 |
| `sack-burlap` | **guardado** | 21 | 13 | 43 | 15 |
| `shampoo` | **guardado** | 19 | 19 | 21 | 12 |
| `snack-bag` | Lixo solto | 10 | 10 | 17 | 7 |
| `stone` | Lixo solto | 23 | 12 | 25 | 15 |
| `tile-shards` | **guardado** | 13 | 13 | 23 | 19 |
| `tin-can` | Lixo solto | 15 | 18 | 41 | 14 |
| `tire-car` | Sujeira do chão e outras peças | 32 | 20 | 148 | 48 |
| `tire-half` | **guardado** | 23 | 17 | 122 | 42 |
| `tire-motorcycle` | Lixo solto | 33 | 24 | 204 | 51 |
| `twig-leaves` | Lixo solto | 17 | 11 | 21 | 17 |

## Guardados

Estes 93 estão cadastrados e no disco, mas o jogo não os carrega. Não apague sem o dono pedir.

- `clog/`: `layer-1-leaves`, `layer-2-bags`, `layer-3-bottles`, `layer-4-mud`, `layer-5-wood`, `layer-6-tires`, `layer-7-metal`, `layer-8-concrete`
- `drains/`: `clog-leaves`, `clog-trash`, `drain-gutter`
- `kit/`: `bollard`, `building-b-blank`, `building-c-blank`, `curb-corner`, `curb-ramp`, `fence-post`, `fence-rail`, `floor-border`, `floor-border-corner`, `hedge`, `hedge-post`, `road-corner`, `road-cross`, `road-end`, `road-tee`, `rope-post`, `rope-rail`, `wall-low`, `wall-low-post`
- `piles/`: `bags-tall`, `bottles-long`, `leaves-garden`, `leaves-long`, `leaves-tall`, `metal-long`, `metal-tall`, `mud-long`, `mud-tall`, `rubble-long`, `rubble-tall`, `tires-row`, `tires-stacks`, `wood-tepee`
- `props/`: `crate-wood`, `grain-sacks`, `monument`, `stop-sign`, `traffic-light`
- `scenery/`: `building-a`, `building-b`, `building-c`, `platform`, `plaza-floor`, `sidewalk`, `trash-bin`
- `tools/`: `axe-2`, `axe-3`, `grabber-2`, `grabber-3`, `hook-2`, `hook-3`, `hose-2`, `hose-3`, `rake-2`, `rake-3`, `shovel-2`, `shovel-3`, `sledgehammer-2`, `sledgehammer-3`
- `trash/`: `bag-recycle`, `bike-wheel`, `branch`, `bricks`, `bucket`, `chair-broken`, `concrete-pipe`, `flower-pot`, `frying-pan`, `glass-bottle`, `inner-tube`, `jar`, `mud-roots`, `old-flowers`, `paint-can`, `pallet`, `palm-leaf`, `pine-cone`, `rain-boot`, `sack-burlap`, `shampoo`, `tile-shards`, `tire-half`
