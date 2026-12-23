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

### ✅ Tópico 44 — Áreas e alvos nas regras
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: o estado ganhou `areas` (peças e alvos que faltam em cada uma das 8 áreas) e `targets` (563 alvos numa lista fixa com índice), ao lado das camadas antigas, que seguem valendo até o 47. `config/areas.ts` tem a tabela das 8 áreas (Força mínima, resistência, valor e quantidades) e `config/targets.ts` as regras por tipo (`loose`, `pile`, `big`, `dirt`, `drain`): fator de resistência e de valor, peso na conta, se usa mochila e se respeita a Força mínima. `sim/targets.ts` tem `Target`, `createTargets` e `applyDamage`, o único lugar onde um alvo leva dano: tira o que o dano paga e cabe na mochila (a conta por divisão do `clog.ts`), a sobra de dano fica no próprio alvo, solto sai com um clique ignorando a Força, abaixo da Força mínima nada sai e vem `tooWeak` (no máximo um por segundo). Quem não usa mochila (grande, sujeira, ralo) paga na hora. `sim/areas.ts` guarda os totais por área e dá `isAreaUnlocked`, `isAreaCleared` e `getPiecesLeft`. Eventos novos: `targetHit`, `pieceTaken`, `targetCleared`, `areaCleared`, `tooWeak`. A tabela de áreas foi escrita em `docs/jogo.md`.
- **Verificação**: `make check` (tipos e Biome) passa. Um script descartável, fora do projeto, rodou as regras: 563 alvos e 10.000 peças, com cada área batendo com a tabela (150, 350, 700, 1.100, 1.500, 1.900, 2.100, 2.200); solto de concreto sai com Força 0,1; monte de concreto com Força 10 dá `tooWeak` e não repete antes de 1 s; Força 500 tira 1 peça e deixa 10 de sobra no alvo; mochila de 3 com Força 2.000 tira exatamente 3 peças e para; limpar os 563 alvos só com `applyDamage` deu as 8 `areaCleared` e zero peça restante. Não abri o jogo: nada disto é desenhado nem ligado aos controles ainda.
- **Diferente do plano**: (1) o tópico manda copiar as tabelas de áreas do `jogo.md`, que não as tinha (descrevia o jogo de um ponto só). Derivei os números do que o roadmap diz (8 áreas, 10.000 peças, cerca de 560 alvos, 59 montes, 8 de cada 10 lixos em montes) e das camadas antigas (peças, resistência e valor de cada material), e escrevi a tabela em `docs/jogo.md`. Os números de solto, grande, sujeira e ralo (peças por alvo, multiplicadores, Forças mínimas 0, 0, 4, 8, 14, 25, 45, 80) são decisão minha e precisam da sua conferência; o tópico 57 os ajusta. (2) Não escrevi `tests/config/areas.test.ts` nem `tests/sim/targets.test.ts`, porque os testes unitários foram removidos do projeto (ver tópico 43). (3) `audio/reaction-map.ts` não estava na lista, mas o TypeScript exige uma entrada por evento: os eventos novos reaproveitam os sons das camadas (`TODO(tópico 59)`). (4) `peso na conta` vale 1 para todos os tipos por enquanto; fica como botão de ajuste.
- **Pendente**: os alvos não têm posição nem modelo (tópico 45) e nada chama `applyDamage` ainda (tópico 47 em diante). O estado novo não entra no salvamento (tópico 58). A sobra de dano que passa de uma peça depois da mochila cheia continua no alvo, então a primeira puxada depois de vender pode soltar mais de uma peça.
- **Arquivos**: `src/config/areas.ts`, `src/config/targets.ts`, `src/sim/targets.ts`, `src/sim/areas.ts`, `src/sim/state.ts`, `src/sim/events.ts`, `src/audio/reaction-map.ts`, `docs/jogo.md`
- **Commits**: ver `git log` ("feat: áreas e alvos nas regras")

### ✅ Tópico 45 — Sorteio de onde fica cada lixo
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `placeTargets(targets, seed)` (`sim/placement.ts`) dá posição, giro e modelo aos 563 alvos, e `createInitialState` o chama. A mesma semente dá a mesma praça (sorteio por `randomAt`, sem estado). Cada área é um quadrado de 12 m (`AREA_CENTERS`, dando a volta pela praça a partir da caçamba) com o ralo no centro. Ordem: ralo, objetos grandes, montes, sujeiras e soltos. Montes e grandes ficam a pelo menos 2,6 m uns dos outros e 1,6 m do ralo; se em 200 tentativas não cabe, as distâncias encolhem 10% e tenta de novo. Nenhum alvo fica a menos de 0,8 m da linha entre a escada ou rampa mais próxima e o ralo. Cada alvo precisa estar fora de qualquer obstáculo e ter, a menos de 1,8 m, um ponto onde se chega andando (varredura em casas de 25 cm feita uma vez, a partir do ponto de partida). Um quinto dos soltos vai para lugares de propósito junto dos enfeites do mapa (embaixo do banco, atrás do carro, ao lado do vaso, da banca e da bicicleta) e a sujeira ocupa antes os pontos em pé (lado do carro, da banca, encosto do banco), guardando a direção em `rotationY` (`upright`). Soltos leves ganham `floats` (a altura segue a água). `config/placement.ts` guarda raios, margens, distâncias, os modelos por material e a lista de lugares de propósito. O monte `mixed` entra uma vez por área a partir da terceira.
- **Verificação**: `make check` passa. Script descartável fora do projeto, com 500 sementes: 0 alvos fora do quadrado da área, 0 sem modelo, 0 dentro de cenário, nenhum monte ou objeto grande a menos de 1,5 m de outro (o menor deu 1,72 m, abaixo dos 2,6 m pedidos nas áreas mais cheias, onde as distâncias encolheram), mesma semente igual e semente diferente muda, pior sorteio 9 ms (o limite era 20), e a primeira partida do navegador gasta 133 ms a mais, uma vez, na varredura de alcance. Vista de cima em texto: as 8 áreas aparecem cheias em volta do bueiro, sem buracos. Na partida de teste, 4 sujeiras em pé e 90 soltos que boiam. Não abri o jogo olhando os alvos: nada os desenha ainda (tópico 46).
- **Diferente do plano**: (1) o kit não tem monte de lama, de pneus nem de metal (só folhas, sacolas, garrafas, madeira, entulho e `mixed`): as áreas 4, 6 e 7 usam `mixed` (`TODO(tópico 46)`: pedir ou aproveitar outro modelo). (2) Não escrevi `tests/sim/placement.test.ts`; as conferências acima foram feitas com o script (ver tópico 43). (3) Mexi em `sim/targets.ts` (campos `floats` e `upright`), que não estava na lista. (4) "Atrás do carro", "embaixo do banco" e as sujeiras em pé usam posições que estimei pela caixa de cada modelo; não vi o resultado na tela.
- **Pendente**: olhar no jogo, quando o 46 desenhar, se os lugares de propósito e a sujeira em pé ficam bem colocados. Montes e grandes ficam mais juntos que 2,6 m nas áreas 7 e 8. A água ainda é um plano fixo a 45 cm, então os soltos que boiam só passam a flutuar no tópico 52.
- **Arquivos**: `src/config/placement.ts`, `src/sim/placement.ts`, `src/sim/state.ts`, `src/sim/targets.ts`
- **Commits**: ver `git log` ("feat: sorteio da posição dos alvos")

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
