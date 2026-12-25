# F06 Mangueira

## O que mudou

- Todo monte ganhou uma camada de lama no desenho. A mangueira a tira de cima para baixo em 2 s no nível 1, e menos nos outros (`src/sim/jet.ts`, `src/render/light-shader.ts`).
- Monte lavado paga 20% a mais, na hora. A mira mostra "Lavar", "Lavado +20%" e, com a ferramenta de tirar, "Puxar · Lavado +20%". O quanto foi lavado fica salvo.
- Folha e garrafa soltas andam para longe a 2 m/s enquanto a água bate nelas.
- No lodo, um risco de 0,4 m. O jato para no chão, na linha da água, no monte ou na parede.
- O jato agora sai do bico da mangueira: antes nascia fora dele e sumia atrás da água.

## O que vi

1. `1-monte-sujo`: o monte de sacolas todo marrom e "Lavar" na mira.
2. `2-metade`: o jato no monte; as sacolas de cima já claras e azuladas, as de baixo ainda marrons.
3. `3-lavado`: cinza e azul até o chão, com "Lavado +20%". Ao lado, os montes que não foram lavados seguem marrons.
4. `4-garrafa-antes`: a garrafa boiando logo abaixo da mira, com duas latas adiante. Ela é pequena e só a ponta sai da água.
5. `5-garrafa-empurrada`: a garrafa foi para bem acima da mira.
6. `6-risco-no-lodo`: um risco estreito de água limpa no lodo, acabando onde o jato bate.

Medido pelas regras: 2,02 s para lavar um monte de metal; 20% do valor da mochila entrou na hora; salvo e aberto, o monte continua lavado. A garrafa andou 0,47 m em 0,4 s de botão mais o tempo de um quadro de saída.

Robô, semente 1, só limpar: 2h02m54, igual a antes.
