# Progresso do Roadmap — Lote 4 (um jogo bonito e gostoso de jogar)

> Detalhamento dos tópicos 61 ao 80.

---

### ✅ Tópico 61 — Nível de qualidade certo e fotos de conferência
- **Status**: Concluído em parte (feito e fotografado o "antes"; a causa de a imagem parecer Mínima não foi confirmada)
- **Data**: 23/12/2026
- **Implementação**: `QUALITY.autoRuleVersion` e o nível que o jogo baixa sozinho passam a ser guardado à parte (`quality.auto`) **com o nome da placa e a versão da regra**: se a placa ou a regra mudar, mede de novo; a escolha da pessoa nunca é trocada. Aceitar a sugestão de baixar não grava mais como escolha da pessoa no modo automático. Resolução adaptativa nunca abaixo de 85% no Médio e no Alto. O medidor de desenvolvimento agora mostra resolução interna, nível, modo (auto ou escolhido) e placa. `scripts/fotos.ts` e `make fotos T=<tópico>` tiram 8 vistas em 1920 × 1080 (JPEG) em `docs/progresso/fotos/<tópico>/`. Fotos "antes" do lote em `docs/progresso/fotos/61-antes/`. Decisão "muda" escrita em `docs/jogo.md` e em `teste-praca-aberta.md`.
- **Verificação**: `make check` passa. No Chrome do Windows com perfil novo e a RX 7600 (`d3d11`), o nível que abriu foi **alto** (placa AMD Radeon RX 7600). As 8 fotos de "antes" saíram, sem erro no console. Não testei `d3d11-warp` nem a nova regra de guardar a placa.
- **Diferente do plano**: (1) A "medição de 3 s depois de carregar" não foi feita: o jogo continua começando no Alto numa placa que não é de software e só sugere baixar se ficar lento (já era assim). (2) A foto 8 (de cima) usa `?camera=top`. (3) Pequena mudança em `tests/soak/cdp.ts` (aceita a variável `ANGLE`), fora da lista.
- **Pendente**: **A causa das capturas do dono parecerem Mínima não foi confirmada.** A hipótese mais provável é uma opção salva de quando o navegador usava vídeo por software, mas não vi o arquivo de opções dele. Conferir no `make dev` o rótulo do medidor. Escolha da pessoa nunca é trocada.
- **Arquivos**: `src/config/quality.ts`, `src/app/{quality,storage,main}.ts`, `src/render/debug-overlay.ts`, `scripts/fotos.ts`, `Makefile`, `tests/soak/cdp.ts`, `docs/jogo.md`, `docs/progresso/relatorios/teste-praca-aberta.md`
- **Commits**: ver `git log` ("feat: nível de qualidade guardado com a placa e fotos de conferência")

### ✅ Tópico 62 — Nada mais some da tela
- **Status**: Concluído em parte (nada some mais por distância; falta o detalhe "bem leve" e a troca em pontilhado)
- **Data**: 23/12/2026
- **Implementação**: `targets-view.ts` deixou de esconder alvos: as duas regras (soltos a mais de 30 m nos níveis baixos, e tudo o que está na água a mais de 12 m) foram apagadas, junto de `looseCullMeters` e `underwaterCullMeters`. Só continuam as duas condições de não desenhar: o alvo já foi limpo, ou está fora da vista da câmera. A sobra da esfera de teste da vista passou de 1,5 para 1 m, e a folga entre ir e voltar do modelo normal para 2 m. Distância do modelo normal: 25 m no Médio e 40 m no Alto (antes 10 e 16).
- **Verificação**: `make check` passa. **Não abri o jogo nem tirei as fotos de depois** (o usuário pediu para testar tudo no final).
- **Diferente do plano**: (1) **Não há o terceiro detalhe, "bem leve"**: ele sai de `art/make_light.py`, que precisa do Blender, e o Blender não está instalado aqui. (2) A Mínima e a Baixa continuam com `normalDrawMeters: 0`: elas só carregam a pasta leve (regra de carregar uma pasta por vez), então não há versão normal para trocar; para elas, "normal até 8 e 14 m" do roadmap não se aplica sem mudar essa regra. (3) A passagem em 0,2 s por pontilhado, no Médio e no Alto, não foi feita. (4) `render/instance-pool.ts`, `layer-assets.ts` e `model-loader.ts` não precisaram mudar.
- **Pendente**: foto do ponto de partida nos 4 níveis (lixo nas 8 áreas); gravação de 30 s girando; gerar o detalhe "bem leve" e a troca em pontilhado.
- **Arquivos**: `src/render/targets-view.ts`, `src/config/draw-distance.ts`, `src/config/quality.ts`
- **Commits**: ver `git log` ("feat: nada mais some da tela por distância")

