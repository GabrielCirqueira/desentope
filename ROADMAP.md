# Roadmap — Lote 7: Simulador de Gari

> O histórico concluído vive em `docs/progresso/`. O lote 6 vai para `docs/roadmaps/lote-6.md`.
> Lançamento na Steam e no Android: `docs/roadmaps/lancamento.md`, pendente e sem data.
> Spec: [docs/jogo.md](docs/jogo.md), [docs/tecnico.md](docs/tecnico.md) · regras: [CLAUDE.md](CLAUDE.md) · **design aprovado: [art/design/LEIA.md](art/design/LEIA.md)** · nome e textos: [docs/loja/METADADOS.md](docs/loja/METADADOS.md)

**Numeração:** tópicos 117–136, em seguida ao lote 6. O script de progresso separa os arquivos de 20 em 20: 117 a 120 ficam no `PROGRESSO_ROADMAP_6.md` e 121 a 136 no `PROGRESSO_ROADMAP_7.md`.

**Meta do lote:** o jogo passa a se chamar **Simulador de Gari** e fica com a cara do design aprovado: UI, telas, ícone, nome e imagens. Tudo funcionando de verdade.

**O que não muda:** regras, preços, ritmo, modelos e a praça. Isso é do lote 6.

**Portões:** o dono olha e aprova no **126** (UI do jogo) e no **136** (tudo). Sem o sim, não siga.

## Situação de partida

| | Hoje | Meta |
|---|---|---|
| Nome | "1 Bueiro, 10.000 Lixos" | Simulador de Gari, em todo lugar |
| Fontes | o código pede duas que não existem; sai a do sistema | Barlow e Barlow Condensed, no pacote |
| Visual | cinza, parece painel de aplicativo | placa de rua com lama, que o rodo limpa |
| Seta, faixa e "área limpa" | no mesmo lugar | um lugar para cada coisa |
| Dicas | com emoji | com a tecla desenhada |
| Ícone e favicon | nenhum | prontos no pacote |
| Tempo por quadro | medido no lote 6 | igual, com até 0,3 ms a mais da interface |

## O que veio pronto no pacote

| Pasta | Conteúdo | Tópico |
|---|---|---|
| `art/design/` | fotos, telas em HTML, CSS e textos. Consulta | todos |
| `public/fonts/` | 7 fontes e a licença `OFL.txt` | 117 |
| `public/ui/` | logo, lama, respingos, pingos, rodo e fotos das telas (1,2 MB) | 117 em diante |
| `public/favicon.*`, `icon-*.png`, `apple-touch-icon.png`, `site.webmanifest`, `compartilhar.jpg` | página | 119 |
| `desktop/icons/` | `icon.ico` (16 a 256) e `icon.png` | 119 |
| `docs/loja/` | `METADADOS.md` e as imagens da Steam | 118, 134 |

## Regras do lote

1. **A foto manda.** Antes de cada tela, abra `art/design/fotos/<Nome>.jpg` e `art/design/telas/<Nome>.html`. Copie medida, cor, texto e ordem. Não "melhore" nem simplifique.
2. **Diferença só com motivo.** Se o jogo não tem o dado, ou o design contradiz uma regra do jogo, pare e pergunte. Não invente número.
3. **Medida do design × `--u`.** `padding: 9px` no design vira `calc(9 * var(--u))`. Nada de pixel solto.
4. **Mude o que já existe.** Cada tópico lista os arquivos de hoje. Antes de criar um, procure o que faz algo parecido.
5. **Um tópico por vez, na ordem.** No fim, foto do jogo ao lado da foto do design.
6. **"Concluído" exige ter visto.** Sem a comparação, o status é "Feito, falta ver".
7. Todo texto vai para `src/locales/pt-BR.ts`. Todo número de tempo ou limite vai para `src/config/`.
8. **Interface leve.** Regras no tópico 135, mas valem desde o 121.
9. Não abra janela na tela do dono. Não mexa em driver nem no sistema.
10. Sem biblioteca nova.
11. Ao terminar cada um: `make check`, checklist, `make progresso`, registro e `make progresso-check`.

## Um lugar para cada coisa

É a regra que conserta a bagunça de hoje. Veja `fotos/HudMapa.jpg`.

| Lugar | O que aparece | Arquivo de hoje |
|---|---|---|
| Topo, centro | sujeira restante e, presa embaixo, a barra da área | `ui/hud/counter.ts`, `area-bar.ts` |
| Logo abaixo | uma faixa por vez | `milestone.ts` |
| Topo, direita | raro e conquista, até 2 cartões | `achievement-toast.ts` |
| Centro | mira, anel e ação do alvo | `crosshair.ts`, `hold-ring.ts`, `target-label.ts` |
| Borda esquerda ou direita | seta da caçamba | `compass-arrow.ts` |
| Embaixo, esquerda | mochila | `backpack.ts` |
| Embaixo, centro | uma dica por vez | `hints.ts` |
| Embaixo, direita | dinheiro em cima das 4 melhorias | `money.ts`, `next-upgrade.ts` |

**Cores com sentido:** amarelo é só "dá para fazer agora". Vermelho é só "mochila cheia". Laranja é a faixa do uniforme.

## Para onde vai cada pendência do lote 6

