# Progresso do Roadmap — Lote 12 (Terminar o jogo: festa, feira, parque e ritmo)

> Detalhamento dos tópicos 221 ao 240.
>
> Cada tópico veio de um item da lista [FALTA.md](../FALTA.md). O texto é da época; os caminhos em **Arquivos** são os de hoje, depois da reforma do código.

---

### ✅ Tópico 221 — Mapa
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F21, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 175 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: O mapa ganhou o desenho da região: sujeira que falta, lojas (fechada, liberada, aberta), consertos (falta ou feito), quem está pedindo e onde a pessoa está, com a direção do olhar. Passar o mouse numa loja diz o que falta e a vantagem dela. Com a Livraria, cada área mostra quantos raros faltam. Embaixo, limpeza, consertos, lojas e pedidos feitos. Os três cartões das regiões ficaram à direita, com "Ir para lá".
- **Verificação**: A praça no meio: metade do chão limpa, lojas nas três cores, consertos marcados, o Seu Jorge pedindo e a seta da pessoa. A dica da Sorveteria: liberada, o preço e a vantagem. A Livraria aberta, com "faltam 3 raros" nas áreas. A cidade, vista da feira: os três cartões, com "Ir para lá" na praça e no parque. Prova em [provas/F21](provas/F21/prova.md).
- **Arquivos**: `src/interface/telas/mapa/desenho-do-mapa.ts`, `src/configuracao/painel/mapa.ts`, `src/interface/telas/mapa/mapa-da-cidade.ts`
- **Commits**: 81aab47

### ✅ Tópico 222 — Festa das 8 lojas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F22, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 176 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: Ao abrir a oitava loja, os quatro moradores e os quatro passantes fazem uma roda em volta da fonte, por 40 s. A faixa "A PRAÇA VOLTOU!" fica 10 s no meio da tela, no lugar do aviso de 3 s. Bandeirinhas com fio na rua e em volta da fonte. O papel colorido cai sobre a fonte por 10 s; antes era pintado por cima pelos prédios.
- **Verificação**: A última porta aberta segurando o E, e quatro fotos olhando para a fonte: Segundo 1: a faixa, a roda comemorando e o papel. Segundos 4 e 8: a faixa e o papel caindo sobre a roda. Segundo 15: sem faixa e sem papel; as bandeirinhas e a roda continuam. Quadro a quadro, com a fonte já vista uma vez antes, o pior dos 15 s foi 13,5 ms (mediana perto de 4 ms). Prova em [provas/F22](provas/F22/prova.md).
- **Arquivos**: `src/desenho/praca/praca-viva.ts`, `src/regras/moradores/moradores.ts`, `src/configuracao/praca/praca-viva.ts`, `src/interface/painel/avisos/reabertura.ts`, `src/configuracao/moradores/moradores.ts`, `src/regras/reabertura/lojas.ts`
- **Commits**: 0267de5

### ✅ Tópico 223 — Os primeiros 15 minutos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F23, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 177 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: As novidades passam por uma fila: uma de cada vez, na ordem do tópico 177, com pelo menos 60 s entre elas, cada uma com a sua dica. Nada é travado. O primeiro pedido, nos primeiros 20 minutos, só vem de morador a até 15 m. O conserto do banco deixa de esperar o concreto travado e as manchas, que ninguém consegue tirar no começo. O robô de teste segue as dicas: junta, compra o rastelo e o gancho, conserta o banco e reabre a padaria.
- **Verificação**: Na tabela (`saida.txt`), em 10 sementes: as 9 novidades aparecem em todas, na ordem, a maior diferença do previsto é 2,0 min e o menor intervalo é 60 s. O primeiro pedido vem de alguém entre 9 e 13 m. O robô compra o rastelo perto dos 3 min, conserta o banco antes dos 7, compra o gancho entre 10 e 12 e reabre a padaria perto dos 13. Prova em [provas/F23](provas/F23/prova.md).
- **Arquivos**: `src/regras/pedidos/novidades.ts`, `src/configuracao/pedidos/novidades.ts`, `src/regras/reabertura/consertos.ts`, `src/regras/pedidos/dicas.ts`, `src/regras/pedidos/pedidos.ts`, `src/regras/pedidos/precos-das-novidades.ts`
- **Commits**: 55ff6b3

