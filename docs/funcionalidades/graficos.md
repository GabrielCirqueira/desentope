# Gráficos
Os quatro níveis de imagem, quais trocam os modelos e o que muda de um para o outro.

## Em resumo
Há dois visuais no jogo. O **Leve** usa os modelos antigos, de cor lisa. **Normal, Alto e Ultra** usam os modelos detalhados e a luz realista; entre eles só mudam a distância em que o detalhe aparece e a nitidez.

| Troca | Os modelos mudam? | O que se nota |
|---|---|---|
| Leve ↔ Normal, Alto ou Ultra | **sim, todos** | outro jogo: prédio, árvore, gente, textura, cor e água |
| Normal ↔ Alto | não | o detalhe aparece mais longe; sombra e reflexo mais nítidos |
| Alto ↔ Ultra | não | quase nada: só o cenário detalhado vai de 25 para 32 m |

Leve à esquerda, Ultra à direita, no mesmo lugar:

| Leve | Ultra |
|---|---|
| ![Praça no Leve](../historico/progresso/fotos/m36/light-aberto.jpg) | ![Praça no Ultra](../historico/progresso/fotos/m36/ultra-aberto.jpg) |

**Que arquivo cada nível usa, modelo por modelo:** [a lista está no fim](#cada-modelo-em-cada-nível).

Quem joga escolhe em **Opções > Imagem > Qualidade**, e a troca vale na hora.

## De onde vem cada modelo
São quatro pastas, em dois pares. Cada par tem a versão de perto e a de longe do mesmo objeto, com os mesmos nomes.

| Par | De perto | De longe | Quem usa |
|---|---|---|---|
| antigo | `public/models/` | `public/models-light/` | Leve |
| detalhado | `public/models-detail/` | `public/models-detail-far/` | Normal, Alto e Ultra |

O tamanho da diferença, em triângulos de cada modelo:

| Modelo | Antigo, perto | Antigo, longe | Detalhado, perto | Detalhado, longe |
|---|---|---|---|---|
| árvore grande | 756 | 475 | 3.926 | 519 |
| geladeira | 584 | 415 | 1.950 | 419 |
| vassoura | 720 | 720 | 1.744 | usa a de perto |

Mais detalhado nem sempre é mais pesado: o banco da praça tem 3.400 triângulos no antigo e 1.440 no detalhado.

Todo modelo que o jogo usa tem versão detalhada. Os 16 que não têm (`layer-1` a `layer-8`, `clog-leaves`, `clog-trash`, `building-a`, `-b` e `-c`, `platform`, `plaza-floor` e `sidewalk`) estão guardados, e o jogo não os carrega. Ferramentas, raros, sujeira, ralos e entupimento não têm a versão detalhada de longe: usam a de perto. Quem resolve isso é `src/configuracao/qualidade/pastas-dos-modelos.ts`.

## Perto e longe
Nenhum objeto some pela distância. Ele só passa da versão de perto para a de longe.

| O que | Leve | Normal | Alto | Ultra |
|---|---|---|---|---|
| lixo solto, montes e objetos grandes: de perto até | 2,5 m | 6 m | 25 m | 25 m |
| cenário parado (prédios, calçada, bancos): de perto até | nunca | 6 m | 25 m | 32 m |
| gente, bichos e peças avulsas do cenário | sempre a de longe | sempre a de perto | sempre a de perto | sempre a de perto |
| ferramenta na mão | sempre a de perto | sempre a de perto | sempre a de perto | sempre a de perto |

- O cenário troca em blocos de 14 m, e a distância conta até o meio do bloco. Uma fachada inteira muda de uma vez.
- Há uma folga de 2 m entre ir e voltar, para o objeto não piscar na borda.

## A luz e as superfícies
A luz realista acompanha o modelo detalhado: não existe opção separada.

| | Leve | Normal, Alto e Ultra |
|---|---|---|
| cor | lisa e viva | um pouco menos viva, com manchas |
| superfície | sem relevo | grão fino no piso e na parede, mais fraco nos objetos; liso na ferramenta da mão |
| brilho | igual em quase tudo | pintura brilha, pedra é fosca, molhado reflete |
| borda da sombra | mais dura | macia |
| copa da árvore | cor única | partes claras e escuras |

## Água, sombra e nitidez
| | Leve | Normal | Alto | Ultra |
|---|---|---|---|---|
| a água reflete | só o céu e pouco mais | prédios, árvores e montes | igual | igual |
| largura da imagem do reflexo | 384 | 640 | 1.024 | 1.024 |
| o reflexo se refaz | a cada 3 quadros | a cada 2 | todo quadro | todo quadro |
| quem faz sombra | prédios e árvores | também montes e objetos grandes | igual | igual |
| lado do mapa de sombra | 1.024 | 2.048 | 4.096 | 4.096 |
| resolução | 70 a 85% da tela | 70 a 100% | 100% | 100% |
| telas muito densas (como 4K) | até 1 ponto por ponto, 2 milhões de pixels | igual ao Leve | até 1,5, 8 milhões de pixels | igual ao Alto |
| raros na prateleira aparecem até | 6 m | 12 m | 12 m | 12 m |

No Leve e no Normal a resolução desce sozinha quando o jogo fica abaixo de uns 54 quadros por segundo, e volta a subir quando sobra folga. No Alto e no Ultra ela nunca desce.

As bordas suavizadas (antialias) são iguais em todos.

## Quanto cada um pesa
Medido em 26/12/2026 na praça, com uma RX 7600, sem limite de quadros. Em outra placa os números mudam, mas a ordem é esta.

| | Leve | Normal | Alto | Ultra |
|---|---|---|---|---|
| quadros por segundo | 270 | 185 | 154 | 149 |
| triângulos por quadro | 360 mil | 842 mil | 1,5 milhão | 1,8 milhão |
| chamadas de desenho | 125 | 215 | 234 | 237 |
| imagem desenhada | 1360 × 765 | 1600 × 900 | 1600 × 900 | 1600 × 900 |

O maior salto é do Leve para o Normal, que é onde trocam os modelos e a luz.

## Qual escolher
- **Leve:** computador sem placa de vídeo ou que engasga no Normal.
- **Normal:** o visual novo com o menor custo. É o ponto de partida.
- **Alto:** placa de vídeo com folga. É onde o detalhe deixa de trocar perto de você.
- **Ultra:** quase igual ao Alto. Vale se sobrar placa.

## A escolha automática
1. O jogo lê o nome da placa de vídeo. Sem placa, vai para o **Leve**; com placa, para o **Normal**. Nunca escolhe Alto ou Ultra.
2. Nos primeiros segundos mede a velocidade. Abaixo de 40 quadros por segundo, mostra um aviso com o botão **Baixar**. Quem escolheu o nível à mão só vê o aviso depois de 10 segundos lentos seguidos.
3. O jogo só sugere: nunca troca o nível sozinho.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| distâncias, sombra, reflexo e resolução de cada nível | `src/configuracao/qualidade/niveis.ts` |
| de que pasta vem um modelo | `src/configuracao/qualidade/pastas-dos-modelos.ts` |
| relevo, brilho e cor do Normal para cima | `src/configuracao/ambiente/luz-realista.ts` |
| a troca com o jogo aberto | `src/aplicacao/ligacoes/trocar-qualidade.ts` |

## Cuidados
- O par de pastas de um nível tem de ser do mesmo visual. Misturar antigo e detalhado faz a cor do objeto pular quando se chega perto. `npm run pastas:check` reprova.
- `pecasDoSolto`, em `niveis.ts`, tem valor em cada nível, mas nada no código o lê: mudar não faz diferença.
- Mexeu num número daqui, meça com `make medir` antes e depois. O que custa caro está em [desempenho](../arquitetura/desempenho.md).

## Cada modelo em cada nível
Gerado do código por `npx vite-node scripts/registro/documento-dos-modelos.ts`. Não edite entre as marcas.

<!-- modelos: início do trecho gerado -->
O jogo usa **226 modelos**. A primeira tabela diz de que pasta de `public/` cada nível tira cada tipo; as seguintes listam modelo por modelo.

| Tipo | Leve | Normal | Alto | Ultra |
|---|---|---|---|---|
| Lixo solto (36) | `models` até 2,5 m, depois `models-light` | `models-detail` até 6 m, depois `models-detail-far` | `models-detail` até 25 m, depois `models-detail-far` | `models-detail` até 25 m, depois `models-detail-far` |
| Montes (14) | `models` até 2,5 m, depois `models-light` | `models-detail` até 6 m, depois `models-detail-far` | `models-detail` até 25 m, depois `models-detail-far` | `models-detail` até 25 m, depois `models-detail-far` |
| Objetos grandes (20) | `models` até 2,5 m, depois `models-light` | `models-detail` até 6 m, depois `models-detail-far` | `models-detail` até 25 m, depois `models-detail-far` | `models-detail` até 25 m, depois `models-detail-far` |
| Ferramentas (18) | `models` | `models-detail` | `models-detail` | `models-detail` |
| Gente e bichos (6) | `models-light` | `models-detail` | `models-detail` | `models-detail` |
| Cenário em blocos (61) | `models-light` | `models-detail` até 6 m, depois `models-detail-far` | `models-detail` até 25 m, depois `models-detail-far` | `models-detail` até 32 m, depois `models-detail-far` |
| Peças avulsas do cenário (36) | `models-light` | `models-detail` | `models-detail` | `models-detail` |
| Raros (24) | `models` | `models-detail` | `models-detail` | `models-detail` |
| Sujeira do chão e outras peças (11) | `models` | `models-detail` | `models-detail` | `models-detail` |

Nas tabelas abaixo, o número é quantos triângulos o modelo tem naquela pasta, e **—** quer dizer que aquele nível não desenha esse arquivo.

- ¹ Também aparece sozinho (conserto pronto, carro ou árvore que se mexe, portão). Aí não troca pela distância: `models-light` no Leve e `models-detail` nos outros.
- ² No Leve aparece nas duas versões, em lugares diferentes da praça.
- Peça de lixo que voa, objeto grande sendo puxado e lixo na ferramenta usam sempre a versão de perto.

### Lixo solto

| Modelo | Leve: `models` | Leve: `models-light` | Normal, Alto e Ultra: `models-detail` | Normal, Alto e Ultra: `models-detail-far` |
|---|---|---|---|---|
| `trash/apple-core` | 234 | 234 | 458 | 190 |
| `trash/bag-black` | 680 | 314 | 736 | 190 |
| `trash/bag-torn` | 676 | 289 | 1.744 | 189 |
| `trash/bag-white` | 740 | 299 | 644 | 190 |
| `trash/banana-peel` | 160 | 160 | 192 | 192 |
| `trash/bottle` | 628 | 414 | 762 | 190 |
| `trash/bottle-crushed` | 628 | 409 | 762 | 190 |
| `trash/can` | 496 | 416 | 748 | 189 |
| `trash/cardboard-box` | 92 | 92 | 944 | 150 |
| `trash/concrete-block` | 396 | 288 | 940 | 190 |
| `trash/concrete-rebar` | 464 | 286 | 1.176 | 190 |
| `trash/crate-broken` | 872 | 294 | 1.584 | 190 |
| `trash/egg-carton` | 416 | 278 | 1.860 | 179 |
| `trash/fish-bone` | 148 | 148 | 532 | 170 |
| `trash/fruit-net` | 806 | 596 | 1.592 | 649 |
| `trash/gear` | 728 | 420 | 1.060 | 190 |
| `trash/hubcap` | 644 | 298 | 978 | 190 |
| `trash/jug` | 536 | 395 | 548 | 190 |
| `trash/leaf-thin` | 260 | 118 | 38 | 38 |
| `trash/leaf-wide` | 260 | 118 | 36 | 36 |
| `trash/log` | 684 | 297 | 1.376 | 190 |
| `trash/metal-pipe` | 664 | 282 | 978 | 188 |
| `trash/metal-sheet` | 512 | 287 | 596 | 190 |
| `trash/milk-carton` | 74 | 74 | 246 | 90 |
| `trash/mud-big` | 448 | 288 | 940 | 190 |
| `trash/mud-small` | 392 | 285 | 780 | 190 |
| `trash/newspaper` | 156 | 156 | 444 | 178 |
| `trash/old-shoe` | 232 | 232 | 676 | 190 |
| `trash/paper-cup` | 152 | 152 | 440 | 174 |
| `trash/pizza-box` | 180 | 180 | 860 | 188 |
| `trash/plank` | 356 | 291 | 226 | 80 |
| `trash/snack-bag` | 92 | 92 | 356 | 104 |
| `trash/stone` | 440 | 280 | 480 | 190 |
| `trash/tin-can` | 356 | 288 | 1.102 | 190 |
| `trash/tire-motorcycle` | 824 | 518 | 3.966 | 467 |
| `trash/twig-leaves` | 288 | 148 | 256 | 170 |

### Montes

| Modelo | Leve: `models` | Leve: `models-light` | Normal, Alto e Ultra: `models-detail` | Normal, Alto e Ultra: `models-detail-far` |
|---|---|---|---|---|
| `piles/bags` | 4.964 | 1.800 | 5.396 | 1.300 |
| `piles/bags-long` | 5.982 | 1.911 | 5.998 | 1.300 |
| `piles/bottles` | 5.941 | 1.982 | 9.456 | 1.297 |
| `piles/bottles-crates` | 5.954 | 3.042 | 8.314 | 1.300 |
| `piles/leaves-large` | 5.658 | 3.536 | 6.065 | 1.300 |
| `piles/leaves-medium` | 4.030 | 2.677 | 3.677 | 1.299 |
| `piles/leaves-small` | 2.482 | 1.673 | 2.155 | 1.299 |
| `piles/metal` | 5.844 | 2.155 | 11.147 | 1.298 |
| `piles/mixed` | 6.307 | 1.937 | 9.335 | 1.297 |
| `piles/mud` | 5.494 | 1.840 | 5.499 | 1.300 |
| `piles/rubble` | 5.951 | 1.990 | 7.599 | 1.297 |
| `piles/tires` | 5.277 | 1.002 | 6.573 | 1.141 |
| `piles/wood` | 5.647 | 1.777 | 7.106 | 1.279 |
| `piles/wood-pallets` | 3.998 | 1.835 | 4.375 | 1.299 |

### Objetos grandes

| Modelo | Leve: `models` | Leve: `models-light` | Normal, Alto e Ultra: `models-detail` | Normal, Alto e Ultra: `models-detail-far` |
|---|---|---|---|---|
| `big/arcade` | 1.328 | 841 | 3.976 | 419 |
| `big/bathtub` | 764 | 420 | 2.204 | 420 |
| `big/concrete-mixer` | 2.164 | 1.364 | 5.569 | 420 |
| `big/filing-cabinet` | 1.128 | 706 | 2.390 | 420 |
| `big/fridge` | 584 | 415 | 1.950 | 419 |
| `big/kiddie-pool` | 2.066 | 1.164 | 2.522 | 419 |
| `big/mattress` | 768 | 420 | 3.111 | 419 |
| `big/old-tv` | 648 | 382 | 1.046 | 420 |
| `big/piano` | 2.296 | 1.265 | 3.843 | 420 |
| `big/pool-table` | 3.612 | 2.036 | 4.684 | 418 |
| `big/rowboat` | 1.312 | 805 | 2.588 | 419 |
| `big/shopping-cart` | 684 | 394 | 2.888 | 418 |
| `big/sofa` | 792 | 442 | 2.630 | 419 |
| `big/stove` | 888 | 438 | 2.591 | 419 |
| `big/toilet` | 668 | 417 | 1.594 | 418 |
| `big/tractor-tire` | 672 | 435 | 4.386 | 498 |
| `big/vending-machine` | 2.752 | 1.569 | 4.418 | 420 |
| `big/wardrobe` | 576 | 420 | 1.443 | 420 |
| `big/washing-machine` | 600 | 408 | 2.138 | 420 |
| `big/water-tank` | 1.512 | 885 | 2.578 | 420 |

### Ferramentas

| Modelo | Leve: `models` | Leve: `models-light` | Normal, Alto e Ultra: `models-detail` | Normal, Alto e Ultra: `models-detail-far` |
|---|---|---|---|---|
| `tools/axe` | 1.092 | — | 1.176 | — |
| `tools/broom` | 720 | — | 1.744 | — |
| `tools/crowbar` | 1.384 | — | 1.448 | — |
| `tools/floor-scrubber` | 1.916 | — | 2.852 | — |
| `tools/grabber` | 896 | — | 832 | — |
| `tools/hand` | 5.536 | — | 5.792 | — |
| `tools/hand-brush` | 1.636 | — | 1.668 | — |
| `tools/hook` | 3.472 | — | 3.512 | — |
| `tools/hose` | 2.704 | — | 3.396 | — |
| `tools/leaf-blower` | 904 | — | 1.212 | — |
| `tools/mega-scrubber` | 2.816 | — | 4.608 | — |
| `tools/mop` | 2.716 | — | 3.004 | — |
| `tools/push-broom` | 1.524 | — | 1.668 | — |
| `tools/rake` | 1.280 | — | 1.280 | — |
| `tools/shovel` | 2.040 | — | 2.056 | — |
| `tools/sledgehammer` | 1.364 | — | 1.316 | — |
| `tools/squeegee` | 804 | — | 788 | — |
| `tools/suction` | 8.566 | — | 9.974 | — |

### Gente e bichos

| Modelo | Leve: `models` | Leve: `models-light` | Normal, Alto e Ultra: `models-detail` | Normal, Alto e Ultra: `models-detail-far` |
|---|---|---|---|---|
| `people/baker` | — | 1.459 | 11.796 | — |
| `people/cat` | — | 1.470 | 7.844 | — |
| `people/dog` | — | 1.472 | 9.545 | — |
| `people/grandma` | — | 1.438 | 13.326 | — |
| `people/kid` | — | 1.497 | 12.933 | — |
| `people/man` | — | 1.457 | 10.489 | — |

### Cenário em blocos

| Modelo | Leve: `models` | Leve: `models-light` | Normal, Alto e Ultra: `models-detail` | Normal, Alto e Ultra: `models-detail-far` |
|---|---|---|---|---|
| `scenery/bench` ¹ | — | 903 | 1.440 | 802 |
| `scenery/bicycle` | — | 1.493 | 9.881 | 5.615 |
| `props/bike-rack` | — | 476 | 1.358 | 520 |
| `kit/building-a-balcony` ¹ | — | 348 | 2.546 | 492 |
| `kit/building-a-windows` ¹ | — | 432 | 1.998 | 270 |
| `kit/building-b-balcony` | — | 388 | 2.213 | 453 |
| `kit/building-b-windows` ¹ | — | 144 | 1.799 | 349 |
| `kit/building-c-balcony` | — | 388 | 2.551 | 493 |
| `kit/building-c-windows` | — | 144 | 2.048 | 497 |
| `kit/building-door` | — | 431 | 2.558 | 452 |
| `kit/building-roof` ¹ | — | 132 | 438 | 148 |
| `kit/building-roof-tank` | — | 452 | 1.211 | 667 |
| `kit/building-shop-blue` ¹ | — | 420 | 1.732 | 472 |
| `kit/building-shop-green` ¹ | — | 420 | 1.732 | 472 |
| `kit/building-shop-red` | — | 420 | 1.732 | 472 |
| `props/bus-stop` ¹ | — | 448 | 2.508 | 514 |
| `props/cafe-table` ¹ | — | 470 | 2.470 | 515 |
| `scenery/car` ¹ | — | 4.078 | 14.829 | 4.136 |
| `props/chess-table` | — | 490 | 3.220 | 520 |
| `kit/curb-straight` | — | 108 | 176 | 176 |
| `kit/edge-pipe` | — | 240 | 1.020 | 1.020 |
| `kit/edge-post` | — | 228 | 236 | 236 |
| `kit/edge-ramp` | — | 140 | 748 | 160 |
| `kit/edge-stairs` | — | 116 | 416 | 132 |
| `kit/edge-wall` | — | 72 | 716 | 716 |
| `kit/floor-brick` | — | 372 | 970 | 330 |
| `kit/floor-center` | — | 1.488 | 750 | 330 |
| `kit/floor-deck` | — | 112 | 1.090 | 174 |
| `kit/floor-dirt` | — | 172 | 468 | 197 |
| `kit/floor-drain` | — | 148 | 216 | 170 |
| `kit/floor-grass` ¹ | — | 228 | 412 | 210 |
| `kit/floor-large` | — | 52 | 50 | 50 |
| `kit/floor-plain` | — | 172 | 212 | 212 |
| `kit/floor-plain-b` | — | 172 | 210 | 210 |
| `kit/floor-star` | — | 328 | 134 | 134 |
| `kit/floor-wave` | — | 172 | 298 | 197 |
| `props/flower-bed` ¹ | — | 736 | 5.542 | 470 |
| `props/gazebo` | — | 1.288 | 9.247 | 519 |
| `props/hydrant` | — | 308 | 1.311 | 354 |
| `props/lamp-globe` | — | 324 | 1.297 | 371 |
| `scenery/lamp-post` ¹ | — | 1.558 | 1.901 | 899 |
| `props/mailbox` | — | 156 | 501 | 501 |
| `scenery/newsstand` | — | 4.916 | 24.872 | 5.732 |
| `props/palm` ¹ | — | 878 | 3.509 | 1.000 |
| `props/phone-booth` | — | 387 | 1.715 | 445 |
| `props/picnic-table` | — | 220 | 1.146 | 251 |
| `clog/pipe` | — | 1.226 | 6.568 | — |
| `scenery/planter` | — | 1.727 | 5.646 | 854 |
| `props/planter-square` ¹ | — | 414 | 3.348 | 513 |
| `props/popcorn-cart` ¹ | — | 695 | 3.732 | 501 |
| `props/recycling-bins` | — | 486 | 1.452 | 1.452 |
| `kit/road-crosswalk` | — | 144 | 356 | 356 |
| `kit/road-straight` | — | 84 | 340 | 340 |
| `props/seesaw` ¹ | — | 408 | 760 | 468 |
| `stations/shop` | — | 5.345 | 18.312 | 5.832 |
| `kit/sidewalk-plain` ¹ | — | 52 | 50 | 50 |
| `kit/sidewalk-tree` | — | 496 | 802 | 330 |
| `props/slide` ¹ | — | 332 | 870 | 380 |
| `props/street-sign` | — | 140 | 1.060 | 1.060 |
| `scenery/tree` ¹ | — | 1.991 | 3.366 | 899 |
| `props/tree-large` ¹ | — | 475 | 3.926 | 519 |

### Peças avulsas do cenário

| Modelo | Leve: `models` | Leve: `models-light` | Normal, Alto e Ultra: `models-detail` | Normal, Alto e Ultra: `models-detail-far` |
|---|---|---|---|---|
| `props/bench-broken` | — | 795 | 1.859 | — |
| `props/bone` | — | 432 | 432 | — |
| `kit/building-a-blank` | — | 24 | 38 | — |
| `props/bus-stop-broken` | — | 700 | 3.125 | — |
| `props/bush` | — | 324 | 2.009 | — |
| `props/cafe-table-broken` | — | 454 | 2.130 | — |
| `scenery/cone` | — | 322 | 635 | — |
| `props/crate-tomato` | — | 1.151 | 2.888 | — |
| `clog/drain` | — | 1.934 | 7.618 | — |
| `drains/drain-small` ² | 704 | 435 | 992 | — |
| `stations/dumpster` | — | 2.720 | 9.180 | — |
| `kit/fence-gate` | — | 408 | 876 | — |
| `props/fountain` ² | 1.462 | 872 | 3.890 | — |
| `props/fountain-broken` | — | 745 | 2.546 | — |
| `props/lamp-post-broken` | — | 897 | 841 | — |
| `props/market-scale` | — | 634 | 977 | — |
| `props/planter-square-broken` | — | 600 | 1.042 | — |
| `props/popcorn-cart-broken` | — | 718 | 3.831 | — |
| `stations/shelf` | — | 2.474 | 9.404 | — |
| `kit/shop-bakery` | — | 1.357 | 8.778 | — |
| `kit/shop-bar` | — | 1.361 | 7.954 | — |
| `kit/shop-barber` | — | 1.372 | 5.942 | — |
| `kit/shop-bookstore` | — | 1.668 | 7.286 | — |
| `kit/shop-closed` | — | 1.503 | 4.479 | — |
| `kit/shop-florist` | — | 1.870 | 9.688 | — |
| `kit/shop-icecream` | — | 1.357 | 6.278 | — |
| `kit/shop-market` | — | 2.056 | 7.674 | — |
| `kit/shop-pharmacy` | — | 1.323 | 5.893 | — |
| `props/shopping-trolley` | — | 890 | 1.282 | — |
| `props/stall-fish` | — | 2.398 | 3.282 | — |
| `props/stall-fruit` | — | 2.990 | 4.333 | — |
| `props/stall-pastel` | — | 1.555 | 6.890 | — |
| `props/swing` | — | 372 | 5.381 | — |
| `props/swing-broken` | — | 586 | 5.102 | — |
| `scenery/vacuum-truck` | — | 4.403 | 24.788 | — |
| `tools/wheelbarrow` | — | 944 | 1.404 | — |

### Raros

| Modelo | Leve: `models` | Leve: `models-light` | Normal, Alto e Ultra: `models-detail` | Normal, Alto e Ultra: `models-detail-far` |
|---|---|---|---|---|
| `rares/beach-chair` | 1.204 | — | 1.204 | — |
| `rares/clover` | 1.468 | — | 1.516 | — |
| `rares/flip-flop` | 1.640 | — | 1.880 | — |
| `rares/fossil` | 4.784 | — | 6.520 | — |
| `rares/garden-gnome` | 4.908 | — | 5.680 | — |
| `rares/glasses` | 2.188 | — | 2.508 | — |
| `rares/golden-bicycle` | 4.248 | — | 9.145 | — |
| `rares/guitar` | 2.044 | — | 2.220 | — |
| `rares/helmet` | 2.432 | — | 3.360 | — |
| `rares/kite` | 656 | — | 704 | — |
| `rares/message-bottle` | 2.128 | — | 2.448 | — |
| `rares/nest` | 3.758 | — | 4.784 | — |
| `rares/old-coin` | 3.538 | — | 4.970 | — |
| `rares/old-phone` | 1.064 | — | 1.192 | — |
| `rares/paddle` | 1.168 | — | 1.264 | — |
| `rares/rubber-duck` | 4.028 | — | 4.372 | — |
| `rares/safe` | 2.328 | — | 2.464 | — |
| `rares/skateboard` | 2.132 | — | 2.324 | — |
| `rares/soccer-ball` | 2.184 | — | 2.808 | — |
| `rares/statue` | 4.680 | — | 4.816 | — |
| `rares/trophy` | 3.714 | — | 3.946 | — |
| `rares/umbrella` | 2.148 | — | 2.148 | — |
| `rares/wallet` | 388 | — | 484 | — |
| `rares/watch` | 3.324 | — | 3.416 | — |

### Sujeira do chão e outras peças

| Modelo | Leve: `models` | Leve: `models-light` | Normal, Alto e Ultra: `models-detail` | Normal, Alto e Ultra: `models-detail-far` |
|---|---|---|---|---|
| `clog/final-plug` | 4.292 | — | 10.456 | — |
| `dirt/moss-patch` | 330 | — | 1.788 | — |
| `trash/mud-slab` | 712 | — | 440 | — |
| `dirt/mud-splat-a` | 330 | — | 1.250 | — |
| `dirt/mud-splat-b` | 330 | — | 1.224 | — |
| `dirt/mud-splat-c` | 330 | — | 1.128 | — |
| `dirt/oil-stain` | 250 | — | 1.158 | — |
| `dirt/puddle` | 250 | — | 1.329 | — |
| `props/scoreboard` | 1.350 | — | 2.022 | — |
| `trash/tire-car` | 736 | — | 2.816 | — |
| `dirt/weeds` | 468 | — | 437 | — |
<!-- modelos: fim do trecho gerado -->
