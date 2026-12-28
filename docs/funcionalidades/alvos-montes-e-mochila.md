# Alvos, montes e mochila
O que se mira, o que sai quando se puxa e onde vai parar.

**Nada escondido.** Embaixo de monte a lama tem 20% da altura e em volta de lixo solto, 10%, com 20 cm de folga. Usar uma ferramenta e não tirar nada diz o motivo no meio da tela, um só, nesta ordem: "Mochila cheia", "Precisa do …" (a ferramenta certa) ou "Limpe a lama em volta" (`src/regras/lixo/alvos/recusa-do-uso.ts`). Com a mochila cheia o lixo mirado fica acinzentado.

## O que é
Tudo que se tira do chão é um **alvo**. Há cinco tipos.

| Tipo | Como sai | Quando paga |
|---|---|---|
| solto | um clique, ou passando por cima deslizando | na caçamba |
| monte | várias puxadas; desaba em 4 levas | na caçamba |
| objeto grande | força contínua, até arrancar | na hora |
| mancha | mangueira, ou Escovão, mais devagar | na hora |
| ralo | qualquer ferramenta, quando a área está quase limpa | na hora |

O último quarto de um monte fica espalhado e se recolhe de perto. Soltos juntos viram um punhado: um clique leva todos os que cabem.

A mochila começa com 28 peças. Cheia, ela não aceita mais nada, e o Escovão empurra os soltos para a frente num rolo pequeno.

## Como funciona
1. `src/regras/lixo/alvos/mirar.ts` escolhe o alvo a cada passo. A mira precisa ficar 0,12 segundo no mesmo lugar, para não puxar algo só de passar os olhos.
2. `src/regras/lixo/usar/usar.ts` vê a ferramenta da mão e chama a regra dela.
3. `src/regras/lixo/alvos/tirar-pecas.ts` desconta a resistência e solta as peças.
4. `src/regras/lixo/mochila/mochila.ts` guarda o que cabe.
5. `src/regras/lixo/alvos/terminar-alvo.ts` cuida do fim do alvo.

No desenho, `src/desenho/lixo/alvos/escolher-forma.ts` decide como cada alvo aparece e `src/desenho/lixo/pecas/pecas-voando.ts` faz a peça voar até a mochila.

Exemplo: um saco preto com a mochila cheia não some. A mira muda de forma para avisar, e a seta aponta a caçamba mais perto.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| quanto cada tipo de alvo resiste e paga | `src/configuracao/lixo/tipos-de-alvo.ts` |
| alcance, firmeza e destaque da mira | `src/configuracao/jogador/pontos-de-uso.ts` |
| catar, punhado e o rolo da mochila cheia | `src/configuracao/lixo/soltos.ts` |
| tremor, lascas e voo das peças | `src/configuracao/lixo/sensacao-da-puxada.ts` |
| quantas peças a mochila leva | `src/configuracao/comercio/melhorias.ts` |

## Cuidados
- São centenas de alvos na tela. Eles são desenhados em grupo, por modelo. Nunca crie um objeto do Three.js por lixo.
- `src/regras/lixo/alvos/grade-de-alvos.ts` acelera a procura por perto. Quem muda um alvo de lugar tem de avisar a grade.
- Um alvo é reconhecido pelo número da posição na lista, e esse número vai para o arquivo salvo. Não reordene a lista.
