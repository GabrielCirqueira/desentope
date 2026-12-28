# Desempenho do lote 7

## com a interface, limpando (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 146.7 | 207.0 | 232.3 | 6.8 | 1138992 | 241 | 47→52 | 1600×900 |
| normal | 92.6 | 132.5 | 145.4 | 10.8 | 577975 | 164 | 43→52 | 1120×630 |
| light | 46.7 | 67.2 | 82.6 | 21.4 | 566573 | 160 | 43→50 | 1120×630 |

## sem a interface (H), limpando (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 81.5 | 109.0 | 126.9 | 12.3 | 1092290 | 214 | 47→52 | 1600×900 |
| normal | 51.6 | 80.3 | 100.9 | 19.4 | 829696 | 214 | 43→52 | 1120×630 |
| light | 42.0 | 51.4 | 57.3 | 23.8 | 555946 | 166 | 43→50 | 1120×630 |

## normal, com interface 1 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 60.1 | 200.1 | 433.7 | 16.6 | 619353 | 187 | 47→52 | 1120×630 |

## normal, sem interface 1 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 47.9 | 67.5 | 78.5 | 20.9 | 822220 | 223 | 47→52 | 1120×630 |

## normal, com interface 2 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 48.8 | 66.8 | 77.9 | 20.5 | 758285 | 189 | 47→52 | 1120×630 |

## normal, sem interface 2 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 56.0 | 77.0 | 83.4 | 17.9 | 796015 | 193 | 47→52 | 1120×630 |

## normal, com interface 3 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 49.9 | 70.6 | 82.5 | 20.0 | 738920 | 208 | 47→52 | 1120×630 |

## normal, sem interface 3 (24/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 53.0 | 75.5 | 85.4 | 18.9 | 741636 | 189 | 47→52 | 1120×630 |

## Leitura das medições (24/12/2026)

- A máquina estava em uso e bem mais lenta que pela manhã do lote 6 (a mesma situação anotada em `desempenho-lote-6.md`). Só compare linhas medidas em seguida. O Alto com e sem interface (6,8 e 12,3) não se repetiu no Normal, medido 3 vezes alternando.
- **Normal, quadros pela mediana:** com interface 16,6 / 20,5 / 20,0; sem interface 20,9 / 17,9 / 18,9. A diferença é menor que a variação.

### Custo da interface (Chrome sem janela, 1600 × 900, limpando, 2 × 15 s cada)

| | Código de `src/ui` | Estilo | Layout |
|---|---|---|---|
| Com interface | 0,05 a 0,07 ms | 0,07 ms | 0,07 ms |
| Sem interface (H) | 0,05 a 0,06 ms | 0,07 ms | 0,07 ms |

Somando tudo, fica em cerca de 0,2 ms por quadro, dentro da meta de 0,3 ms. Os quadros contados foram iguais com e sem interface (332/284 contra 326/267).

### Menu, 50 idas e voltas

513 elementos e 109 ouvintes nas idas 1, 10, 30 e 50; memória de 19,7 a 20,3 MB. Nenhum erro.

### Desabamento do monte

Parado: mediana 63 ms, pior 159 ms. Puxando até o monte acabar: mediana 63 ms, pior 158 ms. O desabamento não criou um pico.

### Não medido

O custo da praça viva (bichos, flores, fontes) sozinho.

## Sobras da interface antiga

- **Apagado agora:** as miniaturas dos raros da tela de coleção antiga (`render/model-thumbnails.ts`, `getRareSheet`, `SHELF.thumbnails`).
- **CSS e textos:** a busca não achou classe nem texto sem uso.
- **Fica, à espera do sim do dono** (já na lista de `sobras-lote-6.md`): os 33 ícones SVG da interface antiga e o resto daquela lista.
- **Também sem uso:** `public/ui/pingos.webp`, que veio com o design.

## lote9-169 (24/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.9 | 7.7 | 9.1 | 169.5 | 1143783 | 304 | 46→51 | 1600×900 |
| normal | 5.0 | 7.0 | 8.0 | 200.0 | 790002 | 251 | 42→51 | 1600×900 |
| light | 4.5 | 6.3 | 7.3 | 222.2 | 599840 | 240 | 42→49 | 1360×765 |

