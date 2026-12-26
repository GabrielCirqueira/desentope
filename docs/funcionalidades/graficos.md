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

| Tipo | Leve | Normal | Ultra |
|---|---|---|---|
| Lixo solto (36) | `models-light` | `models-detail` até 12 m, depois `models-detail-far` | `models-ultra` até 25 m, depois `models-ultra-far` |
| Montes (14) | `models-light` | `models-detail` até 12 m, depois `models-detail-far` | `models-ultra` até 25 m, depois `models-ultra-far` |
| Objetos grandes (20) | `models-light` | `models-detail` até 12 m, depois `models-detail-far` | `models-ultra` até 25 m, depois `models-ultra-far` |
| Ferramentas (18) | `models-light` | `models-detail` | `models-ultra` |
| Gente e bichos (6) | `models-light` | `models-detail` | `models-ultra` |
| Cenário em blocos (61) | `models-light` | `models-detail` até 14 m, depois `models-detail-far` | `models-ultra` até 25 m (prédios, 16 m), depois `models-ultra-far` |
| Peças avulsas do cenário (36) | `models-light` | `models-detail` | `models-ultra` |
| Raros (24) | `models-light` | `models-detail` | `models-ultra` |
| Sujeira do chão e outras peças (11) | `models-light` | `models-detail` | `models-ultra` |

Nas tabelas abaixo, o número é quantos triângulos o modelo tem naquela pasta, e **—** quer dizer que aquele nível não desenha esse arquivo.

- ¹ Também aparece sozinho (conserto pronto, carro ou árvore que se mexe, portão). Aí não troca pela distância: usa sempre a versão de perto.
- Peça de lixo que voa, objeto grande sendo puxado e lixo na ferramenta usam sempre a versão de perto.

### Lixo solto

| Modelo | Leve: `models-light` | Normal: `models-detail` | Normal: `models-detail-far` | Ultra: `models-ultra` | Ultra: `models-ultra-far` |
|---|---|---|---|---|---|
| `trash/apple-core` | 234 | 458 | 190 | 869 | 188 |
| `trash/bag-black` | 314 | 736 | 190 | 1.538 | 320 |
| `trash/bag-torn` | 289 | 1.744 | 189 | 2.203 | 320 |
| `trash/bag-white` | 299 | 644 | 190 | 1.560 | 320 |
| `trash/banana-peel` | 160 | 192 | 192 | 386 | 182 |
| `trash/bottle` | 414 | 762 | 190 | 1.900 | 190 |
| `trash/bottle-crushed` | 409 | 762 | 190 | 1.900 | 419 |
| `trash/can` | 416 | 748 | 189 | 1.855 | 189 |
| `trash/cardboard-box` | 92 | 944 | 150 | 1.691 | 190 |
| `trash/concrete-block` | 288 | 940 | 190 | 1.900 | 190 |
| `trash/concrete-rebar` | 286 | 1.176 | 190 | 1.480 | 190 |
| `trash/crate-broken` | 294 | 1.584 | 190 | 1.900 | 190 |
| `trash/egg-carton` | 278 | 1.860 | 179 | 1.860 | 179 |
| `trash/fish-bone` | 148 | 532 | 170 | 1.018 | 170 |
| `trash/fruit-net` | 596 | 1.592 | 649 | 1.900 | 649 |
| `trash/gear` | 420 | 1.060 | 190 | 1.900 | 190 |
| `trash/hubcap` | 298 | 978 | 190 | 1.500 | 188 |
| `trash/jug` | 395 | 548 | 190 | 1.108 | 190 |
| `trash/leaf-thin` | 118 | 38 | 38 | 38 | 38 |
| `trash/leaf-wide` | 118 | 36 | 36 | 36 | 36 |
| `trash/log` | 297 | 1.376 | 190 | 1.899 | 190 |
| `trash/metal-pipe` | 282 | 978 | 188 | 1.167 | 189 |
| `trash/metal-sheet` | 287 | 596 | 190 | 794 | 190 |
| `trash/milk-carton` | 74 | 246 | 90 | 468 | 252 |
| `trash/mud-big` | 288 | 940 | 190 | 1.786 | 190 |
| `trash/mud-small` | 285 | 780 | 190 | 1.482 | 190 |
| `trash/newspaper` | 156 | 444 | 178 | 444 | 178 |
| `trash/old-shoe` | 232 | 676 | 190 | 1.270 | 188 |
| `trash/paper-cup` | 152 | 440 | 174 | 1.457 | 418 |
| `trash/pizza-box` | 180 | 860 | 188 | 1.653 | 420 |
| `trash/plank` | 291 | 226 | 80 | 296 | 88 |
| `trash/snack-bag` | 92 | 356 | 104 | 1.839 | 420 |
| `trash/stone` | 280 | 480 | 190 | 912 | 190 |
| `trash/tin-can` | 288 | 1.102 | 190 | 1.899 | 420 |
| `trash/tire-motorcycle` | 518 | 3.966 | 467 | 3.972 | 467 |
| `trash/twig-leaves` | 148 | 256 | 170 | 451 | 170 |

