# Arte

O que gera os modelos, ícones, sons, mapas e a luz do jogo. **Para jogar ou programar, você não precisa mexer aqui.** Nada desta pasta vai para o jogo pronto.

| Pasta | O que tem |
|---|---|
| `geradores/modelos/` | Modelos 3D, no Blender |
| `geradores/icones/` | Ícones desenhados (`icons.py`) e fotografados dos modelos (`icons_3d.py`, depois `icons_finish.py`) |
| `geradores/sons/` | Sons e músicas feitos por programa |
| `geradores/mapas/` | Os mapas das regiões, a partir de letras |
| `geradores/luz/` | A luz gravada da praça parada |
| `geradores/comum/` | O que os outros usam: funções do Blender, som, a bicicleta e a paleta de cores |
| `design/` | O desenho aprovado das telas |
| `prototipos/` | Três testes antigos: `movimento`, `leve` e `lodo` |
| `layouts/`, `previews/` | Mapa de prova e imagens de conferência |
| `ensaios/` | Rascunho local, fora do Git |

## Comandos

Os geradores se importam pelo nome. O `make` já diz onde procurar; fora dele, rode antes:

```bash
export PYTHONPATH=art/geradores/comum:art/geradores/modelos:art/geradores/icones:art/geradores/sons:art/geradores/mapas
```

| Quero gerar | Comando | Precisa do Blender |
|---|---|---|
| um grupo de modelos | `make art-one G=trash` | sim |
| todos os modelos | `make art` | sim |
| os modelos leves | `make art-light G=car` | sim |
| peças do kit, enfeites, montes, objetos grandes | `python art/geradores/modelos/kit.py` (ou `props.py`, `junk.py`, `gari_regions.py`...) | sim |
| imagem da praça montada | `make art-preview M=mid` | sim |
| ícones desenhados | `python3 art/geradores/icones/icons.py` | não |
| o mapa da praça | `python3 art/geradores/mapas/layout.py` | não |
| os mapas da feira e do parque | `python3 art/geradores/mapas/gari_regions_layout.py` | não |
| sons e músicas | `python3 art/geradores/sons/sounds.py` | não |
| a luz gravada | `make luz` | não |

Para testar sem trocar os modelos do jogo: `OUT=/tmp/teste make art-one G=trash`.

## Mudar um modelo

1. Uma vez só: `make art-setup`. Precisa do Python 3.13 ou do `uv`, que baixa essa versão sozinho.
2. Mude o gerador e rode `make art-one G=trash`. Ele regrava os modelos e a imagem em `previews/`.
3. Rode `make art-light G=trash` para a versão leve e `make models` para conferir os limites.

Cor nova na paleta muda a textura de todos. Nesse caso, rode `make art` para gerar tudo de novo, senão as paletas ficam diferentes.

Nunca edite um `.glb` à mão: a próxima geração apaga a mudança.
