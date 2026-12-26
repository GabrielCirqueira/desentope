# Progresso do Roadmap — Lote 11 (Terminar o jogo: ferramentas, lojas e moradores)

> Detalhamento dos tópicos 201 ao 220.
>
> Cada tópico veio de um item da lista [FALTA.md](../FALTA.md). O texto é da época; os caminhos em **Arquivos** são os de hoje, depois da reforma do código.

---

### ✅ Tópico 201 — Palco de provas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F01, em [FALTA.md](../FALTA.md)
- **Implementação**: `src/aplicacao/desenvolvimento/palco.ts` e `stage-look.ts`: `window.__palco`, só em desenvolvimento e só com `?palco`. Tem `montar`, `passo`, `tecla`, `segurar`, `soltar`, `mouse`, `roda`, `olharPara` e `foto`. `montar` grava a partida com `saveGame`, lê com `loadGame` e abre com `restoreState`, como quem continua uma partida. Com o palco ligado, o relógio da página é o do palco: só anda com `passo(n)`. As animações andam em todos os passos e só o último se desenha. `node scripts/prova.ts F01` sobe o jogo se preciso, abre o Chrome sem janela e grava as fotos. Leva uns 16 segundos. `session.ts` perdeu a troca de região para `region-travel.ts`, e ficou com 300 linhas. Defeitos do jogo que o palco mostrou, já consertados: **Ninguém chegava à padaria.** Ela fica do outro lado da rua, e a rua era parede. A faixa de pedestres agora se pisa. O pé de cabra não aparecia com o Escovão na mão. O aviso "Tinha dinheiro dentro!" saía coberto por uma placa azul vazia. As moedas subiam todas à mesma altura, como uma placa. O pedido "não consigo chegar na padaria" se cumpria no instante em que era aceito. A faixa "Praça 100% limpa" aparecia ao trocar de região, e com o nome errado na feira e no parque. Os tomates da barraca flutuavam na altura da cabeça do vendedor. Robô, semente 1: só limpando, 2h02m57, igual a antes. Fazendo tudo, 2h15m57 (era 2h15m09), porque o pedido da porta deixou de se cumprir sozinho.
- **Verificação**: `1-barraca`: a barraca de frutas montada, de frente e inteira, sem nada na frente. O vendedor está de costas (assunto do F30). `2-crianca`: o balanço montado e o menino nele, com a gangorra e o escorregador atrás. As pernas dele somem no chão (assunto do F34). `3-moedas`: a máquina já arrancada, umas 15 moedas no ar em alturas diferentes e "+$60". `4-pe-de-cabra`: a porta fechada da padaria, o anel em dois terços e o pé de cabra vermelho à direita, sem o Escovão. `5-cartao`: Léo de frente e o cartão "Minha bola caiu no monte!", com barra e prêmio de $125. `6-cartao-escondido`: a mesma cena depois da tecla J. O cartão sumiu e a seta ficou. Prova em [provas/F01](provas/F01/prova.md).
- **Arquivos**: `src/aplicacao/desenvolvimento/palco.ts`, `src/aplicacao/desenvolvimento/palco-olhar.ts`, `src/aplicacao/partida/sessao.ts`, `src/aplicacao/partida/viagem-entre-regioes.ts`, `src/aplicacao/principal.ts`, `src/regras/jogador/chao.ts`
- **Commits**: 73f1d1b

### ✅ Tópico 202 — Rastelo
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F02, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 149 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: As folhas grudam no rastelo (`src/regras/ferramentas/rastelo/rastelo.ts`, campo `rakeLoad`, por área) e só vão para a mochila ao soltar. Limite de 12 no nível 1, mais 2 por nível. Folha solta por onde os dentes passam também gruda. O que não cabe na mochila cai no chão, solto. Rastelo cheio paga 25% a mais por folha, na hora de soltar. A carga entra na partida salva e é conferida ao abrir. Partida antiga, sem o campo, abre igual. Desenho em `src/desenho/ferramentas/rastelo/folhas-presas.ts`: até 24 folhas numa malha só, mais um volume que cresce com a carga, seguindo o rastelo com 0,1 s de atraso. As ferramentas foram reposicionadas na mão: o cabo vem do canto e a cabeça aparece no meio da tela. Segurando, o rastelo desce até o chão. O robô solta o rastelo quando ele enche ou quando já tem o que a mochila aguenta.
- **Verificação**: Seis fotos na mesma partida, com rastelo no nível 2 (limite 14): `1-cravar`: anel começando, "3 juntas", três folhas nos dentes e a mochila em 0. `2-juntar`: a pessoa recuou, "6 juntas", o montinho cresceu junto ao rastelo. `3-cheio`: anel completo, "14 juntas: solte!", monte de folhas em volta dos dentes. `4-soltar`: o volume sumiu, as folhas começam a subir, mochila em 14 e "+$4". `5-voando`: folhas espalhadas pelo ar, a caminho da mochila. `6-mochila`: chão limpo na frente do rastelo, 14 de 43 na mochila, $4 no bolso. O monte caiu de 24 para 10 folhas. Conferido também pelas regras, fora da tela: 12 folhas levam 2,63 s parado e 1,38 s recuando (os dois tempos incluem firmar a mira). Partida salva com 12 no rastelo abre com 12 e elas entram na mochila. As 10 folhas soltas da área grudaram ao passar. Com a mochila cheia, as 10 que tinham lugar caíram no chão e 2 ficaram no rastelo. O som de folha ao soltar está ligado ao acontecimento; foi conferido no código, porque o palco não grava áudio. Robô, semente 1: só limpar 2h02m36 (antes 2h02m57) e tudo 2h15m48 (antes 2h15m57). O robô passou 92 folhas da praça pelo rastelo, em cargas de até 12, e terminou com o rastelo e a mochila vazios: tudo vendido. Prova em [provas/F02](provas/F02/prova.md).
- **Arquivos**: `src/desenho/ferramentas/rastelo/folhas-presas.ts`, `src/regras/ferramentas/rastelo/rastelo.ts`, `src/configuracao/ferramentas/comum/sensacao-na-mao.ts`, `src/regras/lixo/alvos`, `src/configuracao/ferramentas/rastelo/folhas-no-rastelo.ts`, `src/desenho/ferramentas/comum/comportamento.ts`
- **Commits**: 68f6cbe

