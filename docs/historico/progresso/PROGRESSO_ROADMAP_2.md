# Progresso do Roadmap — Lote 2 (jogo completo no PC)

> Detalhamento dos tópicos 21 ao 40.

---

### ⏳ Tópico 21 — Ajustes que saíram do teste
- **Nota (tópico 41)**: perdeu o sentido: o jogo testado mudou. Os ajustes vêm do teste do tópico 53, com a praça nova.
- **Status**: Pendente
- **Pendente**: não iniciado. Depende do teste com pessoas do tópico 20, que ainda não foi feito. A pedido, o lote 2 seguiu sem ele.

### ⏳ Tópico 22 — Programa de PC de teste
- **Status**: Pendente
- **Pendente**: não iniciado. Precisa instalar `electron`, `electron-builder` e `steamworks.js`; o tópico manda aprovar cada um, com o tamanho, antes.

### ⏳ Tópico 23 — APK de teste
- **Status**: Pendente
- **Pendente**: não iniciado. Precisa dos pacotes do Capacitor (aprovação) e de 2 aparelhos Android para medir.

### ⏳ Tópico 24 — Nome do jogo e página "em breve"
- **Status**: Pendente
- **Pendente**: não iniciado. Nome, conta na Steam, taxa e publicação dependem de você.

### ✅ Tópico 25 — Camadas 3 e 4: garrafas e lama
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `config/materials.ts` guarda por camada o grão (cor, forma, peso), o voo (tempo, arco, esticada, giro) e o som; partículas, peças voando e áudio leem dali, sem `if` por camada. `ACTIVE_LAYERS = 4`. Sons de garrafa e lama sintetizados. Partida salva que tinha terminado na 2ª camada continua na 3ª.
- **Verificação**: `make check` com 138 testes, incluindo `tests/config/materials.test.ts` e a continuação da partida antiga. No Chrome sem janela, 1280×720: camadas 3 e 4 capturadas e olhadas; pior quadro na troca de 33 ms e 17 ms; 59 quadros por segundo; 28 a 57 chamadas de desenho; sem erros. Teto do carro e balcão da banca aparecem com a água em 2,5 a 3 m.
- **Pendente**: ouvir os sons; jogar as camadas de verdade para julgar se garrafa e lama passam sensações diferentes. Pico de 570 mil triângulos nas garrafas, acima de 350 mil.
- **Diferente do plano**: os modelos de todas as camadas ativas carregam na abertura, em vez de carregar aos 40% e liberar depois (são poucos e isso evita engasgo na troca); `clog-view.ts` não existe, o bloco está em `pile-blocks.ts`; a lista de modelos por camada está em `render/layer-assets.ts`.
- **Arquivos**: `src/config/materials.ts`, `build.ts`, `feel.ts`, `sounds.ts`, `pile.ts`, `src/render/layer-assets.ts`, `model-loader.ts`, `particles.ts`, `pull-effects.ts`, `flying-pieces.ts`, `src/audio/sound-reactions.ts`, `src/sim/snapshot.ts`, `src/app/main.ts`, `art/sounds.py`, `public/audio/`, `tests/`
- **Commits**: 0464bac

### ✅ Tópico 26 — Camadas 5 e 6: madeira e pneus
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: dois materiais novos em `config/materials.ts`. O voo ganhou `hold` (puxa e volta antes de sair) e `hops` (quiques), e o grão ganhou giro: madeira solta lascas compridas girando; o pneu estica, volta e sai quicando. `ACTIVE_LAYERS = 6`. `render/warm-up.ts` envia todos os modelos à placa durante o carregamento, para a troca de camada engasgar menos.
- **Verificação**: `make check` com 138 testes; o teste de partida completa roda as 8 camadas. No Chrome sem janela, 1280×720: camadas 5 e 6 capturadas e olhadas; 49 a 60 quadros por segundo; 26 a 58 chamadas de desenho; sem erros; carro e banca aparecem com a água baixa.
- **Pendente**: **troca de camada entre 17 e 83 ms**, sem garantir os 33 ms; pico de 578 mil triângulos; ver o quique e as lascas em movimento; ouvir os sons; conferir buracos na pilha em 8 pontos da plataforma; bancos, rodas e bicicleta na camada certa.
- **Arquivos**: `src/config/materials.ts`, `build.ts`, `pile.ts`, `sounds.ts`, `src/render/flying-pieces.ts`, `particles.ts`, `scene.ts`, `warm-up.ts`, `art/sounds.py`, `public/audio/`, `tests/config/config.test.ts`
- **Commits**: d8162cc

