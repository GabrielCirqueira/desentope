# Modelos detalhados

Os modelos do nível **Normal**. O Leve usa `models-light`, o Ultra usa `models-ultra` e `models-ultra-far`, e `models` ficou guardado. Não apague nem substitua nada.

Este texto veio com o pacote. Como o jogo usa os modelos está em [cena e modelos](../arquitetura/cena-e-modelos.md). Os scripts que os geraram estão no pacote e só rodam na máquina em que foram feitos.

| Pasta | O que é | Quantos |
|---|---|---|
| `public/models` e `public/models-light` | os de hoje | como estão |
| `public/models-detail` | detalhado, para perto | 319 |
| `public/models-detail-far` | o mesmo desenho, simplificado para longe | 234 |

Mesmos nomes de arquivo, mesmas partes, mesmos pontos de encaixe (`slot-*`, `stand`, `camera-shop`, `needle`, `grate`...) e mesmo ponto de origem dos de hoje. `tools`, `rares`, `dirt`, `drains` e `clog` não têm versão de longe: use a de perto.

Os 16 modelos do jogo antigo não foram refeitos: `clog/layer-1` a `layer-8`, `drains/clog-leaves`, `drains/clog-trash`, `scenery/building-a/b/c`, `scenery/platform`, `scenery/plaza-floor`, `scenery/sidewalk`. `upgrades/*` também ficou como está.

## O que muda na cor

A paleta é a mesma, byte a byte. A novidade é a cor no vértice (`COLOR_0`), que **multiplica** a cor da paleta e já traz sombra de canto, desgaste e variação. Sem ela, os modelos aparecem brancos ou creme.

- O material dos detalhados precisa de `vertexColors: true`.
- **Cuidado:** os modelos antigos não têm `COLOR_0`. Se usarem o mesmo material com `vertexColors` ligado, ficam **pretos**. Use dois materiais irmãos (mesmas texturas, um com e um sem), ou ponha um `color` branco na geometria antiga ao carregar.
- Ao juntar geometrias, junte só as que têm os mesmos atributos.

## Custo na praça inteira (mapa e lixo de exemplo, 1.247 objetos)

| | Triângulos |
|---|---|
| Hoje, tudo em `models-light` | 360 mil |
| Tudo em `models-detail-far` | 331 mil |
| Tudo em `models-detail` | 1,27 milhão |

Por isso o jogo não deve usar o detalhado em tudo: detalhado só perto da câmera, versão de longe no resto. Triângulo não é o único custo; quem decide é `make medir`.

## Tetos por grupo (para o check-models)

| Grupo | Modelos | Maior de perto | Com versão de longe | Maior de longe |
|---|---|---|---|---|
| big | 20 | 5569 | 20 | 498 |
| clog | 3 | 10456 | 0 | - |
| dirt | 7 | 1788 | 0 | - |
| drains | 2 | 1100 | 0 | - |
| kit | 63 | 9688 | 63 | 1307 |
| people | 6 | 13326 | 6 | 2719 |
| piles | 28 | 11658 | 28 | 1300 |
| props | 42 | 9247 | 42 | 1000 |
| rares | 24 | 9145 | 0 | - |
| scenery | 10 | 24872 | 10 | 6320 |
| stations | 3 | 18312 | 3 | 1848 |
| tools | 33 | 9974 | 0 | - |
| trash | 61 | 3966 | 61 | 649 |

## Lista

