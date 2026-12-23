# Roadmap — Lote 2: jogo completo no PC

> Este lote só começa se o teste do tópico 20 der certo.
> Para começar, copie este arquivo para a raiz como `ROADMAP.md` e acerte os links.
> O histórico concluído não fica aqui — ele vive em `docs/progresso/`.
> Spec: [docs/jogo.md](docs/jogo.md) e [docs/tecnico.md](docs/tecnico.md) · regras: [CLAUDE.md](CLAUDE.md)

**Numeração:** tópicos 21–40.

**Meta do lote:** os 10.000 lixos jogáveis do começo ao fim, em cerca de 2 horas, com final, raros e conquistas.

## Onde paramos (23/12/2026)

Leia isto antes de continuar, principalmente em outro computador.

**Branch:** `main`. O trabalho dos lotes 1 e 2 foi trazido da `lote-1` para a `main` em 23/12/2026, e daqui em diante se trabalha só nela. A `main` do GitHub só passa a ter isso depois de um `git push`.

**Para rodar:**

```sh
git clone https://github.com/GabrielCirqueira/desentope.git
cd desentope
npm ci            # precisa de Node 22.18 ou mais novo
make dev          # abre em http://localhost:5280 (a porta 5173 é de outro sistema)
make check        # tipos, Biome e 206 testes
```

**Feito:** lote 1 (1 a 20) e, no lote 2, os tópicos 25 a 39. O jogo vai do começo ao fim, com raros, coleção, conquistas, final, sons, músicas e interface nova.

**Parado em:** tópico 40. O código da partida automática está pronto, mas nunca rodou até o fim. Próximo passo, com o `make dev` aberto:

```sh
SOAK_MINUTES=10 SOAK_SPEED=16 SOAK_SAMPLE_MINUTES=1 npm run soak
```

A variável `CHROME` indica o navegador, se não for `google-chrome`. Depois: relatórios `desempenho-lote-2.md` e `teste-lote-2.md`.

**Falta no lote 2:**

| Tópico | O que falta |
|---|---|
| 21 | Depende do teste com pessoas do tópico 20 |
| 22 | Aprovar e instalar Electron, electron-builder e steamworks.js |
| 23 | Aprovar o Capacitor e medir em 2 aparelhos Android |
| 24 | Nome do jogo, conta e página na Steam (depende de você) |
| 40 | Rodar a partida automática, relatórios e teste com pessoas |

**Depende de você:** jogar de verdade com mouse e teclado (inclusive Esc e prender o mouse); ouvir sons e músicas (ninguém ouviu ainda); dizer se puxar é gostoso; testar com 5 a 10 pessoas; aprovar o download das fontes Baloo 2 e Nunito (do repositório `google/fonts`, licença OFL).

**Lote 1 ainda aberto:** 13, 16 e 20 seguem em andamento, à espera de teste com pessoas. A meta de 60 quadros melhorou (cerca de 59 em 1920×1080 no PC do trabalho), mas os piores quadros ainda engasgam.

**Depois:** lote 3, em [docs/roadmaps/lote-3.md](docs/roadmaps/lote-3.md). Ele só começa com o tópico 40 aprovado.

## Como trabalhar em cada tópico

1. Um tópico por vez, na ordem. Confira o "Depende de".
2. Mexa **só nos arquivos listados**. Precisou de outro, pare e peça aprovação. Testes do próprio tópico são sempre permitidos.
3. "Não entra aqui" é uma barreira. Ideia nova vai para o fim da resposta, sem fazer.
4. **Antes de cada tópico, confira se os arquivos citados ainda existem com esse nome.** O lote 1 pode ter mudado algo.
5. Ao terminar: `npm run check`, abrir o jogo e registrar: marcar o checklist, rodar `npm run progresso`, preencher o tópico em `docs/progresso/PROGRESSO_ROADMAP_N.md` e conferir com `npm run progresso:check`. O tópico só fecha com o registro completo.

## Índice

| # | Tópico | Área principal |
|---|---|---|
| 21 | Ajustes que saíram do teste | conforme o teste |
| 22 | Programa de PC de teste | `desktop/`, `platform/` |
| 23 | APK de teste | `android/`, `platform/` |
| 24 | Nome do jogo e página "em breve" | fora do código |
| 25 | Camadas 3 e 4: garrafas e lama | `config/`, `render/` |
| 26 | Camadas 5 e 6: madeira e pneus | `config/`, `render/` |
| 27 | Camadas 7 e 8: metal e concreto | `config/`, `render/` |
| 28 | Gancho | `render/` |
| 29 | Mangueira e sucção industrial | `render/` |
| 30 | Objetos raros | `sim/`, `render/` |
| 31 | Coleção e prateleira | `ui/`, `render/` |
| 32 | Ritmo da partida inteira | `config/`, `tests/` |
| 33 | Clima que muda com o progresso | `render/` |
| 34 | Final: tampão e redemoinho | `sim/`, `render/` |
| 35 | Resultado e praça livre | `ui/`, `sim/` |
| 36 | Conquistas dentro do jogo | `sim/`, `ui/` |
| 37 | Todos os sons | `audio/` |
| 38 | Todas as músicas | `audio/` |
| 39 | Interface final e ícones | `ui/` |
| 40 | Teste do jogo inteiro | todas |

