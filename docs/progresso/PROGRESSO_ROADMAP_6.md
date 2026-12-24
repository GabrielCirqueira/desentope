# Progresso do Roadmap — Lote 6 (terminar de verdade)

> Detalhamento dos tópicos 101 ao 120: 101 a 116 são do lote 6, e 117 a 120 são do começo do lote 7.

### ⏳ Tópico 101 — Ver tudo que ainda não foi visto
- **Status**: Feito, falta ver (a onda da área não aparece na foto, e o dono ainda não olhou a página)
- **Data**: 24/12/2026
- **Implementação**: `?limpo=`, `?areas=`, `?tamanho=`, `?forca=`, `?dinheiro=` só no modo de desenvolvimento, pelas regras de `sim/jump`; `make momentos` tira as fotos sem abrir janela e monta a página.
- **Verificação**: `make check`; `make build` sem os atalhos; 36 fotos sem erro no console, todas olhadas. Defeitos em `relatorios/defeitos-lote-6.md`.
- **Arquivos**: `src/sim/{jump,sludge}.ts`, `src/app/{dev-jump,main,session}.ts`, `scripts/momentos.ts`, `Makefile`
- **Diferente do plano**: o fotógrafo dos momentos é um arquivo novo (`scripts/momentos.ts`); `fotos.ts` ficou como estava.
- **Pendente**: o dono olhar a página; a onda (109).

### ⏳ Tópico 102 — Liso em todos os níveis
- **Status**: Feito, falta ver (as metas de quadros não foram batidas)
- **Data**: 24/12/2026
- **Implementação**: `make medir` mede sem teto (esperando a placa) e no ritmo do monitor (`TETO=1`), com mediana, 5%, 1% e contagem de programas, e recusa desenho por software. Cada bloco do mapa ganhou posição própria, para ser desenhado do perto para o longe. O reflexo não é refeito sem água na tela.
- **Verificação**: `make check`; medições em `relatorios/desempenho-lote-6.md`, 1600×900 e 1280×800, sem erro no console.
- **Arquivos**: `scripts/medir.ts`, `tests/soak/cdp.ts`, `src/app/main.ts`, `src/render/{layout-view,water-view}.ts`
- **Diferente do plano**: a suavização de bordas barata não foi portada: a testada antes serrilhava os prédios. Nada da imagem mudou.
- **Pendente**: escolher a suavização de bordas (o dono apertar M no protótipo); baixar o reflexo do Alto para 640 a cada 2 quadros (ganha uns 8%, decisão do dono); 37 programas no fim contra 36 a 33 no começo (algum material compila no meio do jogo); custo do lodo; limpeza da área dividida entre quadros (depois do 105); medida sem placa.

### ⏳ Tópico 103 — Ferramentas e placar em 3D
- **Status**: Feito, falta ver (a animação da troca não saiu nas fotos)
- **Data**: 24/12/2026
- **Implementação**: cada nível de Tamanho mostra o modelo dele, com a cabeça alargada na largura e o cabo até a mão. Na troca, a velha encolhe e a nova entra girando. A gigante vai mais à frente e a câmera sobe 10 cm. O placar é o modelo, com a porcentagem na tela. As formas provisórias saíram.
- **Verificação**: `make check`; `make models` (220); dez fotos, uma por nível, em `fotos/lote-6/103/`, todas olhadas, sem erro no console.
- **Arquivos**: `src/render/tools/{floor-tool,floor-head,spray}.ts`, `src/render/{scoreboard,light-shader,scene,camera-rig}.ts`, `src/config/{models,floor-tools,feel}.ts`, `src/sim/floor-tool.ts`, `src/app/main.ts`, `docs/{jogo,tecnico}.md`
- **Diferente do plano**: `check-models.ts` e `make_light.py` já estavam certos desde a preparação do lote.
- **Pendente**: ver a troca de ferramenta e a câmera da gigante em movimento.

