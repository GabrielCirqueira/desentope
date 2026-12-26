# Kit modular da praça

A praça é montada com peças soltas numa grade de **4 m**. Para aumentar o mapa, repita e mude as peças de lugar. Nenhum modelo tem a praça inteira.

## Regras de encaixe

Medidas em coordenadas do jogo: Y para cima, frente da peça para +Z.

| Peça | Tamanho | Origem | Altura |
|---|---|---|---|
| `kit/floor-*` | 4 × 4 m | centro, no topo | praça: Y = 0 |
| `kit/floor-center` | 12 × 12 m (3 × 3 casas) | centro, no topo | Y = 0 |
| `kit/sidewalk-*` | 4 × 4 m | centro, no topo | calçada: Y = 0,6 |
| `kit/road-*` | 8 × 8 m (2 × 2 casas) | centro, no topo | rua: Y = 0,45 |
| `kit/edge-*` | 4 m de largura | meio da linha da grade, no pé | Y = 0. Frente virada para o lado **baixo** |
| `kit/curb-*` | 4 m de largura | meio da linha, no topo | Y = 0,6. Frente virada para a rua |
| `kit/fence-rail`, `rope-rail`, `wall-low`, `hedge` | 4 m | meio do vão, na base | na altura do piso |
| `kit/*-post`, `curb-corner` | canto | ponto da grade | cobre a emenda de dois vãos |
| `kit/building-*` | 4 m de frente, 4 m de fundo | meio da fachada, na base | térreo 3,5 m, cada andar 3 m, telhado por cima |

- Giros sempre de 90 graus. Posições em múltiplos de 2 m.
- Todo desnível é de 0,6 m. `edge-wall`, `edge-stairs`, `edge-ramp` e `edge-pipe` se trocam entre si.
- A mesma borda serve para calçada, palco ou patamar no meio da praça.
- Água sugerida: começa em Y = 0,45, na altura do joelho.
- `floor-drain` e `floor-center` têm o encaixe `slot-drain`. `sidewalk-tree` tem `slot-tree`.
- Em `drains/drain-small`, a grade é a parte `grate`, que abre girando.

## Aumentar a praça

`art/geradores/mapas/layout.py` transforma um mapa de letras em peças posicionadas. Não precisa do Blender:

```
##.........##      # calçada   T calçada com árvore
#T.bbb.bbb.T#      . piso      o piso grande   b tijolo   w ondas
##.bDb.bDb.##      g grama     t terra         d madeira  s estrela
##.bbcccbb.##      D ralo      C/c centro 3 x 3 (C no meio)
RrRrRrRrRrRr       R/r rua 2 x 2 (R no canto de cima, à esquerda)
```

Paredes, guias e cantos entram sozinhos onde a altura muda. Rode `python3 art/geradores/mapas/layout.py`. Ele grava `plaza-base.json` em `src/configuracao/regioes/mapas/` (é o mapa do jogo, lido por `src/configuracao/regioes/mapa.ts`) e `plaza-large.json` em `art/layouts/` (só a prova de expansão, fora do jogo):

```json
{ "model": "kit/floor-plain", "position": [0, 0, 4], "rotationY": 0 }
```

| Layout | Para que serve |
|---|---|
| `plaza-base.json` | a praça do jogo: 36 × 36 m de área baixa, em 3 × 3 áreas de 12 m. As 8 em volta têm um ralo no meio e a do meio é o bueiro grande |
| `plaza-large.json` | prova de expansão: a mesma praça mais uma área com coreto, parquinho e fonte |

`items` é o cenário. `exampleTrash` só existe no `plaza-large` e é um exemplo de lixo espalhado: no jogo, quem decide isso são as regras.

## Pastas

| Pasta | Conteúdo | Atividade |
|---|---|---|
| `kit/` | pisos, bordas, calçada, rua, cercas, prédios | mapa |
| `props/` | plantas, fonte, coreto, parquinho, mesas, placas | enfeite |
| `trash/` | 12 lixos novos, somados aos 25 antigos | catar |
| `piles/` | montes de folhas, sacos, garrafas, madeira, entulho | juntar |
| `big/` | geladeira, sofá, fogão, banheira e outros | arrancar |
| `dirt/` | lama, limo, óleo, poça, mato. Finos, colam em piso ou parede | lavar |
| `drains/` | ralo com grade, canaleta e entupimentos | desentupir |
| `tools/` | rastelo, vassoura, pegador, soprador, carrinho de mão | ferramentas |

As mesmas peças existem em `models-light/`, com os mesmos nomes e encaixes.

## Desempenho

- Desenhe cada modelo repetido com `InstancedMesh`. O exemplo da praça base usa 769 objetos, mas só 87 modelos.
- Só o cenário: 267 mil triângulos no original e 146 mil no leve. O lixo soma por cima, então limite quantas peças aparecem ao mesmo tempo.
- Monte vale várias peças na conta. É mais barato que espalhar cada uma.
- Divida o cenário em blocos, para não desenhar o que está atrás da câmera.

## Não usar junto com o kit

`scenery/plaza-floor`, `scenery/sidewalk`, `scenery/platform`, `scenery/building-a/b/c` e `clog/layer-*` são da praça antiga.