### ✅ Tópico 27 — Camadas 7 e 8: metal e concreto
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: metal solta faísca com cor própria (`glows`, sem luz de verdade); concreto racha em três estágios, com a peça mirada se abrindo e o som ficando mais grave, e levanta menos grãos (`particleShare`) para não pesar. `ACTIVE_LAYERS = 8`: os 10.000 lixos estão no jogo.
- **Verificação**: `make check` com 139 testes, com o estágio de rachadura e a partida completa do jogador automático. No Chrome sem janela, 1280×720: camadas 7 e 8 capturadas e olhadas; troca em 17 e 33 ms; 58 a 60 quadros por segundo; 28 a 57 chamadas de desenho; sem erros; água em 0,5 m no concreto.
- **Pendente**: **partida real de ponta a ponta, sem atalho**; ver faísca, rachadura e efeitos com puxada forte em movimento; ouvir os sons; memória ao longo das 8 camadas; pico de 566 mil triângulos.
- **Diferente do plano**: a faísca é um segundo conjunto de partículas em `pull-effects.ts`; o estágio de rachadura fica em `config/materials.ts`, usado pelo desenho e pelo som.
- **Arquivos**: `src/config/materials.ts`, `build.ts`, `pile.ts`, `sounds.ts`, `src/render/particles.ts`, `pull-effects.ts`, `loose-pieces.ts`, `src/audio/audio-engine.ts`, `sound-reactions.ts`, `src/app/session.ts`, `art/sounds.py`, `public/audio/`, `tests/config/`
- **Commits**: 9f40d8f

### ✅ Tópico 28 — Gancho
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `render/tools/tool-behavior.ts` tem o que toda ferramenta faz (parada e movimento da puxada, encurtado quando a Velocidade é alta); mão, pá e gancho são só curvas. `tool-view.ts` escolhe a ativa e faz a troca em 0,8 s: a antiga desce, a nova sobe com luz extra. Números em `config/tool-feel.ts`.
- **Verificação**: `tests/render/tool-view.test.ts` (curvas começam e terminam paradas, gancho vai e volta, puxada rápida, troca durante a puxada e com a ferramenta escondida); `make check` com 145 testes. No Chrome sem janela: pá e gancho capturados parados e puxando, sem erros.
- **Pendente**: ver os movimentos e a troca ao vivo e julgar se cada ferramenta é reconhecível só pelo movimento.
- **Diferente do plano**: o gancho não arrasta as peças presas na garra; elas voam para a mochila como nas outras. `config/tool-view.ts` virou `tool-feel.ts`.
- **Arquivos**: `src/render/tools/`, `tool-view.ts`, `layer-assets.ts`, `pull-effects.ts`, `src/config/tool-feel.ts`, `feel.ts`, `src/app/main.ts`, `tests/render/tool-view.test.ts`
- **Commits**: 742040b

### ✅ Tópico 29 — Mangueira e sucção industrial
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: mangueira com jato em um tubo de material animado e respingos na ponta; sucção com 20 pedaços em espiral até o bocal e as peças voando para ele. Os dois seguem o botão segurado; o som liga, repete e desliga com passagem de 100 ms. Na sucção só o `nozzle` aparece.
- **Verificação**: `make check` com 145 testes. No Chrome sem janela: as duas capturadas paradas e ligadas, viradas para a pilha, com o jato e a espiral visíveis, 58 a 60 quadros por segundo, sem erros.
- **Pendente**: ouvir os sons contínuos; ver jato e sucção em movimento; 5 minutos com cada uma ligada medindo memória e partículas; julgar se a sucção parece bem mais forte que o gancho.
- **Diferente do plano**: a espiral e o jato são ligados por `render/effects/continuous.ts`; as peças tiradas continuam com o voo comum, só que terminando no bocal.
- **Arquivos**: `src/render/tools/hose.ts`, `suction.ts`, `tool-behavior.ts`, `render/effects/`, `tool-view.ts`, `pull-effects.ts`, `scene.ts`, `src/config/tool-feel.ts`, `sounds.ts`, `src/audio/audio-engine.ts`, `src/app/session.ts`, `art/sounds.py`, `public/audio/`
- **Commits**: 4cb6466