| Pendência | Onde fica |
|---|---|
| 101 olhar a página de fotos; 104 vídeos das ferramentas; 106, 107, 109 e 110 ver em movimento; 111 ouvir 15 minutos | com o dono, no 136 |
| 108 o dono joga; 116 cinco pessoas jogam | 136. Assim o teste já é com a interface nova |
| 110 botões do resultado abaixo da dobra | 131 |
| 112 controle nunca testado, escala em 80 e 140%, tecla H | 133 |
| 113 ver o aviso no menu | 131 |
| Conquistas de pá, gancho, mangueira e sucção | 132 |
| 114 apagar as sobras; 115 abrir e sair 50 vezes, níveis Leve e Alto, custo da praça viva | 135 |
| 102 reflexo do Alto e bordas; 105 limpar em 37% e metas de ritmo; 114 metas do `CLAUDE.md` | decisão do dono. Fora deste lote |

## Índice

| # | Tópico | Tipo |
|---|---|---|
| | **A. Base** | |
| 117 | Fontes, cores e peças | trocar |
| 118 | O nome em todo lugar, sem perder a partida | trocar |
| 119 | Ícone, favicon e metadados | criar |
| 120 | Ver a tela ao lado do design | criar |
| | **B. Durante o jogo** | |
| 121 | Contador e barra da área | trocar |
| 122 | Dinheiro e melhorias à vista | trocar |
| 123 | Mochila e seta da caçamba | trocar |
| 124 | Mira e ação | trocar |
| 125 | Dicas, faixas e achados | trocar |
| 126 | Cartões do E e a banca (portão) | trocar |
| | **C. Telas** | |
| 127 | Carregando, abertura e caminho entre telas | trocar |
| 128 | Menu que se limpa e nova faxina | trocar |
| 129 | Pausa e progresso | juntar |
| 130 | Opções e como jogar | trocar |
| 131 | Resultado, créditos e avisos | trocar |
| | **D. Fechar** | |
| 132 | Textos e conquistas | corrigir |
| 133 | Teclado, controle e tamanhos | conferir |
| 134 | Fotos da praça de verdade e capas | trocar |
| 135 | Interface leve e sobras | conferir |
| 136 | Conferir tudo e decidir (portão) | decidir |

## Checklist

- [x] **117. Fontes, cores e peças**
- [x] **118. O nome em todo lugar, sem perder a partida**
- [ ] **119. Ícone, favicon e metadados**
- [ ] **120. Ver a tela ao lado do design**
- [ ] **121. Contador e barra da área**
- [ ] **122. Dinheiro e melhorias à vista**
- [ ] **123. Mochila e seta da caçamba**
- [ ] **124. Mira e ação**
- [ ] **125. Dicas, faixas e achados**
- [ ] **126. Cartões do E e a banca**
- [ ] **127. Carregando, abertura e caminho entre telas**
- [ ] **128. Menu que se limpa e nova faxina**
- [ ] **129. Pausa e progresso**
- [ ] **130. Opções e como jogar**
- [ ] **131. Resultado, créditos e avisos**
- [ ] **132. Textos e conquistas**
- [ ] **133. Teclado, controle e tamanhos**
- [ ] **134. Fotos da praça de verdade e capas**
- [ ] **135. Interface leve e sobras**
- [ ] **136. Conferir tudo e decidir**

## Detalhamento

### Tópico 117 — Fontes, cores e peças

**O que existe hoje:** o código pede "Baloo 2" e Nunito, mas `public/fonts` está vazia. Cada tela tem o próprio cinza.

**Por que importa:** todas as outras telas usam estas peças. Certo aqui, o resto é montar.

**Depende de:** nada.

**Alterar:** `src/ui/styles/base.css`, os `.css` que citam as fontes antigas, `art/LICENSES.md`
**Criar:** `src/ui/styles/tokens.css`, `src/ui/styles/pecas.css`

**Como fazer:**
1. Copiar `art/design/css/tokens.css` e `pecas.css` para `src/ui/styles/` e importar no mesmo lugar do `base.css`, antes dos outros.
2. Conferir os caminhos `/fonts/` e `/ui/` no `make dev`, no `make build` e na janela do Electron. Se o jogo abrir por arquivo, e não por servidor, o `base` do Vite tem de ser `./`.
3. Tirar "Baloo 2" e Nunito de todo o código.
4. Esperar as fontes (`document.fonts.load` das 7) antes de mostrar a primeira tela, dentro do carregamento. Se falhar, segue com a do sistema e avisa no console.
5. Hoje existe a opção "Tamanho da interface". Ligar a `--escala`: 80% vira `0.8`. Tirar a forma antiga de escalar, para não contar duas vezes.
6. Classe com nome igual a uma que já existe? Renomear a **antiga**.
7. Anotar as fontes e a licença SIL OFL 1.1 em `art/LICENSES.md`.

**Não entra aqui:** mudar tela nenhuma.

**Pronto quando:** `art/design/css/exemplo.html` e uma página montada com o CSS do jogo ficam iguais nos três estados, e "Ç", "Ã", "−" e "$" saem na fonte certa.

---

### Tópico 118 — O nome em todo lugar, sem perder a partida

**O que existe hoje:** "1 Bueiro, 10.000 Lixos" no menu, na janela, no `package.json` e nos documentos.

**Por que importa:** no Electron, a pasta da partida salva **depende do nome do programa**. Trocar o nome sem cuidado faz a partida do dono sumir.

