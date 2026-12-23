# Progresso do Roadmap — Lote 1 (primeira versão jogável)

> Detalhamento dos tópicos 1 ao 20.

---

### ✅ Tópico 1 — Base do projeto e checagens
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `tests/architecture.test.ts` lê os `.ts` de `src/` e compara cada `import` com a tabela do `CLAUDE.md` (`checkSource` confere um texto, por isso dá para testar sem arquivo). Pasta fora da tabela e Three.js fora de `render/` e `app/` reprovam. No Biome, a importação da própria pasta (`'../app'`) escapava e passou a ser barrada; em `sim/` e `config/` entraram `Date`, `crypto` e `globalThis`.
- **Verificação**: `make check` com 19 testes passando; `make build` sem erro. Com arquivos errados temporários em `sim/`, `make lint` apontou 4 violações e `make test` falhou em 1 teste. Jogo aberto no Chrome pelo servidor do Vite: mostra "Projeto funcionando".
- **Diferente do plano**: além do previsto, mudaram `biome.json` (furos acima) e `CLAUDE.md` (linha `locales` na tabela), com aprovação. O `package-lock.json` só acompanhou o `engines` do `package.json`.
- **Arquivos**: `tests/architecture.test.ts`, `vite.config.ts`, `biome.json`, `CLAUDE.md`, `package-lock.json`
- **Commits**: 63cbe1b

### ✅ Tópico 2 — Números do jogo em um lugar só
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `LAYERS`, `UPGRADES`, `TOOLS`, `TIMING`, `WORLD` e `ACTIVE_LAYERS`, declarados com `as const satisfies`. As camadas usam ids (`leaves`, `bags`…); o nome visível virá de `locales/`. O efeito das melhorias é composto a cada nível, o único modo que reproduz o ritmo do `jogo.md`.
- **Verificação**: `tests/config/config.test.ts` confere 10.000 peças, 500 nas duas primeiras camadas, 60 níveis e resistência e valor crescentes. `make check` com 24 testes passando. Sem mudança visível no jogo.
- **Arquivos**: `src/config/layers.ts`, `upgrades.ts`, `tools.ts`, `timing.ts`, `world.ts`, `build.ts`, `tests/config/config.test.ts`
- **Commits**: d1f2494

### ✅ Tópico 3 — Regras de puxar e das camadas
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `createInitialState`, `applyPull` e `step`. As peças saem por divisão, com uma volta por camada atravessada; a sobra passa para a próxima; mochila cheia descarta a sobra e emite `backpackFull` uma vez. O ritmo guarda o atraso de até um passo, para 60 passos por segundo não reduzirem a Velocidade. `step` recebe a lista de eventos para reaproveitá-la.
- **Verificação**: `tests/sim/clog.test.ts`: dano exato, várias peças, travessia de camada, mochila cheia, 17 puxadas em 10 s (uma imediata) e as 2 camadas limpas só com `step`. `make check` com 31 testes passando.
- **Arquivos**: `src/sim/state.ts`, `actions.ts`, `events.ts`, `clog.ts`, `step.ts`, `tests/sim/clog.test.ts`
- **Commits**: 4efa126

### ✅ Tópico 4 — Regras de mochila, venda e melhorias
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `getStats`/`getUpgradeValue`/`getTool`, mochila por camada (`addToBackpack`, `getFreeSpace`), `sellAll` com um arredondamento por venda e `buyUpgrade` com `toolChanged`. `step` trata `sell` e `buyUpgrade`.
- **Verificação**: `tests/sim/economy.test.ts`: preços, efeitos, ferramenta, compra sem dinheiro e no máximo, venda mista, 1.000 ações sorteadas e as melhorias mudando o resultado de `step`. `make check` passando. Sem mudança visível no jogo.
- **Diferente do plano**: `src/sim/clog.ts` passou a usar a mochila por camada, e `docs/jogo.md` agora diz que o efeito das melhorias é composto.
- **Arquivos**: `src/sim/stats.ts`, `backpack.ts`, `selling.ts`, `upgrades.ts`, `state.ts`, `events.ts`, `step.ts`, `clog.ts`, `tests/sim/economy.test.ts`, `tests/sim/clog.test.ts`, `docs/jogo.md`
- **Commits**: 2a8bac5

