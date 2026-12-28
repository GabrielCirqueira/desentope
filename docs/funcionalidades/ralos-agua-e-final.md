# Ralos, água e final
A água que desce conforme a praça fica limpa, o ralo de cada área e a cena do fim.

## O que é
Cada área tem um **ralo** entupido no centro. Ele libera quando faltam até 10% das peças da área, e um brilho azul mostra onde está. De longe é um facho; a menos de 4 metros fica só um anel no chão. Abrir leva 3 segundos segurando, com qualquer ferramenta e qualquer força, em três trancos: a grade sobe, a sujeira espirra e a água desce. Soltar no meio guarda o que já foi feito. Desentupido, a grade gira, um redemoinho leva a sujeira e a água da praça desce 5 centímetros, à vista, em 6 segundos.

Com as 8 áreas prontas, o **tampão** do bueiro do meio se solta:

1. segura-se o botão por 5 segundos, a até 4 metros dele;
2. o painel some, a câmera sobe até a praça inteira caber na tela e a água escoa em 8 segundos, levando a lama que sobrou na calçada. Enquanto isso os moradores chegam, os postes acendem e os pássaros levantam voo. O "Pular" vale desde o começo;
3. a tela da praça mostra o antes e o depois, o tempo, os lixos, os raros, o dinheiro ganho e a área mais rápida, com os botões "Ir para a Feira" e "Ficar na praça".

Na praça pronta, a placa da sujeira dá lugar ao que ainda dá para fazer: lojas fechadas, consertos e pedido. Fechar o jogo no meio da cena abre a partida já no fim dela.

**Feira e Parque.** Com a última área pronta, uma cena de 8 segundos: a câmera sobe pela rua, o painel some e, na Feira, os varais das barracas se acendem um a um. Depois vem a mesma tela da praça, com "Ir para o Parque" (com o preço, se falta abrir) ou "Ver a cidade". E pula desde o começo. A cena não é salva (`src/regras/final/cena-da-regiao.ts`): fechar o jogo no meio dá no mesmo que pular.

O jogo só encerra com as **três regiões** limpas. Aí vem a festa na fonte. Com tudo consertado, aberto e plantado, é a **Cidade 100%**, com fogos e um troféu. Quem terminou sem os 100% pode continuar passeando e completar depois.

## Como funciona
- `src/regras/agua/ralos.ts` diz quando o ralo libera, e `src/regras/agua/abrir-ralo.ts` conta os três trancos. No ralo, o campo `dano` do alvo são os segundos já puxados.
- `src/regras/agua/agua.ts` calcula a altura da água e a faz descer aos poucos.
- `src/regras/final/final.ts` leva o fim por etapas: `none`, `plug`, `draining`, `done`.
- `src/desenho/agua/agua.ts`, `src/desenho/agua/reflexo.ts` e `src/desenho/agua/redemoinho.ts` desenham a água. O reflexo é borrado e não passa de 20% em nenhuma distância, para o piso limpo não parecer sujo. `src/desenho/agua/farois-dos-ralos.ts` é o brilho que chama de longe.
- `src/desenho/final/final.ts` racha o tampão. `src/desenho/final/antes-e-depois.ts` desenha a praça duas vezes para a foto.
- `src/regras/final/resumo-da-praca.ts` faz as contas da tela da praça e da placa. `src/interface/telas/progresso/resultado-da-praca.ts` é a tela.
- `src/desenho/ambiente/ceu/quadras-em-volta.ts` põe as ruas e quadras em volta, que só se veem do alto.

Exemplo: soltar o botão no meio do tampão não perde tudo. O progresso volta devagar, à metade da velocidade.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| quando o ralo libera e o tempo de abrir | `src/configuracao/lixo/tipos-de-alvo.ts` |
| o brilho, a grade e o redemoinho | `src/configuracao/agua/ralo-na-tela.ts` |
| alturas e cores da água | `src/configuracao/agua/agua-na-tela.ts` |
| tempos do tampão, da câmera e da festa | `src/configuracao/final/cena-final.ts` |

## Cuidados
- Os 10% de folga existem para um papelzinho perdido não travar ninguém. Não zere.
- `assentarCidade` roda também depois do fim, para dar os 100% a quem terminou de consertar passeando.
- A foto desenha a praça inteira duas vezes. É lenta de propósito e só acontece com o jogo parado.