### ⏳ Tópico 104 — O gesto de limpar
- **Status**: Feito, falta ver (brilho molhado, inclinação e respingos não se destacam nas imagens)
- **Data**: 24/12/2026
- **Implementação**: o chão recém-limpo escurece e brilha por 1,5 s; a cabeça chega atrasada na curva e inclina até 8°; no lodo grosso anda 15% mais devagar que o olhar e treme; os respingos saem das pontas, para os lados. `make momentos` grava 10 s de cada ferramenta em vídeo.
- **Verificação**: `make check`; seis vídeos e sequências sem erro no console; teste descartável de uma passada reta a 2, 6 e 12 m/s: dentro de cada área o caminho sai uniforme (sem risco). O primeiro traço sai no mesmo passo do clique, pela regra.
- **Arquivos**: `src/render/{sludge-view,light-shader,scene}.ts`, `src/render/tools/{floor-tool,spray,tool-lag}.ts`, `src/config/feel.ts`, `src/sim/sludge.ts`, `scripts/momentos.ts`, `.gitignore`
- **Diferente do plano**: os vídeos ficam só neste computador (`fotos/lote-6/104/*.mp4`, fora do git); `particles.ts` não precisou mudar.
- **Pendente**: o dono assistir aos vídeos e dizer qual ferramenta é a mais fraca.

### ⏳ Tópico 105 — Limpar é o jogo
- **Status**: Feito, falta ver
- **O que foi feito**:
  - Uma área só fica pronta com o lodo dela limpo (decisão sua de 24/12). Faltando menos de 3%, o resto sai sozinho.
  - Lodo, resistência, pagamento e preços ajustados por busca automática.
  - O robô separa o tempo em limpando, passando no limpo, puxando, andando, vendendo, por área.
  - Quantidades pequenas de lodo deixaram de se perder no arredondamento.
  - `priceMultiplier` fixo em 1 removido.
- **Verificação**:
  - `make check` passa.
  - `make balance`: 10 de 20 testes. Tabela em `docs/progresso/relatorios/ritmo-lote-6.md`.
- **Pendente**:
  - Limpar parou em 37% (meta: 40%). O roadmap manda perguntar antes de forçar: fica para o fim.
  - Metas não atingidas: 3.000 pontos em 10 s, lodo pagando metade, rota "caras primeiro", rota fácil 2 min curta.
  - Montes de 8 a 15 s e as 20 sementes não foram medidos.
  - Jogar para sentir o ritmo novo.
- **Diferente do plano**: `balance-goals.ts` não mudou; os limites continuam os mesmos. A regra da área pronta foi para `sim/area-done.ts`.
- **Arquivos**: `config/{sludge,targets,areas,upgrades,floor-tools}.ts`, `sim/`, `audio/music-director.ts`, `tests/bot/{bot,report}.ts`, `docs/jogo.md`

### ⏳ Tópico 106 — Montes, objetos grandes e caçamba
- **Status**: Feito, falta ver
- **O que foi feito**:
  - O monte tomba um pouco mais para quem puxa a cada quarto que perde, além de baixar.
  - Ao desabar, o desenho para por 0,04 s (não para com o tremor desligado nas opções).
  - Onde há um monte fica uma marca escura de borda no lodo, desenhada na linha d'água.
  - O objeto grande estufa antes de voar, e o caminhão balança quando ele chega.
  - A animação de venda acontece na coleta mais perto, não só em uma das duas.
  - Defeito antigo achado nas fotos e corrigido: o monte pequeno de folhas tinha 4 cm fora d'água, e a mira pedia para puxar algo quase invisível. Os montes de folhas agora boiam (só no desenho).
- **Verificação**:
  - `make check` passa.
  - Fotos em `docs/progresso/fotos/lote-6/106/`: o monte cheio, com 14 de 24 peças e com 7, e a marca no lodo (tirada antes de deixar a marca um pouco mais suave).
  - No Chrome sem janela, o objeto grande saiu aos 0,2 s e o caminhão começou a balançar aos 1,3 s, com até 0,036 rad.
- **Pendente**:
  - O pior quadro no desabamento (meta: até 25 ms) não foi medido: a máquina estava ocupada com a busca dos números do tópico 105. Entra na medição do 115.
  - Ver em movimento o tombo, o tranco, o voo e o balanço: foto parada não mostra.
  - A venda na segunda coleta não foi vista na tela.
