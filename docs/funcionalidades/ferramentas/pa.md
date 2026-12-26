# Pá
Encher, sentir o ponto e jogar: a ferramenta da lama e do concreto.

## O que é
Segurar o botão enche a pá em 0,7 segundo. Uma barrinha ao lado da mira mostra a carga, com uma faixa clara.

| Quando se solta | Quanto rende |
|---|---|
| na faixa clara, entre 70% e 88% da carga | o dobro |
| fora dela | metade |
| sem soltar: ela joga sozinha no fim | o normal |

Encher leva sempre 0,7 segundo. A melhoria de Velocidade não encurta esse tempo: ela aumenta o que sai em cada jogada, como no machado e na marreta.

| Nível | O que muda |
|---|---|
| 5 | a faixa clara fica mais larga, 7% para cada lado |
| 10 | cheia, derruba pelo menos um quarto do monte |
| 15 | na faixa certa, joga direto na caçamba que estiver na mira, a até 8 metros |
| 20 | cheia, derruba pelo menos metade do monte |

## Como funciona
1. `src/regras/ferramentas/pa/pa.ts` enche, compara a carga com a faixa e joga.
2. O resultado sai no acontecimento `paJogada`, com `good`, `miss` ou `auto`.
3. `src/interface/painel/mira/barrinha-da-pa.ts` desenha a barrinha.
4. `src/desenho/ferramentas/pa/pa.ts` mergulha a pá, faz o torrão crescer e o joga por cima do ombro.

Exemplo: com a pá no nível 15, encher diante da lama e virar para a caçamba vende sem andar até ela.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| o tempo, a faixa clara e os multiplicadores | `src/configuracao/ferramentas/comum/ferramentas.ts` |
| o que cada nível faz | `src/configuracao/ferramentas/pa/niveis-da-pa.ts` |
| o movimento e o torrão | `src/configuracao/ferramentas/pa/pa-na-tela.ts` |

## Cuidados
- Carregada, a pá continua agindo mesmo sem alvo na mira, porque a pessoa pode estar virando para a caçamba. `src/regras/partida/passo.ts` trata isso à parte.
- A faixa clara do painel lê o mesmo número da regra. Não escreva a largura dela no estilo.
