# Pedidos e novidades
O que os moradores pedem e como o jogo se apresenta nos primeiros minutos.

## O que é
**Pedidos.** De tempos em tempos um morador mostra um "!". O cartão das missões diz o que ele quer, e **o pedido já vale desde esse momento**. Conversar é opcional: a 2,5 metros, E mostra a fala, aumenta o prêmio em 10% e, no pedido com prazo, começa a contagem. Cumprido longe, o prêmio cai na hora, com o rosto de quem pediu no aviso. Para recusar há um botão no caderno. São 20: dez na praça, cinco na feira e cinco no parque. Cumprido, paga o que a pessoa ganharia em 75 segundos no ritmo dela, no mínimo $25 e no máximo 1 mochila cheia do material que ela está tirando (a conversa soma os 10% por cima). Um deles paga o dobro se for feito em 90 segundos.

O primeiro vem aos 5 minutos, de alguém que está a até 15 metros. Depois, a cada 3 a 5 minutos.

**Novidades.** Nos primeiros 15 minutos o jogo apresenta uma coisa por vez, com pelo menos 1 minuto de folga: limpar, vender, rastelo, Dona Cida, pedido, conserto, pegador (quando libera), área pronta, loja e pá (quando libera). Na partida antiga, o gancho vem antes da área, sem o pegador e a pá.

Nada pede o que ainda não liberou. Na praça da partida nova não há mancha, e o pedido da parede vira limpar lama (`naFase` na tabela).

## Como funciona
1. `src/regras/pedidos/pedidos.ts` escolhe quem pede e o quê, só entre o que é possível agora.
2. `src/regras/pedidos/metas-dos-pedidos.ts` diz o que cada tipo exige e o que ele marca no mundo.
3. `src/regras/pedidos/andamento-do-pedido.ts` conta o que já foi feito.
4. `src/interface/painel/pedidos/cartao-do-pedido.ts` mostra a fala, e `src/interface/painel/pedidos/seta-do-pedido.ts` aponta o lugar.
5. `src/desenho/pedidos/marcas-no-mundo.ts` desenha o "!" e o contorno no chão.
6. `src/regras/pedidos/novidades.ts` anda na fila das novidades, e `src/regras/pedidos/dicas.ts` escolhe a frase. As que pedem a tecla E (pedido, loja e conserto) só aparecem ao alcance dela.

Exemplo: "limpar a porta da padaria" marca sempre a padaria. Se a porta já está limpa, alguém passa com o pé sujo de barro: ficam 12 pegadas, um aviso diz quem foi, e o Escovão ou o jato da mangueira as tira. O mesmo vale para o trecho de calçada quando não há mais lama.

**Pedido de limpar.** A linha amarela contorna só o que falta e some conforme se limpa. A mesma conta (`src/regras/pedidos/falta-no-pedido.ts`) desenha a linha e decide o fim. Lama atrás das fachadas, onde ninguém chega, não conta.

O cartão diz com o que se faz: "limpar a porta da padaria, com o Escovão". Quem escolhe é `src/regras/pedidos/com-que-ferramenta.ts`.

De longe, o cartão diz quem chama, o que quer, quanto paga e a distância. Há um chamado por vez: sem começar em 4 minutos, com a pessoa longe de quem pede e do lugar, ele dá lugar a outro, e o mesmo só volta 8 minutos depois de feito.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| as pegadas de barro e o contorno | `src/configuracao/pedidos/sujeira-fresca.ts` |
| a lista, o prêmio e o intervalo | `src/configuracao/pedidos/pedidos.ts` |
| a ordem e a hora das novidades | `src/configuracao/pedidos/novidades.ts` |
| as falas | `src/textos/pt-BR/moradores-e-pedidos.ts` |

## Cuidados
- Não há sorteio: a escolha gira com o tempo, para a mesma partida se repetir igual.
- O arquivo salvo guarda a **posição** do pedido na lista. Pedido novo entra no fim.
- Conferir se um pedido é possível custa caro. A busca por chão sujo olha uma casa a cada oito, e só tenta de novo depois de 5 segundos.
- Para um pedido novo, siga `docs/guias/criar-um-pedido.md`.