- **Diferente do plano**: as reações novas ficaram em `render/impacts.ts` e `render/pile-marks.ts`, porque `scene.ts` passava do limite da função. `scene.ts` ainda tem mais de 300 linhas (tópico 114).
- **Arquivos**: `render/{impacts,pile-marks,targets-view,big-object-view,scene}.ts`, `config/{feel,layout}.ts`, `tests/soak/cdp.ts`

### ⏳ Tópico 107 — Ralo e água
- **Status**: Feito, falta ver
- **O que foi feito**:
  - Ralo liberado ganha um anel de luz pulsando, um feixe de 3 m e um som baixo de água presa a menos de 12 m.
  - Ao abrir, a grade gira 90 graus, sobe e some, e folhas e espuma rodam para dentro por 4 s.
  - Cada ralo aberto baixa a água da praça inteira em 5 cm, em 6 s. Com os 8, ela vai de 45 para 5 cm. Antes ela acompanhava o quanto da praça estava limpo.
  - Marca molhada nas paredes até a altura em que a água começou.
- **Verificação**:
  - `make check` passa.
  - No Chrome sem janela, ao abrir um ralo a água foi de 0,450 para 0,441 (1 s), 0,424 (3 s) e 0,400 (6 s).
  - Fotos em `docs/progresso/fotos/lote-6/107/`: o ralo pronto de perto e a 18 m (o feixe aparece, mas fraco; aumentei a força dele depois da foto) e depois de aberto.
  - Sem nenhuma melhoria toda passada tira lodo (`minPassFraction` acima de zero), e nenhum texto diz que não pode.
- **Pendente**:
  - Ouvir o som da água presa.
  - Ver em movimento a grade saindo e o redemoinho.
  - A marca na mureta e a troca da água para o piso sem salto de cor não foram vistas de perto.
- **Diferente do plano**: o desenho novo ficou em `render/drain-view.ts` e `config/drain-view.ts`. A marca molhada está em `render/light-shader.ts`, e o som em `audio/ambience.ts` e `config/sounds.ts`. `sim/drains.ts` e `sim/areas.ts` não precisaram mudar; a água está em `sim/water.ts`.
- **Arquivos**: `render/{drain-view,impacts,scene,light-shader}.ts`, `config/{drain-view,sounds}.ts`, `audio/ambience.ts`, `sim/water.ts`

### ⏳ Tópico 108 — O dono joga
- **Status**: Pendente
- **O que foi feito**: o roteiro e as perguntas em `docs/progresso/relatorios/partida-do-dono-lote-6.md`.
- **Verificação**: nenhuma. Ninguém jogou.
- **Pendente**: o tópico inteiro. É um portão que só você passa; segui para os próximos a seu pedido, e a decisão fica para o fim do lote.

### ⏳ Tópico 109 — Cada área e cada 25%
- **Status**: Feito, falta ver
- **O que foi feito**:
  - Copas das árvores começam secas e ficam verdes quando a área delas perde o último lixo.
  - Flores nascem em volta das árvores, canteiros, postes e bancos da área; os postes dela acendem.
  - 25%: pássaros. 75%: água na fonte e borboletas. 100%: todos os postes acesos e o número do placar piscando.
  - Faixa "Praça 50% limpa" a cada quarto. Jogo aberto já adiantado não repete a faixa.
  - Cada mudança leva 4 s. Tudo sai do estado: um jogo salvo abre já como estava.
  - A fonte fica na calçada do norte, seca, desde o começo.
- **Verificação**:
  - `make check` passa.
  - Fotos com `?limpo=0, 25, 50, 75, 100` em `docs/progresso/fotos/lote-6/109/`: as cinco são diferentes entre si, sem erro no console.
- **Pendente**:
  - Ver em movimento a transição de 4 s, a faixa, a fonte, os pássaros, as borboletas e o pisca do placar. Nas fotos os pássaros são pontos minúsculos.
  - O custo (meta: menos de 1 ms) não foi medido; entra no 115.
  - "Marco da área": não há modelo de marco por área. Acendem os postes da área.