### ✅ Tópico 203 — Gancho
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F03, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 150 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: O clique lança o gancho (`src/regras/ferramentas/gancho/gancho.ts`): 0,3 s de ida, prende no que ele tira ou volta vazio em 0,3 s. O alcance é de 6 m e cresce com o nível. A garra se solta do cabo e voa; a corda é uma linha de 12 pontos, curva quando frouxa e reta quando a pessoa recua (`src/desenho/ferramentas/gancho/gancho-lancado.ts`, `rope.ts`). Recuando, a força é de 100%; parado, 40%. Preso, o alvo não escapa enquanto a pessoa recua. Pneu e metal saem em fila e vêm rolando até a pessoa em 0,6 s (`src/desenho/ferramentas/gancho/pecas-rolando.ts`). O objeto grande treme, inclina aos poucos até 12 graus para quem puxa e solta com um tranco de câmera, que respeita a opção de tremor. Soltar o botão traz o gancho de volta e o progresso fica: o recuo antigo saiu. Consertado no caminho: o objeto solto atravessava a câmera quando o caminhão estava atrás; monte salvo pela metade reabria desenhado inteiro; o tremor da feira e do parque usava os números da praça; a mira não procurava alvos além de 4 m, apesar do alcance maior.
- **Verificação**: `1-voando`: a garra no ar, perto da geladeira, com a corda em curva e o cabo na mão sem a garra. `2-preso`: a garra na base da geladeira e o anel começando. `3-esticado`: a pessoa recuou e a corda ficou reta. `4-inclinado`: anel em 93% e a geladeira tombada para a frente, com o topo aparecendo. `5-solto`: ela já saiu do chão, com faíscas onde estava, e $11.403 no bolso. `6-indo-embora`: a geladeira pequena no céu, à direita do contador, girando rumo ao caminhão amarelo; a garra de volta ao cabo. A bicicleta dourada é um raro que estava escondido ali. `7-pneu-rolando`: um pneu em pé, de frente, rolando do monte até a pessoa, com 1 na mochila. Medido pelas regras: em 1 s, dano de 1,60 parado e 4,00 recuando, exatamente 40%. Sem alvo, o gancho vai em 0,3 s, volta em 0,3 s e espera outro clique. Dois segundos depois de soltar o botão, o dano do objeto era o mesmo. Robô, semente 1: só limpar 2h02m54 (antes 2h02m36) e tudo 2h16m07 (antes 2h15m48). A diferença é o tempo de lançar. Prova em [provas/F03](provas/F03/prova.md).
- **Arquivos**: `src/desenho/ferramentas/gancho/pecas-rolando.ts`, `src/desenho/ferramentas/gancho/gancho-lancado.ts`, `src/regras/ferramentas/gancho/gancho.ts`, `src/desenho/ferramentas/gancho/corda.ts`, `src/desenho/lixo/pecas/pecas-a-caminho.ts`, `src/configuracao/ferramentas/gancho/gancho-na-tela.ts`
- **Commits**: a052ebc

### ✅ Tópico 204 — Pá
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F04, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 153 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: Barrinha ao lado da mira (`src/interface/painel/mira/barrinha-da-pa.ts`): sobe em 0,7 s, com a faixa clara de 70 a 88%. Dentro da faixa ela fica verde; soltou fora, vermelha. A pá segue a barrinha: mergulha no começo, sobe com o torrão crescendo na lâmina e joga por cima do ombro (`src/desenho/ferramentas/pa/pa.ts`). O torrão voa pesado até a mochila em 0,55 s. É de lama ou de concreto, conforme o monte. Som de pá ao jogar, com um toque a mais quando cai na faixa.
- **Verificação**: `1-vazia`: barrinha no começo, faixa clara à vista, a lâmina baixa e sem torrão. `2-meia`: barrinha na metade, um torrão pequeno na lâmina. `3-na-faixa`: barrinha verde dentro da faixa clara, torrão maior, pá levantada. `4-jogando`: a lâmina subiu à direita e o torrão já saiu dela, com 6 na mochila. `5-torrao-no-ar`: o torrão no alto, vindo para a pessoa, e a pá voltando ao lugar. Peças tiradas numa jogada, mesma partida e mesma força: 5 segurando até o fim (normal), **10 na faixa (o dobro)**, 2 soltando na metade e 2 passando da faixa. A metade de 5 é 2,5; a sobra fica guardada no monte para a próxima. Robô, semente 1, só limpar: 2h02m54, igual a antes. Prova em [provas/F04](provas/F04/prova.md).
- **Arquivos**: `src/desenho/ferramentas/pa/pa.ts`, `src/interface/painel/mira/barrinha-da-pa.ts`, `src/desenho/ferramentas/comum/ferramenta-na-mao.ts`, `src/configuracao/ferramentas/pa/pa-na-tela.ts`, `src/desenho/ferramentas/comum/comportamento.ts`, `src/regras/lixo/alvos`
- **Commits**: 9942dc3

