# Progresso do Roadmap — Lote 5 (a praça imunda)

> Detalhamento dos tópicos 81 ao 100.

---

### ✅ Tópico 81 — Medir na placa Intel e guardar o ponto de volta
- **Status**: Concluído em parte (medidor feito; a tabela de partida e o teste do M no protótipo ficaram para o fim)
- **Data**: 24/12/2026
- **Implementação**: `make medir` anda 30 s por uma rota fixa em cada nível, num Chrome sem janela, e grava a tabela em `relatorios/desempenho-lote-5.md`. Tag `antes-do-lote-5` criada. A causa de o Médio dar o mesmo que o Alto já estava em `relatorios/reforma-leve.md`: mesma resolução, material, suavização e reflexo.
- **Verificação**: `make check` passou. O medidor ainda não rodou até o fim: a primeira tentativa abria a janela do jogo, atrapalhava o dono e foi interrompida.
- **Arquivos**: `scripts/medir.ts`, `Makefile`, `package.json`
- **Diferente do plano**: o dono mandou seguir sem parar e testar no final. O passo 5 (começar no Baixo até o 83) não foi feito, porque o 83 vem logo em seguida.
- **Pendente**: medir; apertar M no protótipo (`python3 -m http.server 8130 --directory art/prototipo-lodo/www`).

### ✅ Tópico 82 — Luz gravada e material leve
- **Status**: Concluído em parte (não visto na tela nem medido)
- **Data**: 24/12/2026
- **Implementação**: material leve e luz gravada vieram da reforma (M15 e M16). Agora o cenário do mapa usa os modelos leves em todos os níveis, em blocos de 14 m, e o `make check` falha se o mapa mudou sem `make luz`.
- **Verificação**: `make check` passou.
- **Arquivos**: `src/render/{layout-view,model-loader}.ts`, `src/app/main.ts`, `src/config/layout.ts`, `scripts/check-light.ts`, `package.json`, `CLAUDE.md`
- **Diferente do plano**: o material continua em `render/surface-material.ts` (não foi criado `lean-material.ts`) e o gravador em `art/bake_light.py`.
- **Pendente**: comparar as fotos com o protótipo e medir na Intel.

### ✅ Tópico 83 — Céu, água, sombra e níveis leves
- **Status**: Concluído em parte (não visto na tela nem medido; a meta da Intel não foi conferida)
- **Data**: 24/12/2026
- **Implementação**: céu em cubo, reflexo com intervalo, tom no material, suavização nativa e fim das passadas de tela inteira vieram da reforma (M17). A sombra já só era refeita quando o sol, a água ou a área mudavam. Agora há três níveis com a mesma aparência (resolução, reflexo, sombra e distância do modelo normal em `config/quality.ts`); todos começam no Normal, só placa por software começa no Leve.
- **Verificação**: `make check` passou.
- **Arquivos**: `src/config/{quality,look}.ts`, `src/render/{renderer,adaptive-resolution,scene,water-view,water-reflection,quality-manager,surface-material,palette,model-loader}.ts`, `src/app/main.ts`, `src/locales/pt-BR.ts`, `scripts/medir.ts`, `docs/tecnico.md`, `CLAUDE.md`
- **Diferente do plano**: a suavização é a nativa (4 amostras) nos três níveis; o navegador não deixa pedir 2.
- **Pendente**: medir e comparar com as metas.

### ✅ Tópico 84 — Lodo nas regras
- **Status**: Concluído em parte (falta o aviso para partida antiga)
- **Data**: 24/12/2026
- **Implementação**: grade de 512 × 512 sobre 52 × 52 m (`sim/sludge.ts`); `wipe` apaga em linha; monte, objeto grande e mancha protegem o que está embaixo; zona com 97% limpo termina sozinha; salvamento na versão 6, com 7 níveis comprimidos por repetição.
- **Verificação**: script descartável: `wipe` de 3,8 m leva 0,046 ms em média (pior caso 5,7 ms, quando uma zona se completa); passar por tudo dá 100%; meia praça salva em 1 KB e volta igual; `make check` passou.
- **Arquivos**: `src/sim/{sludge,sludge-map,sludge-code,state,snapshot}.ts`, `src/config/{sludge,save}.ts`, `src/platform/{migrations,save-schema}.ts`
- **Diferente do plano**: o alcance é calculado no jogo, com o mesmo mapa de colisão do jogador, em vez de no `art/layout.py`.
- **Pendente**: avisar quem abre uma partida antiga; converter melhorias (tópico 91).

