# Preparação do lote 7 (24/12/2026)

## Feito

- Tag `antes-do-lote-7`. Só havia solto o `lote-7.zip`, agora ignorado pelo git.
- Pacote instalado sem sobrescrever nada. `make check` passa sem mudar o `biome.json`.
- Roadmap do lote 6 em `docs/roadmaps/lote-6.md`; `PROGRESSO_ROADMAP_7.md` criado.
- Troca de nome no roadmap: tópico 130, `ui/screens/settings.ts` → `ui/screens/options.ts`.

- Os tópicos foram renumerados de 121–140 para 117–136, a pedido do dono: cada número desceu 4.

## Pendências do lote 6 que não estavam na tabela

| Pendência | Onde cabe |
|---|---|
| 102: 37 programas compilando no meio do jogo, custo do lodo, limpeza da área dividida entre quadros, medida sem placa | 135 |
| 103: ver a troca de ferramenta e a câmera da gigante; 106: venda na segunda coleta; 107: marca na mureta e troca da água | 136 |
| 105: montes de 8 a 15 s e 20 sementes não medidos | fora do lote (ritmo) |
| 109: não há modelo de marco por área; 111: falta o som de passo no lodo, grama e deck sem uso | fora do lote |
| 112: conferir as 5 palavras; 114: seções antigas do `tecnico.md` | 132 |
| 113: testar partidas de verdade e fechar à força no Electron | 118 e 136 |
| 115: abertura em 6,2 a 6,4 s, meta de 6 s | decisão do dono (o 127 não mexe nisso) |

## Design contra o jogo (esperando o dono)

1. Controle: `Ajuda-controle` diz LB para correr; o jogo usa o botão do analógico esquerdo.
2. Controle: o design diz Y para melhorias; o jogo abre com X e compra com Y. O tópico 133 diz que `E` vira `X`.
3. Créditos: "Gerados com ElevenLabs". Parte dos efeitos e toda a música foram sintetizadas por scripts do projeto.
4. Qualidade: o design tem Leve, Normal e Alto; o jogo tem também "Automática", que é o padrão.
5. Aviso "A praça não carregou" manda conferir os arquivos pela Steam; o jogo ainda não está na Steam.
6. Força: "4 passadas → 3 passadas". A resistência muda em cada área, então não há um número só.
7. `Ajuda` não mostra agachar/deslizar (C ou Ctrl; B no controle), que o jogo tem.
8. "Balanço ao andar" e "Contorno nos raros" não são opções do jogo (o balanço segue o "Tremor da tela"). Pela regra do 130, não entram.

## Não entendi

- `Jogo` mostra um selo `Esc` no alto à esquerda, fora da tabela "Um lugar para cada coisa".

## Falta o dono preencher

Nome dele, nome do estúdio (créditos e `appId`).