### ✅ Tópico 224 — Os portões
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F24, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 185 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: No carregamento da praça (`portalHiddenItems` em `src/desenho/regioes/portoes.ts`), os módulos de prédio comuns atrás dos dois portões (`x = 26, z = 0` a leste e `x = -26, z = 0` a oeste) ficam fora da malha do mapa, sem mexer em `plaza-base.json`, na luz gravada nem na colisão. Em cada vão entra uma passagem de 6 m de profundidade (`src/configuracao/regioes/cenario-do-portao.ts`) com chão, paredes laterais na altura dos vizinhos (9,5 m de um lado e 12,5 m do outro), fachada com andares ao fundo (`z = 6 m`) e 3 peças da região: na feira, `stall-fruit`, `stall-pastel` e `crate-tomato`; no parque, `tree-large`, `slide` e `flower-bed` sobre `floor-grass`. A grade `fence-gate` passou a girar num grupo de dobradiça na extremidade (`1,92 m`), abrindo os 4 m inteiros da passagem, e os dois cones saltam `0,8 m` inclinando no ar quando a abertura é paga.
- **Verificação**: `1-feira-falta-limpar.jpg`: portão leste fechado com 4 áreas limpas, os dois cones na frente, o vão com as barracas ao fundo e o aviso "Rua da feira: limpe mais 2 áreas". `2-feira-falta-dinheiro.jpg`: com 6 áreas limpas e `$13.800` de `$15.000`, mostra "Abrir: falta $1.200". `3-feira-pode-abrir.jpg`: com `$20.000` e `E` segurado, o anel amarelo da mira enche acima de "[E] Segure para abrir $15.000". `4-feira-abrindo.jpg`: instante da abertura com os dois cones saltando no ar, a grade girando, papel colorido voando, a faixa "RUA DA FEIRA ABERTA!" e "[E] Entrar: Rua da feira". `5-feira-aberta-cenario.jpg`: grade aberta a 90 graus na dobradiça mostrando as paredes laterais, o chão, a caixa de tomates, as barracas de fruta e de pastel e a fachada azul a 6 m; andando para frente, a parede invisível da colisão segura o jogador em `x = 25,99`. `6-portao-parque.jpg`: portão oeste aberto para o parque com paredes laterais, calçada e gramado, canteiro de flores, escorregador, árvore grande e a fachada verde a 6 m de profundidade, com "[E] Entrar: Parque". Prova em [provas/F24](provas/F24/prova.md).
- **Arquivos**: `src/desenho/regioes/portoes.ts`, `src/configuracao/regioes/cenario-do-portao.ts`, `src/desenho/reabertura/reabertura.ts`
- **Commits**: 7ff8a89

