# Progresso do Roadmap — Lote 3 (praça aberta)

> Detalhamento dos tópicos 41 ao 60.

---

### ✅ Tópico 41 — Guardar o jogo antigo e importar o kit
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: tag `praca-unica` no commit `21fea0b` (o jogo de um ponto só, completo até o tópico 39): `git switch --detach praca-unica` abre ele de novo. Os 126 modelos do kit (importados na M7) entram em `config/models.ts` no grupo `lote3`, nas pastas `kit`, `props`, `piles`, `big`, `dirt`, `drains` e nos novos de `trash` e `tools`: 210 modelos no total. Nada pede esses modelos ainda: cadastrar não é carregar. `scripts/check-models.ts` confere 210 por pasta e ganhou os limites `kit` 1.500, `props` 2.500, `big` 1.000, `piles` 6.500, `dirt` 500 e `drains` 3.700. `CLAUDE.md` e `docs/tecnico.md` avisam que o jogo está mudando e apontam a tag; o `CLAUDE.md` ganhou as pastas novas, os limites e a regra do kit. `docs/roadmaps/lote-3.md`, o roadmap de lançamento, virou `docs/roadmaps/lancamento.md`. Notas nos tópicos 13, 16, 20, 21 e 40 de `PROGRESSO_ROADMAP_1.md` e `_2.md`.
- **Verificação**: `make check` com 434 testes (os 2 que estavam vermelhos desde a M7 voltaram a passar; ganhou um teste de 210 modelos e do grupo `lote3`); `make models`: 210 modelos em `models` (668.928 triângulos) e 210 em `models-light` (228.859), sem erro de limite nem de paleta. Não abri o jogo: nenhum código novo o altera, e os modelos novos não são carregados.
- **Diferente do plano**: o roadmap fala em 129 modelos novos e 213 no total, mas o kit tem 126 e o total é 210; vale o que existe nos arquivos. Os grupos `litter` e `newTools` não existem: o registro usa a pasta como chave, então os novos de lixo e ferramenta ficaram em `trash` e `tools`, dentro do grupo `lote3`. A branch `lote-3` não foi criada, porque o trabalho é só na `main`; a tag foi criada e enviada. `lote-3.md` não foi apagado: foi renomeado para `lancamento.md`, que é o que o ROADMAP.md já citava.
- **Pendente**: `docs/jogo.md` ainda descreve o bueiro único e não tem as 8 áreas nem as tabelas de quantidade por área que os tópicos 44 e 45 mandam copiar. Isso precisa existir antes do 44. O limite de triângulos dos modelos leves de `trash` e `tools` novos é o mesmo dos originais.
- **Arquivos**: `src/config/models.ts`, `scripts/check-models.ts`, `tests/config/models.test.ts`, `tests/models/light-parity.test.ts`, `CLAUDE.md`, `docs/tecnico.md`, `docs/roadmaps/lancamento.md`, `docs/progresso/PROGRESSO_ROADMAP_1.md`, `PROGRESSO_ROADMAP_2.md`
- **Commits**: ver `git log` ("feat: cadastra os modelos do kit da praça")