- **Diferente do plano**: o céu não ganhou as duas imagens de cubo; o clima que já existia muda o céu do azul ao dourado conforme a praça é limpa. As fachadas na metade também já vinham do que existia. A vida nova está em `render/ambient-life.ts`, e a faixa em `ui/hud/milestone.ts`.
- **Arquivos**: `render/{ambient-life,revival-uniforms,light-shader,surface-material,impacts,scoreboard}.ts`, `config/{revival,feel}.ts`, `ui/hud/{milestone,hud}.ts`, `ui/styles/hud.css`, `locales/pt-BR.ts`, `app/main.ts`

### ⏳ Tópico 110 — Raros e final
- **Status**: Feito, falta ver
- **O que foi feito**:
  - Raro escondido a menos de 4 m dá um toque baixo, do lado em que está e mais forte de perto, e um brilho rápido no esconderijo.
  - Faixa "Raros 2 de 3" quando uma área fica pronta.
  - No final, a câmera sobe para o mesmo ponto da abertura.
  - Resultado com antes e depois: a praça desenhada duas vezes do mesmo ponto, com todo o lodo e sem nenhum, e um risco que se arrasta.
  - O resultado ganhou "Montes derrubados". O botão para continuar andando já existia.
- **Verificação**:
  - `make check` passa.
  - Final rodado num navegador escondido (`?limpo=99` e o tampão puxado pelo script): escoa, termina, abre o resultado com as duas imagens, sem erro no console. Foto em `docs/progresso/fotos/lote-6/110/`.
- **Pendente**:
  - Ouvir a pista do raro e ver o brilho.
  - Ver em movimento o redemoinho, a subida da câmera e arrastar o risco.
  - O teste pôs o tampão no jogo à força, sem limpar os últimos alvos; o contador chegando a 0 não foi visto assim.
  - Os botões do resultado ficam abaixo da dobra em 1280×720 (a tela rola). Revisto no 112.
- **Diferente do plano**: a pista, o antes e depois e a faixa foram para arquivos novos (`sim/rare-hint.ts`, `render/before-after.ts`, `ui/hud/milestone.ts`).
- **Arquivos**: `sim/{rare-hint,run-summary}.ts`, `render/{rare-view,before-after,sludge-view,scene}.ts`, `audio/{audio-engine,ambience}.ts`, `config/{finale,rares,sounds}.ts`, `ui/`, `app/flow.ts`, `locales/pt-BR.ts`

### ⏳ Tópico 111 — Sons e ambiente
- **Status**: Feito, falta ver
- **O que foi feito**:
  - Puxar, desabar, arrancar, ralo, comprar, vender, catar, menu e mochila cheia usam os sons novos, sem repetir a última variação.
  - Contínuo da ferramenta até 4% mais agudo correndo; entra em 0,06 s e sai em 0,2 s. Fazer força num objeto grande tem som contínuo.
  - Passos: calçada, água e lodo (o molhado tocado mais grave).
  - Ambiente: começa abafado e abre com o total limpo; vento, cidade, água parada e correndo, pássaros, conversa, fonte e grilos; pássaro, cachorro, bicicleta e sino de vez em quando, cada um quando a área dele fica limpa.
  - Prêmio de 1% baixo e com 20 s entre dois; o de cada 25% é outro.
  - `sfx-novos/` foi para `public/audio/sfx/` e `ambiente-novo/` para `public/audio/ambient/`.
- **Verificação**:
  - `make check` e `make audio` passam (22,3 MB de 25).
  - Jogo rodado num navegador escondido, andando e limpando: sem erro no console. **Nada foi ouvido.**
- **Pendente**:
  - Você ouvir com fone por 15 minutos e dizer o som que cansou primeiro.
  - Não há grama nem deck no mapa: os passos `grama` e `deck` ficaram sem uso, e a conversa toca no centro da área da madeira.
  - Sem uso também: `catar/mochila`, `succao/entrou`, `varrer/rastelo` e `varrer/soprador`.
  - Faltam gerar: passo de lodo próprio (hoje é o molhado mais grave).
  - Os sons antigos sintetizados que saíram continuam na pasta; entram na lista de sobras do 114.
  - Cortei 0,04 s de silêncio do começo de `catar/lata_4.wav`.