### ✅ Tópico 205 — Machado e marreta
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F05, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 153 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: Os dois entraram na barraca e na barra (teclas 7 e 8), com ícone. Antes não havia como comprá-los. **Machado** (`src/regras/ferramentas/golpe/golpe.ts`): cada clique é um golpe de 0,45 s, e o dano só entra quando a lâmina encosta. **Marreta:** segurar levanta em 0,6 s, soltar desce em 0,15 s, com a força do quanto subiu. Uma tora ou um bloco de concreto fica em pé na frente do monte (`src/desenho/ferramentas/golpe/golpe.ts`, `breakable.ts`). A tora tomba mais a cada golpe e abre em duas metades. O bloco ganha riscos escuros e quebra em 6 pedaços. 8 lascas por golpe. O tremor é fraco e passa pela opção de tremor da câmera. O dinheiro e as quatro melhorias foram para o canto de cima, porque cobriam a ferramenta.
- **Verificação**: `1-machado-levantado`: o machado no alto, à direita, inteiro, com a mira livre sobre a tora em pé. `2-machado-rachando`: depois do segundo golpe, a tora tombada para a esquerda e lascas saltando. `3-machado-duas-metades`: no terceiro golpe a tora abriu em duas metades caindo para os lados, com 1 na mochila; a próxima já aparece atrás. `4-marreta-levantada`: a marreta no alto, inteira, e o bloco sem riscos. `5-marreta-riscos`: um golpe depois, dois riscos escuros em ziguezague cruzando o bloco. `6-marreta-pedacos`: o bloco quebrado em pedaços, abertos para os lados, com 1 na mochila. Dano por golpe na partida das fotos: 4,83 do machado (a peça saiu no terceiro) e 17,6 da marreta (saiu no segundo). Robô, semente 1, só limpar: 2h02m54, igual a antes. Prova em [provas/F05](provas/F05/prova.md).
- **Arquivos**: `src/desenho/ferramentas/golpe/peca-que-quebra.ts`, `src/desenho/ferramentas/golpe/golpe.ts`, `src/regras/ferramentas/golpe/golpe.ts`, `src/configuracao/ferramentas/golpe/golpe-na-tela.ts`, `src/desenho/lixo/pecas/efeitos-da-puxada.ts`, `src/configuracao/ferramentas/comum/ferramentas.ts`
- **Commits**: 320f41c, e585c73

### ✅ Tópico 206 — Mangueira
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F06, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 154 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: Todo monte ganhou uma camada de lama no desenho. A mangueira a tira de cima para baixo em 2 s no nível 1, e menos nos outros (`src/regras/ferramentas/mangueira/jato.ts`, `src/desenho/ambiente/materiais/sombreador-da-luz.ts`). Monte lavado paga 20% a mais, na hora. A mira mostra "Lavar", "Lavado +20%" e, com a ferramenta de tirar, "Puxar · Lavado +20%". O quanto foi lavado fica salvo. Folha e garrafa soltas andam para longe a 2 m/s enquanto a água bate nelas. No lodo, um risco de 0,4 m. O jato para no chão, na linha da água, no monte ou na parede. O jato agora sai do bico da mangueira: antes nascia fora dele e sumia atrás da água.
- **Verificação**: `1-monte-sujo`: o monte de sacolas todo marrom e "Lavar" na mira. `2-metade`: o jato no monte; as sacolas de cima já claras e azuladas, as de baixo ainda marrons. `3-lavado`: cinza e azul até o chão, com "Lavado +20%". Ao lado, os montes que não foram lavados seguem marrons. `4-garrafa-antes`: a garrafa boiando logo abaixo da mira, com duas latas adiante. Ela é pequena e só a ponta sai da água. `5-garrafa-empurrada`: a garrafa foi para bem acima da mira. `6-risco-no-lodo`: um risco estreito de água limpa no lodo, acabando onde o jato bate. Medido pelas regras: 2,02 s para lavar um monte de metal; 20% do valor da mochila entrou na hora; salvo e aberto, o monte continua lavado. A garrafa andou 0,47 m em 0,4 s de botão mais o tempo de um quadro de saída. Robô, semente 1, só limpar: 2h02m54, igual a antes. Prova em [provas/F06](provas/F06/prova.md).
- **Arquivos**: `src/regras/ferramentas/mangueira/jato.ts`, `src/desenho/lixo/alvos/reservas-dos-alvos.ts`, `src/desenho/cena/instancias/reserva-de-instancias.ts`, `src/regras/lixo/alvos`, `src/regras/lodo`, `src/interface/painel/mira/nome-do-alvo.ts`
- **Commits**: 5ef7e56