**Depende de:** 117.

**Alterar:** `package.json`, `package-lock.json`, `index.html`, `desktop/main.cjs`, `src/locales/pt-BR.ts`, `CLAUDE.md` (só o título), `README.md`, `docs/jogo.md`, `docs/tecnico.md`

**Como fazer:**
1. **Antes de trocar qualquer nome:** descobrir onde a partida está hoje (`app.getPath('userData')`) e escrever no registro. Fazer uma cópia dela.
2. No `desktop/main.cjs`, fixar a pasta com `app.setPath('userData', ...)`, antes de criar a janela. Assim o nome nunca mais muda o lugar da partida.
3. Pasta nova: `simulador-de-gari`. Se ela não existe e a antiga existe, copiar a antiga inteira, uma vez. Não apagar a antiga.
4. **Não mudar as chaves do `localStorage`**, mesmo que tenham o nome velho.
5. Trocar `name`, `productName` e `description` conforme `docs/loja/METADADOS.md`.
6. Procurar "Bueiro" e "10.000 Lixos" em tudo que o jogador vê. Dentro da história, "bueiro" continua valendo: é o objeto. O que sai é o nome antigo do jogo.
7. A pasta do projeto e o repositório continuam `bueiro`. Não renomear.

**Não entra aqui:** `appId`, instalador e assinatura. Já estão anotados no `METADADOS.md` para o lançamento.

**Precisa de você:** abrir o jogo e ver se o dinheiro e as melhorias continuam lá.

**Pronto quando:** a partida de antes abre igual depois da troca, na janela e no navegador, e nenhum texto visível tem o nome antigo.

---

### Tópico 119 — Ícone, favicon e metadados

**O que existe hoje:** a página só tem título. A janela usa o ícone do Electron.

**Depende de:** 118.

**Alterar:** `index.html`, `desktop/main.cjs`

**Como fazer:**
1. Colar o bloco de `<head>` do `METADADOS.md`. Conferir que nenhum arquivo dá 404.
2. No Electron:
   - `icon`: `desktop/icons/icon.ico` no Windows e `icon.png` no Linux
   - `title`: "Simulador de Gari". Se a janela de desenvolvimento mostra a placa de vídeo no título, manter depois do nome, só no desenvolvimento
   - `backgroundColor: '#3B2413'` e mostrar a janela só no `ready-to-show`, para não piscar branco
   - `app.setAppUserModelId`, para o Windows usar o ícone na barra. O valor é o `appId` do `METADADOS.md`. Enquanto o estúdio não tiver nome, usar `simulador-de-gari`
3. O favicon pequeno é um desenho mais simples de propósito. Não reduzir o ícone grande.
4. Anotar no L9 do `lancamento.md` a configuração do pacote: `productName`, `appId`, ícones e `copyright`.

**Pronto quando:** a aba do navegador e a janela mostram o rodo e o nome certo, e a janela abre marrom, sem branco.

---

### Tópico 120 — Ver a tela ao lado do design

**O que existe hoje:** `make momentos` e os atalhos `?limpo=`, `?areas=`, `?tamanho=`, `?forca=` e `?dinheiro=`, só no desenvolvimento.

**Por que importa:** "ficou igual" tem de ser conferido, e não lembrado.

**Depende de:** 119.

**Alterar:** `src/app/dev-jump.ts`, `scripts/momentos.ts`, `Makefile`
**Criar:** `scripts/comparar.ts`

**Como fazer:**
1. `?tela=<Nome>` abre qualquer tela da lista do `art/design/LEIA.md` já no estado da foto, com os mesmos números. Só no `make dev`; não pode existir no `make build`.
2. `make comparar T=HudMonte` tira a foto do jogo em 1600 × 900, sem janela, e monta uma imagem: jogo à esquerda, design à direita. Sem `T`, faz todas.
3. Salvar em `docs/progresso/fotos/lote-7/<tópico>/`, com um `index.html` para o dono olhar tudo de uma vez.
4. A praça atrás é a do jogo e vai ser diferente. O que se compara é a interface: lugar, tamanho, cor, letra e texto.
5. Tirar as fotos de "antes" agora, para guardar.

**Pronto quando:** `make comparar` gera a página com todas as telas, mesmo com as antigas ainda no lugar.

---

### Tópico 121 — Contador e barra da área

**Ver:** `HudInicio`, `HudMonte`, `Jogo`

**O que existe hoje:** o número solto no topo. A barra diz "Folhas: 40%", ou "Praça: 12%" fora das áreas.

**Depende de:** 120.

**Alterar:** `src/ui/hud/{counter,area-bar,hud}.ts`, `src/ui/styles/hud.css`, `src/config/hud.ts`

**Como fazer:**
1. Placa azul com a faixa laranja "SUJEIRA RESTANTE", a linha prata e o número. Classes `.contador` e `.contador-placa`.
2. A placa tem largura fixa. O número não pode empurrar nada enquanto cai.
3. A barra da área fica **presa embaixo da placa** e desce de trás dela em 0,25 s ao entrar na área. Ao sair, sobe.
4. Fora das áreas não aparece barra: "Praça: 12%" sai.
5. Queda grande ("−1.600") aparece à direita da placa por 0,8 s. Se vier outra no meio, soma no mesmo texto em vez de empilhar.
6. O número desce contando, como hoje. Não mudar a regra da contagem.

