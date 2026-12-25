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
- **Status**: Feito em parte (estado por região e cortina; o desenho e o chão ainda não trocam)
- **Data**: 24/12/2026
- **Implementação**: A ação `enterRegion` guarda áreas, alvos, lodo e consertos da região de agora e põe os da outra no lugar; dinheiro, mochila, ferramentas e níveis não saem do lugar (`sim/regions.ts`, `RegionSlot` em `sim/state.ts`). A cortina azul com o nome da região desce em 0,3 s, segura 0,25 s e sobe em 0,3 s (`ui/hud/curtain.ts`, números em `config/curtain.ts`). Só o desenvolvimento chama a troca: `window.__enterRegion('market')`.
- **Verificação**: `make check` passa. `scripts/medir-regioes.ts` no Chrome com a RX 7600: 50 trocas seguidas entre praça e feira, na ordem certa, o dinheiro e as 8 áreas da praça voltando iguais, 0 erros no console. Memória: 68,9 MB na 5ª troca e 73,7 MB na última (+4,8 MB, sem forçar o coletor de lixo, então não provei que seja só isso). Foto da cortina em `docs/progresso/fotos/lote10-184/cortina.jpg`.
- **Diferente do plano**: A troca só mexe no estado e na cortina. O desenho continua o da praça, o chão e a colisão também (motivo em `DECISOES.md`), então a pessoa não vê a feira nem anda nela. Não salvei a região no arquivo. Não medi o tempo da troca com o desenho novo (não existe ainda), nem baixei modelos a 15 m do portão. Não pausa o jogo nem salva antes de trocar. A pessoa não chega de costas para o portão.
- **Pendente**: Desenho por região (céu, água, mapa, alvos) soltando o anterior, chão e colisão por região, pausar e salvar antes, modelos em segundo plano perto do portão, e provar a memória estável com o desenho novo.
- **Arquivos**: `src/sim/{regions,state,actions,events,step}.ts`, `src/config/curtain.ts`, `src/ui/hud/{curtain,hud}.ts`, `src/ui/styles/revival.css`, `src/app/session.ts`, `src/audio/reaction-map.ts`, `scripts/medir-regioes.ts`
- **Commits**: ver `git log` ("feat: troca de região nas regras e cortina (184, em parte)")

### ⏳ Tópico 185 — O portão e o mapa da cidade
- **Status**: Pendente

### ⏳ Tópico 186 — A feira suja
- **Status**: Pendente

### ⏳ Tópico 187 — O carrinho
- **Status**: Pendente

### ⏳ Tópico 188 — Montar as barracas
- **Status**: Pendente

### ⏳ Tópico 189 — Objetos grandes novos
- **Status**: Pendente

### ⏳ Tópico 190 — Gente e chamados da feira
- **Status**: Pendente

### ⏳ Tópico 191 — O parque sujo
- **Status**: Pendente

### ⏳ Tópico 192 — Plantar
- **Status**: Pendente

### ⏳ Tópico 193 — Brinquedos
- **Status**: Pendente

### ⏳ Tópico 194 — Gente e chamados do parque
- **Status**: Pendente

### ⏳ Tópico 195 — Níveis 11 a 20
- **Status**: Pendente

### ⏳ Tópico 196 — O final de verdade
- **Status**: Pendente

### ⏳ Tópico 197 — Ritmo e preços do jogo inteiro
- **Status**: Pendente

### ⏳ Tópico 198 — Som, desempenho e horas seguidas
- **Status**: Pendente

### ⏳ Tópico 199 — Partida antiga, controle, ajuda e conquistas
- **Status**: Pendente

### ⏳ Tópico 200 — Tudo pronto para o dono jogar
- **Status**: Pendente