### Montes

| Modelo | Leve: `models-light` | Normal: `models-detail` | Normal: `models-detail-far` | Ultra: `models-ultra` | Ultra: `models-ultra-far` |
|---|---|---|---|---|---|
| `piles/bags` | 1.800 | 5.396 | 1.300 | 8.277 | 1.300 |
| `piles/bags-long` | 1.911 | 5.998 | 1.300 | 8.367 | 1.300 |
| `piles/bottles` | 1.982 | 9.456 | 1.297 | 10.402 | 1.298 |
| `piles/bottles-crates` | 3.042 | 8.314 | 1.300 | 8.999 | 1.300 |
| `piles/leaves-large` | 3.536 | 6.065 | 1.300 | 8.378 | 1.300 |
| `piles/leaves-medium` | 2.677 | 3.677 | 1.299 | 5.956 | 1.300 |
| `piles/leaves-small` | 1.673 | 2.155 | 1.299 | 4.094 | 1.300 |
| `piles/metal` | 2.155 | 11.147 | 1.298 | 11.147 | 1.298 |
| `piles/mixed` | 1.937 | 9.335 | 1.297 | 9.335 | 1.297 |
| `piles/mud` | 1.840 | 5.499 | 1.300 | 8.999 | 1.300 |
| `piles/rubble` | 1.990 | 7.599 | 1.297 | 10.883 | 1.299 |
| `piles/tires` | 1.002 | 6.573 | 1.141 | 9.000 | 1.288 |
| `piles/wood` | 1.777 | 7.106 | 1.279 | 9.272 | 1.282 |
| `piles/wood-pallets` | 1.835 | 4.375 | 1.299 | 4.579 | 1.300 |

### Objetos grandes

| Modelo | Leve: `models-light` | Normal: `models-detail` | Normal: `models-detail-far` | Ultra: `models-ultra` | Ultra: `models-ultra-far` |
|---|---|---|---|---|---|
| `big/arcade` | 841 | 3.976 | 419 | 4.273 | 420 |
| `big/bathtub` | 420 | 2.204 | 420 | 3.946 | 420 |
| `big/concrete-mixer` | 1.364 | 5.569 | 420 | 6.000 | 420 |
| `big/filing-cabinet` | 706 | 2.390 | 420 | 2.988 | 420 |
| `big/fridge` | 415 | 1.950 | 419 | 2.258 | 420 |
| `big/kiddie-pool` | 1.164 | 2.522 | 419 | 4.870 | 419 |
| `big/mattress` | 420 | 3.111 | 419 | 3.774 | 419 |
| `big/old-tv` | 382 | 1.046 | 420 | 1.455 | 420 |
| `big/piano` | 1.265 | 3.843 | 420 | 4.972 | 420 |
| `big/pool-table` | 2.036 | 4.684 | 418 | 5.999 | 419 |
| `big/rowboat` | 805 | 2.588 | 419 | 3.230 | 419 |
| `big/shopping-cart` | 394 | 2.888 | 418 | 4.273 | 419 |
| `big/sofa` | 442 | 2.630 | 419 | 3.847 | 418 |
| `big/stove` | 438 | 2.591 | 419 | 3.673 | 420 |
| `big/toilet` | 417 | 1.594 | 418 | 3.249 | 418 |
| `big/tractor-tire` | 435 | 4.386 | 498 | 7.917 | 499 |
| `big/vending-machine` | 1.569 | 4.418 | 420 | 5.559 | 420 |
| `big/wardrobe` | 420 | 1.443 | 420 | 2.144 | 420 |
| `big/washing-machine` | 408 | 2.138 | 420 | 4.076 | 420 |
| `big/water-tank` | 885 | 2.578 | 420 | 4.063 | 420 |