### ✅ Tópico 207 — A mira explica
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F07, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 145 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: A faixa da mira mostra o desenho da ferramenta, o nome e a tecla. Sem ela, cadeado e "Na barraca". Longe, um X e "Chegue perto". Clicar com a errada dá batida seca e o espaço da certa balança (`src/interface/painel/bolso/barra-de-ferramentas.ts`). Os montes e objetos grandes do concreto ficam presos até 4 áreas limpas (`src/regras/lixo/areas/area-presa.ts`), com cadeado e quantas faltam. Na feira e no parque a mira pedia a ferramenta errada nos montes cujo material muda de área para área. Agora cada alvo guarda o próprio material.
- **Verificação**: `1-tem-mas-outra-na-mao`: vassoura na mão, monte de garrafas. A faixa diz "3", o desenho e "Pegador"; o espaço 3 está amarelo. `2-nao-comprou`: monte de pneus sem gancho. Cadeado na mira, e na faixa cadeado, desenho do gancho e "Na barraca". `3-longe`: pegador na mão e o monte a 5,5 m. X na mira e "Chegue perto". `4-clicou-errada`: depois do clique, o espaço 3 aparece torto, no meio do balanço. `5-area-8-presa`: duas áreas limpas, monte de concreto. Cadeado e "Limpe mais 2 áreas". Medido pelas regras, 10 s batendo no concreto preso com pá, gancho e marreta: 176 de 176 peças no lugar, dano zero, aviso seco nas três. Com 4 áreas limpas fica livre. Partida salva com uma peça já tirada abre livre. Nos montes da feira e do parque, a ferramenta pedida é a do material que se vê. Robô, semente 1: só limpar 2h02m54, igual a antes. Rota `expensive` 1h44, rota sorteada 1h56. Prova em [provas/F07](provas/F07/prova.md).
- **Arquivos**: `src/interface/painel/mira/nome-do-alvo.ts`, `src/regras/lixo/alvos/alvo-na-mira.ts`, `src/regras/lixo/areas/area-presa.ts`, `src/regras/lixo/alvos`, `src/regras/lixo/espalhamento/espalhar.ts`, `src/regras/ferramentas/comum/posse-e-troca.ts`
- **Commits**: 62bd39a

### ✅ Tópico 208 — Vender com gosto
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F08, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 147 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: Segurando E, as peças saem da mochila em arco e caem na caçamba, devagar no começo e rápido no fim. Cada uma paga ao cair, com a moeda mais aguda a cada queda (`src/regras/comercio/venda.ts`, `src/desenho/comercio/lixo-caindo-na-cacamba.ts`). O anel da mira enche com a venda. O visor da caçamba conta junto. No fim a tampa cai, quica e bate. Acima da mira, "+$194" e "Carga cheia +10%". Vale também na feira e no parque, que antes não mostravam nada ao vender.
- **Verificação**: Uma venda só, mochila cheia de 68 peças, em cinco momentos: `1-antes`: $100, mochila "CHEIA", tampa aberta. `2-comeco`: $107, mochila em 62. Sacolas em arco, da mochila à caçamba, e o anel começando. `3-no-meio`: $157, mochila em 32. Agora voam garrafas, muito mais juntas, e o anel passou da metade. `4-tampa-caindo`: $294, mochila em 0, a tampa já inclinada, "+$194" e "Carga cheia +10%". `5-fechada`: a tampa deitada na borda, e o visor da caçamba em 194. Vi também uma venda na feira, com tábuas, e soltei no meio: parou em $182 com 43 das 68 na mochila. Medido pelas regras: 5 peças em 0,9 s, 28 em 1,2 s, 208 em 2,48 s; 7.411 peças levam o mesmo que 208. O som eu não ouvi, só conferi que o tom vai de 1 a 1,9 na conta. Robô, semente 1: só limpar 2h03m27 (era 2h02m54), porque vender pouco agora leva um pouco mais. Fazendo tudo, 2h16m35. Prova em [provas/F08](provas/F08/prova.md).
- **Arquivos**: `src/desenho/comercio/lixo-caindo-na-cacamba.ts`, `src/desenho/comercio/tampa-da-cacamba.ts`, `src/regras/comercio/venda.ts`, `src/desenho/comercio/venda.ts`, `src/desenho/comercio/cacamba.ts`, `src/desenho/lixo/montes/impactos.ts`
- **Commits**: 826427e