### ✅ Tópico 85 — Lodo cobrindo a praça
- **Status**: Concluído em parte (visto só no começo, a 0% limpo)
- **Data**: 24/12/2026
- **Implementação**: a grade vira uma imagem de 512 × 512 lida pelo material do cenário e pelo da água; nata na água com borda de espuma, barro no piso e até 2 m de altura, escorrido nas fachadas que some com o total limpo; o lixo não recebe lodo; a imagem só é reenviada quando muda.
- **Verificação**: `make check`; foto num Chrome sem janela (`fotos/lote-5/85-lodo-no-comeco.jpg`), sem erro no console.
- **Arquivos**: `src/render/{sludge-view,light-shader,surface-material,water-view,scene}.ts`
- **Pendente**: fotos com 25, 50, 75 e 100%; custo na Intel.

### ✅ Tópico 86 — Segurar e andar
- **Status**: Concluído em parte (gesto e pagamento conferidos por script; falta o dono sentir se é gostoso)
- **Data**: 24/12/2026
- **Implementação**: ferramenta de chão com 10 tamanhos (`config/floor-tools.ts`), cabeça de 1,3 a 2,6 m à frente, esfregada nas escovas, cabo até o canto e respingos; lodo paga na hora; some quando a mira está em monte, objeto grande ou ralo; opção "Limpar sem segurar o botão".
- **Verificação**: `make check`; num Chrome sem janela, andar 3 s segurando o botão rendeu $7 e apagou lodo, sem erro no console.
- **Arquivos**: `src/sim/{floor-tool,state,step}.ts`, `src/render/{scene,tools/floor-tool}.ts`, `src/config/{floor-tools,feel,settings}.ts`, `src/app/{game,session}.ts`, `src/locales/pt-BR.ts`
- **Diferente do plano**: o brilho molhado de 1,5 s na faixa limpa não foi feito.
- **Pendente**: medir o tempo do clique até a primeira faixa; ver o gesto em movimento.

### ✅ Tópico 87 — Contador de 1.000.000 e placar
- **Status**: Concluído em parte (falta o robô chegar a zero, tópico 98)
- **Data**: 24/12/2026
- **Implementação**: "Sujeira restante" começa em 1.000.000 (lodo 600.000, lixo 40 por peça), cai de forma contínua, mostra quedas grandes embaixo; placar "PRAÇA LIMPA %" no prédio do norte, redesenhado só quando o texto muda.
- **Verificação**: `make check`; foto em `fotos/lote-5/87-contador.jpg`, sem erro no console.
- **Arquivos**: `src/sim/progress.ts`, `src/config/{sludge,hud,feel}.ts`, `src/ui/hud/counter.ts`, `src/ui/styles/hud.css`, `src/render/{scoreboard,scene}.ts`, `src/app/session.ts`, `src/locales/pt-BR.ts`, `docs/jogo.md`
- **Pendente**: conferir que 10 s de escovinha tiram 3.000 ou mais.

### ✅ Tópico 88 — Os primeiros 30 segundos
- **Status**: Concluído em parte (portão: falta o dono jogar e chamar alguém de fora)
- **Data**: 24/12/2026
- **Implementação**: voo de 6 s com a praça do alto e o contador subindo, qualquer tecla pula; faixa de 10 m à frente da saída sem monte nem objeto grande; dicas com ícone, começando por "Segure e ande".
- **Verificação**: `make check`; partida nova num Chrome sem janela fotografada no voo (`fotos/lote-5/88-voo.jpg`), sem erro no console.
- **Arquivos**: `src/app/{intro,session}.ts`, `src/render/{camera-rig,scene,tools/floor-tool}.ts`, `src/sim/{state,hints,placement}.ts`, `src/config/{camera,placement}.ts`, `src/ui/hud/{hud,counter}.ts`, `src/locales/pt-BR.ts`
- **Diferente do plano**: o ponto de partida já era no sul e não mudou.
- **Pendente**: os tempos de 7, 25 e 45 s dependem do ritmo (98); o portão com uma pessoa de fora.

