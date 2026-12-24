# Desempenho do lote 5

## depois do lote 5, rodada 1 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, 1600 × 900, 30 s pela rota fixa.

| Nível | Quadros | 1% piores | Triângulos | Chamadas | Imagem |
|---|---|---|---|---|---|
| high | 8.0 | 4.5 | 760012 | 182 | 1600×900 |
| normal | 14.6 | 0.9 | 533314 | 153 | 1120×630 |
| light | 59.0 | 27.7 | 559203 | 156 | 1360×765 |

## depois do lote 5, rodada 2 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, 1600 × 900, 30 s pela rota fixa.

| Nível | Quadros | 1% piores | Triângulos | Chamadas | Imagem |
|---|---|---|---|---|---|
| high | 41.4 | 27.8 | 779299 | 192 | 1600×900 |
| normal | 58.3 | 25.7 | 586577 | 157 | 1120×630 |
| light | 58.8 | 27.0 | 573515 | 158 | 1360×765 |

## Comparação com antes do lote 5 (tag `antes-do-lote-5`, mesma máquina e rota)

| Nível antes → agora | Quadros antes | Quadros agora | 1% piores antes | agora |
|---|---|---|---|---|
| high → high | 53,6 | 41,4 | 26,8 | 27,8 |
| medium → normal | 56,3 | 58,3 | 26,8 | 25,7 |
| low → light | 60,0 | 58,8 | 59,5 | 27,0 |

**Como ler:** a máquina estava em uso e os números variam muito (o Alto deu 8 numa rodada e 41 na
outra). A rodada 1 foi descartada. A meta de 1% piores acima de 45 não é atingida.

## Sobras no código (nada foi apagado)

- Sons `sweep`, `blower` e `scrub` e os arquivos `sfx/plaza/{sweep,blower,scrub}.wav`: a ferramenta
  de chão usa os novos.
- `priceMultiplier`, fixo em 1 desde que a melhoria de preço saiu.
- A ponte de eventos "camada" em `sim/use.ts` e `config/layers.ts`, ainda usados por som e conquistas.