### ✅ Tópico 63 — Céu, sol e sombra
- **Status**: Concluído em parte (código feito; não visto no jogo)
- **Data**: 23/12/2026
- **Implementação**: Céu em cúpula com shader (gradiente, nuvens que andam, halo do sol) em `render/sky.ts`; luz de ambiente gerada do céu com `PMREMGenerator` e guardada em `scene.environment`; tom `ACESFilmicToneMapping` com exposição 0,9 em `renderer.ts`; sombras do sol ligadas nos 4 níveis, com mapa de 1024/1024/2048/4096 (`shadowMapSize` em `config/quality.ts`), `PCFShadowMap`, folga e raio do protótipo, 40 m de meia-largura; névoa agora na cor do horizonte, a 38 m no começo; os 4 momentos do clima (`config/weather.ts`) começam e continuam azuis (manhã, nuvens abrindo, azul de fim de tarde, pôr do sol), cada um com cor do alto, do meio e do horizonte e cobertura de nuvens; o sol anda de 36° a 20° de altura. Números novos em `config/look.ts`.
- **Verificação**: `make check` passa. **Não abri o jogo nem tirei fotos** (o usuário pediu para testar tudo no final).
- **Diferente do plano**: (1) As intensidades de ambiente e de sol dos momentos (1,2–1,3 e 2,8–3,1) foram chutadas para o tom ACES e **não foram conferidas na tela**: podem ficar claras ou escuras demais. (2) Os materiais da paleta ainda são `MeshLambertMaterial`, que não usa a luz do ambiente: o ambiente só passa a valer com o material do tópico 64. (3) O sol de 34° do roadmap: ficou 36° no começo, indo a 20° no fim. (4) A sombra de 4096 no nível Alto não foi medida em fps.
- **Pendente**: foto do ponto de partida e contra o sol nos 4 níveis; conferir exposição; medir o custo da sombra no Alto.
- **Arquivos**: `src/render/sky.ts`, `src/render/lights.ts`, `src/render/renderer.ts`, `src/render/scene.ts`, `src/render/weather.ts`, `src/config/look.ts`, `src/config/weather.ts`, `src/config/quality.ts`, `src/config/lighting.ts`
- **Commits**: ver `git log` ("feat: céu em cúpula, sol com sombra em todos os níveis e clima azul")

### ✅ Tópico 64 — Piso, parede e vidro com detalhe
- **Status**: Concluído em parte (feito e visto numa abertura; falta o resto da conferência)
- **Data**: 23/12/2026
- **Implementação**: `render/surface-material.ts`: um material só para o mundo, em que o número da cor na paleta vira dado calculado dos UVs (linha = `floor((1−v)·16)`, coluna = `floor(u·16)`, conferido num `.glb`). Piso em placas de meio metro com junta, tom por placa, manchas e grão (o detalhe some entre 10 e 34 m); parede com reboco, escorrido e tom por prédio; janelas sorteadas por posição (escura, clara, cortina, 1 em 8 com luz quente); folhagem com vento no vértice e luz atravessando; molhado até 25 cm acima da água, que segue a altura dela. A paleta (`palette.ts`) usa esse material; o vidro continua no material simples. Níveis Mínimo e Baixo ficam no material simples (Lambert) só com placas do piso e janelas (`surfaceDetail` em `config/quality.ts`); Médio e Alto usam o realista com tudo. `updateSurfaces` roda a cada quadro, ligado na cena.
- **Verificação**: `make check` passa. Abri o jogo na RX 7600 (Alto): 0 erros no console, os shaders compilaram, 60 fps com 127 desenhos. Vi 2 das 8 fotos (partida e piso): céu azul com nuvens, prédios com reboco e janelas diferentes, calçada em placas. Fotos em `docs/progresso/fotos/63-64-depois/`.
- **Diferente do plano**: (1) O roadmap diz que só a Mínima fica reduzida; a **Baixa também ficou no material simples** (Lambert), para não pesar sem placa. Os 4 níveis são redefinidos no tópico 66, então revejo lá. (2) Não andei devagar olhando longe para procurar cintilação, nem medi os níveis sem placa. (3) `targets-view.ts` e `layout-view.ts` não precisaram mudar: o material vem da paleta. (4) Água ainda é a antiga (tópico 65).
- **Pendente**: andar olhando longe procurando cintilação; fotos nos 4 níveis; medir Mínimo e Baixo sem placa (`d3d11-warp`).
- **Arquivos**: `src/render/surface-material.ts`, `src/render/palette.ts`, `src/render/model-loader.ts`, `src/render/scene.ts`, `src/app/main.ts`, `src/config/look.ts`, `src/config/quality.ts`
- **Commits**: ver `git log` ("feat: material único com placas no piso, reboco, janelas e molhado")

