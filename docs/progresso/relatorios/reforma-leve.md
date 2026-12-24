# Reforma do desenho: medições antes de começar

24/12/2026. Placa **Intel Raptor Lake (Mesa)**, Linux, janela do Electron de 1600 × 900 à frente, monitor de 60 Hz. O computador estava com navegador e música abertos, e os números variam de uma rodada para outra.

## Jogo atual, andando 30 s na mesma sequência de teclas, depois de 25 s de aquecimento

| Nível | Quadros (média) | 1% piores | Chamadas | Triângulos | Imagem 3D |
|---|---|---|---|---|---|
| Alto | 29,2 | 13,3 | 257 | 961 mil | 1360 × 765 |
| Médio | 24,8 | 12,9 | 260 | 907 mil | 1360 × 765 |
| Baixo | 52,2 | 19,4 | 126 | 285 mil | 960 × 540 |
| Mínimo | 55,3 | 20,5 | 126 | 285 mil | 768 × 432 |

Uma medição por nível. Fotos em `fotos/reforma-antes/`.

### Por que o Médio dá o mesmo que o Alto

Os dois fazem o mesmo trabalho por quadro: mesma resolução (a janela fica abaixo do limite dos dois, e a resolução automática desce aos mesmos 85%), mesmo material, mesmas 4 amostras de borda e o mesmo reflexo. Só mudam a distância do modelo detalhado (18 e 22 m) e o tamanho do mapa de sombra, que quase nunca é refeito. `loosePieces` não é usado por nenhum código.

## Protótipo leve, na mesma janela

| Volta | Quadros (média) | 1% piores |
|---|---|---|
| 1 | 58,6 | 29,9 |
| 2 | 59,5 | 39,7 |
| 3 | 59,3 | 39,5 |

Bate no teto de 60 do monitor, a 1600 × 900. **A meta de 1% piores acima de 45 não foi atingida** pelo protótipo nesta máquina.

O botão **M** do protótipo não serviu aqui: deu 135 quadros numa vez e de 16 a 34 nas outras. Ele força a placa a terminar cada quadro, e o resultado muda com a frequência dela.

## Passo 1: luz gravada

`make luz` leva 17 s e grava 1,1 MB em `public/baked/` (879 mil vértices das duas pastas de modelos e o mapa do chão de 512 × 512). A contagem de vértices de 250 modelos bate com a que o GLTFLoader cria. O jogo ainda **não lê** esses arquivos, então a imagem e os quadros são os mesmos.

## Passo 2: material leve

24/12/2026. Mesma placa Intel, janela de 1600 × 900. Fotos lado a lado (antes à esquerda) em `fotos/reforma-passo-2/`, tiradas de 4 pontos fixos pelo modo de teste (`?soak`). Parado em cada ponto, 5 s, com as rodadas alternadas entre o jogo antigo e o novo.

| Nível | Antes | Depois | Rodadas |
|---|---|---|---|
| Alto | 18,8 | 20,0 | 3 |
| Baixo | 41,9 | 42,4 | 2 |

**O passo 2 sozinho quase não muda os quadros.** A diferença no Alto (6%) é menor que a variação entre rodadas (de 16 a 23). Chamadas e triângulos são os mesmos. O peso que resta está no reflexo, no céu e nas passadas de tela inteira, que são o passo 3.

A imagem ficou próxima da anterior. As faces na sombra saem um pouco mais escuras, mesmo com a luz ambiente aumentada (`ambientScale` 3,1) e a sombra gravada usada sem reforço de contraste.

Numa rodada no Alto com o material novo, o processo gráfico do Electron caiu ("GPU process exited unexpectedly"). O kernel não registrou nada e não se repetiu nas 10 rodadas seguintes. A causa não foi identificada.

## Passo 3: céu, água e sombra

24/12/2026. Mesmas condições do passo 2. Fotos em `fotos/reforma-passo-3/` (antes à esquerda).

| Nível Alto, parado nos 4 pontos | Vista 0 | Vista 1 | Vista 2 | Vista 3 | Média |
|---|---|---|---|---|---|
| Antes | 20,2 | 21,5 | 21,2 | 21,2 | 21,0 |
| Depois | 25,1 | 27,1 | 24,1 | 29,6 | 26,5 |
| Depois, outra rodada | 24,8 | 27,4 | 23,7 | 29,4 | 26,3 |

Perto de **26% a mais** no Alto. Chamadas de desenho: de 242–270 para 193–220. Triângulos: de 1,12–1,24 para 0,98–1,09 milhão.

Andando, o Médio foi de 24,1 para 33,1 e o Mínimo de 54,8 para 56,6 (uma rodada cada). No Alto e no Baixo a medição andando do "antes" falhou (janela escondida, ou o trajeto terminou de frente para uma parede): não há comparação válida.

O que mudou na imagem: a água tem ondas um pouco mais marcadas e o brilho do sol nela é mais fraco; a vinheta das bordas saiu. Céu, bordas e sombras ficaram iguais nas fotos, fora uma linha pontilhada de sombra no alto de uma copa de árvore.

Ainda longe da meta de 60. O que resta é o número de triângulos: o cenário usa os modelos normais, e a troca pelos leves é o passo 4.
