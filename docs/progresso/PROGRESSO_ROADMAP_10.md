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

### ⏳ Tópico 185 — O portão e o mapa da cidade
- **Status**: Feito, falta ver (portão, textos, abrir pagando e mapa; faltam os vãos nos prédios e o papel colorido)
- **Data**: 24/12/2026
- **Implementação**: Dois portões na praça, a leste (feira) e a oeste (parque): grade `fence-gate` e dois cones (`render/portal-view.ts`, dados em `PLAZA_PORTALS`). A 3 m, a mira diz uma de quatro coisas: "{região}: limpe mais N áreas", "Abrir: falta $X", "Segure para abrir $X" e "Entrar: {região}". Segurar o E paga a abertura uma vez (`state.regionsOpen`, salvo no arquivo); depois o E entra, atrás da cortina. A grade abre girando e os cones saltam, e sai a faixa "RUA DA FEIRA ABERTA!". M abre o mapa da cidade com as três regiões e "Ir para lá", que vale de qualquer lugar; "Ver as áreas" abre o Progresso. A volta é pelo portão da região.
- **Verificação**: `make check` passa. `scripts/regioes-regras.ts` segue TUDO OK. `scripts/portao.ts` na RX 7600, 0 erros: fotos das 4 situações em `docs/progresso/fotos/lote10-185/` (falta limpar, falta dinheiro, pode abrir, aberta), do parque fechado e do mapa. Vi a de falta limpar, a de pode abrir e o mapa.
- **Diferente do plano**: O arquivo salvo ganhou `regionsOpen` (sem subir a versão: ausente vale como nenhuma aberta).
- **Pendente**: O vão entre os prédios não foi aberto: a grade está na calçada, diante de uma fachada, porque mexer no mapa pede rodar `art/layout.py` e refazer a luz da praça. Faltam o cenário curto da região atrás da grade e o papel colorido ao abrir. Não vi as fotos 2, 4 e 5. A volta da feira ao portão não tem desenho de grade na região de fora.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: portões da praça, abrir pagando e mapa da cidade (185)")

### ⏳ Tópico 186 — A feira suja
- **Status**: Feito, falta ver (robô limpa a feira; faltam os soltos próprios, a moeda antiga e a água)
- **Data**: 24/12/2026
- **Implementação**: A feira tem 6 áreas com material principal e segundo (`config/market-areas.ts`), cada uma com 6 a 8 montes, 4 objetos grandes, 5 a 8 manchas, soltos e 1 ralo; 30% dos modelos vêm do segundo material. O sorteio dos alvos recebe os dados da região (`sim/placement.ts`, `placement-spots.ts`) e a praça sorteia exatamente como antes (hash de 4 sementes igual). A região nasce com alvos, áreas e lodo (`createSlot`). O lodo da feira é roxo e escuro (`SLUDGE_TINT`). Caçamba, barraca e prateleira passaram a ser dados de cada região (`RegionData.stations`): a feira vende e compra nas dela, e a seta da caçamba aponta para a mais próxima. O contador de sujeira é da região em que se está. O robô ganhou `playMarket` e anda e vende na feira.
- **Verificação**: `make check` passa. A praça segue idêntica: o robô dá 2h02m57 (só limpa) e 2h15m10 (faz tudo). `playMarket` (semente 1, praça limpa e feira aberta, melhorias do zero): as 6 áreas ficam prontas em 4m45, 32m10, 41m49, 46m15, 59m24 e 1h31m22; maior espera 13m44; 37 compras. `scripts/regioes-regras.ts` TUDO OK (a feira nasce com 6 áreas). Foto da feira na RX 7600 em `docs/progresso/fotos/lote10-186/`: lodo roxo, sofás, caixas e entulho, 0 erros.
- **Diferente do plano**: O arquivo salvo da feira guarda a lista de alvos inteira; a versão do arquivo não mudou.
- **Pendente**: Não entraram os soltos próprios da feira (`fruit-net`, `fish-bone`...), os montes `wood-pallets`, `bottles-crates` e `bags-long` e a moeda antiga de cada área. A água não baixa na feira e a dica "Arrancar o tampão" ainda aparece. O robô da feira começa com as melhorias do zero, então 1h31 é um teto; o ritmo real fica para o 197. A área 2 (27 min) e a 6 (32 min) são bem mais longas que as outras: calibrar. Não tirei a foto da praça ao lado para comparar.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: o robô limpa a feira inteira e a feira vende nas caçambas dela (186)")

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
