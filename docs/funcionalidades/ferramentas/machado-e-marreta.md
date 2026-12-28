# Machado e marreta
As ferramentas de golpe: sobem, descem e quebram. São opcionais, para quem quer ir mais depressa.

## O que é
| | Machado | Marreta |
|---|---|---|
| tira | madeira | concreto |
| um golpe leva | 0,45 segundo | 0,6 segundo subindo e 0,15 descendo |
| rende, contra uma puxada comum no mesmo tempo | 4,6 vezes | 4,8 vezes |
| preço | $3.000 | $6.000 |

O machado dá um golpe inteiro por clique, e repete enquanto se segura. A marreta sobe enquanto se segura e, no alto, bate sozinha e recomeça. Soltar antes também bate: quanto mais alto subiu, mais forte.

No ponto mais alto a borda da marreta acende. Ao bater, a ferramenta para por 0,05 segundo e levanta pó. Clicar no fim de um golpe já pede o seguinte.

Cada nível da marreta rende 26% mais que o anterior, e cada nível do machado, 16% (do 8 ao 15, em que a parte do monte é que manda, cerca de 10%). Só para de crescer quando um golpe já leva o monte inteiro. O primeiro golpe depois de comprar um nível da marreta aparece maior, uma vez.

A peça só sai quando a ferramenta encosta, não quando se clica. Antes de quebrar, ela mostra rachaduras. Os pedaços voam para os lados e para longe: nenhum chega a menos de 1,2 metro dos olhos nem ocupa mais de 15% da altura da tela (`src/desenho/ferramentas/golpe/longe-da-camera.ts`).

| Nível | Machado | Marreta |
|---|---|---|
| 3 | | o chão racha em volta |
| 5 | | o monte mais próximo, até 4 metros, solta 1 peça por golpe; 2 no nível 7 e 3 no 9 |
| 7 | | uma onda de poeira corre em volta |
| 9 | | um monte com até 60 peças cai em um golpe |
| 8 | cada golpe derruba metade do monte | |
| 10 | | abre no chão uma rachadura de 4 metros para a frente |
| 15 | o golpe derruba o monte inteiro | a batida abala os vizinhos, com metade da força |

## Como funciona
1. `src/regras/lixo/usar/usar-golpe.ts` recebe o botão.
2. `src/regras/ferramentas/golpe/golpe.ts` conta o tempo de subir e descer, e diz o instante em que encosta.
3. `src/regras/ferramentas/comum/niveis-altos.ts` faz o abalo e a rachadura.
4. `src/desenho/ferramentas/golpe/pose-do-golpe.ts` põe o braço em cada momento.
5. `src/desenho/ferramentas/golpe/abalo-no-chao.ts` desenha os riscos e a onda de poeira.
6. `src/desenho/ferramentas/golpe/peca-que-quebra.ts` junta três trabalhos: mostrar a peça, riscar (`src/desenho/ferramentas/golpe/rachaduras.ts`) e partir (`src/desenho/ferramentas/golpe/cortar-em-pedacos.ts`).

Exemplo: soltar a marreta na metade da subida ainda bate, com metade da força.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| tempo do golpe e rendimento | `src/configuracao/ferramentas/comum/ferramentas.ts` |
| os níveis altos | `src/configuracao/ferramentas/golpe/niveis-do-machado.ts` e `src/configuracao/ferramentas/golpe/niveis-da-marreta.ts` |
| a pose e a rachadura na tela | `src/configuracao/ferramentas/golpe/golpe-na-tela.ts` |

## Cuidados
- O desenho e o som esperam o acontecimento `golpeAcertou`. Não toque o som no clique.
- O fio do machado precisa ficar virado para o alvo. Trocou o modelo, olhe o golpe na tela.
- Na partida nova só o machado tira madeira e só a marreta tira concreto; na antiga, o gancho e a pá também tiram. Toda área precisa dar para terminar com o que já está liberado (`testes/regras/ferramentas/liberacao.test.ts`).