### ✅ Tópico 225 — A feira com cara de feira
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F25, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 186 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Lodo da feira mais escuro e arroxeado (`SLUDGE_TINT.market = [0.82, 0.54, 2.65]`) e contador `getDirtLeft` respeitando `totalDirt = 800.000` da feira e do parque. Alvos próprios da feira (`src/configuracao/feira/areas-da-feira.ts` e `src/regras/lixo/espalhamento/espalhar.ts`): cada uma das 6 áreas sorteia 70% do material principal e 30% do segundo, usando exclusivamente os 8 soltos da feira (`fruit-net`, `banana-peel`, `apple-core`, `fish-bone`, `egg-carton`, `cardboard-box`, `crate-broken` e `milk-carton`) e os montes `wood-pallets`, `bottles-crates` e `bags-long`. Água da feira ligada ao espelho d'água (`44 x 36 m`), descendo um degrau a cada um dos 6 ralos abertos (`0,45 m` até `0 m`), e partículas/peças voando e manchas (`dirtScale`) lendo o material e os dados reais da região. Uma `rares/old-coin` escondida por área na feira (6) e no parque (6) em `src/regras/regioes/moedas-antigas.ts`, pagando 90 segundos do ganho da pessoa e guardada em `revival.coinsFound` por região.
- **Verificação**: `1-praca-angulo.jpg`: praça suja com `1.000.000` de sujeira, lodo marrom e montes de sacos redondos. `2-feira-mesmo-angulo.jpg`: feira suja do mesmo ponto e ângulo, com `800.000` de sujeira, lodo escuro arroxeado, paletes (`wood-pallets`), engradados de garrafas (`bottles-crates`), sacos compridos (`bags-long`) e proporção 70% / 30% por área (`26/5`, `60/23`, `38/25`, `31/15`, `53/32`, `78/34`). `3-soltos-de-perto.jpg`: os 8 soltos próprios da feira nítidos na calçada: rede de laranjas, casca de banana, miolo de maçã, espinha de peixe, caixa de papelão, caixote quebrado, caixa de ovos e caixa de leite. `4-agua-cheia.jpg`: feira com 0 ralos abertos e água em `0,45 m`, cobrindo a base dos paletes e engradados até perto do topo da calçada. `5-agua-baixa.jpg`: mesmo enquadramento com 4 de 6 ralos abertos e água em `0,15 m` (`30 cm` mais baixa), descobrindo 4 ripas do palete, a base dos engradados e a faixa molhada na mureta. `6-moeda-antiga.jpg`: `old-coin` dourada girando com brilho sobre o monte aberto da área 0 da feira; ao clicar pagou `$1.077` (90 s a `$12/s`) e marcou `coinsFound[0] = true` (6 áreas também confirmadas no parque). `7-area-limpa.jpg`: feira com áreas limpas e secas (`0` de sujeira restante), piso claro de tijolo e pedra sem lodo nem água. Prova em [provas/F25](provas/F25/prova.md).
- **Arquivos**: `src/regras/regioes/moedas-antigas.ts`, `src/desenho/lixo/pecas/efeitos-da-puxada.ts`, `src/desenho/raros/raro.ts`, `src/configuracao/feira/areas-da-feira.ts`, `src/desenho/cena/cena.ts`, `src/regras/raros/pista-de-raro.ts`
- **Commits**: fc2d0bd

### ✅ Tópico 226 — Carrinho
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F26, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 187 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: `src/regras/feira/carrinho.ts`: o carrinho vira atrás da pessoa com atraso (`turnLagSeconds = 0,15`), desce rampa 15% mais rápido (`rampDownBonus`), não sobe escada nem degrau maior que 0,18 m (`cartBlocksStep`, ligado em `sim/step.ts`) e não pula. Segurar E por 1 s, sem alvo e a mais de 20 m dele, o chama de volta (`cartPrompt` devolve `recall`). Números em `src/configuracao/feira/carrinho.ts`. Pegar peça também olha o espaço do carrinho (`sim/pick-up.ts`, `sim/slide.ts` usam `cartRoom`). Venda: o carrinho só entra na venda quando está nas mãos ou a até 6 m (`cartNearPlayer`); carga cheia nele paga +25% (`CART.fullBonus`). `src/desenho/feira/carrinho.ts`: alças viradas para a pessoa, carga em 4 camadas de cores diferentes (uma por quarto de enchimento) e a caçamba vira sobre a roda enquanto a venda corre. O anel da mira enche com o tempo de chamar (`ui/hud/crosshair.ts`) e o aviso "Chamar o carrinho" aparece na mira.
- **Verificação**: `1-altura-1.jpg`: carrinho a 25%, uma camada marrom no fundo da caçamba. `2-altura-2.jpg`: 50%, camada marrom e uma amarela por cima. `3-altura-3.jpg`: 75%, três camadas, a azul passa da borda. `4-altura-4.jpg`: 100%, quatro camadas, a vermelha no topo e bem acima da borda. `5-virando-na-cacamba.jpg`: segurando E diante da caçamba da feira, o carrinho está inclinado sobre a roda e os sacos pretos caem na caçamba laranja, com o anel da mira enchendo. A venda terminou em 2,9 s com `$420` (112 peças × $3 × 1,25 de carga cheia) e carrinho zerado. `6-anel-de-chamar.jpg`: a 30 m do carrinho, E segurado, anel amarelo enchendo e o aviso "Chamar o carrinho". Ao completar 1 s o carrinho ficou a 1,50 m da pessoa. Medidas do teste de regras: depois de 0,15 s de giro de 1 rad, o carrinho girou 0,632 rad (63%, como um atraso de 0,15 s pede). Empurrando contra a escada da feira a altura da pessoa ficou em 0,00 m, ou seja, não subiu. Na rampa a velocidade subiu 14,7% sobre o plano. 200 voltas empurrando o carrinho, sem prender: feira 70 de 70, praça 65 de 65 e parque 65 de 65. A rota da praça sobe e desce a rampa norte e a do sul; a da feira e a do parque passam pela rampa do portão. O carrinho está liberado nas outras regiões depois da feira limpa (`cartAvailable`), e as voltas da praça e do parque rodaram com a feira limpa. Prova em [provas/F26](provas/F26/prova.md).
- **Arquivos**: `src/regras/feira/carrinho.ts`, `src/desenho/feira/carrinho.ts`, `src/configuracao/feira/carrinho.ts`, `src/interface/painel/mira/nome-do-alvo.ts`, `src/regras/comercio/venda.ts`, `src/regras/partida/passo.ts`
- **Commits**: 3ef4ff4