### ✅ Tópico 209 — Barraca: antes e depois
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F09, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 146 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: A barraca foi refeita com a tela `Barraca` do design: à esquerda as 8 ferramentas e Força, Velocidade e Mochila; à direita o escolhido, com imagem, para que serve, nível, antes e depois, próximo marco e botão (`src/interface/telas/barraca/barraca.ts`, `shop-items.ts`, `shop-detail.ts`). Os números saem das mesmas contas que o jogo usa. Clique, setas e controle escolhem; apertar o já escolhido leva ao botão.
- **Verificação**: `1-ferramenta-com-nivel`: Rastelo, "Nível 3 de 10", "16 folhas → 18 folhas", o marco do nível 5 e "Melhorar $412". `2-ferramenta-que-falta`: Machado apagado, "Você ainda não tem" e "Comprar $3.000". `3-melhoria-comum`: Mochila, "68 peças → 85 peças", "Melhorar $916". `4-sem-dinheiro`: com $90, o Gancho mostra "Falta $9.032" num botão escuro; os artigos que não dá para pagar ficam brancos ou bege. Comparei com a tela do design: as duas colunas, o título, o dinheiro, o botão Fechar, as cores dos quadradinhos e o painel azul batem. A diferença é a grade de ferramentas, com 4 por linha em vez de 3, porque agora são 8. Comprei o machado na foto 2: foi para a mão na hora, a loja ainda estava aberta aos 0,7 s e já fechada aos 0,9 s. Prova em [provas/F09](provas/F09/prova.md).
- **Arquivos**: `src/interface/telas/barraca/artigos.ts`, `src/interface/telas/barraca/barraca.ts`, `src/interface/telas/barraca/artigo-escolhido.ts`, `src/regras/ferramentas/comum/gestos.ts`, `src/interface/pecas/cartao-de-melhoria.ts`, `src/aplicacao/abertura/fluxo-das-telas.ts`
- **Commits**: 8682581

### ✅ Tópico 210 — Todas as ferramentas na mão
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F10, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 144 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: Toda troca leva 0,25 s: na primeira metade a velha desce, na segunda a nova sobe. O Escovão, que antes sumia de uma vez, entra na mesma troca. O pé de cabra também. A máquina do Escovão no nível mais alto cobria a mira: agora é mais baixa e chega mais perto conforme se olha para baixo. `make medir` voltou a funcionar no WSL.
- **Verificação**: Nove fotos, uma por ferramenta. Tirei cada foto com e sem a ferramenta e medi, na diferença, o ponto dela mais perto do centro (em 1600 × 900; o mínimo pedido é 60): Escovão nível 10: 75; Rastelo: 180; Pegador: 231; Pá: 218; Gancho: 205; Mangueira: 237; Machado: 224; Marreta: 197; Pé de cabra: 287. Todas aparecem inteiras. A mangueira sai pelo canto de baixo, porque continua até a pessoa, e a máquina do Escovão, de 3,8 m de largura, encosta nos dois lados. A troca, vista quadro a quadro do Escovão para o gancho e de volta: aos 5 quadros a velha está descendo, aos 11 a nova aparece embaixo e aos 16 está no lugar. O Escovão no máximo, em seis inclinações do olhar: do horizonte até cerca de 23 graus para baixo, a mira fica livre, acima da máquina. Olhando para o chão perto dos pés, a máquina fica no centro da tela, em cima do chão que está limpando. O robô limpa a praça em 2h02m46 (antes 2h02m54). `make medir` no Normal: mediana 4,2 ms, 1% em 6,3 ms, 290 desenhos, 776 mil triângulos (antes 4,3 / 7,1 / 285 / 825 mil). Prova em [provas/F10](provas/F10/prova.md).
- **Arquivos**: `src/desenho/lodo/escovao.ts`, `src/desenho/ferramentas/comum/ferramenta-na-mao.ts`, `src/regras/lodo`, `src/desenho/ferramentas/comum/modelo-na-mao.ts`, `src/configuracao/lodo/escovoes.ts`, `src/configuracao/ferramentas/comum/sensacao-na-mao.ts`
- **Commits**: 57e0e1c

### ✅ Tópico 211 — Níveis 5 e 10
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F11, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 155 ([lote 8](PROGRESSO_ROADMAP_8.md))
- **Implementação**: As regras dos marcos ficam em `src/configuracao/ferramentas/comum/marcos-de-nivel.ts` e `src/regras/ferramentas/comum/marcos-de-nivel.ts`. Só o Pegador já mudava de verdade; as outras quatro só tinham o texto na barraca. Um anel no cabo mostra o marco: branco no 5, laranja no 10. Rastelo: varre também garrafa e papel soltos (as folhas giram num funil e as soltas a 1,6 m vêm sozinhas); Pegador: as peças saem de 2 em 2 no mínimo (de 3 em 3 no mínimo); Pá: faixa clara de 0,63 a 0,95 (era 0,70 a 0,88) (cheia, leva no mínimo um quarto do monte); Gancho: duas garras, 2 peças no mínimo (recuar 0,35 s arranca o objeto grande); Mangueira: leque com 1 m de largura (era 0,4) (lava também o que está a 2,4 m de onde bate).
- **Verificação**: Rastelo 5: cinco garrafas juntas nos dentes, "5 juntas", anel branco. Rastelo 10: 24 folhas girando num funil em cima dos dentes, anel laranja. Pegador 5: a primeira puxada, com Força 1, trouxe 2 peças; garrafa, lata e galão no ar. Pegador 10: a primeira puxada trouxe 5 peças de uma vez; seis no ar na segunda. Pá 5: a barrinha verde com a carga em 0,65, que antes era cedo demais. Pá 10: com Força 1, um monte de 126 peças caiu para 94, um quarto. Gancho 5: a corda no ar com as garras sobre o monte de pneus; 3 pneus na mochila na primeira puxada. Gancho 10: com Força 1, a geladeira tinha cedido 0,1% parada; recuando, saiu em 21 passos (0,35 s) e aparece no ar. Mangueira 5: o leque e o risco largo no lodo, com o piso azul aparecendo. Mangueira 10: os respingos em roda; o monte mirado e o vizinho, a 2,2 m, chegaram juntos a 100% lavados. Prova em [provas/F11](provas/F11/prova.md).
- **Arquivos**: `src/desenho/ferramentas/comum/anel-de-nivel.ts`, `src/configuracao/ferramentas/comum/marcos-de-nivel.ts`, `src/desenho/ferramentas/rastelo/folhas-presas.ts`, `src/regras/lixo/alvos`, `src/regras/ferramentas/rastelo/rastelo.ts`, `src/desenho/ferramentas/gancho/gancho-lancado.ts`
- **Commits**: 0ca08e9