### ✅ Tópico 30 — Objetos raros
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: 24 raros, 3 por camada, um sorteado em cada terço. Surgem perto da mira, giram com um disco de brilho (sem luz de verdade); a puxada seguinte coleta e paga 1% da camada no preço atual, sem ocupar a mochila. A camada só acaba com os 3 coletados. Arquivo salvo na versão 2, com conversão da versão 1.
- **Verificação**: `tests/sim/rares.test.ts` (1.000 partidas, mesma semente, partida inteira com os 24, camada presa pelo raro, mochila cheia, salvar com raro esperando) e conversão da versão 1; `make check` com 152 testes. No Chrome sem janela: raros das folhas e do metal capturados esperando e sendo coletados, dinheiro subindo, 60 quadros por segundo, sem erros.
- **Pendente**: **partida real para confirmar que os 24 são achados sem esforço**; ver o voo e o giro em movimento; contorno opcional nos raros (opção de acessibilidade do `tecnico.md`) não foi feito.
- **Diferente do plano**: os pontos de revelação não são guardados no estado, saem da semente; só os coletados são salvos. Os 24 modelos são carregados junto do jogo. Partida salva terminada numa camada pede os raros dela antes de seguir. A mira fica normal com a mochila cheia se houver raro esperando.
- **Arquivos**: `src/config/rares.ts`, `src/sim/random.ts`, `rares.ts`, `clog.ts`, `state.ts`, `events.ts`, `snapshot.ts`, `aim.ts`, `src/platform/`, `src/app/storage.ts`, `main.ts`, `src/render/rare-view.ts`, `scene.ts`, `pull-effects.ts`, `layer-assets.ts`, `tests/`
- **Commits**: de0c55a

### ✅ Tópico 31 — Coleção e prateleira
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: prateleira na praça, com os 24 nichos na ordem de `config/rares.ts`: raro achado ou silhueta. E na frente dela abre a coleção, com miniaturas desenhadas uma vez numa folha de 6 × 4. Dica da coleção no primeiro raro.
- **Verificação**: `make check` com 154 testes (tela nova nas passagens, ponto de uso igual ao `stand` do modelo, dica some depois de abrir). No Chrome sem janela: prateleira com 0, 1 e 24 raros e a coleção capturadas; 42 a 45 chamadas de desenho olhando a prateleira, 60 quadros por segundo, sem erros.
- **Pendente**: comparar com a imagem de referência lado a lado; contar as chamadas extras isoladas; abrir a coleção andando até lá e apertando E de verdade.
- **Diferente do plano**: os modelos dos raros e a prateleira são carregados junto do jogo, não só perto dela; a silhueta da tela usa filtro de CSS sobre a mesma miniatura; dica marcada por uma ação `openCollection`, guardada no arquivo.
- **Arquivos**: `src/render/shelf-view.ts`, `model-thumbnails.ts`, `scene.ts`, `layer-assets.ts`, `src/ui/screens/collection.ts`, `styles/collection.css`, `src/app/`, `src/sim/`, `src/config/interactions.ts`, `plaza-layout.ts`, `src/platform/`, `src/locales/pt-BR.ts`, `tests/`
- **Commits**: 9925e58

### ✅ Tópico 32 — Ritmo da partida inteira
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: preços das melhorias ajustados (primeiro nível mais caro, aumento menor por nível) para a reta final não ficar vazia; `tests/bot/tune.ts` testa combinações; meta nova de pelo menos 9 compras na última meia hora entra no teste; tabelas do `jogo.md` atualizadas.
- **Verificação**: `make check` com 156 testes e `make balance`: compra bem 1h41 com 55 compras, ao acaso 1h56, primeira compra em 1m17, maior espera 6m01. Detalhes em `relatorios/ritmo.md`.
- **Pendente**: **medir partidas de pessoas** e o fator de lentidão em relação ao robô; sorteios azarados chegam a só 6 compras na última meia hora.
- **Diferente do plano**: o robô não ganhou tempo humano perdido, porque não há medição para dar o número; mudou só o grupo dos preços.
- **Arquivos**: `src/config/upgrades.ts`, `balance-goals.ts`, `tests/bot/`, `tests/sim/economy.test.ts`, `tests/ui/format.test.ts`, `docs/jogo.md`, `docs/progresso/relatorios/ritmo.md`
- **Commits**: 1f0c010