### ✅ Tópico 227 — Montar a barraca em etapas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F27, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 188 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Em 1,6 s um corte horizontal sobe: os pés até 0,45 s, o tampo até 0,8 s, a lona até 1,3 s com um esticão de 8%, e a mercadoria cai 0,3 m nos últimos 0,3 s. Partida aberta mostra as barracas já montadas. Três marteladas no ritmo, junto do som da barraca. O ponteiro da balança treme. O shader do mundo passou a aceitar plano de corte, usado só pela barraca em montagem.
- **Verificação**: Seis fotos de uma montagem (a barraca de pastel): o chão vazio; só os pés; até o tampo; a lona aparecendo; a mercadoria chegando; a barraca pronta. Vistas do sul, com 4 barracas há a fileira do fundo e os retângulos pintados onde falta; com 8, as duas fileiras e as bandeirinhas. Os sons e o tremor do ponteiro são coisas que foto parada não mostra: estão no código. Prova em [provas/F27](provas/F27/prova.md).
- **Arquivos**: `src/desenho/feira/barraca-sendo-montada.ts`, `src/desenho/feira/barracas.ts`, `src/configuracao/feira/montagem-da-barraca.ts`, `src/som/reacoes/reacoes-da-cidade.ts`, `src/desenho/feira/vida-da-feira.ts`, `src/configuracao/regioes/portoes-na-tela.ts`
- **Commits**: 58a7976

### ✅ Tópico 228 — Objetos grandes da feira
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F28, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 189 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Piano: nota desafinada e três notas musicais a cada tranco. Máquina de bebida: cinco latinhas viram lixo solto, que se cata e conta para a área. Sinuca: oito bolas rolam e somem em 6 s. Arquivo: oito papéis voam e caem. Betoneira: o objeto gira 20° e volta antes de voar. Fliperama: a tela acende por 1,7 s, com o som. Correção achada aqui: o voo dos objetos grandes, as partículas, os impactos e a ferramenta de chão eram criados dentro do grupo da praça e ficavam invisíveis na feira e no parque.
- **Verificação**: Seis fotos, uma por objeto, cada um solto pela mesma regra do jogo: as notas no ar junto das moedas; as latinhas no chão em volta; as bolas coloridas; os papéis voando; a betoneira de pé no lugar, virada; o fliperama com a tela acesa. A vassoura agora aparece nas fotos da feira. Na foto da sinuca a mesa foi posta pelo roteiro num trecho aberto, porque nesta semente ela nasce encostada na coleta. Os sons não saem em foto: estão ligados aos eventos no código. Prova em [provas/F28](provas/F28/prova.md).
- **Arquivos**: `src/desenho/objetos-grandes/notas-bolas-e-papeis.ts`, `src/configuracao/objetos-grandes/espetaculo.ts`, `src/regras/objetos-grandes/latinhas-da-maquina.ts`, `src/desenho/objetos-grandes/objeto-grande.ts`, `src/desenho/cena/partes-da-cena.ts`, `src/desenho/cena/cena.ts`
- **Commits**: b85c44e