### ✅ Tópico 5 — Jogador automático
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `playGame` joga só com `Action`, saltando de puxada em puxada. Três perfis: `buyWell` (maior ganho de ritmo por dinheiro, junta até pagar), `buyAtRandom` (sorteia entre o que pode pagar) e `buyNothing`. Metas em `BALANCE_GOALS`; `createInitialState` recebe o número de camadas. `make balance` imprime a tabela.
- **Verificação**: `make balance`: compra bem termina em 1h53m19s, primeira compra em 1m17s, maior espera 6m24s, 54 compras; ao acaso, 2h13m35s, maior espera 8m52s; sem comprar, 189h. O teste roda em menos de 1 s e faz parte do `make check`, com 48 testes passando.
- **Diferente do plano**: a espera máxima de 8 minutos só é exigida de quem compra bem; quem sorteia chega a 8m52s. `src/sim/clog.ts` passou a ler o número de camadas do estado, e o `Makefile` ganhou o alvo `balance`.
- **Arquivos**: `src/config/balance-goals.ts`, `tests/bot/bot.ts`, `strategies.ts`, `report.ts`, `balance.test.ts`, `src/sim/state.ts`, `clog.ts`, `package.json`, `CLAUDE.md`, `Makefile`
- **Commits**: dc188b4

### ✅ Tópico 6 — Ciclo principal com tempo fixo
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `createLoop` acumula o tempo, roda no máximo 5 passos por quadro, descarta o atraso e passa `alpha` ao desenho. `createGame` é dono do estado, junta ações e publica eventos pelo `createEventBus`. `main.ts` pausa em `blur` e `visibilitychange`.
- **Verificação**: `tests/app/loop.test.ts`: mesmo estado a 30, 60 e 144 quadros, limite de 5 passos e pausa sem avanço. `make check` com 51 testes. No Chrome, o console mostrou os passos 300 e 600 com 5 s de intervalo, e "pausado"/"rodando" ao disparar `blur` e `focus` por script.
- **Arquivos**: `src/app/loop.ts`, `game.ts`, `event-bus.ts`, `main.ts`, `tests/app/loop.test.ts`
- **Commits**: 497c2cc

### ✅ Tópico 7 — Carregador de modelos e paleta única
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `MODELS` registra os 84 modelos em `lote1` e `lote2`, com o tipo `ModelName`. `createModelStore` carrega o grupo, troca os materiais pela paleta única (`createPalette`, filtro `Nearest`, sem mipmap) e libera as cópias. `getSlots` lê os nós vazios. Tela de carregamento com os textos em `locales/`; falha mostra o nome do arquivo.
- **Verificação**: `tests/config/models.test.ts` confere caminhos, nomes e que os 84 arquivos estão registrados. `make check` com 54 testes. No Chrome, com todos os modelos do lote 1 desenhados uma vez por código temporário: 3 texturas de paleta nos materiais (`renderer.info.memory.textures` = 4, a quarta é a tabela `dfgLUT` do Three.js), 35 geometrias.
- **Pendente**: a mensagem de falha de carregamento não foi provocada no navegador.
- **Diferente do plano**: `src/locales/` e `src/ui/styles/base.css` foram criados já aqui, para não deixar texto nem estilo soltos no código.
- **Arquivos**: `src/config/models.ts`, `src/render/renderer.ts`, `model-loader.ts`, `palette.ts`, `slots.ts`, `src/ui/screens/loading.ts`, `src/ui/styles/base.css`, `src/locales/pt-BR.ts`, `index.ts`, `src/app/main.ts`, `tests/config/models.test.ts`
- **Commits**: 6b848e1