### Ferramentas

| Modelo | Leve: `models-light` | Normal: `models-detail` | Normal: `models-detail-far` | Ultra: `models-ultra` | Ultra: `models-ultra-far` |
|---|---|---|---|---|---|
| `tools/axe` | 1.092 | 1.176 | — | 1.368 | — |
| `tools/broom` | 720 | 1.744 | — | 1.808 | — |
| `tools/crowbar` | 1.384 | 1.448 | — | 1.440 | — |
| `tools/floor-scrubber` | 1.916 | 2.852 | — | 3.228 | — |
| `tools/grabber` | 896 | 832 | — | 876 | — |
| `tools/hand` | 2.388 | 5.792 | — | 5.792 | — |
| `tools/hand-brush` | 1.636 | 1.668 | — | 1.870 | — |
| `tools/hook` | 1.492 | 3.512 | — | 3.552 | — |
| `tools/hose` | 1.292 | 3.396 | — | 3.624 | — |
| `tools/leaf-blower` | 904 | 1.212 | — | 1.724 | — |
| `tools/mega-scrubber` | 2.816 | 4.608 | — | 5.012 | — |
| `tools/mop` | 2.716 | 3.004 | — | 5.442 | — |
| `tools/push-broom` | 1.524 | 1.668 | — | 1.748 | — |
| `tools/rake` | 1.280 | 1.280 | — | 1.296 | — |
| `tools/shovel` | 994 | 2.056 | — | 2.106 | — |
| `tools/sledgehammer` | 1.364 | 1.316 | — | 1.604 | — |
| `tools/squeegee` | 804 | 788 | — | 948 | — |
| `tools/suction` | 3.172 | 9.974 | — | 9.974 | — |

### Gente e bichos

| Modelo | Leve: `models-light` | Normal: `models-detail` | Normal: `models-detail-far` | Ultra: `models-ultra` | Ultra: `models-ultra-far` |
|---|---|---|---|---|---|
| `people/baker` | 1.459 | 11.796 | — | 13.700 | — |
| `people/cat` | 1.470 | 7.844 | — | 11.754 | — |
| `people/dog` | 1.472 | 9.545 | — | 12.587 | — |
| `people/grandma` | 1.438 | 13.326 | — | 13.996 | — |
| `people/kid` | 1.497 | 12.933 | — | 13.895 | — |
| `people/man` | 1.457 | 10.489 | — | 12.525 | — |

### Cenário em blocos

