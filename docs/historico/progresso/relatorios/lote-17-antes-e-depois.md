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