### ✅ Tópico 8 — Praça montada, com luz e céu
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `addPlaza` posiciona cenário e pontos de uso pelos encaixes (`SLOTTED_PROPS`); `addRepeatedProps` desenha prédios, cones e lixeiras com `InstancedMesh`; sol com sombra de 2048 atualizada só quando pedida; céu com neblina; medidor de desenvolvimento e câmeras fixas em `?camera=start|mid|end`. A plataforma fica provisoriamente parada em 4 m, até o tópico 14.
- **Verificação**: `tests/config/plaza-layout.test.ts` confere os encaixes; `make check` com 55 testes. Aberto no Chrome com as 3 câmeras: posições iguais às das imagens de referência, 28 chamadas de desenho e 225 mil triângulos.
- **Pendente**: a meta de 60 quadros não foi confirmada. Neste Chrome (vídeo integrado Intel, 1919×901) o medidor marcou cerca de 28 fps; um único retângulo sem luz em tela cheia já levou 14 ms, então o ambiente é suspeito. Medir de novo no tópico 20, num PC de referência.
- **⚠ Conclusão inválida (23/12/2026)**: o aparelho e a placa nunca foram conferidos. O Chrome dessa medição (retângulo de 14 ms, 28 quadros) estava desenhando por software, sem a placa de vídeo, e não deve ser tratado como "PC simples". Ver [desempenho-lote-2](relatorios/desempenho-lote-2.md#medidas-que-valem-e-as-que-nao-valem).
- **Diferente do plano**: números de luz e câmera em `config/lighting.ts` e `config/camera.ts`; `render/static-object.ts` e `app/debug-view.ts` separados; fileira de prédios também na frente; `tecnico.md` passa a dizer 30 modelos na primeira versão.
- **Arquivos**: `src/render/scene.ts`, `plaza.ts`, `buildings.ts`, `lights.ts`, `sky.ts`, `debug-overlay.ts`, `static-object.ts`, `src/config/plaza-layout.ts`, `lighting.ts`, `camera.ts`, `world.ts`, `src/app/main.ts`, `debug-view.ts`, `tests/config/plaza-layout.test.ts`, `tests/helpers/glb.ts`, `docs/tecnico.md`
- **Commits**: b165010

### ✅ Tópico 9 — Água que desce
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `getWaterLevel` calcula a altura pelo que já foi limpo. `createWaterView` é um plano de 36 × 36 m com ondas feitas no shader, sem mover vértices, `depthWrite` desligado e desenhado depois do cenário; o desenho persegue a altura a no máximo 0,25 m/s. Atalho de desenvolvimento: `?water=2.5`.
- **Verificação**: `tests/sim/water.test.ts`: início, meio e fim das 8 camadas, e a água nunca sobe numa partida. `make check` com 64 testes. No Chrome, com a água em 2,5 m surgem poste, árvore, teto da banca e teto do carro.
- **Pendente**: o custo de até 2 ms por quadro não foi medido num PC de referência (ver tópico 8).
- **Diferente do plano**: opacidade de 92% em vez de cerca de 80%: com 80% o piso aparecia no começo e tirava a surpresa.
- **Arquivos**: `src/sim/water.ts`, `src/render/water-view.ts`, `scene.ts`, `src/config/world.ts`, `src/app/main.ts`, `tests/sim/water.test.ts`
- **Commits**: 06cda10

### ✅ Tópico 10 — Entrada por ações
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `createInputManager` recebe apertos e devolve um `InputState` por passo, separando o contínuo (andar, puxar) do toque único (interagir, pausar); clique mais curto que um passo não se perde. `listenKeyboardMouse` usa `event.code`; `createPointerLock` prende o mouse; `createControls` mostra "Clique para jogar". `createGame` lê a entrada antes de cada passo.
- **Verificação**: `tests/input/input-manager.test.ts` (segurar, toque único, perder o foco, teclas opostas); `make check` com 70 testes. No Chrome com `?nolock`, o console mostrou andar, puxar e interagir conforme eventos disparados por script.
- **Pendente**: prender o mouse não foi conferido: o Chrome automatizado recusa (`WrongDocumentError`). Testar com um clique de verdade.
- **Diferente do plano**: `src/app/controls.ts` e `src/ui/screens/click-to-play.ts` novos; `?nolock` é um atalho só de desenvolvimento.
- **Arquivos**: `src/input/input-state.ts`, `bindings.ts`, `keyboard-mouse.ts`, `input-manager.ts`, `pointer-lock.ts`, `src/app/game.ts`, `controls.ts`, `main.ts`, `src/ui/screens/click-to-play.ts`, `src/ui/styles/base.css`, `src/locales/pt-BR.ts`, `tests/input/input-manager.test.ts`
- **Commits**: 5da6a33

### ✅ Tópico 11 — Andar, olhar e não atravessar
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `step` ganhou as ações `move` e `look` e guarda a posição atual e a anterior. `groundHeightAt` junta calçada, plataforma (anel de 4,75 a 6,9 m) e rampa, com obstáculos em `config/colliders.ts`; na borda a pessoa desliza por um eixo. A velocidade sai de 36 m ÷ (viagem − 2,5 s). `applyPlayerCamera` interpola entre os dois passos, sem balanço.
- **Verificação**: `tests/sim/player.test.ts`: calçada → plataforma → volta, borda inteira, coleta bloqueia, 10.000 passos sorteados sem sair, ida e volta dentro do tempo, 3,1 m/s e 7,3 com Botas. `make check` com 78 testes. No Chrome (`?nolock`), andei da partida até a borda da plataforma e olhei o bueiro.
- **Pendente**: andar e olhar com teclado e mouse de verdade, com o mouse preso (ver tópico 10).
- **Diferente do plano**: `config/colliders.ts` e `sim/player.ts`, `sim/walkable.ts` separados; `stats.ts` passa a devolver a velocidade.
- **Arquivos**: `src/sim/player.ts`, `walkable.ts`, `step.ts`, `state.ts`, `stats.ts`, `actions.ts`, `src/config/player.ts`, `colliders.ts`, `src/render/camera-rig.ts`, `src/app/game.ts`, `main.ts`, `tests/sim/player.test.ts`
- **Commits**: ee4289b

### ✅ Tópico 12 — Mira e puxar
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `aimAtPile` cruza o olhar com um cilindro de 4 m (alcance de 6 m); `step` só aceita `pull` com a mira nele. Blocos das camadas achatam conforme são limpos e o próximo sobe quando vira o atual; peças soltas com `InstancedMesh` por modelo, a mirada treme conforme o dano; mão e pá desenhadas por cima; mira em 3 formas. Em desenvolvimento, V vende de qualquer lugar.
- **Verificação**: `tests/sim/aim.test.ts`; `make check` com 83 testes; `make balance` igual (1h53m19s comprando bem). No Chrome (`?nolock`, segurando o botão por script), as 2 camadas foram até o fim, com troca de bloco, mochila misturada e mira voltando ao ponto; até 296 mil triângulos.
- **Pendente**: jogar as 2 camadas com mouse de verdade. A mira de mochila vermelha foi testada só nas regras, não vista na tela.
- **Diferente do plano**: 150 peças soltas nas folhas e 110 nas sacolas, para ficar abaixo de 350 mil triângulos; a pilha aparece com cerca de 1,5 m acima da água, não 4 m (o resto fica submerso); o próximo bloco não aparece por cima aos 15%, porque furava a camada atual: fica escondido e sobe em 0,8 s; `sim/pile.ts`, `render/pile-blocks.ts` e `loose-slots.ts` separados; o jogador automático e testes antigos agora começam na plataforma.
- **Arquivos**: `src/sim/aim.ts`, `pile.ts`, `step.ts`, `src/render/pile-blocks.ts`, `loose-pieces.ts`, `loose-slots.ts`, `tool-view.ts`, `scene.ts`, `src/ui/hud/crosshair.ts`, `src/ui/styles/crosshair.css`, `src/config/pile.ts`, `tool-view.ts`, `layers.ts`, `src/app/main.ts`, `tests/sim/aim.test.ts`, `tests/helpers/stand.ts`
- **Commits**: d5939aa

### 🔄 Tópico 13 — Sensação de puxar
- **Nota (tópico 41)**: o teste testava o jogo de um ponto só, que foi trocado pela praça aberta do lote 3. O que faltava aqui é refeito nos tópicos 53 e 59.
- **Status**: Em andamento
- **Data**: 23/12/2026
- **Implementação**: cada puxada avança a mão, solta partículas, lança até 6 peças em curva até a mochila e treme a tela; reservas fixas de partículas e de peças. Motor de Web Audio com até 24 vozes, 4 variações por material sem repetir a última e tom de 0,94 a 1,06, liberado no primeiro clique. Sons provisórios sintetizados por `art/sounds.py`. Valores em `config/feel.ts`, com atualização na hora em desenvolvimento.
- **Verificação**: `tests/render/particles.test.ts` (5 minutos sem crescer) e `tests/audio/sounds.test.ts`; `make check` com 86 testes e `make build`. No Chrome, partículas e peças voando vistas com a duração esticada de propósito; os 9 arquivos de som carregaram sem erro no console.
- **Pendente**: **o critério do tópico é seu**: puxar por 2 minutos e ainda querer continuar. Ninguém ouviu os sons ainda. "Nenhum objeto novo por quadro" foi conferido por leitura do código, não medido; a Web Audio cria um nó por som.
- **Diferente do plano**: `audio/variation.ts`, `render/pull-effects.ts` separados; `art/sounds.py` gera os sons; os testes de `render/` e `audio/` pedidos pelo tópico foram criados.
- **Arquivos**: `src/render/particles.ts`, `flying-pieces.ts`, `camera-shake.ts`, `pull-effects.ts`, `tool-view.ts`, `scene.ts`, `src/audio/audio-engine.ts`, `sound-reactions.ts`, `variation.ts`, `src/config/feel.ts`, `sounds.ts`, `src/app/main.ts`, `public/audio/`, `art/sounds.py`, `tests/render/particles.test.ts`, `tests/audio/sounds.test.ts`
- **Commits**: 7a5a245

### ✅ Tópico 14 — Plataforma e rampa seguem a água
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `waterMeters` no estado persegue a altura calculada a no máximo 0,25 m/s, e desenho, colisão, mira e pilha leem o mesmo valor. A plataforma fica nessa altura (mínimo 0,36 m), a rampa gira pelo arco-tangente e o balanço de 1,5 cm é só visual. As peças em voo só são desenhadas durante o voo.
- **Verificação**: `tests/sim/platform.test.ts`: ângulo em três alturas, piso mínimo, descida aos poucos e pessoa parada na rampa acompanhando o chão; `make check` com 92 testes. No Chrome, a água foi a 3 m com a rampa inclinada e 342 mil triângulos (341 mil na vista ampla).
- **Pendente**: conferir com os olhos, jogando, que não há tremor durante a descida.
- **Diferente do plano**: o módulo se chama `sim/platform-height.ts`, porque o Biome trata `platform` como a pasta de plataforma; a função de acomodar a água ficou nele.
- **Arquivos**: `src/sim/platform-height.ts`, `state.ts`, `step.ts`, `pile.ts`, `aim.ts`, `src/render/platform-view.ts`, `water-view.ts`, `scene.ts`, `flying-pieces.ts`, `src/config/world.ts`, `lighting.ts`, `tests/sim/platform.test.ts`
- **Commits**: 8290342

### ✅ Tópico 15 — Coleta e venda
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `getNearbyInteraction` diz o ponto de uso ao alcance; `step` só vende diante da coleta, e `interact` vira `sell`. O dinheiro entra inteiro na hora; a caçamba balança, o ponteiro gira, até 40 peças caem em 2,5 s e o visor conta o valor em até 10 atualizações por segundo. Sons de queda e moeda. O atalho V saiu.
- **Verificação**: `tests/sim/interactions.test.ts`: pontos iguais aos nós `stand`, longe não vende, mochila vazia não vende, valor de `sellAll`, sem pagamento duplo; `make check` com 97 testes; `make balance` igual. No Chrome, E diante da coleta vendeu e zerou a mochila, o visor mostrou o valor e as folhas caíram (com a animação esticada de propósito).
- **Pendente**: fazer o ciclo puxar, andar e vender com teclado e mouse de verdade; ouvir os sons.
- **Diferente do plano**: `render/falling-pieces.ts` e `sale-display.ts` separados; o ponto da loja também já está em `config/interactions.ts`; o jogador automático vai até a coleta para vender.
- **Arquivos**: `src/sim/interactions.ts`, `step.ts`, `src/render/dumpster-view.ts`, `falling-pieces.ts`, `sale-display.ts`, `scene.ts`, `plaza.ts`, `src/config/interactions.ts`, `sounds.ts`, `src/audio/audio-engine.ts`, `sound-reactions.ts`, `src/app/game.ts`, `main.ts`, `art/sounds.py`, `public/audio/`, `tests/sim/interactions.test.ts`, `clog.test.ts`, `water.test.ts`, `economy.test.ts`, `tests/bot/bot.ts`, `tests/helpers/stand.ts`
- **Commits**: d2520c5

### 🔄 Tópico 16 — Loja de melhorias
- **Nota (tópico 41)**: o teste testava o jogo de um ponto só, que foi trocado pela praça aberta do lote 3. O que faltava aqui é refeito nos tópicos 53 e 57.
- **Status**: Em andamento
- **Data**: 23/12/2026
- **Implementação**: E diante da barraca abre a tela, solta o mouse e pausa as regras. Cinco cartões com nível, efeito agora e depois e preço, em três estados; compra imediata com som, brilho e pulo do cartão; dinheiro curto e próxima ferramenta. Fecha pelo botão ou por Esc. Os motivos de pausa ficam juntos em `app/pause.ts`.
- **Verificação**: `tests/ui/format.test.ts`: formatação e o cartão nos três estados; `make check` com 107 testes. No Chrome, abri a loja com E, comprei Força, o dinheiro foi de 60 para 44 e Botas passou a mostrar quanto falta.
- **Pendente**: **o critério do tópico**: alguém que nunca viu a loja comprar sem ajuda. Depois de fechar com Esc o navegador não deixa prender o mouse sozinho e aparece o "clique para jogar".
- **Diferente do plano**: `upgrade-card-model.ts` (a parte sem HTML, testada) e `app/pause.ts`; a troca de mão para pá já vinha do tópico 12.
- **Arquivos**: `src/ui/ui-root.ts`, `screens/shop.ts`, `components/upgrade-card.ts`, `upgrade-card-model.ts`, `format.ts`, `styles/shop.css`, `src/locales/pt-BR.ts`, `src/app/pause.ts`, `controls.ts`, `game.ts`, `main.ts`, `src/audio/sound-reactions.ts`, `src/config/sounds.ts`, `art/sounds.py`, `public/audio/`, `tests/ui/format.test.ts`
- **Commits**: fc4a6bd

### ✅ Tópico 17 — Informações na tela e dicas
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: contador grande, barra da camada, dinheiro, mochila (vermelha quando cheia), ferramenta, próxima melhoria e, embaixo, a ação possível ou a dica da vez. Cada parte só escreve no HTML quando o valor muda. `state.done` marca o que já foi feito, para a dica não voltar.
- **Verificação**: `tests/sim/hints.test.ts`: ordem das dicas, sem repetir, ações diante dos pontos e contador em 500; `make check` com 110 testes. No Chrome, legível em 1280×720 e 1920×1080 (jogo em um quadro desses tamanhos); atualização de 0,004 ms por quadro em JavaScript.
- **Pendente**: o custo medido não inclui o desenho do HTML pelo navegador.
- **Diferente do plano**: `sim/progress.ts` e `ui/hud/dom.ts`; a dica de vender aparece quando a mochila enche.
- **Arquivos**: `src/ui/hud/hud.ts`, `counter.ts`, `layer-bar.ts`, `money.ts`, `backpack.ts`, `next-upgrade.ts`, `hints.ts`, `dom.ts`, `src/sim/hints.ts`, `progress.ts`, `state.ts`, `step.ts`, `src/ui/format.ts`, `styles/hud.css`, `src/locales/pt-BR.ts`, `src/app/main.ts`, `tests/sim/hints.test.ts`
- **Commits**: b8ff18d

### ✅ Tópico 18 — Menu, pausa, opções e resultado
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `app/screens.ts` é a lista de telas e passagens permitidas; `flow.ts` liga cada tela à pausa e ao mouse. Menu com a praça girando, pausa (por Esc ou ao perder o mouse), confirmação, resultado e opções que valem na hora: campo de visão, tela cheia, 4 volumes, sensibilidade, inverter eixo e tremor. Setas passam entre os controles. Música e som de ambiente sintetizados. `main.ts` foi dividido em `session.ts` e `flow.ts`.
- **Verificação**: `tests/app/screens.test.ts` (passagens proibidas, Esc, opção inválida, sensibilidade); `make check` com 117 testes. No Chrome: menu, opções por teclado, novo jogo, pausa com o tempo parado, menu com "Continuar", confirmação e resultado, sem erro no console.
- **Pendente**: fazer o caminho todo só com o teclado e um mouse de verdade; conferir a pausa pelo Esc com o mouse preso; ouvir a música e os volumes.
- **Diferente do plano**: o menu não tem "Créditos" (fora deste lote) nem "Sair" (não faz sentido no navegador); opções em uma lista com seções, sem abas; tela cheia começa desligada; `app/look.ts`, `flow.ts`, `session.ts`, `ui/screens/panel.ts` e `audio/variation.ts` à parte.
- **Arquivos**: `src/app/screens.ts`, `flow.ts`, `session.ts`, `settings-store.ts`, `look.ts`, `main.ts`, `controls.ts`, `game.ts`, `src/ui/screens/`, `ui/styles/screens.css`, `ui/format.ts`, `src/config/settings.ts`, `camera.ts`, `sounds.ts`, `src/audio/audio-engine.ts`, `music.ts`, `src/render/camera-rig.ts`, `camera-shake.ts`, `pull-effects.ts`, `scene.ts`, `tool-view.ts`, `src/sim/state.ts`, `step.ts`, `src/locales/pt-BR.ts`, `art/sounds.py`, `public/audio/`, `tests/app/screens.test.ts`, `tests/ui/format.test.ts`
- **Commits**: f914bdc

### ✅ Tópico 19 — Salvamento automático
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `Snapshot` guarda só o necessário; `platform/` lê, valida campo a campo, converte versões e grava primeiro numa segunda chave. Salva após venda, compra e camada, ao perder o foco e ao fechar, no máximo uma vez por segundo. Arquivo quebrado vira cópia, com aviso no menu. Opções guardadas à parte.
- **Verificação**: `tests/platform/save.test.ts`: ida e volta, arquivo da versão 1, cortado, tipo errado, nível acima do máximo, versão futura, gravação interrompida, conversão em passos e posição inválida; `make check` com 128 testes e `make build`. No Chrome: comprei, recarreguei e voltei na mesma camada, peças, dinheiro e nível, com "Continuar"; com o arquivo estragado, apareceu o aviso.
- **Pendente**: fechar a aba no meio de uma partida de verdade. Não existe versão antiga real ainda; a conversão foi testada com passos de exemplo.
- **Diferente do plano**: `sim/snapshot.ts`, `platform/save-game.ts`, `app/storage.ts`, `throttle.ts` e `config/save.ts`; os limites da validação vêm do `app/`, porque `platform/` não pode importar `config/`.
- **Arquivos**: `src/platform/`, `src/sim/snapshot.ts`, `src/app/autosave.ts`, `storage.ts`, `throttle.ts`, `session.ts`, `flow.ts`, `main.ts`, `src/ui/screens/menu.ts`, `ui/styles/screens.css`, `src/config/save.ts`, `src/locales/pt-BR.ts`, `tests/platform/`
- **Commits**: d40da09

### 🔄 Tópico 20 — Desempenho e teste com pessoas
- **Nota (tópico 41)**: o teste testava o jogo de um ponto só, que foi trocado pela praça aberta do lote 3. O que faltava aqui é refeito nos tópicos 53 e 60.
- **Status**: Em andamento
- **Data**: 23/12/2026
- **Implementação**: `render/perf-recorder.ts` grava os quadros e dá média, 1% piores, desenhos, triângulos e memória de vídeo. A medição mostrou que os pixels limitam: a imagem 3D passa a ser desenhada com no máximo 1280×720 (`config/quality.ts`). Roteiro do teste com pessoas escrito.
- **⚠ Conclusão inválida (23/12/2026)**: "os pixels limitam" e o limite de 1280×720 foram deduzidos de medidas sem conferir a placa. Em 23/12/2026, na RX 7600 sem software no meio (Electron, Direct3D11), o jogo deu 60 quadros em 1904×993 com antialias; e no Chrome sem janela 800×414 deu 40 quadros contra 47 em 1523×788, o que mostra que pixels não eram o único gargalo. Ver [desempenho-lote-2](relatorios/desempenho-lote-2.md#medidas-que-valem-e-as-que-nao-valem).
- **Verificação**: ver [desempenho-lote-1](relatorios/desempenho-lote-1.md). Em 1920×1080 a média foi de 35 para 49 quadros; em 1280×720, 58; 5 minutos sem crescimento de memória. `make check` com 132 testes.
- **Pendente**: **meta de 60 quadros não atingida**; travadinhas (1% piores em 12) e pico de triângulos acima de 350 mil sem investigação; medir em PC mais fraco e celular; publicar por link; [teste com pessoas](relatorios/teste-lote-1.md) e decisão de continuar; olhar a imagem em 1080p depois do limite de pixels.
- **Diferente do plano**: memória testada por 5 minutos, e não 30, a pedido; medição automática, não por uma pessoa jogando.
- **Arquivos**: `src/render/perf-recorder.ts`, `renderer.ts`, `scene.ts`, `src/config/quality.ts`, `src/app/main.ts`, `tests/render/`, `docs/tecnico.md`, `docs/progresso/relatorios/`
- **Commits**: 3b8a6a9