**Pronto quando:** entrar e sair de 3 áreas mostra e esconde a barra sem pular, e o número de 1.000.000 cabe na placa.

---

### Tópico 122 — Dinheiro e melhorias à vista

**Ver:** `Jogo`, `HudMonte`, `HudPecas`

**O que existe hoje:** dinheiro no alto à direita e "Próxima: Força. Faltam 18", ou "E: Tamanho $ 22".

**Por que importa:** a pessoa vê as 4 melhorias o tempo todo, e o que dá para comprar acende. Acaba a pergunta "o que eu faço com esse dinheiro?".

**Depende de:** 121.

**Alterar:** `src/ui/hud/{money,next-upgrade,hud}.ts`, `src/app/quick-shop.ts`, `src/ui/format.ts`, `src/ui/styles/{hud,icons}.css`

**Como fazer:**
1. Dinheiro embaixo à direita, em cima das 4 vagas: Tamanho, Força, Velocidade e Mochila, com as teclas 1 a 4. Classes `.bolso`, `.dinheiro`, `.vagas` e `.vaga`.
2. Estados da vaga:

| Estado | Como fica |
|---|---|
| Juntando | azul-escura, preço e barra do quanto já tem |
| Dá para comprar | sobe 8, fica amarela, sem barra (`.pode`) |
| No máximo | azul-escura, "MÁX.", sem barra (`.maximo`) |

3. **As teclas 1 a 4 compram direto, com os cartões fechados.** Com o cursor preso, a vaga não é clicável.
4. Sem dinheiro, a vaga balança de leve e toca o som que já existe.
5. Ao ganhar, "+$257" aparece à esquerda do dinheiro por 1 s e soma se vier mais. Ganho miúdo de lodo não mostra texto: só o número sobe.
6. Formato: `$1.284`, sem espaço, com ponto no milhar. A partir de um milhão, `$1,2 mi`. Vale no jogo todo.
7. Os ícones são os 3D de `public/icons/3d/upgrades/`. O de Tamanho é a ferramenta que está na mão, se houver ícone dela. Se não, a vassoura.
8. Na primeira partida, o dinheiro e as vagas aparecem só no primeiro ganho, como em `HudInicio`. Partida continuada já mostra tudo.

**Pronto quando:** dá para comprar as 4 sem abrir nada, e a vaga acende no instante em que o dinheiro alcança o preço.

---

### Tópico 123 — Mochila e seta da caçamba

**Ver:** `HudCheia`, `HudVenda`, `HudPecas`

**O que existe hoje:** "Mochila: 3 de 20" e uma seta na mesma altura das faixas.

**Depende de:** 122.

**Alterar:** `src/ui/hud/{backpack,compass-arrow,hud}.ts`, `src/ui/styles/hud.css`, `src/config/hud.ts`

**Como fazer:**
1. Placa embaixo à esquerda: ícone, "31 de 48" e barra. Aparece na primeira peça recolhida.
2. Cheia: a placa fica vermelha e diz "CHEIA". Um balanço curto ao encher, e só um.
3. Seta na borda da tela, do lado em que a caçamba mais perto está, com a distância em metros. Classe `.seta`; à direita usa `.seta.direita`.
4. A seta só aparece com a mochila cheia e a caçamba fora da vista, com a mesma espera de hoje. Caçamba atrás: escolher o lado do giro mais curto e não trocar de lado a cada quadro.
5. A distância muda de metro em metro.
6. Vendendo: a barra esvazia junto com as peças, e o "+$" do tópico 122 conta o ganho. **A venda é automática ao passar perto.** Não existe "E: vender".

**Pronto quando:** girando em volta com a mochila cheia, a seta está sempre do lado certo e some ao ver a caçamba.

---

### Tópico 124 — Mira e ação

**Ver:** `HudMonte`, `HudGrande`, `HudRalo`, `HudCheia`, `HudPecas`

**O que existe hoje:** mira, anel de força e o texto "Puxar", "Arrancar", "Abrir", "Mochila cheia" ou "Limpe mais 120".

**Depende de:** 123.

**Alterar:** `src/ui/hud/{crosshair,hold-ring,target-label}.ts`, `src/ui/styles/{crosshair,hold-ring}.css`, `src/locales/pt-BR.ts`

**Como fazer:**
1. A mira muda de **forma**, e não só de cor:

| Situação | Mira | Texto embaixo |
|---|---|---|
| Nada, ou limpando o chão | ponto branco | nenhum |
| Monte | ponto; anel amarelo ao segurar | Puxar |
| Objeto grande | ponto; anel amarelo com a força feita | Arrancar |
| Ralo pronto | ponto; anel azul-claro | Abrir |
| Tampão do final | ponto; anel amarelo | Arrancar o tampão |
| Mochila cheia | mochila vermelha com "!" | nenhum: a mochila já diz CHEIA |
| Ainda com lodo em volta | cadeado branco | Limpe em volta: 120 |
| Banca | ponto | Melhorias, com E |
| Prateleira | ponto | Coleção, com E |

2. O texto usa `.acao`, com a tecla dentro. "Limpe em volta" não é uma ação: usa o fundo creme da `.dica`, no mesmo lugar.
3. Desenhos prontos em `telas/HudPecas.html`. Um SVG só, trocando o que aparece. No `exemplo.html` o anel já usa `pathLength="100"`: basta mudar o `stroke-dasharray`.
4. O texto só entra depois de 0,1 s no mesmo alvo, para não piscar ao passar por cima.
5. A mira fica sempre no centro exato da tela.

