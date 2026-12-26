# Som e música
O que se ouve ao tirar, vender e andar, e a praça que ganha voz conforme fica limpa.

## O que é
- **Efeitos:** cada material tem o próprio som. Várias gravações se revezam e o tom varia um pouco, para não cansar.
- **Escovão:** o atrito no piso, a lama empurrada (mais forte no lodo espesso), o chiado curto no chão limpo, o motor da máquina do nível 9 em diante, o torrão que se solta e a nota que sobe a cada bloco. Tudo sai do que está acontecendo, sem a pessoa escolher nada.
- **Ambiente:** a praça começa abafada, só com vento e cidade. Cada área limpa traz um som: folhas, pássaros, cachorro, bicicleta, sino.
- **Música:** muda conforme o momento e troca no compasso, sem corte. São sete faixas calmas a 96 batidas por minuto (compasso de 2,5 s); a do coreto e da festa é a antiga, com compasso de 2 s. A cada 4 minutos há 75 segundos só com o som do lugar.
- **Fanfarras:** área limpa, raro, conquista. Uma por vez, em fila, com a música mais baixa.

Há quatro volumes nas opções: geral, limpeza e lixo, som da praça e música.

## Como funciona
1. As regras avisam: `pecaTirada`, `vendido`.
2. `src/som/reacoes/reacoes.ts` escolhe o som. O que depende da ferramenta está em `src/som/reacoes/reagir-a-ferramentas.ts`; o da cidade, em `src/som/reacoes/reacoes-da-cidade.ts`.
3. `src/som/motor/motor-de-som.ts` toca, sorteando a gravação com `src/som/motor/variacao.ts`.
4. `src/som/motor/vozes-e-canais.ts` mistura até 24 sons. Lotou, sai o menos importante.
5. `src/som/lugar/som-do-lugar.ts` cuida do fundo, `src/som/lugar/passos.ts` dos passos e `src/som/lugar/natureza.ts` do que a praça ganha.
6. `src/som/lugar/escovao.ts` cuida das camadas de limpar: até três contínuos (atrito, lama e motor) e os toques curtos, com no máximo quatro vozes juntas.
7. `src/som/musica/musica.ts` toca as faixas; `src/som/musica/volta-da-musica.ts` amacia a emenda e acha o ponto em que cada uma entra.

Exemplo: vendendo, cada material cai na caçamba com o som dele e uma moeda mais aguda que a anterior. No fim a tampa bate, e a carga cheia toca um fecho próprio.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| arquivo e volume de um som | `src/configuracao/som/sons.ts` |
| quando e com que força cada camada do Escovão toca | `src/configuracao/som/escovao.ts` |
| volumes gerais, tom, fila e vozes | `src/configuracao/som/volumes-e-canais.ts` |
| o que cada área traz | `src/configuracao/som/natureza.ts` |
| as faixas | `src/configuracao/som/musicas.ts` |

## Cuidados
- O navegador só libera o som depois de um clique ou tecla. É para isso que serve a tela de abertura.
- `src/som/reacoes/som-de-cada-evento.ts` obriga todo acontecimento a dizer o que toca, mesmo que seja nada. Acontecimento novo sem linha ali reprova.
- Os arquivos ficam em `public/audio/`. O limite de tamanho é conferido por `make audio`.
- As músicas antigas (`.wav`, `feira.ogg`, `parque.ogg`) ficam guardadas e fora da versão final.
- Para um som novo, siga `docs/guias/colocar-um-som.md`.