| Modelo | Triângulos hoje | Perto | Longe | Feito |
|---|---|---|---|---|
| `big/arcade` | 1328 | 3976 | 419 | à mão |
| `big/bathtub` | 764 | 2204 | 420 | à mão |
| `big/concrete-mixer` | 2164 | 5569 | 420 | à mão |
| `big/filing-cabinet` | 1128 | 2390 | 420 | à mão |
| `big/fridge` | 584 | 1950 | 419 | à mão |
| `big/kiddie-pool` | 2066 | 2522 | 419 | à mão |
| `big/mattress` | 768 | 3111 | 419 | à mão |
| `big/old-tv` | 648 | 1046 | 420 | à mão |
| `big/piano` | 2296 | 3843 | 420 | à mão |
| `big/pool-table` | 3612 | 4684 | 418 | à mão |
| `big/rowboat` | 1312 | 2588 | 419 | à mão |
| `big/shopping-cart` | 684 | 2888 | 418 | à mão |
| `big/sofa` | 792 | 2630 | 419 | à mão |
| `big/stove` | 888 | 2591 | 419 | à mão |
| `big/toilet` | 668 | 1594 | 418 | à mão |
| `big/tractor-tire` | 672 | 4386 | 498 | à mão |
| `big/vending-machine` | 2752 | 4418 | 420 | à mão |
| `big/wardrobe` | 576 | 1443 | 420 | à mão |
| `big/washing-machine` | 600 | 2138 | 420 | à mão |
| `big/water-tank` | 1512 | 2578 | 420 | à mão |
| `clog/drain` | 5746 | 7618 | usa o de perto | automático |
| `clog/final-plug` | 4292 | 10456 | usa o de perto | automático |
| `clog/pipe` | 4422 | 6568 | usa o de perto | automático |
| `dirt/moss-patch` | 330 | 1788 | usa o de perto | à mão |
| `dirt/mud-splat-a` | 330 | 1250 | usa o de perto | à mão |
| `dirt/mud-splat-b` | 330 | 1224 | usa o de perto | à mão |
| `dirt/mud-splat-c` | 330 | 1128 | usa o de perto | à mão |
| `dirt/oil-stain` | 250 | 1158 | usa o de perto | à mão |
| `dirt/puddle` | 250 | 1329 | usa o de perto | à mão |
| `dirt/weeds` | 468 | 437 | usa o de perto | à mão |
| `drains/drain-gutter` | 300 | 1100 | usa o de perto | automático |
| `drains/drain-small` | 704 | 992 | usa o de perto | automático |
| `kit/bollard` | 256 | 462 | 294 | à mão |
| `kit/building-a-balcony` | 348 | 2546 | 492 | à mão |
| `kit/building-a-blank` | 24 | 38 | 26 | à mão |
| `kit/building-a-windows` | 432 | 1998 | 270 | à mão |
| `kit/building-b-balcony` | 388 | 2213 | 453 | à mão |
| `kit/building-b-blank` | 184 | 38 | 26 | à mão |
| `kit/building-b-windows` | 144 | 1799 | 349 | à mão |
| `kit/building-c-balcony` | 388 | 2551 | 493 | à mão |
| `kit/building-c-blank` | 24 | 38 | 26 | à mão |
| `kit/building-c-windows` | 144 | 2048 | 497 | à mão |
| `kit/building-door` | 580 | 2558 | 452 | à mão |
| `kit/building-roof-tank` | 452 | 1211 | 667 | à mão |
| `kit/building-roof` | 132 | 438 | 148 | à mão |
| `kit/building-shop-blue` | 420 | 1732 | 472 | à mão |
| `kit/building-shop-green` | 420 | 1732 | 472 | à mão |
| `kit/building-shop-red` | 420 | 1732 | 472 | à mão |
| `kit/curb-corner` | 140 | 118 | 118 | à mão |
| `kit/curb-ramp` | 40 | 256 | 256 | à mão |
| `kit/curb-straight` | 108 | 176 | 176 | à mão |
| `kit/edge-pipe` | 240 | 1020 | 1020 | à mão |
| `kit/edge-post` | 228 | 236 | 236 | à mão |
| `kit/edge-ramp` | 140 | 748 | 160 | à mão |
| `kit/edge-stairs` | 116 | 416 | 132 | à mão |
| `kit/edge-wall` | 72 | 716 | 716 | à mão |
| `kit/fence-gate` | 408 | 876 | 330 | à mão |
| `kit/fence-post` | 220 | 316 | 252 | à mão |
| `kit/fence-rail` | 204 | 1240 | 234 | à mão |
| `kit/floor-border-corner` | 172 | 170 | 170 | à mão |
| `kit/floor-border` | 172 | 170 | 170 | à mão |
| `kit/floor-brick` | 372 | 970 | 330 | à mão |
| `kit/floor-center` | 1488 | 750 | 330 | à mão |
| `kit/floor-deck` | 112 | 1090 | 174 | à mão |
| `kit/floor-dirt` | 172 | 468 | 197 | à mão |
| `kit/floor-drain` | 148 | 216 | 170 | à mão |
| `kit/floor-grass` | 228 | 412 | 210 | à mão |
| `kit/floor-large` | 52 | 50 | 50 | à mão |
| `kit/floor-plain-b` | 172 | 210 | 210 | à mão |
| `kit/floor-plain` | 172 | 212 | 212 | à mão |
| `kit/floor-star` | 328 | 134 | 134 | à mão |
| `kit/floor-wave` | 172 | 298 | 197 | à mão |
| `kit/hedge-post` | 94 | 1544 | 247 | à mão |
| `kit/hedge` | 192 | 3824 | 330 | à mão |
| `kit/road-corner` | 72 | 370 | 370 | à mão |
| `kit/road-cross` | 60 | 336 | 336 | à mão |
| `kit/road-crosswalk` | 144 | 356 | 356 | à mão |
| `kit/road-end` | 180 | 582 | 582 | à mão |
| `kit/road-straight` | 84 | 340 | 340 | à mão |
| `kit/road-tee` | 72 | 346 | 346 | à mão |
| `kit/rope-post` | 56 | 318 | 90 | à mão |
| `kit/rope-rail` | 304 | 840 | 330 | à mão |
| `kit/shop-bakery` | 2436 | 8778 | 4401 | à mão |
| `kit/shop-bar` | 2064 | 7954 | 4507 | à mão |
| `kit/shop-barber` | 2252 | 5942 | 4094 | à mão |
| `kit/shop-bookstore` | 2556 | 7286 | 4345 | à mão |
| `kit/shop-closed` | 2524 | 4479 | 1337 | à mão |
| `kit/shop-florist` | 3158 | 9688 | 4142 | à mão |
| `kit/shop-icecream` | 2316 | 6278 | 4385 | à mão |
| `kit/shop-market` | 3692 | 7674 | 3989 | à mão |
| `kit/shop-pharmacy` | 2300 | 5893 | 4009 | à mão |
| `kit/sidewalk-plain` | 52 | 50 | 50 | à mão |
| `kit/sidewalk-tree` | 496 | 802 | 330 | à mão |
| `kit/wall-low-post` | 132 | 236 | 150 | à mão |
| `kit/wall-low` | 168 | 1244 | 198 | à mão |
| `people/baker` | 2736 | 11796 | 2719 | à mão |
| `people/cat` | 2068 | 7844 | 1380 | à mão |
| `people/dog` | 2036 | 9545 | 1489 | à mão |
| `people/grandma` | 2828 | 13326 | 2537 | à mão |
| `people/kid` | 2664 | 12933 | 2488 | à mão |
| `people/man` | 2424 | 10489 | 2021 | à mão |
| `piles/bags-long` | 5982 | 5998 | 1300 | à mão |
| `piles/bags-tall` | 5974 | 6058 | 1300 | à mão |
| `piles/bags` | 4964 | 5396 | 1300 | à mão |
| `piles/bottles-crates` | 5954 | 8314 | 1300 | à mão |
| `piles/bottles-long` | 5951 | 10059 | 1297 | à mão |
| `piles/bottles` | 5941 | 9456 | 1297 | à mão |
| `piles/leaves-garden` | 5629 | 8402 | 1297 | à mão |
| `piles/leaves-large` | 5658 | 6065 | 1300 | à mão |
| `piles/leaves-long` | 5222 | 5053 | 1300 | à mão |
| `piles/leaves-medium` | 4030 | 3677 | 1299 | à mão |
| `piles/leaves-small` | 2482 | 2155 | 1299 | à mão |
| `piles/leaves-tall` | 5260 | 4555 | 1300 | à mão |
| `piles/metal-long` | 5861 | 11287 | 1297 | à mão |
| `piles/metal-tall` | 5835 | 11658 | 1299 | à mão |
| `piles/metal` | 5844 | 11147 | 1298 | à mão |
| `piles/mixed` | 6307 | 9335 | 1297 | à mão |
| `piles/mud-long` | 5496 | 5619 | 1299 | à mão |
| `piles/mud-tall` | 5492 | 5601 | 1300 | à mão |
| `piles/mud` | 5494 | 5499 | 1300 | à mão |
| `piles/rubble-long` | 5799 | 8799 | 1299 | à mão |
| `piles/rubble-tall` | 5967 | 8567 | 1300 | à mão |
| `piles/rubble` | 5951 | 7599 | 1297 | à mão |
| `piles/tires-row` | 5976 | 5067 | 1289 | à mão |
| `piles/tires-stacks` | 5902 | 3924 | 1300 | à mão |
| `piles/tires` | 5277 | 6573 | 1141 | à mão |
| `piles/wood-pallets` | 3998 | 4375 | 1299 | à mão |
| `piles/wood-tepee` | 5901 | 3427 | 1299 | à mão |
| `piles/wood` | 5647 | 7106 | 1279 | à mão |
| `props/bench-broken` | 1404 | 1859 | 519 | à mão |
| `props/bike-rack` | 476 | 1358 | 520 | à mão |
| `props/bus-stop-broken` | 876 | 3125 | 519 | à mão |
| `props/bus-stop` | 484 | 2508 | 514 | à mão |
| `props/bush` | 324 | 2009 | 368 | à mão |
| `props/cafe-table-broken` | 560 | 2130 | 519 | à mão |
| `props/cafe-table` | 652 | 2470 | 515 | à mão |
| `props/chess-table` | 708 | 3220 | 520 | à mão |
| `props/crate-tomato` | 2204 | 2888 | 519 | à mão |
| `props/crate-wood` | 764 | 952 | 520 | à mão |
| `props/flower-bed` | 1432 | 5542 | 470 | à mão |
| `props/fountain-broken` | 1134 | 2546 | 520 | à mão |
| `props/fountain` | 1462 | 3890 | 520 | à mão |
| `props/gazebo` | 1872 | 9247 | 519 | à mão |
| `props/grain-sacks` | 2156 | 2752 | 520 | à mão |
| `props/hydrant` | 308 | 1311 | 354 | à mão |
| `props/lamp-globe` | 324 | 1297 | 371 | à mão |
| `props/lamp-post-broken` | 1656 | 841 | 520 | à mão |
| `props/mailbox` | 156 | 501 | 501 | à mão |
| `props/market-scale` | 1084 | 977 | 525 | à mão |
| `props/monument` | 948 | 2026 | 520 | à mão |
| `props/palm` | 1644 | 3509 | 1000 | à mão |
| `props/phone-booth` | 736 | 1715 | 445 | à mão |
| `props/picnic-table` | 220 | 1146 | 251 | à mão |
| `props/planter-square-broken` | 1104 | 1042 | 519 | à mão |
| `props/planter-square` | 688 | 3348 | 513 | à mão |
| `props/popcorn-cart-broken` | 860 | 3831 | 505 | à mão |
| `props/popcorn-cart` | 1152 | 3732 | 501 | à mão |
| `props/recycling-bins` | 956 | 1452 | 1452 | à mão |
| `props/scoreboard` | 1350 | 2022 | 520 | automático |
| `props/seesaw` | 408 | 760 | 468 | à mão |
| `props/shopping-trolley` | 1388 | 1282 | 518 | à mão |
| `props/slide` | 332 | 870 | 380 | à mão |
| `props/stall-fish` | 4110 | 3282 | 520 | à mão |
| `props/stall-fruit` | 5722 | 4333 | 492 | à mão |
| `props/stall-pastel` | 2948 | 6890 | 1500 | à mão |
| `props/stop-sign` | 112 | 345 | 345 | à mão |
| `props/street-sign` | 140 | 1060 | 1060 | à mão |
| `props/swing-broken` | 852 | 5102 | 520 | à mão |
| `props/swing` | 372 | 5381 | 520 | à mão |
| `props/traffic-light` | 340 | 1020 | 390 | à mão |
| `props/tree-large` | 756 | 3926 | 519 | à mão |
| `rares/beach-chair` | 1204 | 1204 | usa o de perto | automático |
| `rares/clover` | 1468 | 1516 | usa o de perto | automático |
| `rares/flip-flop` | 1640 | 1880 | usa o de perto | automático |
| `rares/fossil` | 4784 | 6520 | usa o de perto | automático |
| `rares/garden-gnome` | 4908 | 5680 | usa o de perto | automático |
| `rares/glasses` | 2188 | 2508 | usa o de perto | automático |
| `rares/golden-bicycle` | 4248 | 9145 | usa o de perto | à mão |
| `rares/guitar` | 2044 | 2220 | usa o de perto | automático |
| `rares/helmet` | 2432 | 3360 | usa o de perto | automático |
| `rares/kite` | 656 | 704 | usa o de perto | automático |
| `rares/message-bottle` | 2128 | 2448 | usa o de perto | automático |
| `rares/nest` | 3758 | 4784 | usa o de perto | automático |
| `rares/old-coin` | 3538 | 4970 | usa o de perto | automático |
| `rares/old-phone` | 1064 | 1192 | usa o de perto | automático |
| `rares/paddle` | 1168 | 1264 | usa o de perto | automático |
| `rares/rubber-duck` | 4028 | 4372 | usa o de perto | automático |
| `rares/safe` | 2328 | 2464 | usa o de perto | automático |
| `rares/skateboard` | 2132 | 2324 | usa o de perto | automático |
| `rares/soccer-ball` | 2184 | 2808 | usa o de perto | automático |
| `rares/statue` | 4680 | 4816 | usa o de perto | automático |
| `rares/trophy` | 3714 | 3946 | usa o de perto | automático |
| `rares/umbrella` | 2148 | 2148 | usa o de perto | automático |
| `rares/wallet` | 388 | 484 | usa o de perto | automático |
| `rares/watch` | 3324 | 3416 | usa o de perto | automático |
| `scenery/bench` | 3400 | 1440 | 802 | à mão |
| `scenery/bicycle` | 4248 | 9881 | 5615 | à mão |
| `scenery/car` | 12740 | 14829 | 4136 | à mão |
| `scenery/cone` | 1012 | 635 | 370 | à mão |
| `scenery/lamp-post` | 5286 | 1901 | 899 | à mão |
| `scenery/newsstand` | 19632 | 24872 | 5732 | automático |
| `scenery/planter` | 5440 | 5646 | 854 | à mão |
| `scenery/trash-bin` | 2352 | 1592 | 817 | à mão |
| `scenery/tree` | 5480 | 3366 | 899 | à mão |
| `scenery/vacuum-truck` | 17508 | 24788 | 6320 | à mão |
| `stations/dumpster` | 6918 | 9180 | 9180 | automático |
| `stations/shelf` | 7668 | 9404 | 1499 | automático |
| `stations/shop` | 14709 | 18312 | 5832 | automático |
| `tools/axe-2` | 1408 | 1528 | usa o de perto | automático |
| `tools/axe-3` | 1472 | 3192 | usa o de perto | automático |
| `tools/axe` | 1092 | 1176 | usa o de perto | automático |
| `tools/broom` | 720 | 1744 | usa o de perto | automático |
| `tools/crowbar` | 1384 | 1448 | usa o de perto | automático |
| `tools/floor-scrubber` | 1916 | 2852 | usa o de perto | automático |
| `tools/grabber-2` | 1372 | 1308 | usa o de perto | automático |
| `tools/grabber-3` | 1988 | 2052 | usa o de perto | automático |
| `tools/grabber` | 896 | 832 | usa o de perto | automático |
| `tools/hand-brush` | 1636 | 1668 | usa o de perto | automático |
| `tools/hand` | 5536 | 5792 | usa o de perto | automático |
| `tools/hook-2` | 5112 | 5480 | usa o de perto | automático |
| `tools/hook-3` | 4936 | 5920 | usa o de perto | automático |
| `tools/hook` | 3472 | 3512 | usa o de perto | automático |
| `tools/hose-2` | 1800 | 1816 | usa o de perto | automático |
| `tools/hose-3` | 1516 | 1880 | usa o de perto | automático |
| `tools/hose` | 2704 | 3396 | usa o de perto | automático |
| `tools/leaf-blower` | 904 | 1212 | usa o de perto | automático |
| `tools/mega-scrubber` | 2816 | 4608 | usa o de perto | automático |
| `tools/mop` | 2716 | 3004 | usa o de perto | automático |
| `tools/push-broom` | 1524 | 1668 | usa o de perto | automático |
| `tools/rake-2` | 2668 | 2636 | usa o de perto | automático |
| `tools/rake-3` | 4032 | 4272 | usa o de perto | automático |
| `tools/rake` | 1280 | 1280 | usa o de perto | automático |
| `tools/shovel-2` | 1076 | 1076 | usa o de perto | automático |
| `tools/shovel-3` | 1696 | 1712 | usa o de perto | automático |
| `tools/shovel` | 2040 | 2056 | usa o de perto | automático |
| `tools/sledgehammer-2` | 1548 | 1500 | usa o de perto | automático |
| `tools/sledgehammer-3` | 924 | 1340 | usa o de perto | automático |
| `tools/sledgehammer` | 1364 | 1316 | usa o de perto | automático |
| `tools/squeegee` | 804 | 788 | usa o de perto | automático |
| `tools/suction` | 8566 | 9974 | usa o de perto | automático |
| `tools/wheelbarrow` | 944 | 1404 | usa o de perto | automático |
| `trash/apple-core` | 234 | 458 | 190 | à mão |
| `trash/bag-black` | 680 | 736 | 190 | à mão |
| `trash/bag-recycle` | 592 | 808 | 190 | à mão |
| `trash/bag-torn` | 676 | 1744 | 189 | à mão |
| `trash/bag-white` | 740 | 644 | 190 | à mão |
| `trash/banana-peel` | 160 | 192 | 192 | à mão |
| `trash/bike-wheel` | 628 | 1150 | 189 | à mão |
| `trash/bottle-crushed` | 628 | 762 | 190 | à mão |
| `trash/bottle` | 628 | 762 | 190 | à mão |
| `trash/branch` | 352 | 478 | 189 | à mão |
| `trash/bricks` | 236 | 802 | 190 | à mão |
| `trash/bucket` | 408 | 910 | 189 | à mão |
| `trash/can` | 496 | 748 | 189 | à mão |
| `trash/cardboard-box` | 92 | 944 | 150 | à mão |
| `trash/chair-broken` | 416 | 604 | 189 | à mão |
| `trash/concrete-block` | 396 | 940 | 190 | à mão |
| `trash/concrete-pipe` | 252 | 440 | 190 | à mão |
| `trash/concrete-rebar` | 464 | 1176 | 190 | à mão |
| `trash/crate-broken` | 872 | 1584 | 190 | à mão |
| `trash/egg-carton` | 416 | 1860 | 179 | à mão |
| `trash/fish-bone` | 148 | 532 | 170 | à mão |
| `trash/flower-pot` | 344 | 654 | 188 | à mão |
| `trash/fruit-net` | 806 | 1592 | 649 | à mão |
| `trash/frying-pan` | 300 | 684 | 189 | à mão |
| `trash/gear` | 728 | 1060 | 190 | à mão |
| `trash/glass-bottle` | 264 | 500 | 190 | à mão |
| `trash/hubcap` | 644 | 978 | 190 | à mão |
| `trash/inner-tube` | 344 | 840 | 190 | à mão |
| `trash/jar` | 244 | 566 | 190 | à mão |
| `trash/jug` | 536 | 548 | 190 | à mão |
| `trash/leaf-thin` | 260 | 38 | 38 | à mão |
| `trash/leaf-wide` | 260 | 36 | 36 | à mão |
| `trash/log` | 684 | 1376 | 190 | à mão |
| `trash/metal-pipe` | 664 | 978 | 188 | à mão |
| `trash/metal-sheet` | 512 | 596 | 190 | à mão |
| `trash/milk-carton` | 74 | 246 | 90 | à mão |
| `trash/mud-big` | 448 | 940 | 190 | à mão |
| `trash/mud-roots` | 680 | 1272 | 190 | à mão |
| `trash/mud-slab` | 712 | 440 | 190 | à mão |
| `trash/mud-small` | 392 | 780 | 190 | à mão |
| `trash/newspaper` | 156 | 444 | 178 | à mão |
| `trash/old-flowers` | 896 | 1166 | 176 | à mão |
| `trash/old-shoe` | 232 | 676 | 190 | à mão |
| `trash/paint-can` | 492 | 1048 | 188 | à mão |
| `trash/pallet` | 396 | 1232 | 190 | à mão |
| `trash/palm-leaf` | 340 | 380 | 190 | à mão |
| `trash/paper-cup` | 152 | 440 | 174 | à mão |
| `trash/pine-cone` | 648 | 1356 | 149 | à mão |
| `trash/pizza-box` | 180 | 860 | 188 | à mão |
| `trash/plank` | 356 | 226 | 80 | à mão |
| `trash/rain-boot` | 472 | 852 | 190 | à mão |
| `trash/sack-burlap` | 584 | 846 | 190 | à mão |
| `trash/shampoo` | 280 | 398 | 190 | à mão |
| `trash/snack-bag` | 92 | 356 | 104 | à mão |
| `trash/stone` | 440 | 480 | 190 | à mão |
| `trash/tile-shards` | 128 | 224 | 146 | à mão |
| `trash/tin-can` | 356 | 1102 | 190 | à mão |
| `trash/tire-car` | 736 | 2816 | 500 | à mão |
| `trash/tire-half` | 400 | 2492 | 500 | à mão |
| `trash/tire-motorcycle` | 824 | 3966 | 467 | à mão |
| `trash/twig-leaves` | 288 | 256 | 170 | à mão |

`art/detalhe/` guarda os scripts que geraram os modelos, para consulta. Têm caminhos da máquina onde rodaram.