| Modelo | Leve: `models-light` | Normal: `models-detail` | Normal: `models-detail-far` | Ultra: `models-ultra` | Ultra: `models-ultra-far` |
|---|---|---|---|---|---|
| `scenery/bench` ¹ | 903 | 1.440 | 802 | 2.258 | 899 |
| `scenery/bicycle` | 1.493 | 9.881 | 5.615 | 10.151 | 1.707 |
| `props/bike-rack` | 476 | 1.358 | 520 | 2.019 | 519 |
| `kit/building-a-balcony` ¹ | 348 | 2.546 | 492 | 4.745 | 1.290 |
| `kit/building-a-windows` ¹ | 432 | 1.998 | 270 | 3.961 | 946 |
| `kit/building-b-balcony` | 388 | 2.213 | 453 | 3.978 | 1.210 |
| `kit/building-b-windows` ¹ | 144 | 1.799 | 349 | 3.300 | 1.168 |
| `kit/building-c-balcony` | 388 | 2.551 | 493 | 4.677 | 1.226 |
| `kit/building-c-windows` | 144 | 2.048 | 497 | 3.785 | 1.515 |
| `kit/building-door` | 431 | 2.558 | 452 | 4.906 | 1.067 |
| `kit/building-roof` ¹ | 132 | 438 | 148 | 438 | 148 |
| `kit/building-roof-tank` | 452 | 1.211 | 667 | 1.211 | 667 |
| `kit/building-shop-blue` ¹ | 420 | 1.732 | 472 | 4.749 | 1.182 |
| `kit/building-shop-green` ¹ | 420 | 1.732 | 472 | 4.996 | 1.440 |
| `kit/building-shop-red` | 420 | 1.732 | 472 | 4.927 | 1.372 |
| `props/bus-stop` ¹ | 448 | 2.508 | 514 | 3.036 | 515 |
| `props/cafe-table` ¹ | 470 | 2.470 | 515 | 3.320 | 515 |
| `scenery/car` ¹ | 4.078 | 14.829 | 4.136 | 16.089 | 1.898 |
| `props/chess-table` | 490 | 3.220 | 520 | 4.998 | 520 |
| `kit/curb-straight` | 108 | 176 | 176 | 592 | 400 |
| `kit/edge-pipe` | 240 | 1.020 | 1.020 | 2.790 | 1.019 |
| `kit/edge-post` | 228 | 236 | 236 | 612 | 262 |
| `kit/edge-ramp` | 140 | 748 | 160 | 2.060 | 328 |
| `kit/edge-stairs` | 116 | 416 | 132 | 896 | 142 |
| `kit/edge-wall` | 72 | 716 | 716 | 2.196 | 716 |
| `kit/floor-brick` | 372 | 970 | 330 | 1.738 | 330 |
| `kit/floor-center` | 1.488 | 750 | 330 | 750 | 330 |
| `kit/floor-deck` | 112 | 1.090 | 174 | 1.250 | 200 |
| `kit/floor-dirt` | 172 | 468 | 197 | 516 | 197 |
| `kit/floor-drain` | 148 | 216 | 170 | 232 | 170 |
| `kit/floor-grass` ¹ | 228 | 412 | 210 | 412 | 210 |
| `kit/floor-large` | 52 | 50 | 50 | 50 | 50 |
| `kit/floor-plain` | 172 | 212 | 212 | 244 | 196 |
| `kit/floor-plain-b` | 172 | 210 | 210 | 242 | 196 |
| `kit/floor-star` | 328 | 134 | 134 | 134 | 134 |
| `kit/floor-wave` | 172 | 298 | 197 | 298 | 196 |
| `props/flower-bed` ¹ | 736 | 5.542 | 470 | 6.814 | 471 |
| `props/gazebo` | 1.288 | 9.247 | 519 | 10.306 | 520 |
| `props/hydrant` | 308 | 1.311 | 354 | 3.046 | 487 |
| `props/lamp-globe` | 324 | 1.297 | 371 | 1.672 | 371 |
| `scenery/lamp-post` ¹ | 1.558 | 1.901 | 899 | 2.725 | 900 |
| `props/mailbox` | 156 | 501 | 501 | 825 | 501 |
| `scenery/newsstand` | 4.916 | 24.872 | 5.732 | 24.872 | 5.732 |
| `props/palm` ¹ | 878 | 3.509 | 1.000 | 7.000 | 999 |
| `props/phone-booth` | 387 | 1.715 | 445 | 3.379 | 519 |
| `props/picnic-table` | 220 | 1.146 | 251 | 1.272 | 252 |
| `clog/pipe` | 1.226 | 6.568 | — | 9.650 | — |
| `scenery/planter` | 1.727 | 5.646 | 854 | 6.927 | 854 |
| `props/planter-square` ¹ | 414 | 3.348 | 513 | 4.192 | 513 |
| `props/popcorn-cart` ¹ | 695 | 3.732 | 501 | 5.296 | 501 |
| `props/recycling-bins` | 486 | 1.452 | 1.452 | 1.982 | 1.266 |
| `kit/road-crosswalk` | 144 | 356 | 356 | 416 | 416 |
| `kit/road-straight` | 84 | 340 | 340 | 400 | 400 |
| `props/seesaw` ¹ | 408 | 760 | 468 | 1.224 | 469 |
| `stations/shop` | 5.345 | 18.312 | 5.832 | 20.000 | 5.828 |
| `kit/sidewalk-plain` ¹ | 52 | 50 | 50 | 50 | 50 |
| `kit/sidewalk-tree` | 496 | 802 | 330 | 1.278 | 330 |
| `props/slide` ¹ | 332 | 870 | 380 | 1.220 | 380 |
| `props/street-sign` | 140 | 1.060 | 1.060 | 1.262 | 882 |
| `scenery/tree` ¹ | 1.991 | 3.366 | 899 | 4.675 | 898 |
| `props/tree-large` ¹ | 475 | 3.926 | 519 | 5.718 | 1.000 |

