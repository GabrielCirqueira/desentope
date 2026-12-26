# Desempenho do lote 2 (partida automática longa)

- **Data**: 23/12/2026
- **Versão**: branch `lote-1`, servidor de desenvolvimento (não é a versão final compilada)
- **Aparelho**: AMD Ryzen 5 5500, Radeon RX 7600, Windows, Chrome sem janela, 1920×1080 (o Node e o Chrome rodaram no Windows; o código vem do WSL)
- **Como foi medido**: `npm run soak` com `SOAK_MINUTES=10 SOAK_SPEED=18 SOAK_SAMPLE_MINUTES=1`. O robô do tópico 5 joga o jogo desenhado, com o tempo 18 vezes mais rápido, e anota uma amostra por minuto real. Os 10 minutos reais equivalem a cerca de 3 horas de jogo.

## Resultado

| Minuto | Partida | Camada | Tempo de jogo (s) | Quadros/s | 1% piores | Memória JS (MB) | Elementos na página | Geometrias | Texturas |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 3 | 1787 | 33 | 13 | 7,1 | 270 | 100 | 6 |
| 2 | 1 | 5 | 3273 | 32 | 20 | 7,2 | 270 | 101 | 6 |
| 3 | 1 | 7 | 4612 | 34 | 21 | 7,3 | 270 | 101 | 6 |
| 4 | 1 | 8 | 5871 | 32 | 22 | 7,2 | 270 | 102 | 6 |
| 5 | 2 | 2 | 896 | 32 | 19 | 7,2 | 270 | 102 | 6 |
| 6 | 2 | 4 | 2506 | 32 | 18 | 7,3 | 270 | 102 | 6 |
| 7 | 2 | 6 | 3907 | 33 | 22 | 7,3 | 270 | 102 | 6 |
| 8 | 2 | 7 | 5202 | 43 | 21 | 7,4 | 270 | 102 | 6 |
| 9 | 2 | 8 | 6131 | 38 | 18 | 7,4 | 270 | 102 | 6 |
| 10 | 3 | 3 | 1648 | 33 | 15 | 7,5 | 270 | 102 | 6 |

**Erros: 0.** O robô terminou duas partidas inteiras e começou a terceira, passando por resultado, praça livre e novo jogo, sem erro na página.

## O que isso mostra

- **Sem vazamento visível**: elementos na página (270) e texturas (6) não mudaram. As geometrias subiram de 100 para 102 nos primeiros 4 minutos e ficaram paradas depois. A memória subiu 0,4 MB em 10 minutos, com três partidas no meio; não dá para dizer que cresce sem parar com tão pouco tempo.
- **Tempo de uma partida**: a primeira passou de 5871 s na camada 8 e terminou antes do minuto 5 (1h38 de jogo nesse ponto, ainda faltando a camada 8). Não anotei o tempo exato do fim.

## O que isso NÃO mostra

- **Os quadros por segundo não valem como medida do jogo normal.** O tempo acelerado faz o jogo calcular várias vezes mais por quadro, e o Chrome estava sem janela. Os 32 a 43 quadros daqui não dizem se o jogo chega a 60 numa partida de verdade. Isso continua sem medida no PC desta rodada (a medida do lote 1 está em `desempenho-lote-1.md`).
- **Não foram 3 horas reais.** Foi tempo acelerado, a pedido (testes de 5 a 10 minutos). Vazamento muito lento pode não aparecer.
- **Chamadas de desenho e triângulos não foram anotados** nesta rodada.
- A medida foi feita no servidor de desenvolvimento, não na versão compilada.

## Medidas que valem e as que não valem

Em 23/12/2026 se descobriu que o Chrome normal deste PC desenhava por software ("Microsoft Basic Render Driver"), não pela RX 7600. Por isso:

- **Não valem** as medidas do lote 1 e dos tópicos 8 e 20 feitas sem conferir o nome da placa, nem a conclusão "os pixels limitam".
- **Valem**, com a placa conferida: Electron 45.8.2 (Chrome 156) na AMD Radeon RX 7600, Direct3D11, 1904×993: 59,6 quadros parado e 59,9 puxando, sem flags; com `ignore-gpu-blocklist` e `force_high_performance_gpu` o resultado foi igual (60,0 e 59,9). Os 1% piores ficaram entre 36 e 58.
- O Chrome sem janela com `--use-angle=gl` usa a RX 7600, mas por OpenGL, caminho diferente do Chrome comum no Windows (Direct3D11). Serve para comparar, não para prometer.
- Com `--use-angle=d3d11-warp` o nome é "Microsoft Basic Render Driver", o mesmo caso do Chrome do usuário. É assim que se reproduz o caso sem placa.

## Níveis de qualidade medidos (23/12/2026)

Chrome 159 sem janela, janela de cerca de 1904×985, servidor de desenvolvimento. Cada linha: 8 s parado e 10 s puxando. Colunas de quadros: média / 1% piores.

Caso 1, RX 7600 pelo caminho do Chrome comum no Windows (`--use-angle=d3d11`): placa "ANGLE (AMD, AMD Radeon RX 7600, Direct3D11)".

| Nível | Imagem 3D | Parado | Puxando |
|---|---|---|---|
| mínima | 1247×645 | 60,0 / 58,5 | 60,0 / 58,5 |
| baixa | 1247×645 | 60,0 / 58,3 | 60,0 / 58,6 |
| média | 1780×920 | 60,0 / 58,5 | 60,0 / 58,2 |
| alta | 1780×920 | 60,0 / 58,5 | 60,0 / 58,3 |

Caso 2, sem placa (`--use-angle=d3d11-warp`): placa "ANGLE (Microsoft, Microsoft Basic Render Driver, D3D11)".

| Nível | Imagem 3D | Parado | Puxando |
|---|---|---|---|
| mínima | 800×414 | 47,3 / 23,3 | 44,2 / 21,5 |
| baixa | 1001×517 | 36,0 / 19,9 | 39,0 / 19,9 |
| média | 1523×788 | 9,9 / 8,4 | 11,4 / 5,5 |
| alta | 1523×788 | 9,6 / 7,4 | 11,5 / 6,3 |

- A imagem 3D ficou abaixo do limite do nível porque a resolução automática desceu até o piso do nível (0,6 na mínima).
- Sem placa, só a mínima e a baixa são jogáveis. A meta de 30 quadros **na média** foi atingida na mínima (44 a 47); os **1% piores** (21 a 23) não ficaram estáveis em 30.
- Na RX 7600 todos os níveis batem os 60 quadros do monitor. A média fica presa no limite da tela, então não mostra qual nível é mais leve.
- Triângulos no pico: 283 mil; desenhos: 28.

## Quedas dos 1% piores na RX 7600

Os 36 a 58 do primeiro teste no Electron não se repetiram. Electron 45.8.2, janela de 1904×993, 3 rodadas por nível, parado e puxando:

| Nível | 1% piores (parado) | 1% piores (puxando) |
|---|---|---|
| alta (sombra e antialias ligados) | 58,4 a 58,9 | 58,7 a 59,0 |
| mínima (sombra e antialias desligados) | 58,3 a 58,5 | 58,1 a 58,4 |

A sombra e o antialias não mudaram os 1% piores. Não há queda reproduzida para corrigir. O valor de 36 apareceu só na primeira rodada, a fria, e não voltou nas 6 rodadas seguintes; a causa não foi provada (hipótese não testada: compilação de programas de desenho na primeira execução).
