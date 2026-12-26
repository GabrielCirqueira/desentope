# Roadmap — Lote 5: a praça imunda

> O histórico concluído vive em `docs/progresso/`. O lote 4 vai para `docs/roadmaps/lote-4.md`.
> Lançamento na Steam e no Android: `docs/roadmaps/lancamento.md`, pendente e sem data.
> Spec: [docs/jogo.md](../../referencia/jogo.md), [docs/tecnico.md](../../referencia/tecnico.md) e [docs/kit-modular.md](../../referencia/kit-modular.md) · regras: [CLAUDE.md](../../../CLAUDE.md)
> **Alvo: `art/prototipo-lodo/`.** É a praça coberta de lodo, já funcionando. Leia o `LEIA.md` de lá antes do tópico 81.

**Numeração:** tópicos 81–100.

**Meta do lote:** a pessoa abre o jogo, pensa "vou ter que limpar isso TUDO?", segura o botão e vê a primeira faixa limpa em 1 segundo.

**De onde veio:** o dono viu vídeos de 3 jogos do mesmo tipo e pediu três coisas:

1. Olhar e sentir que está tudo sujo.
2. Ver a mudança desde a primeira ação.
3. Ficar mais fácil de entender.

E antes disso, uma quarta: **não travar em PC mediano.**

**Portões:** o dono joga e aprova depois do **88** (primeiros 30 segundos) e do **95** (jogo inteiro novo). Sem o sim, não siga.

## O jogo em uma frase

> **Segure o botão, ande e limpe a praça inteira.**

| | Antes | Agora |
|---|---|---|
| Ação principal | catar peça por peça | passar a ferramenta no chão |
| Sujeira | lixo espalhado num lugar já bonito | lodo cobrindo tudo, com lixo em cima |
| Contador | "Faltam 10.000" | "Sujeira restante: 1.000.000" |
| Ações | 6, em 2 botões | 3, em 1 botão |
| Mochila cheia | para tudo | só para o lixo. O lodo continua |
| Vender | ir até a caçamba e apertar E | passar perto da caçamba |
| Melhorias | 6 | 4, e todas aparecem na tela |
| Áreas | travadas por Força | todas abertas. A mais grossa só demora mais |
| Desenho | pesado no Alto | leve em todos os níveis |

**Não muda:** a praça alagada, as 8 áreas, os 10.000 lixos, os montes, os raros, a água que baixa, o final no bueiro, os modelos, os sons, os ícones e o movimento.

## O que os vídeos mostraram

| Nos outros jogos | O que aprendemos | Tópico |
|---|---|---|
| Esfregão enorme abre uma faixa brilhando no barro | Cada passo muda a imagem | 84 a 86 |
| "Sujeira restante" caindo uns 2 mil por segundo | Número grande que não para | 87 |
| Estádio com 0,005% no placar | O tamanho do trabalho vira graça | 87 e 88 |
| Começa com um fósforo | Ferramenta ridícula no começo faz a melhoria valer | 86 e 91 |
| "+10% de chama": "tô vendo diferença nenhuma" | Melhoria que não aparece decepciona | 91 |
| Tudo explicado em uma frase | Uma ação só | 89 |
| Reclamação de pouco conteúdo e repetição | Os montes, os grandes e a água são a nossa variedade | 92 e 93 |

## O que já foi medido no protótipo

Mesma cena, 1280 × 720, placa simulada por processador. **Serve para comparar uma com a outra, não para prever quadros por segundo.**

| Versão | Tempo por quadro | Triângulos | Chamadas |
|---|---|---|---|
| Alto do lote 4 | 1.759 ms | 1,55 milhão | 209 |
| Leve, sem lodo | 269 ms | 123 mil | 54 |
| **Leve, com lodo** | **353 ms** | 118 mil | 57 |

Falta o número da placa Intel do dono. Ele sai do tópico 81.

## Regras do lote

1. Faça **um tópico por vez**, na ordem. Confira antes o campo "Depende de".
2. Mexa **só nos arquivos listados**. Precisou de outro? Pare, explique e peça aprovação. Textos em `locales/`, documentos e o registro do próprio tópico são sempre permitidos.
3. Os nomes de arquivo vêm do registro de progresso. Se mudou, use o atual e anote.
4. "Não entra aqui" é uma barreira. Ideia nova vai para o fim da resposta, sem fazer.
5. **Abra o jogo em todo tópico.** `make fotos` antes e depois. Não vale "Concluído" sem foto.
6. **Meça na placa Intel do dono em todo tópico que muda imagem:** quadros, 1% piores, triângulos e chamadas, em 1600 × 900, andando 30 s pela mesma rota. Anote placa e nível.
7. **Piorou mais de 1 ms por quadro? Pare e peça o sim do dono.**
8. Não mexa em driver, no sistema nem nas configurações do computador.
9. O protótipo é a referência de resultado, não código para colar. Passe para TypeScript, com os números em `src/config/`, seguindo o `CLAUDE.md`.
10. Continua sem testes unitários novos, por decisão do dono. Use script descartável e o robô.
11. Não deu para ver, ouvir ou jogar? Escreva em **Pendente**. Não apresente como feito.
12. Ao terminar: `make check`, marcar o checklist, `make progresso`, preencher `docs/progresso/PROGRESSO_ROADMAP_5.md` e `make progresso-check`.

## O que fazer com o lote 4

Tópico já concluído continua concluído. Para os que faltam:

