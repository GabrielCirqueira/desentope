# F25: A feira com cara de feira

## O que mudou
- Lodo da feira mais escuro e arroxeado (`SLUDGE_TINT.market = [0.82, 0.54, 2.65]`) e contador `getDirtLeft` respeitando `totalDirt = 800.000` da feira e do parque.
- Alvos próprios da feira (`src/config/market-areas.ts` e `src/sim/placement.ts`): cada uma das 6 áreas sorteia 70% do material principal e 30% do segundo, usando exclusivamente os 8 soltos da feira (`fruit-net`, `banana-peel`, `apple-core`, `fish-bone`, `egg-carton`, `cardboard-box`, `crate-broken` e `milk-carton`) e os montes `wood-pallets`, `bottles-crates` e `bags-long`.
- Água da feira ligada ao espelho d'água (`44 x 36 m`), descendo um degrau a cada um dos 6 ralos abertos (`0,45 m` até `0 m`), e partículas/peças voando e manchas (`dirtScale`) lendo o material e os dados reais da região.
- Uma `rares/old-coin` escondida por área na feira (6) e no parque (6) em `src/sim/region-coins.ts`, pagando 90 segundos do ganho da pessoa e guardada em `revival.coinsFound` por região.

## O que vi
1. `1-praca-angulo.jpg`: praça suja com `1.000.000` de sujeira, lodo marrom e montes de sacos redondos.
2. `2-feira-mesmo-angulo.jpg`: feira suja do mesmo ponto e ângulo, com `800.000` de sujeira, lodo escuro arroxeado, paletes (`wood-pallets`), engradados de garrafas (`bottles-crates`), sacos compridos (`bags-long`) e proporção 70% / 30% por área (`26/5`, `60/23`, `38/25`, `31/15`, `53/32`, `78/34`).
3. `3-soltos-de-perto.jpg`: os 8 soltos próprios da feira nítidos na calçada: rede de laranjas, casca de banana, miolo de maçã, espinha de peixe, caixa de papelão, caixote quebrado, caixa de ovos e caixa de leite.
4. `4-agua-cheia.jpg`: feira com 0 ralos abertos e água em `0,45 m`, cobrindo a base dos paletes e engradados até perto do topo da calçada.
5. `5-agua-baixa.jpg`: mesmo enquadramento com 4 de 6 ralos abertos e água em `0,15 m` (`30 cm` mais baixa), descobrindo 4 ripas do palete, a base dos engradados e a faixa molhada na mureta.
6. `6-moeda-antiga.jpg`: `old-coin` dourada girando com brilho sobre o monte aberto da área 0 da feira; ao clicar pagou `$1.077` (90 s a `$12/s`) e marcou `coinsFound[0] = true` (6 áreas também confirmadas no parque).
7. `7-area-limpa.jpg`: feira com áreas limpas e secas (`0` de sujeira restante), piso claro de tijolo e pedra sem lodo nem água.