Leitura (lote 9, tópicos 163 a 174): na RX 7600 a mediana é de 4,5 a 5,9 ms por quadro e os 1% piores ficam em 7,3 a 9,1 ms, ou seja, bem dentro dos 16,7 ms de 60 quadros. Chamadas de desenho (240 a 304) e triângulos (600 mil a 1,14 milhão) estão acima das metas do `CLAUDE.md` para "PC simples" (200 chamadas e 350 mil triângulos); essas metas não foram medidas num computador fraco nem sem placa de vídeo. As tabelas acima, de antes do lote 9, usam outra imagem (1120 × 630) e outra unidade de leitura, por isso não dá para subtrair o custo dos moradores, das portas e dos avisos: ele não foi isolado. Não rodei a partida com consertos, lojas e pedidos em andamento, só a volta fixa de 30 s com a praça no estado de início.

## lote10-184 (24/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.0 | 6.4 | 7.1 | 200.0 | 1108985 | 288 | 50→55 | 1600×900 |
| normal | 3.9 | 5.2 | 5.9 | 256.4 | 757277 | 283 | 46→55 | 1600×900 |
| light | 3.5 | 4.8 | 5.4 | 285.7 | 603636 | 240 | 46→53 | 1360×765 |

Praça, depois do 184 (o 181 media normal em 5,0 ms, 1% em 8,0 ms e 251 chamadas): o tempo por quadro não piorou. As chamadas subiram de 251 para 283 por causa do que o lote 9 acrescentou à praça, não do grupo novo.

## PartidaParque lote 10 (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.0 | 8.0 | 10.2 | 200.0 | 676128 | 217 | 53→53 | 1600×900 |
| normal | 4.4 | 6.4 | 7.8 | 227.3 | 591886 | 192 | 41→41 | 1600×900 |
| light | 4.6 | 6.8 | 8.0 | 217.4 | 558718 | 184 | 41→41 | 1360×765 |

## PartidaFeira lote 10 (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.1 | 7.3 | 8.3 | 196.1 | 725768 | 195 | 53→53 | 1600×900 |
| normal | 4.4 | 6.6 | 7.2 | 227.3 | 597658 | 191 | 40→40 | 1600×900 |
| light | 4.0 | 5.6 | 6.8 | 250.0 | 551409 | 179 | 40→40 | 1360×765 |

## lote10-PartidaPraca (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 4.7 | 6.1 | 6.9 | 212.8 | 1101282 | 278 | 54→57 | 1600×900 |
| normal | 4.3 | 5.8 | 7.1 | 232.6 | 825224 | 285 | 55→57 | 1600×900 |
| light | 4.1 | 5.7 | 6.6 | 243.9 | 572378 | 253 | 55→57 | 1360×765 |

## lote10-PartidaFeira (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 4.0 | 5.4 | 6.1 | 250.0 | 713195 | 192 | 53→53 | 1600×900 |
| normal | 3.5 | 4.7 | 5.3 | 285.7 | 553694 | 177 | 40→40 | 1600×900 |
| light | 3.2 | 4.4 | 5.2 | 312.5 | 515587 | 162 | 40→40 | 1360×765 |

## lote10-PartidaParque (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 4.2 | 5.5 | 6.4 | 238.1 | 680859 | 217 | 53→53 | 1600×900 |
| normal | 3.8 | 5.2 | 5.9 | 263.2 | 592028 | 193 | 41→41 | 1600×900 |
| light | 3.5 | 4.6 | 5.3 | 285.7 | 568997 | 198 | 41→41 | 1360×765 |

## F10 (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 4.2 | 5.4 | 6.3 | 238.1 | 775548 | 290 | 55→59 | 1600×900 |

## sem rótulo (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 5.6 | 7.5 | 8.7 | 178.6 | 860061 | 359 | 55→59 | 1600×900 |

