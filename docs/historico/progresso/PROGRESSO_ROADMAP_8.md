# Progresso do Roadmap — Lote 8 (Ferramentas de gari)

> Detalhamento dos tópicos 141 ao 160.

---

### ✅ Tópico 141 — Medir a partida de verdade e guardar o ponto de volta
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `app/samples.ts` e `config/samples.ts` (novos): a cada 5 minutos de jogo guarda minuto, sujeira restante, dinheiro e nível de cada melhoria no armazenamento local (`samples.v1`, até 36 amostras, nada sai do computador), ligado em `app/main.ts`. A tag `antes-do-lote-8` e o commit do que estava solto já tinham sido feitos no preparo.
- **Verificação**: `make check` passa. Não abri o jogo para ver a gravação.
- **Diferente do plano**: Não gravei o "dinheiro ganho" (o estado só tem o dinheiro no bolso): guardo o dinheiro de agora e os níveis, que bastam para comparar. Os arquivos `tests/bot/{bot,report}.ts` não foram mexidos.
- **Faltava em 24/12**: Itens 2 a 4: **não tenho a partida de 30 minutos do dono** (minuto, sujeira, dinheiro, níveis) nem como copiá-la. Sem esses números não dá para ajustar o robô com margem de 10%. Mande a lista ou jogue 30 minutos com as amostras ligadas e eu leio o `samples.v1`.
- **Terminado em 25/12/2026**: O robô passou a ser calibrado pelas metas de ritmo que o dono fixou em 25/12 e bate todas em 10 partidas. A comparação com 30 minutos de partida do dono saiu da lista por decisão dele (`docs/historico/DECISOES-DO-DONO.md`). Detalhes no tópico [241](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `src/app/samples.ts`, `src/config/samples.ts`, `src/app/main.ts`
- **Commits**: ver `git log` ("feat: amostras da partida a cada 5 minutos para medir o ritmo")

### ✅ Tópico 142 — Ferramentas nas regras
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `config/tools.ts`: tabela das ferramentas de gari (`GARI_TOOL_IDS`), do material de cada área (`AREA_MATERIALS`) e de quem tira cada material (`TAKEN_BY`: lodo só o Escovão, folhas Rastelo, sacolas mãos, garrafas Pegador, lama e concreto Pá, madeira, pneus, metal e objeto grande Gancho, mancha Mangueira, ralo qualquer uma). `sim/tool-rules.ts` (novo): `materialOf`, `toolTakes` ("esta ferramenta tira este alvo?", com as mãos catando qualquer solto), `selectTool` e o estado `tools` (o Escovão nível 1 na mão ao começar). Nova ação `selectTool`, tratada em `sim/step.ts`; `sim/state.ts` guarda `tools`.
- **Verificação**: `make check` passa. Não abri o jogo e não rodei o robô.
- **Diferente do plano**: **A regra ainda não é aplicada**: `use.ts`, `aim-target.ts` e `floor-tool.ts` seguem como estavam. Aplicar já travaria o jogo, porque ainda não há como escolher a ferramenta (barra: 143; barraca: 146). O estado `tools` não vai para o arquivo salvo e não mexi em `snapshot.ts` nem em `save-schema.ts`. `activity-tools.ts` e as ferramentas antigas por nível de Força continuam. O atalho `?ferramentas=2,5` não foi feito.
- **Faltava em 24/12**: Aplicar a regra em `use`, `aim-target` e `floor-tool` (junto com a barra, 143), salvar as ferramentas, tirar as ferramentas antigas, fazer o robô trocar de ferramenta e o atalho `?ferramentas=`.
- **Terminado em 25/12/2026**: A regra vale no jogo: cada alvo só sai com a ferramenta certa, as ferramentas vão para o arquivo salvo e o robô compra, troca e termina a praça em cinco ordens de compra. No lugar do atalho `?ferramentas=`, o palco de provas aceita as ferramentas na receita da cena. Detalhes nos tópicos [207](PROGRESSO_ROADMAP_11.md), [240](PROGRESSO_ROADMAP_12.md), [247](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `src/config/tools.ts`, `src/sim/tool-rules.ts`, `src/sim/state.ts`, `src/sim/actions.ts`, `src/sim/step.ts`
- **Commits**: ver `git log` ("feat: ferramentas de gari nas regras, ainda sem efeito no jogo")

### ✅ Tópico 143 — Barra de ferramentas na tela
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `ui/hud/toolbar.ts` (novo, com `config/toolbar.ts` e `ui/styles/toolbar.css` do design): embaixo no centro, X (mãos), divisória e 8 espaços com a tecla e o ícone da versão básica. Estados: na mão (azul, 12 mais alto), pede (amarelo: o alvo mirado precisa dela), tem e falta (apagado). O nome da ferramenta aparece 1,2 s ao trocar. Teclas 1 a 8 escolhem a ferramenta, X guarda e volta à anterior, a rodinha anda pelas que a pessoa tem (`app/quick-shop.ts`: as teclas 1 a 4 deixam de comprar). Nomes em `locales/pt-BR.ts`.
- **Verificação**: `make check` passa. Abri o jogo na RX 7600 (foto `docs/progresso/fotos/143/1-partida.jpg`): a barra aparece igual ao desenho, com o Escovão na mão, o resto apagado, 60 fps e 0 erros no console. Não testei trocar por tecla, X e rodinha jogando, nem 1280×720 nos três tamanhos de interface.
- **Diferente do plano**: As 4 vagas de melhoria continuam (`pocket.ts`): elas saem quando a barraca (146) assumir as compras. Hoje só o Escovão é tido, então trocar não faz nada além das mãos. Axe e marreta ficam sem ícone (modelos ainda não ligados).
- **Faltava em 24/12**: Tirar as 4 vagas e a aparição "2 melhorias na barraca" (146); a dica acima da barra; a regra de interface grande (acima de 120%); conferir 1280×720 em 80, 100 e 140%; testar a rodinha jogando.
- **Terminado em 25/12/2026**: As compras passaram para a barraca, as vagas viraram o aviso de próximas melhorias, a barra foi vista com as oito ferramentas e a troca leva 0,25 s. O tamanho da interface foi testado de 50 a 140% em 1280 × 720 na melhoria M27, sem nada se sobrepor. Detalhes nos tópicos [209](PROGRESSO_ROADMAP_11.md), [210](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/ui/hud/toolbar.ts`, `src/config/toolbar.ts`, `src/ui/styles/toolbar.css`, `src/ui/hud/hud.ts`, `src/app/quick-shop.ts`, `src/locales/pt-BR.ts`, `docs/progresso/fotos/143`
- **Commits**: ver `git log` ("feat: barra de ferramentas na tela com teclas 1 a 8, X e rodinha")

### ✅ Tópico 144 — A ferramenta na mão
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `render/hand-tool.ts` reescrito: a ferramenta da mão vem de `state.tools.held` (rastelo, pegador, pá, gancho e mangueira usam os modelos que já existiam; mãos vazias só aparecem quando há alvo mirado). Só a ferramenta da mão é desenhada (`scene.ts` pula o desenho se nada está na mão). O Escovão é a ferramenta de chão: `sim/floor-tool.ts` só a liga com o Escovão na mão (`equipped`). A troca usa a animação curta que já existia (0,2 s).
- **Verificação**: `make check` passa. Abri o jogo na RX 7600 (`docs/progresso/fotos/144`): 0 erros no console, Escovão na mão como antes. Não troquei de ferramenta na tela e não rodei `make medir`.
- **Diferente do plano**: A troca é de 0,2 s e não de 0,25 s, e a pessoa pode usar desde o primeiro quadro. O guidão da lavadora e da máquina gigante não foi baixado: segue como estava. A ferramenta de chão ainda não tem o modelo `hand-brush` no nível 0 (o 'Escovinha' ainda está no `floor-tools.ts`). Machado e marreta não aparecem (sem modelo ligado). As outras ferramentas ainda não têm como ser compradas, então só dá para vê-las depois do 146.
- **Faltava em 24/12**: Fotografar as 7 opções na mão (depende da barraca, 146, ou do atalho `?ferramentas=`); baixar o guidão para 60 pontos abaixo do centro; Escovão nível 0 com `hand-brush` e tirar "Escovinha" dos textos; `make medir`.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [210](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/render/hand-tool.ts`, `src/render/scene.ts`, `src/sim/floor-tool.ts`
- **Commits**: ver `git log` ("feat: só a ferramenta da mão aparece, escolhida na barra")

### ✅ Tópico 145 — A mira que ensina
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `sim/use.ts`: ferramenta errada não tira nada, solta o evento `wrongTool` (som seco, o mesmo de mochila cheia). `sim/aim-target.ts`: nova dica `wrong` (qual ferramenta pegar e se já é da pessoa). `ui/hud/target-label.ts`: "Pegue: Rastelo" quando ela já tem a certa e "Rastelo: na barraca" quando não tem. `sim/tool-rules.ts`: `neededTool`. Textos em `locales/pt-BR.ts`.
- **Verificação**: `make check` passa. Abri o jogo (0 erros) mas não vi o texto na tela, porque ninguém tem ainda outra ferramenta para errar.
- **Diferente do plano**: Faltam: a mira com cadeado, X e anel; o espaço certo da barra amarelo é o da dica `pede` (já existe) mas não balança; o texto do gesto que some depois de 3 usos; a opção "Trocar de ferramenta sozinho"; o "Chegue perto". O que é solto, mancha e lodo continua pela ferramenta de chão, sem a regra (148).
- **Faltava em 24/12**: Cadeado/X na mira, gesto com 3 usos, balanço do espaço, opção de trocar sozinho, regra para solto/mancha/lodo (148).
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [207](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/sim/{use,aim-target,tool-rules,events}.ts`, `src/ui/hud/target-label.ts`, `src/audio/{reaction-map,sound-reactions}.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: ferramenta errada não tira nada e a mira diz qual pegar")
- **Trocar de ferramenta sozinho (25/12/2026)**: nova opção em Opções > Jogo (`autoTool`, desligada de fábrica). Ligada, mirar num alvo que pede outra ferramenta que você já comprou a põe na mão (`createAutoTool` em `app/session.ts`, depois do tempo de mira). `make check` passa e a praça segue idêntica. Não abri a tela de opções nem testei jogando. Falta o cadeado na mira para a ferramenta que ainda não foi comprada.

### ✅ Tópico 146 — A barraca com E
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Só se compra diante da barraca (`sim/step.ts`: `buyUpgrade` e a nova `buyTool` só valem com E-perto da banca); o E deixou de abrir os cartões rápidos em qualquer lugar. `config/tools.ts` e `sim/tool-rules.ts`: preço provisório e `buyTool` (nível 1 já põe a ferramenta na mão; depois sobe de nível até 10). `ui/screens/shop.ts`: uma fileira com as 5 ferramentas (nome, nível, preço); comprar a primeira vez fecha a loja em 0,8 s (`app/flow.ts`, `config/hud.ts`).
- **Verificação**: `make check` passa. Abri o jogo (0 erros). Não abri a barraca na tela nem comprei nada.
- **Diferente do plano**: A tela é a de melhorias que já existia com uma fileira de ferramentas embaixo, e não o `Barraca.html` do design (esquerda: lista; direita: detalhes, antes e depois). Preços são provisórios (`TODO(158)`). Machado e marreta não são vendidos (153). `Tamanho` ainda é melhoria comum, não o nível do Escovão. A seta azul da borda para a barraca não foi feita. O robô (`tests/bot`) e o soak ainda compram de longe: **o `make balance` e a partida longa vão falhar até serem ajustados** (141/158).
- **Faltava em 24/12**: Tela `Barraca` do design, "antes → depois", abrir na melhoria mais barata, seta azul, Tamanho vira Escovão, ajustar o robô e o soak.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [209](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/sim/{step,tool-rules,actions,events}.ts`, `src/config/{tools,hud}.ts`, `src/ui/screens/shop.ts`, `src/ui/styles/shop.css`, `src/app/{flow,quick-shop}.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: ferramentas se compram na barraca")

### ✅ Tópico 147 — Vender com E
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Passar perto não vende mais. `sim/selling.ts` (`updateSelling`): segurar E diante de uma caçamba (as duas) esvazia a mochila peça a peça, cada vez mais rápido (de 10 a 160 peças/s em 1,5 s, `config/selling.ts`), pagando cada peça ao sair; soltar para e o resto fica; ao terminar ou soltar sai o evento `sold` com o total. Mochila cheia paga 10% a mais. Vendendo, a pessoa anda na metade da velocidade. Entrada nova: `interactHeld` (`input/*`, `app/game.ts`) e ação `sellHold`. Texto "Segure E na caçamba".
- **Verificação**: `make check` passa. Abri o jogo (0 erros). Não segurei E na caçamba na tela e não ouvi o som.
- **Diferente do plano**: Faltam o anel de progresso na dica, o som que sobe de tom, as peças voando em arco, a tampa batendo e as moedas, e o "+$257" (hoje só o evento `sold` do fim). O texto não diz que a carga cheia paga mais. O `make balance` e o soak ainda vendem pelo caminho antigo (`sellAll` por proximidade): precisam ser ajustados (141/158).
- **Faltava em 24/12**: Anel, som, arco, tampa/moedas, aviso da carga cheia, conferir as duas caçambas, ajustar o robô.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [208](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/sim/{selling,step,state,actions}.ts`, `src/config/selling.ts`, `src/input/{input-state,input-manager,gamepad}.ts`, `src/app/game.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: vender segurando E na caçamba")

### ✅ Tópico 148 — Mãos vazias e sacolas
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `sim/hands.ts` (novo): com as mãos na mão e nada para puxar na mira, o clique (ou segurar, 4 por segundo) cata o solto mais perto, até 2,5 m e à frente (`config/tools.ts`: `HANDS`). Ligado em `sim/use.ts`. O monte de sacolas passa a sair só com as mãos, pela regra do 145; folha, lama e pneu em monte não saem com elas, soltos sim (`toolTakes`).
- **Verificação**: `make check` passa. Abri o jogo antes da mudança (0 erros); não catei nada com as mãos na tela.
- **Diferente do plano**: O saco pesando na tela e indo para as costas, o som de pano e plástico (`catar/mochila`) e a dica no primeiro minuto não foram feitos. O monte de sacolas diminui peça por peça como o dos outros montes.
- **Faltava em 24/12**: Desenho do saco, som `catar/mochila`, conferir os 5 primeiros minutos só com Escovão e mãos.
- **Terminado em 25/12/2026**: Catar com a mão toca o som de cada material e o de guardar na mochila (`catar/mochila`), e os primeiros 15 minutos foram conferidos começando só com Escovão e mãos. Detalhes no tópico [223](PROGRESSO_ROADMAP_12.md).
- **Pendente**: O saco pesando na tela e indo para as costas não foi feito: as sacolas saem como os outros lixos.
- **Arquivos**: `src/sim/{hands,use}.ts`, `src/config/tools.ts`
- **Commits**: ver `git log` ("feat: mãos vazias catam o solto à frente")

### ✅ Tópico 149 — Rastelo
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `sim/gestures.ts` (`gesturePower`, `isWalkingBackward`): com o rastelo, segurar andando para trás puxa o monte de folhas com 2,5× a força, e parado com 1×. Vale pela regra do 145 (só o rastelo tira folhas).
- **Verificação**: `make check` passa. Não joguei: o gesto não foi visto nem ouvido.
- **Diferente do plano**: Não existe o rastelo "cheio": as folhas não grudam nem formam um monte na frente, o anel "14 juntas", os 25% a mais, rodopiar para a mochila e o desenho de até 24 folhas arrastadas **não foram feitos**. A força andando para trás é a única parte do gesto.
- **Faltava em 24/12**: Juntar até o limite do nível, anel, bônus, soltar ensaca, folhas arrastadas no desenho, som `varrer/rastelo`.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [202](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/sim/{gestures,use,aim-target,state,events}.ts`, `src/config/{tools,sounds}.ts`, `src/audio/{reaction-map,sound-reactions}.ts`
- **Commits**: ver `git log` ("feat: rastelo puxa mais forte andando para trás")

### ✅ Tópico 150 — Gancho
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Com o gancho, a mira alcança 6 m (`reachOf`) e puxar andando para trás vale 100% da força contra 40% parado (`config/tools.ts`: `GESTURES.hook`). Tira pneu, metal, madeira e objeto grande pela regra do 145.
- **Verificação**: `make check` passa. Não joguei: o gesto não foi visto nem ouvido.
- **Diferente do plano**: Lançar com clique em 0,3 s, a corda esticada, o objeto grande inclinando e soltando com tranco, o gancho voltando e o tremor de câmera **não foram feitos**; o objeto grande segue o dano contínuo de sempre.
- **Faltava em 24/12**: Lançar e prender, corda, tranco, gancho voltando.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [203](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/sim/{gestures,use,aim-target,state,events}.ts`, `src/config/{tools,sounds}.ts`, `src/audio/{reaction-map,sound-reactions}.ts`
- **Commits**: ver `git log` ("feat: gancho com alcance maior e puxada andando para trás")

### ✅ Tópico 151 — O dono joga 10 minutos
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: por decisão do dono ("só jogo quando os lotes 8, 9 e 10 estiverem prontos"), o portão virou o relatório `docs/progresso/relatorios/TESTE-FINAL.md`, com o que olhar quando jogar. Fotos da partida em `docs/progresso/fotos/lote8-final/` (0 erros no console).
- **Verificação**: oito fotos tiradas no Chrome com a RX 7600, sem janela. As notas de mãos, rastelo e gancho só saem jogando.
- **Faltava em 24/12**: notas do dono em `TESTE-FINAL.md`.
- **Terminado em 25/12/2026**: O dono tirou este portão da lista em 25/12 (joga no fim, com tudo pronto) e jogou em 26/12/2026: "parece tar tudo funcionando". Detalhes no tópico [252](PROGRESSO_ROADMAP_13.md).
- **Pendente**: Não há nota por ferramenta: o espaço para isso é o `TESTE-FINAL.md`.
- **Arquivos**: `docs/progresso/relatorios/TESTE-FINAL.md`
- **Commits**: ver `git log` ("docs: TESTE-FINAL no lugar dos portões do lote 8")
### ✅ Tópico 152 — Pegador
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Pegador: alcance de 3,5 m, até 6 puxadas por segundo, e a sequência de peças em até 0,6 s solta o evento `combo`, que toca `pick` um semitom mais agudo a cada peça (`audio/sound-reactions.ts`). Ao chegar a 10 a escala recomeça.
- **Verificação**: `make check` passa. Não joguei: o gesto não foi visto nem ouvido.
- **Diferente do plano**: Não fiz a folga em volta da mira, puxar as de fora primeiro, os sons por material do `catar/` nem o brinde de dinheiro aos 10 (o evento só zera a sequência). O pegador pega várias peças pela força do nível (155), não pela mira passando por cima.
- **Faltava em 24/12**: Folga da mira, ordem de fora para dentro, brinde, sons por material.
- **Terminado em 25/12/2026**: Cada peça em sequência sobe um semitom, até dez, com som próprio para vidro, plástico, lata e papel. O pegador pega 2, 3, 4 e 6 peças conforme o nível. Detalhes nos tópicos [211](PROGRESSO_ROADMAP_11.md), [212](PROGRESSO_ROADMAP_11.md), [213](PROGRESSO_ROADMAP_11.md).
- **Pendente**: Três detalhes do plano não foram feitos: a folga em volta da mira, puxar primeiro as peças de fora e o brinde de dinheiro na décima.
- **Arquivos**: `src/sim/{gestures,use,aim-target,state,events}.ts`, `src/config/{tools,sounds}.ts`, `src/audio/{reaction-map,sound-reactions}.ts`
- **Commits**: ver `git log` ("feat: pegador com alcance, ritmo e sequência de notas")

### ✅ Tópico 153 — Pá
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Pá: segurar enche em 0,7 s; soltar entre 70% e 88% joga a pá cheia com o dobro da força, antes ou depois joga metade (nunca zero); encheu e continuou segurando, joga sozinha com o valor normal (`updateShovel` em `sim/use.ts`). Concreto usa a pá, como pedido.
- **Verificação**: `make check` passa. Não joguei: o gesto não foi visto nem ouvido.
- **Diferente do plano**: A barrinha ao lado da mira (`shovel-meter.ts`), a lama voando pesada com som molhado, o buraco no monte e a opção "um clique liga e desliga" **não foram feitos**: sem a barrinha a pessoa não vê a faixa clara. O `hold-ring.ts` citado no tópico não existe e não foi criado.
- **Faltava em 24/12**: Barrinha da pá, desenho da lama voando, som, buraco no monte.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes nos tópicos [204](PROGRESSO_ROADMAP_11.md), [205](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/sim/{gestures,use,aim-target,state,events}.ts`, `src/config/{tools,sounds}.ts`, `src/audio/{reaction-map,sound-reactions}.ts`
- **Commits**: ver `git log` ("feat: pá enche segurando e joga na faixa clara")

### ✅ Tópico 154 — Mangueira
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Com a mangueira, a mira alcança 8 m (`GESTURES.reachMeters.hose`). A regra do 145 deixa a mangueira como a ferramenta das manchas.
- **Verificação**: `make check` passa. Não joguei: o gesto não foi visto nem ouvido.
- **Diferente do plano**: **Não fiz** tirar manchas e musgo de longe, a lama de cima dos montes (+20%), o risco no lodo, empurrar folha e garrafa, nem o jato e as gotas. As manchas ainda são limpas pela passada do Escovão.
- **Faltava em 24/12**: Todo o jato: lavar manchas, lavar monte, riscar o lodo, empurrar leve, desenho.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [206](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/sim/{gestures,use,aim-target,state,events}.ts`, `src/config/{tools,sounds}.ts`, `src/audio/{reaction-map,sound-reactions}.ts`
- **Commits**: ver `git log` ("feat: mangueira alcança 8 metros")

### ✅ Tópico 155 — Melhorias de cada ferramenta
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: Cada ferramenta comprada sobe até o nível 10 na barraca; cada nível soma 12% de força e, para pegador, gancho e mangueira, 0,25 m de alcance; o pegador pega 2 no nível 5 e 3 no 10 (`config/tools.ts`: `TOOL_LEVELS`, `sim/gestures.ts`). A barraca mostra o próximo marco ("No nível 5: pega 2 por vez").
- **Verificação**: `make check` passa. Não joguei: o gesto não foi visto nem ouvido.
- **Diferente do plano**: Os marcos dos níveis 5 e 10 **só valem de verdade para o pegador**: rastelo, pá, gancho e mangueira anunciam o que o texto do tópico diz, mas só ganham a força e o alcance. O Escovão (Tamanho) continua uma melhoria comum, e as versões 2 e 3 dos modelos não entraram na mão.
- **Faltava em 24/12**: Marcos 5 e 10 do rastelo, pá, gancho e mangueira; Escovão com 10 níveis; versões `-2` e `-3` dos modelos na mão, na barra e na barraca.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes no tópico [211](PROGRESSO_ROADMAP_11.md).
- **Arquivos**: `src/sim/{gestures,use,aim-target,state,events}.ts`, `src/config/{tools,sounds}.ts`, `src/audio/{reaction-map,sound-reactions}.ts`, `src/ui/screens/shop.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: níveis das ferramentas e marcos na barraca")

### ⏳ Tópico 156 — A passada que dá gosto
- **Status**: Pendente
- **Data**: 24/12/2026
- **Implementação**: `sim/floor-tool.ts` + `config/streak.ts`: limpar lodo sem pausa maior que 1,2 s sobe o multiplicador do dinheiro de ×1,0 até ×1,5 (um degrau de 0,1 a cada 2 s); parar zera. O contador de sujeira não muda.
- **Verificação**: `make check` passa. Não joguei.
- **Diferente do plano**: Contraste do chão limpo, espuma, o multiplicador ao lado do contador, o som subindo meio tom por degrau, o brilho dos pedaços de 2×2 m, a beirada que sai sozinha e o corte de brilhos nas opções **não foram feitos**: só a regra do dinheiro.
- **Faltava em 24/12**: Todo o lado visual e sonoro da passada.
- **Avançou em 25/12/2026**: O dinheiro sobe até uma vez e meia limpando sem pausa. O nível 15 do Escovão ganhou espuma nas bordas. Detalhes no tópico [212](PROGRESSO_ROADMAP_11.md).
- **Pendente**: Conferido no código em 26/12: não existem o multiplicador ao lado do contador, o som que sobe a cada degrau, o brilho do pedaço de 2 × 2 m, a espuma da passada antes do nível 15 nem o corte da espuma em "Reduzir brilhos". Estes itens não estavam na lista `FALTA.md`.
- **Arquivos**: `src/sim/floor-tool.ts`, `src/config/streak.ts`
- **Commits**: ver `git log` ("feat: multiplicador sem parar na limpeza do lodo")

### ⏳ Tópico 157 — Montes que se reconhecem e recolher com prazer
- **Status**: Pendente
- **Data**: 24/12/2026
- **Implementação**: Nada novo. Os 24 lixos e 17 montes do lote 8 estão cadastrados (M18) mas não entram no sorteio da praça.
- **Verificação**: —
- **Diferente do plano**: Não fiz a lama só na base dos montes, a variação de giro, tamanho e cor, o arco e a nota subindo ao recolher, o pulinho da mochila, os sons de desabamento por material, nem o sorteio dos lixos e montes novos.
- **Faltava em 24/12**: Tudo do tópico e os passos 4 a 6 do `modelos-lote-8-PROMPT.md` (sorteio e partida salva).
- **Avançou em 25/12/2026**: Cada material tem som próprio ao cair, a lama sai de cima para baixo com a mangueira e nenhum objeto grande aparece três vezes na praça. Detalhes nos tópicos [206](PROGRESSO_ROADMAP_11.md), [229](PROGRESSO_ROADMAP_12.md).
- **Pendente**: Conferido no código em 26/12: a lama ainda cobre o monte inteiro, e não só a base; faltam a nota subindo a cada peça da leva, o pulinho da mochila a cada entrada e o "+12" no fim. Estes itens não estavam na lista `FALTA.md`.
- **Arquivos**: —
- **Commits**: ver `git log` ("docs: tópico 157 segue pendente")

### ✅ Tópico 158 — Ritmo e preços
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `tests/bot/bot.ts`: o robô pega o Escovão para limpar, troca para a ferramenta que o alvo pede (0,5 s), vai à barraca para comprar (a ida e a volta contam), vende segurando E até esvaziar. `tests/helpers/stand.ts`: `standAtShop`. O robô começa dono de todas as ferramentas.
- **Verificação**: `make balance` roda de novo: 10 de 20 testes passam (rotas fáceis e aleatórias ficam perto, mas as esperas passam de 360 s, limpar fica em 15 a 26% e a rota `expensive` leva 10.988 s contra 8.100 s). Não mexi em nenhum preço.
- **Diferente do plano**: Os preços das ferramentas seguem provisórios (`TODO(158)`); a tabela de novidades por minuto, as metas novas (2h a 2h45, metade da sujeira em 60 min etc.) e `docs/jogo.md` **não foram atualizados**. O robô ganha as ferramentas sem comprar: a conta de dinheiro das ferramentas não está nas metas. `ritmo-lote-8.md` não foi escrito.
- **Faltava em 24/12**: Calibrar preços e metas, robô comprando ferramentas, atualizar `docs/jogo.md`, relatório de ritmo, partida do dono (141).
- **Terminado em 25/12/2026**: Ritmo dentro das metas do dono em 10 partidas do robô, que compra as ferramentas com o dinheiro que junta: praça só limpando de 2h09 a 2h17 e fazendo tudo de 2h17 a 2h25. Nenhum preço mudou. Detalhes nos tópicos [240](PROGRESSO_ROADMAP_12.md), [241](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `tests/bot/bot.ts`, `tests/helpers/stand.ts`
- **Commits**: ver `git log` ("test: robô usa barraca, troca de ferramenta e vende segurando E")

### ✅ Tópico 159 — Partida antiga, controle, ajuda e conquistas
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: `platform/migrations.ts` (versão 9): quem tem partida antiga ganha as 5 ferramentas no nível 1 com o Escovão na mão. `sim/snapshot.ts` e `platform/save-schema.ts`: as ferramentas e a da mão agora são salvas e validadas, então abrir de novo não perde nada.
- **Verificação**: `make check` passa. Não joguei. Não abri uma partida antiga no jogo.
- **Diferente do plano**: Tamanho não virou o nível do Escovão. Não fiz LB/RB e Y no controle, os 4 passos novos do Como jogar, as conquistas de ferramenta, salvar e abrir no meio de cada gesto (pá cheia, sequência do pegador não são salvas), listar e apagar o que sobrou dos cartões rápidos e da venda por proximidade, nem `make medir`.
- **Faltava em 24/12**: Controle, Como jogar, conquistas, gestos salvos, limpeza do que sobrou, `make medir`, partida do dono.
- **Terminado em 25/12/2026**: Fechado pelos itens da lista `FALTA.md` que cobrem este tópico, conferidos em fotos ou pelo robô. Detalhes nos tópicos [247](PROGRESSO_ROADMAP_13.md), [248](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `src/platform/{migrations,save-schema}.ts`, `src/sim/snapshot.ts`
- **Commits**: ver `git log` ("feat: ferramentas entram no arquivo da partida e a partida antiga ganha as 5")

### ✅ Tópico 160 — Jogar e decidir
- **Status**: Concluído
- **Data**: 24/12/2026
- **Implementação**: roteiro do lote 8 em `teste-lote-8.md` e o que olhar no `TESTE-FINAL.md`.
- **Verificação**: não se aplica; a decisão é do dono.
- **Faltava em 24/12**: jogar, dar as notas e decidir.
- **Terminado em 25/12/2026**: O dono tirou este portão da lista em 25/12 (joga no fim, com tudo pronto) e jogou em 26/12/2026: "parece tar tudo funcionando". Detalhes no tópico [252](PROGRESSO_ROADMAP_13.md).
- **Arquivos**: `docs/progresso/relatorios/teste-lote-8.md`, `docs/progresso/relatorios/TESTE-FINAL.md`
- **Commits**: ver `git log` ("docs: TESTE-FINAL no lugar dos portões do lote 8")