## Checklist

- [ ] **21. Ajustes que saíram do teste**
- [ ] **22. Programa de PC de teste**
- [ ] **23. APK de teste**
- [ ] **24. Nome do jogo e página "em breve"**
- [x] **25. Camadas 3 e 4: garrafas e lama**
- [x] **26. Camadas 5 e 6: madeira e pneus**
- [x] **27. Camadas 7 e 8: metal e concreto**
- [x] **28. Gancho**
- [x] **29. Mangueira e sucção industrial**
- [x] **30. Objetos raros**
- [x] **31. Coleção e prateleira**
- [x] **32. Ritmo da partida inteira**
- [x] **33. Clima que muda com o progresso**
- [x] **34. Final: tampão e redemoinho**
- [x] **35. Resultado e praça livre**
- [x] **36. Conquistas dentro do jogo**
- [x] **37. Todos os sons**
- [x] **38. Todas as músicas**
- [x] **39. Interface final e ícones**
- [ ] **40. Teste do jogo inteiro**

## Detalhamento

### Tópico 21 — Ajustes que saíram do teste

**O que existe hoje:** a primeira versão e `docs/progresso/relatorios/teste-lote-1.md`.

**Por que importa:** problema na base se multiplica por 8 camadas se não for corrigido agora.

**O que precisa acontecer:** os problemas que travaram ou afastaram pessoas estão resolvidos.

**Depende de:** 20.

**Criar:**
- `docs/progresso/relatorios/ajustes-lote-1.md` — lista com problema, quantas pessoas, causa e decisão

**Modificar:** definir na lista, **antes** de mexer, os arquivos de cada ajuste.

**Como fazer:**
1. Separar em 3 grupos: impede de jogar, incomoda e sugestão. Fazer só os dois primeiros.
2. Procurar a causa, não o pedido. "Quero correr" pode significar que a coleta está longe.
3. Ajuste de sensação mexe em `config/feel.ts`. Ajuste de ritmo mexe em `config/` e roda `npm run balance`.
4. Um commit por ajuste, com teste quando for erro.
5. Mudou regra, atualizar `docs/jogo.md`.

**Não entra aqui:** conteúdo novo, ferramentas, camadas.

**Testes:** cada erro corrigido tem um teste que falhava antes.

**Pronto quando:** nenhum item "impede de jogar" está aberto.

---

### Tópico 22 — Programa de PC de teste

**O que existe hoje:** o jogo só roda no navegador.

**Por que importa:** se empacotar der problema, é melhor saber antes de fazer o resto do conteúdo.

**O que precisa acontecer:** um programa de Windows abre o jogo, salva em arquivo e conversa com a Steam de teste.

**Depende de:** 21.

**Criar:**
- `desktop/main.ts` — janela, tela cheia e arquivos
- `desktop/preload.ts` — ponte pequena entre janela e sistema
- `desktop/steam.ts` — conexão com a Steam, opcional
- `src/platform/electron.ts` — versão de PC de `platform.ts`
- `electron-builder.yml` — empacotamento
- `docs/progresso/relatorios/pacote-pc.md` — medições

**Modificar:**
- `src/platform/platform.ts` — escolher a versão certa ao abrir
- `package.json` — `desktop:dev` e `desktop:build`
- `biome.json` e `CLAUDE.md` — incluir a pasta `desktop/`

**Como fazer:**
1. Pedir aprovação para `electron`, `electron-builder` e `steamworks.js`, com o tamanho de cada um.
2. Segurança: `contextIsolation` ligado e `nodeIntegration` desligado. O jogo só acessa as funções da ponte.
3. A Steam roda no processo principal. O jogo pede "desbloqueie X" pela ponte.
4. Sem Steam aberta, o jogo funciona igual e só registra um aviso.
5. Salvar na pasta de dados do usuário, gravando num arquivo temporário e renomeando.
6. Testar conquista e janela da Steam com o aplicativo de exemplo dela, número 480.
7. Medir tamanho, tempo de abertura e quadros, comparando com o navegador.

**Não entra aqui:** as 19 conquistas, nuvem, instalador bonito, atualização automática.

**Testes:** o mesmo teste de salvamento roda contra a versão de PC; o jogo abre sem Steam e sem internet.

**Pronto quando:** abre em até 10 segundos num PC simples. Se a janela da Steam não funcionar, registrar o motivo e as alternativas.

---

