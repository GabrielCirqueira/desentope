# Pacote do Lote 17: sons, músicas, gente e bichos

Serve aos tópicos 313, 318, 324 e 325 do `lote-17.md`. Onde os dois diferem, vale este arquivo.

## Sons (`public/audio/sfx/`)

Todos com pico perto de −3 dB, sem silêncio no começo. Somam menos de 0,5 MB.

| Arquivo | Duração | Uso |
|---|---|---|
| `escovao/atrito_1` a `_3` | laço de 2 s | cerda no piso, sempre que limpa |
| `escovao/lama_1` a `_3` | laço de 2 s | lama empurrada; volume segue a espessura |
| `escovao/motor` | laço de 3 s | nível 9 em diante, sempre baixo |
| `escovao/limpo_1` a `_4` | 0,2 s | chiado no chão já limpo |
| `escovao/torrao_1` a `_5` | 0,3 s | torrão que se solta |
| `escovao/bloco_1` a `_3` | 0,25 s | bloco limpo. Os três estão no mesmo tom (ré): o jogo sobe o tom, até 8 notas |
| `venda/metal`, `concreto`, `pneu`, `madeira`, `leve` (`_1` a `_3` cada) | 0,3 s | queda de cada material |
| `venda/cheia` | 0,8 s | carga cheia |

Os laços têm o fim emendado com o começo no próprio arquivo: toque com `loop` e sem emenda extra no código. Volume inicial sugerido: atrito 0,35; lama 0,45; motor 0,18; limpo 0,3; torrão 0,5; bloco 0,4; venda 0,7; cheia 0,9. O valor certo é o que cumprir a medida do tópico 313.

## Músicas (`public/audio/music/`)

Todas a 96 batidas por minuto, compasso de 2,5 s, volume médio igual (−17 LUFS).

| Arquivo | Duração | Compassos | Repete |
|---|---|---|---|
| `menu.ogg` | 80 s | 32 | sim |
| `game-calm.ogg` | 80 s | 32 | sim |
| `game-percussion.ogg` | 80 s | 32 | sim |
| `game-full.ogg` | 80 s | 32 | sim |
| `market.ogg` | 80 s | 32 | sim |
| `park.ogg` | 60 s | 24 | sim |
| `finale.ogg` | 60 s | — | não, termina sozinha |

As antigas `menu`, `game-*` e `finale` são `.wav`. As novas são `.ogg`: troque a extensão em `musicas.ts`.

## Gente e bichos

Mesmos nomes de arquivo. No Normal, as partes e os pontos de giro foram comparados com os de antes e são iguais.

| Modelo | Leve | Normal | Normal, longe | Ultra |
|---|---|---|---|---|
| `people/man` | 1.945 | 10.496 | 2.098 | 11.706 |
| `people/baker` | 2.722 | 11.877 | 2.758 | 13.285 |
| `people/kid` | 2.405 | 12.879 | 2.555 | 13.677 |
| `people/grandma` | 2.010 | 13.306 | 2.374 | 14.042 |
| `people/dog` | 1.413 | 9.245 | 1.413 | 11.807 |
| `people/cat` | 1.368 | 7.832 | 1.368 | 10.894 |

- As quatro pessoas do Leve passaram de cerca de 1.450 para 1.945 a 2.722 triângulos, para o rosto continuar legível.
- Os do Leve não têm cor no vértice (`COLOR_0`), como os outros do Leve. Os demais têm.
- Os adultos ficaram com cerca de 6 cabeças de altura, não 6,5 a 7: a altura total não mudou, para os bancos e as animações continuarem servindo.
- Ícones de corpo e retratos em `public/icons/3d/people` e `portraits`, já com os modelos novos. O item 4 do tópico 324 (refazer retratos) está feito.
- Comparação: `docs/referencia/gente-e-bichos-lote-17.jpg`.
- Os geradores em `art/detalhe/` foram atualizados.

## Origem

Sons e músicas gerados no ElevenLabs, na conta do dono do projeto, em 26/12/2026. `escovao/bloco_1` a `_3` foram sintetizados por código. Modelos feitos pelos geradores do projeto.