**Pronto quando:** as nove situações foram fotografadas pelo `?tela=`.

---

### Tópico 125 — Dicas, faixas e achados

**Ver:** `HudInicio`, `HudRaro`, `HudArea`, `HudPecas`, `HudTextos`

**O que existe hoje:** dicas com emoji. A faixa de porcentagem, a de área e a seta podem se sobrepor. Conquista à esquerda.

**Depende de:** 124.

**Alterar:** `src/ui/hud/{hints,milestone,achievement-toast,quality-notice,hud}.ts`, `src/sim/hints.ts`, `src/config/hud.ts`, `src/locales/pt-BR.ts`

**Como fazer:**
1. **Uma fila só para as faixas**, em `milestone.ts`. Uma por vez, 2,5 s cada, na ordem: área limpa, depois 25/50/75/100%. Com a fila maior que 2, cada uma dura 1,5 s.
2. Faixas: "PRAÇA 25% LIMPA"; "ÁREA LIMPA!" com "Sacolas em 7:30, com 3 de 3 raros" embaixo. Saem "Agora: Sacolas" e "Raros 2 de 3" soltos: o dado já está na faixa.
3. Achados no alto à direita, até 2 ao mesmo tempo, 4 s cada, os outros esperam. Raro: imagem 3D, "Raro achado", nome e "10 de 24". Conquista: selo amarelo, nome e "5 de 19".
4. Dicas embaixo no centro, uma por vez, com a tecla desenhada:

| Hoje | Fica |
|---|---|
| 🧹 Segure e ande | `Clique` Segure e ande |
| Shift: correr | `Shift` Correr |
| ✋ Puxe o monte | `Clique` Puxe o monte |
| ♻️ Passe na caçamba | Passe na caçamba |
| 🛒 E: comprar | `1` a `4` Compre a melhoria amarela |
| Segure para arrancar | `Clique` Segure para arrancar |
| Segure para desentupir | `Clique` Segure para abrir o ralo |
| Veja os raros | `Esc` Veja os raros em Progresso |
| E: pular a cena | `E` Pular |

5. A dica some quando a ação dela aparece na mira, para não dizer a mesma coisa duas vezes.
6. O aviso de jogo pesado não flutua mais no jogo. Na hora, uma dica curta: "Jogo pesado. Veja em Opções". O aviso completo abre na próxima pausa (tópico 131).
7. Cartões abertos com E: dicas e faixas esperam.

**Pronto quando:** fechar a última área, bater 100% e ganhar uma conquista no mesmo segundo mostra tudo, sem nada em cima de nada.

---

### Tópico 126 — Cartões do E e a banca (portão)

**Ver:** `HudCartoes`, `Melhorias`

**O que existe hoje:** cartões cinza no E e uma tela de loja na banca.

**Depende de:** 125.

**Alterar:** `src/app/quick-shop.ts`, `src/ui/components/{upgrade-card,upgrade-card-model}.ts`, `src/ui/screens/shop.ts`, `src/ui/styles/shop.css`, `src/locales/pt-BR.ts`

**Como fazer:**
1. **E em qualquer lugar:** os 4 cartões embaixo, sem pausar e sem escurecer. O jogo continua. As vagas somem enquanto isso, e o dinheiro fica no canto dos cartões.
2. Cada cartão: ícone, nome, "Nível 5 de 9", o antes e o depois com a seta desenhada, e o botão com o preço, "Falta $159" ou "Nível máximo".
3. **Na banca:** a tela `Melhorias`, com fundo escurecido, "Próxima ferramenta: lavadora, no Tamanho 7" e Fechar.
4. O mesmo componente serve aos dois, com duas medidas. Não duplicar a conta de preço.
5. "→" não existe na fonte. Usar o SVG de seta que está em `telas/HudCartoes.html`.
6. Os números de exemplo do design não valem: usar os de `src/config/upgrades.ts`.

**Portão:** o dono joga 5 minutos com a UI nova.

**Precisa de você:** olhar a página do `make comparar`, jogar 5 minutos e responder: o que ficou diferente do design? O que atrapalhou?

**Pronto quando:** o dono disse sim. O que ele apontar é corrigido aqui, antes das telas.

---

### Tópico 127 — Carregando, abertura e caminho entre telas

**Ver:** `Carregando`, `Abertura`, `Clique`

**O que existe hoje:** "Carregando a praça…", depois o menu, depois "Clique para jogar".

**Por que importa:** hoje a pessoa clica duas vezes para entrar.

**Depende de:** 126.

**Alterar:** `src/ui/screens/{loading,click-to-play}.ts`, `src/app/{screens,flow,intro}.ts`, `src/ui/styles/screens.css`, `index.html`

**Como fazer:**
1. Caminho novo:

```mermaid
flowchart LR
  Carregando --> Abertura --> Menu
  Menu -->|Começar ou Continuar| Praca[Praça]
  Menu -->|Nova faxina| Confirmar --> Praca
  Praca -->|Esc| Pausa --> Praca
  Praca -->|fim| Resultado --> Menu
  Resultado -->|Passear| Praca
```

