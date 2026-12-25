# F24: Os portões

## O que mudou
- No carregamento da praça (`portalHiddenItems` em `src/render/portal-view.ts`), os módulos de prédio comuns atrás dos dois portões (`x = 26, z = 0` a leste e `x = -26, z = 0` a oeste) ficam fora da malha do mapa, sem mexer em `plaza-base.json`, na luz gravada nem na colisão.
- Em cada vão entra uma passagem de 6 m de profundidade (`src/config/market-portal.ts`) com chão, paredes laterais na altura dos vizinhos (9,5 m de um lado e 12,5 m do outro), fachada com andares ao fundo (`z = 6 m`) e 3 peças da região: na feira, `stall-fruit`, `stall-pastel` e `crate-tomato`; no parque, `tree-large`, `slide` e `flower-bed` sobre `floor-grass`.
- A grade `fence-gate` passou a girar num grupo de dobradiça na extremidade (`1,92 m`), abrindo os 4 m inteiros da passagem, e os dois cones saltam `0,8 m` inclinando no ar quando a abertura é paga.

## O que vi
1. `1-feira-falta-limpar.jpg`: portão leste fechado com 4 áreas limpas, os dois cones na frente, o vão com as barracas ao fundo e o aviso "Rua da feira: limpe mais 2 áreas".
2. `2-feira-falta-dinheiro.jpg`: com 6 áreas limpas e `$13.800` de `$15.000`, mostra "Abrir: falta $1.200".
3. `3-feira-pode-abrir.jpg`: com `$20.000` e `E` segurado, o anel amarelo da mira enche acima de "[E] Segure para abrir $15.000".
4. `4-feira-abrindo.jpg`: instante da abertura com os dois cones saltando no ar, a grade girando, papel colorido voando, a faixa "RUA DA FEIRA ABERTA!" e "[E] Entrar: Rua da feira".
5. `5-feira-aberta-cenario.jpg`: grade aberta a 90 graus na dobradiça mostrando as paredes laterais, o chão, a caixa de tomates, as barracas de fruta e de pastel e a fachada azul a 6 m; andando para frente, a parede invisível da colisão segura o jogador em `x = 25,99`.
6. `6-portao-parque.jpg`: portão oeste aberto para o parque com paredes laterais, calçada e gramado, canteiro de flores, escorregador, árvore grande e a fachada verde a 6 m de profundidade, com "[E] Entrar: Parque".
