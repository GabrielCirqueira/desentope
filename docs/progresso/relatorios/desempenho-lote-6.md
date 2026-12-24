# Desempenho do lote 6


## 102 antes (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto de quadros, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 64.7 | 81.6 | 87.4 | 15.5 | 772168 | 195 | 37 | 1600×900 |
| normal | 41.4 | 59.4 | 68.9 | 24.2 | 589885 | 161 | 37 | 1120×630 |
| light | 39.6 | 53.4 | 58.6 | 25.3 | 571216 | 159 | 37 | 1120×630 |

## 102 depois (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto de quadros, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 63.9 | 81.9 | 87.7 | 15.6 | 785679 | 193 | 37 | 1600×900 |
| normal | 43.5 | 59.7 | 68.0 | 23.0 | 581115 | 156 | 37 | 1120×630 |
| light | 41.0 | 53.8 | 57.8 | 24.4 | 561982 | 159 | 37 | 1120×630 |

## 102 como se joga, 1600x900 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, no ritmo do monitor, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 61.0 | 79.1 | 83.0 | 16.4 | 789280 | 187 | 36→37 | 1600×900 |
| normal | 38.1 | 50.1 | 58.0 | 26.2 | 585180 | 160 | 33→37 | 1120×630 |
| light | 36.7 | 49.3 | 54.7 | 27.2 | 566343 | 159 | 33→37 | 1120×630 |

## 102 como se joga, 1280x800 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, no ritmo do monitor, 1280 × 800, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 52.0 | 67.4 | 70.7 | 19.2 | 762482 | 191 | 36→37 | 1280×800 |
| normal | 32.1 | 45.0 | 50.0 | 31.2 | 578953 | 160 | 33→37 | 896×560 |
| light | 30.3 | 42.7 | 47.7 | 33.0 | 553715 | 158 | 33→37 | 896×560 |

## O que estes números dizem

- **A máquina mudou entre as medições do dia.** A versão `antes-do-lote-6`, medida com o medidor antigo logo depois, deu 16,5 (Alto), 26,4 (Normal) e 27,8 (Leve). Pela manhã, a mesma versão dava 41, 58 e 59. Na tomada, em modo desempenho, placa em 1550 MHz. A causa não foi achada. Compare só linhas medidas em seguida.
- **Onde pesa o Alto** (modo que espera a placa, 63,5 ms de base): sem suavização de bordas 55,4; reflexo em 640 a cada 2 quadros 58,3; modelos normais até 9 m em vez de 25 m 62,1; sombra em 2048 64,4 (sem efeito).
- **Do perto para o longe e sem reflexo fora da tela:** nenhuma diferença fora da variação.
- **Metas do tópico não batidas:** Alto 54 e 1% acima de 45.
