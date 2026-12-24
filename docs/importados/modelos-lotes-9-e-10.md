# Modelos dos lotes 9 e 10 (40)

Mesma paleta e mesmos eixos dos que já existem. Cada um tem a versão leve, com o mesmo nome, em `public/models-light/`. Total: 3,8 MB nos normais e 2,4 MB nos leves.

Nenhum entra no carregamento ainda. Os roteiros dos lotes 9 e 10 dizem quando usar cada um.

## Lote 9: reabrir a praça

### Lojas, em `kit/` (até 6.000 triângulos)

Mesma base das `building-shop-*`: 4 m de frente, 3,5 m de altura, fachada em y = 0. É só trocar o nome no mapa.

`shop-bakery`, `shop-pharmacy`, `shop-market`, `shop-bar`, `shop-icecream`, `shop-barber`, `shop-florist`, `shop-bookstore`.

`shop-closed` é a porta de aço com tábuas, cartaz e lama.

- Loja fechada: `building-shop-*` mais `shop-closed`, na mesma posição e no mesmo giro.
- Loja reaberta: some a `shop-closed` e a `building-shop-*` vira a `shop-*`.
- Não ponha a `shop-closed` na frente de `shop-market`, `-bar`, `-icecream`, `-florist` ou `-bookstore`: as mesas, flores e caixas da calçada ficam para fora da porta.

### Peças quebradas, em `props/` (até 6.000 triângulos)

Entram na posição da peça inteira. Os pedaços caídos podem passar um pouco da base dela: confira a colisão.

| Quebrada | Vira |
|---|---|
| `bench-broken` | `scenery/bench` |
| `lamp-post-broken` | `scenery/lamp-post` |
| `fountain-broken` | `props/fountain` |
| `swing-broken` | `props/swing` |
| `bus-stop-broken` | `props/bus-stop` |
| `popcorn-cart-broken` | `props/popcorn-cart` |
| `planter-square-broken` | `props/planter-square` |
| `cafe-table-broken` | `props/cafe-table` |

### Moradores e bichos, em `people/` (pasta nova, limite 4.500 triângulos)

Sem esqueleto: as partes giram por código, no eixo X, a partir do ombro, do quadril ou do pescoço.

| Modelo | Altura | Partes |
|---|---|---|
| `grandma` | 1,60 m | `head`, `arm-l`, `arm-r`, `leg-l`, `leg-r` |
| `man` | 1,78 m | as mesmas |
| `baker` | 1,89 m com chapéu | as mesmas |
| `kid` | 1,22 m | as mesmas |
| `dog` | 0,78 m | `head`, `tail`, `leg-fl`, `leg-fr`, `leg-bl`, `leg-br` |
| `cat` | 0,61 m | as mesmas do cachorro |

## Lote 10: regiões

### Objetos grandes, em `big/` (até 5.000 triângulos)

`piano`, `vending-machine`, `rowboat`, `kiddie-pool`, `filing-cabinet`, `concrete-mixer`, `water-tank`, `pool-table`, `arcade`.

### Rua da feira, em `props/` (até 6.000 triângulos)

- Barracas, 2,4 m por 1,2 m: `stall-fruit`, `stall-fish`, `stall-pastel`.
- `crate-wood`, `crate-tomato`, `grain-sacks`, `shopping-trolley`.
- `market-scale`, com a parte `needle` (o ponteiro gira no próprio centro).

## Ícones (23), 256 px, em `public/icons/3d/`

- `big/`: os 9 objetos grandes.
- `people/`: os 6 moradores e bichos.
- `shops/`: as 8 lojas, sem o prefixo `shop-`.

## Refazer

```
OUT=/tmp/m python art/gari_plaza.py      # lote 9
OUT=/tmp/m python art/gari_regions.py    # lote 10
python art/make_light.py nome            # versão leve
python art/icons_9.py                    # ícones brutos; depois art/icons_finish.py
```

O `lib.py` só mudou no nome das partes: duas peças com partes de mesmo nome não ganham mais `.001`. O `make_light.py` só ganhou limites e a pasta `people`.
