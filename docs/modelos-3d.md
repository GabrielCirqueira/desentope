# Modelos 3D: o que está em uso e o que não está

Gerado em 23/12/2026 a partir de `src/config/models.ts`. Cada modelo existe em duas versões iguais em nomes, partes e encaixes: `public/models/` (média e alta) e `public/models-light/` (mínima e baixa).

**Total: 210 modelos. Em uso hoje: 147. Sem uso: 63.**

Como ler:
- **Em uso: sim** quer dizer que o modelo está no mapa da praça (`plaza-base.json`) ou que o nome aparece entre aspas em algum arquivo de `src/` fora do registro. É uma busca de texto, não uma garantia: nomes curtos e comuns (`drain`, `can`, `log`, `hand`) podem aparecer por outro motivo, e um modelo que o código carrega mas nunca põe na cena também conta como "sim".
- **Em uso: não** quer dizer que nada pede o modelo. Ele está cadastrado e guardado em `public/`, pronto para o próximo mapa. **Nenhum foi apagado**: podem servir depois (decisão do dono).
- O kit modular é lido do mapa `src/config/layouts/plaza-base.json`. Para aumentar a praça, mude as letras do mapa em `art/layout.py` (há também `plaza-large.json` no zip original, com coreto, parquinho e fonte, que usa várias peças sem uso hoje).
- Os modelos `clog/layer-1` a `layer-8`, `scenery/plaza-floor`, `sidewalk`, `platform` e `building-a/b/c` são do jogo antigo (tag `praca-unica`). O código novo não os pede; o registro e a carga do grupo `lote1` ainda os conhecem.

### `big/` (11)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `bathtub` | lote3 | sim | `config/placement.ts` |
| `fridge` | lote3 | sim | `config/placement.ts` |
| `mattress` | lote3 | sim | `config/placement.ts` |
| `old-tv` | lote3 | sim | `config/placement.ts` |
| `shopping-cart` | lote3 | sim | `config/placement.ts` |
| `sofa` | lote3 | sim | `config/placement.ts` |
| `stove` | lote3 | sim | `config/placement.ts` |
| `toilet` | lote3 | sim | `config/placement.ts` |
| `tractor-tire` | lote3 | sim | `config/placement.ts` |
| `wardrobe` | lote3 | sim | `config/placement.ts` |
| `washing-machine` | lote3 | sim | `config/placement.ts` |

### `clog/` (11)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `drain` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `audio/sound-reactions.ts`, `config/layout.ts` e mais 11 (o nome também é o tipo de alvo "ralo"; o modelo é o ralo grande do meio, via mapa) |
| `final-plug` | lote2 | sim | `render/finale-view.ts`, `render/layer-assets.ts` |
| `layer-1-leaves` | lote1 | **não** | — |
| `layer-2-bags` | lote1 | **não** | — |
| `layer-3-bottles` | lote2 | **não** | — |
| `layer-4-mud` | lote2 | **não** | — |
| `layer-5-wood` | lote2 | **não** | — |
| `layer-6-tires` | lote2 | **não** | — |
| `layer-7-metal` | lote2 | **não** | — |
| `layer-8-concrete` | lote2 | **não** | — |
| `pipe` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça) |

### `dirt/` (7)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `moss-patch` | lote3 | sim | `config/placement.ts` |
| `mud-splat-a` | lote3 | sim | `config/placement.ts` |
| `mud-splat-b` | lote3 | sim | `config/placement.ts` |
| `mud-splat-c` | lote3 | sim | `config/placement.ts` |
| `oil-stain` | lote3 | sim | `config/placement.ts` |
| `puddle` | lote3 | sim | `config/placement.ts` |
| `weeds` | lote3 | sim | `config/placement.ts` |