### ✅ Tópico 229 — Objetos grandes do parque e a repetição
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F29, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 189 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: O barco arrasta 2,2 m de lado, balançando, antes de voar. A piscina murcha antes de sair, com o som `arrancar/piscina`, e voa murcha. A caixa d'água abre ondas até 3 m, o mesmo raio que ela já lavava. Na praça nenhum objeto grande aparece três vezes: os repetidos são trocados depois do sorteio, sem mudar posição nenhuma. A partida salva guarda se nasceu assim; partida antiga continua com os objetos que tinha.
- **Verificação**: Quatro fotos: o barco de lado, ainda no chão; a piscina baixa, com a grama lavada em volta; a caixa d'água com o disco de água e o chão limpo dentro dele; a praça vista do ponto de partida. Objetos grandes por região: Contados em 10 sementes, lendo os alvos da partida: Praça: cada modelo aparece 1 ou 2 vezes (antes, na semente 1, sofá 4 e banheira 4). Feira: 1 ou 2 vezes cada, entre 13 e 15 modelos. Parque: 1 ou 2 vezes cada, entre 13 modelos. Exemplo, semente 1, praça: carrinho 2, colchão 2, sofá 2, TV 2, banheira 2, pneu de trator 2, máquina de lavar 2, geladeira 2, vaso 2, guarda-roupa 1. Prova em [provas/F29](provas/F29/prova.md).
- **Arquivos**: `src/desenho/objetos-grandes/antes-de-voar.ts`, `src/desenho/objetos-grandes/objeto-grande.ts`, `src/regras/objetos-grandes/troca-de-repetidos.ts`, `src/configuracao/objetos-grandes/espetaculo.ts`, `src/desenho/objetos-grandes/notas-bolas-e-papeis.ts`, `src/regras/partida/partida-salva.ts`
- **Commits**: 379e511

### ✅ Tópico 230 — Gente na feira
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F30, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 190 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Dois fregueses e a Dona Cida andam de barraca em barraca, param 8 s de frente e seguem; ela vai com o carrinho de compras. O Seu Jorge atende ao lado da barraca de peixe, o Léo corre de uma ponta à outra do corredor, o Seu Manoel continua no meio e o Caramelo vem junto. Quando a regra muda alguém de lugar de repente (barraca nova na volta), a pessoa vai andando. Na feira ninguém mais senta no ar: quem espera só senta no parque.
- **Verificação**: Com a feira limpa e as 8 barracas montadas, seis fotos: A feira cheia: barracas, vendedores e gente andando entre elas. O Seu Jorge de verde ao lado da placa de peixe, com a Dona Cida na frente. A Dona Cida parada diante da barraca de frutas, com o carrinho à frente. O Léo no meio do corredor, a caminho da outra ponta. Um freguês parado diante da barraca de pastel e o Seu Manoel ao lado. O Caramelo parado olhando para a pessoa. Prova em [provas/F30](provas/F30/prova.md).
- **Arquivos**: `src/regras/feira/fregueses.ts`, `src/desenho/moradores/moradores.ts`, `src/desenho/moradores/gente-andando.ts`, `src/regras/moradores/moradores.ts`, `src/configuracao/feira/fregueses.ts`, `src/configuracao/moradores/moradores-na-tela.ts`
- **Commits**: 2dbd57a

### ✅ Tópico 231 — Os 5 pedidos da feira
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F31, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 190 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Tomates: 12 esferas vermelhas soltas no corredor, catadas passando por cima. O piano: o Léo pede o piano, e não qualquer objeto grande. O carrinho: cheio quer dizer o carrinho todo. A barraca: o lugar pode estar sujo, ele é marcado, limpa-se e monta-se. Um sorteio de pedido custava perto de 100 ms e, sem nada para pedir, repetia a cada passo. Agora olha uma célula a cada 8 e espera 5 s para tentar de novo. O Léo para de correr mais longe do portão, onde o E é dele.
- **Verificação**: Na saída (`saida.txt`), em 10 sementes: espaço para barraca, tomates, carrinho cheio e chão foram cumpridos nas 10. O do piano foi cumprido nas 8 sementes que têm piano na feira; nas outras 2 não há piano e o jogo não o pede. O pior sorteio de 50 levou 2,4 ms. Os 10 pedidos da praça continuam cumpridos. Na foto, o cartão "Cate os tomates" e as esferas pelo corredor. Prova em [provas/F31](provas/F31/prova.md).
- **Arquivos**: `src/regras/pedidos/metas-dos-pedidos.ts`, `src/configuracao/pedidos/pedidos.ts`, `src/desenho/pedidos/tomates.ts`, `src/regras/pedidos/tomates.ts`, `src/regras/pedidos/pedidos.ts`, `src/configuracao/feira/fregueses.ts`
- **Commits**: 56334cd

