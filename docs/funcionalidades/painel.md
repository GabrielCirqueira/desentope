# Painel do jogo
O que aparece na tela enquanto se joga.

## O que é
| Lugar | O que mostra |
|---|---|
| no alto, ao centro | sujeira restante e a barra da área |
| no alto, à direita | dinheiro, as quatro melhorias e o que se achou |
| centro | a mira, o nome do alvo e a ação com a tecla |
| em volta da mira | a seta da caçamba e a do pedido |
| embaixo, à esquerda | mochila |
| embaixo, ao centro | barra de ferramentas e uma dica por vez |

A mira muda de forma: ponto, anel da força, mochila cheia, cadeado. Em **Opções > Imagem** o tamanho do painel vai de 50% a 140%. Os menus não mudam. A mira, a barrinha, a ação e o "+$" do chão nunca ficam menores que 75%, para não caírem uns sobre os outros.

## Como funciona
O painel é HTML por cima do desenho 3D. `src/interface/painel/painel.ts` cria as partes e, a cada quadro, entrega o estado para elas.

| Pasta | O que tem |
|---|---|
| `src/interface/painel/bolso/` | dinheiro, mochila, ferramentas e compra rápida |
| `src/interface/painel/mira/` | mira, nome do alvo, barrinha da pá e do tranco do gancho |
| `src/interface/painel/progresso/` | contador e barra da área |
| `src/interface/painel/avisos/` | faixas, dicas, achados e cortina |
| `src/interface/painel/pedidos/` | cartão, retrato e seta |

Cada parte guarda o último valor que escreveu. Só mexe no HTML quando ele muda.

Exemplo: `src/interface/painel/mira/acoes-da-mira.ts` decide a frase embaixo da mira. "E · Vender" aparece porque a caçamba está ao alcance e há lixo na mochila.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| tempos e números dos avisos | `src/configuracao/painel/painel.ts` |
| tamanhos e cores | a pasta `src/interface/estilos/painel/` |
| textos | `src/textos/pt-BR/painel.ts` e `src/textos/pt-BR/mira.ts` |

## Cuidados
- Escrever no HTML a cada quadro derruba os quadros por segundo. Compare antes de escrever.
- Medidas usam `calc(12 * var(--u))`, e não pixels soltos. É isso que faz o tamanho da interface funcionar.
- As faixas do alto saem de uma fila só, em `src/interface/painel/avisos/faixas.ts`. Faixa nova entra nela, para não cobrir outra.
- Depois de mexer, rode `make tamanhos`: ele procura corte e sobreposição em vários tamanhos de tela.

**Dinheiro:** aparece inteiro ($1.912.450) e só é abreviado a partir de $100 milhões. **Frases com gênero** (região ou loja aberta, portão fechado) vêm prontas em `src/textos/pt-BR/`; o código não as monta.