### ✅ Tópico 89 — Três ações, um botão
- **Status**: Concluído em parte (falta o contorno novo no que dá para puxar e jogar 10 minutos)
- **Data**: 24/12/2026
- **Implementação**: segurar limpa (lodo, mancha e lixo solto pela própria ferramenta); monte, objeto grande e ralo se puxam com a mira firme por 0,12 s; varrer, o botão direito, a sucção sem mira e as dicas antigas foram apagados.
- **Verificação**: `make check`; num Chrome sem janela, limpar andando e catar uma peça passando por cima, sem erro no console.
- **Arquivos**: `src/sim/{use,aim-target,washing,floor-tool,tool-collect,push,step,state,hints,run-summary,interactions,actions}.ts` (saíram `sweep.ts` e `suction.ts`), `src/input/*`, `src/app/{game,session,audio,intro}.ts`, `src/config/{loose,interactions,targets,activity-tools,gamepad,settings}.ts`, `src/locales/pt-BR.ts`, `docs/jogo.md`
- **Pendente**: o robô do ritmo (98) ainda mira em lixo solto e precisa ser refeito.

### ✅ Tópico 90 — Lixo solto e venda no caminho
- **Status**: Concluído em parte (falta medir o tempo gasto indo vender)
- **Data**: 24/12/2026
- **Implementação**: a ferramenta recolhe o solto; mochila cheia empurra até 12 peças; passar perto da caçamba vende sozinho; segunda caçamba na calçada do norte; a seta só aparece após 5 s de mochila cheia. Feito no mesmo commit do 89.
- **Verificação**: num Chrome sem janela, peça catada e vendida ao passar pela caçamba; `make luz` e `make check`.
- **Arquivos**: os do 89, `art/layout.py`, `art/layouts/`, `src/config/layouts/plaza-base.json`, `public/baked/`, `src/ui/hud/compass-arrow.ts`, `src/config/hud.ts`
- **Diferente do plano**: a mochila inicial de 20 entra no 91; a animação de venda só acontece na caçamba do sul.
- **Pendente**: meta do robô (menos de 10% do tempo vendendo).

### ✅ Tópico 91 — Quatro melhorias que aparecem
- **Status**: Concluído em parte (comprar com controle de videogame ainda não funciona)
- **Data**: 24/12/2026
- **Implementação**: Tamanho, Força, Velocidade e Mochila (de 20 peças); E abre 4 cartões sem pausar e as teclas 1 a 4 compram; o Tamanho mostra as duas faixas, e a ferramenta cresce e gira ao trocar de tipo; partida antiga (versão 6) é convertida e Preço e Botas voltam em dinheiro.
- **Verificação**: `make check`; num Chrome sem janela, E e 1 compraram o Tamanho (`fotos/lote-5/91-cartoes.jpg`), sem erro no console.
- **Arquivos**: `src/config/{upgrades,floor-tools,loose,feel}.ts`, `src/sim/{stats,state,floor-tool}.ts`, `src/platform/migrations.ts`, `src/app/{session,quick-shop}.ts`, `src/ui/{components,hud,screens,styles}`, `src/render/tools/floor-tool.ts`, `src/locales/pt-BR.ts`, `tests/`, `docs/jogo.md`
- **Pendente**: conversão da partida antiga não testada com um arquivo real; `priceMultiplier` fixo em 1 sai no 98.

### ✅ Tópico 92 — Montes que desabam
- **Status**: Concluído em parte (falta a pausa de 0,04 s, o tombo desenhado e a marca do monte)
- **Data**: 24/12/2026
- **Implementação**: peça de monte com 24% da resistência; o monte solta levas a cada quarto, com partículas, tranco e som; no último quarto desaba e se cata passando por cima.
- **Verificação**: `make check`; num Chrome sem janela, um monte de 24 peças da área 1 foi derrubado em 5 s com Força 3 e recolhido em seguida.
- **Arquivos**: `src/config/{targets,areas,feel}.ts`, `src/sim/{targets,use,tool-collect,events}.ts`, `src/render/{targets-view,pull-effects}.ts`, `src/audio/`, `docs/jogo.md`
- **Diferente do plano**: o objeto grande não mudou.
- **Pendente**: pior quadro no desabamento; o dono derrubar 5 montes.

### ✅ Tópico 93 — Áreas abertas, ralo e água
- **Status**: Concluído em parte (o ralo ainda não acende)
- **Data**: 24/12/2026
- **Implementação**: a Força mínima e os textos de "precisa de Força" saíram; resistências 8, 15, 27, 48, 88, 161, 294 e 535; o lodo paga pela resistência vencida, com 6% a mais por área (desde o 86). Feito no mesmo commit do 92.
- **Verificação**: `make check`.
- **Arquivos**: os do 92, `src/sim/{aim-target,areas,big-objects,drains,washing,state}.ts`, `src/ui/hud/{area-bar,target-label}.ts`, `src/locales/pt-BR.ts`, `tests/helpers/stand.ts`
- **Pendente**: brilho no ralo liberado; conferir que a água desce visivelmente ao abrir; limpar um pedaço de cada área sem melhorias.