### Tópico 23 — APK de teste

**O que existe hoje:** uma medição feita no navegador do celular.

**Por que importa:** mostra cedo se o Android é possível com esta base ou se o plano precisa mudar.

**O que precisa acontecer:** um APK instala, abre, salva e tem o desempenho medido.

**Depende de:** 21.

**Criar:**
- `capacitor.config.ts`
- `android/` — gerada pelo Capacitor
- `src/platform/android.ts` — salvar, pausar e botão voltar
- `docs/progresso/relatorios/pacote-android.md`

**Modificar:**
- `src/platform/platform.ts`
- `package.json` — `android:build`
- `.gitignore` — saídas de compilação e chaves

**Como fazer:**
1. Pedir aprovação para os pacotes do Capacitor.
2. Tela deitada, sem barras do sistema.
3. Ir para segundo plano: pausar, salvar e parar o som.
4. O botão voltar abre a pausa; na pausa, volta ao jogo. Nunca fecha direto.
5. Para medir, usar uma volta automática de câmera, já que ainda não há toque.
6. Anotar modelo do aparelho, Android, quadros no início e depois de 15 minutos, memória e temperatura percebida.
7. A chave de assinatura nunca vai para o repositório.

**Não entra aqui:** botões de toque, modelos leves, Play Store.

**Testes:** abrir e fechar 10 vezes sem perder o salvamento.

**Pronto quando:** há números de pelo menos 2 aparelhos e uma conclusão: viável, viável com modelos leves ou inviável.

---

### Tópico 24 — Nome do jogo e página "em breve"

**O que existe hoje:** "1 Bueiro, 10.000 Lixos", provisório.

**Por que importa:** a lista de desejos da Steam leva tempo para crescer, e um vídeo que estoura sem página perde o público.

**O que precisa acontecer:** nome definido e página pública aberta com imagens do jogo real.

**Depende de:** 21.

**Criar:**
- `docs/loja/nome.md` — candidatos, buscas feitas e decisão
- `docs/loja/pagina-steam.md` — textos curto e longo, marcadores e lista de imagens
- `docs/loja/videos.md` — ideias, datas e resultados

**Modificar:**
- `src/locales/pt-BR.ts` — nome do jogo
- `docs/jogo.md` — nome final

**Como fazer:**
1. Fazer de 5 a 10 candidatos. O nome deve dizer o que se faz e funcionar em inglês.
2. Checar Steam, Play Store, App Store, Roblox, itch.io, domínio e registro de marcas. Busca não substitui advogado.
3. Texto curto com verbo, número absurdo e recompensa: um bueiro, 10.000 lixos, uma praça que volta a aparecer.
4. Capturar imagens do jogo rodando, sem usar as renderizadas de `art/previews/`.
5. Declarar o uso de IA conforme as regras atuais da loja.
6. Um vídeo de 15 segundos por semana, sempre com o contador visível.

**Precisa de você:** conta, taxa, dados fiscais, aprovação e publicação.

**Não entra aqui:** preço, data, trailer, capas finais.

**Pronto quando:** a página está no ar e 5 pessoas explicam o jogo só de olhar para ela.

---

### Tópico 25 — Camadas 3 e 4: garrafas e lama

**O que existe hoje:** 2 camadas ativas. Modelos e números das outras já existem.

**Por que importa:** é onde o jogador percebe que cada camada muda a sensação, não só o número.

**O que precisa acontecer:** 4 camadas jogáveis e um jeito padrão de adicionar as próximas sem código repetido.

**Depende de:** 21.

**Criar:**
- `src/config/materials.ts` — comportamento por material: partículas, tempo de soltar, esticada e sons
- `src/render/layer-assets.ts` — carrega e libera os modelos de cada camada

**Modificar:**
- `src/config/build.ts` — `ACTIVE_LAYERS = 4`
- `src/config/models.ts` — modelos das camadas 3 e 4
- `src/config/feel.ts` — o que é igual para todos fica aqui; o que varia vai para `materials.ts`
- `src/render/particles.ts` — tipos novos: gota e lama
- `src/render/clog-view.ts` e `src/render/loose-pieces.ts`

**Como fazer:**
1. Primeiro transformar folhas e sacolas em dados de `materials.ts`. Só depois criar as novas. Nada de `if (camada === 3)`.
2. Garrafa: solta rápido, com salto e giro. Lama: estica mais, solta devagar e pinga.
3. O tempo de soltar é só visual. A quantidade e o ritmo continuam vindo das regras.
4. Carregar a próxima camada quando faltarem 40% da atual. Liberar a anterior depois da troca.
5. Trocar o bloco num quadro em que ele já esteja na memória da placa, para não travar.

**Não entra aqui:** camadas 5 a 8, ferramentas, raros.

**Testes:** memória volta ao mesmo valor depois de cada troca; todo material tem os campos preenchidos.