- **Arquivos**: `config/{sounds,materials,nature}.ts`, `audio/`, `app/audio.ts`, `sim/sludge.ts`, `scripts/check-audio.ts`, `public/audio/`

### ⏳ Tópico 112 — Tela, controle e resoluções
- **Status**: Feito, falta ver
- **O que foi feito**:
  - O alvo mirado só se destaca a menos de 2,5 m.
  - Coleção, mapa da pausa e conquistas usam os ícones 3D.
  - "Tamanho da interface", de 80 a 140%, nas opções.
  - Controle: o gatilho limpa, X abre os cartões, o direcional escolhe, Y compra.
  - H esconde tudo por cima do jogo, inclusive a mira.
  - Opções e resultado em duas colunas; botões dos cartões rápidos com o estilo do jogo; créditos atualizados.
  - "Próxima melhoria" virou "Próxima". Nenhum texto diz "camada".
- **Verificação**:
  - `make check` passa.
  - 10 telas fotografadas em 1280 × 720, 1280 × 800, 1600 × 900 e 2560 × 1440, com conferência automática de corte e rolagem: nada. Página em `docs/progresso/fotos/lote-6/112/index.html`.
- **Pendente**:
  - Jogar 5 minutos só com o controle. Não há controle nesta máquina: nada dele foi testado.
  - A escala em 80% e 140% e a tecla H não foram fotografadas.
  - A contagem de 5 palavras foi olhada por alto, não frase por frase.
- **Diferente do plano**: o "contorno claro" continua sendo o alvo clareado, não um traço em volta. `getRareSheet` deixou de ser usado e entra na lista do 114.
- **Arquivos**: `input/`, `config/{gamepad,settings,interactions}.ts`, `ui/`, `app/{flow,quick-shop}.ts`, `render/targets-view.ts`, `locales/pt-BR.ts`

### ⏳ Tópico 113 — Salvar e abrir
- **Status**: Feito, falta ver
- **O que foi feito**:
  - Partida das versões 5 a 7 abre com o aviso "A praça mudou. Seu dinheiro e suas melhorias continuam.", uma vez: ela é regravada na versão 8 ao abrir.
  - Partida anterior à 5 continua guardada em cópia, com o aviso antigo; arquivo quebrado de qualquer versão volta a ser tratado como quebrado.
- **Verificação**: `make check` passa. Salvar, abrir e comparar, rodado pelas regras (dinheiro, peças, dano e etapa do final iguais):

| Caso | Resultado |
|---|---|
| No meio de um monte | Igual |
| No meio de um objeto grande | Igual |
| No meio do ralo | Igual |
| Na onda (área recém-limpa) | Igual |
| No tampão do final | Igual, ainda no tampão |
| Com 97% limpo | Igual |
| Partida antiga (versões 7, 6, 5 e 4) | 5 a 7 convertidas com aviso uma vez; v6 e v5 com os preços devolvidos; 4 guardada em cópia |
| Fechar à força gravando (5 vezes) | Nunca quebrou: 3 vezes a partida inteira, 2 vezes nada (fechado antes da primeira gravação chegar ao disco) |

  - Arquivo cortado pela metade: cópia guardada e jogo novo.
- **Pendente**:
  - Testar com as suas partidas de verdade: mande a cópia de cada versão que tiver.
  - Ver o aviso no menu na tela.
  - O teste de fechar à força usou o `localStorage` do Chrome sem janela; no Electron não foi repetido.
- **Diferente do plano**: a versão do arquivo subiu para 8 só para o aviso aparecer uma vez.
- **Arquivos**: `platform/{migrations,save-game}.ts`, `ui/screens/menu.ts`, `app/{flow,session}.ts`, `locales/pt-BR.ts`

