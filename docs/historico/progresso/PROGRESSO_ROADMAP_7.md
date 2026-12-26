# Progresso do Roadmap — Lote 7 (Simulador de Gari)

> Detalhamento dos tópicos 117 ao 136.

---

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

### ✅ Tópico 121 — Contador e barra da área
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: placa azul com a faixa laranja e largura fixa; a barra desce de trás dela ao entrar na área e sobe ao sair; fora das áreas não há barra ("Praça: 12%" saiu); quedas grandes somam num texto só, por 0,8 s, ao lado.
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/121/`), placa e barra olhadas ao lado do design: lugar, tamanho, cor e letra iguais. 1.000.000 cabe na placa.
- **Diferente do plano**: o medidor de desenvolvimento some nas fotos (`main.ts`).
- **Pendente**: ver a barra subindo e descendo em movimento, e a queda grande aparecendo.
- **Arquivos**: `src/ui/hud/{counter,area-bar,hud,dom}.ts`, `src/ui/styles/{hud,icons}.css`, `src/config/hud.ts`, `src/locales/pt-BR.ts`, `src/app/main.ts`

### ✅ Tópico 122 — Dinheiro e melhorias à vista
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: dinheiro em cima das quatro vagas (juntando, dá para comprar, MÁX.); as teclas 1 a 4 compram direto; sem dinheiro a vaga balança e toca o som; "+$" ao lado em venda e raro; formato `$1.284` e `$1,2 mi` no jogo todo; na partida nova, o canto aparece no primeiro ganho.
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/122/`) olhado: lugar, tamanho, cores e letras iguais.
- **Diferente do plano**: o ícone de Tamanho é sempre a vassoura (só ela tem desenho 3D); arquivo novo `ui/hud/pocket.ts`.
- **Pendente**: apertar as teclas de verdade e ouvir o som.
- **Arquivos**: `src/ui/hud/{money,next-upgrade,pocket,hud}.ts`, `src/app/{quick-shop,session}.ts`, `src/ui/format.ts`, `src/ui/styles/{hud,icons}.css`, `src/config/hud.ts`, `src/sim/hints.ts`, `src/locales/pt-BR.ts`

### ✅ Tópico 123 — Mochila e seta da caçamba
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: plaquinha "31 de 48" com barra, "CHEIA" em vermelho com um balanço; aparece na primeira peça; a seta na borda do lado em que virar é mais curto, com a distância em metros, sem trocar de lado quando a caçamba está quase atrás.
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/123/`): mochila e seta iguais ao design.
- **Diferente do plano**: a venda já era automática, então não há "E: vender" na tela.
- **Pendente**: a seta só foi vista de um lado, em foto parada.
- **Arquivos**: `src/ui/hud/{backpack,compass-arrow}.ts`, `src/ui/styles/{hud,icons}.css`, `src/config/hud.ts`, `src/locales/pt-BR.ts`, `src/app/dev-screens.ts`

### ✅ Tópico 124 — Mira e ação
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: um SVG só (ponto, anel amarelo ou azul-claro, mochila cheia, cadeado); embaixo, a tecla e o verbo, depois de 0,1 s no alvo; "Limpe em volta" em fundo creme; banca e prateleira entram aqui, e a venda não tem mais aviso.
- **Verificação**: `make check`; as nove situações fotografadas (`fotos/lote-7/124/`) e olhadas.
- **Diferente do plano**: `hold-ring.ts` e o CSS dele saíram (o anel é parte da mira); `make comparar` aceita tela sem foto no design.
- **Pendente**: ver o anel enchendo em movimento.
- **Arquivos**: `src/ui/hud/{crosshair,target-label,hints,hud}.ts`, `src/ui/styles/{crosshair,hud}.css`, `src/sim/aim-target.ts`, `src/app/{session,dev-screens}.ts`, `src/config/hud.ts`, `src/locales/pt-BR.ts`, `scripts/comparar.ts`

### ✅ Tópico 125 — Dicas, faixas e achados
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: uma fila de faixas (área limpa, depois os quartos; 2,5 s, ou 1,5 s com fila); achados no alto à direita, até 2 por 4 s; dica única embaixo com a tecla desenhada; jogo pesado vira uma dica e o aviso com botões abre na próxima pausa; com os cartões abertos, dicas e faixas esperam.
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/125/`): faixa de área, cartão de raro e conquista iguais ao design.
- **Diferente do plano**: a dica de monte, grande e ralo aparece com o alvo por perto e some na mira, senão nunca apareceria; o aviso de área antigo (`layer-cleared`) saiu.
- **Pendente**: ver a fila com área, 100% e conquista no mesmo segundo, e a dica de jogo pesado.
- **Arquivos**: `src/ui/hud/{milestone,achievement-toast,hints,hud}.ts`, `src/ui/styles/{hud,achievements}.css`, `src/app/{session,main,quality,achievements,dev-screens}.ts`, `src/sim/hints.ts`, `src/config/{hud,revival,interactions,timing,achievements}.ts`, `src/locales/pt-BR.ts`

