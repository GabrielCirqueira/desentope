# Lote 17: antes e depois

Medido em 26/12/2026. "Antes" é a marca `antes-do-lote-17`.

## Gancho num objeto grande

`npx vite-node scripts/medir/ferramentas.ts`, com 4 áreas limpas, Escovão 9, Força 12, Velocidade 6 e Mochila 10.

| Objeto | Gancho | Parado, antes | Recuando, antes |
|---|---|---|---|
| Pneu de trator | 7 | 9,8 s | 4,1 s |
| Geladeira | 7 | 20,8 s | 8,6 s |
| Armário | 8 | 29,7 s | 12,2 s |

Na gravação foram 9,5 s, 18 s e perto de 30 s.

## Peças por segundo

| Ferramenta e material, antes | Nível 1 | Nível 3 | Nível 7 | Nível 10 |
|---|---|---|---|---|
| Pá no concreto, segurando | 1,47 | 1,80 | 2,50 | 3,03 |
| Pá no concreto, na faixa | 3,90 | 4,83 | 7,33 | 89,47 |
| Marreta no concreto | 2,37 | 2,97 | 4,10 | 4,97 |
| Gancho na madeira, recuando | 13,27 | 16,47 | 45,73 | 55,30 |
| Machado na madeira | 16,13 | 20,00 | 27,73 | 33,57 |

A pá 10 tira uma parte do monte de cada vez, e o roteiro repõe o monte: o número dela não se compara com os outros.

## Robô (`make balance`)

Antes: 23 de 24 testes passam. A falha é antiga (M31), e não deste lote: a rota `expensive` limpa a praça em 1h36m48, e o mínimo é 1h40.

| Rota | Tempo da praça, antes |
|---|---|
| easy | 2h13m18 |
| expensive | 1h36m48 |
| random | 1h50m43 |
| compra ao acaso | 2h15m29 |

## Quadros por segundo (praça, Realista)

| Nível | Antes |
|---|---|
| Leve | 233 |
| Normal | 159 |
| Ultra | 112 |

## Volume do Escovão (313)
Mistura de 5 s de cada situação, com os volumes do jogo e um passo a cada 0,21 s, medida em LUFS com o `ebur128` do ffmpeg. Quanto mais perto de zero, mais alto.

| Situação | Antes (só o laço) | Agora |
|---|---|---|
| passos no lodo | −34,8 | −34,8 |
| passos na pedra | −37,5 | −37,5 |
| Escovão no lodo grosso | cerca de −36 | −28,4 a −29,0 |
| Escovão no lodo fino | cerca de −36 | −29,8 a −30,8 |
| Escovão no chão limpo | cerca de −45 | −32,9 a −34,2 |
| pá | −24,4 a −26,2 | igual |

Medido com os sons do pacote do lote 17. No lodo, o Escovão fica de 4,0 a 6,4 dB acima dos passos no lodo, e a pá continua mais alta que ele.