2. **Carregando:** o rodo atravessa a tela com o progresso **de verdade**, limpando a foto da praça. A barra nunca volta. Sem progresso falso.
3. A primeira imagem aparece antes do resto do jogo: fundo `#3B2413` já no `index.html`, e só as 2 fotos, o rodo, os pingos e as fontes carregam primeiro.
4. As três dicas do rodapé mudam a cada terço.
5. **Abertura:** "Aperte qualquer tecla". Vale tecla, clique ou botão do controle. Esse toque libera o som no navegador. Aqui começa a música do menu.
6. **Continuar entra direto na praça:** o próprio clique do menu prende o mouse. A tela `Clique` só aparece se o navegador recusar, por exemplo logo depois do Esc.
7. Troca de tela em 0,2 s, com transparência. Quem pede menos movimento nas opções do sistema vê a troca seca.

**Não entra aqui:** diminuir o tempo de abertura.

**Pronto quando:** do ícone à praça são dois toques (qualquer tecla e Continuar), e recarregar 5 vezes nunca mostra tela branca nem letra errada.

---

### Tópico 128 — Menu que se limpa e nova faxina

**Ver:** `Main`, `MenuPrimeira`, `NovaFaxina`

**O que existe hoje:** painel no centro com o nome antigo.

**Depende de:** 127.

**Alterar:** `src/ui/screens/menu.ts`, a confirmação de jogo novo, `src/ui/styles/screens.css`, `src/app/flow.ts`, `src/locales/pt-BR.ts`

**Como fazer:**
1. O mouse passa o rodo e limpa a praça atrás do menu. A conta pronta está no fim de `telas/Main.html`: um `canvas` com a foto suja por cima da limpa, que o traço apaga.
2. Guardar o que foi limpo ao abrir Opções e voltar. Só recomeça ao entrar no menu de novo.
3. O traço não passa por baixo dos botões. No controle, o rodo passeia sozinho, devagar.
4. **O 3D para de desenhar enquanto o menu cobre a tela.** Volta ao entrar na praça.
5. Cada botão é uma placa suja: com o mouse ou o foco, a lama sai e a placa anda 16 para a direita. Som de menu que já existe.
6. Com partida salva: Continuar ("Praça 34% limpa"), Nova faxina, Progresso, Como jogar, Opções, Sair. Sem partida: Começar, Como jogar, Opções, Sair.
7. "Sair" só no programa. No navegador, não aparece.
8. **Nova faxina** abre a confirmação. O foco começa em "Ficar com a minha". Sem partida salva, não há confirmação.

**Pronto quando:** limpar a tela inteira do menu continua liso, e o menu do teclado percorre todas as placas.

---

### Tópico 129 — Pausa e progresso

**Ver:** `Pausa`, `Progresso`, `Progresso-raros`, `Progresso-conquistas`

**O que existe hoje:** pausa com mapa das áreas, e telas separadas de coleção e conquistas.

**Depende de:** 128.

**Alterar:** `src/ui/screens/{pause,plaza-map,collection,achievements}.ts`, `src/ui/styles/{collection,achievements,screens}.css`, `src/app/{screens,flow}.ts`

**Como fazer:**
1. Pausa: placas à esquerda, e à direita o cartão com a porcentagem da praça, a área em que a pessoa está, o tempo e os raros.
2. **Uma tela só, Progresso, com 3 abas:** Áreas (era o mapa), Raros (era a coleção) e Conquistas. Abre do menu, da pausa e da prateleira, que já entra na aba Raros.
3. Raro que falta: silhueta e "Falta achar". Usar `public/icons/3d/rares-locked/`, que já existe. Nada de "???".
4. Conquista feita: fundo branco e selo. Falta: barra com o quanto já andou. A lista inteira cabe com rolagem dentro do quadro, na cor do design, e não a do navegador. O texto "Mais 7 conquistas" do design sai.
5. Área com 0% fica no tom apagado.
6. Tudo vem do estado do jogo. Se não existir o quanto falta de uma conquista, mostrar sem barra.
7. "Salvar e sair" salva, espera gravar e vai ao menu.

**Pronto quando:** as 3 abas batem com uma partida em 0%, uma em 34% e uma completa.

---

### Tópico 130 — Opções e como jogar

**Ver:** `Opcoes` e as 4 abas, `Ajuda`, `Ajuda-controle`

**O que existe hoje:** controles azuis do navegador, em duas colunas. Não há tela de ajuda.

**Depende de:** 129.

**Alterar:** `src/ui/screens/options.ts`, `src/config/settings.ts`, `src/app/settings-store.ts`, `src/app/loop.ts`, `src/ui/styles/screens.css`, `src/locales/pt-BR.ts`
**Criar:** `src/ui/screens/help.ts`

**Como fazer:**
1. Cinco abas. **Opção que não faz nada não entra na tela.**

| Aba | Opções | Situação |
|---|---|---|
| Som | geral, limpeza e lixo, som da praça, música | já existem |
| Imagem | qualidade, campo de visão | já existem |
| Imagem | tela cheia ou janela | já existe; "sem borda" não entra |
| Imagem | limite de quadros: 30, 60, 120, sem limite | **criar**, em `loop.ts` |
| Jogo | correr sempre, tamanho da interface | já existem |
| Jogo | mostrar dicas | **criar** |
| Jogo | idioma | só aparece quando houver um segundo idioma |
| Controles | sensibilidade, inverter olhar vertical | já existem |
| Acessibilidade | um clique liga e desliga, tremor da tela | já existem |
| Acessibilidade | reduzir brilhos | **criar**: pisca do placar, feixe do ralo e clarões pela metade |
| Acessibilidade | balanço, contorno nos raros | só se já existirem |