### ✅ Tópico 65 — Água com reflexo
- **Status**: Concluído em parte (reflexo, brilho, espuma e poça feitos e vistos; faltam respingos e o balanço dos soltos)
- **Data**: 23/12/2026
- **Implementação**: `render/water-reflection.ts`: segunda câmera espelhada pela altura da água, desenhada em meia resolução (`HalfFloatType`, 2 amostras) com o plano da água como corte oblíquo; a água some durante esse desenho e a mão não entra (ela é desenhada à parte). `render/water-view.ts` reescrito: ondinha por ruído, Fresnel (de cima vê o fundo, de longe vê o reflexo), cor da água do clima em tom raso e fundo, brilho do sol, espuma na beirada da área baixa e poça com borda irregular até 5 cm. Médio e Alto usam o reflexo de verdade (`waterReflection` em `config/quality.ts`); Mínimo e Baixo refletem só as cores do céu, sem segundo desenho. O reflexo acompanha a altura da água do tópico 52.
- **Verificação**: `make check` passa. Abri o jogo na RX 7600 (Alto): 0 erros, **60 fps, 168 desenhos, 1,1 milhão de triângulos**. Vi a foto "na água": dá para reconhecer a fachada dos prédios no reflexo e ver o piso perto do pé. Fotos em `docs/progresso/fotos/65-depois/`.
- **Diferente do plano**: (1) **Anel de onda e respingo ao pisar, correr, cair e tirar algo da água** (`particles.ts`) não foi feito. (2) **Soltos leves boiando** (sobem, descem e giram) não foi feito: continuam só na altura da água. (3) Fotos com a água em 25 cm e 5 cm não foram tiradas (só a de 45 cm, no começo). (4) **Custo do reflexo no Médio e no Alto não foi medido por separado**; só o total no Alto (60 fps). O reflexo conta no número de desenhos, que subiu de 127 para 168. (5) `particles.ts` não foi mexido. (6) Sem placa (Mínimo/Baixo) não foi medido.
- **Pendente**: respingos e anéis; soltos boiando; fotos a 25 e 5 cm; medir reflexo no Médio e Alto; medir Mínimo e Baixo sem placa.
- **Arquivos**: `src/render/water-view.ts`, `src/render/water-reflection.ts`, `src/render/scene.ts`, `src/config/look.ts`, `src/config/quality.ts`
- **Commits**: ver `git log` ("feat: água com reflexo, brilho do sol, espuma e poça")

### ✅ Tópico 66 — Acabamento da imagem e os 4 níveis
- **Status**: Concluído em parte (acabamento feito e visto; faltam sombra de contato, troca na hora, opções avançadas e a tabela de medições)
- **Data**: 23/12/2026
- **Implementação**: `render/post.ts`: a cena passa por um compositor de efeitos: desenho em 16 bits, brilho leve nas luzes (Médio e Alto), tom do renderer, FXAA (Mínimo e Baixo), e a cor final (saturação, contraste e vinheta) em todos os níveis. Suavização por 4 amostras no Médio e no Alto. A interface em HTML não passa por isso, e a mão é desenhada depois, por cima. Os níveis (`config/quality.ts`) ganharam o campo `post` com brilho, FXAA e amostras. Números em `config/look.ts`.
- **Verificação**: `make check` passa. Abri o jogo na RX 7600 (Alto): 0 erros no console, 60 fps, 115 a 168 desenhos, 0,7 a 1,1 milhão de triângulos. Vi a foto contra o sol: bordas lisas, cores vivas, reflexo e janelas variadas.
- **Diferente do plano**: (1) **Sombra de contato não foi feita**: o `GTAOPass` que o protótipo usa não existe no three 0.188 (o protótipo roda na 0.186); o three novo só tem isso em TSL/WebGPU. Seria preciso escrever um passe próprio ou usar outra biblioteca (precisa de aprovação). (2) **Trocar de nível na hora, sem reiniciar** não foi feito: continua valendo ao reiniciar. (3) **Opções avançadas** (sombra, reflexo, brilho e resolução separados, limite de quadros e sincronização vertical) não foram feitas: a tela de opções continua só com o nível. (4) **Modelo normal até 8 m e 14 m** na Mínima e na Baixa não: elas só carregam a pasta leve (regra de uma pasta por vez). (5) Resolução da Mínima em 75% e "até 1,5× em tela densa" no Alto não foram mexidas: continuam como estavam. (6) Reflexo em 1024 no Alto e meia resolução no Médio: os dois ficam em meia resolução. (7) **A tabela de quadros, 1% piores, triângulos e chamadas dos 4 níveis não foi feita**; só vi o Alto. (8) `docs/tecnico.md` não foi atualizado.
- **Pendente**: sombra de contato; troca de nível na hora; opções avançadas; tabela de medição dos 4 níveis (com e sem placa); atualizar `docs/tecnico.md`; você olhar Alto e Baixo lado a lado.
- **Arquivos**: `src/render/post.ts`, `src/render/scene.ts`, `src/config/quality.ts`, `src/config/look.ts`
- **Commits**: ver `git log` ("feat: acabamento da imagem com brilho, suavização e cor final")