## sem rótulo (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 6.7 | 8.5 | 9.4 | 149.3 | 1136069 | 372 | 56→60 | 1600×900 |
| normal | 5.4 | 7.5 | 8.7 | 185.2 | 637214 | 284 | 51→58 | 1600×900 |
| light | 5.2 | 7.7 | 8.7 | 192.3 | 601107 | 285 | 51→58 | 1360×765 |

## sem rótulo (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.5 | 7.1 | 8.3 | 181.8 | 1173839 | 416 | 57→61 | 1600×900 |
| normal | 4.8 | 6.5 | 7.6 | 208.3 | 697867 | 320 | 52→61 | 1600×900 |
| light | 4.1 | 5.4 | 6.4 | 243.9 | 610473 | 285 | 52→59 | 1360×765 |

## F42 antes, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 6.1 | 7.5 | 8.4 | 163.9 | 1148792 | 372 | 57→61 | 1600×900 |
| normal | 5.3 | 6.8 | 7.8 | 188.7 | 806301 | 314 | 52→61 | 1600×900 |
| light | 4.8 | 6.6 | 7.3 | 208.3 | 599456 | 289 | 52→59 | 1360×765 |

## F42 antes, feira (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.3 | 6.8 | 7.9 | 188.7 | 800992 | 216 | 59→60 | 1600×900 |
| normal | 5.0 | 6.9 | 7.8 | 200.0 | 602244 | 189 | 54→55 | 1600×900 |
| light | 4.4 | 6.1 | 7.1 | 227.3 | 545691 | 173 | 54→55 | 1360×765 |

## F42 antes, parque (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 4.4 | 5.6 | 6.3 | 227.3 | 498339 | 170 | 57→57 | 1600×900 |
| normal | 4.6 | 6.1 | 7.0 | 217.4 | 436044 | 157 | 41→41 | 1600×900 |
| light | 4.3 | 5.6 | 6.4 | 232.6 | 420647 | 154 | 41→41 | 1360×765 |

## F42 meio, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.4 | 7.1 | 8.4 | 185.2 | 1137207 | 261 | 59→62 | 1600×900 |
| normal | 4.6 | 5.9 | 6.7 | 217.4 | 667514 | 207 | 54→62 | 1600×900 |
| light | 4.4 | 6.2 | 7.3 | 227.3 | 614803 | 206 | 54→61 | 1360×765 |

## F42 meio, feira (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.2 | 7.0 | 8.0 | 192.3 | 700188 | 186 | 61→61 | 1600×900 |
| normal | 4.9 | 6.8 | 8.0 | 204.1 | 613461 | 181 | 55→56 | 1600×900 |
| light | 4.5 | 6.3 | 7.2 | 222.2 | 587406 | 175 | 55→56 | 1360×765 |

## F42 meio, parque (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 4.4 | 5.7 | 6.5 | 227.3 | 495729 | 158 | 59→59 | 1600×900 |
| normal | 4.5 | 5.7 | 6.6 | 222.2 | 433434 | 146 | 42→42 | 1600×900 |
| light | 4.2 | 5.6 | 6.5 | 238.1 | 423509 | 143 | 42→42 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.9 | 7.0 | 232.6 | 596115 | 222 | 57→59 | 1360×765 |

## F42 leve, feira (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.2 | 5.9 | 7.2 | 238.1 | 474754 | 164 | 58→58 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.4 | 5.8 | 6.7 | 227.3 | 476990 | 187 | 53→55 | 1360×765 |

