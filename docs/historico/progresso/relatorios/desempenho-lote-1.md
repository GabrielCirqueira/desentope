# Desempenho do lote 1

- **Data**: 23/12/2026
- **Versão**: branch `lote-1`, servidor de desenvolvimento (não é a versão final compilada)
- **Aparelho**: PC com vídeo integrado Intel (Mesa, RPL-S), 20 núcleos, Linux, Chrome 151
- **Como foi medido**: Chrome sem janela, com a placa de vídeo, num roteiro automático de 3 minutos: praça parada (45 s), puxando sem parar (60 s), vendendo (45 s) e trocando de camada (30 s). Os quadros são gravados por `src/render/perf-recorder.ts` (`__perf.report()` no console).

> **⚠ Conclusões inválidas (23/12/2026).** O nome da placa de vídeo não foi conferido nestas medições. A frase "o que limita é a quantidade de pixels" e a meta "não atingida" não valem como conclusão sobre o jogo. Veja [desempenho-lote-2.md](desempenho-lote-2.md).

## Quadros por segundo

| Janela | Situação | Média | 1% piores | Chamadas de desenho (pico) | Triângulos (pico) |
|---|---|---|---|---|---|
| 1920×1080 | antes do ajuste | 35 | 13 | 60 | 567 mil |
| 1280×720 | antes do ajuste | 58 | 25 | 60 | 567 mil |
| 1920×1080 | desenhando no máximo em 1280×720 | 49 | 12 | 60 | 567 mil |

**A meta de 60 quadros não foi atingida.**

- O que limita é a quantidade de pixels. Por isso a imagem 3D agora é desenhada com no máximo 921.600 pixels e ampliada (`src/config/quality.ts`). Os textos da tela continuam nítidos; a imagem 3D fica um pouco mais suave acima de 720p.
- Os 1% piores continuam ruins (12): há travadinhas. A causa não foi investigada.
- O pico de 567 mil triângulos passa do limite de 350 mil. O número típico visto na tela foi de 250 a 295 mil. Suspeita não confirmada: o pico é o quadro em que a sombra é redesenhada.
- Chamadas de desenho (60) estão dentro do limite de 200.

## Memória

5 minutos seguidos em 1280×720, com o mesmo roteiro (pedido: reduzir os 30 minutos).

| Minuto | Memória do JavaScript (MB) | Geometrias | Texturas | Elementos na página | Quadros por segundo |
|---|---|---|---|---|---|
| 0 | 78,7 | 33 | 7 | 137 | — |
| 1 | 30,1 | 34 | 7 | 137 | 54 |
| 2 | 30,4 | 34 | 7 | 137 | 49 |
| 3 | 29,9 | 38 | 7 | 137 | 46 |
| 4 | 29,9 | 38 | 7 | 137 | 48 |
| 5 | 29,5 | 38 | 7 | 137 | 15 |

Sem crescimento contínuo e sem erros. A queda para 15 quadros no minuto 5 não foi explicada: pode ter sido outra carga na máquina.

Uma tentativa anterior de 31 minutos, numa aba normal, ficou quase toda com a aba escondida. A memória ficou em 52 MB, mas sem desenhar, então não conta.

## Não medido

- PC mais fraco e celular.
- Versão final compilada e jogo com mouse e teclado de verdade.
- 30 minutos seguidos.