### ✅ Tópico 94 — Tela limpa
- **Status**: Concluído em parte (falta a escala de 80 a 140% e conferir outras resoluções)
- **Data**: 24/12/2026
- **Implementação**: saíram o objetivo do canto e o nome da ferramenta; o nome da área aparece 2 s ao entrar; anel enchendo na próxima melhoria; ícones 3D nas melhorias; textos curtos; tecla H esconde a interface.
- **Verificação**: `make check`; foto em `fotos/lote-5/94-tela.jpg`, sem erro no console.
- **Arquivos**: `src/ui/hud/*`, `src/ui/styles/{hud,icons}.css`, `src/sim/hints.ts`, `src/config/hud.ts`, `src/app/quick-shop.ts`, `src/locales/pt-BR.ts`
- **Pendente**: ícones 3D na coleção, no mapa e nas conquistas; escala; 1280 × 800 e 2560 × 1440.

### ✅ Tópico 95 — A praça volta à vida
- **Status**: Concluído em parte (portão; faltam o céu sujo e limpo, a comparação de fotos no final e o som dos raros)
- **Data**: 24/12/2026
- **Implementação**: acabou a área, o resto do lodo dela some e uma onda sai do ralo em 3 s; o escorrido das fachadas clareia com o total e o placar sobe; o feixe no que falta já existia.
- **Verificação**: `make check`; o jogo abre sem erro num Chrome sem janela. **A onda não foi vista**: nenhuma área foi concluída num teste.
- **Arquivos**: `src/sim/{sludge,step}.ts`, `src/render/{area-revival,scene}.ts`, `src/config/revival.ts`
- **Pendente**: flores e luminárias por área, mudança a cada 25%, portão de uma hora.

### ✅ Tópico 96 — Sons e ambiente
- **Status**: Concluído em parte (ninguém ouviu; faltam os sons por material e o ambiente novo)
- **Data**: 24/12/2026
- **Implementação**: escovinha e esfregão, vassoura, e jato nas maiores, com os contínuos de `sfx-novos/`; 35% no limpo e 100% no sujo; um prêmio curto a cada 1% da praça.
- **Verificação**: `make check` e `make audio` (11,0 de 25 MB).
- **Arquivos**: `src/config/sounds.ts`, `src/app/audio.ts`, `scripts/check-audio.ts`
- **Pendente**: variação de tom com a velocidade; ambiente abafado que abre; trocar os sons de puxar pelos novos; ouvir com fone.

### ⏳ Tópico 97 — Ferramentas novas em 3D
- **Status**: Pendente
- **Nota (lote 6)**: este tópico virou o 103.

### ✅ Tópico 98 — Ritmo
- **Status**: Concluído em parte (limpar e a maior espera fora da meta; sem partida de verdade)
- **Data**: 24/12/2026
- **Implementação**: o robô passa a ferramenta, puxa, vende e compra pelo `step`; preços, lodo, montes e objetos grandes ajustados.
- **Verificação**: `make check`; `make balance` com 12 de 20 metas batidas. Relatório em `relatorios/ritmo-lote-5.md`.
- **Arquivos**: `tests/bot/*`, `src/config/{balance-goals,upgrades,targets,sludge,floor-tools}.ts`, `docs/jogo.md`, `CLAUDE.md`
- **Pendente**: limpar (11 a 17%, meta 40%); espera de até 7,8 min; 20 sementes; rota direta; partida do dono.

### ✅ Tópico 99 — Desempenho, salvamento e limpeza
- **Status**: Concluído em parte (metas de desempenho não atingidas; nada foi apagado)
- **Data**: 24/12/2026
- **Implementação**: `make medir` esperava a página errada e começava a rota antes da hora; medição dos três níveis e comparação com a versão anterior.
- **Verificação**: `make check`, `make build`; salvar no meio de uma passada e reabrir mantém melhorias, mochila e peças; arquivo da versão 6 converte. Normal e Leve empatam com antes (58 a 59 quadros); o Alto caiu de 54 para 41.
- **Arquivos**: `scripts/medir.ts`, `docs/progresso/relatorios/desempenho-lote-5.md`
- **Pendente**: recuperar o Alto; 1% piores acima de 45; 1280 × 800 e sem placa; pior momento com a máquina gigante; tempo de abertura; 3 horas de robô; fechar no ralo e com 97%; apagar sobras; `docs/tecnico.md`.

### ⏳ Tópico 100 — Jogar e decidir
- **Status**: Pendente
- **Nota (lote 6)**: este tópico virou o 116.