| Lote 4 | Destino |
|---|---|
| 61, 62 | Valem como estão. Se faltarem, fazer antes do 82 |
| 63, 64, 65, 66 | Substituídos por 82 e 83 |
| 67 Cenário cheio | Vale, usando modelos leves e dentro da meta do 83. Fazer depois do 88 |
| 68 Correr e pular, 69 Câmera, 70 Atalhos | Valem. Se faltarem, fazer depois do 88 e antes do 89 |
| 71 Primeiros dois minutos | Substituído por 88 |
| 72 Sem "não pode" | Substituído por 93 |
| 73 Vender e comprar | Substituído por 90 e 91 |
| 74 Impacto | Substituído por 86, 92 e 93 |
| 75 Área limpa | Substituído por 95 |
| 76 Interface | Substituído por 94 |
| 77 Sons, 78 Ambiente | Juntos no 96, com o mesmo conteúdo |
| 79 Ritmo e limpeza | Substituído por 98 e 99 |
| 80 Jogar e decidir | Substituído por 100 |

## Índice

| # | Tópico | Área principal |
|---|---|---|
| | **A. Rodar liso** | |
| 81 | Medir na placa Intel e guardar o ponto de volta | `docs/`, `scripts/` |
| 82 | Luz gravada e material leve | `art/`, `render/` |
| 83 | Céu, água, sombra e níveis leves | `render/`, `config/` |
| | **B. Tudo sujo, e muda na primeira ação** | |
| 84 | Lodo nas regras | `sim/`, `config/` |
| 85 | Lodo cobrindo a praça | `render/` |
| 86 | Segurar e andar | `sim/`, `render/`, `input/` |
| 87 | Contador de 1.000.000 e placar | `sim/`, `ui/`, `render/` |
| 88 | Os primeiros 30 segundos (portão) | `app/`, `ui/`, `render/` |
| | **C. Fácil de entender** | |
| 89 | Três ações, um botão | `sim/`, `input/` |
| 90 | Lixo solto e venda no caminho | `sim/` |
| 91 | Quatro melhorias que aparecem | `config/`, `sim/`, `ui/`, `render/` |
| 92 | Montes que desabam | `sim/`, `render/` |
| 93 | Áreas abertas, ralo e água | `sim/`, `config/`, `render/` |
| 94 | Tela limpa | `ui/` |
| 95 | A praça volta à vida (portão) | `render/`, `sim/` |
| | **D. Fechar** | |
| 96 | Sons e ambiente | `audio/`, `render/` |
| 97 | Ferramentas novas em 3D | `public/models/`, `render/` |
| 98 | Ritmo | `config/`, `tests/bot/` |
| 99 | Desempenho, salvamento e limpeza | todas |
| 100 | Jogar e decidir | todas |

## Checklist

- [x] **81. Medir na placa Intel e guardar o ponto de volta**
- [x] **82. Luz gravada e material leve**
- [x] **83. Céu, água, sombra e níveis leves**
- [x] **84. Lodo nas regras**
- [x] **85. Lodo cobrindo a praça**
- [x] **86. Segurar e andar**
- [x] **87. Contador de 1.000.000 e placar**
- [x] **88. Os primeiros 30 segundos**
- [x] **89. Três ações, um botão**
- [x] **90. Lixo solto e venda no caminho**
- [x] **91. Quatro melhorias que aparecem**
- [x] **92. Montes que desabam**
- [x] **93. Áreas abertas, ralo e água**
- [x] **94. Tela limpa**
- [x] **95. A praça volta à vida**
- [x] **96. Sons e ambiente**
- [ ] **97. Ferramentas novas em 3D**
- [x] **98. Ritmo**
- [x] **99. Desempenho, salvamento e limpeza**
- [ ] **100. Jogar e decidir**

## Detalhamento

### Tópico 81 — Medir na placa Intel e guardar o ponto de volta

**O que existe hoje:** no Linux do dono, na Intel integrada, o jogo fez 18 quadros no Alto, 18 no Médio, 44 no Baixo e 49 no Mínimo.

**Por que importa:** o Alto foi definido sem medir em placa fraca. Não pode acontecer de novo.

**O que precisa acontecer:** saber quanto a versão leve faz na placa do dono **antes** de reescrever o desenho.

**Depende de:** nada.

**Criar:** `scripts/medir.ts` e `make medir`: rota fixa de 30 s, tabela por nível em `docs/progresso/relatorios/desempenho-lote-5.md`

**Como fazer:**
1. Mostrar mudança solta no git e fazer commit do que já funciona. Criar a tag `antes-do-lote-5`.
2. Rodar `make medir` nos 4 níveis e guardar.
3. Descobrir por que o Médio dá o mesmo que o Alto. Escrever a causa.
4. Abrir `art/prototipo-lodo/www/` com um servidor local e pedir ao dono para apertar **M** e colar o resultado.
5. Jogo novo na Intel integrada começa no Baixo até o 83 ficar pronto.

**Precisa de você:** apertar M no protótipo, em tela cheia, e colar o texto.

**Não entra aqui:** mudar o desenho do jogo.

**Pronto quando:** a tabela existe. **Se a versão leve fizer menos de 60 na Intel, pare:** o dono leva o resultado de volta e o protótipo emagrece antes do 82.

---

### Tópico 82 — Luz gravada e material leve

**O que existe hoje:** luz, sombra de contato e ruído do piso são recalculados em cada ponto da tela, em todo quadro.

**Por que importa:** é a maior parte do custo, e o resultado é sempre o mesmo, porque a praça não se mexe.

**O que precisa acontecer:** a luz do cenário é calculada uma vez, fora do jogo, e o jogo só lê.

**Depende de:** 81.