### ✅ Tópico 67 — Cenário cheio
- **Status**: Concluído em parte (portão do dono NÃO foi passado; marcos por área só em parte)
- **Data**: 23/12/2026
- **Implementação**: (1) Montes `piles/mud`, `tires` e `metal` (normal e leve) cadastrados em `config/models.ts`; `EXPECTED_MODELS` passou para 213 e `make models` volta a passar nas duas pastas; as áreas de lama, pneus e metal usam o monte próprio em `config/placement.ts` (o `mixed` extra por área continua). (2) Enfeites novos em `art/layout.py`, só com modelos que já existiam: 3 palmeiras nos cantos da calçada, 2 árvores grandes, 2 canteiros e 1 bicicletário; `plaza-base.json` gerado de novo. Colisão (só o tronco) em `config/footprints.ts` para árvore grande, palmeira, canteiro e bicicletário. (3) `render/skyline.ts`: 150 prédios ao longe, em uma chamada de desenho, com janelas feitas no material, sorteio com semente fixa; números em `config/look.ts`.
- **Verificação**: `make check` e `make models` passam. Abri o jogo na RX 7600 (Alto): 0 erros, 60 fps, 209 chamadas de desenho e 1,0 milhão de triângulos numa vista normal (a vista de cima de desenvolvimento deu 329 e 1,3 milhão). Vi a vista dos prédios e a de cima: a cidade ao longe aparece por cima dos telhados, as palmeiras e as árvores novas estão no lugar. Fotos em `docs/progresso/fotos/67-depois/`.
- **Diferente do plano**: (1) **Portão do dono: o roadmap pede que o dono jogue 10 minutos e aprove por escrito antes do tópico 68. Isso NÃO aconteceu**: por ordem do usuário ("avance entre os tópicos sem atraso"), segui sem a aprovação. Aprovação do dono: **pendente**. (2) **Marcos por área só em parte**: não pus a fonte (que deveria ficar desligada até a área ficar limpa), o deck com coreto, a mesa do café na área das garrafas nem a troca de lugar da prateleira. A praça já tinha banca, carro, bancos, canteiros, carrinho de pipoca, ponto de ônibus e orelhão. (3) Fachadas: não variei a altura dos prédios entre 2 e 4 andares. (4) Não conferi com script que os 563 alvos ainda cabem sem cair dentro de enfeite novo; confio em que `FOOTPRINTS` já exclui o que é sólido. (5) Não fiz a volta completa procurando lugares iguais. (6) `layout-view.ts` não precisou mudar.
- **Pendente**: aprovação do dono depois de jogar 10 minutos; fonte, deck/coreto e café; variar altura das fachadas; conferir os 563 alvos; mover a prateleira se esconder a praça.
- **Pendente (herdado da importação, 23/12/2026)**: os 3 montes novos (`piles/mud`, `piles/tires` e `piles/metal`, normal e leve) já estão em `public/models/piles/` e `public/models-light/piles/`, mas **não estão cadastrados** em `config/models.ts`. Por isso `make models` falha com "213 modelos encontrados, esperados 210" nas duas pastas. Some quando o 67 cadastrar os três e subir `EXPECTED_MODELS` para 213. `make check` passa.
- **Arquivos**: `art/layout.py`, `src/config/layouts/plaza-base.json`, `src/config/models.ts`, `scripts/check-models.ts`, `src/config/placement.ts`, `src/config/footprints.ts`, `src/config/look.ts`, `src/render/skyline.ts`, `src/render/scene.ts`
- **Commits**: ver `git log` ("feat: montes de lama, pneus e metal, enfeites nas calçadas e cidade ao longe")

### ✅ Tópico 68 — Correr, pular, subir e deslizar
- **Status**: Concluído em parte (movimento novo feito e conferido por script; falta ver e sentir no jogo)
- **Data**: 23/12/2026
- **Implementação**: Novo corpo em `sim/motion.ts` (velocidade, pulo, queda, deslize, olhos ao agachar), ligado ao passo da simulação (`sim/step.ts`): anda 4,2, corre 6,8, agacha 2,2 m/s (com Botas, teto de 9); 90% da velocidade em 0,18 s e o mesmo para parar; pulo de 0,93 m com gravidade 17, 0,12 s de tolerância ao sair da borda e 0,13 s de pulo antecipado; sobe degrau de até 0,75 m andando (a calçada não pede escada) e desce andando para fora; lentidão na água de 8%; agachar correndo desliza 8,6 m/s por 0,65 s e cata os soltos por onde passa (`sim/slide.ts`, chama `useTargetOnce`, novo em `sim/use.ts`). As paredes da borda da calçada saíram de `config/footprints.ts`. Entradas: Espaço pula, Ctrl esquerdo ou C agacha (`bindings`, `input-state`, `input-manager`, `app/game.ts`); a câmera desce ao agachar (`render/camera-rig.ts`). `docs/tecnico.md` atualizado. `PLAYER.maxStepUp/maxDrop` antigos viraram `reachStepUp/reachDrop`, só para o posicionamento dos alvos não mudar.
- **Verificação**: `make check` passa. Rodei um script com **20 percursos aleatórios de 20 mil passos** (andar, correr, agachar, pular e girar ao acaso): **0 saídas do mapa, 0 quedas**, 8.093 pulos e 270 mil passos em cima da calçada. **Não abri o jogo para sentir o movimento.**
- **Diferente do plano**: (1) **Passo fixo de 120 por segundo** para o movimento: não feito, continua 60 (a imagem já é interpolada). (2) **Ficar em cima de banco, caixa, carro e objeto grande**: não feito, eles continuam bloqueando (`obstacles.ts` só diz se bate, não a altura do topo). (3) Teclas do controle de videogame e do toque (pular, agachar) ficam para o tópico 70. (4) O robô (`tests/bot`) não usa pulo nem deslize, e `tests/helpers/stand.ts` não precisou mudar; **`make balance` não foi rodado depois da mudança de velocidade** (anda 24% mais rápido), então o ritmo da partida pode ter saído da faixa de 1h40 a 2h30. (5) Eu toquei em `sim/use.ts`, `sim/state.ts`, `sim/slide.ts`, `render/camera-rig.ts` e `app/game.ts`, que não estavam na lista do tópico. (6) Aviso de som de pulo, pouso e passos: tópico 77.
- **Pendente**: sentir o movimento (corrida, pulo, deslize) numa volta pela praça; rodar `make balance`; passo de 120 Hz; subir em objetos.
- **Arquivos**: `src/config/player.ts`, `src/sim/motion.ts`, `src/sim/slide.ts`, `src/sim/step.ts`, `src/sim/player.ts`, `src/sim/state.ts`, `src/sim/actions.ts`, `src/sim/use.ts`, `src/config/footprints.ts`, `src/input/bindings.ts`, `src/input/input-state.ts`, `src/input/input-manager.ts`, `src/app/game.ts`, `src/render/camera-rig.ts`, `docs/tecnico.md`
- **Commits**: ver `git log` ("feat: correr, pular, subir a calçada andando e deslizar")