### Peças avulsas do cenário

| Modelo | Leve: `models-light` | Normal: `models-detail` | Normal: `models-detail-far` | Ultra: `models-ultra` | Ultra: `models-ultra-far` |
|---|---|---|---|---|---|
| `props/bench-broken` | 795 | 1.859 | — | 2.757 | — |
| `props/bone` | 432 | 432 | — | 850 | — |
| `kit/building-a-blank` | 24 | 38 | — | 376 | — |
| `props/bus-stop-broken` | 700 | 3.125 | — | 3.705 | — |
| `props/bush` | 324 | 2.009 | — | 2.859 | — |
| `props/cafe-table-broken` | 454 | 2.130 | — | 3.080 | — |
| `scenery/cone` | 322 | 635 | — | 1.105 | — |
| `props/crate-tomato` | 1.151 | 2.888 | — | 5.487 | — |
| `clog/drain` | 1.934 | 7.618 | — | 8.504 | — |
| `drains/drain-small` | 435 | 992 | — | 1.782 | — |
| `stations/dumpster` | 2.720 | 9.180 | — | 12.054 | — |
| `kit/fence-gate` | 408 | 876 | — | 1.028 | — |
| `props/fountain` | 872 | 3.890 | — | 6.999 | — |
| `props/fountain-broken` | 745 | 2.546 | — | 4.927 | — |
| `props/lamp-post-broken` | 897 | 841 | — | 1.352 | — |
| `props/market-scale` | 634 | 977 | — | 1.798 | — |
| `props/planter-square-broken` | 600 | 1.042 | — | 2.106 | — |
| `props/popcorn-cart-broken` | 718 | 3.831 | — | 5.471 | — |
| `stations/shelf` | 2.474 | 9.404 | — | 9.948 | — |
| `kit/shop-bakery` | 1.357 | 8.778 | — | 10.528 | — |
| `kit/shop-bar` | 1.361 | 7.954 | — | 9.257 | — |
| `kit/shop-barber` | 1.372 | 5.942 | — | 7.572 | — |
| `kit/shop-bookstore` | 1.668 | 7.286 | — | 8.321 | — |
| `kit/shop-closed` | 1.503 | 4.479 | — | 4.915 | — |
| `kit/shop-florist` | 1.870 | 9.688 | — | 11.126 | — |
| `kit/shop-icecream` | 1.357 | 6.278 | — | 7.736 | — |
| `kit/shop-market` | 2.056 | 7.674 | — | 8.771 | — |
| `kit/shop-pharmacy` | 1.323 | 5.893 | — | 7.173 | — |
| `props/shopping-trolley` | 890 | 1.282 | — | 2.279 | — |
| `props/stall-fish` | 2.398 | 3.282 | — | 4.314 | — |
| `props/stall-fruit` | 2.990 | 4.333 | — | 6.818 | — |
| `props/stall-pastel` | 1.555 | 6.890 | — | 7.134 | — |
| `props/swing` | 372 | 5.381 | — | 5.642 | — |
| `props/swing-broken` | 586 | 5.102 | — | 5.326 | — |
| `scenery/vacuum-truck` | 4.403 | 24.788 | — | 28.233 | — |
| `tools/wheelbarrow` | 944 | 1.404 | — | 2.236 | — |

