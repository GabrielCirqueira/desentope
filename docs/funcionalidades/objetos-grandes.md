# Objetos grandes
Geladeira, sofá, piano, barco: o que se arranca com o gancho e sai voando para o caminhão.

## O que é
Cada área tem de 1 a 4 objetos grandes. Eles fecham a passagem até saírem. Prende-se o gancho, anda-se para trás e o objeto treme, se solta e voa.

Arrancar paga na hora, uma vez e meia o valor das peças. Alguns fazem uma cena própria:

- a caixa-d'água derrama e lava 3 metros em volta; a piscininha lava 2;
- a máquina de bebidas solta latinhas, que se catam;
- o piano solta notas, a sinuca solta bolas e o arquivo solta papéis;
- cinco deles guardavam dinheiro: máquina de bebidas ($60), fliperama ($90), barco ($100), sinuca ($120) e piano ($150).

Na praça, nenhum objeto grande aparece três vezes.

## Como funciona
1. `src/regras/ferramentas/gancho/gancho.ts` aplica a força enquanto a pessoa recua.
2. `src/regras/objetos-grandes/objetos-grandes.ts` desconta e, no fim, avisa com `grandeSolto`.
3. `src/regras/objetos-grandes/grandes-no-caminho.ts` libera a passagem.
4. `src/desenho/objetos-grandes/objeto-grande.ts` faz tremer e voar. `src/desenho/objetos-grandes/antes-de-voar.ts` cuida do que acontece ainda no lugar.
5. As peças que saltam vêm de `src/desenho/objetos-grandes/notas-do-piano.ts`, `src/desenho/objetos-grandes/bolas-da-sinuca.ts`, `src/desenho/objetos-grandes/papeis-do-arquivo.ts` e `src/desenho/objetos-grandes/moedas-que-saltam.ts`.

As latinhas da máquina já existem desde o começo, escondidas no fim da lista de alvos, para a conta da área não mudar no meio do jogo: `src/regras/objetos-grandes/latinhas-da-maquina.ts`.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| o dinheiro guardado e o que derrama | `src/configuracao/lixo/tipos-de-alvo.ts` |
| a cena de cada objeto | `src/configuracao/objetos-grandes/espetaculo.ts` |
| as moedas no ar | `src/configuracao/objetos-grandes/moedas-que-saltam.ts` |
| quantos há em cada área | `src/configuracao/lixo/areas-da-praca.ts` |

## Cuidados
- `src/desenho/objetos-grandes/peca-provisoria.ts` é uma peça só, dividida por todas as cenas de propósito. Não faça uma cópia para cada uma.
- A troca de repetidos acontece depois do sorteio, em `src/regras/objetos-grandes/troca-de-repetidos.ts`, para não mudar a ordem dele.
- Objeto novo que barra o caminho precisa ter um lado aonde a pessoa chegue.