## F42 leve, feira (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.2 | 5.5 | 6.3 | 238.1 | 342228 | 127 | 54→54 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.2 | 5.7 | 6.6 | 238.1 | 541250 | 182 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.8 | 6.9 | 232.6 | 551079 | 204 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.9 | 6.9 | 232.6 | 463563 | 199 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.7 | 6.5 | 232.6 | 478907 | 184 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.2 | 5.7 | 6.7 | 238.1 | 461941 | 186 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.7 | 6.5 | 232.6 | 475754 | 187 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.2 | 5.9 | 6.9 | 238.1 | 478687 | 186 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.8 | 6.9 | 232.6 | 482120 | 202 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.6 | 6.6 | 232.6 | 456178 | 185 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.1 | 5.5 | 6.5 | 243.9 | 470178 | 199 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.1 | 5.6 | 6.5 | 243.9 | 455657 | 179 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.8 | 6.6 | 232.6 | 468876 | 184 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.4 | 6.0 | 7.0 | 227.3 | 470633 | 184 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.4 | 5.9 | 7.0 | 227.3 | 450355 | 204 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.4 | 5.9 | 7.0 | 227.3 | 485689 | 193 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.2 | 5.7 | 6.7 | 238.1 | 469258 | 189 | 53→54 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.7 | 6.6 | 232.6 | 464844 | 192 | 53→54 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.7 | 6.6 | 232.6 | 457074 | 191 | 53→54 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.7 | 6.7 | 232.6 | 421956 | 188 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.2 | 5.6 | 6.5 | 238.1 | 406830 | 187 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.2 | 5.7 | 6.7 | 238.1 | 464129 | 172 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.8 | 6.7 | 232.6 | 408974 | 174 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.8 | 6.8 | 232.6 | 408681 | 176 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.2 | 5.5 | 6.5 | 238.1 | 418451 | 185 | 53→55 | 1360×765 |

## F42 leve, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.6 | 6.5 | 232.6 | 395718 | 172 | 53→55 | 1360×765 |

## F42 depois, praça (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.6 | 7.3 | 8.4 | 178.6 | 848372 | 234 | 59→62 | 1600×900 |
| normal | 4.6 | 6.4 | 7.4 | 217.4 | 655611 | 202 | 53→62 | 1600×900 |
| light | 4.3 | 5.8 | 6.6 | 232.6 | 403198 | 166 | 50→55 | 1360×765 |

## F42 depois, feira (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.1 | 6.5 | 7.3 | 196.1 | 570044 | 159 | 61→61 | 1600×900 |
| normal | 5.0 | 6.9 | 7.8 | 200.0 | 480074 | 145 | 55→56 | 1600×900 |
| light | 4.6 | 6.4 | 7.4 | 217.4 | 294501 | 120 | 50→51 | 1360×765 |

## F42 depois, parque (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 4.4 | 5.6 | 6.4 | 227.3 | 495729 | 158 | 59→59 | 1600×900 |
| normal | 4.6 | 5.8 | 6.6 | 217.4 | 433434 | 145 | 42→42 | 1600×900 |
| light | 4.3 | 5.4 | 6.2 | 232.6 | 283121 | 118 | 39→39 | 1360×765 |




## F43 praça cheia (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.8 | 8.3 | 11.1 | 172.4 | 534108 | 307 | 68→68 | 1600×900 |
| normal | 4.9 | 7.4 | 9.6 | 204.1 | 365921 | 202 | 68→68 | 1600×900 |
| light | 4.5 | 6.6 | 8.8 | 222.2 | 222480 | 150 | 54→56 | 1360×765 |

## F43 feira cheia (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.2 | 7.1 | 8.8 | 192.3 | 364982 | 200 | 64→64 | 1600×900 |
| normal | 5.3 | 6.7 | 7.5 | 188.7 | 364982 | 200 | 57→58 | 1600×900 |
| light | 4.8 | 5.9 | 6.5 | 208.3 | 193578 | 132 | 52→53 | 1360×765 |

## F43 parque cheio (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 4.7 | 5.5 | 6.2 | 212.8 | 274491 | 182 | 59→59 | 1600×900 |
| normal | 5.1 | 6.7 | 8.6 | 196.1 | 274491 | 182 | 40→40 | 1600×900 |
| light | 5.1 | 6.6 | 8.4 | 196.1 | 175739 | 192 | 39→39 | 1360×765 |

## F43 praça cheia, Leve de novo (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.4 | 5.4 | 6.6 | 227.3 | 222480 | 150 | 54→56 | 1360×765 |

## F43 parque cheio, Leve de novo (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.7 | 5.7 | 6.5 | 212.8 | 175739 | 192 | 49→49 | 1360×765 |

## F43 praça cheia, Alta de novo (25/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.6 | 7.2 | 9.2 | 178.6 | 534108 | 307 | 68→68 | 1600×900 |