### ✅ Tópico 212 — Níveis 15
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F12, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 195 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Escovão: limpando, a faixa cresce 30 cm para cada lado em 0,5 s, com espuma nas duas bordas. Ganhou os níveis 11 a 20. Rastelo puxa folha solta a até 3 m. Pegador recolhe o solto sob a mira e o que está até 2 m atrás. Pá cheia na faixa certa, com a caçamba na mira a até 8 m, arremessa direto e vende na hora. Gancho prende 4 peças. Mangueira lava o monte e o chão em volta. Machado tira a madeira em 2 golpes. Marreta abala o vizinho. Anel azul no cabo das ferramentas e no guidão da máquina do Escovão. Os textos da barraca dizem o efeito de cada uma.
- **Verificação**: Escovão: a máquina com o anel azul no meio do guidão e a espuma branca nas duas pontas da faixa. Rastelo: cinco folhas saem de perto do jogador, "juntas" sobe, e o anel azul aparece no cabo. Pegador de costas para as garrafas: a mochila marca 4 sem nada na frente. Pá: "+$10.956" com a caçamba na mira a 7,7 m, o monte cai de 176 para 132 e a mochila fica em 0. Gancho nos pneus: a primeira puxada traz 6 peças, contando as 4 presas. Mangueira: o monte lavado e a água molhando o chão em volta. Machado: o monte de madeira vai de 150 para 75 e depois para 0, em dois golpes. Marreta: o vizinho do monte batido também recebe dano (0 para 496). O robô, semente 1, só limpando: praça em 2h02m46, igual a antes; cidade em 3h36, dentro de 3h a 3h50. Prova em [provas/F12](provas/F12/prova.md).
- **Arquivos**: `src/regras/lixo/alvos`, `src/regras/ferramentas/pa/pa.ts`, `src/regras/ferramentas/pegador/catar.ts`, `src/desenho/lodo/espuma-da-borda.ts`, `src/configuracao/ferramentas/comum/marcos-de-nivel.ts`, `src/desenho/ferramentas/comum/anel-de-nivel.ts`
- **Commits**: 9ac1917

### ✅ Tópico 213 — Níveis 20
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F13, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 195 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Escovão 20 limpa correndo com a força inteira. Rastelo 20: ao soltar, o monte mirado vem inteiro. Pegador 20 esvazia o monte de garrafas só de mirar, 8 por segundo. Pá 20 leva metade do monte. Gancho 20 prende e puxa dois objetos grandes a até 5 m. Mangueira 20 limpa lodo na largura do Escovão 5. Machado 20: a madeira cai num golpe. Marreta 20: uma rachadura de 4 m corre pelo chão e quebra o que está nela. Anel dourado no cabo. Parque: montes da 1ª área 4 vezes maiores. Corrigido o Escovão que não recolhia com a mochila cheia e o carrinho vazio.
- **Verificação**: Escovão correndo: rastro de chão limpo atrás da máquina, com o anel dourado no guidão. Rastelo: o monte de 24 folhas vira 0 e a mochila marca 24. Pegador sem clicar: em 3 s saíram 24 garrafas. Pá: o monte de lama cai de 126 para 63. Gancho: duas cordas, uma em cada sofá (alvos 152 e 153), e os dois cedem juntos. Mangueira: o jato abre um risco largo de chão limpo. Machado: o monte de 150 some num golpe. Marreta: o zigue-zague da rachadura no chão; os dois montes em linha vão de 176 para 0. Tempo por área no nível 20 (robô, parque, segundos): 1: 131 (206; 224; 174; 321; 143); 2: 133 (215; 227; 163; 270; 151); 3: 126 (198; 205; 153; 297; 162). Todas as áreas passam de 120 s. Cidade inteira, semente 1: 3h38 só limpando e 4h07 fazendo tudo. Praça só limpando: 2h02m46, sem mudança. Prova em [provas/F13](provas/F13/prova.md).
- **Arquivos**: `src/regras/ferramentas/comum/niveis-altos.ts`, `src/regras/lixo/alvos`, `src/desenho/ferramentas/golpe/rachadura-no-chao.ts`, `src/desenho/ferramentas/gancho/segunda-corda.ts`, `src/configuracao/ferramentas/comum/marcos-de-nivel.ts`, `src/regras/lixo/alvos/regra-por-tipo.ts`
- **Commits**: 62f2830

