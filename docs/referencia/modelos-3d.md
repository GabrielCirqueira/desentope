# Modelos 3D
Os modelos que existem, em que pastas estão e quais o jogo usa.

Gerado por script a partir do código; não edite à mão. Mudou um modelo ou onde ele aparece, rode `npx vite-node scripts/registro/documento-dos-modelos.ts`.

## Como o jogo usa as pastas

| Nível | De perto | De longe |
|---|---|---|
| Leve | `public/models-light/` | a mesma |
| Normal | `public/models-detail/` | `public/models-detail-far/` |
| Ultra | `public/models-ultra/` | `public/models-ultra-far/` |
| nenhum | `public/models/` | |

- `public/models/` é o conjunto antigo. Fica no disco, mas nenhum nível o carrega.
- O mesmo modelo tem o mesmo nome, as mesmas partes e os mesmos encaixes em todas. O código pede pelo nome.
- Quem não tem versão de longe usa a de perto do próprio nível, pela regra de `src/configuracao/qualidade/pastas-dos-modelos.ts`.
- O que o jogo carrega sai de `src/aplicacao/abertura/modelos-usados.ts` e, na feira e no parque, de `pegarModelosDaRegiao`.
- Qual arquivo cada nível desenha, modelo por modelo: [gráficos](../funcionalidades/graficos.md#cada-modelo-em-cada-nível).

## Resumo

São **319 modelos** cadastrados em `src/configuracao/cena/modelos.ts`: **226 em uso** e **93 guardados**.

| Pasta de `public/` | Arquivos | Em uso | Guardados |
|---|---|---|---|
| `models/` | 319 | 0 | 319 |
| `models-light/` | 319 | 226 | 93 |
| `models-detail/` | 319 | 226 | 93 |
| `models-detail-far/` | 234 | 172 | 62 |
| `models-ultra/` | 319 | 226 | 93 |
| `models-ultra-far/` | 234 | 172 | 62 |

Arquivos sem cadastro: nenhum.

## Quantas versões cada objeto tem

Um objeto tem no máximo 6 versões, uma por pasta. Nem todos têm todas.

| Versões | Objetos | Em uso | Guardados |
|---|---|---|---|
| 6 | 234 | 172 | 62 |
| 4 | 85 | 54 | 31 |

### Só 4 versões (85)

Falta: `models-detail-far` e `models-ultra-far`.

- `clog/` (11): `drain`, `final-plug`, `layer-1-leaves`, `layer-2-bags`, `layer-3-bottles`, `layer-4-mud`, `layer-5-wood`, `layer-6-tires`, `layer-7-metal`, `layer-8-concrete`, `pipe`
- `dirt/` (7): `moss-patch`, `mud-splat-a`, `mud-splat-b`, `mud-splat-c`, `oil-stain`, `puddle`, `weeds`
- `drains/` (4): `clog-leaves`, `clog-trash`, `drain-gutter`, `drain-small`
- `rares/` (24): `beach-chair`, `clover`, `flip-flop`, `fossil`, `garden-gnome`, `glasses`, `golden-bicycle`, `guitar`, `helmet`, `kite`, `message-bottle`, `nest`, `old-coin`, `old-phone`, `paddle`, `rubber-duck`, `safe`, `skateboard`, `soccer-ball`, `statue`, `trophy`, `umbrella`, `wallet`, `watch`
- `scenery/` (6): `building-a`, `building-b`, `building-c`, `platform`, `plaza-floor`, `sidewalk`
- `tools/` (33): `axe`, `axe-2`, `axe-3`, `broom`, `crowbar`, `floor-scrubber`, `grabber`, `grabber-2`, `grabber-3`, `hand`, `hand-brush`, `hook`, `hook-2`, `hook-3`, `hose`, `hose-2`, `hose-3`, `leaf-blower`, `mega-scrubber`, `mop`, `push-broom`, `rake`, `rake-2`, `rake-3`, `shovel`, `shovel-2`, `shovel-3`, `sledgehammer`, `sledgehammer-2`, `sledgehammer-3`, `squeegee`, `suction`, `wheelbarrow`

## Todos os modelos

Os números são o tamanho do arquivo em KB; **—** quer dizer que a pasta não tem esse modelo.

### `big/` (20)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `arcade` | Objetos grandes | 76 | 46 | 218 | 38 | 312 | 39 |
| `bathtub` | Objetos grandes | 31 | 23 | 121 | 25 | 242 | 25 |
| `concrete-mixer` | Objetos grandes | 79 | 65 | 278 | 39 | 412 | 39 |
| `filing-cabinet` | Objetos grandes | 76 | 36 | 134 | 41 | 210 | 41 |
| `fridge` | Objetos grandes | 33 | 23 | 105 | 27 | 155 | 27 |
| `kiddie-pool` | Objetos grandes | 53 | 39 | 124 | 28 | 272 | 30 |
| `mattress` | Objetos grandes | 26 | 26 | 147 | 30 | 248 | 30 |
| `old-tv` | Objetos grandes | 29 | 22 | 62 | 30 | 100 | 30 |
| `piano` | Objetos grandes | 129 | 60 | 204 | 39 | 334 | 38 |
| `pool-table` | Objetos grandes | 108 | 70 | 199 | 34 | 343 | 32 |
| `rowboat` | Objetos grandes | 59 | 37 | 131 | 34 | 208 | 36 |
| `shopping-cart` | Objetos grandes | 48 | 30 | 170 | 48 | 314 | 47 |
| `sofa` | Objetos grandes | 32 | 22 | 127 | 26 | 208 | 26 |
| `stove` | Objetos grandes | 41 | 29 | 135 | 26 | 249 | 28 |
| `toilet` | Objetos grandes | 27 | 20 | 72 | 31 | 170 | 31 |
| `tractor-tire` | Objetos grandes | 28 | 26 | 223 | 54 | 453 | 52 |
| `vending-machine` | Objetos grandes | 145 | 72 | 238 | 42 | 374 | 42 |
| `wardrobe` | Objetos grandes | 32 | 20 | 76 | 36 | 139 | 36 |
| `washing-machine` | Objetos grandes | 26 | 20 | 111 | 36 | 231 | 32 |
| `water-tank` | Objetos grandes | 50 | 36 | 127 | 30 | 242 | 29 |

### `clog/` (11)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `drain` | Peças avulsas do cenário | 238 | 97 | 422 | — | 661 | — |
| `final-plug` | Sujeira do chão e outras peças | 143 | 70 | 292 | — | 553 | — |
| `layer-1-leaves` | **guardado** | 1617 | 515 | 1974 | — | 2663 | — |
| `layer-2-bags` | **guardado** | 1573 | 478 | 1917 | — | 2971 | — |
| `layer-3-bottles` | **guardado** | 1690 | 653 | 2075 | — | 3157 | — |
| `layer-4-mud` | **guardado** | 1487 | 360 | 1809 | — | 2724 | — |
| `layer-5-wood` | **guardado** | 2030 | 745 | 2494 | — | 3490 | — |
| `layer-6-tires` | **guardado** | 1550 | 255 | 1883 | — | 2778 | — |
| `layer-7-metal` | **guardado** | 1833 | 671 | 2252 | — | 3168 | — |
| `layer-8-concrete` | **guardado** | 2004 | 528 | 2451 | — | 3465 | — |
| `pipe` | Cenário em blocos | 128 | 58 | 201 | — | 533 | — |

### `dirt/` (7)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `moss-patch` | Sujeira do chão e outras peças | 20 | 15 | 90 | — | 126 | — |
| `mud-splat-a` | Sujeira do chão e outras peças | 21 | 15 | 64 | — | 104 | — |
| `mud-splat-b` | Sujeira do chão e outras peças | 21 | 16 | 61 | — | 98 | — |
| `mud-splat-c` | Sujeira do chão e outras peças | 20 | 16 | 56 | — | 88 | — |
| `oil-stain` | Sujeira do chão e outras peças | 16 | 14 | 58 | — | 87 | — |
| `puddle` | Sujeira do chão e outras peças | 16 | 14 | 62 | — | 88 | — |
| `weeds` | Sujeira do chão e outras peças | 25 | 14 | 29 | — | 54 | — |

### `drains/` (4)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `clog-leaves` | **guardado** | 118 | 74 | 144 | — | 290 | — |
| `clog-trash` | **guardado** | 187 | 84 | 228 | — | 422 | — |
| `drain-gutter` | **guardado** | 25 | 25 | 105 | — | 137 | — |
| `drain-small` | Peças avulsas do cenário | 52 | 28 | 88 | — | 157 | — |

### `kit/` (63)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `bollard` | **guardado** | 11 | 11 | 22 | 15 | 66 | 17 |
| `building-a-balcony` | Cenário em blocos | 28 | 28 | 174 | 48 | 393 | 138 |
| `building-a-blank` | Peças avulsas do cenário | 6 | 6 | 7 | 6 | 24 | 14 |
| `building-a-windows` | Cenário em blocos | 34 | 34 | 129 | 27 | 304 | 92 |
| `building-b-balcony` | Cenário em blocos | 31 | 31 | 149 | 45 | 320 | 132 |
| `building-b-blank` | **guardado** | 12 | 12 | 7 | 6 | 24 | 14 |
| `building-b-windows` | Cenário em blocos | 14 | 14 | 118 | 37 | 252 | 121 |
| `building-c-balcony` | Cenário em blocos | 31 | 31 | 173 | 48 | 385 | 133 |
| `building-c-blank` | **guardado** | 6 | 6 | 7 | 6 | 24 | 14 |
| `building-c-windows` | Cenário em blocos | 14 | 14 | 146 | 53 | 304 | 158 |
| `building-door` | Cenário em blocos | 32 | 21 | 148 | 40 | 337 | 112 |
| `building-roof` | Cenário em blocos | 10 | 10 | 26 | 14 | 36 | 19 |
| `building-roof-tank` | Cenário em blocos | 23 | 23 | 64 | 44 | 87 | 57 |
| `building-shop-blue` | Cenário em blocos | 27 | 27 | 114 | 42 | 348 | 114 |
| `building-shop-green` | Cenário em blocos | 27 | 27 | 113 | 42 | 366 | 135 |
| `building-shop-red` | Cenário em blocos | 27 | 27 | 113 | 42 | 359 | 129 |
| `curb-corner` | **guardado** | 8 | 8 | 10 | 10 | 24 | 20 |
| `curb-ramp` | **guardado** | 7 | 7 | 21 | 21 | 35 | 18 |
| `curb-straight` | Cenário em blocos | 8 | 8 | 13 | 13 | 32 | 19 |
| `edge-pipe` | Cenário em blocos | 16 | 16 | 54 | 54 | 143 | 58 |
| `edge-post` | Cenário em blocos | 12 | 12 | 15 | 15 | 34 | 15 |
| `edge-ramp` | Cenário em blocos | 14 | 14 | 42 | 21 | 105 | 23 |
| `edge-stairs` | Cenário em blocos | 12 | 12 | 26 | 15 | 47 | 14 |
| `edge-wall` | Cenário em blocos | 9 | 9 | 40 | 40 | 112 | 47 |
| `fence-gate` | Peças avulsas do cenário | 23 | 23 | 59 | 36 | 90 | 40 |
| `fence-post` | **guardado** | 11 | 11 | 15 | 12 | 39 | 13 |
| `fence-rail` | **guardado** | 18 | 18 | 84 | 31 | 108 | 32 |
| `floor-border` | **guardado** | 16 | 16 | 18 | 18 | 23 | 18 |
| `floor-border-corner` | **guardado** | 16 | 16 | 18 | 18 | 22 | 18 |
| `floor-brick` | Cenário em blocos | 30 | 30 | 83 | 38 | 148 | 32 |
| `floor-center` | Cenário em blocos | 97 | 97 | 66 | 32 | 83 | 32 |
| `floor-deck` | Cenário em blocos | 12 | 12 | 60 | 24 | 92 | 28 |
| `floor-dirt` | Cenário em blocos | 16 | 16 | 31 | 11 | 45 | 11 |
| `floor-drain` | Cenário em blocos | 14 | 14 | 22 | 19 | 28 | 19 |
| `floor-grass` | Cenário em blocos | 22 | 22 | 36 | 11 | 45 | 11 |
| `floor-large` | Cenário em blocos | 8 | 8 | 9 | 9 | 10 | 9 |
| `floor-plain` | Cenário em blocos | 16 | 16 | 22 | 22 | 29 | 21 |
| `floor-plain-b` | Cenário em blocos | 16 | 16 | 22 | 22 | 28 | 21 |
| `floor-star` | Cenário em blocos | 19 | 19 | 16 | 16 | 20 | 16 |
| `floor-wave` | Cenário em blocos | 11 | 11 | 29 | 23 | 36 | 22 |
| `hedge` | **guardado** | 22 | 22 | 250 | 38 | 323 | 39 |
| `hedge-post` | **guardado** | 13 | 13 | 102 | 25 | 189 | 38 |
| `road-corner` | **guardado** | 9 | 9 | 27 | 27 | 37 | 30 |
| `road-cross` | **guardado** | 8 | 8 | 25 | 25 | 34 | 27 |
| `road-crosswalk` | Cenário em blocos | 14 | 14 | 26 | 26 | 36 | 29 |
| `road-end` | **guardado** | 13 | 13 | 36 | 36 | 60 | 33 |
| `road-straight` | Cenário em blocos | 10 | 10 | 25 | 25 | 34 | 28 |
| `road-tee` | **guardado** | 9 | 9 | 26 | 26 | 35 | 28 |
| `rope-post` | **guardado** | 8 | 8 | 17 | 10 | 43 | 10 |
| `rope-rail` | **guardado** | 17 | 17 | 43 | 37 | 77 | 40 |
| `shop-bakery` | Peças avulsas do cenário | 95 | 72 | 473 | 261 | 732 | 272 |
| `shop-bar` | Peças avulsas do cenário | 114 | 80 | 454 | 278 | 664 | 279 |
| `shop-barber` | Peças avulsas do cenário | 105 | 73 | 345 | 232 | 550 | 241 |
| `shop-bookstore` | Peças avulsas do cenário | 169 | 117 | 428 | 274 | 625 | 283 |
| `shop-closed` | Peças avulsas do cenário | 167 | 85 | 225 | 88 | 316 | 89 |
| `shop-florist` | Peças avulsas do cenário | 139 | 122 | 694 | 322 | 989 | 316 |
| `shop-icecream` | Peças avulsas do cenário | 108 | 69 | 325 | 230 | 528 | 222 |
| `shop-market` | Peças avulsas do cenário | 147 | 108 | 520 | 309 | 734 | 310 |
| `shop-pharmacy` | Peças avulsas do cenário | 157 | 85 | 357 | 250 | 535 | 245 |
| `sidewalk-plain` | Cenário em blocos | 8 | 8 | 8 | 8 | 10 | 8 |
| `sidewalk-tree` | Cenário em blocos | 23 | 23 | 51 | 23 | 86 | 23 |
| `wall-low` | **guardado** | 12 | 12 | 65 | 28 | 196 | 40 |
| `wall-low-post` | **guardado** | 10 | 10 | 15 | 11 | 38 | 13 |

### `people/` (6)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `baker` | Gente e bichos | 90 | 108 | 432 | 133 | 733 | 125 |
| `cat` | Gente e bichos | 62 | 63 | 259 | 57 | 550 | 98 |
| `dog` | Gente e bichos | 60 | 58 | 304 | 54 | 605 | 93 |
| `grandma` | Gente e bichos | 94 | 80 | 523 | 108 | 811 | 137 |
| `kid` | Gente e bichos | 91 | 93 | 489 | 118 | 785 | 142 |
| `man` | Gente e bichos | 83 | 76 | 376 | 94 | 654 | 112 |

### `piles/` (28)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `bags` | Montes | 230 | 84 | 290 | 75 | 509 | 70 |
| `bags-long` | Montes | 257 | 99 | 321 | 79 | 531 | 73 |
| `bags-tall` | **guardado** | 218 | 82 | 320 | 78 | 562 | 68 |
| `bottles` | Montes | 337 | 155 | 518 | 119 | 782 | 125 |
| `bottles-crates` | Montes | 303 | 186 | 491 | 135 | 684 | 137 |
| `bottles-long` | **guardado** | 329 | 197 | 553 | 123 | 833 | 127 |
| `leaves-garden` | **guardado** | 369 | 164 | 543 | 110 | 719 | 115 |
| `leaves-large` | Montes | 289 | 209 | 383 | 108 | 589 | 122 |
| `leaves-long` | **guardado** | 250 | 148 | 343 | 106 | 518 | 116 |
| `leaves-medium` | Montes | 206 | 154 | 232 | 92 | 401 | 111 |
| `leaves-small` | Montes | 118 | 91 | 128 | 79 | 255 | 93 |
| `leaves-tall` | **guardado** | 239 | 139 | 320 | 104 | 563 | 118 |
| `metal` | Montes | 325 | 145 | 642 | 116 | 906 | 117 |
| `metal-long` | **guardado** | 311 | 190 | 625 | 115 | 898 | 116 |
| `metal-tall` | **guardado** | 316 | 215 | 647 | 124 | 875 | 122 |
| `mixed` | Montes | 333 | 125 | 541 | 106 | 774 | 106 |
| `mud` | Montes | 240 | 70 | 269 | 81 | 568 | 82 |
| `mud-long` | **guardado** | 276 | 120 | 285 | 78 | 573 | 79 |
| `mud-tall` | **guardado** | 249 | 86 | 283 | 77 | 579 | 78 |
| `rubble` | Montes | 357 | 107 | 485 | 121 | 950 | 131 |
| `rubble-long` | **guardado** | 338 | 113 | 559 | 124 | 778 | 124 |
| `rubble-tall` | **guardado** | 332 | 109 | 549 | 121 | 775 | 120 |
| `tires` | Montes | 237 | 43 | 366 | 87 | 593 | 94 |
| `tires-row` | **guardado** | 260 | 179 | 268 | 84 | 479 | 81 |
| `tires-stacks` | **guardado** | 247 | 171 | 210 | 68 | 391 | 70 |
| `wood` | Montes | 391 | 142 | 488 | 125 | 816 | 134 |
| `wood-pallets` | Montes | 250 | 115 | 326 | 146 | 434 | 147 |
| `wood-tepee` | **guardado** | 326 | 131 | 215 | 89 | 307 | 91 |

### `props/` (43)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `bench-broken` | Peças avulsas do cenário | 69 | 38 | 117 | 48 | 198 | 48 |
| `bike-rack` | Cenário em blocos | 24 | 24 | 74 | 33 | 129 | 27 |
| `bone` | Peças avulsas do cenário | 20 | 20 | 20 | 20 | 46 | 14 |
| `bus-stop` | Cenário em blocos | 26 | 23 | 132 | 50 | 207 | 50 |
| `bus-stop-broken` | Peças avulsas do cenário | 39 | 31 | 167 | 51 | 253 | 50 |
| `bush` | Peças avulsas do cenário | 18 | 18 | 139 | 32 | 275 | 65 |
| `cafe-table` | Cenário em blocos | 47 | 32 | 141 | 44 | 242 | 45 |
| `cafe-table-broken` | Peças avulsas do cenário | 35 | 27 | 120 | 46 | 215 | 46 |
| `chess-table` | Cenário em blocos | 41 | 32 | 195 | 31 | 353 | 32 |
| `crate-tomato` | Peças avulsas do cenário | 93 | 47 | 179 | 51 | 396 | 52 |
| `crate-wood` | **guardado** | 61 | 31 | 64 | 38 | 107 | 38 |
| `flower-bed` | Cenário em blocos | 92 | 54 | 421 | 58 | 592 | 54 |
| `fountain` | Peças avulsas do cenário | 60 | 38 | 205 | 48 | 433 | 46 |
| `fountain-broken` | Peças avulsas do cenário | 52 | 38 | 139 | 45 | 305 | 46 |
| `gazebo` | Cenário em blocos | 118 | 83 | 541 | 60 | 782 | 58 |
| `grain-sacks` | **guardado** | 72 | 47 | 175 | 30 | 361 | 31 |
| `hydrant` | Cenário em blocos | 17 | 17 | 73 | 27 | 180 | 29 |
| `lamp-globe` | Cenário em blocos | 15 | 15 | 56 | 17 | 98 | 17 |
| `lamp-post-broken` | Peças avulsas do cenário | 54 | 36 | 53 | 29 | 96 | 31 |
| `mailbox` | Cenário em blocos | 11 | 11 | 31 | 31 | 58 | 28 |
| `market-scale` | Peças avulsas do cenário | 42 | 33 | 57 | 31 | 115 | 33 |
| `monument` | **guardado** | 37 | 23 | 101 | 33 | 196 | 31 |
| `palm` | Cenário em blocos | 57 | 40 | 196 | 108 | 499 | 108 |
| `phone-booth` | Cenário em blocos | 28 | 18 | 78 | 26 | 186 | 31 |
| `picnic-table` | Cenário em blocos | 20 | 20 | 77 | 31 | 113 | 30 |
| `planter-square` | Cenário em blocos | 40 | 23 | 222 | 46 | 365 | 59 |
| `planter-square-broken` | Peças avulsas do cenário | 43 | 26 | 63 | 38 | 136 | 43 |
| `popcorn-cart` | Cenário em blocos | 67 | 38 | 230 | 48 | 395 | 52 |
| `popcorn-cart-broken` | Peças avulsas do cenário | 38 | 35 | 238 | 44 | 411 | 45 |
| `recycling-bins` | Cenário em blocos | 40 | 20 | 90 | 91 | 139 | 69 |
| `scoreboard` | Sujeira do chão e outras peças | 67 | 67 | 108 | 24 | 134 | 24 |
| `seesaw` | Cenário em blocos | 23 | 23 | 48 | 32 | 87 | 34 |
| `shopping-trolley` | Peças avulsas do cenário | 75 | 51 | 82 | 50 | 158 | 49 |
| `slide` | Cenário em blocos | 24 | 24 | 58 | 35 | 99 | 39 |
| `stall-fish` | Peças avulsas do cenário | 229 | 128 | 226 | 49 | 357 | 54 |
| `stall-fruit` | Peças avulsas do cenário | 246 | 173 | 382 | 60 | 648 | 61 |
| `stall-pastel` | Peças avulsas do cenário | 130 | 73 | 412 | 109 | 545 | 107 |
| `stop-sign` | **guardado** | 11 | 11 | 25 | 26 | 33 | 19 |
| `street-sign` | Cenário em blocos | 14 | 14 | 57 | 57 | 83 | 47 |
| `swing` | Peças avulsas do cenário | 22 | 22 | 308 | 29 | 402 | 28 |
| `swing-broken` | Peças avulsas do cenário | 39 | 30 | 290 | 39 | 384 | 38 |
| `traffic-light` | **guardado** | 19 | 19 | 50 | 19 | 80 | 20 |
| `tree-large` | Cenário em blocos | 30 | 22 | 249 | 50 | 508 | 100 |

### `rares/` (24)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `beach-chair` | Raros | 62 | 41 | 74 | — | 105 | — |
| `clover` | Raros | 58 | 34 | 72 | — | 134 | — |
| `flip-flop` | Raros | 60 | 31 | 82 | — | 152 | — |
| `fossil` | Raros | 111 | 81 | 173 | — | 433 | — |
| `garden-gnome` | Raros | 127 | 46 | 181 | — | 383 | — |
| `glasses` | Raros | 65 | 35 | 86 | — | 151 | — |
| `golden-bicycle` | Raros | 164 | 52 | 453 | — | 619 | — |
| `guitar` | Raros | 84 | 39 | 112 | — | 179 | — |
| `helmet` | Raros | 74 | 29 | 119 | — | 341 | — |
| `kite` | Raros | 34 | 33 | 43 | — | 65 | — |
| `message-bottle` | Raros | 59 | 40 | 80 | — | 198 | — |
| `nest` | Raros | 141 | 42 | 198 | — | 595 | — |
| `old-coin` | Raros | 133 | 47 | 309 | — | 479 | — |
| `old-phone` | Raros | 71 | 33 | 104 | — | 164 | — |
| `paddle` | Raros | 38 | 29 | 55 | — | 106 | — |
| `rubber-duck` | Raros | 93 | 26 | 118 | — | 225 | — |
| `safe` | Raros | 87 | 40 | 113 | — | 205 | — |
| `skateboard` | Raros | 86 | 38 | 111 | — | 165 | — |
| `soccer-ball` | Raros | 58 | 26 | 84 | — | 223 | — |
| `statue` | Raros | 127 | 43 | 158 | — | 360 | — |
| `trophy` | Raros | 121 | 38 | 165 | — | 274 | — |
| `umbrella` | Raros | 74 | 46 | 91 | — | 195 | — |
| `wallet` | Raros | 28 | 18 | 44 | — | 69 | — |
| `watch` | Raros | 215 | 48 | 271 | — | 536 | — |

### `scenery/` (16)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `bench` | Cenário em blocos | 121 | 48 | 90 | 47 | 165 | 58 |
| `bicycle` | Cenário em blocos | 164 | 80 | 537 | 331 | 720 | 150 |
| `building-a` | **guardado** | 194 | 96 | 238 | — | 795 | — |
| `building-b` | **guardado** | 208 | 73 | 255 | — | 786 | — |
| `building-c` | **guardado** | 180 | 72 | 220 | — | 709 | — |
| `car` | Cenário em blocos | 525 | 182 | 604 | 205 | 910 | 126 |
| `cone` | Peças avulsas do cenário | 41 | 19 | 34 | 20 | 72 | 20 |
| `lamp-post` | Cenário em blocos | 185 | 73 | 101 | 56 | 179 | 56 |
| `newsstand` | Cenário em blocos | 1058 | 298 | 1923 | 521 | 2552 | 522 |
| `planter` | Cenário em blocos | 376 | 87 | 435 | 96 | 601 | 90 |
| `platform` | **guardado** | 740 | 513 | 907 | — | 1314 | — |
| `plaza-floor` | **guardado** | 408 | 252 | 496 | — | 627 | — |
| `sidewalk` | **guardado** | 764 | 339 | 986 | — | 1392 | — |
| `trash-bin` | **guardado** | 82 | 40 | 82 | 54 | 183 | 49 |
| `tree` | Cenário em blocos | 175 | 83 | 217 | 67 | 429 | 91 |
| `vacuum-truck` | Peças avulsas do cenário | 718 | 200 | 1172 | 316 | 1774 | 130 |

### `stations/` (3)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `dumpster` | Peças avulsas do cenário | 277 | 135 | 547 | 547 | 840 | 217 |
| `shelf` | Peças avulsas do cenário | 334 | 127 | 583 | 117 | 832 | 115 |
| `shop` | Cenário em blocos | 733 | 335 | 1203 | 441 | 1734 | 434 |

### `tools/` (33)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `axe` | Ferramentas | 38 | 38 | 51 | — | 109 | — |
| `axe-2` | **guardado** | 44 | 44 | 64 | — | 136 | — |
| `axe-3` | **guardado** | 74 | 74 | 243 | — | 327 | — |
| `broom` | Ferramentas | 43 | 43 | 160 | — | 186 | — |
| `crowbar` | Ferramentas | 45 | 45 | 59 | — | 112 | — |
| `floor-scrubber` | Ferramentas | 86 | 86 | 140 | — | 204 | — |
| `grabber` | Ferramentas | 40 | 40 | 48 | — | 64 | — |
| `grabber-2` | **guardado** | 62 | 62 | 75 | — | 103 | — |
| `grabber-3` | **guardado** | 90 | 90 | 123 | — | 164 | — |
| `hand` | Ferramentas | 132 | 80 | 165 | — | 285 | — |
| `hand-brush` | Ferramentas | 98 | 98 | 121 | — | 164 | — |
| `hook` | Ferramentas | 104 | 70 | 128 | — | 222 | — |
| `hook-2` | **guardado** | 132 | 91 | 169 | — | 354 | — |
| `hook-3` | **guardado** | 137 | 91 | 204 | — | 385 | — |
| `hose` | Ferramentas | 100 | 53 | 165 | — | 235 | — |
| `hose-2` | **guardado** | 55 | 55 | 70 | — | 144 | — |
| `hose-3` | **guardado** | 59 | 59 | 90 | — | 132 | — |
| `leaf-blower` | Ferramentas | 36 | 36 | 64 | — | 105 | — |
| `mega-scrubber` | Ferramentas | 117 | 117 | 208 | — | 306 | — |
| `mop` | Ferramentas | 122 | 122 | 155 | — | 408 | — |
| `push-broom` | Ferramentas | 99 | 99 | 126 | — | 168 | — |
| `rake` | Ferramentas | 58 | 58 | 75 | — | 103 | — |
| `rake-2` | **guardado** | 94 | 83 | 115 | — | 209 | — |
| `rake-3` | **guardado** | 144 | 99 | 185 | — | 351 | — |
| `shovel` | Ferramentas | 68 | 57 | 85 | — | 148 | — |
| `shovel-2` | **guardado** | 38 | 38 | 47 | — | 65 | — |
| `shovel-3` | **guardado** | 74 | 74 | 93 | — | 122 | — |
| `sledgehammer` | Ferramentas | 42 | 42 | 48 | — | 115 | — |
| `sledgehammer-2` | **guardado** | 48 | 48 | 64 | — | 140 | — |
| `sledgehammer-3` | **guardado** | 42 | 42 | 80 | — | 113 | — |
| `squeegee` | Ferramentas | 42 | 42 | 56 | — | 77 | — |
| `suction` | Ferramentas | 260 | 156 | 362 | — | 574 | — |
| `wheelbarrow` | Peças avulsas do cenário | 42 | 42 | 59 | — | 124 | — |

### `trash/` (61)

| Modelo | Onde aparece | `models` | `models-light` | `models-detail` | `models-detail-far` | `models-ultra` | `models-ultra-far` |
|---|---|---|---|---|---|---|---|
| `apple-core` | Lixo solto | 13 | 13 | 27 | 12 | 59 | 14 |
| `bag-black` | Lixo solto | 24 | 16 | 33 | 12 | 82 | 19 |
| `bag-recycle` | **guardado** | 23 | 14 | 38 | 15 | 89 | 22 |
| `bag-torn` | Lixo solto | 29 | 15 | 75 | 15 | 142 | 22 |
| `bag-white` | Lixo solto | 28 | 16 | 31 | 13 | 89 | 23 |
| `banana-peel` | Lixo solto | 12 | 12 | 16 | 17 | 30 | 14 |
| `bike-wheel` | **guardado** | 23 | 21 | 61 | 22 | 122 | 23 |
| `bottle` | Lixo solto | 22 | 18 | 29 | 12 | 95 | 12 |
| `bottle-crushed` | Lixo solto | 22 | 18 | 30 | 12 | 91 | 20 |
| `branch` | **guardado** | 21 | 18 | 33 | 20 | 58 | 20 |
| `bricks` | **guardado** | 21 | 21 | 43 | 19 | 85 | 22 |
| `bucket` | **guardado** | 19 | 15 | 47 | 17 | 109 | 16 |
| `can` | Lixo solto | 20 | 19 | 31 | 11 | 111 | 11 |
| `cardboard-box` | Lixo solto | 11 | 11 | 54 | 20 | 151 | 24 |
| `chair-broken` | **guardado** | 35 | 19 | 36 | 23 | 69 | 23 |
| `concrete-block` | Lixo solto | 31 | 19 | 50 | 20 | 114 | 20 |
| `concrete-pipe` | **guardado** | 15 | 15 | 25 | 15 | 53 | 15 |
| `concrete-rebar` | Lixo solto | 29 | 18 | 74 | 21 | 108 | 21 |
| `crate-broken` | Lixo solto | 67 | 25 | 99 | 26 | 165 | 25 |
| `egg-carton` | Lixo solto | 32 | 22 | 96 | 23 | 137 | 23 |
| `fish-bone` | Lixo solto | 13 | 13 | 37 | 22 | 75 | 22 |
| `flower-pot` | **guardado** | 17 | 16 | 40 | 18 | 88 | 19 |
| `fruit-net` | Lixo solto | 29 | 35 | 70 | 76 | 120 | 76 |
| `frying-pan` | **guardado** | 15 | 15 | 36 | 16 | 76 | 17 |
| `gear` | Lixo solto | 36 | 28 | 63 | 22 | 126 | 22 |
| `glass-bottle` | **guardado** | 13 | 13 | 23 | 11 | 43 | 12 |
| `hubcap` | Lixo solto | 30 | 18 | 54 | 15 | 90 | 15 |
| `inner-tube` | **guardado** | 13 | 14 | 31 | 10 | 76 | 11 |
| `jar` | **guardado** | 14 | 14 | 35 | 12 | 112 | 14 |
| `jug` | Lixo solto | 26 | 20 | 27 | 14 | 62 | 15 |
| `leaf-thin` | Lixo solto | 15 | 9 | 7 | 7 | 8 | 7 |
| `leaf-wide` | Lixo solto | 16 | 9 | 7 | 7 | 8 | 7 |
| `log` | Lixo solto | 29 | 24 | 72 | 22 | 124 | 22 |
| `metal-pipe` | Lixo solto | 28 | 17 | 49 | 17 | 75 | 17 |
| `metal-sheet` | Lixo solto | 24 | 17 | 32 | 19 | 49 | 20 |
| `milk-carton` | Lixo solto | 10 | 10 | 17 | 14 | 37 | 16 |
| `mud-big` | Lixo solto | 21 | 12 | 44 | 19 | 107 | 19 |
| `mud-roots` | **guardado** | 28 | 19 | 70 | 22 | 138 | 22 |
| `mud-slab` | Sujeira do chão e outras peças | 29 | 15 | 24 | 15 | 51 | 16 |
| `mud-small` | Lixo solto | 17 | 12 | 39 | 14 | 92 | 15 |
| `newspaper` | Lixo solto | 15 | 15 | 36 | 20 | 45 | 20 |
| `old-flowers` | **guardado** | 29 | 26 | 83 | 22 | 146 | 22 |
| `old-shoe` | Lixo solto | 16 | 16 | 35 | 15 | 75 | 15 |
| `paint-can` | **guardado** | 30 | 16 | 47 | 17 | 101 | 16 |
| `pallet` | **guardado** | 34 | 18 | 74 | 26 | 139 | 27 |
| `palm-leaf` | **guardado** | 26 | 24 | 27 | 19 | 52 | 19 |
| `paper-cup` | Lixo solto | 11 | 11 | 25 | 15 | 95 | 23 |
| `pine-cone` | **guardado** | 47 | 24 | 95 | 22 | 160 | 21 |
| `pizza-box` | Lixo solto | 17 | 17 | 45 | 20 | 106 | 30 |
| `plank` | Lixo solto | 22 | 19 | 19 | 11 | 28 | 11 |
| `rain-boot` | **guardado** | 20 | 16 | 36 | 16 | 82 | 16 |
| `sack-burlap` | **guardado** | 21 | 13 | 43 | 15 | 94 | 16 |
| `shampoo` | **guardado** | 19 | 19 | 21 | 12 | 48 | 12 |
| `snack-bag` | Lixo solto | 10 | 10 | 17 | 7 | 105 | 26 |
| `stone` | Lixo solto | 23 | 12 | 25 | 15 | 57 | 16 |
| `tile-shards` | **guardado** | 13 | 13 | 23 | 19 | 29 | 19 |
| `tin-can` | Lixo solto | 15 | 18 | 41 | 14 | 97 | 22 |
| `tire-car` | Sujeira do chão e outras peças | 32 | 20 | 148 | 48 | 204 | 48 |
| `tire-half` | **guardado** | 23 | 17 | 122 | 42 | 159 | 42 |
| `tire-motorcycle` | Lixo solto | 33 | 24 | 204 | 51 | 270 | 50 |
| `twig-leaves` | Lixo solto | 17 | 11 | 21 | 17 | 37 | 20 |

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