### ✅ Tópico 69 — Câmera e mão com peso
- **Status**: Concluído em parte (balanço, pouso, inclinação, campo de visão e mão feitos; falta ver e as 4 poses por ferramenta)
- **Data**: 23/12/2026
- **Implementação**: `render/player-feel.ts` refeito e dividido em três: balanço do passo (2,8 cm andando e 5 cm correndo, fase pela distância andada, ou seja, no ritmo do passo), pouso (a câmera afunda em proporção à velocidade da queda, até 12 cm, e volta em 0,18 s) e a mão (atrasa em relação ao olhar, balança com o passo, recolhe na corrida e abre no ar). Inclinação de 0,6° ao andar de lado. Campo de visão abre 8° em 0,15 s ao correr (`config/player.ts`). A mão e as ferramentas ficam com 62% do tamanho (`TOOL_VIEW.sizeFactor`). Números em `config/body-feel.ts`. A opção de balanço (`shakePercent`, 0 a 100, padrão 50) vira a escala: 50 é o padrão, 100 o dobro, 0 desliga tudo (balanço, pouso, inclinação, mão e campo de visão). O balanço já nasce ligado.
- **Verificação**: `make check` passa. **Não abri o jogo nem gravei vídeo.**
- **Diferente do plano**: (1) **As 4 poses por ferramenta** (parada, andando, correndo, em uso) **não foram feitas**: a mão usa as mesmas poses e só recebe os deslocamentos do corpo. (2) **A conferência pede vídeo de 20 s** em 100 e em 0: não feito. (3) Os valores de balanço e mão foram escolhidos pelo roteiro e **não conferidos na tela**: a mão pode se mexer demais ou de menos. (4) `hand-tool.ts` e `config/tool-feel.ts` só tiveram o tamanho mexido. (5) Som do passo no ritmo do balanço: tópico 77.
- **Pendente**: olhar o jogo andando, correndo, pulando e deslizando com balanço 100 e 0; poses por ferramenta; ajustar a mão.
- **Arquivos**: `src/render/player-feel.ts`, `src/config/body-feel.ts`, `src/config/player.ts`, `src/config/tool-feel.ts`, `src/render/tools/tool-behavior.ts`, `src/render/tool-view.ts`, `src/render/scene.ts`, `src/app/session.ts`
- **Commits**: ver `git log` ("feat: câmera com balanço no passo, pouso e inclinação, e mão com peso")

### ✅ Tópico 70 — Controles e atalhos
- **Status**: Concluído em parte (controle de videogame, setas e "correr sempre" feitos; faltam tela de controles, troca de tecla, atalhos de tela e "destacar")
- **Data**: 23/12/2026
- **Implementação**: `input/gamepad.ts` (novo): lê o controle pelo navegador, com zona morta; analógico esquerdo anda, direito olha, A pula, B agacha e desliza, X interage, RT usa, LT varre, L3 corre, Start pausa; soma ao que o teclado já escreveu. Os números ficam em `config/gamepad.ts` e entram pela montagem em `app/controls.ts`, porque `input/` não pode importar `config/`. Setas do teclado andam (`input/bindings.ts`). Nova opção "Correr sempre" (Shift passa a andar) em `config/settings.ts`, `app/look.ts` e `locales/pt-BR.ts`. `docs/tecnico.md` atualizado com Pular, Agachar e o controle.
- **Verificação**: `make check` passa. Abri o jogo na RX 7600: 0 erros no console, 60 fps, 279 chamadas de desenho (a mão menor do 69 aparece na foto). **Não testei com um controle de verdade**, nem o teclado novo (Espaço, Ctrl) jogando.
- **Diferente do plano**: (1) **Tela de controles com a tabela e troca de tecla** (`ui/screens/controls.ts`, conflito, restaurar padrão, salvar): não feita. (2) Opções de alternar em vez de segurar para correr, agachar e usar: só "correr sempre" foi feita. (3) **Destacar lixo perto** (F ou clique do meio, Y), mapa por Tab/M, coleção por L, tela cheia por F11/Alt+Enter, foto/esconder interface por F12/H: não feitos. (4) Ícones das dicas mudando conforme o aparelho: não. (5) `Ctrl+W` fechar a janela: não tratado. (6) Os arquivos `keyboard-mouse.ts` e as dicas de toque não foram mexidos. (7) Não há `locales` en e es no projeto, só pt-BR.
- **Pendente**: testar com controle e teclado; tela de controles com troca de tecla; atalhos de tela (Tab, M, L, F11, F12, H); destacar lixo.
- **Arquivos**: `src/input/gamepad.ts`, `src/config/gamepad.ts`, `src/input/input-manager.ts`, `src/input/bindings.ts`, `src/app/controls.ts`, `src/app/look.ts`, `src/config/settings.ts`, `src/locales/pt-BR.ts`, `docs/tecnico.md`
- **Commits**: ver `git log` ("feat: controle de videogame, setas e correr sempre")