**Pronto quando:** a troca de camada não gera quadro acima de 33 ms, e teto do carro e balcão aparecem na hora certa.

---

### Tópico 26 — Camadas 5 e 6: madeira e pneus

**O que existe hoje:** 4 camadas e o padrão de materiais.

**Por que importa:** fica no meio da partida, o ponto em que muita gente larga um jogo repetitivo.

**O que precisa acontecer:** duas camadas com personalidade própria, feitas quase só com dados.

**Depende de:** 25.

**Criar:** nenhum.

**Modificar:**
- `src/config/build.ts` — `ACTIVE_LAYERS = 6`
- `src/config/materials.ts` — madeira e pneu
- `src/config/models.ts`
- `src/render/particles.ts` — lasca
- `src/render/flying-pieces.ts` — quique do pneu

**Como fazer:**
1. Madeira: racha com som seco e solta lascas compridas que giram.
2. Pneu: estica, volta uma vez e só então sai, quicando.
3. Conferir a pilha de perto, em 8 pontos da plataforma. Onde aparecer buraco, ajustar as peças soltas antes de mexer no modelo.
4. Se um material pedir código especial, avaliar se vira um campo novo em `materials.ts`.

**Não entra aqui:** refazer modelos, mudar preços.

**Testes:** partida automática das camadas 1 a 6 sem erro.

**Pronto quando:** bancos, rodas do carro e bicicleta surgem na camada certa e o orçamento de desenho se mantém.

---

### Tópico 27 — Camadas 7 e 8: metal e concreto

**O que existe hoje:** 6 camadas.

**Por que importa:** é a reta final e precisa parecer a parte mais pesada do jogo.

**O que precisa acontecer:** os 10.000 lixos podem ser limpos do começo ao fim.

**Depende de:** 26.

**Criar:** nenhum.

**Modificar:**
- `src/config/build.ts` — `ACTIVE_LAYERS = 8`
- `src/config/materials.ts` — metal e concreto
- `src/config/models.ts`
- `src/render/particles.ts` — faísca e poeira
- `src/render/loose-pieces.ts` — rachadura antes de soltar

**Como fazer:**
1. Faísca: rápida, com brilho próprio, sem criar luz de verdade.
2. Concreto: três estágios visuais conforme o dano, com som mais grave a cada um.
3. A poeira tem limite por área da tela. Partícula grande e transparente é o que mais pesa em placa fraca.
4. Neste nível cada puxada tira muitas peças. Conferir se os efeitos continuam legíveis.
5. Rodar uma partida real de ponta a ponta, sem atalho, e anotar os tempos.

**Não entra aqui:** tampão final, redemoinho.

**Testes:** partida automática completa; contador chega exatamente a zero.

**Pronto quando:** 8 camadas sem erro, sem vazamento de memória e com 60 quadros por segundo no PC simples.

---

### Tópico 28 — Gancho

**O que existe hoje:** mão e pá, com troca simples.

**Por que importa:** é a primeira ferramenta que muda o jeito de puxar, não só a aparência.

**O que precisa acontecer:** o gancho tem movimento próprio, e existe um padrão comum para todas as ferramentas.

**Depende de:** 25.

**Criar:**
- `src/render/tools/tool-behavior.ts` — o que toda ferramenta tem: entrar, parada, puxar e sair
- `src/render/tools/hand.ts`, `shovel.ts` e `hook.ts`
- `src/config/tool-feel.ts` — posição, tempos e tremor de cada uma

**Modificar:**
- `src/render/tool-view.ts` — passa a só escolher a ferramenta ativa
- `src/config/models.ts`

**Como fazer:**
1. Mover mão e pá para o padrão novo **sem mudar o comportamento**. Conferir. Só então criar o gancho.
2. Animação por código, com curvas curtas. Sem esqueleto.
3. A animação se ajusta ao ritmo: com Velocidade alta, encurtar o movimento em vez de atropelar.
4. O gancho crava, puxa para trás e traz as peças presas na garra.
5. Troca: a antiga desce, a nova sobe com brilho, em 0,8 segundo. Continuar puxando durante a troca é permitido.

**Não entra aqui:** mudar dano, escolher ferramenta antiga, mangueira e sucção.

**Testes:** troca durante uma puxada; troca com a loja aberta.

**Pronto quando:** as 3 ferramentas são reconhecíveis só pelo movimento, com o som desligado.

---

### Tópico 29 — Mangueira e sucção industrial

**O que existe hoje:** 3 ferramentas no padrão novo. O modelo da sucção tem o `nozzle` separado.

**Por que importa:** são a recompensa de quem chegou longe. Precisam parecer exageradas de tão fortes.

**O que precisa acontecer:** duas ferramentas de efeito contínuo, bonitas e leves.

**Depende de:** 27 e 28.