2. A barra de arrastar também é um rodo: `input type="range"` por cima de uma `.barra`, como em `telas/Opcoes.html`.
3. Vale na hora. "Restaurar padrão" vale só para a aba aberta.
4. Opção nova tem valor padrão para quem já tem opções salvas.
5. **Como jogar:** os 4 passos com foto e as abas "Teclado e mouse" e "Controle". A aba abre no que a pessoa está usando.
6. O passo 3 diz que a mochila esvazia sozinha perto da caçamba. É a regra de verdade.

**Pronto quando:** cada opção foi mudada, vista funcionando, e continua depois de fechar e abrir.

---

### Tópico 131 — Resultado, créditos e avisos

**Ver:** `Final`, `Creditos`, `Avisos`

**O que existe hoje:** "Bueiro desentupido!", com o antes e depois e os botões abaixo da dobra em 1280 × 720.

**Depende de:** 130.

**Alterar:** `src/ui/screens/{result,credits,menu,loading}.ts` (achar o nome certo dos créditos), `src/render/before-after.ts`, `src/ui/hud/quality-notice.ts`, `src/app/flow.ts`, `src/ui/styles/screens.css`

**Como fazer:**
1. Resultado em tela cheia: o antes e depois **da praça da pessoa**, que já existe, e o rodo no lugar do risco. As fotos de `public/ui/` não são usadas aqui.
2. Embaixo, os números que o jogo já guarda: tempo, lixos, raros, montes, viagens, distância e melhorias. "novo recorde" só quando for.
3. Botões: Passear na praça, Nova faxina, Menu. Tudo cabe sem rolagem em 1280 × 720.
4. Créditos: nome do dono e do estúdio, ferramentas, fontes com a licença, sons e uso de IA. Conferir `art/LICENSES.md` e `public/audio/LICENSES.md`: o que pede crédito tem de aparecer.
5. **Um aviso só, com 6 textos** (`Avisos`): praça mudou, partida antiga, partida quebrada, não carregou, jogo pesado e sem placa de vídeo. O foco começa no botão amarelo.
6. Partida quebrada e antiga: a cópia de segurança continua igual ao lote 6.

**Precisa de você:** seu nome e o nome do estúdio para os créditos.

**Pronto quando:** os 6 avisos foram provocados de verdade ou pelo `?tela=`, e o resultado foi visto numa partida que acabou.

---

### Tópico 132 — Textos e conquistas

**O que existe hoje:** sobraram textos do jogo antigo. Quatro conquistas são de ferramentas que saíram.

**Depende de:** 131.

**Alterar:** `src/locales/pt-BR.ts`, `src/config/achievements.ts`, `src/sim/achievements.ts`, `src/platform/migrations.ts`, `docs/jogo.md`, `docs/tecnico.md`

**Como fazer:**
1. Conferir cada texto com `art/design/TEXTOS.md` e com a folha `HudTextos`. Listar o que ficou diferente e por quê.
2. As 4 conquistas de ferramenta viram: usar a vassoura, o rodo largo, a lavadora e a máquina gigante. Continuam 19.
3. Quem já tem uma antiga: na conversão, dar a nova se o nível de Tamanho já chegou nela. Ninguém perde conquista de lixo, área ou raros.
4. Jeito de escrever: verbo curto, sem "precisa", sem "bloqueado", até 5 palavras durante o jogo.
5. Apagar do arquivo de textos o que ninguém mais usa.
6. Atualizar as tabelas de telas e de opções do `docs/tecnico.md` e o nome no `docs/jogo.md`.

**Pronto quando:** não há texto sobrando nem faltando, e uma partida antiga abre com as conquistas certas.

---

### Tópico 133 — Teclado, controle e tamanhos

**O que existe hoje:** o controle foi escrito e nunca testado. A escala em 80% e 140% e a tecla H nunca foram vistas.

**Depende de:** 132.

**Alterar:** `src/input/*`, `src/config/gamepad.ts`, `src/ui/styles/*`, `src/ui/ui-root.ts`

**Como fazer:**
1. Todas as telas funcionam só com teclado e só com controle: setas ou direcional andam, Enter ou A confirma, Esc ou B volta. LB e RB trocam de aba.
2. O foco usa o mesmo visual do mouse: a lama sai. Sempre há um foco visível.
3. A tecla desenhada muda conforme o que a pessoa usou por último: `Clique` vira `RT`, `E` vira `X`. As teclas `1` a `4` somem no controle.
4. Fotos de todas as telas em 1280 × 720, 1280 × 800, 1600 × 900, 1920 × 1080, 2560 × 1440 e 2560 × 1080, com a conferência automática de corte que já existe.
5. Os cantos do jogo ficam presos aos cantos da tela. As telas centralizam, e o fundo cobre tudo.
6. Em 80%, 100%, 120% e 140%, a 1280 × 720. Acima de 120%:
   - a dica sobe para cima da mochila e das vagas
   - os achados descem para baixo do contador
   - as telas não passam de 100%: só a UI do jogo cresce
7. Tecla H esconde tudo e devolve tudo.