### Raros

| Modelo | Leve: `models-light` | Normal: `models-detail` | Normal: `models-detail-far` | Ultra: `models-ultra` | Ultra: `models-ultra-far` |
|---|---|---|---|---|---|
| `rares/beach-chair` | 743 | 1.204 | — | 1.372 | — |
| `rares/clover` | 723 | 1.516 | — | 2.148 | — |
| `rares/flip-flop` | 688 | 1.880 | — | 2.600 | — |
| `rares/fossil` | 1.247 | 6.520 | — | 8.000 | — |
| `rares/garden-gnome` | 812 | 5.680 | — | 8.000 | — |
| `rares/glasses` | 696 | 2.508 | — | 2.732 | — |
| `rares/golden-bicycle` | 668 | 9.145 | — | 9.411 | — |
| `rares/guitar` | 693 | 2.220 | — | 2.444 | — |
| `rares/helmet` | 701 | 3.360 | — | 7.254 | — |
| `rares/kite` | 652 | 704 | — | 820 | — |
| `rares/message-bottle` | 696 | 2.448 | — | 3.452 | — |
| `rares/nest` | 715 | 4.784 | — | 8.600 | — |
| `rares/old-coin` | 699 | 4.970 | — | 5.942 | — |
| `rares/old-phone` | 691 | 1.192 | — | 2.052 | — |
| `rares/paddle` | 692 | 1.264 | — | 1.294 | — |
| `rares/rubber-duck` | 724 | 4.372 | — | 5.526 | — |
| `rares/safe` | 677 | 2.464 | — | 3.228 | — |
| `rares/skateboard` | 741 | 2.324 | — | 2.632 | — |
| `rares/soccer-ball` | 737 | 2.808 | — | 5.334 | — |
| `rares/statue` | 728 | 4.816 | — | 6.982 | — |
| `rares/trophy` | 703 | 3.946 | — | 4.834 | — |
| `rares/umbrella` | 694 | 2.148 | — | 3.108 | — |
| `rares/wallet` | 307 | 484 | — | 804 | — |
| `rares/watch` | 681 | 3.416 | — | 6.876 | — |

### Sujeira do chão e outras peças

| Modelo | Leve: `models-light` | Normal: `models-detail` | Normal: `models-detail-far` | Ultra: `models-ultra` | Ultra: `models-ultra-far` |
|---|---|---|---|---|---|
| `clog/final-plug` | 1.534 | 10.456 | — | 10.456 | — |
| `dirt/moss-patch` | 199 | 1.788 | — | 1.788 | — |
| `trash/mud-slab` | 291 | 440 | — | 836 | — |
| `dirt/mud-splat-a` | 200 | 1.250 | — | 1.621 | — |
| `dirt/mud-splat-b` | 199 | 1.224 | — | 1.590 | — |
| `dirt/mud-splat-c` | 199 | 1.128 | — | 1.423 | — |
| `dirt/oil-stain` | 198 | 1.158 | — | 1.402 | — |
| `dirt/puddle` | 198 | 1.329 | — | 1.500 | — |
| `props/scoreboard` | 1.350 | 2.022 | — | 2.150 | — |
| `trash/tire-car` | 434 | 2.816 | — | 2.816 | — |
| `dirt/weeds` | 198 | 437 | — | 830 | — |
<!-- modelos: fim do trecho gerado -->