**Criar:**
- `src/render/tools/hose.ts` e `src/render/tools/suction.ts`
- `src/render/effects/water-jet.ts`
- `src/render/effects/suction-stream.ts`

**Modificar:**
- `src/config/tool-feel.ts`
- `src/config/models.ts`
- `src/audio/audio-engine.ts` — sons contínuos com começo, meio e fim

**Como fazer:**
1. O jato é um tubo com material animado, mais partículas só na ponta. Não fazer o jato inteiro de partículas.
2. Na sucção, as peças vão em espiral até o bocal e diminuem ao entrar. No máximo 20 visíveis.
3. Efeito contínuo segue o botão segurado. A quantidade de peças segue os eventos das regras.
4. Som contínuo: liga, repete e desliga, com passagem de 100 ms para não estalar.
5. O tremor tem teto e respeita a opção do jogador.
6. O motor da sucção fica nas costas e não aparece em primeira pessoa. Mostrar só bocal e tubo.

**Não entra aqui:** água da mangueira mudar o nível da praça.

**Testes:** 5 minutos com cada uma ligada, sem crescer memória nem partículas acima de 400.

**Pronto quando:** a sucção no nível 16 parece muito mais forte que o gancho, e o quadro não passa de 16,6 ms no PC simples.

---

### Tópico 30 — Objetos raros

**O que existe hoje:** 24 modelos e a regra de 3 por camada.

**Por que importa:** quebram a repetição e dão surpresa entre uma compra e outra.

**O que precisa acontecer:** cada camada esconde 3 raros, que são achados, pagam e nunca se perdem.

**Depende de:** 27.

**Criar:**
- `src/config/rares.ts` — os 24: nome, camada e modelo
- `src/sim/random.ts` — sorteio com semente
- `src/sim/rares.ts` — quando aparecem e o que pagam
- `src/render/rare-view.ts` — brilho, giro e voo
- `tests/sim/rares.test.ts`

**Modificar:**
- `src/sim/state.ts` — raros achados e pontos sorteados
- `src/sim/events.ts` — `rareRevealed` e `rareCollected`
- `src/sim/clog.ts` — revela na quantidade sorteada
- `src/platform/save-schema.ts` e `migrations.ts` — nova versão

**Como fazer:**
1. Sortear **depois de quantas peças** cada raro aparece, não onde. Dividir a camada em 3 partes e sortear um em cada, para não vir tudo junto.
2. Ao chegar na quantidade, ele surge na superfície perto da mira. Mais uma puxada coleta.
3. A camada só termina com os 3 coletados.
4. Paga 1% do valor da camada, na hora, com o preço de venda atual. Não ocupa a mochila.
5. Se uma puxada forte passar por dois raros, revelar os dois.
6. Brilho com material próprio leve, sem luz de verdade. Contorno opcional.

**Não entra aqui:** prateleira, tela de coleção, chance de não achar.

**Testes:** 1.000 partidas sorteadas sempre com 24 raros; mesma semente, mesmo resultado; salvar com raro revelado e não coletado.

**Pronto quando:** numa partida real, os 24 são achados sem esforço extra e sem travar camada.

---

### Tópico 31 — Coleção e prateleira

**O que existe hoje:** raros coletados e uma prateleira vazia com encaixes `slot-01` a `slot-24`.

**Por que importa:** transforma o achado em meta e mostra o que falta.

**O que precisa acontecer:** cada raro ocupa seu nicho na praça e aparece numa tela própria.

**Depende de:** 30.

**Criar:**
- `src/render/shelf-view.ts` — raros e silhuetas nos nichos
- `src/render/model-thumbnails.ts` — desenha a miniatura de cada raro uma vez
- `src/ui/screens/collection.ts`
- `src/ui/styles/collection.css`

**Modificar:**
- `src/config/interactions.ts` — ponto da prateleira
- `src/app/screens.ts` — nova tela
- `src/sim/hints.ts` — dica da coleção no primeiro raro
- `src/locales/pt-BR.ts` — nomes dos 24

**Como fazer:**
1. O encaixe segue a ordem de `config/rares.ts`. Não escrever posição no código.
2. Escala calculada pela caixa do modelo, para caber em 40 cm de largura e 43 cm de altura.
3. Silhueta é o mesmo modelo com material escuro. Não criar outro arquivo.
4. Carregar os modelos só ao chegar perto da prateleira ou abrir a tela.
5. Miniaturas geradas uma vez, numa imagem única de 6 × 4, e reaproveitadas. `render/` gera e `app/` entrega para a tela, porque `ui/` não importa `render/`.

**Não entra aqui:** girar o raro em 3D na tela, história de cada objeto.

**Testes:** abrir com 0, 1 e 24 raros; carregar partida salva e conferir os nichos.

**Pronto quando:** a prateleira cheia fica igual à imagem de referência, com até 30 chamadas de desenho extras.

---

### Tópico 32 — Ritmo da partida inteira