### ✅ Tópico 33 — Clima que muda com o progresso
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: 4 momentos em `config/weather.ts` (nublado, nuvens abrindo, azul, pôr do sol) misturados pelo total de peças, em cor linear, 4 vezes por segundo; o sol muda de ângulo e a sombra só é refeita a cada meio grau.
- **Verificação**: `tests/render/weather.test.ts`; `make check` com 162 testes. No Chrome sem janela: capturas no começo, na lama, no metal e no fim, com céu, sol e água diferentes, 60 quadros por segundo, sem erros.
- **Pendente**: ver a passagem em movimento; custo do clima não foi medido isolado.
- **Diferente do plano**: a ferramenta na mão e as miniaturas ficam com a luz fixa; `sim/progress.ts` ganhou o total de peças.
- **Arquivos**: `src/config/weather.ts`, `src/render/weather.ts`, `lights.ts`, `water-view.ts`, `scene.ts`, `src/sim/progress.ts`, `tests/render/weather.test.ts`
- **Commits**: f760249

### ✅ Tópico 34 — Final: tampão e redemoinho
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: depois da última peça sobram 25 cm de água e o tampão. Segurar 5 s arranca; soltar faz o progresso voltar devagar. Três estágios de rachadura, pedaços saltando por curva, redemoinho no material da água, câmera subindo por 15 s e praça seca. Dá para pular depois de 3 s (E). A etapa é salva (arquivo na versão 3).
- **Verificação**: `tests/sim/finale.test.ts` (soltar no meio, completar, pular, fechar em cada etapa) e `make check` com 169 testes. No Chrome sem janela: a cena jogada segurando o botão, capturada no tampão, no redemoinho e no fim; 60 quadros por segundo, 24 a 32 chamadas de desenho, sem erros.
- **Pendente**: ver em movimento; sons próprios do final entram no tópico 37; opção de brilhos reduzidos não existe ainda; pular só pela tecla, sem botão na tela.
- **Diferente do plano**: o tempo de escoamento é 15 s, como no `tecnico.md`, o que dá uns 20 s de cena; só a última camada baixa menos água; partidas salvas já terminadas ganham a cena.
- **Arquivos**: `src/sim/finale.ts`, `water.ts`, `clog.ts`, `state.ts`, `step.ts`, `snapshot.ts`, `aim.ts`, `hints.ts`, `events.ts`, `actions.ts`, `src/config/finale.ts`, `src/render/finale-view.ts`, `effects/whirlpool.ts`, `water-view.ts`, `camera-rig.ts`, `scene.ts`, `src/platform/`, `src/app/`, `tests/`
- **Commits**: 202a924

### ✅ Tópico 35 — Resultado e praça livre
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: resultado com nome do jogo, tempo, recorde, melhorias, viagens, raros e camada mais demorada; melhor tempo guardado à parte; confete. Com a praça seca dá para andar pelo piso, subir as escadas dos patamares e voltar. Arquivo salvo na versão 4.
- **Verificação**: `tests/sim/walkable-dry.test.ts` percorre tudo que se alcança (patamares, cantos, grade, calçada, sem sair do mapa); `make check` com 176 testes. No Chrome sem janela: resultado, subida de um patamar pela escada até a banca e a praça seca com confete, sem erros.
- **Pendente**: andar por toda a praça na mão, procurando canto que prenda ou objeto atravessado; medidas dos obstáculos do piso são aproximadas.
- **Diferente do plano**: a colisão comum ficou em `sim/collision.ts`; degrau máximo de 0,75 m só na praça seca; a prateleira ganhou colisão na calçada, que faltava.
- **Arquivos**: `src/sim/run-summary.ts`, `walkable-dry.ts`, `collision.ts`, `walkable.ts`, `player.ts`, `step.ts`, `state.ts`, `snapshot.ts`, `src/render/effects/confetti.ts`, `scene.ts`, `src/ui/`, `src/app/`, `src/config/`, `src/platform/`, `tests/`
- **Commits**: d139163

