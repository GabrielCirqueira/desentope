# Lote 19: antes e depois

A versão de antes está na marca `antes-do-lote-19`.

## Tempo, com o robô (3 partidas de cada)

| | Só limpando | Fazendo tudo |
|---|---|---|
| Praça | 1h20m56s | 1h22m57s |
| Feira | 30m47s | 34m27s |
| Parque | 29m57s | 35m25s |
| Cidade inteira | 2h21m40s | 2h32m49s |
| Maior espera por algo novo na Feira | 4m06s | 3m32s |
| Maior espera por algo novo no Parque | 5m59s | 5m24s |

Só limpando, a cidade já começa o lote abaixo das 2h25 do tópico 364.

## Quadros por segundo (27/12/2026, 1600 × 900, luz Realista)

| Nível | Praça | Feira |
|---|---|---|
| Leve | 188,7 | 200,0 |
| Normal | 138,9 | 151,5 |
| Ultra | 97,1 | 116,3 |

No Leve a imagem da Feira sai em 1360 × 765, que é a escala desse nível.

## Tópico 364: o ritmo depois do 363 (27/12/2026)

A cidade ficou abaixo de 2h25. O dono aceitou, e as metas mudaram (`docs/historico/DECISOES-DO-DONO.md`).

| Robô, 3 partidas de cada | Só limpando: antes | depois | Fazendo tudo: antes | depois |
|---|---|---|---|---|
| Praça | 1h20m56s | 1h19m10s | 1h22m57s | 1h19m37s |
| Feira | 30m47s | 28m42s | 34m27s | 31m32s |
| Parque | 29m57s | 25m27s | 35m25s | 30m50s |
| Cidade inteira | 2h21m40s | 2h13m19s | 2h32m49s | 2h21m59s |
| Maior espera na Feira e no Parque | 5m59s | 3m28s | 5m24s | 3m38s |

Em 10 partidas da praça: média de 1h19m21s só limpando e 1h20m07s fazendo tudo.

Baixar o valor das últimas áreas não resolve. Com as quatro últimas da Feira valendo de 14% a 43% menos e as cinco últimas do Parque de 13% a 51% menos, a cidade só limpando foi de 2h13m50s para 2h14m34s, na mesma semente. Os valores voltaram aos de antes.

Das 24 metas do robô, 14 passavam. Com as metas aceitas pelo dono, passam as 24.

| Quadros por segundo no Ultra | Antes | Depois |
|---|---|---|
| Praça | 97,1 | 108,7 |
| Feira | 116,3 | 112,4 |

## Entrega (tópico 365)

### Tempo de cada ralo

| Ralos | Antes | Agora |
|---|---|---|
| Praça (8) | no vídeo do dono, 8, 20 e 39 s | 3,0 s cada |
| Feira (6) | não medido | 3,0 s cada |
| Parque (6) | não medido | 3,0 s cada |

### Quadros por segundo no fim (1600 × 900, luz Realista)

| Nível | Praça: antes | agora | Feira: antes | agora |
|---|---|---|---|---|
| Leve | 188,7 | 175,4 e 196,1 (duas medições) | 200,0 | 208,3 |
| Normal | 138,9 | 147,1 | 151,5 | 156,3 |
| Ultra | 97,1 | 108,7 | 116,3 | 112,4 |

### Jogos salvos

Quatro partidas gravadas pela versão `antes-do-lote-19` (começo da praça, 99%, praça terminada e meio da Feira) abriram na versão final montada, sem erro nem arquivo faltando. As 9 dos lotes 8 a 10 abrem, e o robô termina a praça em todas.

### Fotos

Em `art/ensaios/entrega-lote-19/`, fora do Git.