**O que existe hoje:** 54 compras simuladas sem o dinheiro dos raros e só 6 nos últimos 25 minutos.

**Por que importa:** é o ponto fraco conhecido. A reta final pode ficar vazia.

**O que precisa acontecer:** compras bem distribuídas até o fim, com números confirmados por partidas reais.

**Depende de:** 30.

**Criar:**
- `tests/bot/tune.ts` — testa combinações de números e lista as melhores
- `docs/progresso/relatorios/ritmo.md` — antes, depois e motivo

**Modificar:**
- `tests/bot/bot.ts` — inclui raros e tempo humano perdido
- `src/config/layers.ts` e `src/config/upgrades.ts`
- `src/config/balance-goals.ts`
- `docs/jogo.md` — tabelas novas

**Como fazer:**
1. Medir partidas reais e descobrir quanto uma pessoa é mais lenta que o robô. Usar esse fator.
2. Mudar **um grupo de números por vez**. Começar pelo aumento de preço das melhorias, que afeta mais o final.
3. Alternativa sem conteúdo novo: aumentar o valor das camadas 7 e 8.
4. Conferir sempre os 3 tipos de jogador. Ajuste que ajuda quem joga bem pode punir quem compra errado.
5. Os novos limites entram no teste automático.

**Não entra aqui:** sexta melhoria, moeda nova, multiplicador temporário.

**Testes:** ao menos 9 compras nos últimos 30 minutos; total entre 1h40 e 2h30; nenhuma espera acima de 8 minutos.

**Pronto quando:** documento, configuração e teste mostram os mesmos números.

---

### Tópico 33 — Clima que muda com o progresso

**O que existe hoje:** luz fixa e a tabela de clima do documento técnico.

**Por que importa:** faz a praça parecer que está voltando à vida.

**O que precisa acontecer:** céu, sol e água mudam aos poucos, de nublado a pôr do sol.

**Depende de:** 27.

**Criar:**
- `src/config/weather.ts` — 4 momentos: cor do céu, sol, ambiente, neblina e água
- `src/render/weather.ts` — mistura os momentos conforme o progresso
- `tests/render/weather.test.ts` — só a conta da mistura

**Modificar:**
- `src/render/lights.ts`, `sky.ts` e `water-view.ts` — recebem valores em vez de ter os seus
- `src/render/scene.ts`

**Como fazer:**
1. O progresso vai de 0 a 1 pelo total de peças. Misturar os dois momentos vizinhos.
2. Misturar cores em espaço linear, para não passar por cinza sujo.
3. Atualizar 4 vezes por segundo. Ninguém percebe, e poupa trabalho.
4. O sol muda de ângulo devagar. Refazer a sombra só quando mudar mais de meio grau.
5. Cor mais viva vem da luz, sem efeito de tela inteira.

**Não entra aqui:** chuva, noite, relógio real.

**Testes:** valores nos 4 momentos e no meio de cada passagem.

**Pronto quando:** carregar uma partida no meio mostra o clima certo, e o custo extra é de até 0,5 ms.

---

### Tópico 34 — Final: tampão e redemoinho

**O que existe hoje:** o contador chega a zero e o jogo acaba seco. O tampão tem as partes `piece-1` e `piece-2`.

**Por que importa:** é a última lembrança que a pessoa leva, e a cena que vai para os vídeos.

**O que precisa acontecer:** arrancar o tampão, ver a água girar e a praça secar, sem poder dar errado.

**Depende de:** 29 e 33.

**Criar:**
- `src/sim/finale.ts` — etapas: tampão, escoando e terminado
- `src/render/finale-view.ts` — rachadura, pedaços e câmera
- `src/render/effects/whirlpool.ts`
- `src/config/finale.ts` — tempos
- `tests/sim/finale.test.ts`

**Modificar:**
- `src/sim/state.ts`, `step.ts`, `water.ts` e `events.ts`
- `src/platform/save-schema.ts` e `migrations.ts`
- `src/render/camera-rig.ts` — ceder e recuperar o controle

**Como fazer:**
1. Ao tirar a última peça, sobram 25 cm de água para a cena. Ajustar a conta de `water.ts` para isso.
2. Segurar por 5 segundos. Soltar faz o progresso voltar devagar, sem zerar.
3. Três estágios de rachadura; no fim os pedaços saltam por curvas calculadas, sem física.
4. Redemoinho: deformar a água num raio em volta do bueiro e girar o material. Descer o nível junto.
5. A câmera sobe e mostra a praça. Um botão permite pular depois de 3 segundos.
6. A etapa fica salva. Fechou no meio, volta no começo da etapa atual.
7. Com tremor em zero, a cena continua clara pelo som e pela rachadura.

**Não entra aqui:** confete, tela de resultado, conquistas.

**Testes:** soltar no meio; fechar em cada etapa; pular a cena leva ao mesmo estado final.