**Criar:** `art/bake.py` (a partir de `art/prototipo-lodo/bake.py`), `make luz`, `public/baked/`, `src/render/lean-material.ts`

**Modificar:** `src/render/{scene,lights,layout-view,targets-view}.ts`, `src/config/look.ts`, `Makefile`, `docs/tecnico.md`

**Referência:** `REFORMA.md`, e `VS` e `FS` em `src/fast.js` do protótipo

**Como fazer:**
1. Adaptar o `bake.py` ao mapa atual, `src/config/layouts/plaza-base.json`. Ele grava a sombra de contato nos vértices e num mapa do chão de 512 × 512. Leva cerca de 10 s e precisa de `embreex`, `scipy` e `numpy`.
2. Juntar o cenário em blocos de 14 m, com modelos leves.
3. Um material só: luz no vértice; no ponto da tela, só sombra, cor e detalhe.
4. Piso e parede: uma imagem de 512 × 512 feita na abertura, no lugar de ruído calculado.
5. Avisar no `make check` quando o mapa mudou e a luz não foi regravada.
6. O protótipo mostra o vidro opaco. Manter assim.

**Não entra aqui:** água, céu, efeitos.

**Conferência:** as 8 fotos contra `art/prototipo-lodo/fotos/7-tudo.jpg`, e `make medir`.

**Pronto quando:** a cor e a sombra batem com o protótipo e o tempo por quadro caiu na Intel.

---

### Tópico 83 — Céu, água, sombra e níveis leves

**O que existe hoje:** céu calculado por ponto, reflexo com a praça toda em cada quadro e 3 ou mais passadas de tela inteira.

**Por que importa:** é a outra metade do peso.

**O que precisa acontecer:** todos os níveis têm a mesma cara. Mudam só a nitidez e a distância.

**Depende de:** 82.

**Modificar:** `src/render/{sky,water-view,renderer,adaptive-resolution}.ts`, `src/config/{quality,look}.ts`, `src/ui/screens/options.ts`

**Referência:** `cube`, `bakeShadow`, `reflect` e `cull` em `fast.js`

**Como fazer:**
1. Céu: vira imagem de cubo na abertura e é desenhado por último.
2. Sombra: desenhada na abertura e refeita só quando algo grande sai. Uma leitura com filtro da placa.
3. Reflexo: 640 × 320, quadro sim, quadro não, só com cenário, montes e grandes.
4. Tom, cor e contraste saem no próprio material. **Apagar composição, sombra de contato de tela e brilho.**
5. Suavização nativa.
6. Três níveis:

| | Leve | Normal | Alto |
|---|---|---|---|
| Resolução | 70 a 85% | até 100%, desce sozinha para segurar 60 | 100%, até 1,5 em tela densa |
| Reflexo | 384, a cada 3 quadros | 640, a cada 2 | 1024, todo quadro |
| Sombra | 1024 | 2048 | 4096 |
| Modelo normal até | 5 m | 9 m | 25 m |
| Suavização | 2 ou nenhuma | 4 | 4 |

7. **Nenhum nível esconde objeto.** Longe, troca pelo modelo leve.
8. Todo mundo começa no Normal. Só placa simulada por processador começa no Leve.
9. Apagar os materiais e efeitos antigos no mesmo tópico.

**Metas:**

| Placa | Nível | Quadros |
|---|---|---|
| Intel integrada, 1600 × 900 | Normal | 60, com 1% piores acima de 45 |
| Sem placa | Leve | 30 |
| Normal, por quadro | — | até 300 mil triângulos e 120 chamadas, somando o reflexo |

**Não entra aqui:** lodo.

**Pronto quando:** a meta da Intel está batida e a busca por `EffectComposer` não acha nada.

---

### Tópico 84 — Lodo nas regras

**O que existe hoje:** a sujeira de chão são 58 manchas soltas. O resto do piso já começa limpo.

**Por que importa:** é a peça que faltava. Sem ela, a praça parece arrumada com lixo em cima.

**O que precisa acontecer:** as regras sabem, em cada ponto de 10 cm da praça, quanto lodo existe.

**Depende de:** 83.

**Criar:** `src/sim/sludge.ts`, `src/config/sludge.ts`

**Modificar:** `src/sim/{state,use}.ts`, `src/platform/` (salvamento), `art/layout.py`

**Referência:** `src/lodo.js`

**Como fazer:**
1. Grade de 512 × 512 em `Uint8Array`, cobrindo 52 × 52 m. 255 é sujo e 0 é limpo.
2. `wipe(estado, de, até, largura, força)` apaga em linha, do ponto anterior ao atual, para não deixar buraco em movimento rápido. Devolve quanto saiu e de qual área.
3. **O que não dá para alcançar não conta:** dentro de prédio, de canteiro alto e fora do limite. Calcular no `layout.py` com o mesmo mapa de colisão do jogador e gravar pronto.
4. Embaixo de monte, objeto grande e mancha, o lodo fica protegido até aquilo sair.
5. As manchas atuais continuam, como lodo grosso.
6. Espessura por área em `sludge.ts`. Força abaixo da espessura limpa aos poucos: a faixa clareia em 2 ou 3 passadas.
7. **Sem caça ao último pontinho:** quando uma área chega a 97% de lodo limpo, o resto sai sozinho.
8. Salvamento: 8 níveis por ponto, comprimido por repetição. Meta de até 60 KB. Partida antiga abre com a praça toda suja, dinheiro e melhorias convertidos conforme o 91, e um aviso.

**Não entra aqui:** desenho, ferramenta, preço.

**Conferência:** script que passa por toda a área alcançável e termina com 0, e outro que salva e abre no meio.