### ✅ Tópico 42 — Praça montada pelo mapa
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: o jogo desenha a praça nova inteira a partir do mapa `src/config/layouts/plaza-base.json` (445 peças, gerado por `art/layout.py`, sem `exampleTrash`). `src/config/layout.ts` valida o JSON como dado de fora (`parseLayout`: modelo com registro, posição e giro numéricos; erro claro se quebrar), dá a área baixa (`getLowArea`, 36 × 36 m, centro em x = 0, z = -4) e a lista de modelos que a abertura carrega. `src/render/layout-view.ts` monta a praça: a parte parada vira uma malha por bloco de 12 × 12 m e por material (a câmera descarta o bloco atrás dela); `dumpster`, `shelf`, `drain` e `drain-small` ficam como objetos com o nome do modelo, porque têm parte móvel ou outras partes do jogo os procuram pelo nome (a caçamba e a prateleira já liam a posição do objeto, então passaram a vir do mapa sem mudar). A água é um plano só sobre a área baixa, parado em Y = 0,45. A pilha, as peças soltas e a plataforma saíram da cena. Apagados: `render/plaza.ts`, `buildings.ts`, `platform-view.ts`, `config/plaza-layout.ts` e o teste dele. `art/layout.py` ganhou o desenho novo do mapa (3 × 3 áreas de 12 m: 8 com um ralo no meio e o bueiro grande no centro) e grava a base em `src/config/layouts/` e a `plaza-large` em `art/layouts/`, fora do jogo. `biome.json` não formata os JSON gerados.
- **Verificação**: `make check` com 440 testes (`tests/config/layout.test.ts`: todo modelo citado existe no registro, 8 ralos cada um no centro de uma área de 12 m, bueiro grande no meio, 8 camadas somando 10.000 peças, agrupamento por bloco e recusa de mapa quebrado); `make build` ok. No Chrome do Windows com a RX 7600 (`AMD Radeon RX 7600`, Direct3D11), 5 vistas olhadas (`?camera=mid`, `top`, `start`, `end` e o jogo sem câmera de conferência): a praça aparece como em `art/previews/layout-base.jpg`. Chamadas de desenho: 90 no pior caso (vista de cima) e 58 de dentro, com 60 quadros por segundo nos níveis mínima, média e alta (antes da fusão eram 296). Triângulos: 356 mil na vista de cima e 268 mil de dentro, no nível alto; 186 mil e 156 mil na mínima.
- **Diferente do plano**: o roadmap pedia um `InstancedMesh` por modelo e por bloco, e também "até 120 chamadas de desenho". Os dois não cabem juntos: o mapa usa 116 modelos diferentes e cada um virou uma chamada (296 medidas). Fiquei com a meta: a geometria parada é fundida por bloco e por material. O custo é memória (a geometria dos modelos repetidos é copiada por bloco). O roadmap também fala em "8 ralos" e "8 áreas de 12 m", mas o mapa que veio tinha 4 ralos pequenos e o central: refiz o desenho do mapa em `art/layout.py` e movi uns enfeites que ficavam em cima dos novos ralos. `art/render_layout.py` e `docs/kit-modular.md` mudaram de caminho (não estavam na lista) e `src/app/main.ts` passou a carregar os modelos do mapa (também não estava na lista), porque sem isso a praça não abre. A sombra do sol (64 × 64 m) cobre o mapa: vi as sombras dos prédios na calçada, mas não medi a nitidez nem o custo dela.
- **Pendente**: o jogador, a caçamba, a loja, a prateleira e as regras ainda usam as coordenadas e as alturas da praça antiga (chão a 4,5 m, plataforma, centro em z = 0): de dentro da praça o jogo abre, mas ninguém anda nem vende ali até o tópico 43 e o 54. A água não baixa, e o tampão do final e o redemoinho ficam em z = 0, quatro metros fora do bueiro novo (tópicos 52 e 58). Os modelos antigos (`plaza-floor`, `sidewalk`, `platform`, `building-*`, `cone`, `trash-bin`) ainda carregam na abertura sem serem desenhados; saem quando o último uso sair. `pile-blocks.ts` e `loose-pieces.ts` não são mais criados pela cena, mas os arquivos continuam (apagam no 47). Os triângulos da vista de cima passam um pouco de 350 mil no nível alto e de 120 mil nos leves; o 46 e o 60 cuidam disso.
- **Arquivos**: `src/config/layout.ts`, `src/config/layouts/plaza-base.json`, `src/render/layout-view.ts`, `tests/config/layout.test.ts`, `art/layout.py`, `biome.json`, `src/render/scene.ts`, `water-view.ts`, `camera-rig.ts`, `layer-assets.ts`, `src/config/world.ts`, `lighting.ts`, `camera.ts`, `src/app/main.ts`, `tests/sim/interactions.test.ts`, `art/render_layout.py`, `docs/kit-modular.md`
- **Commits**: ver `git log` ("feat: praça montada pelo mapa")