**Pronto quando:** a cena dura cerca de 25 segundos, não cai abaixo de 60 quadros e funciona com brilhos reduzidos.

---

### Tópico 35 — Resultado e praça livre

**O que existe hoje:** um resultado simples e a praça seca, sem poder descer nela.

**Por que importa:** dá um motivo para compartilhar e para jogar de novo.

**O que precisa acontecer:** resultado caprichado e passeio livre pela praça limpa.

**Depende de:** 31 e 34.

**Criar:**
- `src/sim/run-summary.ts` — tempo, compras, viagens, raros e camada mais lenta
- `src/sim/walkable-dry.ts` — área da praça seca, com escadas e patamares
- `src/render/effects/confetti.ts`
- `tests/sim/walkable-dry.test.ts`

**Modificar:**
- `src/ui/screens/result.ts`
- `src/sim/walkable.ts` — escolhe a área conforme a etapa
- `src/config/colliders.ts` — banca, carro, bancos, canteiro e poste
- `src/platform/save-schema.ts` — melhor tempo, separado da partida

**Como fazer:**
1. Patamares são retângulos com altura; escadas são rampas entre duas alturas. Medidas em `config/world.ts`.
2. Contar o tempo só com o jogo ativo. Pausa e loja não somam no tempo mostrado; explicar isso na tela.
3. Pensar na foto: nome do jogo, tempo e raros cabem numa captura.
4. "Novo jogo" apaga a partida, mas mantém melhor tempo, conquistas e opções.
5. A grade do bueiro fecha e pode ser pisada.

**Não entra aqui:** ranking online, novo jogo com bônus, objetivos na praça seca.

**Testes:** percorrer todas as bordas e escadas; melhor tempo só muda se for menor.

**Pronto quando:** dá para andar por toda a praça sem ficar preso nem sair do mapa.

---

### Tópico 36 — Conquistas dentro do jogo

**O que existe hoje:** a lista de 19 conquistas no documento técnico.

**Por que importa:** dá metas extras e deixa pronta a ligação com a Steam.

**O que precisa acontecer:** o jogo sabe o que foi conquistado, avisa uma vez e guarda para sempre.

**Depende de:** 35.

**Criar:**
- `src/config/achievements.ts` — código fixo, condição e ícone
- `src/sim/achievements.ts` — verifica a partir dos eventos
- `src/ui/hud/achievement-toast.ts`
- `src/ui/screens/achievements.ts`
- `tests/sim/achievements.test.ts`

**Modificar:**
- `src/platform/platform.ts` — `unlockAchievement(code)`; no navegador, não faz nada
- `src/app/main.ts` — avisa a plataforma
- `src/locales/pt-BR.ts`

**Como fazer:**
1. O código da conquista nunca muda depois de publicado. Escolher bem: `LAYER_1_CLEARED`.
2. Verificar só quando chega um evento relacionado, não a cada passo.
3. Conquistas ficam salvas fora da partida.
4. Ao abrir uma partida antiga, conferir o que já deveria estar conquistado.
5. Avisos entram em fila, um de cada vez, por 3 segundos.
6. A conquista de tempo usa o mesmo relógio da tela de resultado.

**Não entra aqui:** conexão com a Steam, prêmios em dinheiro.

**Testes:** cada uma das 19 dispara na condição certa e só uma vez, mesmo carregando de novo.

**Pronto quando:** uma partida automática completa libera todas as que não exigem jogo rápido.

---

### Tópico 37 — Todos os sons

**O que existe hoje:** os 28 sons do lote 1 e o sistema de áudio.

**Por que importa:** o som de puxar toca milhares de vezes. Repetitivo, ele cansa e faz desligar o áudio.

**O que precisa acontecer:** os 78 efeitos prontos, equilibrados e com licença conhecida.

**Depende de:** 34.

**Criar:**
- `public/audio/sfx/` — uma pasta por grupo
- `scripts/check-audio.ts` — confere falta, duração, volume e tamanho
- `src/audio/ambience.ts` — cidade, água e pássaros, conforme o progresso

**Modificar:**
- `src/config/sounds.ts`
- `src/audio/sound-reactions.ts`
- `public/audio/LICENSES.md`
- `CLAUDE.md` — citar o script novo em `scripts/`

**Como fazer:**
1. Listar os 78 em `sounds.ts` primeiro. O script aponta o que falta.
2. Efeitos curtos, sem silêncio no começo. Silêncio de 50 ms já parece atraso.
3. Igualar o volume percebido entre os arquivos antes de ajustar no jogo.
4. Prioridade ao lotar os 24 canais: prêmio, venda, puxada, ambiente.
5. Passar por filtro leve quando a loja está aberta.
6. Ouvir 20 minutos seguidos de cada material com fone e com alto-falante simples.