**Pronto quando:** `wipe` com a maior largura leva menos de 0,3 ms, e andar por tudo zera a grade.

---

### Tópico 85 — Lodo cobrindo a praça

**O que existe hoje:** piso limpo, prédios coloridos e água transparente logo na abertura.

**Por que importa:** é a imagem que faz a pessoa pensar "vou ter que ajeitar tudo".

**O que precisa acontecer:** no começo, nada escapa: calçada, água, bancos, canteiros, pé das paredes e fachadas. E cada pedaço volta à cor quando é limpo.

**Depende de:** 84.

**Criar:** `src/render/sludge-view.ts`

**Modificar:** `src/render/{surface-material,water-view}.ts`, `src/config/look.ts`

**Referência:** `LODO_GLSL` e `grime` em `fast.js`, e as fotos 1 a 7

**Como fazer:**
1. A grade vira uma imagem de 512 × 512. O material do chão e o da água leem a mesma imagem.
2. **Na parte alagada, o lodo é uma nata na superfície.** Limpou, aparece água clara com o piso no fundo.
3. **Na calçada, é barro.** Limpou, aparece a pedra clara.
4. **Tudo até 2 m de altura lê a mesma imagem** pela posição no chão. Limpar em volta do banco limpa o banco, sem regra extra.
5. Fachadas: escorrido escuro que diminui com o total limpo da praça.
6. Borda irregular, com linha de espuma clara na água.
7. Quando a água baixar abaixo do piso, a mesma imagem passa a valer para o chão.
8. No máximo 2 leituras de imagem a mais por ponto. Sem ruído calculado. Só enviar a imagem para a placa em quadro que limpou algo.
9. O lixo não recebe lodo: ele precisa saltar aos olhos.

**Não entra aqui:** folhas, flores e luz voltando. É o 95.

**Conferência:** fotos com 0, 25, 50, 75 e 100% limpo, lado a lado.

**Pronto quando:** a foto de 0% e a de 100% parecem lugares diferentes, e o custo ficou abaixo de 1 ms na Intel.

---

### Tópico 86 — Segurar e andar

**O que existe hoje:** mão pequena no canto e um clique por lixo.

**Por que importa:** é o gesto que a pessoa vai repetir o jogo inteiro. Tem que ser bom em 1 segundo.

**O que precisa acontecer:** segurar o botão e andar abre uma faixa limpa do tamanho exato da ferramenta.

**Depende de:** 85.

**Criar:** `src/render/tools/floor-tool.ts`, `src/config/floor-tools.ts`

**Modificar:** `src/sim/{use,aim-target}.ts`, `src/input/*`, `src/render/{particles,camera-rig}.ts`, `src/config/feel.ts`

**Referência:** `scrub` em `main.js` do protótipo

**Como fazer:**
1. A ferramenta aparece **inteira, no meio da tela, encostada no chão**. O cabo vai até o canto inferior direito.
2. A cabeça fica de 1,3 a 2,6 m à frente e acompanha a altura do olhar. Mirou no horizonte, continua limpando à frente. Nunca exigir mira no chão.
3. Resposta no mesmo quadro do clique.
4. Escova e vassoura esfregam de um lado para o outro. Rodo e máquina empurram reto.
5. Respingos marrons à frente e gotas claras atrás, no máximo 160.
6. Faixa recém-limpa brilha molhada por 1,5 s.
7. Correr com a ferramenta vale. Não reduz a largura.
8. Opção "segurar" ou "ligar e desligar", para não cansar a mão.
9. Até o 97, usar formas simples iguais às do protótipo.

**Precisa de você:** limpar por 2 minutos, só com a escova, e dizer se é gostoso.

**Não entra aqui:** montes, venda, preço.

**Pronto quando:** do clique até a primeira faixa visível passa menos de 0,1 s, e não sobra risca sujo entre dois quadros correndo.

---

### Tópico 87 — Contador de 1.000.000 e placar

**O que existe hoje:** "Faltam 10.000", caindo de 1 em 1.

**Por que importa:** o tamanho do número conta a história sozinho, e vê-lo cair é o prêmio constante.

**O que precisa acontecer:** um número só, enorme, que cai enquanto a pessoa limpa.

**Depende de:** 86.

**Criar:** `src/render/scoreboard.ts`

**Modificar:** `src/sim/state.ts`, `src/config/sludge.ts`, `src/ui/hud/counter.ts`, `src/locales/pt-BR.ts`, `docs/jogo.md`

**Como fazer:**
1. **Sujeira restante = 1.000.000.** Lodo vale 600.000, dividido pela área alcançável. Lixo vale 400.000: 40 por peça, sobre os mesmos 10.000.
2. Soma exata: com tudo limpo dá 0, sem sobra de arredondamento.
3. No alto da tela, no centro, com números de largura fixa para não tremer. Cai de forma contínua, em até 0,3 s.
4. Queda grande de uma vez, como um monte, mostra "−1.600" embaixo por 1 s.
5. **Placar no alto do prédio do norte:** "PRAÇA LIMPA 0,3%", com uma casa decimal. Visível da praça toda. Redesenhar só quando o texto muda.
6. Conquistas de 100, 1.000, 5.000 e 10.000 lixos continuam valendo para o lixo.

**Não entra aqui:** resto da interface.

**Pronto quando:** o robô termina com 0 exato, e 10 s de limpeza com a escova tiram pelo menos 3.000.

---

### Tópico 88 — Os primeiros 30 segundos (portão)

**O que existe hoje:** a partida começa num canto, sem mostrar o tamanho do trabalho.