### ✅ Tópico 232 — A grama levanta
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F32, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 191 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: No parque, a grama recém-limpa nasce amarelada (`#b5a14e`) e volta ao verde em 4 s, com um balanço leve de luz. O valor de "recém-limpo" passou a durar 4 s; o brilho de água continua sumindo em 1,5 s, como antes. O lodo do parque já era esverdeado, e as árvores de enfeite ficam todas na calçada da borda: não há árvore no gramado antes de plantar.
- **Verificação**: Cinco fotos do mesmo pedaço, nos segundos 0, 1, 2, 3 e 4,5, mais a do gramado sujo: o disco limpo começa amarelado e vai ficando verde até o verde cheio. Custo medido com o relógio parado e um gramado grande recém-limpo na tela, em 15 pares com e sem o efeito: a diferença ficou dentro do ruído (mediana -0,07 ms num quadro de 1,4 ms). Prova em [provas/F32](provas/F32/prova.md).
- **Arquivos**: `src/desenho/ambiente/materiais/sombreador-da-luz.ts`, `src/configuracao/lixo/sensacao-da-puxada.ts`, `src/desenho/lodo/lodo.ts`, `src/desenho/cena/partes-da-cena.ts`
- **Commits**: 289c952

### ✅ Tópico 233 — Plantar
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F33, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 192 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Plantar é segurar o E por 1 s: a pá vem para a mão e bate três vezes, com o som `plantio/cravar`. A muda cresce em 2 s: o corte sobe, então o tronco aparece antes da copa; passa 8% do tamanho e volta; caem até 12 folhinhas. O gramado mais verde com flores em volta passou a ter 4 m de raio. A muda regada em até 60 s fica 15% maior e dá o prêmio. Agora isso é salvo na partida (antes se perdia ao fechar o jogo).
- **Verificação**: Oito fotos em sequência: a cova com o convite; a pá na mão com o anel de segurar; só o tronco; o tronco com os galhos; a copa chegando maior que o tamanho final; a árvore pronta com o gramado; a árvore regada, visivelmente maior; e a mesma depois de salvar e abrir pelo caminho de verdade, ainda maior (a partida aberta trazia a muda marcada como regada). A rega foi marcada pelo roteiro, sem segurar a mangueira. Prova em [provas/F33](provas/F33/prova.md).
- **Arquivos**: `src/desenho/parque/planta-crescendo.ts`, `src/desenho/feira/barracas.ts`, `src/configuracao/parque/plantio.ts`, `src/regras/reabertura/passo-do-conserto.ts`, `src/regras/reabertura/consertos.ts`, `src/regras/partida/partida-salva.ts`
- **Commits**: 3a22917

### ✅ Tópico 234 — Brinquedos de verdade
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F34, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 193 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Escorregador: a câmera sobe a escada em 1 s, desce a rampa em 1,2 s e sai na ponta com embalo. Balanço: 25° para frente e para trás. Gangorra: sobe e desce 0,5 m a cada 1,2 s, e o Léo vem sentar na outra ponta. Coreto: as lâmpadas acendem e toca a música `festa` a 25% enquanto a pessoa estiver nele, além do som `coreto`. Andar sai de qualquer um. Com o balanço de câmera em 0%, a vista fica parada no assento e o escorregador não move a câmera. Com metade do parque limpo, uma criança sentada em cada brinquedo montado se mexe junto com ele. No passeio, a ferramenta e o convite de usar somem.
- **Verificação**: Duas fotos de cada um: balanço nas duas pontas; gangorra com o Léo na outra ponta; a subida da escada e a descida pela rampa; o coreto com as lâmpadas. Em nenhuma a câmera está dentro do brinquedo. Crianças: na gangorra, no escorregador em dois momentos e no balanço. Usando os quatro na mesma partida, a conquista "Brincou de tudo" apareceu; depois de andar, a pessoa não estava mais em brinquedo nenhum. A música não sai em foto: está ligada ao coreto no código. Prova em [provas/F34](provas/F34/prova.md).
- **Arquivos**: `src/regras/parque/movimento-dos-brinquedos.ts`, `src/desenho/parque/criancas.ts`, `src/regras/parque/brinquedos.ts`, `src/configuracao/parque/movimento-dos-brinquedos.ts`, `src/desenho/parque/vida-do-parque.ts`, `src/regras/parque/visitantes.ts`
- **Commits**: da2cd6e

