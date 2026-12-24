# Modelos do lote 8 (58)

Mesma paleta, eixos e pastas dos que já existem. Cada um tem a versão leve, com o mesmo nome, em `public/models-light/`. Ícones de 256 px em `public/icons/3d/tools/` e `trash/`. Montes não têm ícone.

Total: 6,5 MB nos normais e 3,5 MB nos leves.

## Ferramentas (17)

Ponta em z = 0 e cabo para cima, como `rake` e `shovel`.

| Ferramenta | Nível 1 a 4 | Nível 5 a 9 | Nível 10 |
|---|---|---|---|
| Rastelo | `rake` (já existe) | `rake-2` | `rake-3`, com ventoinha |
| Pegador | `grabber` (já existe) | `grabber-2`, duas pinças | `grabber-3`, três pinças |
| Pá | `shovel` (já existe) | `shovel-2` | `shovel-3`, com dentes e lanterna |
| Gancho | `hook` (já existe) | `hook-2`, com corda | `hook-3`, com guincho |
| Mangueira | `hose` (já existe) | `hose-2`, lança | `hose-3`, lavadora de jato duplo |
| **Machado** (tecla 7) | `axe` | `axe-2`, duplo | `axe-3`, motosserra |
| **Marreta** (tecla 8) | `sledgehammer` | `sledgehammer-2` | `sledgehammer-3`, britadeira |

`crowbar` (pé de cabra) fica guardado para o lote 9: abrir lojas fechadas.

## Lixos (24), até 900 triângulos

| Área | Novos em `trash/` |
|---|---|
| Folhas | `pine-cone`, `palm-leaf`, `old-flowers` |
| Sacolas | `bag-recycle`, `sack-burlap`, `fruit-net` |
| Garrafas | `glass-bottle`, `jar`, `shampoo` |
| Lama | `rain-boot`, `mud-roots`, `flower-pot` |
| Madeira | `chair-broken`, `pallet`, `branch` |
| Pneus | `bike-wheel`, `inner-tube`, `tire-half` |
| Metal | `paint-can`, `bucket`, `frying-pan` |
| Concreto | `bricks`, `tile-shards`, `concrete-pipe` |

## Montes (17), até 6.000 triângulos

| Material | Já existe | Novos em `piles/` |
|---|---|---|
| Folhas | `leaves-small`, `-medium`, `-large` | `leaves-long`, `leaves-tall`, `leaves-garden` |
| Sacolas | `bags` | `bags-long`, `bags-tall` |
| Garrafas | `bottles` | `bottles-crates`, `bottles-long` |
| Lama | `mud` | `mud-long`, `mud-tall` |
| Madeira | `wood` | `wood-tepee`, `wood-pallets` |
| Pneus | `tires` | `tires-stacks`, `tires-row` |
| Metal | `metal` | `metal-long`, `metal-tall` |
| Concreto | `rubble` | `rubble-long`, `rubble-tall` |

`-long` tem uns 3 m por 1,5 m: serve para beira de calçada. `-tall` tem uns 2 m de base e até 1,6 m de altura.

## Refazer

```
OUT=/tmp/m python art/gari_tools.py
OUT=/tmp/m python art/gari_trash.py      # refaz também os lixos antigos dentro de /tmp/m; copie só os novos
python art/make_light.py nome            # versão leve
```

O `make_light.py` do pacote só ganhou limites para os modelos novos.