### ⏳ Tópico 126 — Cartões do E e a banca
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: um cartão em duas medidas (rápido e da banca), com nível, antes e depois com a seta desenhada e botão com preço, "Falta $" ou "Nível máximo"; banca com título, dinheiro, Fechar, teclas 1 a 4 e a próxima ferramenta; o HUD some na banca.
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/126/`): cartões e banca iguais ao design.
- **Diferente do plano**: a Força diz "Lodo grosso sai em menos passadas" (o número muda por área).
- **Pendente**: o portão: o dono jogar 5 minutos e dizer o que ficou diferente ou atrapalha.
- **Arquivos**: `src/ui/components/{upgrade-card,upgrade-card-model}.ts`, `src/ui/hud/quick-shop.ts`, `src/ui/screens/shop.ts`, `src/ui/styles/{shop,hud,icons}.css`, `src/app/{flow,dev-screens}.ts`, `src/locales/pt-BR.ts`

### ⏳ Tópico 127 — Carregando, abertura e caminho entre telas
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: carregamento com o rodo limpando a foto no progresso real e três dicas; tela "Aperte qualquer tecla" antes do menu; "Clique para jogar" só se o navegador recusar prender o mouse; troca de tela em 0,2 s.
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/127/`): carregamento igual ao design; abertura e clique conferidos.
- **Diferente do plano**: o CSS está em `entry.css` e a abertura em `ui/screens/title.ts`.
- **Pendente**: fazer o caminho com mouse de verdade (prender o mouse, voltar do Esc), botão do controle e recarregar 5 vezes.
- **Arquivos**: `src/ui/screens/{loading,title,click-to-play}.ts`, `src/ui/styles/{entry,base}.css`, `src/app/{screens,flow,controls,main,dev-screens}.ts`, `src/input/pointer-lock.ts`, `src/locales/pt-BR.ts`

### ⏳ Tópico 128 — Menu que se limpa e nova faxina
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: menu com a praça suja que o mouse (ou o controle, sozinho) limpa; placas com lama; Continuar/Começar, Nova faxina, Progresso, Como jogar, Opções, Sair (só no programa) e Créditos no canto; o 3D para de desenhar embaixo do menu; "Começar do zero?" com o foco em "Ficar com a minha".
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/128/`): menu, primeira vez e confirmação iguais ao design.
- **Diferente do plano**: Progresso e Como jogar ainda abrem as telas antigas (129 e 130); arquivos novos `menu-wipe.ts` e `menu.css`.
- **Pendente**: passar o mouse para limpar, o foco no teclado e medir se limpar a tela inteira continua liso.
- **Arquivos**: `src/ui/screens/{menu,menu-wipe,confirm}.ts`, `src/ui/styles/{menu,screens}.css`, `src/app/{flow,session}.ts`, `src/platform/{platform,web}.ts`, `src/locales/pt-BR.ts`

### ⏳ Tópico 129 — Pausa e progresso
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: pausa com placas e o cartão da praça; "Salvar e sair" grava antes de sair; Progresso com as abas Áreas, Raros e Conquistas (com barra do que falta), aberto do menu, da pausa e da prateleira.
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/129/`) numa partida de 25%.
- **Diferente do plano**: no meio da praça não há área, então o cartão da pausa sai sem ela. Como jogar ainda abre as Opções (tópico 130).
- **Pendente**: conferir com partida em 0% e completa; usar as abas com o mouse.
- **Arquivos**: `src/ui/screens/{pause,progress}.ts`, `src/ui/styles/{progress,menu,screens}.css`, `src/sim/achievements.ts`, `src/app/{achievements,autosave,session,flow,dev-screens}.ts`, `src/locales/pt-BR.ts`; apagados `screens/{collection,achievements,plaza-map}.ts` e seus CSS