**Precisa de você:** 5 minutos com um controle, se tiver um.

**Pronto quando:** nada cortado nem sobreposto nos 6 tamanhos e nas 4 escalas. O que depender do controle físico fica como "falta ver".

---

### Tópico 134 — Fotos da praça de verdade e capas

**O que existe hoje:** as fotos do menu, da ajuda e das capas são do protótipo. A praça do jogo tem diferenças.

**Por que importa:** o menu tem de mostrar o jogo que a pessoa vai jogar. A capa também.

**Depende de:** 133.

**Alterar:** `scripts/momentos.ts`, `Makefile`, `public/ui/*`, `docs/loja/imagens/*`
**Criar:** `scripts/capas.ts`

**Como fazer:**
1. `make fotos-ui` tira, no nível Alto, sem UI e sem ferramenta na mão, as fotos de `public/ui/`, com o mesmo nome, tamanho e enquadramento das atuais:

| Arquivo | Foto |
|---|---|
| `menu-sujo` e `menu-limpo` | mesma câmera, com e sem lodo. **Têm de casar ponto a ponto** |
| `menu-pronto` | mesma câmera, praça pronta |
| `alto-sujo` e `alto-limpo` | do alto, mesma câmera |
| `capa-alta` | do alto de uma calçada, com uma faixa limpa |
| `ajuda-1` a `ajuda-4` | limpar, monte, caçamba, ralo |

2. WebP com até 200 KB cada. A pasta inteira continua abaixo de 1,5 MB.
3. Deixar espaço calmo à esquerda no menu, para as placas.
4. `make capas` abre as telas `Capa*` de `art/design/telas/` com as fotos novas e salva em `docs/loja/imagens/`, nos mesmos nomes e tamanhos. A faixa da biblioteca sai em 3840 de largura.
5. Trocar também a cópia em `art/design/telas/img/`, para o design não ficar velho.
6. Guardar as antigas até o sim do dono.

**Precisa de você:** escolher entre a foto nova e a antiga em cada uma.

**Pronto quando:** o menu limpa sem "pulo" entre as duas fotos, e as capas foram vistas em tamanho pequeno, com o nome legível.

---

### Tópico 135 — Interface leve e sobras

**O que existe hoje:** o jogo foi medido no lote 6. A interface nova tem mais imagem e mais contorno.

**Depende de:** 134.

**Alterar:** `src/ui/**`, `scripts/medir.ts`, e as listas de `relatorios/sobras-lote-6.md` e `getRareSheet`

**Regras, desde o 121:**
- Mudar só o texto que mudou (`textContent`), e só quando mudou. Nunca remontar o HTML da UI durante o jogo.
- Mover com `transform` e `opacity`. Nunca com `left`, `top` ou `width` animados por quadro. A barra pode mudar a largura até 10 vezes por segundo.
- Nada de `backdrop-filter`, nem sombra desfocada em cima do jogo.
- Não ler tamanho de elemento dentro do ciclo do jogo.
- Escondeu a tela? Tira do caminho com `display: none`.

**Como fazer:**
1. `make medir` com e sem a UI (tecla H), nos 3 níveis. Limpando, com o número caindo.
2. Medir o menu: com o 3D parado, a placa de vídeo tem de ficar quase livre.
3. Abrir, sair para o menu e abrir de novo, 50 vezes. Memória e número de elementos não crescem.
4. Fechar o que o lote 6 deixou: níveis Leve e Alto depois da troca do carregamento, pior quadro no desabamento e custo da praça viva.
5. Apagar o CSS, os textos e os arquivos da interface antiga. Listar antes.
6. As sobras do lote 6 em `public/`: **só com o sim do dono**.

**Pronto quando:** a UI custa até 0,3 ms por quadro no Normal, e a tabela está em `relatorios/desempenho-lote-7.md`.

---

### Tópico 136 — Conferir tudo e decidir (portão)

**O que precisa acontecer:** a comparação final com o design e a partida que ficou devendo nos tópicos 108 e 116.

**Depende de:** 135.

**Criar:** `docs/progresso/relatorios/teste-lote-7.md`

**Como fazer:**
1. `make comparar` com todas as telas. Escrever cada diferença que sobrou e o motivo.
2. Partida nova, do ícone até o resultado, sem atalho nenhum. Outra continuada de um arquivo antigo.
3. O dono joga do começo ao fim e olha o que o lote 6 deixou para ver e ouvir (tabela no começo).
4. Cinco pessoas jogam 20 minutos, sem explicação, com o roteiro de `teste-lote-6.md` e mais três perguntas:
   - Sem apertar nada: o que cada coisa da tela quer dizer?
   - Você soube quando dava para comprar?
   - Pelo nome e pelo ícone, que jogo você esperava?
5. Corrigir só o que 2 ou mais pessoas disserem.

**Continuar se:** 4 das 5 compram uma melhoria sem ajuda, e vale a regra do 116 para o resto.

**Pronto quando:** a decisão está escrita: seguir para `lancamento.md`, ajustar ou parar.

## Fora deste lote

- Página na Steam, instalador, conquistas da Steam, nuvem e registro de marca. Estão no `lancamento.md`.
- Inglês e espanhol. Os nomes nesses idiomas são só sugestão.
- Toque na tela e ícones do Android.
- Regras, preços e ritmo.
- Música nova.