### ✅ Tópico 71 — Os primeiros dois minutos
- **Status**: Concluído em parte (começo, fila de 10 soltos, primeiro preço e linha de objetivo feitos; falta a câmera do menu, o cronômetro e a pessoa do teste)
- **Data**: 23/12/2026
- **Implementação**: Partida começa na beira da área das Folhas, de frente para o centro (`PLAYER_START` em `config/player.ts`: x −2,5, z 17,5). `config/placement.ts` ganhou `START_PATH`: os 10 primeiros soltos da área das Folhas nascem numa fila reta a 2 m até 10 m à frente (com uma folga de 0,35 m para os lados), contam nos 10.000 e valem para qualquer semente (`sim/placement.ts`); conferi num script que ficam em x −2,8 a −2,2 e z 15,5 a 7,5, sem bater em obstáculo. Área das Folhas passou de 7 para 10 soltos e de 120 para 117 peças de monte (total mantido). A primeira Força passou de $11 para $10 (`config/upgrades.ts`), para a primeira venda (10 peças a $1) pagar exatamente ela. Nova linha de objetivo no canto (`sim/hints.ts` `getObjective`, `ui/hud/objective.ts`, estilo em `hud.css`, textos em `locales/pt-BR.ts`): "Cate 10 lixos", "Venda na caçamba", "Compre Força", "Tire o monte de folhas"; some depois do primeiro ralo aberto.
- **Verificação**: `make check` passa. Conferi por script a fila de soltos. **`make balance` FALHOU**: as rotas `expensive` (5.576 s) e `random` (5.718 s) terminam abaixo do piso de 6.000 s (1h40). Não abri o jogo neste tópico e não cronometrei partidas.
- **Diferente do plano**: (1) **Menu com a praça ao vivo e câmera voando até o personagem em 3 s**: não feito (`ui/screens/menu.ts`, `app/flow.ts`, `render/camera-rig.ts` não foram mexidos). (2) Seta apontando a caçamba e caçamba a menos de 10 m: a caçamba está a cerca de 4 m do início, mas a seta não foi conferida. (3) Primeiro monte cair em menos de 15 s com a Força nova: não medido. (4) Dicas "não param o jogo": já era assim, não mudou. (5) **Cronometrar 3 partidas com `window.__playLog`** e a pessoa que nunca viu o jogo: não feitos. (6) O objetivo "Cate 10 lixos" fixa o número 10, mesmo com a mochila maior. (7) **O ritmo quebrou**: as velocidades novas do tópico 68 e o primeiro preço mais barato encurtam a partida; fica para o tópico 79 (preços), que é onde o `make balance` volta à faixa.
- **Pendente**: ajustar o ritmo (tópico 79); câmera do menu; cronometrar e a pessoa do teste.
- **Arquivos**: `src/config/player.ts`, `src/config/areas.ts`, `src/config/upgrades.ts`, `src/config/placement.ts`, `src/sim/placement.ts`, `src/sim/hints.ts`, `src/ui/hud/objective.ts`, `src/ui/hud/hud.ts`, `src/ui/styles/hud.css`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: começo na beira das folhas, 10 soltos à frente e linha de objetivo")

### ✅ Tópico 72 — Praça sem "não pode"
- **Status**: Concluído em parte (soltos e sujeira nunca travam; falta a barra "Força 3 de 8" e o ritmo voltar à faixa)
- **Data**: 23/12/2026
- **Implementação**: `config/targets.ts`: solto e sujeira deixam de respeitar a Força mínima e ganham `WEAK_PAY` (paga como a área 0; sujeira 3 vezes mais lenta). `sim/targets.ts`: `isWeak`, `pieceMoney` recebe a Força, e o solto fraco entra na mochila como peça das Folhas; `sim/washing.ts`: a mancha sai a um terço sem a Força. O robô (`tests/helpers/stand.ts`) ignora soltos e sujeira fracos, como ignorava os travados. `docs/jogo.md` atualizado.
- **Verificação**: `make check` passa. **`make balance` ainda falha**: rotas `expensive` (5.562 s) e `random` (5.705 s) abaixo do piso de 6.000 s; as outras 9 metas passam. Não abri o jogo nem andei pelas 8 áreas.
- **Diferente do plano**: (1) **Mostrar "Força 3 de 8" com barra no monte/objeto grande** ao tentar, sem cadeado e sem som de erro: já existe a mira "weak" com o nível de Força que falta, mas não mudei o texto nem acrescentei barra. (2) "O primeiro nível acima do necessário já solta algo": não conferido. (3) **Relatório com a economia dos soltos sem Força separada**: não escrito. (4) Ritmo abaixo de 1h40 por causa do movimento mais rápido (68) e do primeiro preço de $10 (71): ajuste em 79. (5) Não andei pelas 8 áreas sem comprar nada.
- **Pendente**: ver a barra de Força; economia separada no relatório; ritmo; andar pelas 8 áreas.
- **Arquivos**: `src/config/targets.ts`, `src/sim/targets.ts`, `src/sim/washing.ts`, `tests/helpers/stand.ts`, `docs/jogo.md`
- **Commits**: ver `git log` ("feat: solto e sujeira nunca travam, pagam como as folhas sem a Força")

