# Progresso do Roadmap — Lote 10 (Rua da feira e parque)

> Detalhamento dos tópicos 181 ao 200.

---

### ⏳ Tópico 181 — Fechar o lote 9 e guardar o ponto de volta
- **Status**: Feito, falta ver (números e ponto de volta guardados; telas do lote 9 não comparadas com as fotos)
- **Data**: 24/12/2026
- **Implementação**: Pacote do lote 10 extraído: `art/design/` (telas, fotos e mapas), `public/layouts/region-{market,park}.json`, 6 retratos e `docs/roadmaps/lote-10.md`. O ROADMAP.md do lote 9 foi para `docs/roadmaps/lote-9.md` e o do lote 10 ocupa o lugar dele. Tag `antes-do-lote-10`. Números de hoje em `numeros-antes-lote-10.md`.
- **Verificação**: `make check` passa. Números: `make medir` nos 3 níveis e o robô em 4 partidas, ambos já registrados antes.
- **Diferente do plano**: O lote 9 **não foi fechado**: ficaram em aberto o 165 a 168, 172 a 176, 178 a 180 do lote 9. Não comparei as telas do lote 9 com as fotos de `art/design/fotos/` (olhei só o texto de `LEIA-PRACA.md`). Memória e tempo de abertura não foram medidos. Corrigi só uma frase do roadmap do lote 9 (cartão de fala à esquerda).
- **Pendente**: Comparar as telas do lote 9 com as fotos e fechar as pendências do lote 9.
- **Arquivos**: `ROADMAP.md`, `docs/roadmaps/{lote-9,lote-10}.md`, `docs/progresso/update_roadmap.py`, `art/design/`, `public/layouts/`, `public/icons/3d/portraits/`, `docs/progresso/relatorios/numeros-antes-lote-10.md`
- **Commits**: ver `git log` ("docs: abre o lote 10 e guarda o ponto de volta (181)")