## reforma (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| high | 5.3 | 6.9 | 7.8 | 188.7 | 876394 | 212 | 59→62 | 1600×900 |
| normal | 4.6 | 6.3 | 7.1 | 217.4 | 652655 | 188 | 53→62 | 1600×900 |
| light | 4.0 | 5.2 | 6.1 | 250.0 | 355910 | 124 | 46→49 | 1360×765 |

## M32: nível Ultra (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.3 | 10.5 | 11.8 | 120.5 | 1646207 | 290 | 70→73 | 1600×900 |
| high | 6.0 | 7.2 | 8.0 | 166.7 | 831802 | 205 | 53→62 | 1600×900 |
| normal | 5.4 | 6.8 | 7.7 | 185.2 | 660247 | 195 | 53→61 | 1600×900 |
| light | 4.9 | 6.4 | 7.1 | 204.1 | 360793 | 127 | 46→49 | 1360×765 |

## M34: antes das fachadas (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 6.6 | 8.1 | 9.5 | 151.5 | 1600428 | 285 | 70→73 | 1600×900 |
| high | 4.8 | 6.3 | 6.9 | 208.3 | 816768 | 210 | 53→62 | 1600×900 |
| normal | 4.3 | 6.0 | 7.1 | 232.6 | 633772 | 194 | 53→61 | 1600×900 |
| light | 3.7 | 4.6 | 5.2 | 270.3 | 352861 | 127 | 46→50 | 1360×765 |

## M34: depois das fachadas (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 5.0 | 6.4 | 7.7 | 200.0 | 988776 | 222 | 66→69 | 1600×900 |
| high | 6.1 | 8.5 | 10.5 | 163.9 | 1469852 | 232 | 57→68 | 1600×900 |

## M34: depois das fachadas (Ultra e Leve) (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 6.4 | 8.3 | 9.6 | 156.2 | 1722703 | 230 | 66→69 | 1600×900 |
| light | 3.8 | 4.8 | 5.5 | 263.2 | 351899 | 127 | 46→50 | 1360×765 |

## M34: Normal com 6 m de perto (1) (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 4.8 | 6.2 | 7.1 | 208.3 | 987524 | 213 | 66→69 | 1600×900 |

## M34: Normal com 6 m de perto (2) (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 4.8 | 6.1 | 6.8 | 208.3 | 957276 | 213 | 64→69 | 1600×900 |

## M34: Normal com 4 m de perto (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 4.9 | 6.6 | 7.9 | 204.1 | 864611 | 215 | 66→69 | 1600×900 |

## M35: primeira luz realista (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 6.4 | 8.5 | 9.8 | 156.2 | 975182 | 213 | 66→69 | 1600×900 |
| ultra | 8.6 | 11.3 | 12.9 | 116.3 | 1702909 | 226 | 56→69 | 1600×900 |

## Os quatro níveis com a luz de hoje (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 6.7 | 8.2 | 9.3 | 149.3 | 1820820 | 237 | 66→69 | 1600×900 |
| high | 6.5 | 7.9 | 8.7 | 153.8 | 1499852 | 234 | 55→68 | 1600×900 |
| normal | 5.4 | 6.9 | 7.7 | 185.2 | 841926 | 215 | 55→68 | 1600×900 |
| light | 3.7 | 4.7 | 5.2 | 270.3 | 360332 | 125 | 46→49 | 1360×765 |

## M38: antes dos três níveis (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 6.8 | 8.3 | 9.4 | 147.1 | 1657874 | 235 | 66→69 | 1600×900 |
| high | 6.7 | 7.9 | 8.6 | 149.3 | 1457015 | 224 | 56→68 | 1600×900 |
| normal | 6.3 | 10.0 | 12.9 | 158.7 | 837237 | 213 | 56→68 | 1600×900 |
| light | 4.4 | 5.5 | 6.5 | 227.3 | 358057 | 126 | 46→49 | 1360×765 |

## M40: três níveis, luz Realista (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.1 | 9.6 | 10.4 | 123.5 | 2212823 | 240 | 64→69 | 1600×900 |