### ✅ Tópico 235 — Gente no parque e os 5 pedidos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F35, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 194 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: O Seu Jorge e um visitante jogam xadrez frente a frente; a Dona Cida e outro sentam à mesa de piquenique, dois à outra mesa e dois no degrau do coreto. Só senta quem acha o lugar limpo. O Léo corre em volta do coreto. Os 5 pedidos: plantar a árvore mais perto da Dona Cida, lavar a mesa de xadrez, lavar e descer no escorregador, limpar as duas mesas, e desmontar o monte para onde o Caramelo late. No fim ele fica com o osso na boca.
- **Verificação**: Cinco fotos: os dois no xadrez; a Dona Cida sentada no banco da mesa; o homem e a criança no degrau do coreto; o parque cheio, com o coreto, as mesas, o Caramelo e quem passeia; e o Caramelo de frente, com o osso atravessado na boca. Com o parque cheio, em 300 quadros, a mediana foi 3,9 ms e o pior 5,7 ms. Na saída (`saida.txt`), os 5 pedidos cumpridos nas 10 sementes. Os da feira e os da praça continuam cumpridos. Prova em [provas/F35](provas/F35/prova.md).
- **Arquivos**: `src/regras/parque/metas-dos-pedidos.ts`, `src/configuracao/parque/visitantes.ts`, `src/regras/parque/visitantes.ts`, `src/configuracao/pedidos/pedidos.ts`, `src/regras/moradores/bichos.ts`, `src/regras/pedidos/metas-dos-pedidos.ts`
- **Commits**: 65d5d1b

### ✅ Tópico 236 — O final
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F36, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 196 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Cada região limpa mostra a faixa dela e, embaixo, o antes e depois da região. O bueiro da praça não encerra o jogo. Com as três limpas, a pessoa vai para a fonte da praça: moradores e passantes em roda, bandeirinhas, lojas acesas, música `festa` e a fala de agradecimento. Depois de 10 s abre a tela final. Tela final: tempo, lodo em m², lixo, pedidos, moedas antigas, raros e os três pares de antes e depois; tocar num par mostra o dele grande, com o rodo. Cidade 100%: fogos no céu por 10 s, com o som `fogos`, e o troféu em cima da prateleira dos raros. Corrigido: se o bueiro da praça fosse a última coisa da cidade, o final nunca acontecia. O lodo de cada foto sai na cor da região.
- **Verificação**: As faixas da praça, da feira e do parque, cada uma com os dois retratos. A festa com a roda na fonte, as bandeirinhas e as rajadas no céu. A tela final com os três pares e os seis números, e o par da feira em roxo depois do toque. A praça andável depois de fechar a tela. O troféu na prateleira. O estado de cada cena foi montado pelo roteiro `scripts/provas/itens/F36.ts`, que terminou sem erro. O som não sai em foto. Prova em [provas/F36](provas/F36/prova.md).
- **Arquivos**: `src/desenho/efeitos/fogos.ts`, `src/interface/telas/progresso/resultado.ts`, `src/desenho/cena/cena.ts`, `src/regras/conquistas/resumo-da-partida.ts`, `src/interface/painel/avisos/foto-da-regiao.ts`, `src/aplicacao/partida/sessao.ts`
- **Commits**: 11cd188

