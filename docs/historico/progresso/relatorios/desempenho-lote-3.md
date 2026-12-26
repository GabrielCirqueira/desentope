# Desempenho do lote 3 (praça aberta)

23/12/2026. **Quase nada foi medido neste lote**: por decisão do dono, o teste longo ficou de fora ("apenas o suficiente"). Esta página diz o que existe e o que falta.

## O que foi medido

Chrome do Windows com a RX 7600 (`d3d11`), nível alto, 1080p, jogo desenhado, partida automática a 18 vezes a velocidade (`npm run soak`), **1 amostra de 1 minuto** (28 minutos de jogo):

| Placa | Nível | Quadros por segundo | 1% piores | Memória (heap) | Objetos | Geometrias | Texturas |
|---|---|---|---|---|---|---|---|
| AMD Radeon RX 7600 (Direct3D11) | alto | 55 | 10 | 11,4 MB | 302 | 200 | 6 |

Uma amostra só, com o tempo acelerado e a partida carregando alvos: **não vale como medida de desempenho**. A memória e as contagens só mostram que o jogo abre e roda sem erro. Uma rodada anterior, com a primeira versão do robô presa na primeira área, mostrou 60 quadros e 1% piores entre 51 e 60 na primeira hora de jogo, também sem erro.

## O que não foi medido

- Os 4 níveis de qualidade, com e sem placa de vídeo, com o mapa novo (o relatório do lote 2, `desempenho-lote-2.md`, é do mapa antigo e **não vale** para a praça aberta).
- A vista mais cheia (câmera olhando a praça toda).
- Triângulos e chamadas de desenho do mapa novo (o mapa só confere os limites de cada modelo no `make models`).
- As 3 horas de jogo em tempo acelerado e a memória estável depois da primeira partida.
- Celular e PC com vídeo integrado.

Metas do roadmap (a conferir): 60 quadros em 1080p na RX 7600 no alto, com 1% piores acima de 50; 30 estáveis sem placa, no mínimo.

## Problemas achados ao tentar a partida longa

- O robô da partida longa (`tests/soak/driver.ts`) ficava preso na primeira área por dois motivos: não recolhia os raros escondidos (a área só termina com eles) e insistia no ralo trancado. Os dois foram consertados. Com isso a partida passou da primeira área.