**Precisa de você:** escolher entre gerar com uma ferramenta paga ou usar biblioteca livre.

**Não entra aqui:** músicas, vozes.

**Testes:** o script passa; nenhum evento sem som previsto.

**Pronto quando:** total de até 25 MB e nenhum som incomoda depois de 20 minutos.

---

### Tópico 38 — Todas as músicas

**O que existe hoje:** uma música em repetição.

**Por que importa:** 2 horas com a mesma faixa cansam.

**O que precisa acontecer:** 5 músicas que crescem com o jogo, sem emenda audível.

**Depende de:** 33.

**Criar:**
- `public/audio/music/`
- `src/audio/music-director.ts` — decide o que toca e quando troca
- `src/config/music.ts` — faixa, compasso, pontos de repetição e volume
- `tests/audio/music-director.test.ts`

**Modificar:**
- `src/audio/music.ts` — duas faixas ao mesmo tempo, para a passagem
- `public/audio/LICENSES.md`

**Como fazer:**
1. As três do jogo têm a mesma velocidade e duração, para uma entrar por cima da outra no compasso.
2. Usar o relógio do áudio, não o do jogo, para marcar a troca.
3. Repetir por ponto de início e fim definidos. O formato comprimido costuma criar um buraco na emenda.
4. Baixar a música em raros e no final da camada, e voltar em 1 segundo.
5. Prever momentos sem música, só com ambiente, para descansar.

**Precisa de você:** aprovar o estilo. Conferir se a licença permite venda e vídeos.

**Não entra aqui:** música escolhida pelo jogador.

**Testes:** troca certa em cada camada; pausar e voltar mantém a posição.

**Pronto quando:** ninguém percebe a repetição nem o ponto da troca.

---

### Tópico 39 — Interface final e ícones

**O que existe hoje:** telas funcionais e simples.

**Por que importa:** interface improvisada faz o jogo inteiro parecer amador.

**O que precisa acontecer:** as 11 telas com o mesmo estilo, 52 ícones e fontes finais.

**Depende de:** 36.

**Criar:**
- `src/ui/styles/tokens.css` — cores, tamanhos, cantos e tempos
- `public/icons/` — ícones em SVG
- `public/fonts/` — Baloo 2 e Nunito, com as licenças
- `src/ui/screens/credits.ts`
- `src/ui/screens/layer-cleared.ts`
- `docs/progresso/relatorios/telas/` — capturas de cada tela

**Modificar:**
- todos os arquivos de `src/ui/styles/`
- `src/ui/screens/` e `src/ui/hud/`, só na aparência

**Como fazer:**
1. Começar por `tokens.css`. Nenhuma cor ou tamanho solto nos outros estilos.
2. Fazer a loja até ficar boa. Usar como modelo para as outras.
3. Animações de até 200 ms, com `transform` e `opacity`. Respeitar a opção de reduzir movimento.
4. Fontes dentro do projeto, sem buscar na internet, e só com os caracteres usados.
5. Miniaturas dos raros vêm do tópico 31. Não desenhar de novo.
6. Conferir contraste do texto e foco visível em cada tela.

**Não entra aqui:** telas novas, versão para celular, mudança de regra.

**Testes:** capturas das 11 telas em 1280 × 720, 1920 × 1080 e 2560 × 1080.

**Pronto quando:** nenhum texto corta nem sobrepõe nos 3 tamanhos, e o menor tem 24 pixels em 1080p.

---

### Tópico 40 — Teste do jogo inteiro

**O que existe hoje:** o jogo completo no PC, em português.

**Por que importa:** só uma partida inteira mostra tédio, cansaço e erro que aparece depois de 1 hora.

**O que precisa acontecer:** pessoas reais terminam o jogo, e a versão aguenta horas ligada.

**Depende de:** todos deste lote.

**Criar:**
- `tests/soak/soak.ts` — partida automática longa, dentro do jogo de verdade
- `docs/progresso/relatorios/teste-lote-2.md`
- `docs/progresso/relatorios/desempenho-lote-2.md`

**Modificar:** correções listadas no documento de teste, uma por commit.

**Como fazer:**
1. O robô do tópico 5 passa a controlar o jogo desenhado, por 3 horas.
2. Anotar memória, quadros piores e número de objetos a cada 10 minutos.
3. De 5 a 10 pessoas novas, sem ajuda, com direito a parar quando quiserem.
4. Registrar tempo por camada e o momento exato em que alguém parou.
5. Perguntar: "qual foi a melhor parte?", "quando ficou chato?" e "quanto pagaria?".
6. Corrigir o que apareceu em 2 pessoas ou mais.

**Não entra aqui:** conteúdo pedido por uma pessoa só.

**Pronto quando:** 3 horas sem erro nem aumento contínuo de memória.

**Continuar se:** 6 em cada 10 chegarem ao final e o tempo ficar entre 1h40 e 3 horas.