### ⏳ Tópico 114 — Apagar o que sobrou
- **Status**: Feito, falta ver
- **O que foi feito**:
  - `placement.ts` (364 linhas), `targets-view.ts` (440) e `scene.ts` (332) divididos por assunto; o maior agora tem 257.
  - `docs/jogo.md` e o resumo do `docs/tecnico.md` passam a descrever o jogo do lote 6 (ação, áreas, melhorias, controles, ritmo medido).
  - Lista do que sobrou, com tamanhos, em `relatorios/sobras-lote-6.md`.
- **Verificação**: `make check` passa. A praça gerada com 5 sementes é idêntica antes e depois (mesma assinatura). 8 fotos antes e depois, sem erro no console: cenário e interface iguais; muda só o lixo, sorteado a cada jogo novo.
- **Pendente**:
  - **Apagar o que sobrou espera o seu sim** (por isso o tamanho "depois" é o mesmo: 75,1 MB em `public/`).
  - As metas de desempenho do `CLAUDE.md` (até 200 chamadas e 350 mil triângulos) não batem com o que o jogo desenha hoje: decidir qual vale. Não mudei.
  - As seções antigas do `docs/tecnico.md` (telas, assets, sons) não foram reescritas.
- **Diferente do plano**: o `CLAUDE.md` não mudou.
- **Arquivos**: `sim/{placement,placement-spots}.ts`, `render/{targets-view,target-pools,target-place,scene,scene-parts}.ts`, `docs/{jogo,tecnico}.md`

### ⏳ Tópico 115 — Abrir rápido e aguentar horas
- **Status**: Feito, falta ver
- **O que foi feito**:
  - O jogo carrega só os modelos da lista de uso, e não mais o grupo inteiro do lote 1: de 283 para 273 arquivos e de 24,5 para 18,9 MB de modelos.
  - O robô de `tests/soak` passou a limpar o lodo (sem isso nunca terminava, desde o 105) e compara uma cena fixa no começo e no fim.
  - `tests/soak/cdp.ts` não cai mais se a pasta temporária do navegador não puder ser apagada.
- **Verificação**: `make check` passa.
  - Abertura da versão final: 6,2 a 6,4 s antes e depois. Sem o cache de sombreadores da placa (primeira vez no computador): 7,0 a 7,3 s. No perfil, quase todo o tempo é a placa preparando os sombreadores, um de cada vez.
  - Pedir os sombreadores todos de uma vez não mudou o tempo (7,0 a 7,3 s nos dois); desfeito.
  - Robô por 8 minutos, acelerado 24 vezes, no nível automático (Normal): 4 partidas completas e a quinta começada, sem erro. Memória 20,5 a 22 MB, 353 elementos na tela, 244 geometrias e 16 texturas, sem crescer; materiais compilados de 52 a 56, parados a partir do minuto 4.
  - Cena fixa: 44,8 quadros no começo e 56,3 no fim. Não ficou mais lento; a diferença passa de 5% para cima, porque a máquina varia.
- **Pendente** (parei de testar a pedido seu):
  - **Meta de 6 s não batida** na primeira abertura. Meshopt não resolveria: baixar e ler os modelos leva menos de 1 s. Por isso não pedi a biblioteca.
  - 50 vezes abrir, sair para o menu e abrir de novo: não concluído.
  - Medição final dos 3 níveis ao lado da do lote 5: não feita. Os níveis Leve e Alto não foram abertos depois da troca do carregamento.
  - Pior quadro no desabamento do monte (meta de 25 ms, do 106) e custo por quadro da praça viva (109): não medidos.
- **Diferente do plano**: `scripts/medir.ts` não mudou; mexi em `tests/soak/`.
- **Arquivos**: `app/main.ts`, `render/model-loader.ts`, `tests/soak/{soak,driver,cdp}.ts`, `tests/helpers/stand.ts`, `tests/bot/bot.ts`

### ⏳ Tópico 116 — Jogar e decidir
- **Status**: Pendente
- **O que foi feito**: `relatorios/teste-lote-6.md` criado, com o passo a passo, as perguntas e os critérios de decisão.
- **Verificação**: nada a rodar.
- **Pendente**: você jogar uma partida inteira, 5 pessoas de fora jogarem 20 minutos e a decisão ficar escrita.
- **Diferente do plano**: nada
- **Arquivos**: `docs/progresso/relatorios/teste-lote-6.md`