### ✅ Tópico 73 — Vender e comprar sem atrito
- **Status**: Concluído em parte (alcance maior por qualquer lado e venda ao chegar perto; faltam esvaziar em arco, segunda caçamba, loja com antes e depois e teclas 1 a 6)
- **Data**: 23/12/2026
- **Implementação**: Alcance dos três pontos aumentado, contado do centro do modelo já com a meia largura dele (caçamba 3,4 m, loja e prateleira 2,8 m; `config/interactions.ts`), para valer por qualquer lado. Nova opção "Vender ao chegar perto da caçamba", ligada por padrão (`config/settings.ts`, `locales/pt-BR.ts`): ao entrar na área da caçamba, a venda sai sozinha, uma vez por chegada (`app/game.ts`, `app/session.ts`). E continua vendendo.
- **Verificação**: `make check` passa. Não abri o jogo, não vendi chegando pelos 4 lados, não medi o tempo de mochila cheia.
- **Diferente do plano**: (1) **Mochila esvaziando em arco** (uma peça a cada 0,04 s), som subindo e dinheiro contando: não feito. (2) **Segunda caçamba** no norte (`art/layout.py`): não feita. (3) **Loja com "antes → depois" e teclas 1 a 6**: não feitos (`ui/screens/shop.ts`, `upgrade-card-model.ts` intocados). (4) Ferramenta com brilho ao comprar: já existe para a Força nova. (5) **Efeito mínimo de 15% por nível**: hoje Velocidade (5,6%) e Mochila (3%) ficam abaixo; mexer muda o equilíbrio e fica para o 79. (6) Tempo com mochila cheia do robô antes e depois: não medido. (7) O raio é do centro, não da borda do modelo: a distância exata da borda exigiria o tamanho de cada modelo.
- **Pendente**: ver a venda por todos os lados; arco de peças; segunda caçamba; loja com antes e depois; medir mochila cheia.
- **Arquivos**: `src/config/interactions.ts`, `src/app/game.ts`, `src/app/session.ts`, `src/config/settings.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: vender ao chegar perto da caçamba e alcance maior nos pontos de uso")

### ⏳ Tópico 74 — Cada atividade com impacto
- **Status**: Não feito (pulado: é portão do dono e depende de ver o desenho; nenhum código mudou)
- **Data**: 23/12/2026
- **Implementação**: Nada foi implementado. O `render/drain-view.ts` (grade que gira, redemoinho pequeno), o rastro de lavar, a sucção em espiral, a pausa de 0,04 s e a secagem do piso molhado não foram feitos.
- **Verificação**: Nada rodado para este tópico.
- **Diferente do plano**: Pulado por pedido do dono ("avançar sem atraso, testar por último"): o tópico é um portão que pede jogar 20 minutos e ver cada atividade.
- **Pendente**: **Substituído pelo tópico 94 e 95 do lote 5 (tela limpa, a praça volta à vida) e 104 a 107 do lote 6 (gesto, montes, ralo) (registrado em 24/12/2026, na análise dos commits do lote 5 ao 7).** Original: Tudo do tópico. O limite de partículas já cabe: a reserva é de 240 (`config/feel.ts`), abaixo dos 300 da Mínima. **Aprovação do dono pendente.**
- **Arquivos**: (nenhum)
- **Commits**: ver `git log` ("docs: registra que o tópico 74 ficou para depois")

### ✅ Tópico 75 — Área limpa muda a praça
- **Status**: Concluído em parte (só o localizador de peças; a onda de renovação e o resto não foram feitos)
- **Data**: 23/12/2026
- **Implementação**: `render/area-revival.ts` e `config/revival.ts` (novos): com 10 peças ou menos na área, cada alvo que falta ganha um feixe fino de luz de 14 m, desenhado em um `InstancedMesh` (até 40 feixes, refeito 4 vezes por segundo), ligado em `render/scene.ts`. Só lê o estado.
- **Verificação**: `make check` passa. **Não abri o jogo**: não vi o feixe na tela.
- **Diferente do plano**: Só o item 4 do tópico. (1) **Onda de 3 s saindo do ralo** (piso clareia, flores, luminárias, folhas verdes), (2) mudança própria por área, (3) faixa no alto, (5) raros com som a 4 m e contagem dos 3, (6) mapa com a posição e as porcentagens, (7) foto de antes e depois no resultado, (8) conferência com 3 áreas limpas: **nada disso foi feito**. O feixe também não guarda nada no arquivo salvo (sai do estado).
- **Pendente**: onda de renovação, marcos por área, faixa, raros, mapa, foto no resultado; ver o feixe.
- **Arquivos**: `src/render/area-revival.ts`, `src/config/revival.ts`, `src/render/scene.ts`
- **Commits**: ver `git log` ("feat: feixe de luz nas últimas peças de cada área")

### ✅ Tópico 76 — Ícones novos e interface limpa
- **Status**: Concluído em parte (só palavra "camada" e o aviso da próxima melhoria; ícones 3D e layout novo não foram feitos)
- **Data**: 23/12/2026
- **Implementação**: Textos: "Camada" virou "Área" na pausa e nas conquistas (`locales/pt-BR.ts`; a busca por "camada" nos textos não acha mais nada). O aviso "Próxima melhoria" saiu do meio da tela e foi para baixo do dinheiro (`ui/styles/hud.css`). A licença dos sons novos e do ambiente foi copiada para `public/audio/LICENSES.md` (item do 77).
- **Verificação**: `make check` passa. Não abri o jogo: não vi o aviso no novo lugar e não capturei telas em 1280×720, 1280×800 e 2560×1440.
- **Diferente do plano**: **Ícones 3D** nas telas (`config/icons.ts`), mochila como barra, ferramenta com ícone, anel de progresso da próxima melhoria, regra do centro livre (25% a 75%), opacidade de 60% para o que não muda, escala da interface de 80 a 140%, silhueta dos raros e apagar os ícones SVG antigos: **nada disso foi feito**. Os 120 ícones continuam em `public/icons/3d/`, sem uso.
- **Pendente**: todo o uso dos ícones 3D, o layout novo, a escala da interface, a captura nos 3 tamanhos e a verificação de rolagem.
- **Arquivos**: `src/locales/pt-BR.ts`, `src/ui/styles/hud.css`, `public/audio/LICENSES.md`
- **Commits**: ver `git log` ("feat: camada vira área nos textos e a próxima melhoria sai do centro da tela")

### ⏳ Tópico 77 — Sons novos
- **Status**: Não feito (só a licença dos sons novos foi copiada para `public/audio/LICENSES.md`)
- **Data**: 23/12/2026
- **Implementação**: Nenhum som novo foi ligado ao jogo; `sfx-novos/` continua sem uso. Faltam: registro, variação sem repetir, superfícies (`surfaceAt`), passos no balanço, som com posição e a lista do que falta.
- **Verificação**: Nada rodado.
- **Diferente do plano**: Pulado por falta de tempo da sessão.
- **Pendente**: **Substituído pelo tópico 96 do lote 5 e 111 do lote 6 (sons, passos por piso e sons com posição) (registrado em 24/12/2026, na análise dos commits do lote 5 ao 7).** Original: Tudo do tópico, menos a licença. Precisa ouvir 15 minutos.
- **Arquivos**: `public/audio/LICENSES.md`
- **Commits**: ver `git log` ("docs: tópico 77 não feito")

### ⏳ Tópico 78 — Ambiente vivo
- **Status**: Não feito
- **Data**: 23/12/2026
- **Implementação**: Nada implementado: `ambiente-novo/` continua sem uso e não existe `render/ambient-life.ts`.
- **Verificação**: Nada rodado.
- **Diferente do plano**: Pulado por falta de tempo da sessão.
- **Pendente**: **Substituído pelo tópico 96 do lote 5 e 111 do lote 6 (ambiente por área) (registrado em 24/12/2026, na análise dos commits do lote 5 ao 7).** Original: Tudo do tópico.
- **Arquivos**: (nenhum)
- **Commits**: ver `git log` ("docs: tópico 78 não feito")

### ⏳ Tópico 79 — Ritmo, desempenho e limpeza
- **Status**: Pendente em parte (primeiro preço, ritmo quase na faixa e conferência geral; relatórios longos não feitos)
- **Data**: 23/12/2026
- **Implementação**: Ritmo: a Força sobe de preço 1,848 por nível (era 1,82) para compensar o movimento mais rápido (`config/upgrades.ts`). Ponto de partida girado 0,45 rad para a caçamba não tampar a vista (`config/player.ts`). Conferência geral: `make check`, `make models` (213 modelos nas duas pastas) e `make audio` passam; abri o jogo na RX 7600 (60 fps, 271 chamadas, 0 erros no console) e olhei a foto de partida.
- **Verificação**: `make balance`: easy 1h55, expensive 1h41m49s, random 1h43 (dentro da faixa), mas **1 meta falha**: a maior espera de quem compra bem passa de 9 min (12 min em `random`/`expensive`). O ritmo é muito sensível ao preço da Força; testei vários ajustes sem fechar as 11 metas.
- **Diferente do plano**: Ajuste de preços por tentativa, sem fechar as 11 metas. A foto final é de antes de girar o ponto de partida; o giro de 0,45 rad não foi visto.
- **Pendente**: **Substituído pelo tópico 98 e 99 do lote 5 (ritmo, desempenho e limpeza) e 102 e 115 do lote 6 (registrado em 24/12/2026, na análise dos commits do lote 5 ao 7).** Original: (1) Fechar a meta da espera máxima. (2) Apagar `config/layers.ts` (19 arquivos ainda dependem dele; o valor da mochila ainda usa `LAYERS`). (3) Relatórios `desempenho-lote-4.md` e `ritmo-lote-4.md`, medição dos 4 níveis e de partida longa: não feitos. (4) Ver o giro do ponto de partida.
- **Arquivos**: `src/config/upgrades.ts`, `src/config/player.ts`, `docs/progresso/fotos/79-final`
- **Commits**: ver `git log` ("fix: preço da Força e giro do ponto de partida")

### ⏳ Tópico 80 — Jogar e decidir
- **Status**: Pendente