### `drains/` (4)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `clog-leaves` | lote3 | **não** | — |
| `clog-trash` | lote3 | **não** | — |
| `drain-gutter` | lote3 | **não** | — |
| `drain-small` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/layout.ts`, `config/placement.ts` |

### `kit/` (54)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `bollard` | lote3 | **não** | — |
| `building-a-balcony` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-a-blank` | lote3 | **não** | — |
| `building-a-windows` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-b-balcony` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-b-blank` | lote3 | **não** | — |
| `building-b-windows` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-c-balcony` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-c-blank` | lote3 | **não** | — |
| `building-c-windows` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-door` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-roof` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-roof-tank` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-shop-blue` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-shop-green` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `building-shop-red` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `curb-corner` | lote3 | **não** | — |
| `curb-ramp` | lote3 | **não** | — |
| `curb-straight` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `edge-pipe` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `edge-post` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `edge-ramp` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `edge-stairs` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `edge-wall` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `fence-gate` | lote3 | **não** | — |
| `fence-post` | lote3 | **não** | — |
| `fence-rail` | lote3 | **não** | — |
| `floor-border` | lote3 | **não** | — |
| `floor-border-corner` | lote3 | **não** | — |
| `floor-brick` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `floor-center` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `floor-deck` | lote3 | **não** | — |
| `floor-dirt` | lote3 | **não** | — |
| `floor-drain` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `floor-grass` | lote3 | **não** | — |
| `floor-large` | lote3 | **não** | — |
| `floor-plain` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `floor-plain-b` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `floor-star` | lote3 | **não** | — |
| `floor-wave` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `hedge` | lote3 | **não** | — |
| `hedge-post` | lote3 | **não** | — |
| `road-corner` | lote3 | **não** | — |
| `road-cross` | lote3 | **não** | — |
| `road-crosswalk` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `road-end` | lote3 | **não** | — |
| `road-straight` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `road-tee` | lote3 | **não** | — |
| `rope-post` | lote3 | **não** | — |
| `rope-rail` | lote3 | **não** | — |
| `sidewalk-plain` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `sidewalk-tree` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `wall-low` | lote3 | **não** | — |
| `wall-low-post` | lote3 | **não** | — |

### `piles/` (8)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `bags` | lote3 | sim | `config/areas.ts`, `config/layers.ts`, `config/sounds.ts` e mais 2 |
| `bottles` | lote3 | sim | `config/areas.ts`, `config/layers.ts`, `config/sounds.ts` e mais 2 |
| `leaves-large` | lote3 | sim | `config/placement.ts` |
| `leaves-medium` | lote3 | sim | `config/placement.ts` |
| `leaves-small` | lote3 | sim | `config/placement.ts` |
| `mixed` | lote3 | sim | `config/placement.ts`, `sim/placement.ts`, `render/layer-assets.ts` e mais 1 |
| `rubble` | lote3 | sim | `config/placement.ts` |
| `wood` | lote3 | sim | `config/areas.ts`, `config/layers.ts`, `config/sounds.ts` e mais 2 |

### `props/` (25)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `bike-rack` | lote3 | **não** | — |
| `bus-stop` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `bush` | lote3 | **não** | — |
| `cafe-table` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `chess-table` | lote3 | **não** | — |
| `flower-bed` | lote3 | **não** | — |
| `fountain` | lote3 | **não** | — |
| `gazebo` | lote3 | **não** | — |
| `hydrant` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `lamp-globe` | lote3 | **não** | — |
| `mailbox` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `monument` | lote3 | **não** | — |
| `palm` | lote3 | **não** | — |
| `phone-booth` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `picnic-table` | lote3 | **não** | — |
| `planter-square` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `popcorn-cart` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `recycling-bins` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `seesaw` | lote3 | **não** | — |
| `slide` | lote3 | **não** | — |
| `stop-sign` | lote3 | **não** | — |
| `street-sign` | lote3 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `swing` | lote3 | **não** | — |
| `traffic-light` | lote3 | **não** | — |
| `tree-large` | lote3 | **não** | — |

### `rares/` (24)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `beach-chair` | lote2 | sim | `config/rares.ts` |
| `clover` | lote2 | sim | `config/rares.ts` |
| `flip-flop` | lote2 | sim | `config/rares.ts` |
| `fossil` | lote2 | sim | `config/rares.ts` |
| `garden-gnome` | lote2 | sim | `config/rares.ts` |
| `glasses` | lote2 | sim | `config/rares.ts` |
| `golden-bicycle` | lote2 | sim | `config/rares.ts` |
| `guitar` | lote2 | sim | `config/rares.ts` |
| `helmet` | lote2 | sim | `config/rares.ts` |
| `kite` | lote2 | sim | `config/rares.ts` |
| `message-bottle` | lote2 | sim | `config/rares.ts` |
| `nest` | lote2 | sim | `config/rares.ts` |
| `old-coin` | lote2 | sim | `config/rares.ts` |
| `old-phone` | lote2 | sim | `config/rares.ts` |
| `paddle` | lote2 | sim | `config/rares.ts` |
| `rubber-duck` | lote2 | sim | `config/rares.ts` |
| `safe` | lote2 | sim | `config/rares.ts` |
| `skateboard` | lote2 | sim | `config/rares.ts` |
| `soccer-ball` | lote2 | sim | `config/rares.ts` |
| `statue` | lote2 | sim | `config/rares.ts` |
| `trophy` | lote2 | sim | `config/rares.ts` |
| `umbrella` | lote2 | sim | `config/rares.ts` |
| `wallet` | lote2 | sim | `config/rares.ts` |
| `watch` | lote2 | sim | `config/rares.ts` |

### `scenery/` (16)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `bench` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `config/placement.ts` |
| `bicycle` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `config/placement.ts` |
| `building-a` | lote1 | **não** | — |
| `building-b` | lote1 | **não** | — |
| `building-c` | lote1 | **não** | — |
| `car` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `config/placement.ts` |
| `cone` | lote1 | **não** | — |
| `lamp-post` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `config/footprints.ts` |
| `newsstand` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `config/placement.ts` |
| `planter` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `config/placement.ts` |
| `platform` | lote1 | **não** | — |
| `plaza-floor` | lote1 | **não** | — |
| `sidewalk` | lote1 | **não** | — |
| `trash-bin` | lote1 | **não** | — |
| `tree` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça) |
| `vacuum-truck` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `render/scene.ts` |

### `stations/` (3)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `dumpster` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `config/layout.ts`, `sim/hints.ts` e mais 4 |
| `shelf` | lote2 | sim | config/layouts/plaza-base.json (mapa da praça), `config/layout.ts`, `sim/hints.ts` e mais 5 |
| `shop` | lote1 | sim | config/layouts/plaza-base.json (mapa da praça), `ui/screens/shop.ts`, `sim/hints.ts` e mais 6 |

### `tools/` (10)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `broom` | lote3 | sim | `config/tool-feel.ts`, `config/activity-tools.ts` |
| `grabber` | lote3 | sim | `config/tool-feel.ts`, `config/activity-tools.ts` |
| `hand` | lote1 | sim | `audio/sound-reactions.ts`, `config/tools.ts`, `config/tool-feel.ts` e mais 2 (o nome também é o da ferramenta no nível de Força 0) |
| `hook` | lote2 | sim | `audio/sound-reactions.ts`, `config/tools.ts`, `config/achievements.ts` e mais 2 |
| `hose` | lote2 | sim | `config/tools.ts`, `config/achievements.ts`, `config/tool-feel.ts` e mais 2 |
| `leaf-blower` | lote3 | sim | `config/tool-feel.ts` |
| `rake` | lote3 | sim | `config/tool-feel.ts`, `config/activity-tools.ts` |
| `shovel` | lote1 | sim | `audio/sound-reactions.ts`, `config/tools.ts`, `config/achievements.ts` e mais 2 |
| `suction` | lote2 | sim | `config/tools.ts`, `config/achievements.ts`, `config/tool-feel.ts` e mais 2 |
| `wheelbarrow` | lote3 | **não** | — |

### `trash/` (37)

| Modelo | Grupo | Em uso | Onde aparece |
|---|---|---|---|
| `apple-core` | lote3 | sim | `config/placement.ts` |
| `bag-black` | lote1 | sim | `config/layers.ts`, `config/placement.ts` |
| `bag-torn` | lote1 | sim | `config/layers.ts`, `config/placement.ts` |
| `bag-white` | lote1 | sim | `config/layers.ts`, `config/placement.ts` |
| `banana-peel` | lote3 | sim | `config/placement.ts` |
| `bottle` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `bottle-crushed` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `can` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `cardboard-box` | lote3 | sim | `config/placement.ts` |
| `concrete-block` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `concrete-rebar` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `crate-broken` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `egg-carton` | lote3 | sim | `config/placement.ts` |
| `fish-bone` | lote3 | sim | `config/placement.ts` |
| `gear` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `hubcap` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `jug` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `leaf-thin` | lote1 | sim | `config/layers.ts`, `config/placement.ts` |
| `leaf-wide` | lote1 | sim | `config/layers.ts`, `config/placement.ts` |
| `log` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `metal-pipe` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `metal-sheet` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `milk-carton` | lote3 | **não** | — |
| `mud-big` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `mud-slab` | lote2 | sim | `config/layers.ts` |
| `mud-small` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `newspaper` | lote3 | sim | `config/placement.ts` |
| `old-shoe` | lote3 | sim | `config/placement.ts` |
| `paper-cup` | lote3 | sim | `config/placement.ts` |
| `pizza-box` | lote3 | sim | `config/placement.ts` |
| `plank` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `snack-bag` | lote3 | sim | `config/placement.ts` |
| `stone` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `tin-can` | lote3 | sim | `config/placement.ts` |
| `tire-car` | lote2 | sim | `config/layers.ts` |
| `tire-motorcycle` | lote2 | sim | `config/layers.ts`, `config/placement.ts` |
| `twig-leaves` | lote1 | sim | `config/layers.ts`, `config/placement.ts` |

## Resumo: sem uso hoje (63)

`clog/layer-1-leaves`, `clog/layer-2-bags`, `clog/layer-3-bottles`, `clog/layer-4-mud`, `clog/layer-5-wood`, `clog/layer-6-tires`, `clog/layer-7-metal`, `clog/layer-8-concrete`, `drains/clog-leaves`, `drains/clog-trash`, `drains/drain-gutter`, `kit/bollard`, `kit/building-a-blank`, `kit/building-b-blank`, `kit/building-c-blank`, `kit/curb-corner`, `kit/curb-ramp`, `kit/fence-gate`, `kit/fence-post`, `kit/fence-rail`, `kit/floor-border`, `kit/floor-border-corner`, `kit/floor-deck`, `kit/floor-dirt`, `kit/floor-grass`, `kit/floor-large`, `kit/floor-star`, `kit/hedge`, `kit/hedge-post`, `kit/road-corner`, `kit/road-cross`, `kit/road-end`, `kit/road-tee`, `kit/rope-post`, `kit/rope-rail`, `kit/wall-low`, `kit/wall-low-post`, `props/bike-rack`, `props/bush`, `props/chess-table`, `props/flower-bed`, `props/fountain`, `props/gazebo`, `props/lamp-globe`, `props/monument`, `props/palm`, `props/picnic-table`, `props/seesaw`, `props/slide`, `props/stop-sign`, `props/swing`, `props/traffic-light`, `props/tree-large`, `scenery/building-a`, `scenery/building-b`, `scenery/building-c`, `scenery/cone`, `scenery/platform`, `scenery/plaza-floor`, `scenery/sidewalk`, `scenery/trash-bin`, `tools/wheelbarrow`, `trash/milk-carton`