**Por que importa:** é o que aparece no vídeo, na página da loja e nos 2 minutos em que a pessoa decide pedir reembolso.

**O que precisa acontecer:**

| Tempo | O que acontece |
|---|---|
| 0 a 4 s | câmera do alto: praça inteira marrom, contador subindo de 0 a 1.000.000 |
| 4 a 6 s | a câmera desce até os olhos do personagem, com a escovinha na mão |
| 6 s | uma linha só: **"Segure e ande"** |
| 7 s | primeira faixa limpa |
| 25 s | primeira melhoria |
| 45 s | primeira ferramenta mais larga |

**Depende de:** 87.

**Modificar:** `src/app/flow.ts`, `src/sim/{state,hints}.ts`, `src/config/placement.ts`, `src/render/camera-rig.ts`, `src/ui/screens/menu.ts`, `src/ui/hud/hints.ts`

**Como fazer:**
1. O menu é a praça suja ao vivo. "Jogar" não corta para preto. Qualquer tecla pula o voo.
2. Partida começa na calçada do sul, de frente para o centro, com caçamba e loja à vista.
3. Os primeiros 10 m à frente não têm monte nem objeto grande.
4. A escova tem 55 cm. Pequena o bastante para ter graça, grande o bastante para a faixa aparecer.
5. Uma dica por vez, com ícone, sem parar o jogo: "Segure e ande", "Compre: Tamanho", "Puxe o monte", "Passe na caçamba". Cada uma some quando a pessoa faz.
6. Nenhuma janela de texto.

**Precisa de você:** **portão.** Jogar 10 minutos e chamar alguém que nunca viu o jogo. Não explique nada. Anote quanto tempo levou para ela limpar e o que ela falou ao ver a praça.

**Não entra aqui:** tutorial, história.

**Pronto quando:** a pessoa de fora começa a limpar em até 10 s sem ajuda, e o dono aprova.

---

### Tópico 89 — Três ações, um botão

**O que existe hoje:** catar, varrer, tirar do monte, arrancar, lavar e desentupir, em dois botões do mouse.

**Por que importa:** seis nomes para aprender é muito para um jogo de limpar.

**O que precisa acontecer:** a pessoa só segura. O jogo sabe o que fazer pelo que está na frente.

**Depende de:** 88 aprovado, e 68 a 70 feitos.

| Ação | Quando | Junta |
|---|---|---|
| **Limpar** | chão, água, mancha | varrer, lavar e catar solto |
| **Puxar** | monte ou objeto grande na mira, a menos de 2,5 m | tirar do monte e arrancar |
| **Abrir** | ralo da área e bueiro final | desentupir |

**Modificar:** `src/sim/{use,aim-target,targets}.ts`, `src/config/targets.ts`, `src/input/*`, `src/ui/hud/target-label.ts`, `docs/jogo.md`

**Como fazer:**
1. Trocar de Limpar para Puxar em 0,15 s, sem soltar o botão. A ferramenta vai para as costas e a mão ou o gancho aparece.
2. Para não trocar sem querer, Puxar só começa com a mira no objeto por 0,12 s.
3. Terminou de puxar, volta a limpar sozinho.
4. Contorno claro no que dá para puxar. Texto de uma palavra.
5. Botão direito fica livre. Remover a dica dele de todas as telas.
6. **Apagar o código das ações antigas.** Nada de manter as duas formas.

**Não entra aqui:** mudar a resistência dos montes.

**Pronto quando:** dá para jogar 10 minutos com o botão esquerdo, WASD e nada mais além de E para comprar.

---

### Tópico 90 — Lixo solto e venda no caminho

**O que existe hoje:** um clique por peça solta. Mochila cheia manda a pessoa parar, andar e apertar E.

**Por que importa:** é o que mais interrompe.

**O que precisa acontecer:** passar por cima recolhe. Passar perto da caçamba vende.

**Depende de:** 89.

**Modificar:** `src/sim/{pick-up,selling,interactions}.ts`, `src/config/interactions.ts`, `src/render/{flying-pieces,pull-effects}.ts`, `src/ui/hud/compass-arrow.ts`, `art/layout.py`

**Como fazer:**
1. Peça solta tocada pela ferramenta voa para a mochila. Até 3 sons juntos.
2. **Mochila cheia:** o lixo é empurrado para a frente e forma um rolo pequeno, no máximo 12 peças. O lodo continua saindo e pagando.
3. Mochila começa com 20.
4. A menos de 2,5 m da borda da caçamba, vende sozinho: peças em arco, uma a cada 0,04 s, no máximo 0,8 s, sem parar a pessoa.
5. **Segunda caçamba** na calçada do norte.
6. Seta para a caçamba só com a mochila cheia por mais de 5 s.
7. Lodo e objeto grande pagam na hora. Só peça ocupa mochila.

**Não entra aqui:** venda à distância, ajudante automático.

**Pronto quando:** o robô passa menos de 10% do tempo indo vender.

---

### Tópico 91 — Quatro melhorias que aparecem

**O que existe hoje:** Força, Velocidade, Mochila, Preço, Botas e Alcance. Preço e Botas mal se percebem.

**Por que importa:** no vídeo do estádio, a pessoa comprou a primeira melhoria e disse que não viu diferença.

**O que precisa acontecer:** qualquer compra muda a tela em 1 segundo.

**Depende de:** 90.