### ✅ Tópico 43 — Andar, correr e não atravessar
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: a pessoa anda pelo mapa novo. `src/sim/ground.ts` lê a altura do chão do mapa de letras (praça 0, calçada 0,6, rua e vazio são limite) e do giro de cada escada e rampa (o chão sobe do piso à calçada no comprimento do trecho). `src/sim/obstacles.ts` guarda as pegadas dos objetos sólidos numa grade de 4 m (círculo ou caixa girada, folga de 0,3 m da pessoa); as medidas ficam em `src/config/footprints.ts`, tiradas dos modelos, incluindo as paredes, canos e postes da borda. `walkPlayer` (em `player.ts`) desliza pela parede, um eixo por vez, e só aceita degrau de até 25 cm e queda de até 70 cm. Andar 3,4 m/s e correr 5,4 m/s (`config/player.ts`); as Botas multiplicam as duas na mesma razão da viagem antiga; com água acima de 20 cm sobre o chão, 20% mais devagar. Shift corre (`bindings`, `input-state`, `input-manager`, ação `move` com `run`). `render/player-feel.ts`: campo de visão +4° ao correr (zero com o tremor desligado) e o olho acompanha a queda em cerca de 0,2 s. Pontos de uso da caçamba, loja e prateleira passaram para o `stand` de cada modelo no mapa (`config/interactions.ts`). O ponto de partida é a calçada, a 5,6 m da caçamba. Apagados: `walkable.ts`, `walkable-dry.ts`, `collision.ts`, `platform-height.ts`, `config/colliders.ts` e os testes deles; `settleWater` foi para `water.ts`.
- **Verificação**: `make check` (tipos e Biome) passa. No Chrome do Windows com a RX 7600, jogo aberto sem câmera de conferência, com o robô do `soak`: de pé na calçada, andar 1,5 s anda 2,1 m e para na caçamba (a 17,1 de z); com Shift `running` vira verdadeiro; 60 fps, 54 chamadas de desenho. Trajeto completo: da partida a leste pela calçada, rampa abaixo (y 0,6 → 0), pela praça até a caçamba, onde `getNearbyInteraction` devolveu `dumpster`. A parede da borda segura: partindo da praça rumo à calçada, parou em z = 13,6. `make balance` roda e dá 1h56, mesmo ritmo de antes.
- **Diferente do plano**: (1) o dono do projeto mandou parar de escrever testes unitários e apagar os que existiam (tests/ tem só `bot/`, `soak/` e o auxiliar); por isso os testes pedidos aqui (100 mil passos, escadas e rampas, caminho até a caçamba) foram escritos e rodaram (26 de 27 passaram; o da parede de borda tinha um erro meu no ponto escolhido e não chegou a rodar corrigido) e depois foram removidos junto com os demais. A conferência virou o percurso no jogo acima. `CLAUDE.md` e `tests/README.md` mudaram para dizer isso, e `make check` agora é só tipos e Biome (`Makefile`, `package.json`). (2) O roadmap diz que descer da calçada pulando é permitido, mas a borda do mapa é parede em todo o contorno, exceto 4 escadas e 2 rampas: pulando não se desce em lugar nenhum. A queda de até 70 cm continua aceita pelo código para quando houver um trecho sem parede. (3) A água da regra antiga (4 m a 0) é mapeada para 45 cm a 0 só para a lentidão, com `TODO(tópico 52)`. (4) `tests/helpers/stand.ts` e `tests/bot/bot.ts` mudaram: sem a plataforma, a pessoa não é mais recolocada a cada passo, e o robô se reposiciona a cada puxada (sai no 47). (5) Mexi em `render/player-feel.ts`, `app/session.ts` e `app/game.ts`, que não estavam na lista, para o campo de visão ao correr e o Shift.
- **Pendente**: a caçamba fica de frente para a praça baixa, colada à beira: o ponto de venda está embaixo, ao pé da escada do meio, e a calçada onde a pessoa começa fica atrás dela. Para vender, a pessoa desce pela rampa do canto (x = 12) e volta pela praça. Vale olhar no jogo se isso é o que se quer (é o que o mapa do tópico 42 desenhou). A loja e a prateleira têm o mesmo problema: o ponto delas fica na linha da parede, e só se alcança da praça baixa. O tampão e o redemoinho do final seguem em z = 0 (tópico 58). Não medi quadros em movimento com o Chrome sem placa. Falta você sentir a velocidade de andar e correr e o campo de visão.
- **Arquivos**: `src/config/footprints.ts`, `src/sim/ground.ts`, `src/sim/obstacles.ts`, `src/sim/player.ts`, `src/sim/stats.ts`, `src/sim/actions.ts`, `src/sim/state.ts`, `src/sim/step.ts`, `src/sim/snapshot.ts`, `src/sim/interactions.ts`, `src/sim/water.ts`, `src/config/player.ts`, `src/config/interactions.ts`, `src/config/world.ts`, `src/input/bindings.ts`, `input-state.ts`, `input-manager.ts`, `src/render/player-feel.ts`, `src/app/session.ts`, `src/app/game.ts`, `tests/helpers/stand.ts`, `tests/bot/bot.ts`, `docs/tecnico.md`, `CLAUDE.md`
- **Commits**: ver `git log` ("feat: andar e correr pela praça")

### ⏳ Tópico 44 — Áreas e alvos nas regras
- **Status**: Pendente

### ⏳ Tópico 45 — Sorteio de onde fica cada lixo
- **Status**: Pendente

### ⏳ Tópico 46 — Desenhar o lixo sem pesar
- **Status**: Pendente

### ⏳ Tópico 47 — Mira em qualquer alvo
- **Status**: Pendente

### ⏳ Tópico 48 — Catar e varrer
- **Status**: Pendente

### ⏳ Tópico 49 — Tirar do monte
- **Status**: Pendente

### ⏳ Tópico 50 — Arrancar objetos grandes
- **Status**: Pendente

### ⏳ Tópico 51 — Lavar
- **Status**: Pendente

### ⏳ Tópico 52 — Ralos, água e área limpa
- **Status**: Pendente

### ⏳ Tópico 53 — Jogar e decidir
- **Status**: Pendente

### ⏳ Tópico 54 — Alcance e ferramentas por atividade
- **Status**: Pendente

### ⏳ Tópico 55 — Informações na tela e dicas
- **Status**: Pendente

### ⏳ Tópico 56 — Raros escondidos
- **Status**: Pendente

### ⏳ Tópico 57 — Jogador automático e ritmo
- **Status**: Pendente

### ⏳ Tópico 58 — Final, resultado, conquistas e salvamento
- **Status**: Pendente

### ⏳ Tópico 59 — Sons, efeitos e clima
- **Status**: Pendente

### ⏳ Tópico 60 — Limpeza, desempenho e teste geral
- **Status**: Pendente
