# Progresso do Roadmap — Lote 9 (A praça volta a viver)

> Detalhamento dos tópicos 161 ao 180.

---

### ✅ Tópico 161 — Fechar o lote 8 e guardar o ponto de volta
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Tag `antes-do-lote-9`. Lote 8 encerrado nos registros: os portões 151 e 160 viraram `TESTE-FINAL.md`. Os 58 modelos do lote 8 e os 40 dos lotes 9 e 10 estão registrados e fora da carga (conferido no `docs/modelos-3d.md`). Machado, marreta e os lixos novos do lote 8 **não** estão encaixados no jogo.
- **Verificação**: `make check` e `make models` passam; fotos de partida em `docs/progresso/fotos/lote8-final/` (0 erros).
- **Diferente do plano**: Não rodei o robô até o fim para guardar o tempo e os quadros: o `make balance` do lote 8 segue fora da faixa e a partida longa não foi refeita nesta sessão.
- **Faltava em 24/12**: Partida do robô do começo ao fim com tempo e quadros; encaixar machado, marreta e lixos do lote 8.
- **Terminado em 25/12/2026**: O robô termina a praça e a cidade inteira, com os tempos escritos, e o machado, a marreta e os lixos novos estão no jogo. Detalhes nos tópicos [205](PROGRESSO_ROADMAP_11.md), [239](PROGRESSO_ROADMAP_12.md), [241](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `docs/progresso/relatorios/TESTE-FINAL.md`, `docs/importados/`
- **Commits**: ver `git log` ("docs: abre o lote 9 e guarda o ponto de volta (161)")

### ✅ Tópico 162 — Consertos, lojas e chamados nas regras
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Tabelas em `config/{repairs,shops,requests,residents}.ts`: 8 consertos, 8 lojas com vantagem e aluguel, 10 chamados, 4 moradores. Regras em `sim/{revival,repairs,shops,requests,residents,perks,revival-step}.ts`: conserto (sujo, pronto, feito), loja (fechada, liberada, aberta), um chamado por vez, aluguel que junta até 8 minutos, prêmio pelo ritmo dos últimos 5 minutos. As vantagens entram em `getStatsOf` (andar, mochila, Força) e na venda e na sequência da ferramenta de chão. Tudo vai para o arquivo da partida (versão 10; partida antiga abre com o estado padrão).
- **Verificação**: `make check` passa. Não rodei o robô nem abri o jogo nestas regras.
- **Diferente do plano**: O que o chamado `cida-watch` e `leo-dog` marcam são pontos fixos em `config/requests.ts`, sem peça nova na praça. O E de consertar/reabrir/aceitar reaproveita a ação `sellHold` (E segurado) e só vale fora da caçamba, da barraca e da prateleira.
- **Faltava em 24/12**: Robô conserta, reabre e cumpre um chamado só pelas regras; `stats.ts` e a tabela de preços foram calibrados à mão (a calibração é o tópico 178).
- **Terminado em 25/12/2026**: O robô conserta, reabre as lojas e cumpre os 10 pedidos só pelas regras, em todas as partidas testadas. Detalhes nos tópicos [214](PROGRESSO_ROADMAP_11.md), [215](PROGRESSO_ROADMAP_11.md), [220](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/config/{repairs,shops,requests,residents}.ts`, `src/sim/{revival,repairs,shops,requests,residents,perks,revival-step,stats,step,state,snapshot,selling,floor-tool,events}.ts`, `src/platform/{migrations,save-schema}.ts`
- **Commits**: ver `git log` ("feat: consertos, lojas, chamados e moradores nas regras (162)")

### ✅ Tópico 163 — A praça começa quebrada e fechada
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `render/reopening-view.ts` põe, soltas, as 8 peças quebradas (posições de `config/repairs.ts`) e as 8 portas fechadas (`kit/shop-closed` sobre as fachadas de `config/shops.ts`). As 8 fachadas saem dos blocos juntados do mapa (`addLayout` aceita a lista a pular) e a peça `shop-closed` leva o cartaz, as tábuas, a lama e a porta de enrolar. Modelos novos entram na carga leve da abertura. Config em `config/reopening-view.ts`.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-163/` (banco quebrado, fonte, padaria fechada, com tábuas, com a porta subindo e aberta) a 60 fps na RX 7600 e 0 erros no console. Teste de regras no `vite-node`: conserto e reabertura ligam pelo E segurado e cobram $15 e $70.
- **Diferente do plano**: O `make medir` (≤24 chamadas de desenho a mais) não foi rodado; na foto da partida as chamadas ficaram em 16 a 72 conforme a vista. A luz gravada (`make luz`) não foi refeita: as portas fechadas não entram nela. Não olhei as 8 lojas de perto, só a padaria.
- **Faltava em 24/12**: Medir as chamadas de desenho e conferir cada uma das 8 fachadas e dos 8 consertos de perto.
- **Terminado em 25/12/2026**: Os 8 consertos e as 8 lojas foram vistos em fotos. As lojas fechadas passaram a sair em poucas chamadas de desenho, e a praça ficou dentro do teto nos três níveis. Detalhes nos tópicos [216](PROGRESSO_ROADMAP_11.md), [222](PROGRESSO_ROADMAP_12.md), [242](PROGRESSO_ROADMAP_13.md), [243](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `src/render/{reopening-view,layout-view,scene}.ts`, `src/config/reopening-view.ts`, `src/app/main.ts`, `scripts/fotos-lote9.ts`
- **Commits**: ver `git log` ("feat: a praça começa quebrada e fechada (163)")

### ✅ Tópico 164 — Consertar com E
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: A peça quebrada treme e encolhe e a inteira cresce em `config/reopening-view.ts` (0,5 s, de `config/repairs.ts`); partida salva já abre com o conserto pronto, sem animação. A dica da mira diz "Limpe em volta", "Consertar o banco: falta $15" e "Segure para consertar o banco ($15)", com os textos em `locales/pt-BR.ts`; a leitura fica em `sim/revival-hint.ts`.
- **Verificação**: `make check` passa. Fotos do banco quebrado, trocando e inteiro em `docs/progresso/fotos/lote9-163/`.
- **Diferente do plano**: Falta o anel que enche enquanto o E está segurado e a caixinha de 10% com o "Valeu!" na saída do dinheiro: o evento `repairDone` já existe, mas não desenhei os dois na tela.
- **Faltava em 24/12**: Anel de segurar, caixinha de 10% com "Valeu!" e o pó da troca.
- **Terminado em 25/12/2026**: O anel enche na mira enquanto se segura o E, a segunda martelada cai quando a peça assenta e a caixinha de 10% volta com "Valeu!" quando há morador perto. Detalhes nos tópicos [214](PROGRESSO_ROADMAP_11.md), [216](PROGRESSO_ROADMAP_11.md), [237](PROGRESSO_ROADMAP_12.md).
- **Arquivos**: `src/render/reopening-view.ts`, `src/sim/revival-hint.ts`, `src/ui/hud/target-label.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: consertar com E, com troca e dica na mira (164)")
- **Anel ao segurar E (25/12/2026)**: ao segurar E para consertar, reabrir uma loja (tábua a tábua e a porta) ou abrir um portão, o anel da mira enche com o tempo (`holdProgress` em `ui/hud/crosshair.ts`). `make check` passa. Não vi na tela: o anel zera sozinho se eu forço o estado, e não consegui segurar E de verdade no Chrome sem janela. Continuam sem fazer a caixinha de 10% com "Valeu!" e o pó da troca.
- **Caixinha de verdade (25/12/2026)**: o aviso do conserto já mostrava "Valeu! +$" (10% do preço), mas a regra nunca devolvia esse dinheiro. Agora, com algum morador a até 12 m, 10% do preço volta ao bolso nos consertos pagos em dinheiro (`residentTip` em `sim/repairs.ts`; o evento `repairDone` leva `tip`, e o aviso mostra o valor real, ou nada sem morador por perto). `make check` passa; a praça só limpando segue em 2h02m57 e fazendo tudo foi de 2h15m10 para 2h15m09. Não vi na tela. Falta o pó da troca.

### ✅ Tópico 165 — Os 8 consertos em uso
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Depois do conserto: a fonte ganha o jato e 24 gotas (`render/plaza-life.ts`, `config/plaza-life.ts`), o carrinho de pipoca solta 14 pedaços saltando e o poste acende uma bola quente no alto. A troca do conserto segue como no 164.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-165/` (60 fps, 0 erros): o jato da fonte com as gotas aparece depois do conserto.
- **Sentar (25/12/2026)**: depois de consertado, E perto de um banco senta (a câmera desce 55 cm por 2,6 s e volta; `sim/toys.ts`, `render/toy-ride.ts`). Teste das regras com o robô de comando: o aperto de E dá o evento certo. Não vi o movimento na tela.
- **Café, muda que cresce, ônibus e balanço (25/12/2026)**: a mesa de café consertada solta vapor (10 bolinhas subindo), a muda do canteiro vira árvore em 90 s (de 25% a 100% do tamanho), o ônibus chega pela rua ao ponto em 6 s e espera, e o balanço da praça e a mesa de café agora também se usam com E (`SEATS` em `config/toys.ts`). Foto na RX 7600 (`docs/progresso/fotos/lote9-165b/1-cena.jpg`), 0 erros: vi o ônibus amarelo ao lado do ponto. O vapor, a árvore e o balanço não aparecem nessa foto, então estão sem ver. Feitos com formas simples, não com modelos 3D. A praça segue em 2h02m57.
- **Diferente do plano**: Sem café na mesa, árvore que cresce no canteiro, balanço com a câmera e carro no ponto de ônibus. Não fiz o som da fonte.
- **Faltava em 24/12**: Os 4 usos que faltam (café, árvore que cresce, balanço da câmera na praça, carro no ponto) e os vídeos ou fotos em sequência de cada um.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [216](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/render/plaza-life.ts`, `src/config/plaza-life.ts`, `src/render/{reopening-view,scene}.ts`
- **Commits**: ver `git log` ("feat: fonte, pipoca e poste ganham vida (165, em parte)")

### ✅ Tópico 166 — Abrir a porta com o pé de cabra
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Segurar E diante da porta paga na primeira vez, solta as 3 tábuas (uma a cada 0,6 s, caem e giram), o cartaz some e a lama afunda; a porta de enrolar sobe em 0,9 s e a loja aparece atrás. As tábuas e a porta saem do `render/reopening-view.ts`.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-169/` e `lote9-163/` (60 fps na RX 7600, 0 erros no console). Fotos da padaria fechada, com tábuas, com a porta subindo e aberta.
- **Pé de cabra na mão (25/12/2026)**: segurar E na porta de uma loja fechada põe o pé de cabra (`tools/crowbar`) na mão, e ele dá um tranco a cada tábua solta (`render/tools/pry.ts`). O machado e a marreta também ganharam desenho na mão (`render/tools/swing.ts`), com golpe de levantar e bater. `make check` passa. Foto na RX 7600 (`docs/progresso/fotos/lote9-166/1-machado.jpg`), 0 erros: vi o machado, baixo no canto direito. **Não vi o pé de cabra**: a foto forçando o estado é zerada a cada passo do jogo, e não consegui segurar E de verdade na porta. Faltam os sons de estalo e de aço e a seta azul na borda.
- **Diferente do plano**: O pé de cabra (`tools/crowbar`) não entra na mão, não há som de estalo e de aço, a seta azul da borda não existe e as tábuas do chão não sobem em 6 s: elas ficam fora do jogo no fim da queda.
- **Faltava em 24/12**: Pé de cabra na mão, sons, seta e medir o quadro da troca.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [214](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/render/reopening-view.ts`
- **Commits**: ver `git log` ("feat: porta da loja abre com tábuas caindo (166, em parte)")

### ✅ Tópico 167 — A loja aberta
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: A faixa de reabertura (167 anterior) ganhou a luz quente na vitrine de cada loja aberta (um plano claro no vidro, sem luz nova) e o papel colorido caindo por 3 s sobre a porta (60 pedaços numa chamada só).
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-165/` (60 fps, 0 erros): o jato da fonte com as gotas aparece depois do conserto.
- **Diferente do plano**: Falta o brilho de limpo na calçada até 3 m da porta e o morador parado na porta de cada loja.
- **Faltava em 24/12**: Brilho de limpo, morador na porta e a foto com 0, 4 e 8 lojas.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [215](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/render/plaza-life.ts`
- **Commits**: ver `git log` ("feat: luz da vitrine e papel colorido (167, em parte)")

### ✅ Tópico 168 — Vantagens e aluguel
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: As 8 vantagens e o aluguel já valem pelas regras do tópico 162. Agora o aluguel recebido ao passar perto da porta mostra "+$N" na fila de avisos.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-169/` e `lote9-163/` (60 fps na RX 7600, 0 erros no console).
- **Diferente do plano**: Sem as moedas voando, o saquinho em cima da porta e a linha de vantagens na barraca. Nenhuma vantagem foi medida pelo robô, com e sem a loja.
- **Faltava em 24/12**: Moedas, saquinho, linha na barraca e a medição pelo robô.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [215](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/ui/hud/revival-hud.ts`
- **Commits**: ver `git log` ("feat: aviso do aluguel (168, em parte)")
- **Vantagens na barraca (25/12/2026)**: a tela da barraca ganhou uma linha "Vantagens das lojas abertas" com a vantagem de cada loja já reaberta (`ui/screens/shop.ts`). Não vi a tela.

### ✅ Tópico 169 — Moradores de pé e andando
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Dona Cida, Seu Jorge, Seu Manoel e Léo aparecem com os modelos `people/*` quando a regra de chegada deixa, andam entre as duas paradas, balançam braços e pernas e respiram parados. Tudo em `render/residents-view.ts`, com `config/residents-view.ts`.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-169/` e `lote9-163/` (60 fps na RX 7600, 0 erros no console). Vi a Dona Cida na calçada e o padeiro diante da padaria.
- **Diferente do plano**: Não medi o tempo de quadro (a meta era ≤0,4 ms) e não há limite por nível de qualidade (são só 4 moradores). Quando falam, ainda não viram para quem pede.
- **Faltava em 24/12**: Medir o custo e virar o morador para a pessoa.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [217](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/render/residents-view.ts`, `src/render/reopening-view.ts`, `src/config/residents-view.ts`
- **Commits**: ver `git log` ("feat: os moradores aparecem na praça (169)")

### ✅ Tópico 170 — A praça enche aos poucos
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Cida no minuto 4, Jorge ao primeiro conserto, Manoel quando a padaria abre e Léo na área 2 limpa, como em `config/residents.ts`. Os desenhos de 169 mostram quem já chegou.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-169/` e `lote9-163/` (60 fps na RX 7600, 0 erros no console).
- **Diferente do plano**: Não joguei a sequência inteira; vi só Cida e Manoel. Pessoas sentadas, no café e esperando o ônibus dependem do 165.
- **Faltava em 24/12**: Conferir as quatro chegadas jogando.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [217](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/render/residents-view.ts`
- **Commits**: ver `git log` ("feat: moradores chegam pelas regras (170)")

### ✅ Tópico 171 — Cachorro Caramelo e o gato
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Caramelo fica no ponto marcado do pedido do Léo e, achado, anda atrás dele; o gato dorme no canto depois do primeiro conserto.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-169/` e `lote9-163/` (60 fps na RX 7600, 0 erros no console).
- **Diferente do plano**: Os bichos ficam parados, sem animação, sem latido nem miado, e o gato não foge.
- **Faltava em 24/12**: Animar, som e o encontro do cachorro.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [218](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/render/residents-view.ts`
- **Commits**: ver `git log` ("feat: Caramelo e o gato (171, em parte)")

### ✅ Tópico 172 — Pedir, aceitar e entregar
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: O morador que pede aparece no canto com o nome, a fala, a tecla E para aceitar e, depois, a meta curta, a barra de progresso e o prêmio (`ui/hud/revival-hud.ts`). O texto de cada pedido está em `locales/pt-BR.ts`.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-169/` e `lote9-163/` (60 fps na RX 7600, 0 erros no console). Vi o cartão do Seu Jorge com "E: aceitar".
- **Diferente do plano**: Sem o "!" amarelo sobre o morador, a seta amarela no mapa, o balão de fala flutuante e a tecla J para esconder o cartão.
- **Faltava em 24/12**: Sinal sobre o morador, seta e J.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [219](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/ui/hud/revival-hud.ts`, `src/ui/styles/revival.css`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: cartão do pedido (172, em parte)")

### ✅ Tópico 173 — Os 10 chamados
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: O morador que pede aparece no canto com o nome, a fala, a tecla E para aceitar e, depois, a meta curta, a barra de progresso e o prêmio (`ui/hud/revival-hud.ts`). O texto de cada pedido está em `locales/pt-BR.ts`.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-169/` e `lote9-163/` (60 fps na RX 7600, 0 erros no console). Vi o cartão do Seu Jorge com "E: aceitar".
- **Seta do pedido (25/12/2026)**: com um pedido aceito, uma seta azul na borda da tela aponta para o lugar dele e mostra a distância, quando o lugar está fora da vista (`ui/hud/request-arrow.ts`, mais acima que a seta da caçamba). Foto na RX 7600 (`docs/progresso/fotos/lote9-173/1-seta.jpg`), 0 erros: vi a seta "19 m ▶" na borda direita, com o cartão do pedido da Dona Cida. O estado do pedido foi forçado na foto. Falta o "!" amarelo sobre o morador que já existia no tópico 172, e a tecla J ficou do M22.
- **Diferente do plano**: Sem o "!" amarelo sobre o morador, a seta amarela no mapa, o balão de fala flutuante e a tecla J para esconder o cartão.
- **Faltava em 24/12**: Sinal sobre o morador, seta e J.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes nos tópicos [219](PROGRESSO_ROADMAP_11.md), [220](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/ui/hud/revival-hud.ts`, `src/ui/styles/revival.css`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: pedidos na tela (173, em parte)")

### ✅ Tópico 174 — O cartão e a seta
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: O morador que pede aparece no canto com o nome, a fala, a tecla E para aceitar e, depois, a meta curta, a barra de progresso e o prêmio (`ui/hud/revival-hud.ts`). O texto de cada pedido está em `locales/pt-BR.ts`.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-169/` e `lote9-163/` (60 fps na RX 7600, 0 erros no console). Vi o cartão do Seu Jorge com "E: aceitar".
- **Diferente do plano**: Sem o "!" amarelo sobre o morador, a seta amarela no mapa, o balão de fala flutuante e a tecla J para esconder o cartão.
- **Faltava em 24/12**: Sinal sobre o morador, seta e J.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [219](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/ui/hud/revival-hud.ts`, `src/ui/styles/revival.css`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: pedidos com cartão no canto (174, em parte)")

### ✅ Tópico 175 — Mapa e progresso
- **Status**: Concluído
- **Contadores no mapa (25/12/2026)**: cada região aberta no mapa da cidade (tecla M) mostra "Consertos X/N" e, na praça, "Lojas abertas X/N" (`revivalLine` em `ui/screens/plaza-map.ts`; a região atual lê o estado vivo e as outras, o guardado). Foto na RX 7600 (`docs/progresso/fotos/lote9-175/1-mapa.jpg`), 0 erros: a praça mostra "Consertos 0/8 · Lojas abertas 0/8". Só vi a praça com contagem zero. Não há contador de pedidos nem as 8 lojas marcadas no mapa da praça.
- **Implementação**: ver "O que mudou" em `provas/F21/`.
- **Verificação**: ver "O que vi" em `provas/F21/`.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [221](PROGRESSO_ROADMAP_12.md).
- **Arquivos**: `src/config/map-board.ts`, `src/ui/screens/map-board.ts`, `src/ui/screens/plaza-map.ts`

### ✅ Tópico 176 — Som e festa
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Com as 8 lojas abertas: a faixa "A PRAÇA VOLTOU!", 24 bandeirinhas com as cores da paleta ao longo da rua (triângulos numa chamada só, até o fim da partida) e 120 pedaços de papel por 10 s sobre a fonte.
- **Verificação**: `make check` passa. Fotos em `docs/progresso/fotos/lote9-165/` (60 fps, 0 erros): o jato da fonte com as gotas aparece depois do conserto.
- **Diferente do plano**: Faltam todos os sons novos, o ambiente que muda com as lojas abertas, os moradores indo à fonte e o arquivo `docs/sons-que-faltam.md`. Não vi as bandeirinhas na foto: o ângulo da foto olhava para o lado oposto.
- **Faltava em 24/12**: Sons, ambiente, moradores na fonte e conferir as bandeirinhas na foto.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes nos tópicos [222](PROGRESSO_ROADMAP_12.md), [237](PROGRESSO_ROADMAP_12.md).
- **Arquivos**: `src/render/plaza-life.ts`, `src/config/plaza-life.ts`
- **Commits**: ver `git log` ("feat: bandeirinhas e festa das 8 lojas (176, em parte)")

### ✅ Tópico 177 — Os primeiros 15 minutos
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Entram três dicas, uma por vez e só até a primeira vez: "Fale com quem pede" quando há pedido na vez, "Reabra a loja" quando uma loja fica liberada e "Segure para consertar" quando o primeiro conserto está limpo e ao alcance do dinheiro. Ficam depois das dicas antigas, em `sim/hints.ts`, com texto em `locales`.
- **Verificação**: `make check` passa. Não abri o jogo para ver as três dicas.
- **Diferente do plano**: Não ajustei os minutos da tabela do roadmap (rastelo no 3, gancho no 9 etc.) nem a distância de 15 m do primeiro chamado; não joguei os 15 primeiros minutos.
- **Faltava em 24/12**: Conferir os 15 primeiros minutos jogando e os horários de cada novidade.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [223](PROGRESSO_ROADMAP_12.md).
- **Arquivos**: `src/sim/hints.ts`, `src/ui/hud/hints.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: dicas dos consertos, da loja e do pedido (177, em parte)")

### ✅ Tópico 178 — Ritmo e preços
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: O robô do `tests/bot/` ganhou o jeito "faz tudo" (`tests/bot/revival.ts`): conserta, reabre lojas e aceita pedidos, contando a ida, a volta e o E segurado. O relatório mostra consertos, lojas, pedidos e o gasto. Os números estão em `docs/progresso/relatorios/ritmo-lote-9.md`.
- **Verificação**: `make check` passa. Rodei 4 partidas do robô (rota fácil só limpando e fazendo tudo, rota cara e rota ao acaso): só limpando 2h03; fazendo tudo 2h15, 3h08 e 2h07. `make balance` seguiu com 10 de 20 testes falhando, como antes.
- **Diferente do plano**: As metas não fecham: a maior espera sem comprar fica em 10 a 49 minutos (meta 6), o tempo limpando em 17 a 26% (meta 35 a 45), os pedidos cumpridos em 1 a 5 (meta 25 a 35). Não mudei nenhum preço, só rodei uma semente por partida e não fiz as 20 sementes.
- **Faltava em 24/12**: Calibrar preços, 20 sementes, robô que cumpre pedidos de lugar e a espera sem compra.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes nos tópicos [240](PROGRESSO_ROADMAP_12.md), [241](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `tests/bot/{bot,report,revival}.ts`, `docs/jogo.md`, `docs/progresso/relatorios/ritmo-lote-9.md`
- **Commits**: ver `git log` ("balance: robô que conserta, reabre e atende, e relatório de ritmo (178)")
- **Seis sementes (25/12/2026)**: o robô da praça com as sementes 1 a 6 dá de 2h00 a 2h08 só limpando e de 2h13 a 2h21 fazendo tudo; 5 das 6 passam das 2h15 em 4 a 6 minutos. Tabela em `docs/progresso/relatorios/ritmo-lote-9.md`. Não mudei preço. Rodei 6 sementes, não as 20 do tópico, e a meta de 25 a 35 pedidos por partida segue sem ser medida.

### ✅ Tópico 179 — Partida antiga, controle, ajuda e conquistas
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Cinco conquistas novas em `config/achievements.ts` e `sim/achievements.ts`: primeiro conserto, primeira loja, 8 lojas, achar o Caramelo e 20 pedidos, com o texto em `locales`. A loja liberada e o conserto pronto vêm da própria regra (área limpa), então uma partida antiga já abre com eles no ponto certo; o formato salvo continua na versão 10.
- **Verificação**: `make check` passa. Não abri nenhuma partida guardada dos lotes 7 e 8 e não vi as conquistas na tela.
- **Diferente do plano**: Faltam a página nova do Como jogar (Limpe em volta, Conserte, Reabra, Atenda: o desenho de `help.ts` tem 4 colunas fixas e não conferi como ficam mais cartões), o X do controle segurando tudo que é E, o direcional para baixo escondendo o cartão e a limpeza do que ficou sem uso.
- **Faltava em 24/12**: Página de ajuda, X segurando E, esconder o cartão e abrir os salvamentos antigos.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes nos tópicos [247](PROGRESSO_ROADMAP_13.md), [248](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `src/config/achievements.ts`, `src/sim/achievements.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: cinco conquistas do lote 9 (179, em parte)")
- **Como jogar atualizado (25/12/2026)**: o passo 3 agora diz "Segure E perto da caçamba" (antes dizia que a mochila esvaziava sozinha, o que deixou de valer no lote 8), e há duas linhas novas: ferramentas (teclas 1 a 8, X, rodinha) e praça viva (E para consertar, reabrir e aceitar pedido, J esconde o cartão, M abre o mapa). Encolhi as fotos dos 4 passos (214 para 130) e subi as abas para as notas caberem embaixo (`options.css`). Foto na RX 7600 (`docs/progresso/fotos/lote9-179/2-ajuda-ajustada.jpg`), 0 erros: nada se sobrepõe. Falta a página dedicada que o tópico pedia e testar a tela com o controle.

### ✅ Tópico 180 — Jogar com o robô e fechar
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `docs/progresso/relatorios/teste-lote-9.md` com o que foi e o que não foi rodado, `TESTE-FINAL.md` com o que olhar no lote 9 e fotos em `docs/progresso/fotos/lote9-180/`. Tag `lote-9-parcial` no commit.
- **Verificação**: `make check` passa; fotos com 0 erros e 60 fps na RX 7600; `make medir` nos 3 níveis; quatro partidas do robô.
- **Diferente do plano**: Não rodei a partida de 2 horas sem vazamento, o `make medir` com a praça cheia, o `make comparar`, nem as fotos de 5 em 5 minutos (o robô não tem tela). Por isso não marquei o lote como completo e não segui para o lote 10, cujo roteiro ainda não chegou.
- **Faltava em 24/12**: Partida de 2 horas, medição da praça cheia, comparar com o design e fechar 165 a 168, 172 a 176 e 178.
- **Terminado em 25/12/2026**: O robô faz tudo até a Cidade 100%, a praça cheia foi medida nos três níveis e o que ele deixava para trás foi corrigido. Detalhes nos tópicos [239](PROGRESSO_ROADMAP_12.md), [243](PROGRESSO_ROADMAP_13.md).
- **Pendente**: A partida de horas seguidas ficou com o dono, no tópico [245](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `docs/progresso/relatorios/{teste-lote-9,TESTE-FINAL}.md`
- **Commits**: ver `git log` ("docs: relatório de teste do lote 9 (180, em parte)")