### ✅ Tópico 36 — Conquistas dentro do jogo
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: lista com código fixo em `config/achievements.ts`; `sim/achievements.ts` confere só o que o acontecimento pode ter mudado; guardadas fora da partida; aviso em fila de 3 s; tela própria no menu e na pausa; `unlockAchievement` na plataforma, sem efeito no navegador.
- **Verificação**: `tests/sim/achievements.test.ts` (cada uma das 19 na condição e uma vez só; a partida do robô cumpre todas); `make check` com 198 testes. No Chrome sem janela: compra da pá com o aviso aparecendo e a tela com 1 de 19, sem erros.
- **Pendente**: ícones colorido e cinza de cada uma ficam para o tópico 39 (por enquanto, estrela); conferir os nomes em português com você.
- **Diferente do plano**: o aviso é ligado pelo `app/achievements.ts` e `session.ts`, não pelo `main.ts`; "ferramenta" conta as 4 novas, como no `tecnico.md` (o `jogo.md` diz "cada ferramenta").
- **Arquivos**: `src/config/achievements.ts`, `src/sim/achievements.ts`, `src/app/achievements.ts`, `src/ui/hud/achievement-toast.ts`, `screens/achievements.ts`, `styles/achievements.css`, `src/platform/`, `src/app/`, `src/locales/pt-BR.ts`, `tests/`
- **Commits**: 215d241

### ✅ Tópico 37 — Todos os sons
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: 78 efeitos sintetizados (puxar, soltar, ferramentas, água, passos, ambiente, caçamba, interface e prêmios), uma pasta por grupo; volume igualado na geração; prioridade entre os 24 canais; abafado com loja ou coleção abertas; ambiente que cresce com o progresso; `make audio` confere falta, duração, silêncio no começo e tamanho.
- **Verificação**: `make audio` sem apontamentos (2,4 MB de 25 MB); `tests/audio/voices.test.ts`; `make check` com 201 testes. No Chrome sem janela: 19 sons disparados numa puxada curta com uma compra, sem erros.
- **Pendente**: ninguém ouviu. Falta ouvir 20 minutos de cada material, com fone e alto-falante. São sons sintetizados e provisórios: a escolha entre ferramenta paga ou biblioteca livre é sua.
- **Diferente do plano**: sem perguntar a origem dos sons, foram gerados pelo próprio projeto (sem custo nem licença de terceiros); `package.json`, `Makefile`, `tsconfig.node.json`, `config/materials.ts`, `app/` e `art/` também mudaram.
- **Arquivos**: `public/audio/`, `src/audio/`, `src/config/sounds.ts`, `materials.ts`, `src/app/audio.ts`, `session.ts`, `scripts/check-audio.ts`, `art/sounds.py`, `sounds_more.py`, `synth.py`, `CLAUDE.md`, `tests/audio/`
- **Commits**: cfc0c90

### ✅ Tópico 38 — Todas as músicas
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: menu, três faixas do jogo (mesmo tempo e duração, 32 s) e final; troca no começo do compasso pelo relógio do áudio; a faixa nova entra no mesmo ponto da melodia; descanso de 45 s a cada 4 minutos; volume abaixa em raro e fim de camada.
- **Verificação**: `tests/audio/music-director.test.ts`; `make check` com 206 testes; `make audio` (9,5 MB de 25 MB). No Chrome sem janela: ao começar e ao mudar de camada a faixa trocou no compasso, sem erros.
- **Pendente**: ninguém ouviu: estilo, emenda, ponto da troca e repetição dependem de você. São faixas sintetizadas e provisórias. O descanso, o abaixar do volume e a faixa do final não foram conferidos tocando.
- **Diferente do plano**: faixas em WAV, sem compressão (sem emenda, mas maiores); `art/music.py` e `src/audio/decode.ts` a mais; `app/`, `config/sounds.ts` e `scripts/check-audio.ts` mudaram.
- **Arquivos**: `public/audio/music/`, `src/audio/music.ts`, `music-director.ts`, `decode.ts`, `audio-engine.ts`, `src/config/music.ts`, `art/music.py`, `tests/audio/music-director.test.ts`
- **Commits**: 45c0f2e