### ✅ Tópico 237 — Sons que faltam ligar
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F37, em [FALTA.md](../FALTA.md)
- **Completa**: tópicos 176 ([lote 9](PROGRESSO_ROADMAP_9.md)), 198 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Os sons do pacote novo já estavam ligados (festa, pé de cabra, pá, piano, fliperama, piscina); a tecla J toca o do cartão. Na praça, os canteiros e as covas das árvores soam como grama, e o café e a pipoca como deck. Trocando de região, as músicas cruzam em 1 s, sem esperar o compasso. Uma fanfarra por vez, em fila, com a música baixa enquanto toca. A porta de aço enrola em 2,2 s, o tempo do som dela. As marteladas da barraca caem nos encaixes; no conserto, a segunda batida cai quando a peça assenta. Limite do `make audio` em 28 MB.
- **Verificação**: `saida.txt`: os 59 acontecimentos tocam o que deviam, nenhum sem exemplo, a tabela de tempo de cada som contra a animação e o `audio:check` com 27,5 MB de 28. No jogo aberto pelo roteiro, a porta da padaria apareceu subindo em três momentos e o console ficou sem erro. A fila das fanfarras, a troca de música e os passos foram conferidos pelo código, sem escuta: não há saída de áudio aqui. Prova em [provas/F37](provas/F37/prova.md).
- **Arquivos**: `src/som/musica/musica.ts`, `src/som/lugar/passos.ts`, `src/configuracao/som/sons.ts`, `src/som/motor/motor-de-som.ts`, `src/som/musica/fila-de-fanfarras.ts`, `src/desenho/reabertura/porta-da-loja.ts`
- **Commits**: 77e7414

### ✅ Tópico 238 — Som preso
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F38, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 198 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Nada no jogo. O palco ganhou um código que roda antes do jogo, usado aqui para anotar toda fonte de som que começa e ainda não acabou.
- **Verificação**: `saida.txt`: 10 minutos de jogo em cada região, acelerado, limpando com as oito ferramentas, segurando o E e andando. A contagem, feita com a pessoa parada depois de 7 s, ficou entre 4 e 6 na praça, 4 e 5 na feira e 4 no parque, sem crescer. O que fica aberto é quase só o que repete (ambiente e música); foram criadas 2.878 fontes ao todo e o console ficou sem erro. Prova em [provas/F38](provas/F38/prova.md).
- **Arquivos**: `docs/historico/progresso/provas/F38/prova.md`
- **Commits**: 9de3e33

### ✅ Tópico 239 — O robô termina tudo
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F39, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 197 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: O que o robô deixava para trás, o motivo e onde corrigi: Loja 7 da praça: nada voltava à praça depois do final (robô: uma última volta nas três regiões); Barracas 5 a 7 da feira: o robô desistia para sempre depois de uma tentativa presa (robô: tenta os quatro lados e tenta de novo na última volta); Muda `tree-7` e um brinquedo do parque: preso: a barraca e a caçamba ficavam com o E (travaria uma pessoa também) (jogo: o conserto pronto e mais perto vence a estação); Cidade 100% mesmo com tudo feito: o jogo só media no instante em que a última região ficava limpa (jogo: mede também depois, com fogos e troféu). A conta da Cidade 100% também passou a olhar as lojas e a não aceitar lista com buracos.
- **Verificação**: `saida.txt`, de `scripts/robo/cidade-100.ts`: nas sementes 1, 2 e 3, praça com 8 consertos e 8 lojas, feira com 8 barracas, parque com 21 plantas e brinquedos e Cidade 100%. O tempo total foi de 4h02 a 4h08. Prova em [provas/F39](provas/F39/prova.md).
- **Arquivos**: `src/regras/final/final.ts`, `src/regras/jogador/ponto-ao-alcance.ts`, `src/desenho/cena/partes-da-cena.ts`, `src/regras/partida/passo.ts`, `src/desenho/cena/cena.ts`
- **Commits**: 2433430

### ✅ Tópico 240 — Área 8 presa no começo
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F40, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 178 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: A regra da D8 já estava no jogo (F07: o concreto só libera com 4 áreas limpas, e a mira diz quantas faltam). Mudou o robô: ele agora compra as ferramentas com o dinheiro que junta, em uma ordem dada, deixa para depois o que ainda não consegue (sem ferramenta, preso, ou duro demais) e solta o botão entre um lançamento e outro do gancho.
- **Verificação**: `saida.txt`, de `scripts/robo/ordens-de-compra.ts`, semente 1: as cinco ordens de compra terminam a praça, em 2h24, 2h26, 2h40, 2h27 e 2h27. A rota `expensive` leva 1h43m, acima do mínimo de 1h40. As ordens comprando tudo passam da faixa de 2h20 do D1; o ritmo é o próximo item. Prova em [provas/F40](provas/F40/prova.md).
- **Arquivos**: `docs/historico/progresso/provas/F40/prova.md`
- **Commits**: 53ef3b3