## M40: três níveis, luz Realista (Normal e Leve) (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 5.7 | 7.3 | 8.0 | 175.4 | 1217211 | 218 | 66→69 | 1600×900 |
| light | 3.7 | 4.6 | 5.2 | 270.3 | 341567 | 125 | 46→49 | 1360×765 |

## M40: três níveis, luz Cartoon (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 7.5 | 9.2 | 10.5 | 133.3 | 2129673 | 241 | 66→69 | 1600×900 |
| normal | 5.3 | 7.1 | 8.1 | 188.7 | 1102826 | 213 | 56→69 | 1600×900 |
| light | 3.7 | 4.7 | 5.4 | 270.3 | 343139 | 126 | 46→49 | 1360×765 |

## Lote 17: antes (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.9 | 12.9 | 15.0 | 112.4 | 2243769 | 242 | 66→69 | 1600×900 |
| normal | 6.3 | 9.9 | 11.7 | 158.7 | 1079367 | 213 | 56→68 | 1600×900 |
| light | 4.3 | 7.0 | 7.9 | 232.6 | 351552 | 128 | 46→49 | 1360×765 |

## 327: depois do lote 17 (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 10.5 | 12.3 | 13.2 | 95.2 | 2187668 | 244 | 72→78 | 1600×900 |
| normal | 6.8 | 8.5 | 9.2 | 147.1 | 1104032 | 227 | 62→77 | 1600×900 |
| light | 4.9 | 7.5 | 9.3 | 204.1 | 352266 | 128 | 53→59 | 1360×765 |

## b (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 10.4 | 12.2 | 13.1 | 96.2 | 2173673 | 237 | 70→78 | 1600×900 |

## c (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 10.6 | 12.3 | 13.1 | 94.3 | 2106996 | 250 | 72→77 | 1600×900 |

## 327 ultra sem descarte (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.8 | 10.4 | 12.3 | 113.6 | 2204545 | 244 | 72→77 | 1600×900 |

## 327 light sem descarte (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.3 | 5.9 | 232.6 | 360130 | 130 | 56→60 | 1360×765 |

## 327 ultra sem descarte (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.5 | 10.1 | 11.5 | 117.6 | 2049453 | 242 | 72→78 | 1600×900 |

## 327 normal sem descarte (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 6.0 | 7.6 | 9.1 | 166.7 | 1082188 | 221 | 72→78 | 1600×900 |

## 328 ultra (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.5 | 10.1 | 11.4 | 117.6 | 2136574 | 248 | 72→78 | 1600×900 |

## 328 normal (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 6.1 | 7.6 | 8.6 | 163.9 | 1188916 | 226 | 70→78 | 1600×900 |

## 328 leve (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.3 | 5.2 | 5.8 | 232.6 | 363935 | 131 | 56→60 | 1360×765 |

## 329 antes ultra (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.2 | 13.5 | 14.8 | 108.7 | 2019684 | 246 | 72→78 | 1600×900 |

## 329 antes normal (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| normal | 7.1 | 10.6 | 11.5 | 140.8 | 1105036 | 222 | 72→78 | 1600×900 |

## 329 antes ultra (26/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.6 | 10.3 | 11.7 | 116.3 | 2181351 | 246 | 72→78 | 1600×900 |

## 347 ultra (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 10.3 | 13.2 | 22.0 | 97.1 | 2292442 | 243 | 74→77 | 1600×900 |

## Lote 19: Feira marrom, Ultra (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.8 | 12.8 | 18.8 | 102.0 | 1562537 | 163 | 76→77 | 1600×900 |

## Lote 19: Feira marrom, Ultra, restos até 16 m (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.3 | 11.3 | 17.1 | 107.5 | 1562537 | 163 | 76→77 | 1600×900 |

## Lote 19, 359: antes da beirada lisa (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.2 | 11.0 | 15.6 | 108.7 | 2202607 | 246 | 76→79 | 1600×900 |

## Lote 19, 359: com a beirada lisa (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.2 | 11.1 | 16.4 | 108.7 | 2276755 | 246 | 77→80 | 1600×900 |