| Melhoria | Níveis | Começa | Por nível | Preço inicial | Aumento | O que se vê |
|---|---|---|---|---|---|---|
| **Tamanho** | 9 | 0,55 m | +24% | $10 | ×2,55 | faixa mais larga |
| **Força** | 18 | 2 | +35% | $8 | ×1,86 | lodo grosso sai em menos passadas; monte cai mais rápido |
| **Velocidade** | 8 | andar 4,2 m/s | +4,5% ao andar, +9% ao puxar | $16 | ×2,75 | campo de visão abre, puxões mais rápidos |
| **Mochila** | 10 | 20 | +25% | $25 | ×1,85 | mochila maior na lateral da tela |

**Tamanho troca a ferramenta:**

| Nível | Ferramenta | Largura |
|---|---|---|
| 0 | Escovinha | 0,55 m |
| 1 a 2 | Vassoura | 0,68 a 0,85 m |
| 3 a 4 | Esfregão | 1,05 a 1,30 m |
| 5 a 6 | Rodo largo | 1,61 a 2,00 m |
| 7 a 8 | Lavadora de piso | 2,48 a 3,07 m |
| 9 | Máquina gigante | 3,81 m |

**Modificar:** `src/config/{upgrades,floor-tools}.ts`, `src/sim/upgrades.ts`, `src/ui/screens/shop.ts`, `src/ui/hud/next-upgrade.ts`, `src/render/tools/*`, `src/platform/` (conversão)

**Como fazer:**
1. **Comprar em qualquer lugar.** Com dinheiro, aparece "E: Tamanho $10" abaixo do contador. E abre 4 cartões por cima do jogo, sem pausar. Teclas 1 a 4 compram.
2. O cartão mostra antes e depois desenhado: duas faixas, com a nova maior.
3. Ao comprar Tamanho, a ferramenta cresce na mão em 0,4 s. Se trocou de tipo, a nova entra girando.
4. A banca da praça continua, e chegar nela abre os mesmos cartões. Ela guarda a coleção de raros.
5. Conversão da partida antiga: Alcance vira Tamanho, Força, Velocidade e Mochila ficam, e Preço e Botas são devolvidos em dinheiro.
6. A sucção vira a ação de puxar nos níveis altos de Força.

**Não entra aqui:** árvore de melhorias, drones, robôs.

**Pronto quando:** em vídeo sem som, uma pessoa de fora aponta o que mudou depois de cada uma das 4 compras.

---

### Tópico 92 — Montes que desabam

**O que existe hoje:** o monte vai murchando peça por peça.

**Por que importa:** é a pausa entre as passadas de lodo e o que os outros jogos não têm. Precisa ser o momento forte.

**O que precisa acontecer:** puxar faz o monte tremer, tombar e soltar uma leva. No fim ele desaba e descobre o lodo embaixo.

**Depende de:** 91.

**Modificar:** `src/sim/{targets,use}.ts`, `src/config/{targets,feel}.ts`, `src/render/{pile-feel,pull-effects,big-object-view,flying-pieces,camera-shake}.ts`

**Como fazer:**
1. Mesmas quantidades de peças. A resistência de cada peça fica em 24% da resistência da área.
2. Dividir cada monte em 4 quedas. A cada 25%, uma parte cai de lado, com barulho e onda na água.
3. No último quarto, desaba: as peças que sobraram ficam soltas e a pessoa **limpa passando por cima**.
4. Contador cai de uma vez, com o "−1.600" do 87.
5. Objeto grande: segura, inclina, água puxa, solta com tranco e voa para o caminhão. Conta como 25 peças.
6. Embaixo sobra uma marca de lodo com o formato do monte.
7. Pausa de 0,04 s na imagem só no desabamento e no arranque. Respeitar tremor em 0.
8. Pior quadro no desabamento: até 25 ms na Intel.

**Não entra aqui:** física de verdade.

**Precisa de você:** derrubar 5 montes diferentes e dizer qual ficou fraco.

**Pronto quando:** derrubar um monte da área 1 leva de 10 a 20 s e o dono quer derrubar outro.

---

### Tópico 93 — Áreas abertas, ralo e água

**O que existe hoje:** áreas pedem Força mínima e respondem "Precisa de Força".

**Por que importa:** a promessa é uma praça aberta.

**O que precisa acontecer:** tudo pode ser limpo desde o começo. O que está longe é só mais grosso e demora mais. E a água desce por mérito da pessoa.

**Depende de:** 92.

**Modificar:** `src/config/{areas,targets,sludge}.ts`, `src/sim/{areas,targets,use}.ts`, `src/render/{targets-view,water-view}.ts`, `src/ui/hud/area-bar.ts`, `docs/jogo.md`

| Área | Resistência |
|---|---|
| 1 Folhas | 8 |
| 2 Sacolas | 15 |
| 3 Garrafas | 27 |
| 4 Lama | 48 |
| 5 Madeira | 88 |
| 6 Pneus | 161 |
| 7 Metal | 294 |
| 8 Concreto | 535 |

**Como fazer:**
1. **Apagar a Força mínima** e todo texto de "precisa".
2. **Pagar pelo esforço, não pelo lugar:** o pagamento acompanha a resistência vencida, com bônus de 6% por área. Assim, correr para a área 8 com Força baixa rende quase igual e só demora. Isso fecha o atalho que a trava existia para evitar.
3. Lodo grosso mostra o que falta: clareia um pouco a cada passada. Nunca parece que não funciona.
4. A calçada na frente de cada área tem metade da resistência dela.
5. Terminou o lodo e os montes da área, o **ralo acende**. Segurar abre: grade gira, redemoinho de 4 s e a água da praça baixa à vista.
6. Oito áreas abertas liberam o bueiro central, como hoje.
7. Setas ou texto não dizem a ordem. A área mais fraca tem lodo mais claro, e isso basta.

