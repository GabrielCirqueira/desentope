# Ícones 3D

120 imagens WebP de 256 × 256, fundo transparente. Feitas dos modelos do jogo, com o mesmo nome do arquivo `.glb`.

| Pasta | Quantidade | Onde usar |
|---|---|---|
| upgrades | 6 | loja: strength (Força), speed (Velocidade), backpack (Mochila), sell-price (Preço), boots (Botas), reach (Alcance) |
| tools | 10 | ferramenta na mão, ferramenta nova, loja |
| areas | 8 | barra da área, mapa, conquistas: leaves, bags, bottles, mud, wood, tires, metal, concrete |
| rares | 24 | coleção e aviso de raro encontrado |
| rares-locked | 24 | silhueta do raro que ainda não foi achado |
| trash | 37 | lixos soltos e dicas |
| big | 11 | objetos grandes |

Tamanho na tela: 40 px ou mais para tudo; pegador, gancho, vassoura e rastelo ficam melhores com 48 px.
Os ícones simples da interface (dinheiro, cadeado, engrenagem, som, setas) continuam em SVG.

## Refazer

```
OUT=/tmp/melhorias python art/upgrade_models.py
UPGRADES=/tmp/melhorias RAW=/tmp/icones python art/icons_3d.py          # todos, uns 5 minutos
UPGRADES=/tmp/melhorias RAW=/tmp/icones python art/icons_3d.py tools/hand  # só um
RAW=/tmp/icones python art/icons_finish.py                              # precisa dos brutos de todos
```

Ângulo de cada um: `art/icons_3d.json`. Precisa do Pillow, além do que já está em `art/requirements.txt`.