### ✅ Tópico 214 — Porta com o pé de cabra
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F14, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 166 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: O som `pe_de_cabra` toca no começo do esforço de cada tábua; `tabua` quando ela solta. A tábua gira, cai até o chão saindo da parede, fica 6 s e some. O cartaz voa e a lama escorre na terceira. A porta de aço agora sobe (antes encolhia para baixo), em 0,9 s, com a loja já montada atrás. Partida aberta com tábuas fora não repete a queda.
- **Verificação**: a 4. Padaria fechada; o pé de cabra entra sozinho; a primeira e a segunda tábua saem e ficam no chão. Soltei no meio: duas tábuas fora, dinheiro 430 (pagos 70), loja ainda fechada. Terceira tábua: cartaz no ar, placa "Padaria" e a porta ainda cobrindo a frente. e 8. A porta sobe de baixo para cima e a vitrine aparece. Padaria aberta, sem buraco na parede. Aberta de novo pelo salvamento com duas tábuas fora e paga: segurando E continuou sem cobrar (500 antes e depois). Quadro da troca: os passos em volta da terceira tábua levaram 4 ms ao todo, abaixo de 16 ms. Prova em [provas/F14](provas/F14/prova.md).
- **Arquivos**: `src/desenho/reabertura/porta-da-loja.ts`, `src/desenho/reabertura/reabertura.ts`, `src/configuracao/regioes/portoes-na-tela.ts`, `src/regras/reabertura/lojas.ts`, `src/regras/partida/eventos.ts`, `src/som/reacoes/som-de-cada-evento.ts`
- **Commits**: 404c507

### ✅ Tópico 215 — Loja aberta, moedas e aluguel
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F15, em [FALTA.md](../FALTA.md)
- **Completa**: tópicos 167 ([lote 9](PROGRESSO_ROADMAP_9.md)), 168 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: Vitrine com luz quente: um plano claro sobre o vidro, sem luz nova na cena. Um morador na porta de cada loja aberta; o padeiro na padaria. Aluguel pago: até 12 moedas voam em arco da porta até o contador de dinheiro, com o som e o "+$" que já existiam. Aluguel cheio: saquinho amarelo acima da porta, feito por código.
- **Verificação**: Rua sem loja aberta: portas de aço com tábuas. Com 4 lojas (padaria, mercado, farmácia e bar): o mercado aceso ao fundo, a sorveteria ainda fechada. Com as 8: a sorveteria aberta, acesa e com a moradora na porta. A vitrine da padaria de perto, iluminada, com o padeiro ao lado. A 20 m da floricultura, o saquinho amarelo aparece acima da porta, por cima da copa da árvore. e 7. As moedas saem da porta em arco até o contador, o aviso "+$264 Aluguel" aparece e o dinheiro vai de 0 para 264. Prova em [provas/F15](provas/F15/prova.md).
- **Arquivos**: `src/desenho/reabertura/loja-aberta.ts`, `src/desenho/reabertura/aluguel.ts`, `src/configuracao/regioes/portoes-na-tela.ts`, `src/desenho/reabertura/reabertura.ts`, `src/desenho/cena/partes-da-cena.ts`
- **Commits**: 28072bb

### ✅ Tópico 216 — Os 8 consertos em uso
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F16, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 165 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: Banco, mesa de café e balanço: E senta (ou balança) e a câmera fica ali até a pessoa andar. O balanço respeita a opção de movimento. Sentar na mesa de café derrubava a tela por falta de texto; corrigido. Moradores sentados no banco e na mesa; duas pessoas esperando no ponto de ônibus. Pipoca com cheiro no ar, árvore do canteiro crescendo em 1,5 s, carro passando no ponto a cada 4 minutos. O poste consertado acende e reforça os postes da área dele. A fonte consertada tem o som de água.
- **Verificação**: Sentado no banco, com a moradora ao lado. Sentado à mesa de café, com dois moradores e o vapor. O carrinho de pipoca com a pipoca pulando. A árvore já crescida no canteiro, depois do plantio. No balanço, com a armação em volta e o aviso "Balançou!". O ponto de ônibus com gente esperando e o carro azul passando na frente. O poste aceso. A fonte com o jato de água no alto. Prova em [provas/F16](provas/F16/prova.md).
- **Arquivos**: `src/desenho/praca/cenas-da-praca.ts`, `src/desenho/parque/passeio-no-brinquedo.ts`, `src/configuracao/praca/praca-viva.ts`, `src/configuracao/parque/brinquedos.ts`, `src/desenho/praca/vida-que-volta.ts`, `src/regras/parque/brinquedos.ts`
- **Commits**: 6e8447d

### ✅ Tópico 217 — Moradores
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F17, em [FALTA.md](../FALTA.md)
- **Completa**: tópicos 169 ([lote 9](PROGRESSO_ROADMAP_9.md)), 170 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: A gente da praça é desenhada por instâncias: 24 chamadas de desenho para qualquer número de pessoas. Andam, respiram, acenam, comemoram (área limpa, loja aberta, conserto), sentam e viram a cabeça para a pessoa. Quem aparece no meio da partida vem andando do canto da rua e espera antes de entrar no lodo. Quatro passantes novos chegam conforme as lojas reabrem. Partida aberta não faz ninguém chegar de novo: a troca de partida passou a ser percebida pela lista de alvos.
- **Verificação**: Seu Jorge andando na calçada, com as pernas abertas no passo. Parado, de frente, respirando. Acenando, com o braço direito levantado. Comemorando, com os dois braços para cima. Dois moradores sentados à mesa de café. Com a cabeça virada para a pessoa. A praça com todos presentes. Jorge vindo do canto da rua depois do primeiro conserto. Custo medido no computador com a placa de vídeo, ligando e desligando os moradores: entre 0,3 e 0,5 ms por quadro, com 13 pessoas. Prova em [provas/F17](provas/F17/prova.md).
- **Arquivos**: `src/desenho/moradores/gente-andando.ts`, `src/desenho/moradores/multidao.ts`, `src/desenho/moradores/moradores.ts`, `src/regras/moradores/moradores.ts`, `src/desenho/moradores/movimentos.ts`, `src/configuracao/moradores/moradores-na-tela.ts`
- **Commits**: cc34162

