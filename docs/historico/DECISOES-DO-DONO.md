# Decisões do dono (25/12/2026)

Valem mais que qualquer roadmap, `CLAUDE.md` ou documento antigo que diga outra coisa. **Nada aqui precisa de nova aprovação.** Se faltar um detalhe, escolha o mais simples, escreva uma linha em `docs/progresso/relatorios/DECISOES.md` e siga.

## As que estavam abertas

| # | Assunto | Decisão |
|---|---|---|
| D1 | Ritmo da cidade | **Não alongar o jogo.** As metas antigas de 4h a 6h30 saem. Valem as da tabela abaixo |
| D2 | Preços | Pode **baixar** qualquer preço em até 25% para fechar uma meta. **Nunca subir** preço nem resistência |
| D3 | Versão instalável | **Sem biblioteca nova.** Montar na mão com o Electron que já está no projeto (item F50) |
| D4 | Limite dos sons | Fica em **28 MB** |
| D5 | Os 101 sons sem uso | Ficam no projeto e **não entram no pacote do jogo**. Vale para modelo sem uso também |
| D6 | Triângulos e chamadas | A meta de 350 mil sai. Valem os tetos abaixo |
| D7 | Cor do cabo | Sem material novo. Nível 15 ganha **um anel azul** no cabo, nível 20 **um anel dourado**, feitos por código com a paleta que já existe |
| D8 | Rota `expensive` | A área 8 tem os montes e objetos grandes presos até a pessoa limpar **4 áreas**. A mira mostra "Limpe mais 2 áreas". O lodo dela sai a qualquer hora. Quem já mexeu nela numa partida antiga continua com ela livre |

### Metas de ritmo que valem agora (robô, 10 sementes)

| Meta | Valor |
|---|---|
| Praça só limpando | 1h50 a 2h20 |
| Praça fazendo tudo | 2h05 a 2h35 |
| Cidade só limpando | 3h a 3h50 |
| Cidade 100% | 3h30 a 5h |
| Maior tempo sem nada novo | até 8 minutos |
| Maior espera entre compras | até 8 minutos |
| Rota `expensive`, praça | pelo menos 1h40 |

O robô não olha em volta nem se perde. Uma pessoa demora mais que ele, então não precisa esticar.

### Tetos de desenho que valem agora

| Nível | Triângulos na tela | Chamadas | 1% piores na RX 7600, 1600×900 |
|---|---|---|---|
| Leve | 450 mil | 220 | 8 ms |
| Normal | 900 mil | 300 | 10 ms |
| Alta | 1,4 milhão | 340 | 12 ms |

## Saem da lista, não fazer

- Limpar `config/layers.ts`. Não muda nada para quem joga.
- Soprador como ferramenta. O som fica cadastrado.
- A partida de 30 minutos do dono para calibrar o robô (141) e os portões 151 e 160. O dono joga **no fim**, com tudo pronto.
- Rodar `art/layout.py` ou refazer a luz gravada da praça.
- As 20 sementes: 10 bastam.
- Passar horas de relógio em teste. Teste de horas é **acelerado** (F45).

## Como resolver o que parecia impossível

| Problema | Saída |
|---|---|
| Foto mostra o estado zerado, ou a câmera olha para o lado errado | Item F01, o palco. Fazer primeiro |
| Não tenho partidas antigas de verdade | As tags `antes-do-lote-8`, `antes-do-lote-9` e `antes-do-lote-10` existem. Abra cada uma num `git worktree`, rode o robô de lá e guarde a partida que ele salvar |
| Não tenho controle | Simular pelo `navigator.getGamepads` no palco |
| Não sei onde a praça tem grama | Os pisos `kit/floor-grass` e `kit/floor-deck` do layout dizem. Cada um cobre 4 × 4 m em volta da posição dele |
| Não tenho osso, música do final, som do pé de cabra, piano, fliperama nem piscina | Vieram neste pacote (ver o fim do `FALTA.md`) |
| A sensação só o dono julga | Anote em `TESTE-FINAL.md` e siga. Não é motivo para deixar o item aberto |

## Trocas de regra durante este trabalho

1. O `CLAUDE.md` diz "pare e pergunte" quando código e documento discordam. Aqui: **vale esta página, depois o `FALTA.md`, depois o código de hoje.** Corrija o documento e siga.
2. "Feito em parte" e "falta ver" **não existem** nesta lista. Ou o item está pronto e provado, ou está aberto.
3. Continua proibido: biblioteca nova, abrir janela na tela do dono, mexer em driver ou no sistema, apagar modelo ou som, e apagar trabalho do dono.

## Lote 17: a praça mais curta (26/12/2026)

O lixo **não** fica mais duro. O gancho, o machado e a marreta ficaram mais fortes, a praça encurtou, e o dono preferiu assim: endurecer o lixo traria de volta a demora de que ele reclamou.

| Meta | Era | Agora |
|---|---|---|
| Praça só limpando | 1h50 a 2h20 | 1h20 a 1h50 |
| Praça fazendo tudo | 2h05 a 2h35 | 1h25 a 1h55 |
| Tempo vendendo | até 10% | até 12% |

As outras metas ficam: até 8 minutos sem novidade, até 3% puxando objeto grande, capítulos 1 e 2 em 25 minutos.

## Lote 19: um pouco mais curto (27/12/2026)

O ralo em 3 segundos e a lama em uma passada encurtaram a cidade. O dono preferiu aceitar o tempo menor a deixar a limpeza mais lenta. Vale também para o que ficou aberto nos tópicos 328 e 346.

| Meta | Era | Agora |
|---|---|---|
| Praça só limpando | 1h20 a 1h50 | 1h15 a 1h50 |
| Praça fazendo tudo | 1h25 a 1h55 | 1h20 a 1h55 |
| Praça em ordem sorteada | no mínimo 1h10 | no mínimo 1h05 |
| Praça começando pelas áreas difíceis | no mínimo 1h10 | no mínimo 55 min |
| Cidade fazendo tudo | 2h25 a 3h45 | 2h15 a 3h45 |
| Tempo vendendo | até 12% | até 13% |
| Tempo mexendo na sujeira | pelo menos 60% | pelo menos 58% |

A cidade só limpando continua de 2h10 a 3h, que substitui as 2h25 do tópico 364.

## Lote 20: trabalho mais rápido (27/12/2026)
Só neste lote, no lugar das regras de conferência do `CLAUDE.md`:

- em cada tópico, a checagem de tipos e os testes do que mudou;
- foto só nos tópicos marcados, até 2 rodadas, no Ultra;
- `make check` uma vez no fim de cada bloco; robô e quadros por segundo uma vez, no 376;
- o que resistir a 3 tentativas é anotado e fica para depois;
- mudou o arquivo salvo, os testes de partidas antigas rodam na hora.

## Lote 21: ferramentas por fase (28/12/2026)
Pedido do dono: cada fase libera só algumas ferramentas, com limite de nível, e o lixo de cada ferramenta nova só aparece na fase dela. Conferência: como no lote 20, com o robô duas vezes (fim do bloco 1 e no 391) e quadros por segundo só no 391.

Metas novas do 391, para a partida nova: Praça só limpando de 1h15 a 1h50; cidade só limpando de 2h05 a 3h; espera por algo novo até 8 min; Pegador liberado em até 12 min; vendas na Feira com pelo menos 25 s entre elas, em média.
