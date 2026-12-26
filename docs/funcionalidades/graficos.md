# Gráficos
Os quatro níveis de imagem, quais trocam os modelos e o que muda de um para o outro.

## Em resumo
Há dois visuais no jogo. O **Leve** usa os modelos antigos, de cor lisa. **Normal, Alto e Ultra** usam os modelos detalhados e a luz realista; entre eles só mudam a distância em que o detalhe aparece e a nitidez.

| Troca | Os modelos mudam? | O que se nota |
|---|---|---|
| Leve ↔ Normal, Alto ou Ultra | **sim, todos os que têm versão detalhada** | outro jogo: prédio, árvore, gente, textura, cor e água |
| Normal ↔ Alto | não | o detalhe aparece mais longe; sombra e reflexo mais nítidos |
| Alto ↔ Ultra | não | quase nada: só o cenário detalhado vai de 25 para 32 m |

Leve à esquerda, Ultra à direita, no mesmo lugar:

| Leve | Ultra |
|---|---|
| ![Praça no Leve](../historico/progresso/fotos/m36/light-aberto.jpg) | ![Praça no Ultra](../historico/progresso/fotos/m36/ultra-aberto.jpg) |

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

O entupimento dos ralos é o modelo antigo em todos os níveis, porque não ganhou versão detalhada. Os outros sem versão detalhada (`building-a`, `-b` e `-c`, `platform`, `plaza-floor` e `sidewalk`) não aparecem em nenhum mapa. Ferramentas, raros, sujeira, ralos e entupimento não têm a versão detalhada de longe: usam a de perto. Quem resolve isso é `src/configuracao/qualidade/pastas-dos-modelos.ts`.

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

O entupimento do ralo, que é modelo antigo, fica com a cor lisa mesmo nesses três níveis.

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