**Não entra aqui:** mudar o final.

**Pronto quando:** com zero melhorias, dá para limpar um pedaço de cada área, e nenhum texto do jogo diz que algo não pode.

---

### Tópico 94 — Tela limpa

**O que existe hoje:** contador, área, dinheiro, mochila, próxima melhoria, mapa e dicas ao mesmo tempo.

**Por que importa:** a praça é a estrela, e a pessoa precisa entender em 5 segundos.

**O que precisa acontecer:** quatro coisas na tela, sempre no mesmo lugar.

**Depende de:** 93.

| Onde | O quê |
|---|---|
| Alto, centro | Sujeira restante, enorme |
| Alto, direita | Dinheiro e a próxima melhoria, com anel que enche |
| Embaixo, esquerda | Mochila |
| Embaixo, centro | Uma dica ou a ação, uma palavra |

**Modificar:** `src/ui/hud/*`, `src/ui/screens/*`, `src/ui/styles/*`, `src/ui/styles/icons.css`, `src/locales/pt-BR.ts`

**Referência:** `public/icons/3d/LEIA.md`

**Como fazer:**
1. O nome e a porcentagem da área aparecem por 2 s ao entrar nela e depois somem. No mapa ficam sempre.
2. Nada fixo entre 25% e 75% da largura e da altura, fora a mira.
3. Ícones 3D na loja, na coleção, no mapa e nas conquistas.
4. Trocar toda palavra "camada" por "área". Nenhuma frase com mais de 5 palavras durante o jogo.
5. Escala de 80 a 140%. Conferir em 1280 × 720, 1280 × 800 e 2560 × 1440.
6. Modo sem interface, numa tecla, para gravar vídeo.
7. Apagar telas, ícones e estilos que ficaram sem uso.

**Pronto quando:** uma pessoa de fora olha uma captura por 5 s e diz o que é o jogo e o que falta fazer.

---

### Tópico 95 — A praça volta à vida (portão)

**O que existe hoje:** área limpa mostra um aviso.

**Por que importa:** ver o lugar melhorar é o elogio mais comum nos jogos desse tipo.

**O que precisa acontecer:** a mudança acontece em 3 tamanhos.

**Depende de:** 94, e 67 feito.

| Quando | O que muda |
|---|---|
| **A cada passada** | piso claro ou água limpa, e o banco ao lado volta à cor |
| **A cada área** | em 3 s, uma onda sai do ralo: resto do lodo some, flores abrem, luminárias acendem e o marco da área liga |
| **A cada 25% do total** | muda a praça toda: fachadas mais claras, céu mais azul, pássaros, fonte |

**Criar:** `src/render/area-revival.ts`, `src/config/revival.ts`

**Modificar:** `src/render/{sludge-view,layout-view,sky,water-view}.ts`, `src/sim/areas.ts`, `src/ui/screens/{plaza-map,result}.ts`

**Como fazer:**
1. Não tirar o controle da pessoa durante a onda.
2. Céu: guardar 2 imagens, suja e limpa, e misturar. Não recalcular.
3. **Localizador:** 3 montes ou menos na área, feixe de luz em cada um.
4. Raros: som fraco a 4 m e brilho rápido. Ao fechar a área, dizer quantos dos 3 foram achados.
5. Guardar uma foto do começo, do mesmo ponto do alto. O final mostra as duas com um risco no meio que a pessoa arrasta.
6. O salvamento guarda só o estado. O visual sai dele ao abrir.

**Precisa de você:** **portão.** Jogar uma hora. Dizer em que minuto deu vontade de parar.

**Não entra aqui:** personagens, decorar a praça.

**Pronto quando:** as fotos de 0, 25, 50, 75 e 100% parecem 5 lugares, e o dono aprova.

---

### Tópico 96 — Sons e ambiente

**O que existe hoje:** 127 sons e 21 ambientes já escolhidos pelo dono, em `sfx-novos/` e `ambiente-novo/`, se o 77 e o 78 não foram feitos.

**Por que importa:** o som de esfregar vai tocar por mais de uma hora. Se cansar, a pessoa desliga.

**O que precisa acontecer:** cada ferramenta tem som próprio, e ele muda quando está limpando de verdade.

**Depende de:** 95.

**Modificar:** `src/config/sounds.ts`, `src/audio/*`, `src/render/ambient-life.ts`, `public/audio/`, `public/audio/LICENSES.md`

**Como fazer:**
1. Fazer o conteúdo dos tópicos 77 e 78 do lote 4, com estas trocas:

| Ferramenta | Som contínuo |
|---|---|
| Escovinha, esfregão | `esfregar_loop` |
| Vassoura | `vassoura_loop` |
| Rodo, lavadora, máquina | `jato_loop` |

2. Passando no limpo: volume a 35%. Passando no sujo: 100%. A pessoa ouve onde falta.
3. Tom varia até 4% com a velocidade. Entra em 0,06 s e sai em 0,2 s.
4. A cada 1% da praça, um som curto de prêmio, sem repetir o último.
5. O ambiente abafado do começo abre conforme o total limpo.
6. Listar o que faltar. O dono gera depois.

**Precisa de você:** 15 minutos com fone.

**Pronto quando:** 10 minutos seguidos com a mesma ferramenta não irritam.

---

### Tópico 97 — Ferramentas novas em 3D

**O que existe hoje:** só `broom` e `hose` servem. As outras são formas simples.

**Por que importa:** a ferramenta fica no meio da tela o jogo inteiro.

**O que precisa acontecer:** as 6 ferramentas do 91 com modelo próprio, no estilo dos outros.