### ✅ Tópico 218 — Caramelo e o gato
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F18, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 171 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: O cachorro e o gato passaram a ter regra própria (`sim/pets.ts`): o Caramelo segue a 3 m, corre quando fica longe, senta quando a pessoa para e aponta um raro escondido com dois latidos, uma vez a cada 40 s. E perto de um deles faz carinho: rabo rápido e coração. O gato dorme num lugar limpo, muda a cada 5 minutos e foge de quem corre. Opção "Cachorro acompanha" na aba Jogo. Consertado no caminho: por resto de conta o cachorro ficava andando parado a 3 m e não sentava; e podia nascer em cima de um canteiro.
- **Verificação**: O Caramelo vindo atrás. Sentado, visto de lado. Na praça suja, parado olhando para o lado de um raro. O carinho, com o coração em cima. O gato dormindo no piso. O gato correndo depois que a pessoa correu para cima dele. No parque. 8. Na feira. A opção na tela. Desligada, o cachorro saiu de perto da pessoa e voltou para o lado do Léo. Latidos contados em 45 s de partida com um raro por perto: aos 0 e 0,5 s, e de novo aos 40 e 40,6 s. Prova em [provas/F18](provas/F18/prova.md).
- **Arquivos**: `src/regras/moradores/bichos.ts`, `src/desenho/moradores/bichos.ts`, `src/configuracao/moradores/bichos.ts`, `src/desenho/moradores/moradores.ts`, `src/configuracao/moradores/moradores-na-tela.ts`, `src/regras/raros/pista-de-raro.ts`
- **Commits**: d78ef04

### ✅ Tópico 219 — Pedidos completos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F19, em [FALTA.md](../FALTA.md)
- **Completa**: tópicos 172 ([lote 9](PROGRESSO_ROADMAP_9.md)), 173 ([lote 9](PROGRESSO_ROADMAP_9.md)), 174 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: "!" amarelo sobre quem quer pedir, que para e acena. Cartão novo à esquerda: retrato, nome, frase, prêmio e E. Aceito, vira o aviso pequeno com a tarefa, a barra e o prêmio. Anel de prazo em volta do retrato, contorno pontilhado amarelo no lugar ou no alvo, seta amarela na borda (espera quando a mochila está cheia). Cumprido, o cartão fica verde com o valor e sai em 2 s. O J esconde, ligado ao som do cartão. Ir embora recusa o pedido. Consertado: o ponto de um pedido antigo sobrava para o seguinte.
- **Verificação**: O "!" sobre o Seu Jorge, de longe. O cartão de fala à esquerda, sem cobrir quem fala. Com E, o estado passou a aceito. O aviso pequeno. O trecho marcado no chão sujo e o anel no retrato. A seta com a distância na borda. O cartão verde com +$840 (o dobro, dentro do prazo). Escondido com J. 8 e 9. Escalas 80% e 140%: nada se sobrepõe, como na de 100%. O contorno em volta do carrinho de mercado marcado para arrancar. No roteiro, afastar-se depois do cartão deixou o pedido desfeito, sem mudar o dinheiro. Prova em [provas/F19](provas/F19/prova.md).
- **Arquivos**: `src/interface/painel/pedidos/cartao-do-pedido.ts`, `src/desenho/pedidos/marcas-no-mundo.ts`, `src/interface/painel/avisos/reabertura.ts`, `src/desenho/moradores/moradores.ts`, `src/configuracao/pedidos/cartao-do-pedido.ts`, `src/regras/pedidos/pedidos.ts`
- **Commits**: 50b9876

### ✅ Tópico 220 — O robô cumpre os 10 pedidos da praça
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F20, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 173 ([lote 9](PROGRESSO_ROADMAP_9.md))
- **Implementação**: O robô vai até quem pede, aceita e cumpre só com as ferramentas da pessoa (`testes/robo`, roteiro `scripts/robo/pedidos-da-praca.ts`). O robô apontou quatro erros do jogo, consertados em `sim/request-goals.ts`: oferecia o que pedia ferramenta não comprada; oferecia objeto ou monte ainda travado; o "banco" contava os consertos por uma lista com buracos; e o "limpe o trecho" marcava onde a pessoa estava, mesmo limpo (pagava na hora), ou um chão coberto por um monte que ela não tirava.
- **Verificação**: Em `saida.txt`: os 10 pedidos da praça cumpridos e, em 200 sorteios com áreas e ferramentas variadas, 200 pedidos oferecidos e nenhum impossível. O pedido do conserto só aparece quando há um conserto liberado: no roteiro, com 8 áreas limpas. Prova em [provas/F20](provas/F20/prova.md).
- **Arquivos**: `src/regras/pedidos/metas-dos-pedidos.ts`, `src/regras/pedidos/pedidos.ts`
- **Commits**: ec9f891, c60a513
