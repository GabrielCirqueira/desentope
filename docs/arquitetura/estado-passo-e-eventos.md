# O estado, o passo e os acontecimentos
O miolo do jogo: um objeto com tudo que está acontecendo, uma função que o faz andar e uma lista do que mudou.

## O que é
A partida inteira cabe num objeto só, o **estado**: onde a pessoa está, quanto dinheiro tem, quanto lodo resta, quais lojas abriram. Sessenta vezes por segundo, a função `passo` recebe o que a pessoa pediu (as **ações**), muda o estado e devolve o que aconteceu (os **acontecimentos**).

O desenho, o painel e o som nunca mudam o estado. Eles leem e reagem.

## Como funciona
| Arquivo | O que tem |
|---|---|
| `src/regras/partida/estado.ts` | a lista das partes do estado; cada assunto declara a sua na própria pasta |
| `src/regras/partida/estado-inicial.ts` | a partida nova |
| `src/regras/partida/acoes.ts` | tudo que a pessoa pode pedir: `usar`, `andar`, `vender`, `comprarMelhoria` |
| `src/regras/partida/passo.ts` | o que acontece a cada passo, na ordem |
| `src/regras/partida/comandos.ts` | as ações de um clique só: vender, comprar, trocar, passar o portão |
| `src/regras/partida/eventos.ts` | tudo que o jogo avisa: `pecaTirada`, `areaLimpa`, `vendido` |
| `src/regras/partida/progresso.ts` | quanto falta limpar |
| `src/regras/partida/sorteio.ts` | o sorteio com semente: a mesma semente dá a mesma praça |
| `src/regras/partida/partida-salva.ts` | o que do estado vai para o arquivo |

**Um exemplo: tirar uma folha.**

1. A pessoa segura o botão. A entrada cria a ação `{ type: 'usar' }`.
2. `passo` descobre o que está na mira e chama a regra da ferramenta que está na mão.
3. A regra tira a peça, põe na mochila e acrescenta `{ type: 'pecaTirada', ... }` à lista.
4. O desenho vê o acontecimento e faz a folha voar. O som toca. O painel atualiza a mochila.

O passo tem sempre o mesmo tamanho, 1/60 de segundo, definido em `src/configuracao/partida/passo-fixo.ts`. Assim o jogo dá o mesmo resultado num computador rápido e num lento.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| criar um pedido novo da pessoa ao jogo | `src/regras/partida/acoes.ts` e `src/regras/partida/comandos.ts` |
| avisar algo novo ao desenho ou ao som | `src/regras/partida/eventos.ts` |
| guardar algo novo na partida | o arquivo de estado do assunto, e depois `docs/arquitetura/arquivo-salvo.md` |
| fazer algo a cada passo | uma função na pasta do assunto, chamada em `src/regras/partida/passo.ts` |

## Cuidados
- **A ordem das linhas de `passo` faz parte das regras.** Trocar duas de lugar muda o jogo.
- `regras` não conhece Three.js, HTML, relógio nem `Math.random()`. Tempo e sorteio chegam por parâmetro, e é por isso que uma partida pode ser repetida igual.
- A lista de acontecimentos é a mesma a cada passo: ela é esvaziada, não recriada. Quem quiser guardar um acontecimento precisa copiá-lo.
- O nome do campo `type` e os códigos de material e ferramenta (`leaves`, `hook`) ficam em inglês. Veja `docs/arquitetura/codigos-em-ingles.md`.