**Depende de:** os arquivos chegarem. Pode ser feito em qualquer momento depois do 86.

**Precisa de você:** pedir no chat do Claude os modelos: `hand-brush`, `mop`, `squeegee`, `floor-scrubber`, `mega-scrubber` e `scoreboard`. São feitos fora daqui.

**Modificar:** `src/config/{models,floor-tools}.ts`, `src/render/tools/floor-tool.ts`, `src/render/scoreboard.ts`

**Como fazer:**
1. Origem no meio da borda que toca o chão. Largura do modelo igual à largura da faixa.
2. Entre dois níveis da mesma ferramenta, alargar só a cabeça.
3. Máquinas têm guidão em vez de cabo, e a câmera sobe 10 cm na gigante.
4. Limite de 3.000 triângulos cada.

**Pronto quando:** `make models` passa e nenhuma forma provisória sobrou.

---

### Tópico 98 — Ritmo

**O que existe hoje:** números saídos de uma simulação simples, em `art/prototipo-lodo/ritmo.py`. **Ninguém jogou com eles.**

**O que a simulação deu:**

| | Resultado |
|---|---|
| Duração | 95 min |
| Primeira compra | 25 s |
| Primeira ferramenta mais larga | 45 s |
| Área 1 pronta | 6 min |
| Maior espera entre compras | 6 min |
| Tempo limpando, puxando e vendendo | 41%, 52% e 7% |
| Fim de cada área | 6, 13, 20, 30, 42, 57, 75 e 95 min |

**Por que importa:** curto demais vira reclamação, comprido demais cansa.

**Depende de:** 93. Refazer depois do 95.

**Modificar:** `tests/bot/*`, `src/config/{upgrades,areas,targets,sludge,balance-goals}.ts`, `docs/jogo.md`

**Criar:** `docs/progresso/relatorios/ritmo-lote-5.md`

**Como fazer:**
1. Ensinar o robô a passar a ferramenta em faixas, puxar monte e vender no caminho.
2. Metas, em 3 rotas e 20 sementes, com 5% de folga:
   - partida entre 1h30 e 2h15
   - primeira compra em até 30 s e primeira ferramenta em até 60 s
   - nunca mais de 6 min sem comprar
   - depois dos 10 min, pelo menos 45 s entre compras
   - limpar entre 40 e 60% do tempo
   - venda até 10%
   - no máximo 3 min seguidos na mesma ação
3. **Se puxar passar de 55%, tire peças dos montes grandes e ponha mais lodo grosso.**
4. Rota "direto para a área 8" não pode terminar mais de 10% antes da rota normal.
5. Comparar com uma partida de verdade do dono, gravada pelo `__playLog`. Se diferir mais de 20%, corrigir o robô, não a partida.

**Pronto quando:** as metas batem no robô e na partida do dono.

---

### Tópico 99 — Desempenho, salvamento e limpeza

**O que existe hoje:** o jogo mudou por inteiro em cima do código antigo.

**O que precisa acontecer:** nada velho sobrando, nada travando.

**Depende de:** 96, 97 e 98.

**Criar:** nada além do relatório do 81, com a coluna final

**Como fazer:**
1. `make medir` nos 3 níveis: Intel do dono, sem placa e 1280 × 800. Metas do 83.
2. Pior momento: máquina gigante correndo, com um monte desabando ao lado.
3. Abertura em até 6 s. Carregar só o que a praça usa.
4. 3 horas de robô com memória estável. Outro jogo do gênero é criticado por travar depois de 20 minutos.
5. Fechar e abrir: no meio de uma passada, de um monte, do ralo e com 97% da praça.
6. Apagar `layers.ts`, ações antigas, efeitos antigos e modelos sem uso. Mostrar a lista antes.
7. Mover `art/prototipo/` antigo para fora, se ainda existir.
8. Atualizar `docs/jogo.md`, `docs/tecnico.md` e as metas do `CLAUDE.md`.

**Pronto quando:** as metas estão batidas na Intel com 1% piores acima de 45.

---

### Tópico 100 — Jogar e decidir

**O que precisa acontecer:** uma partida inteira do dono e 5 pessoas de fora, com respostas escritas.

**Depende de:** 99.

**Criar:** `docs/progresso/relatorios/teste-lote-5.md`

**Como fazer:**
1. Gravar o primeiro minuto de cada pessoa. Não explicar nada.
2. Perguntas:
   - O que você pensou ao ver a praça?
   - Em uma frase, que jogo é esse?
   - Limpar é gostoso, de 0 a 10?
   - Teve compra que não fez diferença?
   - Quando deu vontade de parar?
   - Compraria por US$ 5?
3. O dono faz um vídeo de 20 s do começo. É o teste de divulgação: dá para entender sem narração?
4. Corrigir só o que 2 ou mais pessoas disserem.

**Continuar se:** limpar tem média 7 ou mais, 4 das 5 começam sozinhas em até 10 s e 4 das 5 querem jogar mais.

**Ajustar se:** a média ficar entre 5 e 7. Refazer 86 e 92.

**Parar se:** a maioria larga antes dos 10 minutos.

**Pronto quando:** a decisão está escrita: seguir para `lancamento.md`, ajustar ou parar.

## Depois do lançamento

- **Modo Live:** o chat da transmissão suja ou ajuda a limpar. Existe público pagando por isso, mas é outro produto, para outra pessoa. Não preparar código para ele agora.
- Máquinas que limpam sozinhas.
- Versão ampliada da praça, `plaza-large`.
- Nome final: "10.000 lixos" não combina mais com o contador de 1.000.000. Decidir antes da página da Steam.
