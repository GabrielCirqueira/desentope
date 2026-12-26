# Anexo da avaliação do código: todos os arquivos

25/12/2026. Gerado a partir do `git ls-files`. A descrição é o primeiro comentário de cada arquivo ou, sem comentário, o que ele exporta. Relatório: [avaliacao-tecnica.md](avaliacao-tecnica.md).

A [árvore completa](#árvore-completa), com todos os arquivos da raiz e das subpastas, está no fim.

## Código

### `(raiz)`: 1 arquivos, 20 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `vite.config.ts` | 20 | Configuração do Vite: porta e montagem da versão final |

### `art`: 34 arquivos, 4426 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `bake_light.py` | 275 | Calcula uma vez a luz da praça parada: a sombra de contato por vértice e um mapa do chão. |
| `bike.py` | 28 |  |
| `compare_light.py` | 24 | Desenha original (atrás) e leve (na frente) lado a lado. Uso: python art/compare_light.py saida.png pasta/modelo ... |
| `compose.py` | 51 |  |
| `floor_tools.py` | 96 | Ferramentas de chão do lote 6 e o placar da praça. |
| `gari_plaza.py` | 197 | Lote 9: lojas que reabrem, peças quebradas para consertar, moradores e bichos. |
| `gari_regions.py` | 147 | Lote 10: objetos grandes novos e peças da rua da feira. Uso: OUT=/tmp/m python art/gari_regions.py |
| `gari_regions_layout.py` | 43 | Mapas das regiões do lote 10. Uso: LAYOUT_OUT=pasta python art/gari_regions_layout.py   (não precisa do Blender) |
| `gari_tools.py` | 140 | Ferramentas do lote 8: machado, marreta, pé de cabra e as versões 2 e 3 das que se melhoram. |
| `gari_trash.py` | 152 | Lixos novos (3 por área) e formatos novos de monte do lote 8. |
| `icons.py` | 88 | Os ícones da interface, em SVG: formas cheias e contorno grosso, legíveis em 32 pixels. |
| `icons_3d.py` | 56 | Desenha os ícones a partir dos modelos 3D. |
| `icons_9.py` | 58 | Desenha os ícones a partir dos modelos 3D. |
| `icons_finish.py` | 52 | Acabamento dos ícones: cor mais viva, contorno claro e sombra; gera também a silhueta dos raros. |
| `junk.py` | 170 | Itens das atividades: objetos grandes de arrancar, montes de juntar, sujeira de lavar, ralos, lixos e ferramentas novas. |
| `kit.py` | 272 | Peças de encaixe da praça. Grade de 4 m, frente da peça para -Y (no jogo, +Z). |
| `layers.py` | 61 | blocos de camada: disco de 8 m x 0,5 m com superficie irregular e pecas presas |
| `layout.py` | 174 | Monta uma praça a partir de um mapa de letras e grava em JSON, em coordenadas do jogo (Y para cima, frente +Z). |
| `lib.py` | 219 | Pasta de saída dos .glb. OUT=/outra/pasta permite testar sem mexer nos modelos do jogo. |
| `make_light.py` | 276 | Gera as versões leves de public/models em public/models-light. |
| `music.py` | 84 | As cinco músicas do jogo, sintetizadas: a mesma melodia, cada vez mais cheia. |
| `newsstand_part.py` | 121 | --- base e estrutura |
| `plaza.py` | 151 | ===== PISO: quadrado de 36 m, furo do bueiro no centro, patamares nas alturas do documento |
| `props.py` | 131 | Enfeites da praça. Origem na base, frente para -Y. Todos soltos: dá para repetir e mudar de lugar. |
| `rares.py` | 248 | 1 trevo |
| `render_layout.py` | 34 | Desenha um layout. Uso: python art/render_layout.py plaza-base saida.png [agua] [olho] |
| `scenery.py` | 156 | banca |
| `sounds.py` | 204 | Sintetiza os sons provisórios do jogo em public/audio/. Só usa a biblioteca padrão. |
| `sounds_more.py` | 165 | Os sons do tópico 37: peça soltando, ferramentas, água, passos, interface e prêmios. |
| `stations.py` | 130 | ===== COLETA: cacamba sobre balanca, com visor |
| `synth.py` | 50 | Peças de montar um som: silêncio, ruído filtrado, tom e ruído contínuo. |
| `tools.py` | 131 | ===== FERRAMENTAS: ponta para +Y (frente, longe da camera), cabo perto da origem; aqui em pe para apresentar |
| `trash.py` | 161 | sacos |
| `upgrade_models.py` | 81 | Modelos das 6 melhorias. Servem só para os ícones: não entram em public/models. |

### `desktop`: 1 arquivos, 98 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `main.cjs` | 98 | A janela do jogo no PC. Em desenvolvimento abre o que o Vite serve, que atualiza a cada mudança; no pacote pronto (`make pacote-linux`) abre os arquivos que vêm… |

### `docs`: 1 arquivos, 428 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `progresso/update_roadmap.py` | 428 | Sincroniza docs/progresso/ com o checklist do ROADMAP.md. |

### `scripts`: 40 arquivos, 3884 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `capas.ts` | 42 | Gera as capas da loja a partir de art/design/telas, já com as fotos de `make fotos-ui`. Uso: make capas |
| `carga.ts` | 55 | Quanto demora para abrir uma partida salva em cada região (F43). Uso: node scripts/carga.ts |
| `check-audio.ts` | 53 | Confere os sons de public/audio: se existem, se começam sem silêncio, se são curtos e se o total cabe no limite. |
| `check-light.ts` | 13 | Falha quando o mapa mudou e a luz da praça não foi regravada (`make luz`). |
| `check-models.ts` | 160 | Confere os modelos de public/models e public/models-light: limite de triângulos, paleta única (a mesma nas duas pastas) e quantidade. Uso: npm run models:check |
| `cidade-100.ts` | 82 | O robô joga a cidade inteira fazendo tudo, e diz o que ficou sem fazer e por quê (F39, tópico 197). |
| `comparar.ts` | 74 | Fotografa o jogo num Chrome sem janela e põe cada tela ao lado da foto do design. Uso: make comparar [T=HudMonte,Pausa] [O=121]   (jogo à esquerda, design à direita) |
| `dev-window.ts` | 78 | Sobe o servidor de desenvolvimento e abre o jogo numa janela do Electron. Fechou a janela, o servidor fecha junto. Uso: npm run dev:janela |
| `donos.py` | 87 | De quem é cada arquivo quando duas IAs trabalham juntas (docs/REGRAS-DUAS-IAS.md). |
| `falta.py` | 248 | Lista única do que falta (docs/FALTA.md) e a trava que não deixa encerrar antes da hora. |
| `fechar.sh` | 16 |  |
| `fotos-lote9.ts` | 97 | Fotos do lote 9: consertos e portas de loja, antes, no meio e depois da troca. Uso: GAME_URL=... node scripts/fotos-lote9.ts <pasta>   (o jogo precisa estar rodando)… |
| `fotos-ui.ts` | 192 | Tira as fotos do menu, da ajuda e das capas da praça de verdade, no nível Alto, sem interface e sem ferramenta na mão. Uso: make fotos-ui [SO=menu,ajuda] |
| `fotos.ts` | 75 | Tira 8 fotos fixas da praça em 1920 × 1080 e guarda em docs/progresso/fotos/<tópico>/. Uso: make fotos T=61   (o jogo precisa estar rodando: make dev-navegador)… |
| `horas.ts` | 75 | Quatro horas de jogo aceleradas (F45): a memória da última hora tem de ficar perto da segunda. Uso: node scripts/horas.ts |
| `medir-regioes.ts` | 83 | Troca de região 50 vezes (F44): a cena e a memória no fim têm de ficar iguais às da 5ª troca. Uso: node scripts/medir-regioes.ts |
| `medir.ts` | 141 | Mede o jogo andando 30 s por uma rota fixa, em cada nível, na placa de vídeo do computador. Uso: make medir [T=rótulo]. Roda num Chrome sem janela, para não… |
| `models-doc.ts` | 211 | Gera docs/modelos-3d.md: o que existe em public/models e public/models-light, o que o registro conhece, o que o jogo carrega e o que de fato usa. Uso: npx vite-node… |
| `momentos.ts` | 181 | Fotografa os momentos do jogo num Chrome sem janela e monta uma página com tudo. Uso: make momentos [T=101] [SO=monte,ralo]   (sobe o servidor se ele não estiver no ar) |
| `ordens.ts` | 39 | Cinco ordens de compra das ferramentas, e a rota cara (F40, tópicos 158 e 178). |
| `pacote-enxuto.ts` | 79 | Tira da versão final (`dist/`) o modelo, o som e o ícone que o código não usa (F49). Nada sai de `public/`. Se faltar um arquivo usado, a montagem falha com o nome dele. |
| `pacote-linux.ts` | 50 | Monta o jogo para instalar no Linux com o Electron que o projeto já usa (F50, decisão D3). Uso: make pacote-linux |
| `palco.ts` | 93 | Abre o jogo no palco de provas (F01) e devolve o que os roteiros de `scripts/provas/` usam. |
| `partidas-antigas.ts` | 54 | As partidas salvas por versões antigas abrem, continuam e terminam no robô (F46). Os arquivos de `tests/saves/` saíram do robô de cada versão, nas marcas… |
| `partidas-prontas.ts` | 31 | O robô joga a cidade fazendo tudo e guarda três pontos do caminho, para o F8 de desenvolvimento (F51, tópico 200). O começo não precisa de arquivo. Uso: npx vite-node… |
| `pedidos-feira.ts` | 92 | F31: o robô cumpre os 5 pedidos da feira (tópico 190), cada um oferecido pelo próprio jogo. Uso: npx vite-node scripts/pedidos-feira.ts |
| `pedidos-parque.ts` | 81 | F35: o robô cumpre os 5 pedidos do parque (tópico 194), cada um oferecido pelo próprio jogo. Uso: npx vite-node scripts/pedidos-parque.ts |
| `pedidos.ts` | 108 | F20: o robô cumpre os 10 pedidos da praça, e 200 sorteios para ver que nenhum pede o impossível. Uso: npx vite-node scripts/pedidos.ts |
| `porta.ts` | 10 | Duas cópias do projeto na mesma máquina não podem dividir porta: uma fotografaria o jogo da outra. O arquivo `porta.local` (fora do git) tem um número que desloca as… |
| `portao.ts` | 52 | Fotos do portão da praça nas 4 situações e do mapa da cidade (tópico 185). Uso: node scripts/portao.ts   (o jogo precisa estar rodando em modo de desenvolvimento) |
| `primeiros.ts` | 168 | F23: o minuto de cada novidade dos primeiros 15 minutos (tópico 177), em 10 sementes. Uso: npx vite-node scripts/primeiros.ts |
| `prova.ts` | 37 | `node scripts/prova.ts F05` roda `scripts/provas/F05.ts` no Chrome sem janela e grava as fotos em `docs/progresso/provas/F05/`. No WSL, passa o trabalho ao Chrome do… |
| `regioes-regras.ts` | 105 | Confere as regras de região sem abrir o jogo (tópico 184): ida e volta, salvamento, partida antiga e andar nas três regiões. Uso: npx vite-node scripts/regioes-regras.ts |
| `regioes.ts` | 75 | Entra na feira e no parque, tira uma foto de cada e mede 50 idas e voltas (tópico 184). Uso: node scripts/regioes.ts   (o jogo precisa estar rodando em modo de… |
| `ritmo.ts` | 30 | O ritmo em várias sementes (F41): uma linha por semente, com o que o D1 pede. Uso: vite-node scripts/ritmo.ts 1 2 3 (uma ou mais sementes). |
| `salvar-no-meio.ts` | 255 | Salva e abre no meio de dez coisas (F47): nada some e nada duplica. Cada caso compara a partida que seguiu sem fechar com a que foi salva e aberta. |
| `sons-eventos.ts` | 149 | Dispara cada acontecimento dos lotes 9 e 10 e confere qual som tocou (lote 10, tópico 198). |
| `tamanhos.ts` | 149 | Abre cada tela em 6 tamanhos e 4 escalas num Chrome sem janela e procura corte e sobreposição. Uso: make tamanhos [T=HudMonte,Pausa] [FOTOS=1] |
| `versao-final.ts` | 211 | Abre a versão final e joga nela, sem janela. node scripts/versao-final.ts regioes   a de `dist/`, nas três regiões (F49) node scripts/versao-final.ts linux     a de… |
| `windows.ts` | 53 | No WSL não há placa de vídeo para o Chrome: o servidor fica aqui, e o roteiro que abre a página roda no Node e no Chrome do Windows, que usam a placa. |

### `scripts/biome`: 1 arquivos, 9 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `no-clock-or-random.grit` | 9 |  |

### `scripts/provas`: 44 arquivos, 2970 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `F01.ts` | 58 |  |
| `F02.ts` | 47 |  |
| `F03.ts` | 49 |  |
| `F04.ts` | 29 |  |
| `F05.ts` | 74 | Fica de frente para um monte da área e devolve o índice dele. |
| `F06.ts` | 48 |  |
| `F07.ts` | 43 | Fica de frente para o primeiro monte da área. |
| `F08.ts` | 45 | Diante da caçamba, com a mochila cheia de três materiais. |
| `F08a.ts` | 13 |  |
| `F08b.ts` | 22 | Ensaio: a venda na feira, com o segundo material da área. |
| `F09.ts` | 37 | Vai à barraca, abre com E e escolhe o artigo da posição pedida. |
| `F10.ts` | 45 | O mesmo quadro sem e com a ferramenta: a diferença é ela, e dá para medir. |
| `F10b.ts` | 15 | Ensaio: a troca quadro a quadro, do Escovão para o gancho e de volta (0,25 s = 15 quadros). |
| `F10c.ts` | 12 | Ensaio: a máquina gigante em cada inclinação do olhar. |
| `F11.ts` | 171 |  |
| `F11b.ts` | 34 | Ensaio: o tranco na geladeira e as garrafas no ar, quadro a quadro. |
| `F12.ts` | 203 | O lugar com mais soltos deste material em volta. |
| `F13.ts` | 224 |  |
| `F14.ts` | 60 |  |
| `F15.ts` | 45 |  |
| `F16.ts` | 49 |  |
| `F17.ts` | 84 |  |
| `F18.ts` | 121 | Olha para o bicho; com `metros`, também chega a essa distância dele. |
| `F19.ts` | 91 | Um pedido pronto, sem esperar o sorteio. |
| `F20.ts` | 36 |  |
| `F21.ts` | 32 |  |
| `F22.ts` | 44 | Diante da porta da última loja. |
| `F24.ts` | 52 |  |
| `F25.ts` | 129 |  |
| `F26.ts` | 199 |  |
| `F27.ts` | 43 | Diante da terceira barraca (pastel), do outro lado do corredor. |
| `F28.ts` | 57 |  |
| `F29.ts` | 52 | Objeto, espera até a foto e quanto se olha para baixo. |
| `F30.ts` | 61 | A feira limpa e com as 8 barracas montadas. |
| `F31.ts` | 19 | O pedido dos tomates aceito, na feira limpa: olha-se para eles no corredor. |
| `F32.ts` | 46 |  |
| `F33.ts` | 57 |  |
| `F34.ts` | 94 | Ao lado do brinquedo, ao alcance, sem moradores na frente. |
| `F35.ts` | 53 | O parque limpo, com árvores, canteiros e brinquedos. |
| `F36.ts` | 86 | Feira e parque limpos; com `perfeita`, tudo consertado e aberto nas três. |
| `F38.ts` | 82 | Antes do jogo: anota toda fonte de som que começa e que ainda não acabou. |
| `F42.ts` | 22 |  |
| `F48.ts` | 171 | Um controle de mentira: o navegador o vê como ligado, e o roteiro aperta os botões. |
| `F51.ts` | 16 | As quatro partidas prontas, abertas como a pessoa abre pelo F8, e o próprio menu. |

### `src/app`: 31 arquivos, 2754 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `achievements.ts` | 43 | Guarda as conquistas fora da partida e avisa quando sai uma nova. |
| `audio.ts` | 122 | Correndo, a ferramenta soa um pouco mais aguda. |
| `autosave.ts` | 31 | Salva depois de venda, compra e camada, e quando a página sai da frente. |
| `controls.ts` | 56 | Com uma tela aberta, o mouse fica solto e o jogo ignora a entrada. |
| `debug-view.ts` | 15 | Põe a câmera numa posição fixa de conferência, pedida por `?camera=nome`. |
| `dev-games.ts` | 61 | Só em desenvolvimento: F8 lista as quatro partidas prontas, jogadas pelo robô (`scripts/partidas-prontas.ts`). Elas moram numa gaveta à parte: a partida da pessoa não… |
| `dev-jump.ts` | 28 | Atalhos de endereço para ver qualquer momento: `?limpo=50`, `?areas=3`, `?tamanho=9`, `?forca=12`, `?dinheiro=5000`. Só em desenvolvimento. |
| `dev-screens.ts` | 245 | `?tela=<Nome>` abre qualquer tela do design já no estado da foto (ver art/design/LEIA.md). Só em desenvolvimento: main.ts importa este arquivo dentro de… |
| `event-bus.ts` | 22 | Exporta `GameEventHandler`, `EventBus`, `createEventBus` |
| `flow.ts` | 288 | O arquivo da partida estava quebrado. |
| `fonts.ts` | 19 | As letras do jogo vêm no pacote. A primeira tela só aparece depois delas, para não trocar de letra. |
| `game.ts` | 94 | Última leitura da entrada. |
| `intro.ts` | 46 | O voo do começo: a praça inteira do alto e a descida até os olhos. Qualquer tecla pula. |
| `look.ts` | 10 | Sensibilidade e eixo invertido valem sobre o movimento do mouse. 5 é o normal. |
| `loop.ts` | 62 | `alpha` vai de 0 a 1 entre o passo anterior e o atual, para suavizar o desenho. |
| `main.ts` | 208 | Atalhos de endereço: `?camera=mid`, `?water=2`, `?nolock`. Só em desenvolvimento. |
| `menu-pad.ts` | 37 | Liga o controle às telas abertas. No jogo (sem tela), quem lê o controle são as regras. |
| `pause.ts` | 18 | O jogo anda só quando não há nenhum motivo para parar. |
| `play-log.ts` | 59 | Só em desenvolvimento: quanto tempo se passou em cada atividade, andando, vendendo e comprando. |
| `quality.ts` | 83 | O que está nas opções: "auto" ou um nível. |
| `quick-shop.ts` | 85 | Liga o E aos cartões e as teclas 1 a 8, X e a rodinha à barra de ferramentas. |
| `region-travel.ts` | 46 | A ida de uma região a outra: a carga antes do portão e a troca atrás da cortina. |
| `samples.ts` | 50 | Uma amostra a cada 5 minutos de jogo, no armazenamento local. Nada sai do computador. |
| `screens.ts` | 72 | Para onde cada tela pode ir. O que não está aqui é proibido. |
| `session.ts` | 334 | O que o menu diz sobre a partida que encontrou. |
| `settings-store.ts` | 58 | Dado de fora entra como `unknown`: valor inválido volta ao padrão. |
| `stage-look.ts` | 178 | O palco acha o alvo pelo nome e um lugar para olhar para ele sem nada na frente. |
| `stage.ts` | 196 | O palco de provas (`?palco`, item F01): só em desenvolvimento, em `window.__palco`. O relógio do jogo fica parado e só anda quando o roteiro pede, para a foto sair… |
| `storage.ts` | 107 | Ainda sem validar: quem valida é o guardador de opções. |
| `throttle.ts` | 21 | Roda na hora e, se pedirem de novo cedo demais, uma vez depois do intervalo. |
| `used-models.ts` | 60 | Os modelos que o jogo carrega, num lugar só: a abertura os pede daqui, e a montagem da versão final leva só estes (F49). |

### `src/audio`: 15 arquivos, 969 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `ambience.ts` | 70 | O som do lugar: cidade, água e passos. Só escuta o estado. |
| `audio-engine.ts` | 201 | De 0 a 1. |
| `cart-sound.ts` | 25 | O carrinho rodando (lote 10): volume e tom seguem a velocidade; parou, some em 0,2 s. |
| `decode.ts` | 5 | Exporta `decode` |
| `fanfare-queue.ts` | 10 | A fila das fanfarras: a próxima começa quando a anterior acaba. |
| `life-reactions.ts` | 59 | Os sons dos lotes 9 e 10 que dependem do tipo do que aconteceu: conserto, brinquedo, festa. |
| `music-director.ts` | 24 | O que toca agora; `null` é descanso, só com o som da praça. |
| `music.ts` | 80 | Toca uma faixa por vez e passa de uma para outra no compasso, pelo relógio do áudio. |
| `nature.ts` | 129 | A praça começa abafada e quase vazia, e ganha um som a cada área limpa. |
| `reaction-map.ts` | 62 | Todo acontecimento do jogo tem o som previsto aqui: o TypeScript reclama se um |
| `sound-reactions.ts` | 188 | O evento de tirar a peça vem logo depois do de catar, no mesmo passo. |
| `steps.ts` | 57 | Qual passo soa debaixo do pé: água, lodo, terra, grama, madeira ou pedra. |
| `variation.ts` | 7 | Sorteia uma variação sem repetir a anterior. `roll` vai de 0 a 1. |
| `vendor.ts` | 37 | O vendedor da feira (lote 10): uma fala de vez em quando, vinda da barraca montada mais perto. |
| `voices.ts` | 15 | Com os canais lotados, quem sai: a voz de menor prioridade, a mais antiga primeiro. |

### `src/config`: 78 arquivos, 5824 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `achievements.ts` | 73 | Exporta `Condition`, `Achievement`, `ACHIEVEMENTS`, `AchievementCode` |
| `activity-tools.ts` | 30 | O que se pede de Força para cada ferramenta aparecer na mão. |
| `areas.ts` | 151 | As 8 áreas da praça: uma por material, na ordem em que o jogo as apresenta (a ordem de jogo é livre). As peças somam 10.000; só a posição de cada alvo é sorteada. Ver… |
| `balance-goals.ts` | 35 | As metas de ritmo do robô (decisão D1, F41). Ver docs/jogo.md. |
| `big-show.ts` | 76 | O que cada objeto grande da feira faz ao ser arrancado (F28, tópico 189). |
| `body-feel.ts` | 36 | Câmera e mão de quem anda (tópico 69). Tudo vale a 100% no balanço padrão da opção; em 0 nada se mexe. |
| `camera.ts` | 33 | Giro lento em volta da praça, no menu. |
| `coin-burst.ts` | 15 | As moedas que saltam de um objeto grande que guardava dinheiro (lote 10, tópico 189). |
| `curtain.ts` | 8 | A cortina da troca de região (lote 10, tópico 184): a placa azul da marca desce, cobre a tela, e sobe quando a região nova já foi desenhada uma vez. |
| `drain-view.ts` | 40 | O ralo liberado, o ralo abrindo e a água baixando (tópico 107). |
| `draw-distance.ts` | 22 | Quando e como cada alvo da praça é desenhado. Nenhum alvo some por distância: só muda o detalhe (modelo normal perto, leve longe). A distância do normal depende do… |
| `feel.ts` | 178 | Tempos, forças e quantidades dos efeitos da puxada. Em desenvolvimento, salvar este arquivo muda o jogo na hora, sem recarregar. |
| `finale.ts` | 68 | A cena do fim: arrancar o tampão, a água girar e a praça secar. |
| `floor-tools.ts` | 89 | A ferramenta de chão: cresce com o nível de Tamanho. A cabeça fica à frente da pessoa e apaga uma faixa da largura dela (tópicos 86 e 91). |
| `footprints.ts` | 78 | O que ocupa espaço na praça e onde o chão sobe. Medidas tiradas dos modelos (caixa de cada um, em metros, no eixo do próprio modelo); o giro e a posição vêm do mapa. |
| `gamepad.ts` | 32 | Controle de videogame (tópico 70). Botões do mapeamento padrão do navegador. |
| `hook-view.ts` | 43 | O gancho lançado (F03): a garra que voa, a corda e o que vem rolando. |
| `hud.ts` | 36 | Números das informações na tela. |
| `interactions.ts` | 106 | Onde a pessoa precisa estar para usar cada ponto. É o nó `stand` de cada modelo, já com a posição e o giro dele no mapa da praça; um teste confere. Ficam de frente… |
| `layers.ts` | 73 | Dano necessário para soltar uma peça. |
| `layout.ts` | 116 | O mapa da praça: peças do kit (docs/kit-modular.md) com posição e giro. O JSON é gerado por art/layout.py e entra aqui como dado de fora: é conferido antes de usar. |
| `lighting.ts` | 15 | Luz fixa do lote 1: fim de tarde com céu encoberto. O clima que muda é o tópico 33. |
| `look.ts` | 93 | O visual do céu e da luz. As cores que mudam com a partida ficam em weather.ts. |
| `loose.ts` | 32 | Catar e varrer os soltos. Ver "Áreas da praça" em docs/jogo.md. |
| `map-board.ts` | 11 | O desenho do mapa (F21, tópico 175): as cores da sujeira e o quanto de margem em volta. |
| `market-areas.ts` | 84 | As 6 áreas da feira (lote 10, tópico 186): cada uma tem um material principal e um segundo, e por isso pede duas ferramentas. Parte das regras de cada material vem da… |
| `market-cart.ts` | 28 | Números de movimento e de desenho do carrinho de mão (F26, tópico 187). |
| `market-life.ts` | 26 | A linha passa por trás das barracas, neste deslocamento em z, em metros. |
| `market-portal.ts` | 77 | Cenário de 6 m atrás de cada portão da praça (F24, tópico 185): paredes laterais, chão, fachada ao fundo e 3 peças da região, sem alterar o mapa gravado nem a colisão. |
| `materials.ts` | 122 | Como cada material se comporta na puxada. Só visual e som: o ritmo vem das regras. |
| `models.ts` | 381 | Registro de todos os modelos. O resto do código usa o nome, nunca o caminho. `lote3` é o kit modular da praça (docs/kit-modular.md). Cadastrar não é carregar: nenhum… |
| `music.ts` | 49 | 120 batidas por minuto. Todas as faixas usam o mesmo compasso. |
| `nature.ts` | 39 | O som da praça voltando à vida (`public/audio/ambient/LEIA.md`). Áreas na ordem de `AREAS`. |
| `novelty.ts` | 26 | Os primeiros 15 minutos (F23, tópico 177): as novidades, na ordem em que aparecem. Cada uma é anunciada por uma dica, nunca antes da hora dela nem perto demais da… |
| `park-areas.ts` | 55 | As 6 áreas do parque (lote 10, tópico 191): materiais do mapa `region-park.json`. O parque paga mais que a feira; o tópico 197 acerta os preços. |
| `park-life.ts` | 49 | A vida do parque que cresce com as plantas (lote 10, tópico 192): borboletas e passarinhos. |
| `pets.ts` | 54 | O cachorro Caramelo e o gato (F18, tópico 171). |
| `placement.ts` | 194 | Onde e como o lixo se espalha pela praça baixa. Os números da quantidade ficam em areas.ts. |
| `planting.ts` | 23 | O plantio no parque (F33, tópico 192). |
| `player.ts` | 54 | Folga entre o centro da pessoa e uma borda ou obstáculo. |
| `plaza-life.ts` | 81 | A praça viva (lote 9, tópicos 165, 167 e 176): jato da fonte, pipoca, poste aceso, luz da vitrine, papel colorido e bandeirinhas. Tudo desenhado de uma vez, sem… |
| `quality.ts` | 106 | Níveis de qualidade. Os três têm a mesma cara: mudam só a nitidez e a distância. |
| `rake-view.ts` | 41 | O monte de folhas que o rastelo arrasta (F02). |
| `rares.ts` | 65 | O mesmo nome do modelo: é o que fica no arquivo salvo. |
| `regions.ts` | 253 | As três regiões do jogo (lote 10, tópicos 182 e 183). Cada uma é um lugar separado, com o próprio mapa; só uma fica carregada. Região é dado: nenhum `if` com nome de… |
| `reopening-view.ts` | 108 | Os portões da praça (tópico 185): grade, cones e a abertura. |
| `repairs.ts` | 106 | Os 8 consertos da praça (lote 9, tópico 162): um por área, na ordem das áreas. |
| `request-card.ts` | 28 | O cartão e as marcas do pedido (F19, tópicos 172 a 174). |
| `requests.ts` | 224 | Os 10 chamados dos moradores (lote 9, tópico 173). Cada um é uma linha da tabela. |
| `residents-view.ts` | 78 | Como os moradores e os bichos aparecem na praça (lote 9, tópicos 169 e 171). |
| `residents.ts` | 159 | Os moradores (lote 9, tópico 162): quem são, quando chegam e por onde andam. |
| `revival-hud.ts` | 9 | Avisos e cartão de pedido do lote 9 (tópicos 167, 168, 172 a 174). |
| `revival.ts` | 92 | Quando uma área está quase limpa (tópico 75). Só o localizador por enquanto. |
| `samples.ts` | 6 | Amostras da partida guardadas só no computador da pessoa (tópico 141), para medir o ritmo. |
| `save.ts` | 10 | Sobe quando muda o sorteio do mapa ou as quantidades de alvos: um arquivo de outro mapa não |
| `selling.ts` | 15 | Vender segurando E na caçamba (lote 8, tópico 147; F08). |
| `settings.ts` | 89 | Opções do jogador: limites e padrões, como em docs/tecnico.md. |
| `shoppers.ts` | 24 | A gente da feira (F30, tópico 190): quem compra anda de barraca em barraca. |
| `shops.ts` | 135 | As 8 lojas da praça (lote 9, tópico 162): uma por área, na fachada mais perto dela. |
| `shovel-view.ts` | 34 | A pá na mão e o torrão (F04). |
| `sludge.ts` | 41 | O lodo que cobre a praça: uma grade em que 255 é sujo e 0 é limpo. Os números vêm do protótipo (art/prototipo-lodo) e do tópico 84 do roadmap. |
| `sounds.ts` | 286 | Com os canais lotados, o menor cede o lugar: prêmio, venda, puxada, ambiente. |
| `stall-build.ts` | 31 | A montagem da barraca em etapas (F27, tópico 188). Alturas em metros, a contar do chão. |
| `streak.ts` | 9 | "Sem parar" (lote 8, tópico 156): limpar lodo sem intervalo faz o dinheiro render mais. |
| `swing-view.ts` | 72 | O machado e a marreta na mão, e a peça que eles quebram (F05). |
| `targets.ts` | 87 | O que muda de um tipo de alvo para outro. Os números da área (resistência, valor da peça) valem para o monte; cada tipo os multiplica. Ver a tabela em docs/jogo.md. |
| `timing.ts` | 5 | Passo fixo das regras: 60 por segundo. |
| `tool-feel.ts` | 185 | O que se vê na mão: as ferramentas do jogo e a vassoura, que só aparece ao esfregar. |
| `tool-milestones.ts` | 136 | O jeito novo de usar de cada ferramenta nos níveis 5, 10, 15 e 20 (tópicos 155 e 195). |
| `toolbar.ts` | 21 | Os espaços da barra, na ordem: a tecla de cada um e o ícone da versão básica. |
| `tools.ts` | 195 | A ferramenta muda conforme o nível de Força. Em ordem crescente. |
| `toy-motion.ts` | 43 | Como se anda em cada brinquedo do parque (F34, tópico 193). Posições nas medidas do modelo: x de lado, y do chão para cima, z para a frente. |
| `toys.ts` | 68 | Os brinquedos do parque (lote 10, tópico 193): E perto de um deles já montado o usa. |
| `upgrades.ts` | 49 | As 4 melhorias. O efeito é composto a cada nível: valor × (1 + effectPerLevel) ^ nível. O preço do próximo nível é baseCost × costGrowth ^ nível atual. |
| `visitors.ts` | 55 | Quem se senta no parque (F35, tópico 194). Os lugares saem das mesas e do coreto do mapa. |
| `watering.ts` | 19 | Regar a muda recém-plantada com a mangueira (lote 10, tópico 192). |
| `weather.ts` | 99 | Os 4 momentos do clima (docs/tecnico.md, "Luz e clima"). `at` é o progresso pelo total de peças: as camadas 1 e 2 acabam em 0,05 e a 5 em 0,38. |
| `world.ts` | 10 | O desenho persegue a altura das regras sem passar desta velocidade. |

### `src/input`: 8 arquivos, 349 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `bindings.ts` | 22 | Exporta `Binding`, `DEFAULT_BINDINGS` |
| `device.ts` | 29 | O que a pessoa usou por último: teclado e mouse, ou controle. Fica marcado na raiz da página, e o CSS troca as teclas desenhadas. |
| `gamepad.ts` | 95 | Os números do controle: vêm de `config/gamepad.ts`, entregues por quem liga a entrada. |
| `input-manager.ts` | 71 | Solta tudo, ao perder o foco ou o mouse preso. |
| `input-state.ts` | 42 | O que a pessoa quer fazer, sem dizer de qual aparelho veio. |
| `keyboard-mouse.ts` | 21 | Liga o teclado e o mouse ao gerenciador. `isActive` diz se o jogo está com o mouse. |
| `menu-pad.ts` | 40 | O controle nas telas: o direcional (ou o analógico) anda, A confirma, B volta, LB e RB trocam de aba. |
| `pointer-lock.ts` | 29 | O navegador só prende o mouse depois de um clique. |

### `src/locales`: 2 arquivos, 613 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `index.ts` | 8 | Troca cada `{nome}` do texto pelo valor correspondente. |
| `pt-BR.ts` | 605 | Exporta `ptBR` |

### `src/platform`: 5 arquivos, 405 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `migrations.ts` | 79 | Cada entrada converte os dados da versão `n` para a `n + 1`. |
| `platform.ts` | 28 | O que toda plataforma oferece. Assíncrono mesmo no navegador, por causa do PC e do Android. |
| `save-game.ts` | 58 | `changed`: veio de uma versão anterior e foi convertida agora. |
| `save-schema.ts` | 218 | Limites que vêm dos números do jogo; quem chama é que os conhece. |
| `web.ts` | 22 | `prefix`: outra gaveta, para uma partida de desenvolvimento não tocar na da pessoa. |

### `src/render`: 128 arquivos, 12083 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `adaptive-resolution.ts` | 63 | Decide a escala da resolução pelos tempos de quadro. |
| `ambient-life.ts` | 292 | A praça voltando à vida: flores e luminárias por área; pássaros, fonte e borboletas pelo total. Tudo sai do estado: um jogo salvo abre já com o que ele tinha. |
| `area-revival.ts` | 101 | Localizador: nas áreas com poucas peças, cada alvo que falta ganha um feixe fino de luz, visível |
| `auto-quality.ts` | 55 | No modo automático a primeira medida é curta; depois vale a lenta e longa. |
| `baked-light.ts` | 80 | [onde começa, quantos bytes] de cada malha, na ordem em que o modelo é percorrido. |
| `batch-parts.ts` | 67 | Peças iguais que se mexem cada uma por si (as tábuas das 8 lojas): desenhadas numa chamada só. Quem anima continua mexendo na peça de sempre; aqui só se copia onde… |
| `before-after.ts` | 55 | Antes e depois: a praça desenhada duas vezes do ponto do começo, com todo o lodo e sem nenhum. Não guarda foto em lugar nenhum: desenha na hora de mostrar o resultado. |
| `big-extras.ts` | 204 | Notas do piano, bolas da sinuca e papéis do arquivo (F28). Cada um é uma instância só, criada na carga; nada nasce no meio da partida. |
| `big-object-view.ts` | 156 | Em qual terço está o progresso: 0, 1 ou 2. |
| `big-wait.ts` | 36 | O que o objeto grande faz no lugar antes de voar: a betoneira gira, o barco arrasta, a piscina murcha (F28 e F29). |
| `breakable.ts` | 210 | Uma peça que se vê quebrar (F05): inteira, com riscos, e depois em pedaços que caem. |
| `camera-rig.ts` | 79 | Câmera nos olhos, entre o passo anterior e o atual. Sem balanço. |
| `camera-shake.ts` | 30 | Tremor leve ao arrancar peças. Aplicar depois de posicionar a câmera. |
| `cart-view.ts` | 93 | O carrinho da feira (F26, tópico 187): `wheelbarrow` com as alças viradas para a pessoa, carga visível em 4 alturas distintas e caçamba que vira sobre a roda ao… |
| `coin-burst.ts` | 63 | Moedas que saltam e caem num ponto: uma conta só, sem guardar nada por moeda. |
| `crack-view.ts` | 64 | A rachadura da marreta 20: corre pelo chão a partir da batida e some. |
| `crowd.ts` | 140 | A gente da cidade desenhada por instâncias: cada parte de cada modelo sai numa chamada só (F17). |
| `debug-overlay.ts` | 26 | Medidor de quadros, chamadas de desenho e triângulos. Só em desenvolvimento. |
| `detail-texture.ts` | 111 | Lado da grade de sorteios. As frequências abaixo cabem nela, e a imagem se repete sem emenda. |
| `dirt-view.ts` | 38 | O tamanho da mancha: encolhe das bordas para o centro, até `minScale`, enquanto sai. |
| `drain-view.ts` | 221 | O ralo: a luz que chama quando ele libera, a grade que sai, o redemoinho e a água descendo. |
| `dumpster-lid.ts` | 108 | A tampa da caçamba, que bate no fim da venda (F08). O modelo não tem tampa: ela é montada aqui com a cor e o material dele. |
| `dumpster-view.ts` | 64 | Uma caçamba: treme com o que cai, o visor conta o dinheiro da venda e a tampa bate no fim. |
| `effects/confetti.ts` | 65 | Papel caindo sobre a praça. A queda é uma conta: nada é guardado por pedaço. |
| `effects/continuous.ts` | 57 | O que as ferramentas de efeito contínuo mostram enquanto o botão está segurado. |
| `effects/fireworks.ts` | 73 | O ângulo de ouro espalha as fagulhas sem sorteio. |
| `effects/suction-stream.ts` | 61 | Ponto da espiral: abre longe do bocal e fecha ao entrar. |
| `effects/water-jet.ts` | 70 | `widthMeters`: a largura na ponta; 0 é o jato fino de sempre. |
| `effects/whirlpool.ts` | 31 | Força do redemoinho, de 0 a 1: começa e termina aos poucos. |
| `finale-view.ts` | 68 | Para onde o pedaço se abre e voa. |
| `flying-pieces.ts` | 126 | De 0 a 1; 1 é livre. |
| `gesture-views.ts` | 42 | O que cada gesto de ferramenta mostra fora da mão: as folhas do rastelo, a corda do gancho, |
| `glow.ts` | 12 | "Reduzir brilhos": a cena guarda quanto sobra de cada brilho, e quem pisca pergunta. |
| `gpu-info.ts` | 28 | Nome da placa que o navegador está usando de verdade, ou null se ele não diz. |
| `hand-tool.ts` | 47 | O modelo de cada ferramenta na mão. O Escovão é desenhado pela ferramenta de chão (cabeça no |
| `hook-pair.ts` | 42 | Gancho 20: a segunda corda, até o outro objeto grande preso, com a garra dela. |
| `hook-view.ts` | 133 | O gancho fora da mão: a garra voa até o alvo, a corda pende ou estica, e depois tudo volta. |
| `impacts.ts` | 76 | O que a praça faz em resposta: o caminhão, o tranco e a marca dos montes. |
| `instance-pool.ts` | 205 | Camada de desenho: o que é pequeno fica fora do reflexo da água. |
| `layer-assets.ts` | 63 | Os lixos de cada camada em jogo. Todos carregam na abertura, para a troca não engasgar. |
| `layout-view.ts` | 208 | No nível Leve o bloco se parte em quem faz sombra (prédio e árvore) e o resto, e nada dele |
| `light-shader.ts` | 250 | Números da paleta que o detalhe usa (art/palette.json). |
| `lights.ts` | 35 | Só o sol faz sombra. |
| `market-life.ts` | 110 | Uma caixa ou a balança ao lado da barraca, escondida até ela ficar pronta. |
| `market-stalls.ts` | 139 | As barracas da feira (tópico 188): um retângulo pintado no chão onde falta montar; montada, ela cresce de baixo para cima. Fica no grupo da região, que se solta ao… |
| `model-loader.ts` | 149 | O único lugar que junta a pasta do nível de qualidade com o caminho do modelo. |
| `noise.ts` | 42 | O mesmo sorteio por célula que o shader faz (`h21`), com a precisão da placa de vídeo. |
| `open-shop-view.ts` | 89 | A loja aberta (F15): a vitrine acesa, o morador na porta e o saquinho quando o aluguel está cheio. |
| `palette.ts` | 105 | Vento, molhado e luz do sol nas superfícies. |
| `park-kids.ts` | 78 | Uma criança em cada brinquedo montado, mexendo junto com ele, quando o parque está meio limpo. |
| `park-life.ts` | 120 | Borboletas e passarinhos que aparecem à medida que as plantas do parque crescem. |
| `park-ride.ts` | 15 | A câmera dentro do balanço, da gangorra e do escorregador (F34). |
| `particles.ts` | 93 | Ângulo de partida do grão, para não saírem todos iguais. |
| `perf-recorder.ts` | 57 | Média dos 1% piores quadros: é onde a travadinha aparece. |
| `person-moves.ts` | 62 | Os movimentos de uma pessoa, feitos por conta: andar, respirar, olhar, acenar, comemorar e sentar. |
| `pets-view.ts` | 121 | O cachorro e o gato na tela (F18): andar, sentar, dormir, apontar e o carinho. |
| `pile-feel.ts` | 77 | O que se vê do monte neste quadro: o tamanho suavizado e o quanto ele se inclina. |
| `pile-marks.ts` | 98 | Onde havia um monte fica uma marca escura de borda no lodo, até aquele chão ser limpo. |
| `plant-build.ts` | 100 | A muda crescendo: o corte sobe (o tronco aparece antes da copa), passa um pouco do tamanho e volta, e caem umas folhinhas. |
| `player-feel.ts` | 150 | Quanto a mão se afasta do lugar de sempre, em metros, no espaço dos olhos. |
| `plaza-life.ts` | 317 | Estas peças só existem na praça. |
| `plaza-scenes.ts` | 120 | Mais vida da praça (lote 9, tópico 165): o café, o cheiro da pipoca, a árvore e o carro. |
| `portal-view.ts` | 162 | Os dois portões da praça (F24, tópico 185): esconde o prédio atrás de cada grade sem mexer no mapa gravado, monta a entrada de 6 m com paredes, chão, fachada ao fundo… |
| `pull-effects.ts` | 211 | O estouro sai da altura do meio do monte. |
| `quality-manager.ts` | 13 | Qual nível usar: o que a pessoa escolheu, ou, no automático, pelo nome da placa. |
| `rake-heap.ts` | 200 | As folhas presas no rastelo: um volume que cresce e até 24 folhas por cima, que ao soltar rodopiam para a mochila. |
| `rare-view.ts` | 166 | Segundos de voo, ou null enquanto espera na pilha. |
| `region-host.ts` | 45 | Quem mostra a região em que a pessoa está (lote 10, tópico 184): a praça fica escondida enquanto se está fora, e a região de fora se monta ao entrar e se solta ao sair. |
| `region-view.ts` | 69 | O desenho de uma região fora da praça (lote 10, tópico 184): monta o mapa dela por inteiro e se solta por inteiro. Modelos e materiais comuns ficam no carregador,… |
| `renderer.ts` | 45 | Quantos pixels desenhar por ponto da tela, sem passar do limite total. |
| `rent-view.ts` | 74 | O aluguel que se vê (F15): moedas voam em arco da porta da loja até o contador de dinheiro. |
| `reopening-view.ts` | 236 | Estas peças só existem na praça. |
| `request-marks.ts` | 98 | As marcas do pedido no mundo (F19): o "!" sobre quem pede e o contorno pontilhado no chão. |
| `request-tomatoes.ts` | 34 | Os tomates soltos do pedido do Seu Jorge: a mesma esfera do caixote, numa instância só. |
| `residents-view.ts` | 101 | Os modelos de gente e de bicho, para a carga da abertura. |
| `revival-uniforms.ts` | 6 | Quanto cada área já voltou à vida, de 0 a 1: as copas das árvores leem isto. |
| `rolling-pieces.ts` | 115 | Pneu e metal puxados pelo gancho: saem do monte um atrás do outro e vêm rolando até a pessoa. |
| `rope.ts` | 65 | Um cordão fino por uma linha de pontos. A malha nasce uma vez; só as posições mudam. |
| `sale-display.ts` | 47 | Visor da coleta: um número desenhado numa textura pequena. |
| `sale-flight.ts` | 120 | O lixo que sai da mochila em arco e cai na caçamba enquanto se segura E (F08). |
| `sales-view.ts` | 87 | A venda que se vê (F08): a caçamba mais próxima recebe o lixo que sai da mochila. |
| `scene-parts.ts` | 168 | Tudo dos raros: os da pilha e os da prateleira. |
| `scene.ts` | 359 | Lê o estado e acerta o que se move. `waterOverride` é o atalho de desenvolvimento. |
| `scoreboard.ts` | 76 | O placar no alto do prédio do norte, visível da praça toda. |
| `shelf-view.ts` | 127 | Os materiais originais, para quando o raro for achado. |
| `shop-door-view.ts` | 115 | A porta fechada de uma loja (F14): as tábuas que soltam, giram e caem, o cartaz que voa, a lama que escorre e a porta de aço que sobe. |
| `shovel-view.ts` | 132 | A pá: mergulha, sobe com o torrão crescendo e joga por cima do ombro. |
| `sky-image.ts` | 111 | O que, ao mudar, pede uma imagem nova. |
| `sky.ts` | 152 | O que o clima muda no céu a cada momento. |
| `skyline.ts` | 93 | Sorteio com semente fixa: a cidade ao longe é a mesma em toda partida. |
| `slots.ts` | 19 | Exporta `Slot`, `getSlots` |
| `sludge-view.ts` | 132 | O lodo no desenho: a grade das regras vira uma imagem que o chão e a água leem. |
| `stall-build.ts` | 98 | Uma barraca sendo montada: o corte horizontal que sobe, o esticão da lona e a mercadoria caindo. Cada barraca tem a sua cópia do material, com o plano de corte desde… |
| `static-object.ts` | 18 | Objeto parado: calcula as matrizes uma vez e não recalcula a cada quadro. |
| `surface-material.ts` | 92 | Segundos para o vento e altura da água para o molhado. |
| `swing-view.ts` | 185 | O machado e a marreta: o golpe na mão e a peça que racha, tomba e quebra na frente do monte. |
| `taken-pieces.ts` | 55 | As peças que saíram do alvo a caminho da mochila: voando ou, no gancho, rolando pelo chão. |
| `target-place.ts` | 152 | A sujeira em pé: o decalque deitado, erguido. |
| `target-pools.ts` | 132 | Os tipos que têm versão normal e leve. Sujeira e ralo ficam sempre na versão do nível. |
| `targets-host.ts` | 31 | Os alvos da região em que a pessoa está: ao trocar de região a reserva é refeita, porque cada região tem a lista dela (lote 10, tópico 186). |
| `targets-view.ts` | 239 | `waterMeters`: a altura da água sobre o piso, para as boias e o corte do fundo. |
| `tone.ts` | 40 | O tom e a cor saem no próprio material, sem passar a tela de novo: o mesmo ACES de antes, com a |
| `tool-view.ts` | 156 | Nulo: a mão fica sem nada (o Escovão tem desenho próprio). |
| `tools/blower.ts` | 6 | O soprador só dá um tranco curto para trás. |
| `tools/broom.ts` | 8 | Esfregar: vai para a frente e volta, com o cabo balançando junto. |
| `tools/edge-foam.ts` | 65 | A espuma nas bordas da faixa do Escovão, do nível 15 em diante: ela é o quanto a faixa cresceu. |
| `tools/floor-head.ts` | 58 | A ferramenta de cada nível: a cabeça (alargada só na largura) e o cabo, tirados do modelo. |
| `tools/floor-tool.ts` | 150 | A ferramenta de chão: cabeça no chão, cabo até o canto inferior direito da tela e respingos. |
| `tools/grabber.ts` | 8 | Estica e fecha a garra. |
| `tools/hand.ts` | 8 | Avança, agarra e volta. |
| `tools/hook-parts.ts` | 38 | Fica só com os triângulos de um lado da altura de corte; os pontos são os mesmos do original. |
| `tools/hook.ts` | 27 | Quanto o gancho vem para trás da posição de parada. |
| `tools/hose.ts` | 8 | A mangueira dá um tranco curto para trás a cada leva. |
| `tools/level-ring.ts` | 99 | O anel no cabo: uma cinta da cor do último marco que a ferramenta passou (5, 10, 15 e 20). |
| `tools/pry.ts` | 9 | Enfia a ponta e faz força para o lado, vai e volta: o pé de cabra na porta. |
| `tools/rake.ts` | 7 | Estende e puxa para trás, juntando. |
| `tools/shovel.ts` | 8 | Enfia por baixo e levanta: desce na ida e sobe na volta. |
| `tools/spray.ts` | 53 | Gotas reaproveitadas: acabou, a mais antiga volta. |
| `tools/suction.ts` | 8 | O bocal avança e sacode quando engole. |
| `tools/swing.ts` | 26 | Levanta devagar, bate com tudo e volta: o machado e a marreta. |
| `tools/tool-behavior.ts` | 91 | Quanto de cada movimento, num momento da puxada. -1 a 1. |
| `tools/tool-lag.ts` | 30 | O peso da ferramenta: ela chega atrasada na curva, inclina e, no lodo grosso, se arrasta. |
| `townsfolk.ts` | 171 | Quem anda pela cidade: chega pelo canto da rua, olha, acena, comemora e senta. |
| `toy-ride.ts` | 72 | O passeio de câmera nos brinquedos e assentos: balança, desce, sobe e volta, ou fica sentado. |
| `warm-up.ts` | 20 | Desenha uma vez tudo, inclusive o que ainda está escondido, atrás da tela de |
| `water-reflection.ts` | 124 | Leva um ponto do mundo até a posição dele na imagem do reflexo. |
| `water-view.ts` | 209 | Cor da água, para o clima mudar. |
| `weather.ts` | 114 | Mistura os dois momentos vizinhos. As cores do three já são lineares. |

### `src/sim`: 81 arquivos, 8376 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `achievements.ts` | 139 | Que acontecimento pode cumprir cada tipo de conquista. |
| `actions.ts` | 30 | `use` presente num passo significa botão segurado. |
| `aim-target.ts` | 170 | Os alvos que se miram e puxam. |
| `area-done.ts` | 29 | Quando uma área está pronta: sem alvo, sem raro esperando e com o lodo dela limpo. Ela apaga o resto do lodo de uma vez, e a partida pronta solta o final. |
| `area-lock.ts` | 25 | O concreto da praça espera (D8): montes e objetos grandes dele só saem com 4 áreas limpas. |
| `areas.ts` | 56 | Peças que faltam, pelo peso de cada tipo. |
| `backpack.ts` | 17 | Exporta `getBackpackCount`, `getFreeSpace`, `addToBackpack` |
| `big-objects.ts` | 62 | Dano total que solta o objeto: a resistência de cada peça, para todas as peças. |
| `big-swap.ts` | 23 | Na praça nenhum objeto grande aparece três vezes (F29, tópico 189). A troca é feita depois do sorteio, sem gastar sorteio nenhum: as posições ficam as mesmas. Só… |
| `cans.ts` | 50 | As latinhas da máquina de bebida (F28): soltos guardados no fim da lista, já contados como catados, que voltam ao chão quando a máquina sai. |
| `cart.ts` | 219 | O carrinho da feira (F26, tópico 187): empurrado, vira com atraso de 0,15 s, desce rampa 15% mais rápido, não sobe escada nem mureta, puxa o lixo parado a 6 m e volta… |
| `drains.ts` | 39 | O ralo da área, que é sempre um só. |
| `events.ts` | 94 | `toBackpack: false` quando paga na hora (grande, sujeira, ralo): nada voa para a mochila. |
| `finale.ts` | 96 | No tampão, o quanto já foi puxado; escoando, há quanto tempo. |
| `floor-tool.ts` | 209 | Segurar e andar: a cabeça da ferramenta vai à frente da pessoa e apaga o lodo por onde passa. |
| `gestures.ts` | 134 | O que cada gesto guarda entre um passo e outro. |
| `ground.ts` | 88 | Altura do chão no ponto, ou null onde não dá para pisar (rua, vazio, fora do mapa). |
| `hands.ts` | 79 | Catar o solto do chão: as mãos vazias e o pegador. |
| `hints.ts` | 119 | O que cada tipo de alvo ensina na primeira vez que se usa. |
| `hook.ts` | 114 | O gancho (F03): o clique o lança, ele prende no alvo e puxa pela corda enquanto se segura. |
| `interactions.ts` | 23 | Um conserto pronto, ao alcance e mais perto que a estação, fica com o E (F39). |
| `jet.ts` | 147 | O jato da mangueira (F06): lava o monte, empurra o que é leve e abre um risco no lodo. |
| `jump.ts` | 55 | Pula a partida para um ponto qualquer, pelas próprias regras. Só o modo de desenvolvimento importa este arquivo (app/dev-jump), então ele não entra na versão final. |
| `milestones.ts` | 36 | O que o nível da ferramenta muda no jeito de usar (config/tool-milestones). |
| `motion.ts` | 207 | O que o corpo está fazendo além de onde está: velocidade, pulo, deslize. Não é salvo. |
| `novelty-prices.ts` | 6 | Quanto custam as duas primeiras compras que viram novidade. |
| `novelty.ts` | 56 | A fila das novidades: uma de cada vez, na ordem da tabela, com folga entre elas (tópico 177). |
| `obstacles.ts` | 96 | A pessoa, no ponto, encostaria em algum obstáculo? |
| `park-goals.ts` | 57 | Os pedidos do parque (F35): a árvore, os móveis e o escorregador. |
| `perks.ts` | 29 | A loja que dá a vantagem está aberta? |
| `pets.ts` | 235 | Onde estão o cachorro e o gato e o que fazem (F18). Não são salvos: voltam sozinhos. |
| `pick-up.ts` | 50 | Os soltos que saem juntos: o mirado e, se ele está num punhado, todo o punhado. |
| `placement-spots.ts` | 126 | Só a sujeira em pé. |
| `placement.ts` | 332 | O modelo de uma tabela por material: o principal, ou o segundo em parte dos casos. |
| `player.ts` | 85 | 0 olha para -Z; positivo gira para a esquerda. |
| `progress.ts` | 34 | Quantos lixos ainda faltam na partida inteira, somando as áreas. |
| `push.ts` | 25 | Com a mochila cheia, a ferramenta empurra os soltos para a frente, num rolo pequeno. |
| `rake.ts` | 186 | O rastelo (F02): segurar gruda as folhas nele, soltar manda todas para a mochila de uma vez. |
| `random.ts` | 10 | Número de 0 a 1 que só depende da semente e da posição na sequência (mulberry32). |
| `rare-hint.ts` | 53 | De -1 (à esquerda) a 1 (à direita) de quem olha. |
| `rares.ts` | 159 | Os raros de uma área, na ordem da prateleira. |
| `region-coins.ts` | 138 | Uma moeda antiga (`rares/old-coin`) escondida por área na feira e no parque (F25, tópico 186). Paga 90 segundos de ganho na hora e não entra nos 24 raros da… |
| `region-data.ts` | 177 | Os dados de cada região (lote 10, tópico 184): o que as regras leem pela região do estado, em vez de constantes da praça. A praça recebe exatamente os valores de… |
| `regions.ts` | 230 | As regiões nas regras (lote 10, tópico 182): em que região a pessoa está e quando as outras abrem. Por enquanto só a praça existe como lugar jogável; as outras duas… |
| `repairs.ts` | 133 | Sem lodo nem monte no raio em volta do ponto. |
| `request-goals.ts` | 205 | O que cada chamado exige para poder ser oferecido, e o lugar ou o alvo que ele marca (tópico 172: só se pede o que dá para fazer agora, com a ferramenta que a pessoa… |
| `requests.ts` | 194 | Os moradores na praça, na ordem em que chegaram. |
| `residents.ts` | 134 | Na roda da festa: vai direto para o lugar, sem vir andando. |
| `revival-hint.ts` | 62 | O que mostrar na mira: conserto, porta de loja ou pedido de morador ao alcance. |
| `revival-step.ts` | 104 | Para o que o E segurado serve agora: conserto, porta de loja ou nada. |
| `revival.ts` | 99 | O estado do lote 9: consertos, lojas, chamados e moradores (tópico 162). |
| `run-summary.ts` | 140 | Viagens à coleta que venderam alguma coisa. |
| `selling.ts` | 169 | O que uma peça da área paga aqui: o preço do material, mais caro na feira, com a vantagem das |
| `shoppers.ts` | 91 | Onde está quem faz compras, atende ou corre na feira. Só depende do relógio e das barracas. |
| `shops.ts` | 88 | O ponto em frente à porta, do lado da praça. |
| `shovel.ts` | 86 | A pá: segurar enche, soltar joga. Do nível 15 em diante, cheia, ela arremessa direto na caçamba. |
| `slide.ts` | 25 | Deslizar por cima de soltos cata os que couberem na mochila, sem precisar mirar. |
| `sludge-code.ts` | 45 | O lodo no arquivo: poucos níveis por casa, comprimidos por repetição. |
| `sludge-map.ts` | 37 | O que na grade do lodo conta para o placar: só o chão em que a pessoa consegue ficar. |
| `sludge.ts` | 260 | Regras do lodo: passar a ferramenta apaga a grade; o que está embaixo de monte, objeto grande e mancha fica protegido até aquilo sair. |
| `snapshot.ts` | 183 | O que falta de cada alvo: peças, o dano da peça da vez e, no monte lavado, o quanto. |
| `stalls.ts` | 34 | As barracas da feira (tópico 188): cada uma montada ajuda em algo, em qualquer região. |
| `state.ts` | 195 | Coisas que a pessoa já fez pela primeira vez, para as dicas não voltarem. |
| `stats.ts` | 51 | Raio de catar, em metros. |
| `step.ts` | 205 | Com a água acima de 20 cm sobre o chão, a pessoa anda 8% mais devagar. |
| `swing.ts` | 70 | Machado e marreta (F05): o golpe tem tempo de subir e de descer, e só tira quando encosta. |
| `target-grid.ts` | 69 | Junta em `out` os alvos das casas em volta do ponto, até onde o alcance pedir. Enquanto os alvos não mudam de lugar a grade vale; quem os mover refaz com `invalidate`. |
| `targets.ts` | 253 | Posição na lista, que não muda na partida. |
| `tomatoes.ts` | 22 | Catar os tomates que rolaram (F31). Os já catados ficam marcados em bits, e vão no salvamento. |
| `tool-collect.ts` | 56 | O que a cabeça da ferramenta encontra no caminho: o solto vai para a mochila e a mancha sai. |
| `tool-rules.ts` | 89 | As ferramentas que a pessoa tem e a que está na mão (ou nenhuma). |
| `toy-motion.ts` | 85 | O caminho de cada brinquedo: a mesma conta serve para a câmera, para o Léo e para as crianças. |
| `toys.ts` | 176 | O brinquedo em que a pessoa está agora. |
| `upgrades.ts` | 45 | Preço para sair de `level` e chegar ao seguinte. |
| `upper.ts` | 118 | O que só os níveis altos fazem sozinhos: o abalo e a rachadura da marreta, o segundo objeto do gancho e o monte de garrafas que o pegador esvazia. |
| `use-target.ts` | 22 | Cada tipo de alvo tem a sua regra de uso. |
| `use.ts` | 273 | Ponte para o resto do jogo, que ainda fala em camadas: cada acontecimento dos alvos vira o |
| `visitors.ts` | 56 | Onde está quem senta ou corre no parque. |
| `washing.ts` | 37 | Dano total que apaga a sujeira: a resistência de cada peça, para todas as peças. |
| `water.ts` | 62 | Altura da água depois de tantas camadas limpas. A última deixa um resto para o final. |
| `watering.ts` | 59 | Quando cada muda foi plantada (segundos de partida), pelo índice do conserto. |

### `src/ui`: 71 arquivos, 6934 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `components/upgrade-card-model.ts` | 77 | O nome da ferramenta, só no Tamanho. |
| `components/upgrade-card.ts` | 66 | O cartão rápido (E), que se compra sem parar de limpar. |
| `format.ts` | 45 | Corta em uma casa, sem nunca mostrar mais do que se tem. |
| `hud/achievement-toast.ts` | 70 | Os achados no alto à direita: raro e conquista, até dois de cada vez. |
| `hud/area-bar.ts` | 57 | A barra presa embaixo da placa: desce ao entrar numa área e sobe ao sair. Espera meio segundo |
| `hud/backpack.ts` | 37 | A mochila, embaixo à esquerda. Aparece na primeira peça recolhida. |
| `hud/compass-arrow.ts` | 53 | Onde está a caçamba mais perto: a distância e o ângulo (positivo à esquerda). |
| `hud/counter.ts` | 59 | As quedas grandes: somam no mesmo texto enquanto ele está na tela. |
| `hud/crosshair.ts` | 95 | A mira muda de forma: ponto, anel da força, mochila cheia ou cadeado. |
| `hud/curtain.ts` | 34 | Desce, avisa que está coberta, espera um instante e sobe. |
| `hud/dom.ts` | 21 | Só escreve no HTML quando o texto muda: escrever a cada quadro custa caro. |
| `hud/hints.ts` | 71 | Embaixo, no centro: uma dica por vez, com a tecla desenhada. |
| `hud/hud.ts` | 114 | A cortina da troca de região. |
| `hud/key.ts` | 16 | A tecla desenhada: a do teclado e, ao lado, a do controle. O CSS mostra uma das duas. |
| `hud/milestone.ts` | 80 | Uma fila só para as faixas: área limpa e os quartos da praça, uma de cada vez. |
| `hud/money.ts` | 30 | Venda ou raro: o "+$" ao lado, somando o que vier enquanto está na tela. |
| `hud/next-upgrade.ts` | 62 | As quatro melhorias sempre à vista, com a tecla: a que dá para comprar acende. |
| `hud/pocket.ts` | 40 | O canto de cima à direita: o dinheiro em cima das quatro melhorias. |
| `hud/portrait.ts` | 7 | O retrato do morador no cartão: um rosto desenhado por código, com as cores dele. |
| `hud/quality-notice.ts` | 42 | O aviso único do jogo (art/design/telas/Avisos.html): título, uma frase e um ou dois botões. |
| `hud/quick-shop.ts` | 52 | Os cartões que abrem com E em qualquer lugar, por cima do jogo e sem pausar. Teclas 1 a 4. |
| `hud/region-photo.ts` | 29 | O antes e depois da região limpa, embaixo da faixa com o nome dela, por alguns segundos. |
| `hud/request-arrow.ts` | 51 | A seta do chamado (lote 9, tópicos 172 e 173): na borda da tela, aponta para onde o pedido aceito pede ajuda, quando esse lugar está fora da vista. |
| `hud/request-card.ts` | 108 | O cartão do pedido (F19): a fala de perto, o aviso pequeno depois de aceito e o verde do final. |
| `hud/revival-hud.ts` | 121 | O aviso que cada evento do lote 9 mostra, se mostrar algum. |
| `hud/sale-toast.ts` | 29 | O total da venda, acima da mira: "+$257" e, com a carga cheia, o quanto veio a mais. |
| `hud/shovel-gauge.ts` | 39 | Ao lado da mira: a barrinha da pá, com a faixa clara onde vale soltar. |
| `hud/target-label.ts` | 204 | A tecla desenhada; sem ela, é um aviso. |
| `hud/toolbar.ts` | 72 | O estado do espaço: na mão, pede (o alvo mirado precisa dela), tem ou falta comprar. |
| `screens/click-to-play.ts` | 33 | Só aparece quando o navegador não deixa prender o mouse sozinho (art/design/telas/Clique.html). |
| `screens/confirm.ts` | 41 | "Começar do zero?" (art/design/telas/NovaFaxina.html). |
| `screens/credits.ts` | 43 | Quem fez e com o quê (art/design/telas/Creditos.html). |
| `screens/help.ts` | 130 | Como jogar: quatro páginas com quatro passos cada, e os botões (art/design/telas/Ajuda.html). |
| `screens/loading.ts` | 72 | O rodo atravessa a foto da praça conforme o carregamento anda (art/design/telas/Carregando.html). |
| `screens/map-board.ts` | 163 | O desenho da região no mapa: a sujeira que falta, as lojas, os consertos, quem pede e onde se está. Passar o mouse (ou o foco) numa loja diz o que falta e a vantagem… |
| `screens/menu-wipe.ts` | 119 | A praça suja por cima da limpa: o mouse passa o rodo e apaga (conta de telas/Main.html). |
| `screens/menu.ts` | 115 | O menu por cima da praça que se limpa (art/design/telas/Main.html e MenuPrimeira.html). |
| `screens/options.ts` | 143 | As opções em cinco abas (art/design/telas/Opcoes.html). |
| `screens/panel.ts` | 67 | Andar pelas telas sem mouse: o que está aberto, o foco, as abas e as barras. |
| `screens/pause.ts` | 93 | A pausa: placas à esquerda e o cartão da praça à direita (art/design/telas/Pausa.html). |
| `screens/plaza-map.ts` | 90 | O mapa da cidade (tópico 185, art/design/telas/Mapa.html): as três regiões, onde se está e como ir. "Ir para lá" vale de qualquer lugar; a região fechada diz o que… |
| `screens/progress.ts` | 182 | Uma tela só, com três abas (art/design/telas/Progresso.html). |
| `screens/result.ts` | 136 | Cidade limpa: o antes e depois de cada região e os números (art/design/telas/Final.html). |
| `screens/shop-detail.ts` | 68 | O lado direito da barraca: o escolhido, grande, com o antes e o depois e o botão de comprar. |
| `screens/shop-items.ts` | 154 | O que a barraca vende: as 8 ferramentas e as 3 melhorias da pessoa, com o número de agora e o do nível seguinte. A conta é toda das regras; aqui ela só vira texto. |
| `screens/shop.ts` | 139 | A barraca (art/design/telas/Barraca.html): à esquerda o que há, à direita o escolhido. |
| `screens/title.ts` | 47 | A abertura: qualquer tecla, clique ou botão do controle. É o toque que libera o som. |
| `styles/base.css` | 18 |  |
| `styles/crosshair.css` | 78 | A mira (`.mira` vem do pecas.css): só a forma da vez aparece. |
| `styles/dev-games.css` | 24 | F8 em desenvolvimento: as partidas prontas. |
| `styles/ending.css` | 237 | O resultado e os créditos. |
| `styles/entry.css` | 212 | As telas de entrada: carregando, abertura e "clique para jogar". |
| `styles/hud.css` | 113 | O que o `pecas.css` não traz: a camada em si e o que esconde. |
| `styles/icons.css` | 75 | Os desenhos de public/icons, ligados pelo que cada elemento representa. |
| `styles/legacy.css` | 43 | Nomes antigos, das telas que ainda não foram refeitas. Somem junto com elas (lote 7). |
| `styles/mapa.css` | 206 | O mapa da cidade (tópico 185). `--u` é 1/1600 da tela: sempre `calc(N * var(--u))`. |
| `styles/menu.css` | 320 | O menu e a confirmação de nova faxina. |
| `styles/options.css` | 205 | Opções e Como jogar. O alto (título e Voltar) está em progress.css. |
| `styles/pecas.css` | 609 | Peças da interface, prontas para copiar para src/ui/styles/. |
| `styles/progress.css` | 221 | A tela Progresso e o alto das telas cheias. |
| `styles/quality-notice.css` | 42 |  |
| `styles/result.css` | 11 |  |
| `styles/revival.css` | 179 | A cortina da troca de região (tópico 184). |
| `styles/sale-toast.css` | 38 | O total da venda: some sozinho, acima da mira. |
| `styles/screens.css` | 21 | A moldura comum: a tela cobre tudo; cada uma traz o fundo dela. |
| `styles/shop.css` | 162 | Os cartões e a banca (art/design/telas/HudCartoes.html e Melhorias.html). |
| `styles/shovel-gauge.css` | 39 |  |
| `styles/stall.css` | 261 | A barraca (art/design/telas/Barraca.html). |
| `styles/tokens.css` | 63 | Cores, letras e escala do Simulador de Gari. |
| `styles/toolbar.css` | 134 | Barra de ferramentas (lote 8, tópico 143). Vem de art/design/css/pecas-barra.css. |
| `ui-root.ts` | 7 | Camada de HTML por cima do jogo, onde ficam telas e informações. |

### `tests/bot`: 7 arquivos, 1256 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `balance.test.ts` | 75 |  |
| `bot.ts` | 705 | O jogador automático: passa a ferramenta em faixas, puxa o que se puxa, vende quando enche e compra pelo E. Tudo pelo `step` de verdade; só o caminhar é um salto, com… |
| `report.ts` | 37 | Uma linha por área: quanto durou e em que o tempo foi. |
| `requests.ts` | 244 | O robô cumprindo um pedido aceito, só com as ferramentas que a pessoa tem (F20, tópico 173). |
| `revival.ts` | 138 | O robô do lote 9: conserta o que está limpo, reabre as lojas liberadas e aceita os pedidos que aparecem, contando a ida, a volta e o tempo de segurar o E (tópico 178). |
| `routes.ts` | 29 | Em que ordem o robô faz as áreas. |
| `strategies.ts` | 28 | Devolve a melhoria a comprar agora, ou null para esperar. |

### `tests/helpers`: 1 arquivos, 106 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `stand.ts` | 106 | Põe a pessoa a 1,2 m do alvo, olhando para o centro dele. |

### `tests/soak`: 4 arquivos, 412 linhas

| Arquivo | Linhas | O que é |
|---|---:|---|
| `cdp.ts` | 98 | O mínimo para mandar num Chrome sem janela, sem biblioteca. |
| `driver.ts` | 133 | Roda dentro da página do jogo: o robô do tópico 5 joga o jogo desenhado. |
| `hours.ts` | 110 | Roda dentro da página (F45): horas de jogo aceleradas, com o jogo desenhando e trocando de região. |
| `soak.ts` | 71 | Partida automática longa no jogo de verdade, anotando memória e quadros. Precisa do servidor de desenvolvimento (`make dev`). Uso: SOAK_MINUTES=180 SOAK_SPEED=1… |

## O resto, por pasta

| Pasta | Arquivos | Tamanho | Tipos |
|---|---:|---:|---|
| `(raiz)` | 14 | 0.1 MB | json (5), md (3), editorconfig (1), gitattributes (1), gitignore (1) |
| `art` | 6 | 0.0 MB | md (2), json (2), txt (2) |
| `art/design` | 246 | 28.0 MB | webp (104), jpg (60), html (51), png (11), woff2 (7) |
| `art/layouts` | 1 | 0.1 MB | json (1) |
| `art/previews` | 20 | 24.8 MB | png (12), jpg (8) |
| `art/prototipo` | 15 | 9.6 MB | jpg (6), js (5), json (2), md (1), html (1) |
| `art/prototipo-leve` | 14 | 1.5 MB | jpg (5), js (5), py (2), md (1), html (1) |
| `art/prototipo-lodo` | 20 | 1.4 MB | jpg (8), js (6), py (3), md (2), html (1) |
| `desktop/icons` | 3 | 0.7 MB | png (2), ico (1) |
| `docs` | 11 | 0.1 MB | md (11) |
| `docs/importados` | 16 | 0.1 MB | md (16) |
| `docs/loja` | 12 | 9.5 MB | png (10), md (1), jpg (1) |
| `docs/pesquisa` | 1 | 0.0 MB | md (1) |
| `docs/progresso` | 911 | 140.9 MB | jpg (771), md (100), html (20), txt (19), png (1) |
| `docs/roadmaps` | 11 | 0.3 MB | md (11) |
| `public` | 7 | 0.4 MB | png (3), jpg (1), ico (1), svg (1), webmanifest (1) |
| `public/audio` | 314 | 28.4 MB | wav (240), ogg (70), md (3), gitkeep (1) |
| `public/baked` | 6 | 2.5 MB | bin (3), json (3) |
| `public/fonts` | 8 | 0.2 MB | woff2 (7), txt (1) |
| `public/icons` | 230 | 1.8 MB | webp (196), svg (33), md (1) |
| `public/layouts` | 2 | 0.1 MB | json (2) |
| `public/models` | 319 | 41.3 MB | glb (319) |
| `public/models-detail` | 1 | 0.0 MB | glb (1) |
| `public/models-detail-far` | 1 | 0.0 MB | glb (1) |
| `public/models-light` | 319 | 19.7 MB | glb (319) |
| `public/ui` | 30 | 1.6 MB | webp (30) |
| `src/app` | 4 | 0.6 MB | json (3), md (1) |
| `src/audio` | 1 | 0.0 MB | md (1) |
| `src/config` | 4 | 0.2 MB | json (3), md (1) |
| `src/input` | 1 | 0.0 MB | md (1) |
| `src/locales` | 1 | 0.0 MB | md (1) |
| `src/platform` | 1 | 0.0 MB | md (1) |
| `src/render` | 1 | 0.0 MB | md (1) |
| `src/sim` | 1 | 0.0 MB | md (1) |
| `src/ui` | 1 | 0.0 MB | md (1) |
| `tests` | 1 | 0.0 MB | md (1) |
| `tests/saves` | 9 | 0.1 MB | json (9) |

## Árvore completa

Todos os arquivos que estão no disco, inclusive os ocultos e os que ficam fora do Git (278 pastas, 3189 arquivos). Ficam de fora `node_modules`, `dist`, `dist-linux`, a pasta interna `.git` e a `.venv` (bibliotecas de Python instaladas em `art/light`). Gerada em 25/12/2026 com:

```bash
tree -a -N -I '.git|.venv|node_modules|dist-linux|dist'
```

```text
.
├── .editorconfig
├── .gitattributes
├── .gitignore
├── .nvmrc
├── CLAUDE.md
├── Makefile
├── README.md
├── ROADMAP.md
├── art
│   ├── LICENSES.md
│   ├── README.md
│   ├── __pycache__
│   │   ├── music.cpython-310.pyc
│   │   ├── sounds_more.cpython-310.pyc
│   │   └── synth.cpython-310.pyc
│   ├── bake_light.py
│   ├── bike.py
│   ├── compare_light.py
│   ├── compose.py
│   ├── design
│   │   ├── LEIA-BARRA.md
│   │   ├── LEIA-PRACA.md
│   │   ├── LEIA.md
│   │   ├── TEXTOS-BARRA.md
│   │   ├── TEXTOS-PRACA.md
│   │   ├── TEXTOS.md
│   │   ├── css
│   │   │   ├── exemplo.html
│   │   │   ├── pecas-barra.css
│   │   │   ├── pecas-praca.css
│   │   │   ├── pecas.css
│   │   │   └── tokens.css
│   │   ├── fotos
│   │   │   ├── Abertura.jpg
│   │   │   ├── Ajuda-controle.jpg
│   │   │   ├── Ajuda.jpg
│   │   │   ├── Avisos.jpg
│   │   │   ├── BarraErrada.jpg
│   │   │   ├── BarraFerramentas.jpg
│   │   │   ├── BarraGancho.jpg
│   │   │   ├── BarraPecas.jpg
│   │   │   ├── BarraVender.jpg
│   │   │   ├── Barraca.jpg
│   │   │   ├── CapaBiblioteca.jpg
│   │   │   ├── CapaCabecalho.jpg
│   │   │   ├── CapaPequena.jpg
│   │   │   ├── CapaPrincipal.jpg
│   │   │   ├── CapaVertical.jpg
│   │   │   ├── Carregando.jpg
│   │   │   ├── ChamadoAndando.jpg
│   │   │   ├── ChamadoFala.jpg
│   │   │   ├── Clique.jpg
│   │   │   ├── Compartilhar.jpg
│   │   │   ├── Consertar.jpg
│   │   │   ├── Creditos.jpg
│   │   │   ├── Final.jpg
│   │   │   ├── Heroi.jpg
│   │   │   ├── HudArea.jpg
│   │   │   ├── HudCartoes.jpg
│   │   │   ├── HudCheia.jpg
│   │   │   ├── HudGrande.jpg
│   │   │   ├── HudInicio.jpg
│   │   │   ├── HudMapa.jpg
│   │   │   ├── HudMonte.jpg
│   │   │   ├── HudPecas.jpg
│   │   │   ├── HudRalo.jpg
│   │   │   ├── HudRaro.jpg
│   │   │   ├── HudTextos.jpg
│   │   │   ├── HudVenda.jpg
│   │   │   ├── Jogo.jpg
│   │   │   ├── Logo.jpg
│   │   │   ├── LojaReaberta.jpg
│   │   │   ├── Main.jpg
│   │   │   ├── Mapa.jpg
│   │   │   ├── Melhorias.jpg
│   │   │   ├── MenuPrimeira.jpg
│   │   │   ├── NovaFaxina.jpg
│   │   │   ├── Opcoes-acessibilidade.jpg
│   │   │   ├── Opcoes-controles.jpg
│   │   │   ├── Opcoes-imagem.jpg
│   │   │   ├── Opcoes-jogo.jpg
│   │   │   ├── Opcoes.jpg
│   │   │   ├── Pausa.jpg
│   │   │   ├── Pecas.jpg
│   │   │   ├── PracaPecas.jpg
│   │   │   ├── Progresso-conquistas.jpg
│   │   │   ├── Progresso-raros.jpg
│   │   │   ├── Progresso.jpg
│   │   │   ├── RegiaoPortao.jpg
│   │   │   └── Textos.jpg
│   │   ├── img-antigas
│   │   │   ├── ajuda-1.webp
│   │   │   ├── ajuda-2.webp
│   │   │   ├── ajuda-3.webp
│   │   │   ├── ajuda-4.webp
│   │   │   ├── alto-limpo.webp
│   │   │   ├── alto-sujo.webp
│   │   │   ├── capa-alta.webp
│   │   │   ├── capa-larga.webp
│   │   │   ├── loja
│   │   │   │   ├── biblioteca-600x900.png
│   │   │   │   ├── cabecalho-920x430.png
│   │   │   │   ├── heroi-3840x1240.png
│   │   │   │   ├── icone-comunidade-184.jpg
│   │   │   │   ├── link-1200x630.png
│   │   │   │   ├── logo-biblioteca.png
│   │   │   │   ├── logo-deitado.png
│   │   │   │   ├── logo.png
│   │   │   │   ├── pequena-462x174.png
│   │   │   │   ├── principal-1232x706.png
│   │   │   │   └── vertical-748x896.png
│   │   │   ├── menu-limpo.webp
│   │   │   ├── menu-pronto.webp
│   │   │   └── menu-sujo.webp
│   │   ├── mapas
│   │   │   ├── region-market.jpg
│   │   │   └── region-park.jpg
│   │   └── telas
│   │       ├── Abertura.html
│   │       ├── Ajuda.html
│   │       ├── Avisos.html
│   │       ├── BarraErrada.html
│   │       ├── BarraFerramentas.html
│   │       ├── BarraGancho.html
│   │       ├── BarraPecas.html
│   │       ├── BarraVender.html
│   │       ├── Barraca.html
│   │       ├── CapaBiblioteca.html
│   │       ├── CapaCabecalho.html
│   │       ├── CapaPequena.html
│   │       ├── CapaPrincipal.html
│   │       ├── CapaVertical.html
│   │       ├── Carregando.html
│   │       ├── ChamadoAndando.html
│   │       ├── ChamadoFala.html
│   │       ├── Clique.html
│   │       ├── Compartilhar.html
│   │       ├── Consertar.html
│   │       ├── Creditos.html
│   │       ├── Final.html
│   │       ├── Heroi.html
│   │       ├── HudArea.html
│   │       ├── HudCartoes.html
│   │       ├── HudCheia.html
│   │       ├── HudGrande.html
│   │       ├── HudInicio.html
│   │       ├── HudMapa.html
│   │       ├── HudMonte.html
│   │       ├── HudPecas.html
│   │       ├── HudRalo.html
│   │       ├── HudRaro.html
│   │       ├── HudTextos.html
│   │       ├── HudVenda.html
│   │       ├── Jogo.html
│   │       ├── Logo.html
│   │       ├── LojaReaberta.html
│   │       ├── Main.html
│   │       ├── Mapa.html
│   │       ├── Melhorias.html
│   │       ├── MenuPrimeira.html
│   │       ├── NovaFaxina.html
│   │       ├── Opcoes.html
│   │       ├── Pausa.html
│   │       ├── Pecas.html
│   │       ├── PracaPecas.html
│   │       ├── Progresso.html
│   │       ├── RegiaoPortao.html
│   │       ├── Textos.html
│   │       ├── fontes
│   │       │   ├── barlow-500.woff2
│   │       │   ├── barlow-600.woff2
│   │       │   ├── barlow-700.woff2
│   │       │   ├── barlow-condensed-600.woff2
│   │       │   ├── barlow-condensed-700.woff2
│   │       │   ├── barlow-condensed-800.woff2
│   │       │   └── barlow-condensed-900.woff2
│   │       ├── fontes.css
│   │       ├── img
│   │       │   ├── ajuda-1.webp
│   │       │   ├── ajuda-2.webp
│   │       │   ├── ajuda-3.webp
│   │       │   ├── ajuda-4.webp
│   │       │   ├── alto-limpo.webp
│   │       │   ├── alto-sujo.webp
│   │       │   ├── area-bags.webp
│   │       │   ├── area-bottles.webp
│   │       │   ├── area-concrete.webp
│   │       │   ├── area-leaves.webp
│   │       │   ├── area-metal.webp
│   │       │   ├── area-mud.webp
│   │       │   ├── area-tires.webp
│   │       │   ├── area-wood.webp
│   │       │   ├── backpack.webp
│   │       │   ├── broom.webp
│   │       │   ├── capa-alta.webp
│   │       │   ├── capa-larga.webp
│   │       │   ├── favicon.svg
│   │       │   ├── hud-area.webp
│   │       │   ├── hud-cheia.webp
│   │       │   ├── hud-grande.webp
│   │       │   ├── hud-inicio.webp
│   │       │   ├── hud-monte.webp
│   │       │   ├── hud-ralo.webp
│   │       │   ├── hud-venda.webp
│   │       │   ├── icone-512.png
│   │       │   ├── jogo.webp
│   │       │   ├── lama.webp
│   │       │   ├── logo-deitado.webp
│   │       │   ├── logo.webp
│   │       │   ├── loja-bakery.webp
│   │       │   ├── loja-bar.webp
│   │       │   ├── loja-barber.webp
│   │       │   ├── loja-bookstore.webp
│   │       │   ├── loja-florist.webp
│   │       │   ├── loja-icecream.webp
│   │       │   ├── loja-market.webp
│   │       │   ├── loja-pharmacy.webp
│   │       │   ├── menu-limpo.webp
│   │       │   ├── menu-pronto.webp
│   │       │   ├── menu-sujo.webp
│   │       │   ├── pingos-curtos.webp
│   │       │   ├── pingos.webp
│   │       │   ├── pr-andando.webp
│   │       │   ├── pr-chamado.webp
│   │       │   ├── pr-conserto.webp
│   │       │   ├── pr-loja.webp
│   │       │   ├── pr-portao.webp
│   │       │   ├── raro-beach-chair.webp
│   │       │   ├── raro-clover.webp
│   │       │   ├── raro-flip-flop.webp
│   │       │   ├── raro-fossil.webp
│   │       │   ├── raro-garden-gnome.webp
│   │       │   ├── raro-glasses.webp
│   │       │   ├── raro-golden-bicycle.webp
│   │       │   ├── raro-guitar.webp
│   │       │   ├── raro-helmet.webp
│   │       │   ├── raro-kite.webp
│   │       │   ├── raro-message-bottle.webp
│   │       │   ├── raro-nest.webp
│   │       │   ├── raro-old-coin.webp
│   │       │   ├── raro-old-phone.webp
│   │       │   ├── raro-paddle.webp
│   │       │   ├── raro-rubber-duck.webp
│   │       │   ├── raro-safe.webp
│   │       │   ├── raro-skateboard.webp
│   │       │   ├── raro-soccer-ball.webp
│   │       │   ├── raro-statue.webp
│   │       │   ├── raro-trophy.webp
│   │       │   ├── raro-umbrella.webp
│   │       │   ├── raro-wallet.webp
│   │       │   ├── raro-watch.webp
│   │       │   ├── reg-market.webp
│   │       │   ├── reg-park.webp
│   │       │   ├── reg-plaza.webp
│   │       │   ├── respingo-1.webp
│   │       │   ├── respingo-2.webp
│   │       │   ├── respingo-3.webp
│   │       │   ├── ret-baker.webp
│   │       │   ├── ret-cat.webp
│   │       │   ├── ret-dog.webp
│   │       │   ├── ret-grandma.webp
│   │       │   ├── ret-kid.webp
│   │       │   ├── ret-man.webp
│   │       │   ├── rodo.webp
│   │       │   ├── speed.webp
│   │       │   ├── strength.webp
│   │       │   ├── t-grabber.webp
│   │       │   ├── t-hand.webp
│   │       │   ├── t-hook.webp
│   │       │   ├── t-hose.webp
│   │       │   ├── t-rake.webp
│   │       │   ├── t-shovel.webp
│   │       │   └── t-squeegee.webp
│   │       └── motor.js
│   ├── ensaios
│   │   ├── F01b
│   │   │   ├── 0.jpg
│   │   │   ├── m12.jpg
│   │   │   ├── m24.jpg
│   │   │   ├── m4.jpg
│   │   │   ├── m40.jpg
│   │   │   └── tudo.png
│   │   ├── F03a
│   │   │   ├── q01.jpg
│   │   │   ├── q03.jpg
│   │   │   ├── q08.jpg
│   │   │   ├── q16.jpg
│   │   │   ├── q28.jpg
│   │   │   └── q45.jpg
│   │   ├── F08a
│   │   │   └── coleta.jpg
│   │   ├── F08b
│   │   │   ├── feira-soltou.jpg
│   │   │   └── feira.jpg
│   │   ├── F10
│   │   │   ├── 1-escovao-nivel-10-sem.jpg
│   │   │   ├── 2-rastelo-sem.jpg
│   │   │   ├── 3-pegador-sem.jpg
│   │   │   ├── 4-pa-sem.jpg
│   │   │   ├── 5-gancho-sem.jpg
│   │   │   ├── 6-mangueira-sem.jpg
│   │   │   ├── 7-machado-sem.jpg
│   │   │   ├── 8-marreta-sem.jpg
│   │   │   └── 9-pe-de-cabra-sem.jpg
│   │   ├── F10a
│   │   │   ├── axe.jpg
│   │   │   ├── grabber.jpg
│   │   │   ├── hands.jpg
│   │   │   ├── hook.jpg
│   │   │   ├── hose.jpg
│   │   │   ├── rake.jpg
│   │   │   ├── scrubber.jpg
│   │   │   ├── shovel.jpg
│   │   │   ├── sledgehammer.jpg
│   │   │   └── tudo.png
│   │   ├── F10b
│   │   │   ├── hook-01.jpg
│   │   │   ├── hook-05.jpg
│   │   │   ├── hook-11.jpg
│   │   │   ├── hook-16.jpg
│   │   │   ├── scrubber-01.jpg
│   │   │   ├── scrubber-05.jpg
│   │   │   ├── scrubber-11.jpg
│   │   │   └── scrubber-16.jpg
│   │   ├── F10c
│   │   │   ├── olhar-0.2.jpg
│   │   │   ├── olhar-0.4.jpg
│   │   │   ├── olhar-0.6.jpg
│   │   │   ├── olhar-0.8.jpg
│   │   │   ├── olhar-1.jpg
│   │   │   └── olhar0.jpg
│   │   ├── F11b
│   │   │   ├── g0.jpg
│   │   │   ├── g1.jpg
│   │   │   ├── g2.jpg
│   │   │   ├── g3.jpg
│   │   │   ├── p12.jpg
│   │   │   ├── p16.jpg
│   │   │   ├── p4.jpg
│   │   │   └── p8.jpg
│   │   ├── F99z
│   │   ├── pose.mjs
│   │   ├── sonda.ts
│   │   └── versao-final
│   │       ├── feira.jpg
│   │       ├── linux-1-jogando.jpg
│   │       ├── linux-2-reaberto.jpg
│   │       ├── parou-aqui.jpg
│   │       ├── parque.jpg
│   │       └── praca.jpg
│   ├── floor_tools.py
│   ├── gari_plaza.py
│   ├── gari_regions.py
│   ├── gari_regions_layout.py
│   ├── gari_tools.py
│   ├── gari_trash.py
│   ├── icons.py
│   ├── icons_3d.json
│   ├── icons_3d.py
│   ├── icons_9.py
│   ├── icons_finish.py
│   ├── junk.py
│   ├── kit.py
│   ├── layers.py
│   ├── layout.py
│   ├── layouts
│   │   └── plaza-large.json
│   ├── lib.py
│   ├── light
│   ├── make_light.py
│   ├── music.py
│   ├── newsstand_part.py
│   ├── palette.json
│   ├── plaza.py
│   ├── previews
│   │   ├── big.jpg
│   │   ├── hand.png
│   │   ├── junk.jpg
│   │   ├── kit.jpg
│   │   ├── layers.png
│   │   ├── layout-base.jpg
│   │   ├── layout-eye.jpg
│   │   ├── layout-large.jpg
│   │   ├── light-vs-original.jpg
│   │   ├── plaza.png
│   │   ├── props.jpg
│   │   ├── rares.png
│   │   ├── scene_end.png
│   │   ├── scene_fp.png
│   │   ├── scene_mid.png
│   │   ├── scenery.png
│   │   ├── shelf.png
│   │   ├── stations.png
│   │   ├── tools.png
│   │   └── trash.png
│   ├── props.py
│   ├── prototipo
│   │   ├── LEIA.md
│   │   ├── fotos
│   │   │   ├── antes-1.jpg
│   │   │   ├── proposta-1.jpg
│   │   │   ├── proposta-2.jpg
│   │   │   ├── proposta-3.jpg
│   │   │   ├── proposta-4.jpg
│   │   │   └── proposta-5.jpg
│   │   ├── src
│   │   │   ├── look.js
│   │   │   ├── main.js
│   │   │   ├── player.js
│   │   │   └── world.js
│   │   └── www
│   │       ├── app.js
│   │       ├── index.html
│   │       ├── praca.json
│   │       └── sons.json
│   ├── prototipo-leve
│   │   ├── REFORMA.md
│   │   ├── bake.py
│   │   ├── fotos
│   │   │   ├── leve-1.jpg
│   │   │   ├── leve-2.jpg
│   │   │   ├── leve-3.jpg
│   │   │   ├── leve-4.jpg
│   │   │   └── pesado-1.jpg
│   │   ├── pack.py
│   │   ├── src
│   │   │   ├── fast.js
│   │   │   ├── look.js
│   │   │   ├── main.js
│   │   │   ├── player.js
│   │   │   └── world.js
│   │   └── www
│   │       └── index.html
│   ├── prototipo-lodo
│   │   ├── LEIA.md
│   │   ├── REFORMA.md
│   │   ├── bake.py
│   │   ├── fotos
│   │   │   ├── 1-comeco.jpg
│   │   │   ├── 2-escova.jpg
│   │   │   ├── 3-rodo.jpg
│   │   │   ├── 4-lavadora.jpg
│   │   │   ├── 5-area.jpg
│   │   │   ├── 6-longe.jpg
│   │   │   ├── 7-tudo.jpg
│   │   │   └── bordas-finas-e-rapidas.jpg
│   │   ├── pack.py
│   │   ├── ritmo.py
│   │   ├── src
│   │   │   ├── fast.js
│   │   │   ├── lodo.js
│   │   │   ├── look.js
│   │   │   ├── main.js
│   │   │   ├── player.js
│   │   │   └── world.js
│   │   └── www
│   │       └── index.html
│   ├── rares.py
│   ├── render_layout.py
│   ├── requirements-light.txt
│   ├── requirements.txt
│   ├── scenery.py
│   ├── sounds.py
│   ├── sounds_more.py
│   ├── stations.py
│   ├── synth.py
│   ├── tools.py
│   ├── trash.py
│   └── upgrade_models.py
├── biome.json
├── desktop
│   ├── icons
│   │   ├── icon-1024.png
│   │   ├── icon.ico
│   │   └── icon.png
│   └── main.cjs
├── docs
│   ├── DECISOES-DO-DONO.md
│   ├── FALTA.md
│   ├── GUIA-SEGUNDA-IA.md
│   ├── REGRAS-DUAS-IAS.md
│   ├── contexto-proxima-sessao.md
│   ├── importados
│   │   ├── PROMPT-TERMINAR.md
│   │   ├── ambiente-novo-PROMPT.md
│   │   ├── icones-3d-PROMPT.md
│   │   ├── lote-10-PROMPT.md
│   │   ├── lote-4-PROMPT.md
│   │   ├── lote-5-PROMPT.md
│   │   ├── lote-8-PROMPT.md
│   │   ├── lote-9-PROMPT.md
│   │   ├── lote-9-ROADMAP.md
│   │   ├── modelos-lote-8-PROMPT.md
│   │   ├── modelos-lote-8.md
│   │   ├── modelos-lotes-9-e-10-PROMPT.md
│   │   ├── modelos-lotes-9-e-10.md
│   │   ├── reforma-leve-PROMPT.md
│   │   ├── sons-lote-10.md
│   │   └── sons-novos-PROMPT.md
│   ├── jogo.md
│   ├── kit-modular.md
│   ├── loja
│   │   ├── METADADOS.md
│   │   └── imagens
│   │       ├── biblioteca-600x900.png
│   │       ├── cabecalho-920x430.png
│   │       ├── heroi-3840x1240.png
│   │       ├── icone-comunidade-184.jpg
│   │       ├── link-1200x630.png
│   │       ├── logo-biblioteca.png
│   │       ├── logo-deitado.png
│   │       ├── logo.png
│   │       ├── pequena-462x174.png
│   │       ├── principal-1232x706.png
│   │       └── vertical-748x896.png
│   ├── modelos-3d.md
│   ├── o-que-falta.md
│   ├── pesquisa
│   │   └── otimizacao-threejs.md
│   ├── progresso
│   │   ├── PROGRESSO_ROADMAP.md
│   │   ├── PROGRESSO_ROADMAP_1.md
│   │   ├── PROGRESSO_ROADMAP_10.md
│   │   ├── PROGRESSO_ROADMAP_2.md
│   │   ├── PROGRESSO_ROADMAP_3.md
│   │   ├── PROGRESSO_ROADMAP_4.md
│   │   ├── PROGRESSO_ROADMAP_5.md
│   │   ├── PROGRESSO_ROADMAP_6.md
│   │   ├── PROGRESSO_ROADMAP_7.md
│   │   ├── PROGRESSO_ROADMAP_8.md
│   │   ├── PROGRESSO_ROADMAP_9.md
│   │   ├── README.md
│   │   ├── ROADMAP.TEMPLATE.md
│   │   ├── fotos
│   │   │   ├── 143
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── 144
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── 146
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── 61-antes
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── 63-64-depois
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── 65-depois
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── 66-depois
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── 67-depois
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── 68-70-depois
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── 79-final
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── lote-5
│   │   │   │   ├── 85-lodo-no-comeco.jpg
│   │   │   │   ├── 86-andando.jpg
│   │   │   │   ├── 87-contador.jpg
│   │   │   │   ├── 88-voo.jpg
│   │   │   │   ├── 91-cartoes.jpg
│   │   │   │   ├── 92-monte.jpg
│   │   │   │   └── 94-tela.jpg
│   │   │   ├── lote-6
│   │   │   │   ├── 101
│   │   │   │   │   ├── ferramenta-01.jpg
│   │   │   │   │   ├── ferramenta-02.jpg
│   │   │   │   │   ├── ferramenta-03.jpg
│   │   │   │   │   ├── ferramenta-04.jpg
│   │   │   │   │   ├── ferramenta-05.jpg
│   │   │   │   │   ├── ferramenta-06.jpg
│   │   │   │   │   ├── ferramenta-07.jpg
│   │   │   │   │   ├── ferramenta-08.jpg
│   │   │   │   │   ├── ferramenta-09.jpg
│   │   │   │   │   ├── ferramenta-10.jpg
│   │   │   │   │   ├── grande-01.jpg
│   │   │   │   │   ├── grande-02.jpg
│   │   │   │   │   ├── grande-03.jpg
│   │   │   │   │   ├── grande-04.jpg
│   │   │   │   │   ├── grande-05.jpg
│   │   │   │   │   ├── grande-06.jpg
│   │   │   │   │   ├── index.html
│   │   │   │   │   ├── limpo-0-alto.jpg
│   │   │   │   │   ├── limpo-0-partida.jpg
│   │   │   │   │   ├── limpo-100-alto.jpg
│   │   │   │   │   ├── limpo-100-partida.jpg
│   │   │   │   │   ├── limpo-25-alto.jpg
│   │   │   │   │   ├── limpo-25-partida.jpg
│   │   │   │   │   ├── limpo-50-alto.jpg
│   │   │   │   │   ├── limpo-50-partida.jpg
│   │   │   │   │   ├── limpo-75-alto.jpg
│   │   │   │   │   ├── limpo-75-partida.jpg
│   │   │   │   │   ├── monte-01.jpg
│   │   │   │   │   ├── monte-02.jpg
│   │   │   │   │   ├── monte-03.jpg
│   │   │   │   │   ├── monte-04.jpg
│   │   │   │   │   ├── monte-05.jpg
│   │   │   │   │   ├── monte-06.jpg
│   │   │   │   │   ├── monte-07.jpg
│   │   │   │   │   ├── monte-08.jpg
│   │   │   │   │   ├── ralo-01.jpg
│   │   │   │   │   ├── ralo-02.jpg
│   │   │   │   │   ├── ralo-03.jpg
│   │   │   │   │   ├── ralo-04.jpg
│   │   │   │   │   ├── ralo-05.jpg
│   │   │   │   │   ├── ralo-06.jpg
│   │   │   │   │   ├── ralo-07.jpg
│   │   │   │   │   └── ralo-08.jpg
│   │   │   │   ├── 103
│   │   │   │   │   ├── ferramenta-01.jpg
│   │   │   │   │   ├── ferramenta-02.jpg
│   │   │   │   │   ├── ferramenta-03.jpg
│   │   │   │   │   ├── ferramenta-04.jpg
│   │   │   │   │   ├── ferramenta-05.jpg
│   │   │   │   │   ├── ferramenta-06.jpg
│   │   │   │   │   ├── ferramenta-07.jpg
│   │   │   │   │   ├── ferramenta-08.jpg
│   │   │   │   │   ├── ferramenta-09.jpg
│   │   │   │   │   ├── ferramenta-10.jpg
│   │   │   │   │   ├── index.html
│   │   │   │   │   └── limpo-0-partida.jpg
│   │   │   │   ├── 104
│   │   │   │   │   ├── gesto-0.jpg
│   │   │   │   │   ├── gesto-1.jpg
│   │   │   │   │   ├── gesto-3.jpg
│   │   │   │   │   ├── gesto-5.jpg
│   │   │   │   │   ├── gesto-7.jpg
│   │   │   │   │   ├── gesto-9.jpg
│   │   │   │   │   ├── grande-01.jpg
│   │   │   │   │   ├── grande-02.jpg
│   │   │   │   │   ├── grande-03.jpg
│   │   │   │   │   ├── grande-04.jpg
│   │   │   │   │   ├── grande-05.jpg
│   │   │   │   │   ├── grande-06.jpg
│   │   │   │   │   ├── index.html
│   │   │   │   │   ├── monte-01.jpg
│   │   │   │   │   ├── monte-02.jpg
│   │   │   │   │   ├── monte-03.jpg
│   │   │   │   │   ├── monte-04.jpg
│   │   │   │   │   ├── monte-05.jpg
│   │   │   │   │   ├── monte-06.jpg
│   │   │   │   │   ├── monte-07.jpg
│   │   │   │   │   ├── monte-08.jpg
│   │   │   │   │   ├── ralo-01.jpg
│   │   │   │   │   ├── ralo-02.jpg
│   │   │   │   │   ├── ralo-03.jpg
│   │   │   │   │   ├── ralo-04.jpg
│   │   │   │   │   ├── ralo-05.jpg
│   │   │   │   │   ├── ralo-06.jpg
│   │   │   │   │   ├── ralo-07.jpg
│   │   │   │   │   └── ralo-08.jpg
│   │   │   │   ├── 106
│   │   │   │   │   ├── marca-no-lodo.jpg
│   │   │   │   │   ├── monte-1-cheio.jpg
│   │   │   │   │   ├── monte-2-meio.jpg
│   │   │   │   │   └── monte-3-quase.jpg
│   │   │   │   ├── 107
│   │   │   │   │   ├── ralo-aberto.jpg
│   │   │   │   │   ├── ralo-pronto-18m.jpg
│   │   │   │   │   └── ralo-pronto-perto.jpg
│   │   │   │   ├── 109
│   │   │   │   │   ├── index.html
│   │   │   │   │   ├── limpo-0-alto.jpg
│   │   │   │   │   ├── limpo-0-partida.jpg
│   │   │   │   │   ├── limpo-100-alto.jpg
│   │   │   │   │   ├── limpo-100-partida.jpg
│   │   │   │   │   ├── limpo-25-alto.jpg
│   │   │   │   │   ├── limpo-25-partida.jpg
│   │   │   │   │   ├── limpo-50-alto.jpg
│   │   │   │   │   ├── limpo-50-partida.jpg
│   │   │   │   │   ├── limpo-75-alto.jpg
│   │   │   │   │   └── limpo-75-partida.jpg
│   │   │   │   ├── 110
│   │   │   │   │   └── resultado.jpg
│   │   │   │   ├── 112
│   │   │   │   │   ├── cartoes-1280x720.jpg
│   │   │   │   │   ├── cartoes-1280x800.jpg
│   │   │   │   │   ├── cartoes-1600x900.jpg
│   │   │   │   │   ├── cartoes-2560x1440.jpg
│   │   │   │   │   ├── colecao-1280x720.jpg
│   │   │   │   │   ├── colecao-1280x800.jpg
│   │   │   │   │   ├── colecao-1600x900.jpg
│   │   │   │   │   ├── colecao-2560x1440.jpg
│   │   │   │   │   ├── conquistas-1280x720.jpg
│   │   │   │   │   ├── conquistas-1280x800.jpg
│   │   │   │   │   ├── conquistas-1600x900.jpg
│   │   │   │   │   ├── conquistas-2560x1440.jpg
│   │   │   │   │   ├── creditos-1280x720.jpg
│   │   │   │   │   ├── creditos-1280x800.jpg
│   │   │   │   │   ├── creditos-1600x900.jpg
│   │   │   │   │   ├── creditos-2560x1440.jpg
│   │   │   │   │   ├── index.html
│   │   │   │   │   ├── jogo-1280x720.jpg
│   │   │   │   │   ├── jogo-1280x800.jpg
│   │   │   │   │   ├── jogo-1600x900.jpg
│   │   │   │   │   ├── jogo-2560x1440.jpg
│   │   │   │   │   ├── loja-1280x720.jpg
│   │   │   │   │   ├── loja-1280x800.jpg
│   │   │   │   │   ├── loja-1600x900.jpg
│   │   │   │   │   ├── loja-2560x1440.jpg
│   │   │   │   │   ├── menu-1280x720.jpg
│   │   │   │   │   ├── menu-1280x800.jpg
│   │   │   │   │   ├── menu-1600x900.jpg
│   │   │   │   │   ├── menu-2560x1440.jpg
│   │   │   │   │   ├── opcoes-1280x720.jpg
│   │   │   │   │   ├── opcoes-1280x800.jpg
│   │   │   │   │   ├── opcoes-1600x900.jpg
│   │   │   │   │   ├── opcoes-2560x1440.jpg
│   │   │   │   │   ├── pausa-1280x720.jpg
│   │   │   │   │   ├── pausa-1280x800.jpg
│   │   │   │   │   ├── pausa-1600x900.jpg
│   │   │   │   │   ├── pausa-2560x1440.jpg
│   │   │   │   │   ├── resultado-1280x720.jpg
│   │   │   │   │   ├── resultado-1280x800.jpg
│   │   │   │   │   ├── resultado-1600x900.jpg
│   │   │   │   │   └── resultado-2560x1440.jpg
│   │   │   │   ├── ferramentas-dos-olhos.jpg
│   │   │   │   └── ferramentas.png
│   │   │   ├── lote-7
│   │   │   │   ├── 117
│   │   │   │   │   ├── area.jpg
│   │   │   │   │   ├── cheia.jpg
│   │   │   │   │   └── monte.jpg
│   │   │   │   ├── 120-antes
│   │   │   │   │   ├── Abertura.jpg
│   │   │   │   │   ├── Ajuda-controle.jpg
│   │   │   │   │   ├── Ajuda.jpg
│   │   │   │   │   ├── Avisos.jpg
│   │   │   │   │   ├── Carregando.jpg
│   │   │   │   │   ├── Clique.jpg
│   │   │   │   │   ├── Creditos.jpg
│   │   │   │   │   ├── Final.jpg
│   │   │   │   │   ├── HudArea.jpg
│   │   │   │   │   ├── HudCartoes.jpg
│   │   │   │   │   ├── HudCheia.jpg
│   │   │   │   │   ├── HudGrande.jpg
│   │   │   │   │   ├── HudInicio.jpg
│   │   │   │   │   ├── HudMonte.jpg
│   │   │   │   │   ├── HudRalo.jpg
│   │   │   │   │   ├── HudRaro.jpg
│   │   │   │   │   ├── HudVenda.jpg
│   │   │   │   │   ├── Jogo.jpg
│   │   │   │   │   ├── Main.jpg
│   │   │   │   │   ├── Melhorias.jpg
│   │   │   │   │   ├── MenuPrimeira.jpg
│   │   │   │   │   ├── NovaFaxina.jpg
│   │   │   │   │   ├── Opcoes-acessibilidade.jpg
│   │   │   │   │   ├── Opcoes-controles.jpg
│   │   │   │   │   ├── Opcoes-imagem.jpg
│   │   │   │   │   ├── Opcoes-jogo.jpg
│   │   │   │   │   ├── Opcoes.jpg
│   │   │   │   │   ├── Pausa.jpg
│   │   │   │   │   ├── Progresso-conquistas.jpg
│   │   │   │   │   ├── Progresso-raros.jpg
│   │   │   │   │   ├── Progresso.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 121
│   │   │   │   │   ├── HudGrande.jpg
│   │   │   │   │   ├── HudInicio.jpg
│   │   │   │   │   ├── Jogo.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 122
│   │   │   │   │   ├── HudInicio.jpg
│   │   │   │   │   ├── HudVenda.jpg
│   │   │   │   │   ├── Jogo.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 123
│   │   │   │   │   ├── HudCheia.jpg
│   │   │   │   │   ├── HudVenda.jpg
│   │   │   │   │   ├── Jogo.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 124
│   │   │   │   │   ├── HudBanca.jpg
│   │   │   │   │   ├── HudCadeado.jpg
│   │   │   │   │   ├── HudCheia.jpg
│   │   │   │   │   ├── HudGrande.jpg
│   │   │   │   │   ├── HudMonte.jpg
│   │   │   │   │   ├── HudPrateleira.jpg
│   │   │   │   │   ├── HudRalo.jpg
│   │   │   │   │   ├── HudTampao.jpg
│   │   │   │   │   ├── Jogo.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 125
│   │   │   │   │   ├── HudArea.jpg
│   │   │   │   │   ├── HudInicio.jpg
│   │   │   │   │   ├── HudRaro.jpg
│   │   │   │   │   ├── HudVenda.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 126
│   │   │   │   │   ├── HudCartoes.jpg
│   │   │   │   │   ├── Melhorias.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 127
│   │   │   │   │   ├── Abertura.jpg
│   │   │   │   │   ├── Carregando.jpg
│   │   │   │   │   ├── Clique.jpg
│   │   │   │   │   ├── Jogo.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 128
│   │   │   │   │   ├── Main.jpg
│   │   │   │   │   ├── MenuPrimeira.jpg
│   │   │   │   │   ├── NovaFaxina.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 129
│   │   │   │   │   ├── Pausa.jpg
│   │   │   │   │   ├── Progresso-conquistas.jpg
│   │   │   │   │   ├── Progresso-raros.jpg
│   │   │   │   │   ├── Progresso.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 130
│   │   │   │   │   ├── Ajuda-controle.jpg
│   │   │   │   │   ├── Ajuda.jpg
│   │   │   │   │   ├── Opcoes-acessibilidade.jpg
│   │   │   │   │   ├── Opcoes-controles.jpg
│   │   │   │   │   ├── Opcoes-imagem.jpg
│   │   │   │   │   ├── Opcoes-jogo.jpg
│   │   │   │   │   ├── Opcoes.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 131
│   │   │   │   │   ├── Avisos.jpg
│   │   │   │   │   ├── Creditos.jpg
│   │   │   │   │   ├── Final.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 132
│   │   │   │   │   ├── Progresso-conquistas.jpg
│   │   │   │   │   └── index.html
│   │   │   │   ├── 133
│   │   │   │   │   ├── Abertura-140.jpg
│   │   │   │   │   ├── Ajuda-140.jpg
│   │   │   │   │   ├── Ajuda-controle-140.jpg
│   │   │   │   │   ├── Avisos-140.jpg
│   │   │   │   │   ├── Clique-140.jpg
│   │   │   │   │   ├── Creditos-140.jpg
│   │   │   │   │   ├── Final-140.jpg
│   │   │   │   │   ├── HudArea-140.jpg
│   │   │   │   │   ├── HudCartoes-140.jpg
│   │   │   │   │   ├── HudCheia-140.jpg
│   │   │   │   │   ├── HudGrande-140.jpg
│   │   │   │   │   ├── HudInicio-140.jpg
│   │   │   │   │   ├── HudMonte-140.jpg
│   │   │   │   │   ├── HudRalo-140.jpg
│   │   │   │   │   ├── HudRaro-140.jpg
│   │   │   │   │   ├── HudVenda-140.jpg
│   │   │   │   │   ├── Main-140.jpg
│   │   │   │   │   ├── Melhorias-140.jpg
│   │   │   │   │   ├── MenuPrimeira-140.jpg
│   │   │   │   │   ├── NovaFaxina-140.jpg
│   │   │   │   │   ├── Opcoes-140.jpg
│   │   │   │   │   ├── Opcoes-acessibilidade-140.jpg
│   │   │   │   │   ├── Opcoes-imagem-140.jpg
│   │   │   │   │   ├── Opcoes-jogo-140.jpg
│   │   │   │   │   ├── Pausa-140.jpg
│   │   │   │   │   ├── Progresso-140.jpg
│   │   │   │   │   ├── Progresso-conquistas-140.jpg
│   │   │   │   │   ├── Progresso-raros-140.jpg
│   │   │   │   │   └── conferencia.txt
│   │   │   │   ├── 134
│   │   │   │   │   ├── Ajuda.jpg
│   │   │   │   │   ├── Main.jpg
│   │   │   │   │   └── index.html
│   │   │   │   └── 136
│   │   │   │       ├── Abertura.jpg
│   │   │   │       ├── Ajuda-controle.jpg
│   │   │   │       ├── Ajuda.jpg
│   │   │   │       ├── Avisos.jpg
│   │   │   │       ├── Carregando.jpg
│   │   │   │       ├── Clique.jpg
│   │   │   │       ├── Creditos.jpg
│   │   │   │       ├── Final.jpg
│   │   │   │       ├── HudArea.jpg
│   │   │   │       ├── HudCartoes.jpg
│   │   │   │       ├── HudCheia.jpg
│   │   │   │       ├── HudGrande.jpg
│   │   │   │       ├── HudInicio.jpg
│   │   │   │       ├── HudMonte.jpg
│   │   │   │       ├── HudRalo.jpg
│   │   │   │       ├── HudRaro.jpg
│   │   │   │       ├── HudVenda.jpg
│   │   │   │       ├── Jogo.jpg
│   │   │   │       ├── Main.jpg
│   │   │   │       ├── Melhorias.jpg
│   │   │   │       ├── MenuPrimeira.jpg
│   │   │   │       ├── NovaFaxina.jpg
│   │   │   │       ├── Opcoes-acessibilidade.jpg
│   │   │   │       ├── Opcoes-controles.jpg
│   │   │   │       ├── Opcoes-imagem.jpg
│   │   │   │       ├── Opcoes-jogo.jpg
│   │   │   │       ├── Opcoes.jpg
│   │   │   │       ├── Pausa.jpg
│   │   │   │       ├── Progresso-conquistas.jpg
│   │   │   │       ├── Progresso-raros.jpg
│   │   │   │       ├── Progresso.jpg
│   │   │   │       └── index.html
│   │   │   ├── lote10-184
│   │   │   │   ├── 0-praca.jpg
│   │   │   │   ├── 1-feira.jpg
│   │   │   │   ├── 2-parque.jpg
│   │   │   │   └── cortina.jpg
│   │   │   ├── lote10-185
│   │   │   │   ├── 1-falta-limpar.jpg
│   │   │   │   ├── 2-falta-dinheiro.jpg
│   │   │   │   ├── 3-pode-abrir.jpg
│   │   │   │   ├── 4-aberta.jpg
│   │   │   │   ├── 5-parque-fechado.jpg
│   │   │   │   └── 6-mapa.jpg
│   │   │   ├── lote10-186
│   │   │   │   ├── 0-praca.jpg
│   │   │   │   ├── 1-feira.jpg
│   │   │   │   └── 2-feira-noroeste.jpg
│   │   │   ├── lote10-187
│   │   │   │   ├── 1-carrinho-no-portao.jpg
│   │   │   │   └── 2-carrinho-cheio.jpg
│   │   │   ├── lote10-188
│   │   │   │   ├── 0-marcas.jpg
│   │   │   │   ├── 1-bandeirinhas.jpg
│   │   │   │   ├── 1-montando.jpg
│   │   │   │   ├── 2-caixas-balancas.jpg
│   │   │   │   ├── 2-oito-barracas.jpg
│   │   │   │   └── 3-vendedores.jpg
│   │   │   ├── lote10-189
│   │   │   │   └── 1-moedas.jpg
│   │   │   ├── lote10-190
│   │   │   │   ├── 1-gente-na-feira.jpg
│   │   │   │   └── 1-tomates.jpg
│   │   │   ├── lote10-191
│   │   │   │   └── 1-parque.jpg
│   │   │   ├── lote10-192
│   │   │   │   ├── 0-sem-plantas.jpg
│   │   │   │   ├── 1-crescendo.jpg
│   │   │   │   ├── 1-parque-sem-plantas.jpg
│   │   │   │   ├── 2-parque-com-plantas-e-vida.jpg
│   │   │   │   ├── 2-seis-plantadas.jpg
│   │   │   │   ├── 3-coreto-aceso.jpg
│   │   │   │   ├── 3-dezoito-plantadas.jpg
│   │   │   │   ├── 4-parque-luz-quente.jpg
│   │   │   │   └── 5-gramado.jpg
│   │   │   ├── lote10-193
│   │   │   │   ├── 1-coreto-mira.jpg
│   │   │   │   └── 2-coreto-uso.jpg
│   │   │   ├── lote10-196
│   │   │   │   ├── 1-gente-na-fonte.jpg
│   │   │   │   └── 2-gente-na-fonte.jpg
│   │   │   ├── lote10-200
│   │   │   │   ├── PartidaFeira.jpg
│   │   │   │   └── PartidaParque.jpg
│   │   │   ├── lote8-final
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── lote9-163
│   │   │   │   ├── 1-banco-quebrado.jpg
│   │   │   │   ├── 2-banco-trocando.jpg
│   │   │   │   ├── 3-banco-inteiro.jpg
│   │   │   │   ├── 4-fonte-inteira.jpg
│   │   │   │   ├── 5-padaria-fechada.jpg
│   │   │   │   ├── 6-padaria-tabuas.jpg
│   │   │   │   ├── 7-padaria-porta-subindo.jpg
│   │   │   │   ├── 8-padaria-aberta.jpg
│   │   │   │   └── 9-praca-8-lojas.jpg
│   │   │   ├── lote9-165
│   │   │   │   ├── 1-banco-quebrado.jpg
│   │   │   │   ├── 10-dona-cida.jpg
│   │   │   │   ├── 11-padeiro-na-porta.jpg
│   │   │   │   ├── 2-banco-trocando.jpg
│   │   │   │   ├── 3-banco-inteiro.jpg
│   │   │   │   ├── 4-fonte-inteira.jpg
│   │   │   │   ├── 5-padaria-fechada.jpg
│   │   │   │   ├── 6-padaria-tabuas.jpg
│   │   │   │   ├── 7-padaria-porta-subindo.jpg
│   │   │   │   ├── 8-padaria-aberta.jpg
│   │   │   │   └── 9-praca-8-lojas.jpg
│   │   │   ├── lote9-165b
│   │   │   │   └── 1-cena.jpg
│   │   │   ├── lote9-166
│   │   │   │   └── 1-machado.jpg
│   │   │   ├── lote9-169
│   │   │   │   ├── 1-banco-quebrado.jpg
│   │   │   │   ├── 10-dona-cida.jpg
│   │   │   │   ├── 11-padeiro-na-porta.jpg
│   │   │   │   ├── 2-banco-trocando.jpg
│   │   │   │   ├── 3-banco-inteiro.jpg
│   │   │   │   ├── 4-fonte-inteira.jpg
│   │   │   │   ├── 5-padaria-fechada.jpg
│   │   │   │   ├── 6-padaria-tabuas.jpg
│   │   │   │   ├── 7-padaria-porta-subindo.jpg
│   │   │   │   ├── 8-padaria-aberta.jpg
│   │   │   │   └── 9-praca-8-lojas.jpg
│   │   │   ├── lote9-173
│   │   │   │   └── 1-seta.jpg
│   │   │   ├── lote9-175
│   │   │   │   └── 1-mapa.jpg
│   │   │   ├── lote9-179
│   │   │   │   └── 2-ajuda-ajustada.jpg
│   │   │   ├── lote9-180
│   │   │   │   ├── 1-banco-quebrado.jpg
│   │   │   │   ├── 10-dona-cida.jpg
│   │   │   │   ├── 11-padeiro-na-porta.jpg
│   │   │   │   ├── 2-banco-trocando.jpg
│   │   │   │   ├── 3-banco-inteiro.jpg
│   │   │   │   ├── 4-fonte-inteira.jpg
│   │   │   │   ├── 5-padaria-fechada.jpg
│   │   │   │   ├── 6-padaria-tabuas.jpg
│   │   │   │   ├── 7-padaria-porta-subindo.jpg
│   │   │   │   ├── 8-padaria-aberta.jpg
│   │   │   │   └── 9-praca-8-lojas.jpg
│   │   │   ├── m20
│   │   │   │   ├── 1-partida.jpg
│   │   │   │   ├── 2-na-agua.jpg
│   │   │   │   ├── 3-predios.jpg
│   │   │   │   ├── 4-contra-o-sol.jpg
│   │   │   │   ├── 5-piso.jpg
│   │   │   │   ├── 6-cacamba.jpg
│   │   │   │   ├── 7-centro.jpg
│   │   │   │   └── 8-de-cima.jpg
│   │   │   ├── m23
│   │   │   │   └── bolso2.jpg
│   │   │   ├── reforma-antes
│   │   │   │   ├── jogo-high.jpg
│   │   │   │   ├── jogo-low.jpg
│   │   │   │   ├── jogo-medium.jpg
│   │   │   │   ├── jogo-minimum.jpg
│   │   │   │   └── prototipo-leve.jpg
│   │   │   ├── reforma-passo-2
│   │   │   │   ├── high-vista-0.jpg
│   │   │   │   ├── high-vista-1.jpg
│   │   │   │   ├── high-vista-2.jpg
│   │   │   │   ├── high-vista-3.jpg
│   │   │   │   ├── low-vista-0.jpg
│   │   │   │   ├── low-vista-1.jpg
│   │   │   │   ├── low-vista-2.jpg
│   │   │   │   └── low-vista-3.jpg
│   │   │   └── reforma-passo-3
│   │   │       ├── alto-antes-depois.jpg
│   │   │       ├── alto-de-perto.jpg
│   │   │       └── medio-e-minimo-depois.jpg
│   │   ├── melhorias
│   │   │   ├── MELHORIAS.md
│   │   │   ├── MELHORIAS_1.md
│   │   │   ├── MELHORIAS_2.md
│   │   │   └── README.md
│   │   ├── provas
│   │   │   ├── F01
│   │   │   │   ├── 1-barraca.jpg
│   │   │   │   ├── 2-crianca.jpg
│   │   │   │   ├── 3-moedas.jpg
│   │   │   │   ├── 4-pe-de-cabra.jpg
│   │   │   │   ├── 5-cartao.jpg
│   │   │   │   ├── 6-cartao-escondido.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F02
│   │   │   │   ├── 1-cravar.jpg
│   │   │   │   ├── 2-juntar.jpg
│   │   │   │   ├── 3-cheio.jpg
│   │   │   │   ├── 4-soltar.jpg
│   │   │   │   ├── 5-voando.jpg
│   │   │   │   ├── 6-mochila.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F03
│   │   │   │   ├── 1-voando.jpg
│   │   │   │   ├── 2-preso.jpg
│   │   │   │   ├── 3-esticado.jpg
│   │   │   │   ├── 4-inclinado.jpg
│   │   │   │   ├── 5-solto.jpg
│   │   │   │   ├── 6-indo-embora.jpg
│   │   │   │   ├── 7-pneu-rolando.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F04
│   │   │   │   ├── 1-vazia.jpg
│   │   │   │   ├── 2-meia.jpg
│   │   │   │   ├── 3-na-faixa.jpg
│   │   │   │   ├── 4-jogando.jpg
│   │   │   │   ├── 5-torrao-no-ar.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F05
│   │   │   │   ├── 1-machado-levantado.jpg
│   │   │   │   ├── 2-machado-rachando.jpg
│   │   │   │   ├── 3-machado-duas-metades.jpg
│   │   │   │   ├── 4-marreta-levantada.jpg
│   │   │   │   ├── 5-marreta-riscos.jpg
│   │   │   │   ├── 6-marreta-pedacos.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F06
│   │   │   │   ├── 1-monte-sujo.jpg
│   │   │   │   ├── 2-metade.jpg
│   │   │   │   ├── 3-lavado.jpg
│   │   │   │   ├── 4-garrafa-antes.jpg
│   │   │   │   ├── 5-garrafa-empurrada.jpg
│   │   │   │   ├── 6-risco-no-lodo.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F07
│   │   │   │   ├── 1-tem-mas-outra-na-mao.jpg
│   │   │   │   ├── 2-nao-comprou.jpg
│   │   │   │   ├── 3-longe.jpg
│   │   │   │   ├── 4-clicou-errada.jpg
│   │   │   │   ├── 5-area-8-presa.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F08
│   │   │   │   ├── 1-antes.jpg
│   │   │   │   ├── 2-comeco.jpg
│   │   │   │   ├── 3-no-meio.jpg
│   │   │   │   ├── 4-tampa-caindo.jpg
│   │   │   │   ├── 5-fechada.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F09
│   │   │   │   ├── 1-ferramenta-com-nivel.jpg
│   │   │   │   ├── 2-ferramenta-que-falta.jpg
│   │   │   │   ├── 3-melhoria-comum.jpg
│   │   │   │   ├── 4-sem-dinheiro.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F10
│   │   │   │   ├── 1-escovao-nivel-10.jpg
│   │   │   │   ├── 2-rastelo.jpg
│   │   │   │   ├── 3-pegador.jpg
│   │   │   │   ├── 4-pa.jpg
│   │   │   │   ├── 5-gancho.jpg
│   │   │   │   ├── 6-mangueira.jpg
│   │   │   │   ├── 7-machado.jpg
│   │   │   │   ├── 8-marreta.jpg
│   │   │   │   ├── 9-pe-de-cabra.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F11
│   │   │   │   ├── 01-rastelo-5.jpg
│   │   │   │   ├── 02-rastelo-10.jpg
│   │   │   │   ├── 03-pegador-5.jpg
│   │   │   │   ├── 04-pegador-10.jpg
│   │   │   │   ├── 05-pa-5.jpg
│   │   │   │   ├── 06-pa-10.jpg
│   │   │   │   ├── 07-gancho-5.jpg
│   │   │   │   ├── 08-gancho-10.jpg
│   │   │   │   ├── 09-mangueira-5.jpg
│   │   │   │   ├── 10-mangueira-10.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F12
│   │   │   │   ├── 1-escovao.jpg
│   │   │   │   ├── 2-rastelo.jpg
│   │   │   │   ├── 3-pegador.jpg
│   │   │   │   ├── 4-pa.jpg
│   │   │   │   ├── 5-gancho.jpg
│   │   │   │   ├── 6-mangueira.jpg
│   │   │   │   ├── 7-machado.jpg
│   │   │   │   ├── 8-marreta.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F13
│   │   │   │   ├── 1-escovao.jpg
│   │   │   │   ├── 2-rastelo.jpg
│   │   │   │   ├── 3-pegador.jpg
│   │   │   │   ├── 4-pa.jpg
│   │   │   │   ├── 5-gancho.jpg
│   │   │   │   ├── 6-mangueira.jpg
│   │   │   │   ├── 7-machado.jpg
│   │   │   │   ├── 8-marreta.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F14
│   │   │   │   ├── 01-fechada.jpg
│   │   │   │   ├── 02-pe-de-cabra.jpg
│   │   │   │   ├── 03-primeira-tabua.jpg
│   │   │   │   ├── 04-segunda-tabua.jpg
│   │   │   │   ├── 05-soltou-no-meio.jpg
│   │   │   │   ├── 06-cartaz-e-lama.jpg
│   │   │   │   ├── 07-porta-subindo.jpg
│   │   │   │   ├── 08-porta-quase.jpg
│   │   │   │   ├── 09-aberta.jpg
│   │   │   │   ├── 10-depois-de-abrir-o-jogo.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F15
│   │   │   │   ├── 1-rua-sem-loja.jpg
│   │   │   │   ├── 2-rua-com-4.jpg
│   │   │   │   ├── 3-rua-com-8.jpg
│   │   │   │   ├── 4-vitrine.jpg
│   │   │   │   ├── 5-saquinho.jpg
│   │   │   │   ├── 6-moedas-saindo.jpg
│   │   │   │   ├── 7-moedas-chegando.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F16
│   │   │   │   ├── 1-banco.jpg
│   │   │   │   ├── 2-mesa-de-cafe.jpg
│   │   │   │   ├── 3-pipoca.jpg
│   │   │   │   ├── 4-canteiro.jpg
│   │   │   │   ├── 5-balanco.jpg
│   │   │   │   ├── 6-ponto-de-onibus.jpg
│   │   │   │   ├── 7-poste.jpg
│   │   │   │   ├── 8-fonte.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F17
│   │   │   │   ├── 1-andando.jpg
│   │   │   │   ├── 2-respirando-parado.jpg
│   │   │   │   ├── 3-acenando.jpg
│   │   │   │   ├── 4-comemorando.jpg
│   │   │   │   ├── 5-sentados.jpg
│   │   │   │   ├── 6-olhando-para-a-pessoa.jpg
│   │   │   │   ├── 7-a-praca-com-gente.jpg
│   │   │   │   ├── 8-chegando-do-canto.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F18
│   │   │   │   ├── 1-seguindo.jpg
│   │   │   │   ├── 2-sentado.jpg
│   │   │   │   ├── 3-apontando.jpg
│   │   │   │   ├── 4-carinho.jpg
│   │   │   │   ├── 5-gato-dormindo.jpg
│   │   │   │   ├── 6-gato-fugindo.jpg
│   │   │   │   ├── 7-no-parque.jpg
│   │   │   │   ├── 8-na-feira.jpg
│   │   │   │   ├── 9-opcao.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F19
│   │   │   │   ├── 1-sinal-de-longe.jpg
│   │   │   │   ├── 10-contorno-no-alvo.jpg
│   │   │   │   ├── 2-cartao-de-fala.jpg
│   │   │   │   ├── 3-aceito.jpg
│   │   │   │   ├── 4-contorno-e-prazo.jpg
│   │   │   │   ├── 5-seta-na-borda.jpg
│   │   │   │   ├── 6-cumprido.jpg
│   │   │   │   ├── 7-escondido-com-J.jpg
│   │   │   │   ├── 8-escala-80.jpg
│   │   │   │   ├── 9-escala-140.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F20
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F21
│   │   │   │   ├── 1-praca-no-meio.jpg
│   │   │   │   ├── 2-mouse-na-loja.jpg
│   │   │   │   ├── 3-livraria-aberta.jpg
│   │   │   │   ├── 4-cidade.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F22
│   │   │   │   ├── 1-segundo.jpg
│   │   │   │   ├── 15-segundo.jpg
│   │   │   │   ├── 4-segundo.jpg
│   │   │   │   ├── 8-segundo.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F23
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F24
│   │   │   │   ├── 1-feira-falta-limpar.jpg
│   │   │   │   ├── 2-feira-falta-dinheiro.jpg
│   │   │   │   ├── 3-feira-pode-abrir.jpg
│   │   │   │   ├── 4-feira-abrindo.jpg
│   │   │   │   ├── 5-feira-aberta-cenario.jpg
│   │   │   │   ├── 6-portao-parque.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F25
│   │   │   │   ├── 1-praca-angulo.jpg
│   │   │   │   ├── 2-feira-mesmo-angulo.jpg
│   │   │   │   ├── 3-soltos-de-perto.jpg
│   │   │   │   ├── 4-agua-cheia.jpg
│   │   │   │   ├── 5-agua-baixa.jpg
│   │   │   │   ├── 6-moeda-antiga.jpg
│   │   │   │   ├── 7-area-limpa.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F26
│   │   │   │   ├── 1-altura-1.jpg
│   │   │   │   ├── 2-altura-2.jpg
│   │   │   │   ├── 3-altura-3.jpg
│   │   │   │   ├── 4-altura-4.jpg
│   │   │   │   ├── 5-virando-na-cacamba.jpg
│   │   │   │   ├── 6-anel-de-chamar.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F27
│   │   │   │   ├── 1-antes.jpg
│   │   │   │   ├── 2-pes.jpg
│   │   │   │   ├── 3-tampo.jpg
│   │   │   │   ├── 4-lona.jpg
│   │   │   │   ├── 5-frutas.jpg
│   │   │   │   ├── 6-pronta.jpg
│   │   │   │   ├── 7-feira-com-4.jpg
│   │   │   │   ├── 8-feira-com-8.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F28
│   │   │   │   ├── 1-piano.jpg
│   │   │   │   ├── 2-maquina.jpg
│   │   │   │   ├── 3-sinuca.jpg
│   │   │   │   ├── 4-arquivo.jpg
│   │   │   │   ├── 5-betoneira.jpg
│   │   │   │   ├── 6-fliperama.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F29
│   │   │   │   ├── 1-barco-arrastando.jpg
│   │   │   │   ├── 2-piscina-murchando.jpg
│   │   │   │   ├── 3-caixa-derramando.jpg
│   │   │   │   ├── 4-praca.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F30
│   │   │   │   ├── 1-feira-cheia.jpg
│   │   │   │   ├── 2-jorge-no-peixe.jpg
│   │   │   │   ├── 3-cida-carrinho.jpg
│   │   │   │   ├── 4-leo-correndo.jpg
│   │   │   │   ├── 5-fregues.jpg
│   │   │   │   ├── 6-caramelo.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F31
│   │   │   │   ├── prova.md
│   │   │   │   ├── saida.txt
│   │   │   │   └── tomates.jpg
│   │   │   ├── F32
│   │   │   │   ├── 0-sujo.jpg
│   │   │   │   ├── 1-segundo-0.jpg
│   │   │   │   ├── 2-segundo-1.jpg
│   │   │   │   ├── 3-segundo-2.jpg
│   │   │   │   ├── 4-segundo-3.jpg
│   │   │   │   ├── 5-segundo-4-e-meio.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F33
│   │   │   │   ├── 1-cova.jpg
│   │   │   │   ├── 2-pa-cravando.jpg
│   │   │   │   ├── 3-tronco.jpg
│   │   │   │   ├── 4-subindo.jpg
│   │   │   │   ├── 5-copa-passando.jpg
│   │   │   │   ├── 6-pronta-com-gramado.jpg
│   │   │   │   ├── 7-regada-maior.jpg
│   │   │   │   ├── 8-depois-de-abrir.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F34
│   │   │   │   ├── 0-crianca-na-gangorra.jpg
│   │   │   │   ├── 0-crianca-no-escorregador-1.jpg
│   │   │   │   ├── 0-crianca-no-escorregador-2.jpg
│   │   │   │   ├── 0-criancas-no-balanco-e-no-escorregador.jpg
│   │   │   │   ├── 1-balanco-1.jpg
│   │   │   │   ├── 1-balanco-2.jpg
│   │   │   │   ├── 2-gangorra-1.jpg
│   │   │   │   ├── 2-gangorra-2.jpg
│   │   │   │   ├── 3-escorregador-1.jpg
│   │   │   │   ├── 3-escorregador-2.jpg
│   │   │   │   ├── 4-coreto-1.jpg
│   │   │   │   ├── 4-coreto-2.jpg
│   │   │   │   ├── 5-conquista-dos-quatro.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F35
│   │   │   │   ├── 1-xadrez.jpg
│   │   │   │   ├── 2-piquenique.jpg
│   │   │   │   ├── 3-coreto.jpg
│   │   │   │   ├── 4-parque-cheio.jpg
│   │   │   │   ├── 5-caramelo-osso.jpg
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F36
│   │   │   │   ├── 1-faixa-praca.jpg
│   │   │   │   ├── 2-faixa-feira.jpg
│   │   │   │   ├── 3-faixa-parque.jpg
│   │   │   │   ├── 4-festa-na-fonte.jpg
│   │   │   │   ├── 5-fogos.jpg
│   │   │   │   ├── 6-tela-final.jpg
│   │   │   │   ├── 7-tela-final-par-da-feira.jpg
│   │   │   │   ├── 8-andando-depois.jpg
│   │   │   │   ├── 9-trofeu-na-prateleira.jpg
│   │   │   │   └── prova.md
│   │   │   ├── F37
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F38
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F39
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F40
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F41
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F42
│   │   │   │   ├── 1-leve-praca.jpg
│   │   │   │   ├── 1-loja-fechada.jpg
│   │   │   │   ├── 2-leve-agua.jpg
│   │   │   │   ├── 2-loja-abrindo.jpg
│   │   │   │   ├── 3-leve-feira.jpg
│   │   │   │   ├── 3-loja-aberta.jpg
│   │   │   │   ├── 4-leve-parque.jpg
│   │   │   │   ├── 4-portao-da-feira.jpg
│   │   │   │   ├── 5-prateleira-vazia.jpg
│   │   │   │   ├── 6-prateleira-com-achados.jpg
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F43
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F44
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F46
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F47
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F48
│   │   │   │   ├── 1-tela-com-os-botoes.jpg
│   │   │   │   ├── 2-ajuda-limpe.jpg
│   │   │   │   ├── 3-ajuda-praca-viva.jpg
│   │   │   │   ├── 4-ajuda-feira.jpg
│   │   │   │   ├── 5-ajuda-parque.jpg
│   │   │   │   ├── controle.txt
│   │   │   │   └── prova.md
│   │   │   ├── F49
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F50
│   │   │   │   ├── prova.md
│   │   │   │   └── saida.txt
│   │   │   ├── F51
│   │   │   │   ├── 1-comeco.jpg
│   │   │   │   ├── 2-praca.jpg
│   │   │   │   ├── 3-feira.jpg
│   │   │   │   ├── 4-parque.jpg
│   │   │   │   ├── 5-menu-f8.jpg
│   │   │   │   └── prova.md
│   │   │   └── F53
│   │   │       ├── prova.md
│   │   │       └── saida.txt
│   │   ├── relatorios
│   │   │   ├── DECISOES.md
│   │   │   ├── README.md
│   │   │   ├── SONS.md
│   │   │   ├── TESTE-FINAL.md
│   │   │   ├── avaliacao-tecnica-arquivos.md
│   │   │   ├── avaliacao-tecnica.md
│   │   │   ├── defeitos-lote-6.md
│   │   │   ├── desempenho-lote-1.md
│   │   │   ├── desempenho-lote-10.md
│   │   │   ├── desempenho-lote-2.md
│   │   │   ├── desempenho-lote-3.md
│   │   │   ├── desempenho-lote-5.md
│   │   │   ├── desempenho-lote-6.md
│   │   │   ├── desempenho-lote-7.md
│   │   │   ├── modelos-leves.md
│   │   │   ├── numeros-antes-lote-10.md
│   │   │   ├── partida-do-dono-lote-6.md
│   │   │   ├── preparacao-lote-7.md
│   │   │   ├── reforma-leve.md
│   │   │   ├── ritmo-lote-10.md
│   │   │   ├── ritmo-lote-5.md
│   │   │   ├── ritmo-lote-6.md
│   │   │   ├── ritmo-lote-9.md
│   │   │   ├── ritmo.md
│   │   │   ├── sobras-lote-6.md
│   │   │   ├── telas
│   │   │   │   ├── camada-completa-1280x720.jpg
│   │   │   │   ├── camada-completa-1920x1080.jpg
│   │   │   │   ├── camada-completa-2560x1080.jpg
│   │   │   │   ├── colecao-1280x720.jpg
│   │   │   │   ├── colecao-1920x1080.jpg
│   │   │   │   ├── colecao-2560x1080.jpg
│   │   │   │   ├── confirmacao-1280x720.jpg
│   │   │   │   ├── confirmacao-1920x1080.jpg
│   │   │   │   ├── confirmacao-2560x1080.jpg
│   │   │   │   ├── conquistas-1280x720.jpg
│   │   │   │   ├── conquistas-1920x1080.jpg
│   │   │   │   ├── conquistas-2560x1080.jpg
│   │   │   │   ├── creditos-1280x720.jpg
│   │   │   │   ├── creditos-1920x1080.jpg
│   │   │   │   ├── creditos-2560x1080.jpg
│   │   │   │   ├── loja-1280x720.jpg
│   │   │   │   ├── loja-1920x1080.jpg
│   │   │   │   ├── loja-2560x1080.jpg
│   │   │   │   ├── menu-1280x720.jpg
│   │   │   │   ├── menu-1920x1080.jpg
│   │   │   │   ├── menu-2560x1080.jpg
│   │   │   │   ├── opcoes-1280x720.jpg
│   │   │   │   ├── opcoes-1920x1080.jpg
│   │   │   │   ├── opcoes-2560x1080.jpg
│   │   │   │   ├── pausa-1280x720.jpg
│   │   │   │   ├── pausa-1920x1080.jpg
│   │   │   │   ├── pausa-2560x1080.jpg
│   │   │   │   ├── praca-1280x720.jpg
│   │   │   │   ├── praca-1920x1080.jpg
│   │   │   │   ├── praca-2560x1080.jpg
│   │   │   │   ├── resultado-1280x720.jpg
│   │   │   │   ├── resultado-1920x1080.jpg
│   │   │   │   └── resultado-2560x1080.jpg
│   │   │   ├── teste-lote-1.md
│   │   │   ├── teste-lote-2.md
│   │   │   ├── teste-lote-3.md
│   │   │   ├── teste-lote-5.md
│   │   │   ├── teste-lote-6.md
│   │   │   ├── teste-lote-7.md
│   │   │   ├── teste-lote-8.md
│   │   │   ├── teste-lote-9.md
│   │   │   └── teste-praca-aberta.md
│   │   └── update_roadmap.py
│   ├── roadmaps
│   │   ├── lancamento.md
│   │   ├── lote-10.md
│   │   ├── lote-2.md
│   │   ├── lote-3.md
│   │   ├── lote-4.md
│   │   ├── lote-5.md
│   │   ├── lote-6.md
│   │   ├── lote-7.md
│   │   ├── lote-8.md
│   │   ├── lote-9-pacote.md
│   │   └── lote-9.md
│   ├── sons-que-faltam.md
│   └── tecnico.md
├── fila.local
├── index.html
├── lote-10.zip
├── package-lock.json
├── package.json
├── public
│   ├── apple-touch-icon.png
│   ├── audio
│   │   ├── .gitkeep
│   │   ├── LICENSES.md
│   │   ├── ambient
│   │   │   ├── LEIA.md
│   │   │   ├── life
│   │   │   │   ├── bicicleta_1.wav
│   │   │   │   ├── bicicleta_2.wav
│   │   │   │   ├── bicicleta_3.wav
│   │   │   │   ├── cachorro_1.wav
│   │   │   │   ├── cachorro_2.wav
│   │   │   │   ├── cachorro_3.wav
│   │   │   │   ├── passaro_1.wav
│   │   │   │   ├── passaro_2.wav
│   │   │   │   ├── passaro_3.wav
│   │   │   │   ├── passaro_4.wav
│   │   │   │   ├── sino_1.wav
│   │   │   │   ├── sino_2.wav
│   │   │   │   └── sino_3.wav
│   │   │   └── loops
│   │   │       ├── agua_correndo_loop.ogg
│   │   │       ├── agua_parada_loop.ogg
│   │   │       ├── cidade_loop.ogg
│   │   │       ├── conversa_loop.ogg
│   │   │       ├── feira.ogg
│   │   │       ├── fonte_loop.ogg
│   │   │       ├── grilos_loop.ogg
│   │   │       ├── parque.ogg
│   │   │       ├── passaros_loop.ogg
│   │   │       └── vento_loop.ogg
│   │   ├── music
│   │   │   ├── feira.ogg
│   │   │   ├── festa.ogg
│   │   │   ├── finale.wav
│   │   │   ├── game-calm.wav
│   │   │   ├── game-full.wav
│   │   │   ├── game-percussion.wav
│   │   │   ├── menu.wav
│   │   │   └── parque.ogg
│   │   └── sfx
│   │       ├── LEIA.md
│   │       ├── achados
│   │       │   ├── mochila_cheia_1.wav
│   │       │   ├── mochila_cheia_2.wav
│   │       │   ├── mochila_cheia_3.wav
│   │       │   ├── mochila_cheia_4.wav
│   │       │   ├── raro_1.wav
│   │       │   ├── raro_2.wav
│   │       │   └── raro_3.wav
│   │       ├── ambience
│   │       │   └── ambience.wav
│   │       ├── arrancar
│   │       │   ├── cai_no_caminhao_1.wav
│   │       │   ├── cai_no_caminhao_2.wav
│   │       │   ├── cai_no_caminhao_3.wav
│   │       │   ├── cai_no_caminhao_4.wav
│   │       │   ├── fliperama.ogg
│   │       │   ├── forca_loop.wav
│   │       │   ├── piano_1.ogg
│   │       │   ├── piano_2.ogg
│   │       │   ├── piano_3.ogg
│   │       │   ├── piscina_1.ogg
│   │       │   ├── piscina_2.ogg
│   │       │   ├── solta_1.wav
│   │       │   ├── solta_2.wav
│   │       │   └── solta_3.wav
│   │       ├── bin
│   │       │   ├── drop-1.wav
│   │       │   ├── drop-2.wav
│   │       │   ├── drop-3.wav
│   │       │   └── drop-4.wav
│   │       ├── brinquedos
│   │       │   ├── balanco_1.ogg
│   │       │   ├── balanco_2.ogg
│   │       │   ├── coreto.ogg
│   │       │   ├── crianca_ri_1.ogg
│   │       │   ├── crianca_ri_2.ogg
│   │       │   ├── escorregador_1.ogg
│   │       │   ├── escorregador_2.ogg
│   │       │   ├── gangorra_1.ogg
│   │       │   └── gangorra_2.ogg
│   │       ├── carrinho
│   │       │   └── rodando_loop.ogg
│   │       ├── catar
│   │       │   ├── folha_1.wav
│   │       │   ├── folha_2.wav
│   │       │   ├── folha_3.wav
│   │       │   ├── folha_4.wav
│   │       │   ├── garrafa_1.wav
│   │       │   ├── garrafa_2.wav
│   │       │   ├── garrafa_3.wav
│   │       │   ├── lata_1.wav
│   │       │   ├── lata_2.wav
│   │       │   ├── lata_3.wav
│   │       │   ├── lata_4.wav
│   │       │   ├── mochila_1.wav
│   │       │   ├── mochila_2.wav
│   │       │   ├── mochila_3.wav
│   │       │   ├── mochila_4.wav
│   │       │   ├── papel_1.wav
│   │       │   ├── papel_2.wav
│   │       │   ├── papel_3.wav
│   │       │   ├── papel_4.wav
│   │       │   ├── plastico_1.wav
│   │       │   ├── plastico_2.wav
│   │       │   ├── plastico_3.wav
│   │       │   └── plastico_4.wav
│   │       ├── chamado
│   │       │   ├── aceitar.ogg
│   │       │   ├── concluir.ogg
│   │       │   └── oferta.ogg
│   │       ├── conserto
│   │       │   ├── barraca_1.ogg
│   │       │   ├── barraca_2.ogg
│   │       │   ├── martelada_1.ogg
│   │       │   ├── martelada_2.ogg
│   │       │   ├── martelada_3.ogg
│   │       │   └── martelada_4.ogg
│   │       ├── feira
│   │       │   ├── vendedor_laranja.ogg
│   │       │   ├── vendedor_pastel.ogg
│   │       │   └── vendedor_peixe.ogg
│   │       ├── festa
│   │       │   ├── cidade_limpa.ogg
│   │       │   ├── fogos.ogg
│   │       │   └── regiao_limpa.ogg
│   │       ├── lavar
│   │       │   ├── esfregar_loop.wav
│   │       │   ├── jato_loop.wav
│   │       │   ├── limpo_1.wav
│   │       │   ├── limpo_2.wav
│   │       │   └── limpo_3.wav
│   │       ├── loja
│   │       │   ├── abrir_1.wav
│   │       │   ├── abrir_2.wav
│   │       │   ├── abrir_3.wav
│   │       │   ├── abrir_4.wav
│   │       │   ├── aluguel_1.ogg
│   │       │   ├── aluguel_2.ogg
│   │       │   ├── comprar_1.wav
│   │       │   ├── comprar_2.wav
│   │       │   ├── comprar_3.wav
│   │       │   ├── comprar_4.wav
│   │       │   ├── moedas_saltando_1.ogg
│   │       │   ├── moedas_saltando_2.ogg
│   │       │   ├── pe_de_cabra_1.ogg
│   │       │   ├── pe_de_cabra_2.ogg
│   │       │   ├── pe_de_cabra_3.ogg
│   │       │   ├── porta_aco_1.ogg
│   │       │   ├── porta_aco_2.ogg
│   │       │   ├── tabua_1.ogg
│   │       │   ├── tabua_2.ogg
│   │       │   ├── tabua_3.ogg
│   │       │   ├── tabua_4.ogg
│   │       │   ├── vender_1.wav
│   │       │   ├── vender_2.wav
│   │       │   ├── vender_3.wav
│   │       │   └── vender_4.wav
│   │       ├── menu
│   │       │   ├── cartao.ogg
│   │       │   ├── clique_1.wav
│   │       │   ├── clique_2.wav
│   │       │   ├── clique_3.wav
│   │       │   ├── nao_pode_1.wav
│   │       │   ├── nao_pode_2.wav
│   │       │   ├── nao_pode_3.wav
│   │       │   └── nao_pode_4.wav
│   │       ├── monte
│   │       │   ├── concreto_1.wav
│   │       │   ├── concreto_2.wav
│   │       │   ├── concreto_3.wav
│   │       │   ├── folhas_1.wav
│   │       │   ├── folhas_2.wav
│   │       │   ├── folhas_3.wav
│   │       │   ├── folhas_4.wav
│   │       │   ├── garrafas_1.wav
│   │       │   ├── garrafas_2.wav
│   │       │   ├── garrafas_3.wav
│   │       │   ├── lama_1.wav
│   │       │   ├── lama_2.wav
│   │       │   ├── lama_3.wav
│   │       │   ├── lama_4.wav
│   │       │   ├── madeira_1.wav
│   │       │   ├── madeira_2.wav
│   │       │   ├── madeira_3.wav
│   │       │   ├── madeira_4.wav
│   │       │   ├── metal_1.wav
│   │       │   ├── metal_2.wav
│   │       │   ├── metal_3.wav
│   │       │   ├── pneus_1.wav
│   │       │   ├── pneus_2.wav
│   │       │   ├── pneus_3.wav
│   │       │   ├── pneus_4.wav
│   │       │   ├── sacolas_1.wav
│   │       │   ├── sacolas_2.wav
│   │       │   ├── sacolas_3.wav
│   │       │   └── sacolas_4.wav
│   │       ├── passos
│   │       │   ├── agua_1.wav
│   │       │   ├── agua_2.wav
│   │       │   ├── agua_3.wav
│   │       │   ├── calcada_1.wav
│   │       │   ├── calcada_2.wav
│   │       │   ├── calcada_3.wav
│   │       │   ├── deck_1.wav
│   │       │   ├── deck_2.wav
│   │       │   ├── deck_3.wav
│   │       │   ├── deck_4.wav
│   │       │   ├── grama_1.wav
│   │       │   ├── grama_2.wav
│   │       │   ├── grama_3.wav
│   │       │   ├── grama_4.wav
│   │       │   ├── molhado_1.wav
│   │       │   ├── molhado_2.wav
│   │       │   ├── molhado_3.wav
│   │       │   ├── terra_1.ogg
│   │       │   ├── terra_2.ogg
│   │       │   ├── terra_3.ogg
│   │       │   └── terra_4.ogg
│   │       ├── plantio
│   │       │   ├── cravar.ogg
│   │       │   ├── plantar_1.ogg
│   │       │   ├── plantar_2.ogg
│   │       │   ├── regar_1.ogg
│   │       │   ├── regar_2.ogg
│   │       │   └── regar_3.ogg
│   │       ├── plaza
│   │       │   ├── big-1.wav
│   │       │   ├── big-2.wav
│   │       │   ├── big-3.wav
│   │       │   ├── blower.wav
│   │       │   ├── drain-open.wav
│   │       │   ├── pick-1.wav
│   │       │   ├── pick-2.wav
│   │       │   ├── pick-3.wav
│   │       │   ├── scrub.wav
│   │       │   ├── sweep.wav
│   │       │   └── truck.wav
│   │       ├── prizes
│   │       │   ├── achievement.wav
│   │       │   ├── count.wav
│   │       │   ├── layer.wav
│   │       │   ├── rare.wav
│   │       │   └── tool.wav
│   │       ├── pull
│   │       │   ├── pull-bags-1.wav
│   │       │   ├── pull-bags-2.wav
│   │       │   ├── pull-bags-3.wav
│   │       │   ├── pull-bags-4.wav
│   │       │   ├── pull-bottles-1.wav
│   │       │   ├── pull-bottles-2.wav
│   │       │   ├── pull-bottles-3.wav
│   │       │   ├── pull-bottles-4.wav
│   │       │   ├── pull-concrete-1.wav
│   │       │   ├── pull-concrete-2.wav
│   │       │   ├── pull-concrete-3.wav
│   │       │   ├── pull-concrete-4.wav
│   │       │   ├── pull-leaves-1.wav
│   │       │   ├── pull-leaves-2.wav
│   │       │   ├── pull-leaves-3.wav
│   │       │   ├── pull-leaves-4.wav
│   │       │   ├── pull-metal-1.wav
│   │       │   ├── pull-metal-2.wav
│   │       │   ├── pull-metal-3.wav
│   │       │   ├── pull-metal-4.wav
│   │       │   ├── pull-mud-1.wav
│   │       │   ├── pull-mud-2.wav
│   │       │   ├── pull-mud-3.wav
│   │       │   ├── pull-mud-4.wav
│   │       │   ├── pull-tires-1.wav
│   │       │   ├── pull-tires-2.wav
│   │       │   ├── pull-tires-3.wav
│   │       │   ├── pull-tires-4.wav
│   │       │   ├── pull-wood-1.wav
│   │       │   ├── pull-wood-2.wav
│   │       │   ├── pull-wood-3.wav
│   │       │   └── pull-wood-4.wav
│   │       ├── ralo
│   │       │   ├── area_limpa_1.wav
│   │       │   ├── area_limpa_2.wav
│   │       │   ├── area_limpa_3.wav
│   │       │   ├── area_limpa_4.wav
│   │       │   ├── grade_abre_1.wav
│   │       │   ├── grade_abre_2.wav
│   │       │   ├── grade_abre_3.wav
│   │       │   ├── grade_abre_4.wav
│   │       │   ├── redemoinho_1.wav
│   │       │   ├── redemoinho_2.wav
│   │       │   └── redemoinho_3.wav
│   │       ├── regiao
│   │       │   ├── cortina_1.ogg
│   │       │   └── cortina_2.ogg
│   │       ├── release
│   │       │   ├── release-bags-1.wav
│   │       │   ├── release-bags-2.wav
│   │       │   ├── release-bags-3.wav
│   │       │   ├── release-bottles-1.wav
│   │       │   ├── release-bottles-2.wav
│   │       │   ├── release-bottles-3.wav
│   │       │   ├── release-concrete-1.wav
│   │       │   ├── release-concrete-2.wav
│   │       │   ├── release-concrete-3.wav
│   │       │   ├── release-leaves-1.wav
│   │       │   ├── release-leaves-2.wav
│   │       │   ├── release-leaves-3.wav
│   │       │   ├── release-metal-1.wav
│   │       │   ├── release-metal-2.wav
│   │       │   ├── release-metal-3.wav
│   │       │   ├── release-mud-1.wav
│   │       │   ├── release-mud-2.wav
│   │       │   ├── release-mud-3.wav
│   │       │   ├── release-tires-1.wav
│   │       │   ├── release-tires-2.wav
│   │       │   ├── release-tires-3.wav
│   │       │   ├── release-wood-1.wav
│   │       │   ├── release-wood-2.wav
│   │       │   └── release-wood-3.wav
│   │       ├── steps
│   │       │   ├── stone.wav
│   │       │   ├── water-1.wav
│   │       │   ├── water-2.wav
│   │       │   ├── water-3.wav
│   │       │   └── wood.wav
│   │       ├── succao
│   │       │   ├── entrou_1.wav
│   │       │   ├── entrou_2.wav
│   │       │   ├── entrou_3.wav
│   │       │   ├── entrou_4.wav
│   │       │   └── puxando_loop.wav
│   │       ├── tools
│   │       │   ├── hand.wav
│   │       │   ├── hook.wav
│   │       │   ├── hose.wav
│   │       │   ├── shovel.wav
│   │       │   └── suction.wav
│   │       ├── ui
│   │       │   ├── backpack-full.wav
│   │       │   ├── button.wav
│   │       │   ├── buy.wav
│   │       │   ├── coin.wav
│   │       │   └── no-money.wav
│   │       ├── varrer
│   │       │   ├── rastelo_loop.wav
│   │       │   ├── soprador_loop.wav
│   │       │   └── vassoura_loop.wav
│   │       └── water
│   │           ├── draining.wav
│   │           ├── still.wav
│   │           └── whirl.wav
│   ├── baked
│   │   ├── light-market.bin
│   │   ├── light-market.json
│   │   ├── light-park.bin
│   │   ├── light-park.json
│   │   ├── light.bin
│   │   └── light.json
│   ├── compartilhar.jpg
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── fonts
│   │   ├── OFL.txt
│   │   ├── barlow-500.woff2
│   │   ├── barlow-600.woff2
│   │   ├── barlow-700.woff2
│   │   ├── barlow-condensed-600.woff2
│   │   ├── barlow-condensed-700.woff2
│   │   ├── barlow-condensed-800.woff2
│   │   └── barlow-condensed-900.woff2
│   ├── icon-192.png
│   ├── icon-512.png
│   ├── icons
│   │   ├── 3d
│   │   │   ├── LEIA.md
│   │   │   ├── areas
│   │   │   │   ├── bags.webp
│   │   │   │   ├── bottles.webp
│   │   │   │   ├── concrete.webp
│   │   │   │   ├── leaves.webp
│   │   │   │   ├── metal.webp
│   │   │   │   ├── mud.webp
│   │   │   │   ├── tires.webp
│   │   │   │   └── wood.webp
│   │   │   ├── big
│   │   │   │   ├── arcade.webp
│   │   │   │   ├── bathtub.webp
│   │   │   │   ├── concrete-mixer.webp
│   │   │   │   ├── filing-cabinet.webp
│   │   │   │   ├── fridge.webp
│   │   │   │   ├── kiddie-pool.webp
│   │   │   │   ├── mattress.webp
│   │   │   │   ├── old-tv.webp
│   │   │   │   ├── piano.webp
│   │   │   │   ├── pool-table.webp
│   │   │   │   ├── rowboat.webp
│   │   │   │   ├── shopping-cart.webp
│   │   │   │   ├── sofa.webp
│   │   │   │   ├── stove.webp
│   │   │   │   ├── toilet.webp
│   │   │   │   ├── tractor-tire.webp
│   │   │   │   ├── vending-machine.webp
│   │   │   │   ├── wardrobe.webp
│   │   │   │   ├── washing-machine.webp
│   │   │   │   └── water-tank.webp
│   │   │   ├── people
│   │   │   │   ├── baker.webp
│   │   │   │   ├── cat.webp
│   │   │   │   ├── dog.webp
│   │   │   │   ├── grandma.webp
│   │   │   │   ├── kid.webp
│   │   │   │   └── man.webp
│   │   │   ├── portraits
│   │   │   │   ├── baker.webp
│   │   │   │   ├── cat.webp
│   │   │   │   ├── dog.webp
│   │   │   │   ├── grandma.webp
│   │   │   │   ├── kid.webp
│   │   │   │   └── man.webp
│   │   │   ├── rares
│   │   │   │   ├── beach-chair.webp
│   │   │   │   ├── clover.webp
│   │   │   │   ├── flip-flop.webp
│   │   │   │   ├── fossil.webp
│   │   │   │   ├── garden-gnome.webp
│   │   │   │   ├── glasses.webp
│   │   │   │   ├── golden-bicycle.webp
│   │   │   │   ├── guitar.webp
│   │   │   │   ├── helmet.webp
│   │   │   │   ├── kite.webp
│   │   │   │   ├── message-bottle.webp
│   │   │   │   ├── nest.webp
│   │   │   │   ├── old-coin.webp
│   │   │   │   ├── old-phone.webp
│   │   │   │   ├── paddle.webp
│   │   │   │   ├── rubber-duck.webp
│   │   │   │   ├── safe.webp
│   │   │   │   ├── skateboard.webp
│   │   │   │   ├── soccer-ball.webp
│   │   │   │   ├── statue.webp
│   │   │   │   ├── trophy.webp
│   │   │   │   ├── umbrella.webp
│   │   │   │   ├── wallet.webp
│   │   │   │   └── watch.webp
│   │   │   ├── rares-locked
│   │   │   │   ├── beach-chair.webp
│   │   │   │   ├── clover.webp
│   │   │   │   ├── flip-flop.webp
│   │   │   │   ├── fossil.webp
│   │   │   │   ├── garden-gnome.webp
│   │   │   │   ├── glasses.webp
│   │   │   │   ├── golden-bicycle.webp
│   │   │   │   ├── guitar.webp
│   │   │   │   ├── helmet.webp
│   │   │   │   ├── kite.webp
│   │   │   │   ├── message-bottle.webp
│   │   │   │   ├── nest.webp
│   │   │   │   ├── old-coin.webp
│   │   │   │   ├── old-phone.webp
│   │   │   │   ├── paddle.webp
│   │   │   │   ├── rubber-duck.webp
│   │   │   │   ├── safe.webp
│   │   │   │   ├── skateboard.webp
│   │   │   │   ├── soccer-ball.webp
│   │   │   │   ├── statue.webp
│   │   │   │   ├── trophy.webp
│   │   │   │   ├── umbrella.webp
│   │   │   │   ├── wallet.webp
│   │   │   │   └── watch.webp
│   │   │   ├── shops
│   │   │   │   ├── bakery.webp
│   │   │   │   ├── bar.webp
│   │   │   │   ├── barber.webp
│   │   │   │   ├── bookstore.webp
│   │   │   │   ├── florist.webp
│   │   │   │   ├── icecream.webp
│   │   │   │   ├── market.webp
│   │   │   │   └── pharmacy.webp
│   │   │   ├── tools
│   │   │   │   ├── axe-2.webp
│   │   │   │   ├── axe-3.webp
│   │   │   │   ├── axe.webp
│   │   │   │   ├── broom.webp
│   │   │   │   ├── crowbar.webp
│   │   │   │   ├── floor-scrubber.webp
│   │   │   │   ├── grabber-2.webp
│   │   │   │   ├── grabber-3.webp
│   │   │   │   ├── grabber.webp
│   │   │   │   ├── hand-brush.webp
│   │   │   │   ├── hand.webp
│   │   │   │   ├── hook-2.webp
│   │   │   │   ├── hook-3.webp
│   │   │   │   ├── hook.webp
│   │   │   │   ├── hose-2.webp
│   │   │   │   ├── hose-3.webp
│   │   │   │   ├── hose.webp
│   │   │   │   ├── leaf-blower.webp
│   │   │   │   ├── mega-scrubber.webp
│   │   │   │   ├── mop.webp
│   │   │   │   ├── push-broom.webp
│   │   │   │   ├── rake-2.webp
│   │   │   │   ├── rake-3.webp
│   │   │   │   ├── rake.webp
│   │   │   │   ├── shovel-2.webp
│   │   │   │   ├── shovel-3.webp
│   │   │   │   ├── shovel.webp
│   │   │   │   ├── sledgehammer-2.webp
│   │   │   │   ├── sledgehammer-3.webp
│   │   │   │   ├── sledgehammer.webp
│   │   │   │   ├── squeegee.webp
│   │   │   │   ├── suction.webp
│   │   │   │   └── wheelbarrow.webp
│   │   │   ├── trash
│   │   │   │   ├── apple-core.webp
│   │   │   │   ├── bag-black.webp
│   │   │   │   ├── bag-recycle.webp
│   │   │   │   ├── bag-torn.webp
│   │   │   │   ├── bag-white.webp
│   │   │   │   ├── banana-peel.webp
│   │   │   │   ├── bike-wheel.webp
│   │   │   │   ├── bottle-crushed.webp
│   │   │   │   ├── bottle.webp
│   │   │   │   ├── branch.webp
│   │   │   │   ├── bricks.webp
│   │   │   │   ├── bucket.webp
│   │   │   │   ├── can.webp
│   │   │   │   ├── cardboard-box.webp
│   │   │   │   ├── chair-broken.webp
│   │   │   │   ├── concrete-block.webp
│   │   │   │   ├── concrete-pipe.webp
│   │   │   │   ├── concrete-rebar.webp
│   │   │   │   ├── crate-broken.webp
│   │   │   │   ├── egg-carton.webp
│   │   │   │   ├── fish-bone.webp
│   │   │   │   ├── flower-pot.webp
│   │   │   │   ├── fruit-net.webp
│   │   │   │   ├── frying-pan.webp
│   │   │   │   ├── gear.webp
│   │   │   │   ├── glass-bottle.webp
│   │   │   │   ├── hubcap.webp
│   │   │   │   ├── inner-tube.webp
│   │   │   │   ├── jar.webp
│   │   │   │   ├── jug.webp
│   │   │   │   ├── leaf-thin.webp
│   │   │   │   ├── leaf-wide.webp
│   │   │   │   ├── log.webp
│   │   │   │   ├── metal-pipe.webp
│   │   │   │   ├── metal-sheet.webp
│   │   │   │   ├── milk-carton.webp
│   │   │   │   ├── mud-big.webp
│   │   │   │   ├── mud-roots.webp
│   │   │   │   ├── mud-slab.webp
│   │   │   │   ├── mud-small.webp
│   │   │   │   ├── newspaper.webp
│   │   │   │   ├── old-flowers.webp
│   │   │   │   ├── old-shoe.webp
│   │   │   │   ├── paint-can.webp
│   │   │   │   ├── pallet.webp
│   │   │   │   ├── palm-leaf.webp
│   │   │   │   ├── paper-cup.webp
│   │   │   │   ├── pine-cone.webp
│   │   │   │   ├── pizza-box.webp
│   │   │   │   ├── plank.webp
│   │   │   │   ├── rain-boot.webp
│   │   │   │   ├── sack-burlap.webp
│   │   │   │   ├── shampoo.webp
│   │   │   │   ├── snack-bag.webp
│   │   │   │   ├── stone.webp
│   │   │   │   ├── tile-shards.webp
│   │   │   │   ├── tin-can.webp
│   │   │   │   ├── tire-car.webp
│   │   │   │   ├── tire-half.webp
│   │   │   │   ├── tire-motorcycle.webp
│   │   │   │   └── twig-leaves.webp
│   │   │   └── upgrades
│   │   │       ├── backpack.webp
│   │   │       ├── boots.webp
│   │   │       ├── reach.webp
│   │   │       ├── sell-price.webp
│   │   │       ├── speed.webp
│   │   │       └── strength.webp
│   │   ├── clock.svg
│   │   ├── cross-full.svg
│   │   ├── cross-none.svg
│   │   ├── cross-pull.svg
│   │   ├── layer-bags.svg
│   │   ├── layer-bottles.svg
│   │   ├── layer-concrete.svg
│   │   ├── layer-leaves.svg
│   │   ├── layer-metal.svg
│   │   ├── layer-mud.svg
│   │   ├── layer-tires.svg
│   │   ├── layer-wood.svg
│   │   ├── star.svg
│   │   ├── tool-hand.svg
│   │   ├── tool-hook.svg
│   │   ├── tool-hose.svg
│   │   ├── tool-shovel.svg
│   │   ├── tool-suction.svg
│   │   ├── trash.svg
│   │   ├── ui-backpack.svg
│   │   ├── ui-check.svg
│   │   ├── ui-exit.svg
│   │   ├── ui-gear.svg
│   │   ├── ui-lock.svg
│   │   ├── ui-money.svg
│   │   ├── ui-sound.svg
│   │   ├── upgrade-backpack.svg
│   │   ├── upgrade-boots.svg
│   │   ├── upgrade-price.svg
│   │   ├── upgrade-reach.svg
│   │   ├── upgrade-speed.svg
│   │   ├── upgrade-strength.svg
│   │   └── upgrade.svg
│   ├── layouts
│   │   ├── region-market.json
│   │   └── region-park.json
│   ├── models
│   │   ├── big
│   │   │   ├── arcade.glb
│   │   │   ├── bathtub.glb
│   │   │   ├── concrete-mixer.glb
│   │   │   ├── filing-cabinet.glb
│   │   │   ├── fridge.glb
│   │   │   ├── kiddie-pool.glb
│   │   │   ├── mattress.glb
│   │   │   ├── old-tv.glb
│   │   │   ├── piano.glb
│   │   │   ├── pool-table.glb
│   │   │   ├── rowboat.glb
│   │   │   ├── shopping-cart.glb
│   │   │   ├── sofa.glb
│   │   │   ├── stove.glb
│   │   │   ├── toilet.glb
│   │   │   ├── tractor-tire.glb
│   │   │   ├── vending-machine.glb
│   │   │   ├── wardrobe.glb
│   │   │   ├── washing-machine.glb
│   │   │   └── water-tank.glb
│   │   ├── clog
│   │   │   ├── drain.glb
│   │   │   ├── final-plug.glb
│   │   │   ├── layer-1-leaves.glb
│   │   │   ├── layer-2-bags.glb
│   │   │   ├── layer-3-bottles.glb
│   │   │   ├── layer-4-mud.glb
│   │   │   ├── layer-5-wood.glb
│   │   │   ├── layer-6-tires.glb
│   │   │   ├── layer-7-metal.glb
│   │   │   ├── layer-8-concrete.glb
│   │   │   └── pipe.glb
│   │   ├── dirt
│   │   │   ├── moss-patch.glb
│   │   │   ├── mud-splat-a.glb
│   │   │   ├── mud-splat-b.glb
│   │   │   ├── mud-splat-c.glb
│   │   │   ├── oil-stain.glb
│   │   │   ├── puddle.glb
│   │   │   └── weeds.glb
│   │   ├── drains
│   │   │   ├── clog-leaves.glb
│   │   │   ├── clog-trash.glb
│   │   │   ├── drain-gutter.glb
│   │   │   └── drain-small.glb
│   │   ├── kit
│   │   │   ├── bollard.glb
│   │   │   ├── building-a-balcony.glb
│   │   │   ├── building-a-blank.glb
│   │   │   ├── building-a-windows.glb
│   │   │   ├── building-b-balcony.glb
│   │   │   ├── building-b-blank.glb
│   │   │   ├── building-b-windows.glb
│   │   │   ├── building-c-balcony.glb
│   │   │   ├── building-c-blank.glb
│   │   │   ├── building-c-windows.glb
│   │   │   ├── building-door.glb
│   │   │   ├── building-roof-tank.glb
│   │   │   ├── building-roof.glb
│   │   │   ├── building-shop-blue.glb
│   │   │   ├── building-shop-green.glb
│   │   │   ├── building-shop-red.glb
│   │   │   ├── curb-corner.glb
│   │   │   ├── curb-ramp.glb
│   │   │   ├── curb-straight.glb
│   │   │   ├── edge-pipe.glb
│   │   │   ├── edge-post.glb
│   │   │   ├── edge-ramp.glb
│   │   │   ├── edge-stairs.glb
│   │   │   ├── edge-wall.glb
│   │   │   ├── fence-gate.glb
│   │   │   ├── fence-post.glb
│   │   │   ├── fence-rail.glb
│   │   │   ├── floor-border-corner.glb
│   │   │   ├── floor-border.glb
│   │   │   ├── floor-brick.glb
│   │   │   ├── floor-center.glb
│   │   │   ├── floor-deck.glb
│   │   │   ├── floor-dirt.glb
│   │   │   ├── floor-drain.glb
│   │   │   ├── floor-grass.glb
│   │   │   ├── floor-large.glb
│   │   │   ├── floor-plain-b.glb
│   │   │   ├── floor-plain.glb
│   │   │   ├── floor-star.glb
│   │   │   ├── floor-wave.glb
│   │   │   ├── hedge-post.glb
│   │   │   ├── hedge.glb
│   │   │   ├── road-corner.glb
│   │   │   ├── road-cross.glb
│   │   │   ├── road-crosswalk.glb
│   │   │   ├── road-end.glb
│   │   │   ├── road-straight.glb
│   │   │   ├── road-tee.glb
│   │   │   ├── rope-post.glb
│   │   │   ├── rope-rail.glb
│   │   │   ├── shop-bakery.glb
│   │   │   ├── shop-bar.glb
│   │   │   ├── shop-barber.glb
│   │   │   ├── shop-bookstore.glb
│   │   │   ├── shop-closed.glb
│   │   │   ├── shop-florist.glb
│   │   │   ├── shop-icecream.glb
│   │   │   ├── shop-market.glb
│   │   │   ├── shop-pharmacy.glb
│   │   │   ├── sidewalk-plain.glb
│   │   │   ├── sidewalk-tree.glb
│   │   │   ├── wall-low-post.glb
│   │   │   └── wall-low.glb
│   │   ├── people
│   │   │   ├── baker.glb
│   │   │   ├── cat.glb
│   │   │   ├── dog.glb
│   │   │   ├── grandma.glb
│   │   │   ├── kid.glb
│   │   │   └── man.glb
│   │   ├── piles
│   │   │   ├── bags-long.glb
│   │   │   ├── bags-tall.glb
│   │   │   ├── bags.glb
│   │   │   ├── bottles-crates.glb
│   │   │   ├── bottles-long.glb
│   │   │   ├── bottles.glb
│   │   │   ├── leaves-garden.glb
│   │   │   ├── leaves-large.glb
│   │   │   ├── leaves-long.glb
│   │   │   ├── leaves-medium.glb
│   │   │   ├── leaves-small.glb
│   │   │   ├── leaves-tall.glb
│   │   │   ├── metal-long.glb
│   │   │   ├── metal-tall.glb
│   │   │   ├── metal.glb
│   │   │   ├── mixed.glb
│   │   │   ├── mud-long.glb
│   │   │   ├── mud-tall.glb
│   │   │   ├── mud.glb
│   │   │   ├── rubble-long.glb
│   │   │   ├── rubble-tall.glb
│   │   │   ├── rubble.glb
│   │   │   ├── tires-row.glb
│   │   │   ├── tires-stacks.glb
│   │   │   ├── tires.glb
│   │   │   ├── wood-pallets.glb
│   │   │   ├── wood-tepee.glb
│   │   │   └── wood.glb
│   │   ├── props
│   │   │   ├── bench-broken.glb
│   │   │   ├── bike-rack.glb
│   │   │   ├── bone.glb
│   │   │   ├── bus-stop-broken.glb
│   │   │   ├── bus-stop.glb
│   │   │   ├── bush.glb
│   │   │   ├── cafe-table-broken.glb
│   │   │   ├── cafe-table.glb
│   │   │   ├── chess-table.glb
│   │   │   ├── crate-tomato.glb
│   │   │   ├── crate-wood.glb
│   │   │   ├── flower-bed.glb
│   │   │   ├── fountain-broken.glb
│   │   │   ├── fountain.glb
│   │   │   ├── gazebo.glb
│   │   │   ├── grain-sacks.glb
│   │   │   ├── hydrant.glb
│   │   │   ├── lamp-globe.glb
│   │   │   ├── lamp-post-broken.glb
│   │   │   ├── mailbox.glb
│   │   │   ├── market-scale.glb
│   │   │   ├── monument.glb
│   │   │   ├── palm.glb
│   │   │   ├── phone-booth.glb
│   │   │   ├── picnic-table.glb
│   │   │   ├── planter-square-broken.glb
│   │   │   ├── planter-square.glb
│   │   │   ├── popcorn-cart-broken.glb
│   │   │   ├── popcorn-cart.glb
│   │   │   ├── recycling-bins.glb
│   │   │   ├── scoreboard.glb
│   │   │   ├── seesaw.glb
│   │   │   ├── shopping-trolley.glb
│   │   │   ├── slide.glb
│   │   │   ├── stall-fish.glb
│   │   │   ├── stall-fruit.glb
│   │   │   ├── stall-pastel.glb
│   │   │   ├── stop-sign.glb
│   │   │   ├── street-sign.glb
│   │   │   ├── swing-broken.glb
│   │   │   ├── swing.glb
│   │   │   ├── traffic-light.glb
│   │   │   └── tree-large.glb
│   │   ├── rares
│   │   │   ├── beach-chair.glb
│   │   │   ├── clover.glb
│   │   │   ├── flip-flop.glb
│   │   │   ├── fossil.glb
│   │   │   ├── garden-gnome.glb
│   │   │   ├── glasses.glb
│   │   │   ├── golden-bicycle.glb
│   │   │   ├── guitar.glb
│   │   │   ├── helmet.glb
│   │   │   ├── kite.glb
│   │   │   ├── message-bottle.glb
│   │   │   ├── nest.glb
│   │   │   ├── old-coin.glb
│   │   │   ├── old-phone.glb
│   │   │   ├── paddle.glb
│   │   │   ├── rubber-duck.glb
│   │   │   ├── safe.glb
│   │   │   ├── skateboard.glb
│   │   │   ├── soccer-ball.glb
│   │   │   ├── statue.glb
│   │   │   ├── trophy.glb
│   │   │   ├── umbrella.glb
│   │   │   ├── wallet.glb
│   │   │   └── watch.glb
│   │   ├── scenery
│   │   │   ├── bench.glb
│   │   │   ├── bicycle.glb
│   │   │   ├── building-a.glb
│   │   │   ├── building-b.glb
│   │   │   ├── building-c.glb
│   │   │   ├── car.glb
│   │   │   ├── cone.glb
│   │   │   ├── lamp-post.glb
│   │   │   ├── newsstand.glb
│   │   │   ├── planter.glb
│   │   │   ├── platform.glb
│   │   │   ├── plaza-floor.glb
│   │   │   ├── sidewalk.glb
│   │   │   ├── trash-bin.glb
│   │   │   ├── tree.glb
│   │   │   └── vacuum-truck.glb
│   │   ├── stations
│   │   │   ├── dumpster.glb
│   │   │   ├── shelf.glb
│   │   │   └── shop.glb
│   │   ├── tools
│   │   │   ├── axe-2.glb
│   │   │   ├── axe-3.glb
│   │   │   ├── axe.glb
│   │   │   ├── broom.glb
│   │   │   ├── crowbar.glb
│   │   │   ├── floor-scrubber.glb
│   │   │   ├── grabber-2.glb
│   │   │   ├── grabber-3.glb
│   │   │   ├── grabber.glb
│   │   │   ├── hand-brush.glb
│   │   │   ├── hand.glb
│   │   │   ├── hook-2.glb
│   │   │   ├── hook-3.glb
│   │   │   ├── hook.glb
│   │   │   ├── hose-2.glb
│   │   │   ├── hose-3.glb
│   │   │   ├── hose.glb
│   │   │   ├── leaf-blower.glb
│   │   │   ├── mega-scrubber.glb
│   │   │   ├── mop.glb
│   │   │   ├── push-broom.glb
│   │   │   ├── rake-2.glb
│   │   │   ├── rake-3.glb
│   │   │   ├── rake.glb
│   │   │   ├── shovel-2.glb
│   │   │   ├── shovel-3.glb
│   │   │   ├── shovel.glb
│   │   │   ├── sledgehammer-2.glb
│   │   │   ├── sledgehammer-3.glb
│   │   │   ├── sledgehammer.glb
│   │   │   ├── squeegee.glb
│   │   │   ├── suction.glb
│   │   │   └── wheelbarrow.glb
│   │   └── trash
│   │       ├── apple-core.glb
│   │       ├── bag-black.glb
│   │       ├── bag-recycle.glb
│   │       ├── bag-torn.glb
│   │       ├── bag-white.glb
│   │       ├── banana-peel.glb
│   │       ├── bike-wheel.glb
│   │       ├── bottle-crushed.glb
│   │       ├── bottle.glb
│   │       ├── branch.glb
│   │       ├── bricks.glb
│   │       ├── bucket.glb
│   │       ├── can.glb
│   │       ├── cardboard-box.glb
│   │       ├── chair-broken.glb
│   │       ├── concrete-block.glb
│   │       ├── concrete-pipe.glb
│   │       ├── concrete-rebar.glb
│   │       ├── crate-broken.glb
│   │       ├── egg-carton.glb
│   │       ├── fish-bone.glb
│   │       ├── flower-pot.glb
│   │       ├── fruit-net.glb
│   │       ├── frying-pan.glb
│   │       ├── gear.glb
│   │       ├── glass-bottle.glb
│   │       ├── hubcap.glb
│   │       ├── inner-tube.glb
│   │       ├── jar.glb
│   │       ├── jug.glb
│   │       ├── leaf-thin.glb
│   │       ├── leaf-wide.glb
│   │       ├── log.glb
│   │       ├── metal-pipe.glb
│   │       ├── metal-sheet.glb
│   │       ├── milk-carton.glb
│   │       ├── mud-big.glb
│   │       ├── mud-roots.glb
│   │       ├── mud-slab.glb
│   │       ├── mud-small.glb
│   │       ├── newspaper.glb
│   │       ├── old-flowers.glb
│   │       ├── old-shoe.glb
│   │       ├── paint-can.glb
│   │       ├── pallet.glb
│   │       ├── palm-leaf.glb
│   │       ├── paper-cup.glb
│   │       ├── pine-cone.glb
│   │       ├── pizza-box.glb
│   │       ├── plank.glb
│   │       ├── rain-boot.glb
│   │       ├── sack-burlap.glb
│   │       ├── shampoo.glb
│   │       ├── snack-bag.glb
│   │       ├── stone.glb
│   │       ├── tile-shards.glb
│   │       ├── tin-can.glb
│   │       ├── tire-car.glb
│   │       ├── tire-half.glb
│   │       ├── tire-motorcycle.glb
│   │       └── twig-leaves.glb
│   ├── models-detail
│   │   └── props
│   │       └── bone.glb
│   ├── models-detail-far
│   │   └── props
│   │       └── bone.glb
│   ├── models-light
│   │   ├── big
│   │   │   ├── arcade.glb
│   │   │   ├── bathtub.glb
│   │   │   ├── concrete-mixer.glb
│   │   │   ├── filing-cabinet.glb
│   │   │   ├── fridge.glb
│   │   │   ├── kiddie-pool.glb
│   │   │   ├── mattress.glb
│   │   │   ├── old-tv.glb
│   │   │   ├── piano.glb
│   │   │   ├── pool-table.glb
│   │   │   ├── rowboat.glb
│   │   │   ├── shopping-cart.glb
│   │   │   ├── sofa.glb
│   │   │   ├── stove.glb
│   │   │   ├── toilet.glb
│   │   │   ├── tractor-tire.glb
│   │   │   ├── vending-machine.glb
│   │   │   ├── wardrobe.glb
│   │   │   ├── washing-machine.glb
│   │   │   └── water-tank.glb
│   │   ├── clog
│   │   │   ├── drain.glb
│   │   │   ├── final-plug.glb
│   │   │   ├── layer-1-leaves.glb
│   │   │   ├── layer-2-bags.glb
│   │   │   ├── layer-3-bottles.glb
│   │   │   ├── layer-4-mud.glb
│   │   │   ├── layer-5-wood.glb
│   │   │   ├── layer-6-tires.glb
│   │   │   ├── layer-7-metal.glb
│   │   │   ├── layer-8-concrete.glb
│   │   │   └── pipe.glb
│   │   ├── dirt
│   │   │   ├── moss-patch.glb
│   │   │   ├── mud-splat-a.glb
│   │   │   ├── mud-splat-b.glb
│   │   │   ├── mud-splat-c.glb
│   │   │   ├── oil-stain.glb
│   │   │   ├── puddle.glb
│   │   │   └── weeds.glb
│   │   ├── drains
│   │   │   ├── clog-leaves.glb
│   │   │   ├── clog-trash.glb
│   │   │   ├── drain-gutter.glb
│   │   │   └── drain-small.glb
│   │   ├── kit
│   │   │   ├── bollard.glb
│   │   │   ├── building-a-balcony.glb
│   │   │   ├── building-a-blank.glb
│   │   │   ├── building-a-windows.glb
│   │   │   ├── building-b-balcony.glb
│   │   │   ├── building-b-blank.glb
│   │   │   ├── building-b-windows.glb
│   │   │   ├── building-c-balcony.glb
│   │   │   ├── building-c-blank.glb
│   │   │   ├── building-c-windows.glb
│   │   │   ├── building-door.glb
│   │   │   ├── building-roof-tank.glb
│   │   │   ├── building-roof.glb
│   │   │   ├── building-shop-blue.glb
│   │   │   ├── building-shop-green.glb
│   │   │   ├── building-shop-red.glb
│   │   │   ├── curb-corner.glb
│   │   │   ├── curb-ramp.glb
│   │   │   ├── curb-straight.glb
│   │   │   ├── edge-pipe.glb
│   │   │   ├── edge-post.glb
│   │   │   ├── edge-ramp.glb
│   │   │   ├── edge-stairs.glb
│   │   │   ├── edge-wall.glb
│   │   │   ├── fence-gate.glb
│   │   │   ├── fence-post.glb
│   │   │   ├── fence-rail.glb
│   │   │   ├── floor-border-corner.glb
│   │   │   ├── floor-border.glb
│   │   │   ├── floor-brick.glb
│   │   │   ├── floor-center.glb
│   │   │   ├── floor-deck.glb
│   │   │   ├── floor-dirt.glb
│   │   │   ├── floor-drain.glb
│   │   │   ├── floor-grass.glb
│   │   │   ├── floor-large.glb
│   │   │   ├── floor-plain-b.glb
│   │   │   ├── floor-plain.glb
│   │   │   ├── floor-star.glb
│   │   │   ├── floor-wave.glb
│   │   │   ├── hedge-post.glb
│   │   │   ├── hedge.glb
│   │   │   ├── road-corner.glb
│   │   │   ├── road-cross.glb
│   │   │   ├── road-crosswalk.glb
│   │   │   ├── road-end.glb
│   │   │   ├── road-straight.glb
│   │   │   ├── road-tee.glb
│   │   │   ├── rope-post.glb
│   │   │   ├── rope-rail.glb
│   │   │   ├── shop-bakery.glb
│   │   │   ├── shop-bar.glb
│   │   │   ├── shop-barber.glb
│   │   │   ├── shop-bookstore.glb
│   │   │   ├── shop-closed.glb
│   │   │   ├── shop-florist.glb
│   │   │   ├── shop-icecream.glb
│   │   │   ├── shop-market.glb
│   │   │   ├── shop-pharmacy.glb
│   │   │   ├── sidewalk-plain.glb
│   │   │   ├── sidewalk-tree.glb
│   │   │   ├── wall-low-post.glb
│   │   │   └── wall-low.glb
│   │   ├── people
│   │   │   ├── baker.glb
│   │   │   ├── cat.glb
│   │   │   ├── dog.glb
│   │   │   ├── grandma.glb
│   │   │   ├── kid.glb
│   │   │   └── man.glb
│   │   ├── piles
│   │   │   ├── bags-long.glb
│   │   │   ├── bags-tall.glb
│   │   │   ├── bags.glb
│   │   │   ├── bottles-crates.glb
│   │   │   ├── bottles-long.glb
│   │   │   ├── bottles.glb
│   │   │   ├── leaves-garden.glb
│   │   │   ├── leaves-large.glb
│   │   │   ├── leaves-long.glb
│   │   │   ├── leaves-medium.glb
│   │   │   ├── leaves-small.glb
│   │   │   ├── leaves-tall.glb
│   │   │   ├── metal-long.glb
│   │   │   ├── metal-tall.glb
│   │   │   ├── metal.glb
│   │   │   ├── mixed.glb
│   │   │   ├── mud-long.glb
│   │   │   ├── mud-tall.glb
│   │   │   ├── mud.glb
│   │   │   ├── rubble-long.glb
│   │   │   ├── rubble-tall.glb
│   │   │   ├── rubble.glb
│   │   │   ├── tires-row.glb
│   │   │   ├── tires-stacks.glb
│   │   │   ├── tires.glb
│   │   │   ├── wood-pallets.glb
│   │   │   ├── wood-tepee.glb
│   │   │   └── wood.glb
│   │   ├── props
│   │   │   ├── bench-broken.glb
│   │   │   ├── bike-rack.glb
│   │   │   ├── bone.glb
│   │   │   ├── bus-stop-broken.glb
│   │   │   ├── bus-stop.glb
│   │   │   ├── bush.glb
│   │   │   ├── cafe-table-broken.glb
│   │   │   ├── cafe-table.glb
│   │   │   ├── chess-table.glb
│   │   │   ├── crate-tomato.glb
│   │   │   ├── crate-wood.glb
│   │   │   ├── flower-bed.glb
│   │   │   ├── fountain-broken.glb
│   │   │   ├── fountain.glb
│   │   │   ├── gazebo.glb
│   │   │   ├── grain-sacks.glb
│   │   │   ├── hydrant.glb
│   │   │   ├── lamp-globe.glb
│   │   │   ├── lamp-post-broken.glb
│   │   │   ├── mailbox.glb
│   │   │   ├── market-scale.glb
│   │   │   ├── monument.glb
│   │   │   ├── palm.glb
│   │   │   ├── phone-booth.glb
│   │   │   ├── picnic-table.glb
│   │   │   ├── planter-square-broken.glb
│   │   │   ├── planter-square.glb
│   │   │   ├── popcorn-cart-broken.glb
│   │   │   ├── popcorn-cart.glb
│   │   │   ├── recycling-bins.glb
│   │   │   ├── scoreboard.glb
│   │   │   ├── seesaw.glb
│   │   │   ├── shopping-trolley.glb
│   │   │   ├── slide.glb
│   │   │   ├── stall-fish.glb
│   │   │   ├── stall-fruit.glb
│   │   │   ├── stall-pastel.glb
│   │   │   ├── stop-sign.glb
│   │   │   ├── street-sign.glb
│   │   │   ├── swing-broken.glb
│   │   │   ├── swing.glb
│   │   │   ├── traffic-light.glb
│   │   │   └── tree-large.glb
│   │   ├── rares
│   │   │   ├── beach-chair.glb
│   │   │   ├── clover.glb
│   │   │   ├── flip-flop.glb
│   │   │   ├── fossil.glb
│   │   │   ├── garden-gnome.glb
│   │   │   ├── glasses.glb
│   │   │   ├── golden-bicycle.glb
│   │   │   ├── guitar.glb
│   │   │   ├── helmet.glb
│   │   │   ├── kite.glb
│   │   │   ├── message-bottle.glb
│   │   │   ├── nest.glb
│   │   │   ├── old-coin.glb
│   │   │   ├── old-phone.glb
│   │   │   ├── paddle.glb
│   │   │   ├── rubber-duck.glb
│   │   │   ├── safe.glb
│   │   │   ├── skateboard.glb
│   │   │   ├── soccer-ball.glb
│   │   │   ├── statue.glb
│   │   │   ├── trophy.glb
│   │   │   ├── umbrella.glb
│   │   │   ├── wallet.glb
│   │   │   └── watch.glb
│   │   ├── scenery
│   │   │   ├── bench.glb
│   │   │   ├── bicycle.glb
│   │   │   ├── building-a.glb
│   │   │   ├── building-b.glb
│   │   │   ├── building-c.glb
│   │   │   ├── car.glb
│   │   │   ├── cone.glb
│   │   │   ├── lamp-post.glb
│   │   │   ├── newsstand.glb
│   │   │   ├── planter.glb
│   │   │   ├── platform.glb
│   │   │   ├── plaza-floor.glb
│   │   │   ├── sidewalk.glb
│   │   │   ├── trash-bin.glb
│   │   │   ├── tree.glb
│   │   │   └── vacuum-truck.glb
│   │   ├── stations
│   │   │   ├── dumpster.glb
│   │   │   ├── shelf.glb
│   │   │   └── shop.glb
│   │   ├── tools
│   │   │   ├── axe-2.glb
│   │   │   ├── axe-3.glb
│   │   │   ├── axe.glb
│   │   │   ├── broom.glb
│   │   │   ├── crowbar.glb
│   │   │   ├── floor-scrubber.glb
│   │   │   ├── grabber-2.glb
│   │   │   ├── grabber-3.glb
│   │   │   ├── grabber.glb
│   │   │   ├── hand-brush.glb
│   │   │   ├── hand.glb
│   │   │   ├── hook-2.glb
│   │   │   ├── hook-3.glb
│   │   │   ├── hook.glb
│   │   │   ├── hose-2.glb
│   │   │   ├── hose-3.glb
│   │   │   ├── hose.glb
│   │   │   ├── leaf-blower.glb
│   │   │   ├── mega-scrubber.glb
│   │   │   ├── mop.glb
│   │   │   ├── push-broom.glb
│   │   │   ├── rake-2.glb
│   │   │   ├── rake-3.glb
│   │   │   ├── rake.glb
│   │   │   ├── shovel-2.glb
│   │   │   ├── shovel-3.glb
│   │   │   ├── shovel.glb
│   │   │   ├── sledgehammer-2.glb
│   │   │   ├── sledgehammer-3.glb
│   │   │   ├── sledgehammer.glb
│   │   │   ├── squeegee.glb
│   │   │   ├── suction.glb
│   │   │   └── wheelbarrow.glb
│   │   └── trash
│   │       ├── apple-core.glb
│   │       ├── bag-black.glb
│   │       ├── bag-recycle.glb
│   │       ├── bag-torn.glb
│   │       ├── bag-white.glb
│   │       ├── banana-peel.glb
│   │       ├── bike-wheel.glb
│   │       ├── bottle-crushed.glb
│   │       ├── bottle.glb
│   │       ├── branch.glb
│   │       ├── bricks.glb
│   │       ├── bucket.glb
│   │       ├── can.glb
│   │       ├── cardboard-box.glb
│   │       ├── chair-broken.glb
│   │       ├── concrete-block.glb
│   │       ├── concrete-pipe.glb
│   │       ├── concrete-rebar.glb
│   │       ├── crate-broken.glb
│   │       ├── egg-carton.glb
│   │       ├── fish-bone.glb
│   │       ├── flower-pot.glb
│   │       ├── fruit-net.glb
│   │       ├── frying-pan.glb
│   │       ├── gear.glb
│   │       ├── glass-bottle.glb
│   │       ├── hubcap.glb
│   │       ├── inner-tube.glb
│   │       ├── jar.glb
│   │       ├── jug.glb
│   │       ├── leaf-thin.glb
│   │       ├── leaf-wide.glb
│   │       ├── log.glb
│   │       ├── metal-pipe.glb
│   │       ├── metal-sheet.glb
│   │       ├── milk-carton.glb
│   │       ├── mud-big.glb
│   │       ├── mud-roots.glb
│   │       ├── mud-slab.glb
│   │       ├── mud-small.glb
│   │       ├── newspaper.glb
│   │       ├── old-flowers.glb
│   │       ├── old-shoe.glb
│   │       ├── paint-can.glb
│   │       ├── pallet.glb
│   │       ├── palm-leaf.glb
│   │       ├── paper-cup.glb
│   │       ├── pine-cone.glb
│   │       ├── pizza-box.glb
│   │       ├── plank.glb
│   │       ├── rain-boot.glb
│   │       ├── sack-burlap.glb
│   │       ├── shampoo.glb
│   │       ├── snack-bag.glb
│   │       ├── stone.glb
│   │       ├── tile-shards.glb
│   │       ├── tin-can.glb
│   │       ├── tire-car.glb
│   │       ├── tire-half.glb
│   │       ├── tire-motorcycle.glb
│   │       └── twig-leaves.glb
│   ├── site.webmanifest
│   └── ui
│       ├── ajuda-1.webp
│       ├── ajuda-10.webp
│       ├── ajuda-11.webp
│       ├── ajuda-12.webp
│       ├── ajuda-13.webp
│       ├── ajuda-14.webp
│       ├── ajuda-15.webp
│       ├── ajuda-16.webp
│       ├── ajuda-2.webp
│       ├── ajuda-3.webp
│       ├── ajuda-4.webp
│       ├── ajuda-5.webp
│       ├── ajuda-6.webp
│       ├── ajuda-7.webp
│       ├── ajuda-8.webp
│       ├── ajuda-9.webp
│       ├── alto-limpo.webp
│       ├── alto-sujo.webp
│       ├── capa-alta.webp
│       ├── lama.webp
│       ├── logo.webp
│       ├── menu-limpo.webp
│       ├── menu-pronto.webp
│       ├── menu-sujo.webp
│       ├── pingos-curtos.webp
│       ├── pingos.webp
│       ├── respingo-1.webp
│       ├── respingo-2.webp
│       ├── respingo-3.webp
│       └── rodo.webp
├── scripts
│   ├── biome
│   │   └── no-clock-or-random.grit
│   ├── capas.ts
│   ├── carga.ts
│   ├── check-audio.ts
│   ├── check-light.ts
│   ├── check-models.ts
│   ├── cidade-100.ts
│   ├── comparar.ts
│   ├── dev-window.ts
│   ├── donos.py
│   ├── falta.py
│   ├── fechar.sh
│   ├── fotos-lote9.ts
│   ├── fotos-ui.ts
│   ├── fotos.ts
│   ├── horas.ts
│   ├── medir-regioes.ts
│   ├── medir.ts
│   ├── models-doc.ts
│   ├── momentos.ts
│   ├── ordens.ts
│   ├── pacote-enxuto.ts
│   ├── pacote-linux.ts
│   ├── palco.ts
│   ├── partidas-antigas.ts
│   ├── partidas-prontas.ts
│   ├── pedidos-feira.ts
│   ├── pedidos-parque.ts
│   ├── pedidos.ts
│   ├── porta.ts
│   ├── portao.ts
│   ├── primeiros.ts
│   ├── prova.ts
│   ├── provas
│   │   ├── F01.ts
│   │   ├── F02.ts
│   │   ├── F03.ts
│   │   ├── F04.ts
│   │   ├── F05.ts
│   │   ├── F06.ts
│   │   ├── F07.ts
│   │   ├── F08.ts
│   │   ├── F08a.ts
│   │   ├── F08b.ts
│   │   ├── F09.ts
│   │   ├── F10.ts
│   │   ├── F10b.ts
│   │   ├── F10c.ts
│   │   ├── F11.ts
│   │   ├── F11b.ts
│   │   ├── F12.ts
│   │   ├── F13.ts
│   │   ├── F14.ts
│   │   ├── F15.ts
│   │   ├── F16.ts
│   │   ├── F17.ts
│   │   ├── F18.ts
│   │   ├── F19.ts
│   │   ├── F20.ts
│   │   ├── F21.ts
│   │   ├── F22.ts
│   │   ├── F24.ts
│   │   ├── F25.ts
│   │   ├── F26.ts
│   │   ├── F27.ts
│   │   ├── F28.ts
│   │   ├── F29.ts
│   │   ├── F30.ts
│   │   ├── F31.ts
│   │   ├── F32.ts
│   │   ├── F33.ts
│   │   ├── F34.ts
│   │   ├── F35.ts
│   │   ├── F36.ts
│   │   ├── F38.ts
│   │   ├── F42.ts
│   │   ├── F48.ts
│   │   └── F51.ts
│   ├── regioes-regras.ts
│   ├── regioes.ts
│   ├── ritmo.ts
│   ├── salvar-no-meio.ts
│   ├── sons-eventos.ts
│   ├── tamanhos.ts
│   ├── tmp-barraca.ts
│   ├── versao-final.ts
│   └── windows.ts
├── src
│   ├── app
│   │   ├── README.md
│   │   ├── achievements.ts
│   │   ├── audio.ts
│   │   ├── autosave.ts
│   │   ├── controls.ts
│   │   ├── debug-view.ts
│   │   ├── dev-games.ts
│   │   ├── dev-jump.ts
│   │   ├── dev-saves
│   │   │   ├── feira.json
│   │   │   ├── parque.json
│   │   │   └── praca.json
│   │   ├── dev-screens.ts
│   │   ├── event-bus.ts
│   │   ├── flow.ts
│   │   ├── fonts.ts
│   │   ├── game.ts
│   │   ├── intro.ts
│   │   ├── look.ts
│   │   ├── loop.ts
│   │   ├── main.ts
│   │   ├── menu-pad.ts
│   │   ├── pause.ts
│   │   ├── play-log.ts
│   │   ├── quality.ts
│   │   ├── quick-shop.ts
│   │   ├── region-travel.ts
│   │   ├── samples.ts
│   │   ├── screens.ts
│   │   ├── session.ts
│   │   ├── settings-store.ts
│   │   ├── stage-look.ts
│   │   ├── stage.ts
│   │   ├── storage.ts
│   │   ├── throttle.ts
│   │   └── used-models.ts
│   ├── audio
│   │   ├── README.md
│   │   ├── ambience.ts
│   │   ├── audio-engine.ts
│   │   ├── cart-sound.ts
│   │   ├── decode.ts
│   │   ├── fanfare-queue.ts
│   │   ├── life-reactions.ts
│   │   ├── music-director.ts
│   │   ├── music.ts
│   │   ├── nature.ts
│   │   ├── reaction-map.ts
│   │   ├── sound-reactions.ts
│   │   ├── steps.ts
│   │   ├── variation.ts
│   │   ├── vendor.ts
│   │   └── voices.ts
│   ├── config
│   │   ├── README.md
│   │   ├── achievements.ts
│   │   ├── activity-tools.ts
│   │   ├── areas.ts
│   │   ├── balance-goals.ts
│   │   ├── big-show.ts
│   │   ├── body-feel.ts
│   │   ├── camera.ts
│   │   ├── coin-burst.ts
│   │   ├── curtain.ts
│   │   ├── drain-view.ts
│   │   ├── draw-distance.ts
│   │   ├── feel.ts
│   │   ├── finale.ts
│   │   ├── floor-tools.ts
│   │   ├── footprints.ts
│   │   ├── gamepad.ts
│   │   ├── hook-view.ts
│   │   ├── hud.ts
│   │   ├── interactions.ts
│   │   ├── layers.ts
│   │   ├── layout.ts
│   │   ├── layouts
│   │   │   ├── plaza-base.json
│   │   │   ├── region-market.json
│   │   │   └── region-park.json
│   │   ├── lighting.ts
│   │   ├── look.ts
│   │   ├── loose.ts
│   │   ├── map-board.ts
│   │   ├── market-areas.ts
│   │   ├── market-cart.ts
│   │   ├── market-life.ts
│   │   ├── market-portal.ts
│   │   ├── materials.ts
│   │   ├── models.ts
│   │   ├── music.ts
│   │   ├── nature.ts
│   │   ├── novelty.ts
│   │   ├── park-areas.ts
│   │   ├── park-life.ts
│   │   ├── pets.ts
│   │   ├── placement.ts
│   │   ├── planting.ts
│   │   ├── player.ts
│   │   ├── plaza-life.ts
│   │   ├── quality.ts
│   │   ├── rake-view.ts
│   │   ├── rares.ts
│   │   ├── regions.ts
│   │   ├── reopening-view.ts
│   │   ├── repairs.ts
│   │   ├── request-card.ts
│   │   ├── requests.ts
│   │   ├── residents-view.ts
│   │   ├── residents.ts
│   │   ├── revival-hud.ts
│   │   ├── revival.ts
│   │   ├── samples.ts
│   │   ├── save.ts
│   │   ├── selling.ts
│   │   ├── settings.ts
│   │   ├── shoppers.ts
│   │   ├── shops.ts
│   │   ├── shovel-view.ts
│   │   ├── sludge.ts
│   │   ├── sounds.ts
│   │   ├── stall-build.ts
│   │   ├── streak.ts
│   │   ├── swing-view.ts
│   │   ├── targets.ts
│   │   ├── timing.ts
│   │   ├── tool-feel.ts
│   │   ├── tool-milestones.ts
│   │   ├── toolbar.ts
│   │   ├── tools.ts
│   │   ├── toy-motion.ts
│   │   ├── toys.ts
│   │   ├── upgrades.ts
│   │   ├── visitors.ts
│   │   ├── watering.ts
│   │   ├── weather.ts
│   │   └── world.ts
│   ├── input
│   │   ├── README.md
│   │   ├── bindings.ts
│   │   ├── device.ts
│   │   ├── gamepad.ts
│   │   ├── input-manager.ts
│   │   ├── input-state.ts
│   │   ├── keyboard-mouse.ts
│   │   ├── menu-pad.ts
│   │   └── pointer-lock.ts
│   ├── locales
│   │   ├── README.md
│   │   ├── index.ts
│   │   └── pt-BR.ts
│   ├── platform
│   │   ├── README.md
│   │   ├── migrations.ts
│   │   ├── platform.ts
│   │   ├── save-game.ts
│   │   ├── save-schema.ts
│   │   └── web.ts
│   ├── render
│   │   ├── README.md
│   │   ├── adaptive-resolution.ts
│   │   ├── ambient-life.ts
│   │   ├── area-revival.ts
│   │   ├── auto-quality.ts
│   │   ├── baked-light.ts
│   │   ├── batch-parts.ts
│   │   ├── before-after.ts
│   │   ├── big-extras.ts
│   │   ├── big-object-view.ts
│   │   ├── big-wait.ts
│   │   ├── breakable.ts
│   │   ├── camera-rig.ts
│   │   ├── camera-shake.ts
│   │   ├── cart-view.ts
│   │   ├── coin-burst.ts
│   │   ├── crack-view.ts
│   │   ├── crowd.ts
│   │   ├── debug-overlay.ts
│   │   ├── detail-texture.ts
│   │   ├── dirt-view.ts
│   │   ├── drain-view.ts
│   │   ├── dumpster-lid.ts
│   │   ├── dumpster-view.ts
│   │   ├── effects
│   │   │   ├── confetti.ts
│   │   │   ├── continuous.ts
│   │   │   ├── fireworks.ts
│   │   │   ├── suction-stream.ts
│   │   │   ├── water-jet.ts
│   │   │   └── whirlpool.ts
│   │   ├── finale-view.ts
│   │   ├── flying-pieces.ts
│   │   ├── gesture-views.ts
│   │   ├── glow.ts
│   │   ├── gpu-info.ts
│   │   ├── hand-tool.ts
│   │   ├── hook-pair.ts
│   │   ├── hook-view.ts
│   │   ├── impacts.ts
│   │   ├── instance-pool.ts
│   │   ├── layer-assets.ts
│   │   ├── layout-view.ts
│   │   ├── light-shader.ts
│   │   ├── lights.ts
│   │   ├── market-life.ts
│   │   ├── market-stalls.ts
│   │   ├── model-loader.ts
│   │   ├── noise.ts
│   │   ├── open-shop-view.ts
│   │   ├── palette.ts
│   │   ├── park-kids.ts
│   │   ├── park-life.ts
│   │   ├── park-ride.ts
│   │   ├── particles.ts
│   │   ├── perf-recorder.ts
│   │   ├── person-moves.ts
│   │   ├── pets-view.ts
│   │   ├── pile-feel.ts
│   │   ├── pile-marks.ts
│   │   ├── plant-build.ts
│   │   ├── player-feel.ts
│   │   ├── plaza-life.ts
│   │   ├── plaza-scenes.ts
│   │   ├── portal-view.ts
│   │   ├── pull-effects.ts
│   │   ├── quality-manager.ts
│   │   ├── rake-heap.ts
│   │   ├── rare-view.ts
│   │   ├── region-host.ts
│   │   ├── region-view.ts
│   │   ├── renderer.ts
│   │   ├── rent-view.ts
│   │   ├── reopening-view.ts
│   │   ├── request-marks.ts
│   │   ├── request-tomatoes.ts
│   │   ├── residents-view.ts
│   │   ├── revival-uniforms.ts
│   │   ├── rolling-pieces.ts
│   │   ├── rope.ts
│   │   ├── sale-display.ts
│   │   ├── sale-flight.ts
│   │   ├── sales-view.ts
│   │   ├── scene-parts.ts
│   │   ├── scene.ts
│   │   ├── scoreboard.ts
│   │   ├── shelf-view.ts
│   │   ├── shop-door-view.ts
│   │   ├── shovel-view.ts
│   │   ├── sky-image.ts
│   │   ├── sky.ts
│   │   ├── skyline.ts
│   │   ├── slots.ts
│   │   ├── sludge-view.ts
│   │   ├── stall-build.ts
│   │   ├── static-object.ts
│   │   ├── surface-material.ts
│   │   ├── swing-view.ts
│   │   ├── taken-pieces.ts
│   │   ├── target-place.ts
│   │   ├── target-pools.ts
│   │   ├── targets-host.ts
│   │   ├── targets-view.ts
│   │   ├── tone.ts
│   │   ├── tool-view.ts
│   │   ├── tools
│   │   │   ├── blower.ts
│   │   │   ├── broom.ts
│   │   │   ├── edge-foam.ts
│   │   │   ├── floor-head.ts
│   │   │   ├── floor-tool.ts
│   │   │   ├── grabber.ts
│   │   │   ├── hand.ts
│   │   │   ├── hook-parts.ts
│   │   │   ├── hook.ts
│   │   │   ├── hose.ts
│   │   │   ├── level-ring.ts
│   │   │   ├── pry.ts
│   │   │   ├── rake.ts
│   │   │   ├── shovel.ts
│   │   │   ├── spray.ts
│   │   │   ├── suction.ts
│   │   │   ├── swing.ts
│   │   │   ├── tool-behavior.ts
│   │   │   └── tool-lag.ts
│   │   ├── townsfolk.ts
│   │   ├── toy-ride.ts
│   │   ├── warm-up.ts
│   │   ├── water-reflection.ts
│   │   ├── water-view.ts
│   │   └── weather.ts
│   ├── sim
│   │   ├── README.md
│   │   ├── achievements.ts
│   │   ├── actions.ts
│   │   ├── aim-target.ts
│   │   ├── area-done.ts
│   │   ├── area-lock.ts
│   │   ├── areas.ts
│   │   ├── backpack.ts
│   │   ├── big-objects.ts
│   │   ├── big-swap.ts
│   │   ├── cans.ts
│   │   ├── cart.ts
│   │   ├── drains.ts
│   │   ├── events.ts
│   │   ├── finale.ts
│   │   ├── floor-tool.ts
│   │   ├── gestures.ts
│   │   ├── ground.ts
│   │   ├── hands.ts
│   │   ├── hints.ts
│   │   ├── hook.ts
│   │   ├── interactions.ts
│   │   ├── jet.ts
│   │   ├── jump.ts
│   │   ├── milestones.ts
│   │   ├── motion.ts
│   │   ├── novelty-prices.ts
│   │   ├── novelty.ts
│   │   ├── obstacles.ts
│   │   ├── park-goals.ts
│   │   ├── perks.ts
│   │   ├── pets.ts
│   │   ├── pick-up.ts
│   │   ├── placement-spots.ts
│   │   ├── placement.ts
│   │   ├── player.ts
│   │   ├── progress.ts
│   │   ├── push.ts
│   │   ├── rake.ts
│   │   ├── random.ts
│   │   ├── rare-hint.ts
│   │   ├── rares.ts
│   │   ├── region-coins.ts
│   │   ├── region-data.ts
│   │   ├── regions.ts
│   │   ├── repairs.ts
│   │   ├── request-goals.ts
│   │   ├── requests.ts
│   │   ├── residents.ts
│   │   ├── revival-hint.ts
│   │   ├── revival-step.ts
│   │   ├── revival.ts
│   │   ├── run-summary.ts
│   │   ├── selling.ts
│   │   ├── shoppers.ts
│   │   ├── shops.ts
│   │   ├── shovel.ts
│   │   ├── slide.ts
│   │   ├── sludge-code.ts
│   │   ├── sludge-map.ts
│   │   ├── sludge.ts
│   │   ├── snapshot.ts
│   │   ├── stalls.ts
│   │   ├── state.ts
│   │   ├── stats.ts
│   │   ├── step.ts
│   │   ├── swing.ts
│   │   ├── target-grid.ts
│   │   ├── targets.ts
│   │   ├── tomatoes.ts
│   │   ├── tool-collect.ts
│   │   ├── tool-rules.ts
│   │   ├── toy-motion.ts
│   │   ├── toys.ts
│   │   ├── upgrades.ts
│   │   ├── upper.ts
│   │   ├── use-target.ts
│   │   ├── use.ts
│   │   ├── visitors.ts
│   │   ├── washing.ts
│   │   ├── water.ts
│   │   └── watering.ts
│   └── ui
│       ├── README.md
│       ├── components
│       │   ├── upgrade-card-model.ts
│       │   └── upgrade-card.ts
│       ├── format.ts
│       ├── hud
│       │   ├── achievement-toast.ts
│       │   ├── area-bar.ts
│       │   ├── backpack.ts
│       │   ├── compass-arrow.ts
│       │   ├── counter.ts
│       │   ├── crosshair.ts
│       │   ├── curtain.ts
│       │   ├── dom.ts
│       │   ├── hints.ts
│       │   ├── hud.ts
│       │   ├── key.ts
│       │   ├── milestone.ts
│       │   ├── money.ts
│       │   ├── next-upgrade.ts
│       │   ├── pocket.ts
│       │   ├── portrait.ts
│       │   ├── quality-notice.ts
│       │   ├── quick-shop.ts
│       │   ├── region-photo.ts
│       │   ├── request-arrow.ts
│       │   ├── request-card.ts
│       │   ├── revival-hud.ts
│       │   ├── sale-toast.ts
│       │   ├── shovel-gauge.ts
│       │   ├── target-label.ts
│       │   └── toolbar.ts
│       ├── screens
│       │   ├── click-to-play.ts
│       │   ├── confirm.ts
│       │   ├── credits.ts
│       │   ├── help.ts
│       │   ├── loading.ts
│       │   ├── map-board.ts
│       │   ├── menu-wipe.ts
│       │   ├── menu.ts
│       │   ├── options.ts
│       │   ├── panel.ts
│       │   ├── pause.ts
│       │   ├── plaza-map.ts
│       │   ├── progress.ts
│       │   ├── result.ts
│       │   ├── shop-detail.ts
│       │   ├── shop-items.ts
│       │   ├── shop.ts
│       │   └── title.ts
│       ├── styles
│       │   ├── base.css
│       │   ├── crosshair.css
│       │   ├── dev-games.css
│       │   ├── ending.css
│       │   ├── entry.css
│       │   ├── hud.css
│       │   ├── icons.css
│       │   ├── legacy.css
│       │   ├── mapa.css
│       │   ├── menu.css
│       │   ├── options.css
│       │   ├── pecas.css
│       │   ├── progress.css
│       │   ├── quality-notice.css
│       │   ├── result.css
│       │   ├── revival.css
│       │   ├── sale-toast.css
│       │   ├── screens.css
│       │   ├── shop.css
│       │   ├── shovel-gauge.css
│       │   ├── stall.css
│       │   ├── tokens.css
│       │   └── toolbar.css
│       └── ui-root.ts
├── terminar-o-jogo.zip
├── tests
│   ├── README.md
│   ├── bot
│   │   ├── balance.test.ts
│   │   ├── bot.ts
│   │   ├── report.ts
│   │   ├── requests.ts
│   │   ├── revival.ts
│   │   ├── routes.ts
│   │   └── strategies.ts
│   ├── helpers
│   │   └── stand.ts
│   ├── saves
│   │   ├── lote-10-comeco.json
│   │   ├── lote-10-meio.json
│   │   ├── lote-10-quase-fim.json
│   │   ├── lote-8-comeco.json
│   │   ├── lote-8-meio.json
│   │   ├── lote-8-quase-fim.json
│   │   ├── lote-9-comeco.json
│   │   ├── lote-9-meio.json
│   │   └── lote-9-quase-fim.json
│   └── soak
│       ├── cdp.ts
│       ├── driver.ts
│       ├── hours.ts
│       └── soak.ts
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```