---

> **Lote 7 (24/12/2026):** os tópicos 108 e 116 passam para o 136 do novo roadmap. Os registros acima ficam como estão.

### ✅ Tópico 117 — Fontes, cores e peças
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `tokens.css` e `pecas.css` do design em `src/ui/styles/`; as 7 fontes carregam antes da primeira tela (`app/fonts.ts`); "Tamanho da interface" passou a mudar `--escala`. Os nomes de cor antigos ficaram em `legacy.css` até as telas serem refeitas.
- **Verificação**: `make check`; `make build` com `/fonts/` e `/ui/` relativos; `exemplo.html` com o CSS do design e com o do jogo iguais nos três estados (`fotos/lote-7/117/`, olhadas).
- **Diferente do plano**: quatro seletores do `pecas.css` ganharam mais peso para o Biome passar, sem mudar o desenho.
- **Pendente**: a janela do Electron não foi aberta (usa o servidor, como o navegador).
- **Arquivos**: `src/ui/styles/{tokens,pecas,legacy,base}.css`, `src/app/{fonts,main,flow}.ts`, `art/LICENSES.md`

### ✅ Tópico 118 — O nome em todo lugar, sem perder a partida
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: nome novo no `package.json`, na janela, na página e nos textos. A partida do Electron fica fixa em `~/.config/simulador-de-gari`; na primeira abertura, a pasta antiga (`~/.config/Electron`) é copiada e continua lá. As chaves do `localStorage` não mudaram.
- **Verificação**: `make check`; antes de mexer, cópia em `~/.config/Electron-copia-antes-do-lote-7`; o programa foi aberto sem janela sobre uma cópia da pasta, criou a nova e leu a partida e as opções.
- **Diferente do plano**: nada.
- **Pendente**: o dono abrir o jogo e ver se dinheiro e melhorias continuam (a partida desta máquina está no começo).
- **Arquivos**: `package.json`, `package-lock.json`, `index.html`, `desktop/main.cjs`, `src/locales/pt-BR.ts`, `CLAUDE.md`, `README.md`, `docs/{jogo,tecnico}.md`

### ⏳ Tópico 119 — Ícone, favicon e metadados
- **Status**: Feito, falta ver (a aba e a janela não foram olhadas com os olhos)
- **Data**: 24/12/2026
- **Implementação**: bloco de `<head>` do `METADADOS.md`, fundo marrom já no HTML; janela com título, ícone por sistema, fundo `#3B2413`, mostrada só quando pronta, e `appUserModelId`. Pacote anotado no tópico 49 do `lancamento.md`.
- **Verificação**: `make check`; `make build` com os sete arquivos presentes e caminhos relativos; o programa abriu sem janela e sem erro de ícone.
- **Diferente do plano**: o `lancamento.md` não tem "L9"; a anotação foi no tópico 49.
- **Pendente**: o dono ver o ícone na aba e na barra, e a janela abrindo marrom.
- **Arquivos**: `index.html`, `desktop/main.cjs`, `docs/roadmaps/lancamento.md`

### ✅ Tópico 120 — Ver a tela ao lado do design
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `?tela=<Nome>` monta o estado de cada tela (só em desenvolvimento; `app/dev-screens.ts`); `make comparar [T=…] [O=pasta]` fotografa sem janela e junta com a foto do design, com um `index.html`.
- **Verificação**: `make check`; 31 telas fotografadas sem erro no console (`fotos/lote-7/120-antes/`), olhadas em uma folha.
- **Diferente do plano**: o estado fica em `app/dev-screens.ts`, e não no `dev-jump.ts`; as fotos de referência (capas, logo, peças) não entram.
- **Pendente**: telas que ainda não existem (Abertura, Ajuda, Avisos…) mostram o jogo até serem feitas.
- **Arquivos**: `src/app/{dev-screens,main,session}.ts`, `scripts/comparar.ts`, `Makefile`
