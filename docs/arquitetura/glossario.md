# Glossário
As palavras do jogo e do código, em linguagem comum. A mesma coisa tem sempre o mesmo nome.

## O jogo
| Palavra | O que é |
|---|---|
| lodo | a lama que cobre o chão; sai com o Escovão e paga na hora |
| Escovão | a ferramenta de chão, que cresce com a melhoria Tamanho |
| tira | a faixa de chão que o Escovão limpa de uma vez |
| solto | uma peça de lixo sozinha no chão |
| monte | muitas peças juntas, que saem uma a uma |
| objeto grande | geladeira, sofá, piano: sai inteiro, com o gancho |
| mancha | sujeira que só a mangueira tira |
| ralo | a saída de água de cada área |
| tampão | o que entope o bueiro do meio, no final |
| alvo | qualquer coisa que se pode tirar: solto, monte, grande, mancha ou ralo |
| peça | a unidade de lixo; é ela que ocupa lugar na mochila |
| punhado | quantas peças saem de uma vez |
| área | um pedaço da região, com um material próprio |
| região | a praça, a feira ou o parque |
| raro | um objeto escondido, que vai para a prateleira |
| "Sem parar" | o bônus de limpar sem interromper |
| marco | os níveis 5, 10, 15 e 20 de uma ferramenta, que mudam o uso |
| conserto | arrumar um móvel quebrado |
| reabertura | tudo o que traz a cidade de volta: consertos, lojas, moradores, pedidos |
| aluguel | o que loja e barraca abertas juntam com o tempo |
| barraca | a de ferramentas, na praça, ou uma das que se montam na feira |
| adubo | o que paga as plantas do parque |

## O código
| Palavra | O que é |
|---|---|
| estado | tudo que a partida sabe agora |
| passo | uma volta das regras; são 60 por segundo |
| quadro | uma imagem na tela |
| ação | o que a pessoa quer fazer: `usar`, `vender` |
| acontecimento ou evento | o que as regras avisam que aconteceu: `vendido` |
| semente | o número de onde sai todo o sorteio de uma partida |
| reserva | peças criadas no começo e reaproveitadas, para não engasgar |
| instância | uma cópia barata de um modelo; centenas saem num desenho só |
| encaixe | ponto vazio dentro de um modelo, que diz onde encostar ou pendurar |
| luz gravada | a sombra calculada antes, por `make luz` |
| sombreador | o programa que pinta na placa de vídeo |
| painel | o que aparece na tela jogando |
| faixa | o aviso grande no alto |
| palco | o jeito de montar uma cena para fotografar |
| robô | o jogador automático, que mede o ritmo |

## Palavras que se confundem
| Não use | Use | Por quê |
|---|---|---|
| camada, para lixo | área | camada era o jogo antigo; hoje é pasta do código |
| lama, para o chão | lodo | lama é um material, de juntar com a pá |
| direção, para pasta | pasta | direção é para onde se olha |

## Inglês e português
Código em português, sem acento. O que ainda está em inglês é código gravado em arquivo: a lista está em `docs/arquitetura/codigos-em-ingles.md`.

A tradução de cada palavra está em `docs/referencia/glossario.csv`. Palavra nova entra lá primeiro. Quem confere é `npm run arrumado`.