## lote 19 depois do 363 PartidaFeira (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.8 | 10.5 | 19.2 | 113.6 | 1642729 | 185 | 84→85 | 1600×900 |

## lote 19 depois do 363, praça (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.2 | 11.1 | 17.5 | 108.7 | 2320857 | 245 | 79→82 | 1600×900 |

## lote 19 depois do 363, feira (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.9 | 10.8 | 19.3 | 112.4 | 1642729 | 185 | 84→85 | 1600×900 |

## lote 19 no fim, praça (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 5.7 | 8.0 | 9.6 | 175.4 | 354978 | 133 | 61→62 | 1360×765 |
| normal | 6.8 | 9.5 | 10.5 | 147.1 | 1074561 | 216 | 69→82 | 1600×900 |

## lote 19 no fim, feira (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 4.8 | 6.2 | 7.4 | 208.3 | 312203 | 92 | 62→64 | 1360×765 |
| normal | 6.4 | 8.2 | 9.9 | 156.3 | 729365 | 152 | 84→85 | 1600×900 |

## lote 19 no fim, praça, Leve de novo (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| light | 5.1 | 6.3 | 7.3 | 196.1 | 360235 | 131 | 61→62 | 1360×765 |

## 376: feira no Ultra (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 8.2 | 10.2 | 18.1 | 122.0 | 1738025 | 199 | 84→85 | 1600×900 |

## M46: lama inteira de longe, feira (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.8 | 12.3 | 21.9 | 102.0 | 1949267 | 200 | 84→85 | 1600×900 |
| normal | 7.3 | 10.1 | 12.4 | 137.0 | 849005 | 163 | 80→81 | 1600×900 |

## M46: malha em pedaços, feira (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.3 | 11.6 | 21.2 | 107.5 | 1910817 | 253 | 84→85 | 1600×900 |
| normal | 7.1 | 9.3 | 11.6 | 140.8 | 983139 | 227 | 80→81 | 1600×900 |

## M46: malha larga de 26 cm, feira (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.2 | 11.2 | 20.4 | 108.7 | 1805517 | 253 | 84→85 | 1600×900 |

## M46: sem malha larga, só para comparar (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.3 | 11.1 | 20.1 | 107.5 | 1738017 | 199 | 84→85 | 1600×900 |

## M46: versão final, feira (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 10.1 | 13.6 | 22.9 | 99.0 | 1910817 | 253 | 84→85 | 1600×900 |
| normal | 7.1 | 9.4 | 10.8 | 140.8 | 1088439 | 227 | 80→81 | 1600×900 |

## M46: final com 26 cm, feira (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.4 | 11.5 | 20.4 | 106.4 | 1805517 | 253 | 84→85 | 1600×900 |

## M46: sem malha larga, segunda comparação (27/12/2026)

Placa: ANGLE (AMD, AMD Radeon RX 7600 (0x00007480) Direct3D11 vs_5_0 ps_5_0, D3D11). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 9.4 | 11.7 | 20.7 | 106.4 | 1738017 | 199 | 84→85 | 1600×900 |

## 391 PartidaFeira (28/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 280.4 | 356.3 | 379.6 | 3.6 | 1813762 | 254 | 84→86 | 1600×900 |

## 391 PartidaParque (28/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 269.4 | 336.7 | 366.1 | 3.7 | 1642953 | 222 | 79→79 | 1600×900 |

## 391 PartidaFeira (28/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 259.3 | 321.8 | 341.1 | 3.9 | 1798449 | 230 | 84→86 | 1600×900 |

## 391 PartidaParque (28/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 272.8 | 334.5 | 348.0 | 3.7 | 1670917 | 212 | 79→79 | 1600×900 |

## 391 Parque com menos árvores (28/12/2026)

Placa: ANGLE (Intel, Mesa Intel(R) Graphics (RPL-S), OpenGL 4.6). Chrome sem janela, sem teto, esperando a placa a cada quadro, 1600 × 900, 30 s pela rota fixa.

| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |
|---|---|---|---|---|---|---|---|---|
| ultra | 252.2 | 311.2 | 321.7 | 4.0 | 1545333 | 209 | 77→77 | 1600×900 |