### ⏳ Tópico 182 — Regiões nas regras
- **Status**: Feito em parte (a tabela das regiões e a regra de abertura; o estado por região ainda não foi separado)
- **Data**: 24/12/2026
- **Implementação**: `config/regions.ts` guarda as 3 regiões (praça, rua da feira, parque), com número de áreas, sujeira e a regra de abertura (4 áreas da praça e $6.000; 3 da feira e $24.000). `sim/regions.ts` diz em que região a pessoa está e quando as outras abrem. O estado ganhou `region` (sempre a praça por enquanto) e `regionProgress`.
- **Verificação**: `make check` passa. O robô repetiu a partida do 181 com o mesmo resultado, semente 1: só limpando 2h02m57 e fazendo tudo 2h15m10, iguais ao antes.
- **Diferente do plano**: Não separei o estado da pessoa do estado da região (a região atual segue nos campos de sempre, ver `DECISOES.md`), as regiões novas ainda não têm lodo, alvos nem áreas, nada guarda a região parada comprimida e o arquivo salvo não leva a região. O número grande da tela segue sendo o da praça.
- **Pendente**: Guardar e trocar o estado de cada região, salvar a região e criar o estado das duas novas.
- **Arquivos**: `src/config/regions.ts`, `src/sim/{regions,state}.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: as três regiões nas regras (182, em parte)")

### ⏳ Tópico 183 — Mapas, colisão e luz das regiões
- **Status**: Feito em parte (os dois mapas entram e são lidos; falta a luz gravada, a colisão e a foto)
- **Data**: 24/12/2026
- **Implementação**: Os mapas `region-market.json` e `region-park.json` foram para `src/config/layouts/` e são lidos por `parseRegionLayout`: 394 e 436 peças, portão, 8 barracas e 19 lugares vazios (10 árvores, 8 canteiros e 1 balanço), todos os modelos já registrados.
- **Verificação**: `make check` passa e a leitura dos dois mapas pelo `vite-node` deu os números acima.
- **Diferente do plano**: Não rodei o processo da praça sobre eles: sem blocos de 14 m, sem sombra gravada (`make luz`), sem mapa de colisão, sem conferir se ninguém fica preso nem se toda área é alcançável. Também não fiz a foto do alto para comparar com `art/design/mapas/`.
- **Pendente**: `make luz` e colisão para as duas regiões, foto do alto e robô andando por todas as áreas.
- **Arquivos**: `src/config/regions.ts`, `src/config/layouts/region-{market,park}.json`
- **Commits**: ver `git log` ("feat: os mapas da feira e do parque entram (183, em parte)")

### ⏳ Tópico 184 — Trocar de região
- **Status**: Feito, falta ver (passos 1 a 4; o 5 depende do 185)
- **Data**: 24/12/2026
- **Implementação**: Passo 1: áreas, lodo, chão, consertos e lojas são dados de cada região (`sim/region-data.ts`). Passo 2: luz gravada da feira e do parque (`art/bake_light.py market|park`). Passo 3: o mapa de uma região de fora se monta e se solta inteiro (`render/region-view.ts`); a praça fica num grupo escondido (`render/region-host.ts`) e a sombra do chão troca junto. Passo 4: a pessoa aparece no portão da região (`REGION_ENTRY`), a cortina espera o que a região pede, e o arquivo salvo leva a região atual e as guardadas (versão 11; partida antiga abre na praça). `scripts/regioes.ts` e `scripts/regioes-regras.ts` conferem tudo.
- **Verificação**: `make check` passa. `scripts/regioes-regras.ts`: praça → feira → praça devolve áreas, alvos, lodo e consertos idênticos; salvar na feira e reabrir volta na feira, no mesmo ponto; partida antiga abre na praça; 6000 passos nas três regiões sem sair do chão (andou 477, 589 e 589 m). `scripts/regioes.ts` na RX 7600: troca de 0,42 a 0,50 s (limite 1,5 s); 50 trocas com o coletor de lixo forçado: geometrias 362 = 362, texturas 17 = 17, heap 67,2 → 67,7 MB (limite +2 MB); 0 erros. Foto da feira e do parque em `docs/progresso/fotos/lote10-184/`. `make medir`: normal 3,9 ms contra 5,0 antes (1%: 5,9 contra 8,0).
- **Diferente do plano**: A praça não solta a memória ao sair: fica escondida (decisão em DECISOES). Feira e parque ainda não têm lodo, alvos nem alagamento (186 e 191). Passo 5 (baixar os modelos a 15 m do portão) não foi feito: a praça só ganha portões no 185; hoje o carregamento acontece atrás da cortina e levou menos de 0,5 s. A luz gravada da feira e do parque só tem o cenário: as árvores e os brinquedos dos `slots` entram nos tópicos 186 e 191.
- **Pendente**: 
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: desenho por região, troca com cortina e salvamento de regiões (184, passos 3 e 4)")
- **Passo 5, baixar a outra região perto do portão (25/12/2026)**: a 15 m do portão de uma região aberta, o jogo já baixa os modelos dela, uma vez (`createGatePreload` em `app/session.ts`, `PORTAL.preloadMeters` em `config/regions.ts`). `make check` passa. Não medi o tempo da troca com e sem isso nem vi no Chrome, então não sei quanto ganha dos 1,5 s da meta.

### ⏳ Tópico 185 — O portão e o mapa da cidade
- **Status**: Feito, falta ver (portão, textos, abrir pagando e mapa; faltam os vãos nos prédios e o papel colorido)
- **Data**: 24/12/2026
- **Implementação**: Dois portões na praça, a leste (feira) e a oeste (parque): grade `fence-gate` e dois cones (`render/portal-view.ts`, dados em `PLAZA_PORTALS`). A 3 m, a mira diz uma de quatro coisas: "{região}: limpe mais N áreas", "Abrir: falta $X", "Segure para abrir $X" e "Entrar: {região}". Segurar o E paga a abertura uma vez (`state.regionsOpen`, salvo no arquivo); depois o E entra, atrás da cortina. A grade abre girando e os cones saltam, e sai a faixa "RUA DA FEIRA ABERTA!". M abre o mapa da cidade com as três regiões e "Ir para lá", que vale de qualquer lugar; "Ver as áreas" abre o Progresso. A volta é pelo portão da região.
- **Verificação**: `make check` passa. `scripts/regioes-regras.ts` segue TUDO OK. `scripts/portao.ts` na RX 7600, 0 erros: fotos das 4 situações em `docs/progresso/fotos/lote10-185/` (falta limpar, falta dinheiro, pode abrir, aberta), do parque fechado e do mapa. Vi a de falta limpar, a de pode abrir e o mapa.
- **Diferente do plano**: O arquivo salvo ganhou `regionsOpen` (sem subir a versão: ausente vale como nenhuma aberta).
- **Pendente**: O vão entre os prédios não foi aberto: a grade está na calçada, diante de uma fachada, porque mexer no mapa pede rodar `art/layout.py` e refazer a luz da praça. Faltam o cenário curto da região atrás da grade e o papel colorido ao abrir. Não vi as fotos 2, 4 e 5. A volta da feira ao portão não tem desenho de grade na região de fora.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: portões da praça, abrir pagando e mapa da cidade (185)")
- **Papel colorido no portão (25/12/2026)**: ao abrir a feira ou o parque, o papel colorido da festa cai sobre o portão que abriu (`react` em `render/plaza-life.ts`). `make check` passa. Não vi na tela.

### ⏳ Tópico 186 — A feira suja
- **Status**: Feito, falta ver (robô limpa a feira; faltam os soltos próprios, a moeda antiga e a água)
- **Data**: 24/12/2026
- **Implementação**: A feira tem 6 áreas com material principal e segundo (`config/market-areas.ts`), cada uma com 6 a 8 montes, 4 objetos grandes, 5 a 8 manchas, soltos e 1 ralo; 30% dos modelos vêm do segundo material. O sorteio dos alvos recebe os dados da região (`sim/placement.ts`, `placement-spots.ts`) e a praça sorteia exatamente como antes (hash de 4 sementes igual). A região nasce com alvos, áreas e lodo (`createSlot`). O lodo da feira é roxo e escuro (`SLUDGE_TINT`). Caçamba, barraca e prateleira passaram a ser dados de cada região (`RegionData.stations`): a feira vende e compra nas dela, e a seta da caçamba aponta para a mais próxima. O contador de sujeira é da região em que se está. O robô ganhou `playMarket` e anda e vende na feira.
- **Verificação**: `make check` passa. A praça segue idêntica: o robô dá 2h02m57 (só limpa) e 2h15m10 (faz tudo). `playMarket` (semente 1, praça limpa e feira aberta, melhorias do zero): as 6 áreas ficam prontas em 4m45, 32m10, 41m49, 46m15, 59m24 e 1h31m22; maior espera 13m44; 37 compras. `scripts/regioes-regras.ts` TUDO OK (a feira nasce com 6 áreas). Foto da feira na RX 7600 em `docs/progresso/fotos/lote10-186/`: lodo roxo, sofás, caixas e entulho, 0 erros.
- **Diferente do plano**: O arquivo salvo da feira guarda a lista de alvos inteira; a versão do arquivo não mudou.
- **Pendente**: Não entraram os soltos próprios da feira (`fruit-net`, `fish-bone`...), os montes `wood-pallets`, `bottles-crates` e `bags-long` e a moeda antiga de cada área. A água não baixa na feira e a dica "Arrancar o tampão" ainda aparece. O robô da feira começa com as melhorias do zero, então 1h31 é um teto; o ritmo real fica para o 197. A área 2 (27 min) e a 6 (32 min) são bem mais longas que as outras: calibrar. Não tirei a foto da praça ao lado para comparar.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: o robô limpa a feira inteira e a feira vende nas caçambas dela (186)")
- **Dica do tampão (25/12/2026)**: "Arrancar o tampão" e o fim do ralo só aparecem na praça; na feira e no parque a mira não os mostra mais (`finaleAction` em `ui/hud/target-label.ts`). `make check` passa; não vi na tela.

### ⏳ Tópico 187 — O carrinho
- **Status**: Feito, falta ver (regras e robô funcionam; faltam rampa, som, tela de ajuda e a visão do carrinho de perto)
- **Data**: 24/12/2026
- **Implementação**: O carrinho da feira (`sim/cart.ts`, `render/cart-view.ts`): ao entrar na feira ele fica ao lado da pessoa, de graça. E nas alças pega e solta; empurrado, anda 1,5 m à frente, as mãos ficam ocupadas (a ferramenta some e o botão de uso não age) e a velocidade cai para 85% vazio e 70% cheio. Parado a até 6 m, puxa o lixo recolhido: cabe 4 mochilas (`CART` em `config/interactions.ts`) e o que sobra vai à mochila. Segurar E diante da caçamba esvazia a mochila e depois o carrinho, 5 vezes mais depressa; carga cheia no carrinho paga 25% a mais. Segurar E 1 s longe de tudo traz o carrinho de volta se ele estiver a mais de 20 m. Depois da feira limpa o carrinho aparece nas outras regiões. O lixo dentro sobe em 4 alturas e balança cheio e empurrado.
- **Verificação**: `make check` passa. Teste das regras no `step`: o carrinho nasce a 1,50 m; E perto do portão pega (o portão só vale sem o carrinho ao alcance); empurrou 3,2 m com ele sempre a 1,50 m; E longe do portão solta; chamar de volta de 30 m trouxe a 1,5 m; parado puxa a peça (carrinho 1, mochila 0) e a caçamba vende do carrinho. Robô na feira (semente 1): sem carrinho 1h31m e 252 s vendendo; com carrinho 1h29m e 139 s vendendo. A praça segue 2h02m57 e `scripts/regioes-regras.ts` TUDO OK. Foto na RX 7600 (`docs/progresso/fotos/lote10-187/`): o carrinho cheio aparece com a carga, 0 erros no console.
- **Diferente do plano**: O carrinho não está no arquivo salvo: ao reabrir o jogo ele volta ao lado da pessoa, vazio de novo (a carga some). O modelo do carrinho é só um ponto no chão, sem colisão, por isso nenhum canto o prende.
- **Pendente**: Não fiz: a rampa (o carrinho não desce mais depressa nem tem restrição de escada), o som (rodas, carga, virar na caçamba), a tela que explica o carrinho, o texto na mira ("Pegue o carrinho"), a virada com atraso, o anel de 1 s do chamado e os 200 passeios para provar que nenhum canto prende (como não tem colisão, não prende, mas não rodei). Na foto o carrinho aparece, mas não conferi o modelo de perto (a carga parece grande demais). A vantagem de 25% da carga cheia e a venda 5 vezes mais rápida são números provisórios; o ritmo é do 197. Medido só com o robô, que estaciona o carrinho ao lado a cada deslocamento.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: carrinho da feira que puxa o lixo, enche direto e vira na caçamba (187)")
- **Mira do carrinho (25/12/2026)**: perto do carrinho a mira diz "Pegar o carrinho" e, com ele nas mãos, "Soltar o carrinho" (`cartPrompt` em `sim/cart.ts`, `ui/hud/target-label.ts`).

### ⏳ Tópico 188 — Montar as barracas
- **Status**: Feito, falta ver (montar e as vantagens funcionam; faltam aluguel, as etapas da montagem, bandeirinhas, gente e som)
- **Data**: 24/12/2026
- **Implementação**: As 8 barracas da feira são lugares vazios do mapa (`slots` de `region-market.json`) com a ação por `id` numa tabela em `config/regions.ts` (`SLOT_ACTIONS`): 3 de fruta, 3 de peixe e 2 de pastel, de $400 a $2.600. Entram como consertos sem peça quebrada (`stallsOf` em `sim/region-data.ts`), então valem as regras do 164: limpar 2,5 m em volta, segurar E e pagar. A mira diz "Montar barraca de fruta: falta $X" e "Segure para montar barraca de fruta ($X)". Antes de montar há um retângulo escuro no chão; montada, a barraca cresce de baixo para cima em 1,6 s (`render/market-stalls.ts`). Vantagens, em qualquer região (`sim/stalls.ts`): cada barraca de fruta paga 8% a mais por madeira e folhas, cada uma de peixe 8% a mais por garrafas e metal, cada uma de pastel faz andar 5% mais depressa. A venda passou a pagar pelo material e pela região: o preço do material, ×1,5 na feira (antes a feira pagava pelo número da área, o que estava errado).
- **Verificação**: `make check` passa. A praça segue idêntica: robô 2h02m57 e 2h15m10; `scripts/regioes-regras.ts` TUDO OK. Teste das regras: 8 barracas com os modelos e preços certos; perto da primeira a dica é "dirty" (lodo em volta); com 2 de fruta, 1 de peixe e 1 de pastel montadas: madeira e folhas 1,16, garrafas 1,08, sacolas 1,00 e andar 1,05; na praça os mesmos valores. Fotos na RX 7600 (`docs/progresso/fotos/lote10-188/`): a feira com as 8 barracas montadas e as marcas no chão; 0 erros no console. Robô na feira com os preços certos: 1h06 sem carrinho e 1h05 com.
- **Diferente do plano**: O aluguel das barracas não foi feito: elas só dão a vantagem, não pagam como as lojas (o aluguel mora em `shops`, e as barracas são consertos). A tabela por `id` só tem a ação `assemble`; plantar e balanço entram no 191.
- **Pendente**: Faltam: o aluguel, as etapas da montagem (pés, tampo, lona, frutas caindo), as caixas e a balança em volta (`crate-tomato`, `market-scale` com ponteiro tremendo), as bandeirinhas, gente em todas as barracas e o som de feira quando as 8 estiverem montadas. A foto da sequência de 1 montagem (0, 1 e 2 barracas) foi tirada mas só abri a das 8. O robô não monta barracas ainda. A feira agora paga muito mais barato do que o previsto (1h05), então o ritmo precisa de ajuste no 197. A dica "Arrancar o tampão" ainda aparece na feira.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: montar as 8 barracas da feira, com vantagem de preço e de andar (188)")
- **Aluguel das barracas (25/12/2026)**: cada barraca montada na feira junta aluguel com o tempo (até 8 min) e paga a quem passa a 3 m: 2% do preço por minuto, com a faixa "Aluguel da barraca" (`updateStallRent` em `sim/toys.ts`, `STALL_RENT` em `config/toys.ts`). `make check` passa; a praça segue idêntica (2h02m57) e a feira do robô segue 1h30 com carrinho (ele não monta barracas). Não vi a faixa; o aluguel juntado não é salvo.
- **Bandeirinhas (25/12/2026)**: com as 8 barracas montadas, 28 bandeirinhas coloridas se esticam sobre elas (`render/market-life.ts`, `config/market-life.ts`). Foto na RX 7600 (`docs/progresso/fotos/lote10-188/1-bandeirinhas.jpg`), com as barracas forçadas pelo estado: as bandeirinhas aparecem na linha das barracas, 0 erros. Continuam sem fazer as etapas da montagem (pés, tampo, lona), as caixas e a balança, a gente em todas as barracas e o som de feira.
- **Caixas e balança (25/12/2026)**: ao lado de cada barraca montada aparecem uma caixa de tomate e a balança de feira (`crate-tomato` e `market-scale`, agora carregados com a feira; `STALL_PROPS` em `config/market-life.ts`). Foto na RX 7600 (`docs/progresso/fotos/lote10-188/2-caixas-balancas.jpg`): a balança e as caixas ao lado da barraca, 0 erros. O ponteiro da balança não treme.
- **Vendedores (25/12/2026)**: atrás de cada barraca montada aparece alguém vendendo (padeiro, homem ou senhora, alternando), de frente para a rua (`STALL_PROPS.vendors` em `config/market-life.ts`). Foto na RX 7600 (`docs/progresso/fotos/lote10-188/3-vendedores.jpg`): vendedores atrás das barracas, 0 erros. Ficam parados: não se mexem nem atendem.

### ⏳ Tópico 189 — Objetos grandes novos
- **Status**: Em parte: efeitos de dinheiro e de lavar em 7 dos 9 objetos novos
- **Data**: 24/12/2026
- **Implementação**: A máquina de lanche, o fliperama, a mesa de sinuca, o piano e o barco soltam dinheiro ao sair (US$ 60, 90, 120, 150 e 100; faixa "Tinha dinheiro dentro!"); a caixa-d'água lava 3 m e a piscininha 2 m em volta; cada objeto grande novo não aparece mais de 2 vezes por região. Os números estão em `BIG_EFFECTS` (`config/targets.ts`).
- **Verificação**: `make check` passa; a praça segue idêntica (2h02m57 e 2h15m10), porque esses objetos só nascem na feira e no parque. Não vi as faixas.
- **Diferente do plano**: Em vez de notas e latinhas voando, o dinheiro cai direto na conta, com a faixa.
- **Pendente**: Faltam: o desenho de notas, latinhas, bolas, papéis e tambor, o jingle do fliperama e a troca de 3 repetidos na praça.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: dinheiro e lavagem dos objetos grandes novos (189, parte)")
- **Moedas saltando (25/12/2026)**: quando um objeto grande que guardava dinheiro sai, 18 moedas douradas saltam e caem no lugar dele por 1,1 s (`render/coin-burst.ts`, `config/coin-burst.ts`; o evento `bigBonus` agora leva a posição). `make check` passa. Tirei uma foto 0,35 s depois do disparo forçado e **não consegui ver as moedas nela**, então não sei se aparecem: fica como "falta ver". Continuam sem desenho as notas, latinhas, bolas, papéis e o tambor.

### ⏳ Tópico 190 — Gente e chamados da feira
- **Status**: Feito, falta ver (gente e os 5 chamados existem; faltam o carrinho de compras, quem compra de barraca em barraca e o Caramelo)
- **Data**: 24/12/2026
- **Implementação**: Os 4 moradores aparecem na feira quando a primeira barraca é montada e andam por corredores entre as barracas (`MARKET_STOPS`, `sim/residents.ts`); o desenho deles agora é por região (`render/residents-view.ts` usa o chão da região e é criado no desenho da feira). Os chamados ganharam o campo `region` (`config/requests.ts`): os da praça só valem na praça e os 5 novos só na feira: Seu Manoel pede espaço para mais uma barraca (montar uma), Seu Jorge pede para catar 12 peças e para vender uma carga cheia, Dona Cida pede para limpar o corredor e Léo desafia a arrancar um objeto grande. Os textos estão em `locales/pt-BR.ts`.
- **Verificação**: `make check` passa. A praça segue idêntica (robô 2h15m10 faz tudo) e `scripts/regioes-regras.ts` TUDO OK. Teste das regras na feira: sem barraca montada ninguém aparece; com uma montada o Seu Manoel anda a 0,1 m/s no corredor; em 4.000 s os 5 chamados novos foram todos oferecidos. Foto na RX 7600 (`docs/progresso/fotos/lote10-190/`): um morador andando entre as barracas, os objetos grandes novos (fliperama, máquina) visíveis, 0 erros no console.
- **Diferente do plano**: Os tomates viraram "catar 12 peças do material da área" (o goal `material` que já existia), e o "carrinho cheio" usa o `sellFull` da mochila, não o do carrinho: os dois são aproximações. O goal próprio para tomate e para carrinho cheio fica para uma próxima rodada.
- **Pendente**: Faltam: Dona Cida com o `shopping-trolley`, quem compra andando de barraca em barraca e parando 8 s, o Caramelo vindo junto, os tomates como esfera vermelha de código, a seta/marcador do chamado na feira e o chamado "vender um carrinho cheio" de verdade (hoje conta a mochila cheia). O robô não cumpre os 5 chamados (só confirmei que eles são oferecidos) e não medi o custo da feira cheia no tempo de quadro (a foto marcou 60 fps com 130 draws).
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: gente e 5 chamados na feira; o jogo volta a abrir com os modelos do parque (190)")
- **Carrinho cheio de verdade (25/12/2026)**: o chamado do Seu Jorge "vender um carrinho cheio" agora só conta quando uma venda leva as peças do carrinho todo, e não só da mochila (`fullLoad` em `sim/requests.ts`). `make check` passa e a praça segue idêntica (2h02m57). Não rodei o chamado com o robô.
- **Tomates (25/12/2026)**: 7 esferas vermelhas aparecem sobre a barraca de frutas da feira e crescem junto com ela (`addTomatoes` em `render/market-stalls.ts`, `TOMATOES` em `config/reopening-view.ts`). Foto na RX 7600 (`docs/progresso/fotos/lote10-190/1-tomates.jpg`): pontos vermelhos sobre a barraca da esquerda, 0 erros. Não conferi se estão na altura certa do tampo.
- **Caramelo fora da praça (25/12/2026)**: o cachorro usava o ponto da praça mesmo na feira e no parque, o que o poria fora do mapa. Agora, fora da praça, ele fica sempre ao lado do Léo (`placePets` em `render/residents-view.ts`). `make check` passa e a praça segue idêntica (2h02m57). Não vi na tela. O osso não existe: não há modelo de osso (`fish-bone` é de peixe).

### ⏳ Tópico 191 — O parque sujo
- **Status**: Feito, falta ver (o parque tem lodo, alvos e áreas; falta a grama amassada que levanta)
- **Data**: 24/12/2026
- **Implementação**: O parque ganhou as 6 áreas do mapa (`config/park-areas.ts`, materiais como na tabela do roteiro: folhas/lama, lama/folhas, madeira/folhas, garrafas/sacolas, pneus/madeira e folhas/metal), cada uma com 6 a 8 montes, 3 a 5 objetos grandes, 6 a 8 manchas, soltos e 1 ralo. A região nasce com alvos e lodo (verde, `SLUDGE_TINT`), os objetos grandes vêm da tabela do parque (barco, piscininha e caixa-d'água junto dos antigos) e o preço é 2 vezes o do material (`PARK_MONEY_FACTOR`, provisório). O parque começa sem árvore no gramado: as árvores são lugares vazios do mapa, que só aparecem plantadas (tópico 192). Coreto, mesas e brinquedos já estão no mapa.
- **Verificação**: `make check` passa; a praça segue idêntica (robô 2h02m57) e `scripts/regioes-regras.ts` TUDO OK. Robô no parque (praça e feira prontas, melhorias do zero): as 6 áreas ficam prontas em 2m, 16m, 25m, 28m, 42m e 44m, total 45m, com 358 alvos. Foto na RX 7600 (`docs/progresso/fotos/lote10-191/`): gramado com montes de lama esverdeada, coreto ao fundo, mesas, sem árvores no gramado, 0 erros no console.
- **Diferente do plano**: O preço do parque (2 vezes) e a quantidade de cada alvo são provisórios; o ritmo é do 197.
- **Pendente**: Falta o efeito da grama: depois da passada ela deve aparecer amassada e amarelada e levantar em 4 s (shader de `sludge-view.ts`), e o lodo do parque está só com cor verde. A foto é do parque sujo; não tirei a de depois da passada. O parque ainda mostra a dica "Arrancar o tampão" da praça.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: o parque ganha alvos, áreas e lodo verde (191)")

### ⏳ Tópico 192 — Plantar
- **Status**: Feito, falta ver (as 18 plantas existem e crescem; faltam adubo, regar, flores em volta e a vida do parque)
- **Data**: 24/12/2026
- **Implementação**: As 10 árvores, os 8 canteiros e o balanço do parque são lugares vazios do mapa com ação por `id` (`SLOT_ACTIONS` em `config/regions.ts`) e entram como consertos sem peça quebrada, com as regras do 164: limpar 2,5 m em volta, segurar E e pagar. A mira diz "Plantar árvore: falta $X" e "Segure para plantar árvore ($X)". Antes há um montinho de terra no chão; plantada, a árvore cresce inteira em 1,6 s e passa 12% do tamanho antes de voltar (`render/market-stalls.ts`, que agora serve a feira e o parque). Preços provisórios em dólar: árvores de $800 a $4.400, canteiros de $500 a $2.250 e o balanço $6.000.
- **Verificação**: `make check` passa. Teste das regras no parque: 19 lugares com os modelos certos (árvore, árvore grande, palmeira, arbusto, canteiro, balanço). Fotos na RX 7600 (`docs/progresso/fotos/lote10-192/`): sem plantas, crescendo, 6 plantadas e as 18 plantadas (o gramado cheio de árvores), 0 erros no console. Na foto das 18 o quadro marcou 60 fps com 216 chamadas de desenho e 494 mil triângulos.
- **Diferente do plano**: A muda deveria custar folha (adubo), não dinheiro, mas isso exige um contador novo no estado e no arquivo salvo; fica em dólar até uma rodada que mexa no salvamento. A árvore cresce inteira (não tronco primeiro e copa depois) porque o modelo é um só.
- **Pendente**: Faltam: o adubo (folhas e lama vendidas no parque), a pá cravando e as folhinhas caindo, as 4 m de grama mais verde com flores em volta, regar com a mangueira (15% maior e prêmio), passarinhos, borboletas e a luz mais quente com as 18 plantadas. Os triângulos com as 18 plantadas (494 mil) passam da meta de 350 mil do PC simples: precisa de medida nos 3 níveis e, se for o caso, versão leve ou menos árvores no nível mínimo.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: plantar as 10 árvores, 8 canteiros e o balanço do parque (192)")
- **Regar (25/12/2026)**: com a mangueira, o jato na muda recém-plantada, em até 60 s, rega: a árvore fica 15% maior e paga $120, com a faixa "Regou! Vai crescer mais." (`sim/watering.ts`, `config/watering.ts`, `render/market-stalls.ts`). Teste das regras no parque: com a muda plantada e a pessoa de frente a 4 m com a mangueira, o aperto rega, paga os $120 e dá o evento. A praça segue idêntica (2h02m57). Não vi o jato nem a árvore maior na tela; o estado de regado não é salvo.
- **Vida do parque (25/12/2026)**: até 12 pontos coloridos (borboletas e passarinhos) voam em volta das plantas, na proporção das plantas já feitas (todos com 18; `render/park-life.ts`, `config/park-life.ts`). Foto na RX 7600 com as 18 plantas (`docs/progresso/fotos/lote10-192/`): as árvores crescidas e os pontos pequenos perto delas, 0 erros. Os pontos são pequenos de longe: aumentei o raio depois da foto e não tirei outra. A luz mais quente do parque ainda não foi feita.
- **Luz mais quente (25/12/2026)**: no parque, o sol vai para um tom alaranjado conforme as plantas ficam prontas (60% da cor com as 18) e volta ao normal fora dele, sem salto (`warmPark` em `render/scene.ts`, `PARK_WARMTH` em `config/park-life.ts`, `parkPlantShare` em `render/park-life.ts`). Foto na RX 7600 com as 18 plantas (`docs/progresso/fotos/lote10-192/4-parque-luz-quente.jpg`): a luz sai um pouco mais quente e os pontos rosa e amarelos aparecem perto das árvores, 0 erros. A diferença de cor é pequena na foto.
- **Adubo (25/12/2026)**: no parque, cada folha ou lama vendida vira 1 de adubo, e as mudas passam a custar adubo (o preço em dólares dividido por 20: de 40 a 220) em vez de dinheiro. Um contador "Adubo: N" aparece embaixo do dinheiro, só no parque, e a mira diz "{N} de adubo". O adubo é guardado no arquivo (campo opcional `compost` do `revival` da região; partida antiga lê como 0). Teste das regras no parque: vender 30 folhas e 20 garrafas deu 30 de adubo, a primeira muda custa 40 e `canPay` só vale a partir de 40. A praça segue idêntica (2h02m57). Não vi o contador nem plantei com adubo na tela, e o robô do parque não planta.
- **Gramado e contador (25/12/2026)**: cada planta pronta ganha um disco verde de 4 m com pontinhos de flor no chão, que cresce junto com ela (`addLawn` em `render/market-stalls.ts`, `LAWN` em `config/reopening-view.ts`). Foto na RX 7600 com as 18 plantas (`docs/progresso/fotos/lote10-192/5-gramado.jpg`): discos verdes com flores amarelas, rosa e brancas em volta das árvores e o contador "Adubo: 0" embaixo do dinheiro, 0 erros. Falta a pá cravando e a sequência de 8 fotos do crescimento.

### ⏳ Tópico 193 — Brinquedos
- **Status**: Em parte: os 4 brinquedos se usam, têm mira, dão a conquista e movem a câmera; faltam as luzes, o Léo e as crianças
- **Data**: 24/12/2026
- **Implementação**: No parque, E perto do balanço, do escorregador ou da gangorra já montados, ou do coreto, usa o brinquedo. A mira diz o que fazer ("Balançar", "Escorregar", "Gangorra", "Subir no coreto"), sai uma faixa, toca um som, a câmera faz o passeio de cada um (balança, desce uns 1,5 m com uma inclinação, sobe e volta; `render/toy-ride.ts`, respeita o balanço de câmera das opções, que a 0 desliga) e a conquista "Brincou de tudo" sai ao usar os 4.
- **Verificação**: `make check` passa; a praça segue idêntica (2h02m57). Teste das regras no parque: o aperto de E em cada um dos 4 lugares registra o uso, 4 de 4. Foto na RX 7600 (`docs/progresso/fotos/lote10-193/`): dentro do coreto, com a mira "Subir no coreto", 0 erros. Não vi o passeio da câmera em movimento.
- **Diferente do plano**: A conquista conta os usos da sessão: o que já foi usado não é salvo no arquivo. A câmera só muda a altura e a inclinação, sem tirar a pessoa do lugar, então não atravessa nada.
- **Pendente**: Faltam: sentar na gangorra com o Léo do outro lado, acender as luzes e a música do coreto e as crianças usando os brinquedos com o parque a 50%.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: a mira ensina o carrinho e os brinquedos (193 e 187, parte)")
- **Luzes do coreto (25/12/2026)**: na primeira vez que a pessoa sobe no coreto, 12 lâmpadas coloridas acendem em volta do telhado e pulsam (`render/park-life.ts`, `GAZEBO_LIGHTS` em `config/park-life.ts`). Foto na RX 7600 (`docs/progresso/fotos/lote10-192/3-coreto-aceso.jpg`): as lâmpadas rosa, amarelas, azuis e brancas em volta do telhado, 0 erros. Foi forçado pelo estado; a música do coreto não existe.
- **Crianças nos brinquedos (25/12/2026)**: com cada brinquedo do parque consertado, uma criança aparece nele: sentada no balanço, na gangorra e ao pé do escorregador (`playgroundKids` em `render/park-life.ts`, `KIDS_AT_PLAY` em `config/park-life.ts`, modelo `kid`). `make check` passa. Tirei duas fotos do parque com os brinquedos forçados como prontos e **não consegui ver as crianças nelas**: a câmera mostrou a estrutura do escorregador, mas nenhuma criança. Não sei se aparecem, se estão na altura certa ou se ficam escondidas. Fica como "falta ver". Continuam sem fazer subir no escorregador e sentar na gangorra com o Léo.

### ⏳ Tópico 194 — Gente e chamados do parque
- **Status**: Feito, falta ver (gente e os 5 chamados do parque são oferecidos; falta o Caramelo com o osso e a gente sentada)
- **Data**: 24/12/2026
- **Implementação**: Os 4 moradores aparecem no parque quando a primeira planta cresce e andam por caminhos entre o coreto e as mesas (`PARK_STOPS`, `STOPS_BY_REGION`). O campo `region` dos chamados ganhou o parque, e os 5 novos só valem lá: Dona Cida sente falta de uma sombra (plantar uma planta), Seu Jorge pede para lavar a mesa de xadrez, Léo pede para lavar o escorregador (2 manchas), Seu Manoel quer um piquenique (limpar em volta das mesas) e o Caramelo late olhando para um monte (desmontar um). Textos em `locales/pt-BR.ts`.
- **Verificação**: `make check` passa; a praça segue idêntica (robô 2h15m10 faz tudo) e `scripts/regioes-regras.ts` TUDO OK. Teste das regras no parque: sem planta ninguém aparece; com uma, o Seu Manoel anda no caminho; em 4.000 s os 5 chamados do parque foram oferecidos.
- **Diferente do plano**: As metas são aproximações dos goals que já existiam: "plantar perto dela" vale qualquer planta, "lavar a mesa" e "lavar o escorregador" contam manchas em qualquer lugar, "limpar as duas mesas" limpa um trecho do tamanho do da praça. O Caramelo é fala de Léo, não um personagem próprio.
- **Pendente**: Faltam: o Caramelo como personagem com o osso na boca, a gente sentada nas mesas e no coreto, jogando xadrez e correndo, os goals exatos (a mesa e o escorregador marcados) e a conferência pelo robô de que os 5 se cumprem. Não olhei o parque com gente; só a feira.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: gente e 5 chamados no parque (194)")
- **Gente sentada (25/12/2026)**: fora da praça, o Seu Jorge e a Dona Cida descem 40 cm quando esperam parados nas paradas, como se sentassem (`bobOf` em `render/residents-view.ts`, `sitters` e `sitDropMeters` em `config/residents-view.ts`). `make check` passa e a praça segue idêntica (2h02m57). Não vi isso na tela: é só uma descida, sem animação de sentar.

### ⏳ Tópico 195 — Níveis 11 a 20
- **Status**: Em parte: os níveis 11 a 20 existem e se abrem com a feira e o parque; só o Pegador ganhou marco novo
- **Data**: 24/12/2026
- **Implementação**: Abrir a feira libera os níveis 11 a 15 das ferramentas e 5 níveis a mais de Força, Velocidade e Mochila; abrir o parque libera 16 a 20 e mais 5 (`toolLevelCap` e `upgradeCap`). Antes de abrir, a barraca mostra "Abra a rua da feira" ou "Abra o parque" no lugar do preço. Cada nível já soma 12% de força e 0,25 m de alcance (tópico 155). O Pegador ganhou os marcos 15 (4 peças por vez) e 20 (6 peças) e a barraca os anuncia. A corrida segue com o teto de 9 m/s que já existia.
- **Verificação**: `make check` passa. A praça segue idêntica com os tetos novos (robô 2h02m57 só limpando e 2h15m10 fazendo tudo): o robô passou a respeitar o teto da região, e antes disso o tempo mudou para 2h14m22, o que mostrou que o teto estava valendo. `scripts/regioes-regras.ts` TUDO OK.
- **Diferente do plano**: Os preços dos níveis 11 a 20 seguem a fórmula provisória de cada ferramenta (crescimento 1,9 por nível), sem calibração: o 197 acerta.
- **Pendente**: Faltam os marcos 15 e 20 das outras 7 ferramentas (espuma do Escovão, junta a 3 m do Rastelo, arremesso da Pá, 4 peças do Gancho, jato do Mangueira que limpa lodo, 2 e 1 batida do Machado, abalo da Marreta), a cor do cabo mudando no 15 e no 20 e a conferência de que o robô no nível 20 não termina uma área em menos de 3 minutos. Não vi a barraca com o texto novo.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: níveis 11 a 20 liberados pela feira e pelo parque (195)")
- **Marcos 15 e 20 das outras ferramentas (25/12/2026)**: nos níveis 15 e 20, as oito ferramentas (menos o Pegador, que já pega 4 e 6) ganham 30% de força a cada marco (`upperPower` em `sim/gestures.ts`, `TOOL_LEVELS.upperPowerShare`), e a barraca anuncia "No nível 15: 30% mais força" e "No nível 20: mais 30% de força". `make check` passa e a praça segue idêntica (2h02m57). **Não é o jeito novo de usar da tabela do roadmap** (espuma, redemoinho, arremesso, dois objetos juntos): é só força, com TODO(195). Não vi a barraca.
- **Jeito novo nos marcos 15 e 20 (25/12/2026)**: rastelo, pá, gancho e mangueira alcançam mais a cada marco (`UPPER_USES.reachMeters`); o machado fica 1,8 vez mais forte por marco (duas batidas e depois uma); a marreta abala montes e objetos grandes vizinhos, num raio de 2 m por marco, com metade da força (`splashNeighbors` em `sim/use.ts`). `make check` passa e a praça segue idêntica (2h02m57). Não vi na tela nem medi se a marreta quebra montes demais. Ainda sem o jeito novo: espuma do Escovão, correr limpando, mirar num monte de garrafas e esvaziar, mangueira limpando lodo e o gancho puxando dois objetos juntos. A cor do cabo no 15 e no 20 também falta.

### ⏳ Tópico 196 — O final de verdade
- **Status**: Em parte: final em duas etapas com faixas, tela final, fogos, gente em volta da fonte e troféu; faltam fotos por região
- **Data**: 24/12/2026
- **Implementação**: O bueiro da praça mostra "PRAÇA LIMPA!" e a partida continua; o jogo só encerra com as três regiões limpas, com a faixa "CIDADE LIMPA!" ou "CIDADE 100%!". Aí a pessoa vai para a praça atrás da cortina, os moradores ficam parados em volta da fonte, saem fogos por 10 s, e no "Cidade 100%" aparece um troféu ao lado da fonte. A tela final troca o título e tem o botão "Passear na praça" para continuar andando.
- **Verificação**: `make check` passa. Regra por simulação (só a praça limpa não encerra; as três limpas encerram uma vez). Fotos na RX 7600 (`docs/progresso/fotos/lote10-196/`), forçando o estado final: a tela "CIDADE 100%!" com o antes e o depois e 7 estatísticas, e a praça depois do "Passear" com a Dona Cida e outro morador de frente para a fonte e o troféu dourado ao lado; 0 erros no console.
- **Diferente do plano**: O "Cidade 100%" conta só consertos e montagens, não os brinquedos. Os fogos são o confete que já existe, repetido. Não vi o caminho natural até o final nem os fogos em movimento.
- **Pendente**: Faltam: as 3 fotos de antes e depois (uma por região) e a faixa própria de cada região limpa, o agradecimento da Dona Cida em frase na tela e a música do final.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: troféu do Cidade 100% ao lado da fonte (196)")
- **Faixa por região e agradecimento (25/12/2026)**: ao terminar a última área da feira ou do parque sai "RUA DA FEIRA LIMPA!" ou "PARQUE LIMPO!" (uma vez por sessão, `announceRegionClean` em `sim/toys.ts`), e a tela final do "Cidade 100%!" traz a frase "Dona Cida: Obrigada por devolver a nossa cidade!". `make check` passa, a praça segue idêntica (2h02m57) e `regioes-regras.ts` dá TUDO OK. Não vi as faixas nem a frase na tela.

### ⏳ Tópico 197 — Ritmo e preços do jogo inteiro
- **Status**: Em parte: ritmo calibrado por região; falta encadear as 3 e medir as outras metas
- **Data**: 24/12/2026
- **Implementação**: Alonguei a feira e o parque (mais peças por monte) e atrasei as aberturas: feira com 6 áreas da praça e $15.000, parque com 5 áreas da feira e $60.000. Os números estão em `config/market-areas.ts`, `config/park-areas.ts` e `config/regions.ts`.
- **Verificação**: `make check` passa; a praça segue em 2h02m57. Robô: feira 1h30 e parque 1h08 (melhorias do zero, com carrinho), soma de cerca de 4h40 com a praça, dentro da meta de 4h a 5h. `scripts/regioes-regras.ts` TUDO OK.
- **Diferente do plano**: Decidi sozinho, no modo direto; a feira abre pelo robô perto de 1h10 em vez de 37 min.
- **Pendente**: Faltam: encadear as 3 regiões num robô só, "tudo 100%" (5h a 6h30), a maior espera entre compras, o maior tempo sem nada novo e o tempo limpando. `make balance` segue falhando.
- **Arquivos**: docs/progresso/relatorios/ritmo-lote-10.md
- **Commits**: ver `git log` ("balance: feira e parque mais longas e abrem mais tarde (197)")
- **Cidade inteira no robô (25/12/2026)**: o robô `playCity` encadeia praça, feira e parque na mesma partida e encerra o jogo: só limpa 3h20, faz tudo 3h41 (semente 1). Isso mostrou e corrigiu um defeito real (M24: depois do final do bueiro não se puxava nem limpava nas outras regiões). O total ficou abaixo das 4h a 5h pretendidas, porque as melhorias da praça já valem nas outras regiões; não mexi em preço. Detalhes em `docs/progresso/relatorios/ritmo-lote-10.md`. Falta o "tudo 100%" de 5h a 6h30: o robô ainda não consegue consertar barracas e plantas.
- **Robô faz os consertos das regiões (25/12/2026)**: o robô "faz tudo" agora limpa o que sobra em volta de cada barraca e planta antes de consertar (`cleanAroundRepairs` em `tests/bot/bot.ts`). Na cidade inteira (semente 1) fecha em 3h10 (feira) e 3h44 (parque), com 6 de 8 barracas e cerca de 14 das 19 plantas e brinquedos do parque consertados; o resto fica pronto sem o robô conseguir (não investiguei). Tabela corrigida em `ritmo-lote-10.md`. Preços intactos.

### ⏳ Tópico 198 — Som, desempenho e horas seguidas
- **Status**: Em parte: ambiente próprio da feira e do parque; falta o resto das medidas
- **Data**: 24/12/2026
- **Implementação**: Na feira tocam só a conversa, a cidade e o vento, mais fortes quanto mais área limpa; no parque, só o passarinho, o vento e os grilos no fim (`REGION_AMBIENCE` em `config/nature.ts`, `regionLoops` em `audio/nature.ts`). Antes os contínuos da praça disparavam pela contagem de áreas da praça, o que na feira e no parque tocava o som errado. Usei só os sons que já existem. Os que não existem estão em `docs/sons-que-faltam.md`.
- **Verificação**: `make check` e `make audio` passam (22,3 MB de 25 MB). Não ouvi nada.
- **Medição nos três níveis (25/12/2026)**: `make medir` na praça, na feira e no parque, em alto, normal e leve, na RX 7600, 0 erros. O pior quadro de todas as 9 linhas é 7,1 ms (60 fps pedem até 16,7). As chamadas de desenho passam de 200 na praça (253 a 285) e no parque em alto (217); os triângulos passam de 350 mil em todas (516 mil a 1,1 milhão). Tabela em `docs/progresso/relatorios/desempenho-lote-10.md`. Não medi PC fraco nem sem placa. Pastas maiores do pacote: `models/piles` 7,9 MB, `audio/music` 7,8 MB.
- **Sons dos lotes 9 e 10 ligados (25/12/2026)**: os 51 sons novos entraram e foram ligados aos acontecimentos (cortina, fanfarras, martelada, porta de aço, tábuas, brinquedos, criança, chamados, vendedor, carrinho, passos na terra, grama e madeira, ambiente e música da feira e do parque, mochila, sucção e rastelo). Os emprestados saíram de `reaction-map.ts` e `sound-reactions.ts`. `scripts/sons-eventos.ts` confere 23 acontecimentos (todos ok); no Chrome os 216 arquivos decodificaram sem erro e o jogo abriu com 0 erros. `make audio` foi de 25 para 27 MB de limite (25,9 usados). Esperando: soprador (sem ferramenta), tecla J, grama da praça, cruzar a música em 1 s. Não rodei os 10 minutos por região. Relatório em `docs/progresso/relatorios/SONS.md`.
- **Diferente do plano**: A conversa e o passarinho usam os contínuos da praça (`conversa_loop`, `passaros_loop`) e não têm mixagem por distância.
- **Pendente**: Faltam `make medir` nos 3 níveis, as 4 horas do robô, abrir direto no parque, o tamanho do pacote e os sons que não existem (martelada, pá cravando, carrinho, cortina, fanfarra final).
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: ambiente próprio da feira e do parque (198, parte)")
- **Medição nos 3 níveis (25/12/2026)**: `make medir` agora aceita `TELA_DEV=PartidaParque` ou `PartidaFeira`. Na RX 7600, 1600×900, 30 s de rota fixa, 0 erros: **parque** alto 5,0 ms (1% piores 10,2), normal 4,4 (7,8), leve 4,6 (8,0), com 217 a 184 chamadas e 676 a 559 mil triângulos; **feira** alto 5,1 ms (8,3), normal 4,4 (7,2), leve 4,0 (6,8), com 195 a 179 chamadas e 726 a 551 mil triângulos. O tempo por quadro cabe folgado nos 16,7 ms dos 60 fps, mesmo nos 1% piores. As chamadas de desenho ficam perto da meta (até 200) e os triângulos passam muito da meta de 350 mil: só pesa em máquina fraca, que não medi. A rota é a da praça, então parte dela passa fora da região.

### ⏳ Tópico 199 — Partida antiga, controle, ajuda e conquistas
- **Status**: Em parte: conquistas, ajuda, salvamento conferido e documentos
- **Data**: 24/12/2026
- **Implementação**: Seis conquistas novas: abrir a feira, abrir o parque, Feira montada (8 barracas), Parque florido (18 plantas), Cidade limpa e Cidade 100%. O Como jogar ganhou as linhas da feira e do parque. Corrigi o salvamento, que recusava ferramenta acima do nível 10. `docs/jogo.md`, `docs/tecnico.md` e o `README.md` descrevem a cidade inteira.
- **Verificação**: `make check` passa. Ida e volta do arquivo conferida com praça, feira, parque, níveis altos e uma partida antiga sem os campos de região: todas abrem (a antiga na praça).
- **Diferente do plano**: As conquistas dos 4 brinquedos e do carrinho cheio não existem, porque os usos dos brinquedos não existem e o carrinho cheio não tem contador. O controle usa o X (interact) para o carrinho e o botão de seleção para o mapa; não testei com um controle.
- **Pendente**: Faltam: abrir um arquivo real dos lotes 7, 8 e 9, testar o controle e limpar o que ficou sem uso.
- **Arquivos**: docs/tecnico.md README.md
- **Commits**: ver `git log` ("feat: conquistas de barracas e plantas e documentos da cidade (199)")
- **Documentos (25/12/2026)**: `docs/tecnico.md` ganhou as linhas de brinquedos, regar e adubo, vida das regiões, carga perto do portão e objetos grandes; o `README.md` diz a situação atual (três regiões, lote 10 em andamento). Só texto, conferido contra o código. Continuam sem teste: arquivos reais dos lotes 7, 8 e 9, o controle e a limpeza de `config/layers.ts`.

### ⏳ Tópico 200 — Tudo pronto para o dono jogar
- **Status**: Em parte: roteiro e as 4 partidas prontas; falta o robô de ponta a ponta e a versão instalável
- **Data**: 24/12/2026
- **Implementação**: Atalhos no modo de desenvolvimento para as 4 partidas prontas: `?tela=PartidaComeco`, `PartidaPraca`, `PartidaFeira` e `PartidaParque` (`app/dev-screens.ts`). Achei e corrigi um defeito real: abrir uma partida salva na feira ou no parque dava "Modelo não carregado", porque os modelos da região só carregavam na troca pelo portão. Agora `main.ts` carrega a região salva antes de abrir. O `TESTE-FINAL.md` é o roteiro de uma página.
- **Verificação**: `make check` passa. Abri `PartidaFeira` e `PartidaParque` no Chrome (RX 7600): as duas abrem com 0 erros no console e a foto do parque mostra o gramado, o coreto e "Entrar: Praça" no portão (`docs/progresso/fotos/lote10-200/`).
- **Diferente do plano**: A tela mostra "Sujeira restante 1.000.000" também no parque, cuja região tem 800.000: o número do cartão ainda usa a escala da praça.
- **Pendente**: Faltam: o robô de ponta a ponta com fotos a cada 5 minutos, a versão instalável do Linux e a tag `pronto-para-jogar` (não criada porque o lote não está pronto). As `PartidaComeco` e `PartidaPraca` não foram abertas na foto.
- **Arquivos**: docs/progresso/relatorios/TESTE-FINAL.md
- **Commits**: ver `git log` ("feat: 4 partidas prontas e abrir salvamento na feira ou no parque (200, parte)")
- **Robô de ponta a ponta (25/12/2026)**: `playCity` vai da praça ao encerramento do jogo (3h20 só limpando, 3h41 fazendo tudo, semente 1). Não gerei fotos a cada 5 minutos, a versão instalável nem a tag; o robô não faz os consertos da feira e do parque.