### ✅ Tópico 39 — Interface final e ícones
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: `tokens.css` com cores, tamanhos, cantos e tempos; botões amarelos com texto escuro; 32 ícones em SVG feitos por `art/icons.py`; telas de créditos e de camada completa (4 s); animações curtas, desligadas com "reduzir movimento" do sistema.
- **Verificação**: `make check` com 206 testes. No Chrome sem janela, 11 telas em 1280×720, 1920×1080 e 2560×1080 (33 capturas em `docs/progresso/relatorios/telas/`): nenhuma precisa de rolagem, o menor texto tem 24 px em 1080p (16 px em 720p), sem erros.
- **Pendente**: as fontes Baloo 2 e Nunito não foram baixadas (baixar arquivo pede sua aprovação); por enquanto vale a fonte do sistema. Contraste e foco foram só olhados, não medidos. Ícones são simples e provisórios.
- **Diferente do plano**: 32 desenhos em vez de 52, porque os 24 raros usam as miniaturas do tópico 31 e a conquista cinza é a colorida com filtro; a "abertura" é a tela de carregamento, sem logo de estúdio; sem botão "Sair" (no navegador não há o que fechar) nem abas nas opções; o resultado não lista as conquistas.
- **Arquivos**: `src/ui/`, `public/icons/`, `art/icons.py`, `src/app/`, `src/config/timing.ts`, `src/locales/pt-BR.ts`, `tests/app/screens.test.ts`, `docs/progresso/relatorios/telas/`
- **Commits**: 03e5e04

### ⏳ Tópico 40 — Teste do jogo inteiro
- **Nota (tópico 41)**: perdeu o sentido para o jogo novo. A partida automática de 3 horas e o desempenho do jogo de um ponto só continuam valendo como registro do que a tag `praca-unica` entrega. O teste geral da praça nova é o tópico 60.
- **Status**: Pendente (pausado em 23/12/2026)
- **Data**: 23/12/2026
- **Implementação**: `tests/soak/` abre o jogo num Chrome sem janela e põe o robô do tópico 5 para jogar o jogo desenhado, anotando memória, quadros, geometrias, texturas e erros. `npm run soak`, com `SOAK_MINUTES`, `SOAK_SPEED` e `SOAK_SAMPLE_MINUTES`. O jogo só expõe o estado em desenvolvimento, com `?soak` no endereço.
- **Verificação**: `make check` com 206 testes. `npm run soak` com `SOAK_MINUTES=10 SOAK_SPEED=18 SOAK_SAMPLE_MINUTES=1` (cerca de 3 horas de jogo em tempo acelerado, Chrome sem janela no Windows, Ryzen 5 5500 e RX 7600): o robô terminou 2 partidas inteiras e começou a 3ª, **0 erros**; memória de 7,1 para 7,5 MB, elementos na página fixos em 270, texturas em 6, geometrias de 100 para 102 e paradas depois do minuto 4. Números em `relatorios/desempenho-lote-2.md`.
- **Pendente**: (1) os quadros por segundo dessa rodada (32 a 43) não valem para o jogo normal, por causa do tempo acelerado; medir jogando de verdade; (2) não foram 3 horas reais, só acelerado, e vazamento muito lento pode não aparecer; (3) teste com 5 a 10 pessoas, que depende de você: o roteiro está em `relatorios/teste-lote-2.md`, vazio; (4) ninguém jogou nem ouviu sons e músicas; (5) corrigir o que aparecer em 2 pessoas ou mais.
- **Diferente do plano**: `driver.ts` e `cdp.ts` além de `soak.ts`; `src/app/main.ts` e `package.json` mudaram; `--mute-audio` no Chrome do teste, que tocava os sons no computador de quem rodava.
- **Arquivos**: `tests/soak/`, `src/app/main.ts`, `package.json`, `docs/progresso/relatorios/desempenho-lote-2.md`, `teste-lote-2.md`
- **Commits**: e10cd89