### ⏳ Tópico 130 — Opções e como jogar
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: abas Som, Imagem, Jogo, Controles e Acessibilidade, com a barra em forma de rodo e "Restaurar padrão" por aba; opções novas de limite de quadros, mostrar dicas e reduzir brilhos (placar, feixe do ralo e clarão dos raros); tela "Como jogar" com os 4 passos e as duas abas de botões.
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/130/`): as abas e a ajuda iguais ao design.
- **Diferente do plano**: mantida a qualidade "Automática"; sem "Sem borda", idioma, balanço e contorno (não existem); na ajuda do controle, Melhorias é X e Correr é LB (o botão muda no 133); o clarão da troca de ferramenta não entra no "reduzir brilhos".
- **Pendente**: mudar cada opção, fechar e abrir o jogo; arrastar as barras com o mouse.
- **Arquivos**: `src/ui/screens/{options,help}.ts`, `src/ui/styles/{options,screens}.css`, `src/config/settings.ts`, `src/app/{settings-store,loop,session,flow,screens,dev-screens}.ts`, `src/render/{glow,scene,scoreboard,drain-view,rare-view}.ts`, `src/ui/hud/{hints,hud}.ts`, `src/locales/pt-BR.ts`

### ⏳ Tópico 131 — Resultado, créditos e avisos
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: resultado em tela cheia com o rodo sobre o antes e depois da praça da pessoa, 7 números e 3 botões; créditos em cartão; um só aviso com os 6 casos (praça mudou, partida antiga, quebrada, não carregou, jogo pesado, sem placa), com o foco no amarelo.
- **Verificação**: `make check`; `make comparar` (`fotos/lote-7/131/`): resultado, créditos e um aviso (partida quebrada).
- **Diferente do plano**: sem a frase da Steam; créditos citam as duas origens dos sons; nome e estúdio ainda são `[SEU NOME]` e `[NOME DO ESTÚDIO]`; as fotos do resultado tiram a névoa e usam lente mais fechada (`before-after.ts`).
- **Pendente**: seu nome e o do estúdio; ver o resultado numa partida terminada de verdade e em 1280 × 720; provocar os outros 5 avisos.
- **Arquivos**: `src/ui/screens/{result,credits,panel,loading,menu}.ts`, `src/ui/hud/quality-notice.ts`, `src/ui/styles/{ending,quality-notice,screens}.css`, `src/app/{flow,session,quality,main,dev-screens}.ts`, `src/render/before-after.ts`, `src/ui/format.ts`, `src/locales/pt-BR.ts`

### ✅ Tópico 132 — Textos e conquistas
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: as 4 conquistas de ferramenta viraram vassoura, rodo largo, lavadora e máquina gigante (pelo nível de Tamanho); nomes das conquistas iguais aos do design; 12 textos sem uso apagados; tabelas de telas e opções do `tecnico.md` atualizadas.
- **Verificação**: `make check`; busca de textos sem uso; `fotos/lote-7/132/`.
- **Diferente do plano**: não houve conversão da partida: as conquistas ficam fora do arquivo e são conferidas ao abrir, então quem já tem o nível ganha a nova na hora; os códigos antigos são ignorados. Três frases do jogo passam de 5 palavras e são as do próprio design (carta da Força, próxima ferramenta e área limpa).
- **Pendente**: nada.
- **Arquivos**: `src/config/achievements.ts`, `src/sim/achievements.ts`, `src/app/achievements.ts`, `src/locales/pt-BR.ts`, `docs/{jogo,tecnico}.md`

### ⏳ Tópico 133 — Teclado, controle e tamanhos
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: direcional ou analógico andam, A confirma, B volta, LB e RB trocam de aba; setas também para os lados; a tecla desenhada vira a do controle (RT, X, LB, Menu) e os números 1 a 4 somem; correr passou para o LB; acima de 120% a dica sobe e os achados descem, e as telas não passam de 100%; `make tamanhos` procura corte e sobreposição.
- **Verificação**: `make check`; `make tamanhos` com 26 telas em 6 tamanhos e 4 escalas: os problemas achados foram consertados; fotos a 140% em `fotos/lote-7/133/`.
- **Diferente do plano**: o controle nas telas está em `input/menu-pad.ts` e `app/menu-pad.ts`; com a interface grande, a dica some enquanto a ação aparece; os cartões do E param em 120%.
- **Pendente**: usar um controle de verdade; apertar H no jogo; andar pelas telas só com o teclado.
- **Arquivos**: `src/input/{device,menu-pad,gamepad}.ts`, `src/app/{menu-pad,flow}.ts`, `src/config/gamepad.ts`, `src/ui/hud/{key,hints,target-label,quick-shop}.ts`, `src/ui/screens/{panel,shop}.ts`, `src/ui/styles/pecas.css`, `scripts/tamanhos.ts`, `Makefile`

### ⏳ Tópico 134 — Fotos da praça de verdade e capas
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: `make fotos-ui` tira 11 fotos no nível Alto, sem interface e sem ferramenta na mão, com o lodo ligado ou desligado ou uma faixa limpa; `make capas` gera as 7 capas da loja com elas. Fotos e capas antigas em `art/design/img-antigas/`.
- **Verificação**: `make check`; fotos vistas uma a uma numa folha; capas vistas em tamanho pequeno, com o nome legível; `fotos/lote-7/134/` com o menu e a ajuda; cada foto do jogo abaixo de 200 KB.
- **Diferente do plano**: script próprio (`scripts/fotos-ui.ts`) em vez de mexer no `momentos.ts`; refiz também a `capa-larga`, que as capas usam; o logo e o ícone não mudaram.
- **Pendente**: o dono escolher entre a nova e a antiga em cada uma; ver o menu limpando com o mouse; nas capas a banca fica no meio, de costas, e o alto do placar aparece em duas delas.
- **Arquivos**: `scripts/{fotos-ui,capas}.ts`, `Makefile`, `src/app/main.ts`, `public/ui/*.webp`, `docs/loja/imagens/*`, `art/design/telas/img/*`

### ⏳ Tópico 135 — Interface leve e sobras
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: `make medir` escreve no relatório do lote 7, limpa enquanto anda e mede sem interface com `SEMUI=1`; apagadas as miniaturas da coleção antiga.
- **Verificação**: `make check`; custo da interface de cerca de 0,2 ms por quadro; 50 idas ao menu sem crescer elementos, ouvintes ou memória; os três níveis medidos; desabamento sem pico. Tabelas em `relatorios/desempenho-lote-7.md`.
- **Diferente do plano**: o custo da interface foi medido pelo tempo de código, estilo e layout, porque a diferença de quadros some na variação; a placa no menu não foi medida (o 3D não é redesenhado sob ele).
- **Pendente**: repetir com a máquina livre (hoje ela dá menos da metade dos quadros do lote 6); custo da praça viva; apagar as sobras do lote 6, com o sim do dono.
- **Arquivos**: `scripts/medir.ts`, `src/render/{scene,scene-parts}.ts`, `src/config/interactions.ts`, `docs/progresso/relatorios/desempenho-lote-7.md`

### ⏳ Tópico 136 — Conferir tudo e decidir
- **Status**: Feito, falta ver
- **Data**: 24/12/2026
- **Implementação**: todas as telas comparadas de novo; a seta do "Continuar" entrou na pausa; diferenças e roteiro em `relatorios/teste-lote-7.md`.
- **Verificação**: `make check`; `make comparar` com 31 telas, sem erro no console.
- **Diferente do plano**: nenhuma partida inteira sem atalho foi jogada por mim.
- **Pendente**: você jogar do começo ao fim, continuar uma partida antiga, chamar 5 pessoas e escrever a decisão.
- **Arquivos**: `src/ui/screens/{menu,pause}.ts`, `docs/progresso/relatorios/teste-lote-7.md`, `docs/progresso/fotos/lote-7/136/`
