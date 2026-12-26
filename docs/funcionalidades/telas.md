# Telas
Abertura, menu, pausa, opções, mapa, barraca, progresso e final.

## O que é
| Tela | De onde se chega |
|---|---|
| Abertura | ao abrir o jogo |
| Menu | da abertura, da pausa e do final |
| Pausa | Esc durante o jogo |
| Opções, Como jogar, Progresso | do menu e da pausa |
| Nova faxina, Créditos | do menu |
| Barraca | E diante dela |
| Mapa da cidade | M |
| Cidade limpa | no fim das três regiões |

Todas funcionam com mouse, teclado e controle.

## Como funciona
1. `src/aplicacao/abertura/caminhos-entre-telas.ts` tem a tabela de quais telas levam a quais. O que não está ali é proibido.
2. `src/aplicacao/abertura/criar-telas.ts` cria cada uma e diz o que os botões fazem.
3. `src/aplicacao/abertura/mostrar-telas.ts` mostra a da vez, com os dados do momento.
4. `src/interface/telas/comum/andar-sem-mouse.ts` cuida do foco, das abas e do Esc.
5. As peças repetidas estão em `src/interface/pecas/`: escrever no HTML, formatar dinheiro, desenhar tecla.

Exemplo: Opções aberta na pausa volta para a pausa; aberta no menu, volta para o menu. A tela de origem fica guardada.

Todo texto vem de `src/textos/`: `t('screen.back')` devolve "Voltar". Cada assunto tem um arquivo em `src/textos/pt-BR/`, e `src/textos/pt-BR.ts` só junta.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| um texto | `src/textos/pt-BR/`, no arquivo do assunto |
| uma opção | `src/configuracao/partida/opcoes.ts` e `src/interface/telas/menu/opcoes.ts` |
| os passos de Como jogar | `src/interface/telas/menu/como-jogar.ts` e `src/textos/pt-BR/ajuda.ts` |
| o desenho do mapa | `src/interface/telas/mapa/desenho-do-mapa.ts` |

## Cuidados
- Chave de texto fica em inglês e às vezes é montada no código, como `` `rare.${id}` ``. Procure antes de apagar uma que parece sem uso.
- O desenho aprovado de cada tela está em `art/design/`. `make comparar` põe os dois lado a lado.
- Para uma tela nova, siga `docs/guias/criar-uma-tela.md`.
