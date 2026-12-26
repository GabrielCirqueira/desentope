# Roadmap — Lote 4: um jogo bonito e gostoso de jogar

> O histórico concluído vive em `docs/progresso/`. O lote 3 foi para `docs/roadmaps/lote-3.md`.
> Lançamento na Steam e no Android: `docs/roadmaps/lancamento.md`, pendente e sem data.
> Spec: [docs/jogo.md](../../referencia/jogo.md), [docs/tecnico.md](../../referencia/tecnico.md) e [docs/kit-modular.md](../../referencia/kit-modular.md) · regras: [CLAUDE.md](../../../CLAUDE.md)
> **Alvo visual e de movimento: `art/prototipo/`.** É uma praça que já funciona, com os modelos do jogo. Leia o `LEIA.md` de lá antes do tópico 61.

**Numeração:** tópicos 61–80.

**Meta do lote:** quem abre o jogo acha bonito em 5 segundos, entende o que fazer em 30 e quer continuar depois de 5 minutos.

**De onde veio:** o dono jogou a praça aberta em 23/12/2026 e não teve vontade de continuar. Isso responde o tópico 53: a decisão é **"muda"**. A praça aberta fica; a aparência, o movimento e o começo mudam.

**Portões:** o dono joga e aprova depois do **67** (aparência) e do **74** (movimento e jogo). Sem o sim, não siga.

## O que o vídeo e as capturas mostraram

Vídeo de 42 s e 2 capturas, `make dev`, RX 7600, 60 quadros por segundo.

| O que se vê | Causa | Certeza | Tópico |
|---|---|---|---|
| Sofá, guarda-roupa, caixas e montes surgem do nada | `targets-view.ts` esconde a mais de 12 m tudo o que está na água. A regra era para lixo pequeno afundado e vale para todos | Confirmada no vídeo e no registro do 46 | 62 |
| Bordas serrilhadas, imagem borrada, sem sombra | O jogo parece estar no nível Mínimo numa RX 7600: resolução interna menor que a tela, sem suavização e sem sombra | Provável. Confirmar no 61 | 61 |
| Tudo cinza e chapado | Céu de cor única, luz sem direção clara, sem sombra e sem reflexo | Confirmada: os mesmos modelos com outra luz ficam bonitos no protótipo | 63 a 66 |
| Piso parece um tabuleiro gigante | Placas de 4 m sem nenhum detalhe | Confirmada | 64 |
| Praça vazia | 63 dos 210 modelos não são usados: palmeira, canteiro, coreto, fonte, parquinho | Confirmada em `docs/modelos-3d.md` | 67 |
| 3 minutos de jogo, 3 lixos e $0 | 6 das 8 áreas dizem "Precisa de Força", até para lixo solto, desde o 57. A partida começa longe do lixo e nada aponta o caminho | Confirmada no vídeo e no registro | 71 e 72 |
| Preso na calçada | A borda é parede em volta de tudo, menos em 4 escadas e 2 rampas. Não existe pulo | Confirmada no registro do 43 | 68 |
| Vender é confuso | O ponto da caçamba fica só do lado da água | Confirmada no registro do 43 | 73 |
| Andar não tem peso | Sem balanço, sem aceleração sentida, mão grande e parada, 20% mais lento na água | Confirmada | 68 e 69 |

**Não é falta de otimização.** O jogo desenhava cerca de 200 mil triângulos em 74 chamadas a 60 quadros. Uma placa como a RX 7600 aguenta muito mais. Jogos grandes também trocam o que está longe por versões simples, mas **trocam, nunca apagam**. É isso que o 62 faz.

**O que mais atrapalhou:** os tópicos 51 a 60 foram feitos sem abrir o jogo. Neste lote, isso não vale.

## Como trabalhar em cada tópico

1. Faça **um tópico por vez**, na ordem. Confira antes o campo "Depende de".
2. Mexa **só nos arquivos listados**. Precisou de outro? Pare, explique e peça aprovação. Textos em `locales/`, documentos e o registro do próprio tópico são sempre permitidos.
3. **Confira se os arquivos citados existem com esse nome.** Os nomes vêm do registro de progresso. Se mudou, use o atual e anote.
4. "Não entra aqui" é uma barreira. Ideia nova vai para o fim da resposta, sem fazer.
5. **Abra o jogo em todo tópico.** Rode `make fotos` antes e depois, olhe as imagens e compare com `art/prototipo/fotos/`. Não vale "Concluído" sem foto.
6. Se a foto ficou pior ou igual, o tópico não acabou. Diga isso com clareza.
7. O protótipo é a referência de resultado, não código para colar. Passe para TypeScript, com os números em `src/config/`, seguindo o `CLAUDE.md`.
8. Meça desempenho **com o nome da placa e o nível de qualidade anotados**.
9. Continua sem testes unitários, por decisão do dono. Use script descartável para conferir regra e o robô para o ritmo.
10. Não deu para ver, ouvir ou jogar? Escreva em **Pendente**. Não apresente como feito.
11. Ao terminar: `make check`, marcar o checklist, `make progresso`, preencher `docs/progresso/PROGRESSO_ROADMAP_4.md` e `make progresso-check`.

## Pendências do lote 3

| Tópico | O que fazer com ele |
|---|---|
| 46, 49 | Montes de lama, pneus e metal: vieram agora no zip. Entram no 67 |
| 48 | Meta dos soltos sem parar de andar: refeita no 74 |
| 51, 52 | Cor do limo e do óleo, grade que gira, redemoinho e piso molhado: 74 |
| 53 | Decisão "muda". Registrar no 61 |
| 55, 56 | Brilho dos últimos alvos e pista dos raros: 75 |
| 57 | Regra dos soltos que mudou sem aprovação: volta atrás no 72 |
| 58 | Fechar e abrir no meio de cada atividade: conferir no 79 |
| 59 | Sons, som com posição, superfícies e detalhes de vida: 77 e 78 |
| 60 | Desempenho nos 4 níveis, `layers.ts` e carregamento de modelos antigos: 79 |

## Índice

| # | Tópico | Área principal |
|---|---|---|
| 61 | Nível de qualidade certo e fotos de conferência | `config/`, `render/`, `app/` |
| 62 | Nada mais some da tela | `render/` |
| 63 | Céu, sol e sombra | `render/`, `config/` |
| 64 | Piso, parede e vidro com detalhe | `render/` |
| 65 | Água com reflexo | `render/` |
| 66 | Acabamento da imagem e os 4 níveis | `render/`, `config/` |
| 67 | Cenário cheio | `art/`, `config/`, `render/` |
| 68 | Correr, pular, subir e deslizar | `sim/`, `input/` |
| 69 | Câmera e mão com peso | `render/` |
| 70 | Controles e atalhos | `input/`, `ui/` |
| 71 | Os primeiros dois minutos | `sim/`, `ui/`, `render/` |
| 72 | Praça sem "não pode" | `sim/`, `config/` |
| 73 | Vender e comprar sem atrito | `sim/`, `ui/` |
| 74 | Cada atividade com impacto | `render/`, `sim/` |
| 75 | Área limpa muda a praça | `render/`, `sim/`, `ui/` |
| 76 | Ícones novos e interface limpa | `ui/` |
| 77 | Sons novos | `audio/` |
| 78 | Ambiente vivo | `audio/`, `render/` |
| 79 | Ritmo, desempenho e limpeza | todas |
| 80 | Jogar e decidir | todas |

## Checklist

- [x] **61. Nível de qualidade certo e fotos de conferência**
- [x] **62. Nada mais some da tela**
- [x] **63. Céu, sol e sombra**
- [x] **64. Piso, parede e vidro com detalhe**
- [x] **65. Água com reflexo**
- [x] **66. Acabamento da imagem e os 4 níveis**
- [x] **67. Cenário cheio**
- [x] **68. Correr, pular, subir e deslizar**
- [x] **69. Câmera e mão com peso**
- [x] **70. Controles e atalhos**
- [x] **71. Os primeiros dois minutos**
- [x] **72. Praça sem "não pode"**
- [x] **73. Vender e comprar sem atrito**
- [ ] **74. Cada atividade com impacto**
- [x] **75. Área limpa muda a praça**
- [x] **76. Ícones novos e interface limpa**
- [ ] **77. Sons novos**
- [ ] **78. Ambiente vivo**
- [ ] **79. Ritmo, desempenho e limpeza**
- [ ] **80. Jogar e decidir**

## Detalhamento

### Tópico 61 — Nível de qualidade certo e fotos de conferência

**O que existe hoje:** 4 níveis de qualidade, escolha automática e resolução que se adapta (`adaptive-resolution.ts`). As capturas do dono têm cara de Mínima numa RX 7600.

**Por que importa:** todo o resto do lote é invisível se o jogo escolher o nível errado.

**O que precisa acontecer:** numa placa boa o jogo abre no Alto, em resolução cheia. E cada mudança visual passa a ter foto de antes e depois.

**Depende de:** nada.

**Criar:**
- `scripts/fotos.ts` e o comando `make fotos` — 8 vistas fixas em 1920 × 1080, salvas em `docs/progresso/fotos/<tópico>/`

**Modificar:**
- `src/config/quality.ts`, `src/render/adaptive-resolution.ts`, `src/render/scene.ts`
- onde a escolha automática é feita e onde as opções são salvas
- contador de desenvolvimento no canto: mostrar nível, resolução interna e placa
- `docs/jogo.md`, `docs/progresso/relatorios/teste-praca-aberta.md` — a decisão "muda"
- `Makefile`

**Como fazer:**
1. **Primeiro descobrir, depois mudar.** Imprimir nível salvo, nível em uso, resolução interna e placa no `make dev`. Hipótese mais forte: a opção ficou salva de quando o navegador usava vídeo por software. Outra: a resolução adaptativa caiu no carregamento e não subiu.
2. Escolha automática nova: ler o nome da placa. "Basic Render", "SwiftShader" ou "llvmpipe" vai para Mínima. As outras começam no Alto e passam por 3 s de medição **depois** de carregar, com a cena parada.
3. Guardar junto da opção se foi a pessoa ou o jogo quem escolheu, e qual era a placa. Placa mudou ou a regra mudou de versão: medir de novo. Escolha da pessoa nunca é trocada.
4. Resolução adaptativa: nunca abaixo de 85% no Alto e no Médio, e sempre tenta voltar a subir.
5. As 8 vistas: ponto de partida, dentro da água, de frente para os prédios, contra o sol, piso de perto, caçamba, centro e vista de cima. Mesma semente e mesma hora.
6. Tirar as fotos de "antes" agora. Elas são a comparação do lote inteiro.

**Precisa de você:** abrir o jogo e dizer qual nível e qual placa aparecem no canto.

**Não entra aqui:** mudar luz ou modelos.

**Conferência:** apagar as opções, abrir na RX 7600 e ver Alto. Abrir com `d3d11-warp` e ver Mínima.

**Pronto quando:** a causa está escrita no registro, e a borda dos prédios não tem mais pixels grandes.

---

### Tópico 62 — Nada mais some da tela

**O que existe hoje:** `targets-view.ts` esconde o que está na água a mais de 12 m e os soltos a mais de 30 m nos níveis baixos. A escolha entre modelo normal e leve já existe.

**Por que importa:** foi a primeira reclamação. Ver a praça inteira cheia de lixo é a promessa do jogo.

**O que precisa acontecer:** de qualquer ponto, em qualquer nível, os 563 alvos aparecem. Só muda o detalhe do que está longe.

**Depende de:** 61.

**Modificar:**
- `src/render/targets-view.ts`, `src/render/instance-pool.ts`
- `src/config/draw-distance.ts`, `src/config/quality.ts`
- `src/render/layer-assets.ts`, `src/render/model-loader.ts`

**Como fazer:**
1. Apagar as duas regras de sumir por distância. Continuam só "já foi limpo" e "fora da vista da câmera".
2. Três detalhes por distância: normal, leve e **bem leve** para montes e grandes. O bem leve pode sair de `art/make_light.py` com alvo de 15% dos triângulos do original.
3. Distância do normal: 8 m na Mínima, 14 na Baixa, 25 na Média, 40 no Alto. O bem leve entra a partir de 45 m na Mínima e na Baixa.
4. Troca sem susto: folga de 2 m entre ir e voltar e, no Médio e no Alto, passagem em 0,2 s por pontilhado.
5. Coisa afundada continua desenhada. Quem esconde é a cor da água, no 65.
6. O teste de "está na vista" usa a esfera do modelo com 1 m de sobra, para nada surgir na beira da tela.

**Não entra aqui:** aumentar a quantidade de lixo.

**Conferência:** gravar 30 s girando e atravessando a praça na Mínima e no Alto. Nenhum objeto aparece ou some.

**Pronto quando:** a foto do ponto de partida mostra lixo nas 8 áreas, nos 4 níveis.

---

### Tópico 63 — Céu, sol e sombra

> **Reforma do desenho (24/12/2026):** a iluminação física com ambiente e o céu calculado por pixel saem. A luz parada é gravada (`make luz`), a conta é feita no vértice e o céu vira uma imagem feita na abertura, desenhada por último.
> Regras e passos em `art/prototipo-leve/REFORMA.md`; medições em `docs/progresso/relatorios/reforma-leve.md`.

**O que existe hoje:** céu de cor única, luz geral forte e um sol fraco. `config/lighting.ts` e `config/weather.ts` têm 4 momentos conforme o progresso.

**Por que importa:** no protótipo, foi a mudança que mais transformou a praça.

**O que precisa acontecer:** céu azul com nuvens que andam, sol quente que desenha sombras no chão, e luz do céu nas partes escuras.

**Depende de:** 61.

**Criar:** `src/render/sky.ts` e `src/config/look.ts` (os números de `LOOK` do protótipo)

**Modificar:** `src/render/scene.ts`, `src/render/weather.ts`, `src/config/lighting.ts`, `src/config/weather.ts`

**Referência:** `createSky` e `addLights` em `art/prototipo/src/look.js`

**Como fazer:**
1. Cúpula do céu em shader: degradê de 3 cores, nuvens por ruído e brilho do sol. Sem imagem.
2. Iluminação do ambiente gerada do próprio céu (`PMREMGenerator`). Refazer só quando o clima muda de momento.
3. Sol a 34 graus, cor quente. A luz geral fica fraca: quem clareia a sombra é o céu.
4. Sombra de 4096 no Alto cobrindo a praça, 2048 no Médio e 1024 nos dois de baixo. Todos têm sombra. Cenário parado: refazer só quando algo grande muda.
5. No three.js atual, `PCFSoftShadowMap` não existe mais. Usar `PCFShadowMap`.
6. Névoa leve com a cor do horizonte, começando a 38 m.
7. Os 4 momentos do clima viram uma manhã depois da chuva, com o céu já azul, até um pôr do sol no final. **Nunca começar cinza:** a primeira impressão é essa.

**Não entra aqui:** chuva, noite.

**Conferência:** fotos dos 4 momentos. Procurar chiado de sombra no piso.

**Pronto quando:** poste, árvore e prédio têm sombra no chão, e a foto da partida fica no nível da `proposta-1.png`.

---

### Tópico 64 — Piso, parede e vidro com detalhe

> **Reforma do desenho (24/12/2026):** o mesmo detalhe de piso e parede passa a vir de uma imagem de 512 feita na abertura. Alto e Médio já usam o material difuso (melhoria 14).
> Regras e passos em `art/prototipo-leve/REFORMA.md`; medições em `docs/progresso/relatorios/reforma-leve.md`.

**O que existe hoje:** um material com paleta de cores lisas. O piso são placas de 4 m sem textura e todas as janelas têm o mesmo azul.

**Por que importa:** superfície lisa e enorme é o que mais dá cara de protótipo.

**O que precisa acontecer:** piso com placas de meio metro e manchas, parede com reboco e escorrido, janelas diferentes entre si e tudo molhado perto da água. Sem nenhuma textura nova.

**Depende de:** 63.

**Criar:** `src/render/surface-material.ts`

**Modificar:** `src/render/layout-view.ts`, `src/render/targets-view.ts`, `src/render/model-loader.ts`, `src/config/look.ts`

**Referência:** `createSurface` em `art/prototipo/src/look.js`

**Como fazer:**
1. Continuar com **um material só**, para não aumentar as chamadas de desenho. O número da cor na paleta vira um dado do vértice, calculado ao carregar. `art/palette.json` tem a lista.
2. Piso: placas com junta, tom sorteado por placa, mancha grande e grão fino. O detalhe some aos poucos entre 10 e 34 m, para não cintilar.
3. Parede: reboco leve, escorrido abaixo das janelas e tom diferente por prédio.
4. Janela: vidro escuro, claro ou com cortina, sorteado por posição. Uma em cada oito tem luz quente. Todas refletem o céu.
5. Folhagem: vento no vértice e luz atravessando contra o sol.
6. Molhado: tudo até 25 cm acima da água escurece e brilha. Segue a altura da água.
7. Na Mínima, ficam só placas e tom das janelas.

**Não entra aqui:** textura em imagem, modelos novos.

**Conferência:** foto do piso de perto e andar devagar olhando para longe, procurando cintilação.

**Pronto quando:** a foto do piso não parece mais um tabuleiro, e as chamadas de desenho não subiram.

---

### Tópico 65 — Água com reflexo

> **Reforma do desenho (24/12/2026):** o reflexo passa a ser pequeno, com material simples, só de cenário e montes, e não a cada quadro (tamanhos na tabela do 66).
> Regras e passos em `art/prototipo-leve/REFORMA.md`; medições em `docs/progresso/relatorios/reforma-leve.md`.

**O que existe hoje:** `water-view.ts` desenha um plano verde-acinzentado quase opaco.

**Por que importa:** a água cobre quase metade da tela no começo. Hoje ela é a parte mais feia; pode ser a mais bonita.

**O que precisa acontecer:** a água reflete prédios, céu e lixo, deixa ver o piso perto do pé, tem ondinha, brilho do sol e espuma na beirada.

**Depende de:** 63.

**Modificar:** `src/render/water-view.ts`, `src/render/scene.ts`, `src/config/look.ts`, `src/render/particles.ts`

**Referência:** `createWater` em `art/prototipo/src/look.js`

**Como fazer:**
1. Reflexo de verdade: desenhar a cena espelhada em meia resolução, no Médio e no Alto. A mão não entra no reflexo.
2. Nos dois níveis de baixo, refletir só as cores do céu, sem segundo desenho.
3. Olhando de cima vê o fundo; olhando de longe vê o reflexo.
4. A altura muda conforme a regra do 52. O corte do reflexo acompanha.
5. Anel de onda e respingo ao pisar, correr, cair e ao tirar algo da água.
6. Água acima de zero só dentro da área baixa. Com 5 cm ou menos vira poça com borda irregular.
7. Boiando: soltos leves sobem, descem e giram devagar.

**Não entra aqui:** simulação de fluido.

**Conferência:** fotos com a água em 45, 25 e 5 cm. Medir o custo do reflexo no Médio e no Alto.

**Pronto quando:** dá para reconhecer a fachada dos prédios no reflexo.

---

### Tópico 66 — Acabamento da imagem e os 4 níveis

> **Reforma do desenho (24/12/2026):** não há mais composição, brilho nem sombra de contato calculada na tela. A tabela e as metas abaixo são as da reforma e substituem as antigas.
> Regras e passos em `art/prototipo-leve/REFORMA.md`; medições em `docs/progresso/relatorios/reforma-leve.md`.

**O que existe hoje:** a imagem vai direto para a tela, sem suavização de borda nem tratamento de cor.

**Por que importa:** é o que separa "modelo 3D solto" de "jogo pronto".

**O que precisa acontecer:** bordas lisas, sombra de contato nos cantos, brilho leve nas luzes e cores vivas. E os 4 níveis redefinidos com tudo isso.

**Depende de:** 62, 63, 64 e 65.

**Criar:** `src/render/post.ts`

**Modificar:** `src/render/scene.ts`, `src/config/quality.ts`, `src/config/look.ts`, tela de opções de vídeo, `docs/tecnico.md`

**Referência:** `createPost` em `art/prototipo/src/look.js`

**Como fazer:**

Uma aparência só, e os níveis mudam pouco:

| | Leve | Normal | Alto |
|---|---|---|---|
| Resolução | 70 a 85% | até 100%, desce sozinha para segurar 60 | 100%, até 1,5 em tela densa |
| Reflexo | 384, a cada 3 quadros | 640, a cada 2 | 1024, todo quadro |
| Sombra | 1024 | 2048 | 4096 |
| Modelo normal até | 5 m | 9 m | 25 m |
| Suavização | 2 amostras ou nenhuma | 4 | 4 |

1. Ordem: cena, sombra de contato, brilho, tom e cor final. A cor final roda em todos os níveis.
2. A interface em HTML não passa por nada disso.
3. Trocar de nível na hora, sem reiniciar, exceto a pasta de modelos.
4. Opções avançadas: sombra, reflexo, sombra de contato, brilho e resolução, cada uma separada. Mais limite de quadros e sincronização vertical.
5. Metas: na Intel integrada a 1600 × 900, nível Normal, 60 quadros com 1% piores acima de 45. Sem placa, nível Leve, 30.
6. Teto por quadro no Normal, somando o reflexo: 300 mil triângulos e 120 chamadas.
7. Toda mudança visual é medida na Intel antes de entrar. Se passar de 1 ms por quadro, precisa do sim do dono.

**Precisa de você:** olhar o Alto e o Baixo lado a lado.

**Não entra aqui:** desfoque de movimento, granulado, distorção de cor.

**Conferência:** tabela com quadros, 1% piores, triângulos e chamadas dos 4 níveis, com o nome da placa.

**Pronto quando:** as 8 fotos no Alto estão no nível das do protótipo.

---

### Tópico 67 — Cenário cheio

**O que existe hoje:** 147 dos 210 modelos em uso. Faltavam 3 montes no zip do kit, por erro de quem gerou.

**Por que importa:** com a luz pronta, o que sobra é espaço vazio e repetição.

**O que precisa acontecer:** cada área tem um ponto que se reconhece de longe, as calçadas têm vida e o horizonte tem cidade.

**Depende de:** 66.

**Modificar:**
- `art/layout.py` e o `plaza-base.json` que ele gera
- `src/config/models.ts`, `scripts/check-models.ts` — 213 modelos
- `src/config/placement.ts` — montes certos em lama, pneus e metal
- `src/config/footprints.ts`, `src/render/layout-view.ts`

**Criar:** `src/render/skyline.ts` (ver `buildSkyline` no protótipo)

**Como fazer:**
1. Importar `piles/mud`, `piles/tires` e `piles/metal`, normal e leve. Trocar o `mixed` das áreas 4, 6 e 7.
2. Um marco por área, sempre com modelos que já existem:

| Área | Marco |
|---|---|
| Folhas | árvore grande com canteiro |
| Sacolas | banca |
| Garrafas | carrinho de pipoca e mesas do café |
| Lama | canteiro de flores e bancos |
| Madeira | deck com coreto |
| Pneus | carro e bicicletário |
| Metal | ponto de ônibus e orelhão |
| Concreto | fonte, desligada até a área ficar limpa |

3. Calçadas: palmeiras nos cantos, canteiros, postes baixos, mesas e placas. Nada a menos de 1,2 m do caminho.
4. Fachadas: não repetir o mesmo prédio lado a lado. Variar altura entre 2 e 4 andares.
5. Cidade ao longe: caixas com janelas na névoa, em uma chamada de desenho.
6. Tirar da linha de visão do ponto de partida o que esconde a praça, como a prateleira.
7. Conferir que os 563 alvos ainda cabem, com 500 sementes, e que nenhum fica dentro de enfeite.

**Precisa de você:** **portão.** Jogar 10 minutos e dizer se está bonito. Só depois do sim começa o 68.

**Não entra aqui:** aumentar o tamanho da praça.

**Conferência:** as 8 fotos, e uma volta completa sem achar dois lugares iguais.

**Pronto quando:** o dono aprova por escrito no registro.

---

### Tópico 68 — Correr, pular, subir e deslizar

**O que existe hoje:** anda a 3,4 m/s, corre a 5,4, 20% mais lento na água. Sem pulo. A borda da praça é parede.

**Por que importa:** é o que se faz o tempo todo. Se andar não é gostoso, nada é.

**O que precisa acontecer:** o personagem responde na hora, corre de verdade, pula, sobe na calçada sem procurar escada e desliza na água.

**Depende de:** 67.

**Modificar:**
- `src/config/player.ts`, `src/sim/player.ts`, `src/sim/ground.ts`, `src/sim/obstacles.ts`
- `src/config/footprints.ts` — tirar as paredes da borda, manter prédios e fim do mapa
- `src/sim/actions.ts`, `src/input/bindings.ts`, `input-state.ts`, `input-manager.ts`
- `tests/bot/bot.ts`, `tests/helpers/stand.ts`

**Referência:** `art/prototipo/src/player.js`

**Como fazer:**

| | Valor inicial |
|---|---|
| Andar, correr, agachar | 4,2, 6,8 e 2,2 m/s |
| Tempo para 90% da corrida | menos de 0,2 s |
| Parar | menos de 0,3 s |
| Pulo | 0,93 m de altura, gravidade 17 |
| Tolerância ao sair da borda | 0,12 s |
| Pulo apertado antes de cair | vale até 0,13 s |
| Degrau que sobe andando | até 0,75 m |
| Deslizar | 8,6 m/s por 0,65 s, cerca de 4 m |
| Lentidão na água | 8% |

1. Subir na calçada é automático: a altura muda e a câmera acompanha macio em 0,2 s.
2. Descer é andar para fora.
3. Pode ficar em cima de banco, caixa, carro e objeto grande. Nada prende.
4. Agachar correndo desliza. Deslizar por cima de soltos **cata os que couberem na mochila**.
5. Botas continuam multiplicando as velocidades. O teto é 9 m/s.
6. Passo fixo de 120 por segundo para movimento, com a imagem interpolada.
7. Nenhuma fresta: 20 percursos aleatórios de 20 mil passos sem sair do mapa nem cair.

**Não entra aqui:** escalar prédio, nadar, dano de queda.

**Conferência:** o script dos percursos e uma volta na praça sem parar em nenhuma borda.

**Pronto quando:** dá para ir da calçada ao centro e voltar, correndo e pulando, sem encostar em parede invisível.

---

### Tópico 69 — Câmera e mão com peso

**O que existe hoje:** balanço desligado por padrão, campo de visão +4 ao correr. A mão ocupa um quarto da tela e quase não se mexe.

**Por que importa:** em primeira pessoa, sensação de movimento é câmera e mão.

**O que precisa acontecer:** cada passo, pulo e queda é sentido, sem enjoar.

**Depende de:** 68.

**Modificar:** `src/render/player-feel.ts`, `src/render/camera-rig.ts`, `src/render/tool-view.ts`, `src/render/hand-tool.ts`, `src/config/feel.ts`, `src/config/tool-feel.ts`, opções

**Referência:** `p.camera` em `player.js` e o trecho da mão em `main.js`

**Como fazer:**
1. Balanço: 2,8 cm andando e 5 cm correndo, no mesmo ritmo do som do passo.
2. Campo de visão de 74 para 82 ao correr, em 0,15 s.
3. Ao cair, a câmera afunda e volta. A força depende da altura.
4. Inclina 0,6 grau ao andar de lado.
5. Mão com 62% do tamanho atual. Atrasa em relação ao olhar, balança com o passo, recolhe na corrida e abre no pulo.
6. Cada ferramenta tem 4 poses: parada, andando, correndo e em uso. Trocar leva 0,2 s.
7. **Balanço ligado por padrão**, com opção de 0 a 100%. Em 0 não sobra nenhum tremor, giro ou mudança de campo de visão. Um dos concorrentes recebeu reclamação de enjoo.

**Não entra aqui:** corpo visível, sombra do personagem.

**Conferência:** vídeo de 20 s andando, correndo, pulando e deslizando, com balanço em 100 e em 0.

**Pronto quando:** vendo o vídeo sem som, dá para dizer quando a pessoa anda, corre e cai.

---

### Tópico 70 — Controles e atalhos

**O que existe hoje:** WASD, Shift, clique, botão direito e E.

**Por que importa:** quem joga no PC testa essas teclas sem ler nada. Quando não funcionam, o jogo parece incompleto.

**O que precisa acontecer:** os atalhos comuns funcionam, aparecem na tela de controles e podem ser trocados. Controle de videogame também.

**Depende de:** 69.

**Criar:** `src/input/gamepad.ts`, `src/ui/screens/controls.ts`

**Modificar:** `src/input/bindings.ts`, `input-manager.ts`, `keyboard-mouse.ts`, opções, `src/locales/pt-BR.ts`, `docs/tecnico.md`

**Como fazer:**

| Ação | Teclado e mouse | Controle |
|---|---|---|
| Andar e olhar | WASD ou setas, mouse | analógicos |
| Correr | Shift | L3 |
| Pular | Espaço | A |
| Agachar e deslizar | Ctrl ou C | B |
| Usar | clique esquerdo | RT |
| Varrer | clique direito | LT |
| Interagir: vender, loja, prateleira | E | X |
| Destacar lixo perto | F ou clique do meio | Y |
| Mapa da praça | Tab ou M | Select |
| Coleção de raros | L | cruz para cima |
| Tela cheia | F11 ou Alt+Enter | não |
| Foto, esconder interface | F12, H | não |
| Pausa e voltar | Esc | Start e B |

1. Opções: correr e agachar por segurar ou alternar, andar sempre correndo, usar por segurar ou alternar, sensibilidade, inverter Y e campo de visão de 60 a 100.
2. Trocar tecla: clicar, apertar a nova, avisar conflito e restaurar o padrão.
3. "Destacar" acende por 3 s os alvos a até 15 m que dá para limpar agora. Recarrega em 5 s. É só visual.
4. Os ícones das dicas mudam conforme o último aparelho usado.
5. Perder o foco da janela solta todas as teclas e pausa.
6. Ctrl+W não pode fechar a janela do jogo.

**Não entra aqui:** Steam Input, vibração.

**Conferência:** passar por toda a tabela no teclado e no controle.

**Pronto quando:** toda a tabela funciona, e trocar uma tecla continua valendo depois de fechar o jogo.

---

### Tópico 71 — Os primeiros dois minutos

**O que existe hoje:** a partida começa na calçada, atrás da caçamba, sem nada para fazer por perto. No vídeo, 3 minutos renderam 3 lixos.

**Por que importa:** é onde a pessoa decide ficar ou pedir reembolso.

**O que precisa acontecer:** em 5 s a pessoa vê a praça, em 10 s cata o primeiro lixo, em 40 s vende e em 60 s compra a primeira melhoria.

**Depende de:** 68 e 70.

**Modificar:** `src/sim/state.ts` (ponto de partida), `src/config/placement.ts`, `src/sim/hints.ts`, `src/render/camera-rig.ts`, `src/ui/hud/hints.ts`, `src/ui/screens/menu.ts`, `src/app/flow.ts`

**Como fazer:**
1. O menu mostra a praça ao vivo, com a câmera andando devagar. "Jogar" não corta para preto: a câmera voa até os olhos do personagem em 3 s. Qualquer tecla pula.
2. Começar na beira da área das Folhas, de frente para o centro, com a caçamba e a loja visíveis à direita.
3. Garantir 10 soltos num caminho de 8 m à frente, começando a 2 m. Eles contam nos 10.000 e valem para qualquer semente.
4. A mochila enche, a seta aponta a caçamba e ela está a menos de 10 m.
5. A primeira venda paga exatamente a primeira Força.
6. Uma linha de objetivo por vez no canto, com ícone e tecla: "Cate 10 lixos", "Venda na caçamba", "Compre Força", "Tire o monte de folhas". Some depois do primeiro ralo.
7. Com a Força nova, o primeiro monte cai em menos de 15 s.
8. Dicas não param o jogo e não abrem janela.

**Precisa de você:** chamar uma pessoa que nunca viu o jogo e só olhar, sem falar nada.

**Não entra aqui:** tutorial com texto longo, história.

**Conferência:** cronometrar 3 partidas novas com `window.__playLog`.

**Pronto quando:** a pessoa do teste compra a primeira melhoria em até 90 s sem ajuda.

---

### Tópico 72 — Praça sem "não pode"

**O que existe hoje:** desde o 57, solto e sujeira também pedem a Força mínima da área. No começo, 6 das 8 áreas respondem "Precisa de Força".

**Por que importa:** o jogo promete uma praça aberta e entrega uma sala com sete portas trancadas.

**O que precisa acontecer:** em qualquer lugar sempre existe algo para catar. O bloqueio fica só no que é pesado, e parece desafio, não erro.

**Depende de:** 71.

**Modificar:** `src/config/targets.ts`, `src/sim/targets.ts`, `src/sim/use.ts`, `src/sim/aim-target.ts`, `src/ui/hud/target-label.ts`, `src/ui/hud/area-bar.ts`, `tests/bot/*`, `docs/jogo.md`

**Como fazer:**
1. **Solto sai com um clique em qualquer área e com qualquer Força.** Volta a regra original.
2. O problema que causou a trava era a rota cara terminar em 52 minutos. Resolver pelo preço: abaixo da Força mínima da área, o solto paga como o das Folhas. Com a Força, paga o valor cheio.
3. Sujeira: sempre dá para esfregar. Abaixo da Força mínima, demora 3 vezes mais e paga como a das Folhas.
4. Montes e grandes continuam pedindo Força. Ao tentar, a mão puxa, o objeto treme e **mostra quanto falta**: "Força 3 de 8", com barra. Sem cadeado vermelho e sem som de erro.
5. O primeiro nível acima do necessário já solta algo. Nada de comprar e não sentir.
6. Rodar o robô nas 3 rotas. Se a rota cara passar abaixo de 1h40, baixar mais o valor dos soltos sem Força, nunca voltar com a trava.

**Precisa de você:** andar pelas 8 áreas sem comprar nada e ver se dá vontade de ficar.

**Não entra aqui:** mudar os 10.000, criar melhoria nova.

**Conferência:** `make balance` com as 11 metas e a economia dos soltos sem Força separada no relatório.

**Pronto quando:** com Força 0, dá para catar pelo menos um lixo em cada área.

---

### Tópico 73 — Vender e comprar sem atrito

**O que existe hoje:** o ponto da caçamba, da loja e da prateleira fica só do lado da água. No vídeo, "E: vender" apareceu e a venda não aconteceu.

**Por que importa:** essa volta se repete mais de cem vezes. Voltas cansativas são reclamação comum em jogos parecidos.

**O que precisa acontecer:** chegar perto por qualquer lado basta, vender é rápido e gostoso, e comprar mostra o que mudou.

**Depende de:** 72.

**Modificar:** `src/config/interactions.ts`, `src/sim/interactions.ts`, `src/sim/selling.ts`, `src/ui/screens/shop.ts`, `src/ui/components/upgrade-card-model.ts`, `src/ui/hud/compass-arrow.ts`, `art/layout.py`

**Como fazer:**
1. Usar a distância até a borda do objeto: 2,5 m para a caçamba e 2 m para loja e prateleira. Não importa o lado.
2. Vender com E. Opção "vender ao chegar perto", ligada por padrão.
3. A mochila esvazia em arco, uma peça a cada 0,04 s, no máximo 0,8 s. Som subindo e dinheiro contando. Pode sair andando no meio.
4. **Segunda caçamba** na calçada do norte, com o mesmo modelo.
5. Loja: cada cartão mostra antes e depois, como "Mochila 10 → 14". Teclas 1 a 6 compram. E ou Esc fecha.
6. Ao comprar, a ferramenta aparece na mão com brilho por 0,8 s, e o próximo uso já mostra a diferença.
7. Efeito mínimo por nível: 15% em qualquer melhoria. Menos que isso não se sente.
8. Medir quanto tempo a pessoa anda com a mochila cheia. Meta: até 15% da partida.

**Não entra aqui:** vender no meio da praça, veículo.

**Conferência:** vender e comprar chegando pelos 4 lados. Registrar o tempo de mochila cheia do robô antes e depois.

**Pronto quando:** da mochila cheia até voltar a catar leva menos de 12 s na primeira área.

---

### Tópico 74 — Cada atividade com impacto

**O que existe hoje:** as 6 atividades funcionam nas regras. Boa parte do desenho nunca foi vista: `dirt-view`, vassoura, soprador, sucção e ralo. A grade não gira e o redemoinho pequeno não existe.

**Por que importa:** limpar é o jogo. Tem que dar prazer sem precisar de dinheiro.

**O que precisa acontecer:** cada uma das 6 tem gesto, resposta e final próprios.

**Depende de:** 73.

**Criar:** `src/render/drain-view.ts`

**Modificar:** `src/render/{targets-view,pull-effects,pile-feel,big-object-view,dirt-view,flying-pieces,particles,camera-shake}.ts`, `src/render/tools/*`, `src/sim/pick-up.ts`, `src/config/feel.ts`

**Como fazer:**

| Atividade | Durante | No fim |
|---|---|---|
| Catar | peça voa em arco até a mão; em sequência, tom e brilho sobem | contador pula de leve |
| Varrer | soltos rolam na frente, com onda na água | o punhado pisca quando dá para pegar de uma vez |
| Monte | encolhe, balança e solta 2 ou 3 peças por puxada | estoura em peças que caem e boiam |
| Arrancar | treme, inclina com água puxando, câmera força para trás | solta com tranco, voa ao caminhão, o caminhão balança |
| Lavar | mancha some **por onde a escova passa** | brilho corre pelo objeto e a cor volta |
| Desentupir | grade gira, água começa a rodar | redemoinho de 4 s e a água da área baixa à vista |

1. Segurar o botão e andar basta para catar um caminho inteiro. Meta: 10 soltos em 5 s.
2. Limo verde com espuma clara; óleo escuro com mancha colorida; lama marrom.
3. Piso molhado seca aos poucos depois que a água sai, em 20 s.
4. Pausa de 0,04 s na imagem só no arranque e no ralo.
5. Sucção: peças em espiral até o bocal.
6. Tudo respeita a opção de tremor em 0.
7. No máximo 300 partículas na Mínima e 1.500 no Alto.

**Precisa de você:** **portão.** Jogar 20 minutos. Dizer qual atividade é a melhor e qual é a pior.

**Não entra aqui:** atividade nova, física de verdade.

**Conferência:** vídeo de 15 s de cada atividade. Medir o pior quadro ao catar um punhado e no estouro do monte: abaixo de 25 ms na RX 7600.

**Pronto quando:** o dono aprova, e a pior atividade foi refeita uma vez.

---

### Tópico 75 — Área limpa muda a praça

**O que existe hoje:** uma tela avisa "área limpa". O lugar continua igual, só sem lixo.

**Por que importa:** ver o lugar melhorar é o elogio mais comum nos jogos parecidos.

**O que precisa acontecer:** a área limpa fica visivelmente mais bonita, na frente de quem limpou. E achar as últimas peças é fácil.

**Depende de:** 74.

**Criar:** `src/render/area-revival.ts`, `src/config/revival.ts`

**Modificar:** `src/render/targets-view.ts`, `src/render/layout-view.ts`, `src/render/rare-view.ts`, `src/sim/areas.ts`, `src/ui/screens/plaza-map.ts`, `src/ui/hud/area-bar.ts`

**Como fazer:**
1. Em 3 s, uma onda sai do ralo: o piso clareia, flores abrem, luminárias acendem e folhas verdes voltam. Sem tirar o controle da pessoa e sem tela no meio.
2. Uma mudança própria por área, no marco do 67. A fonte liga na do Concreto, o coreto acende na da Madeira, e assim por diante.
3. O aviso vira faixa no alto por 3 s, com o ícone da área e o que se ganhou.
4. **Localizador:** com 10 peças ou menos na área, as que faltam ganham um feixe de luz fino, visível da praça toda.
5. Raros: som fraco a 4 m e brilho rápido no esconderijo. Ao fechar a área, dizer quantos dos 3 foram achados.
6. O mapa mostra onde a pessoa está, a porcentagem e os raros por área.
7. O resultado final mostra uma foto da praça no começo e outra no fim, do mesmo ponto.
8. O arquivo salvo guarda só quais áreas estão limpas. O visual sai disso ao abrir.

**Não entra aqui:** personagens andando, construir ou decorar.

**Conferência:** fotos de antes e depois das 8 áreas. Salvar, fechar e abrir com 3 áreas limpas.

**Pronto quando:** olhando de longe, dá para apontar quais áreas estão prontas.

---

### Tópico 76 — Ícones novos e interface limpa

**O que existe hoje:** ícones simples em SVG. O aviso "Próxima melhoria" fica no meio da tela, à direita, e a pausa ainda diz "Camada: Folhas". Os 120 ícones 3D estão em `public/icons/3d/`, sem uso.

**Por que importa:** a interface aparece em toda captura de tela e hoje cobre a parte mais bonita.

**O que precisa acontecer:** ícones do próprio jogo, menos texto e o centro da tela livre.

**Depende de:** 75.

**Criar:** `src/config/icons.ts` — código do jogo para arquivo

**Modificar:** `src/ui/hud/*`, `src/ui/screens/*`, `src/ui/styles/*`, `src/ui/components/*`, `src/locales/pt-BR.ts`

**Referência:** `public/icons/3d/LEIA.md` e `docs/importados/icones-3d-PROMPT.md`

**Como fazer:**
1. Em cima, no centro: "Faltam" e a barra da área com o ícone dela. Em cima, à direita: dinheiro.
2. Embaixo, à esquerda: mochila como barra que enche, com número. Embaixo, à direita: ferramenta com ícone 3D.
3. "Próxima melhoria" vira um ícone pequeno abaixo do dinheiro, com anel de progresso. Brilha quando dá para comprar.
4. Nada fixo entre 25% e 75% da largura e da altura, fora a mira.
5. O que não muda por 4 s fica com 60% de opacidade.
6. Loja, coleção, mapa e conquistas usam os ícones 3D. Raro não achado usa a silhueta. Tamanho mínimo de 40 px, e 48 para ferramentas compridas.
7. Trocar toda palavra "camada" por "área".
8. Escala da interface de 80 a 140%. Conferir em 1280 × 720, 1280 × 800 e 2560 × 1440.
9. Apagar ícones e miniaturas antigos que ficarem sem uso, e o código que os gerava.

**Não entra aqui:** tradução.

**Conferência:** captura de todas as telas nos 3 tamanhos.

**Pronto quando:** a busca por "camada" nos textos não acha nada, e nenhuma tela tem rolagem em 1280 × 720.

---

### Tópico 77 — Sons novos

**O que existe hoje:** sons sintetizados provisórios. Os 127 novos, já escolhidos pelo dono, estão em `public/audio/sfx-novos/`, sem uso.

**Por que importa:** o som é metade do prazer de limpar.

**O que precisa acontecer:** todas as ações usam os sons novos, e nenhum repetido cansa.

**Depende de:** 74.

**Modificar:** `src/config/sounds.ts`, `src/audio/{reaction-map,sound-reactions}.ts`, `src/app/audio.ts`, `public/audio/`, `public/audio/LICENSES.md`, `scripts/check-audio.ts`

**Referência:** `public/audio/sfx-novos/LEIA.md`, `docs/importados/sons-novos-PROMPT.md` e `makeSound` no protótipo

**Como fazer:**
1. Mover para o padrão do projeto, trocar no registro e apagar os provisórios que ficaram sem uso.
2. Sortear variação sem repetir a última, com tom entre 0,94 e 1,06. Prêmios não variam o tom.
3. Catar vários: até 3 sons juntos, subindo.
4. **Superfícies:** calçada, grama, água, molhado e deck. O tipo sai do mapa de letras e da altura da água. Criar `surfaceAt(x, z)` em `src/sim/ground.ts`.
5. O passo toca no ponto mais baixo do balanço da câmera. Correr toca mais forte, não mais agudo. Pulo e queda usam a mesma superfície.
6. Contínuos entram em 0,12 s e saem em 0,2 s.
7. **Som com posição:** volume e lado conforme a distância, com `PannerNode`. Vale para caminhão, ralo, fonte e objeto que cai.
8. Copiar a licença para `LICENSES.md`.
9. Listar o que ficou sem som novo. O dono gera depois.

**Precisa de você:** ouvir 15 minutos, com fone e com alto-falante.

**Não entra aqui:** música nova, voz.

**Conferência:** `make audio` e uma volta por todas as atividades e superfícies.

**Pronto quando:** `sfx-novos/` não existe mais e a lista do que falta está no registro.

---

### Tópico 78 — Ambiente vivo

**O que existe hoje:** ambiente provisório. Os 21 sons novos estão em `public/audio/ambiente-novo/`, sem uso. A praça não tem nada se mexendo.

**Por que importa:** parado e em silêncio, até o lugar bonito parece uma maquete.

**O que precisa acontecer:** a praça tem vento, pássaros e luz viva, e ganha sons e movimento a cada área limpa.

**Depende de:** 75 e 77.

**Criar:** `src/render/ambient-life.ts`

**Modificar:** `src/audio/ambience.ts`, `src/config/` (tabelas do ambiente), `src/render/weather.ts`, `public/audio/`

**Referência:** `public/audio/ambiente-novo/LEIA.md` e `docs/importados/ambiente-novo-PROMPT.md`

**Como fazer:**
1. Seguir as duas tabelas do `LEIA.md`: volume, quando entra e posição de cada som.
2. Cada área limpa liga o som dela em 2 s. Ao abrir um jogo salvo, já começa no ponto certo.
3. Movimento, ligado às áreas:

| Sempre | Com áreas limpas |
|---|---|
| copas e plantas no vento | bando de pássaros cruzando o céu |
| folhas soltas caindo das árvores | borboletas nos canteiros |
| nuvens e reflexo andando | luminárias acendendo no fim |
| toldos balançando de leve | água da fonte |

4. Pássaros e borboletas: formas simples geradas no código, uma chamada de desenho cada.
5. Música abaixa 30% quando um som de prêmio toca.
6. Na pausa, o ambiente cai para 40%. Em segundo plano, para.
7. Na Mínima, ficam vento, nuvens e som.

**Não entra aqui:** pessoas, trânsito.

**Conferência:** partida acelerada de 0 a 8 áreas, ouvindo e gravando.

**Pronto quando:** `ambiente-novo/` não existe mais, e parado por 10 s sempre há algo se mexendo.

---

### Tópico 79 — Ritmo, desempenho e limpeza

**O que existe hoje:** velocidades, preços e caminhos mudaram. As metas do 57 passavam por segundos. `layers.ts` ainda é usado em 19 arquivos e modelos antigos carregam na abertura.

**Por que importa:** bonito e travando não serve, e ritmo quebrado cansa.

**O que precisa acontecer:** ritmo refeito com o movimento novo, 4 níveis medidos e nada antigo carregando.

**Depende de:** 72 a 78.

**Modificar:** `tests/bot/*`, `src/config/{upgrades,areas,targets,balance-goals}.ts`, `src/render/layer-assets.ts`, `src/app/main.ts`, os arquivos que usam `layers.ts`, `docs/tecnico.md`, `docs/modelos-3d.md`

**Criar:** `docs/progresso/relatorios/desempenho-lote-4.md`, `docs/progresso/relatorios/ritmo-lote-4.md`

**Como fazer:**
1. Robô com a velocidade nova, o pulo, as 2 caçambas e a venda ao chegar perto.
2. Metas de ritmo, em 3 rotas e 20 sementes cada:
   - partida entre 1h40 e 2h30
   - primeira compra em até 90 s
   - nunca mais de 7 min sem comprar
   - depois dos 10 min, pelo menos 45 s entre compras
   - algo novo a cada 15 min: ferramenta, área ou mudança na praça
3. Folga de 5% em todas. Meta que passa por 1 segundo não passa.
4. Medir os 4 níveis: quadros, 1% piores, triângulos, chamadas, memória e tempo de abertura. Com e sem placa. Também em 1280 × 800.
5. Abertura em até 6 s na máquina do dono. Carregar só o que a praça usa.
6. Passar o que sobrou de `layers.ts` para `areas.ts` e apagar. Mostrar a lista antes.
7. Modelos antigos sem uso saem do pacote final, mas continuam em `art/`.
8. Salvar e abrir no meio de cada atividade, deslizando, em cima de um carro e com um raro à vista.
9. Robô desenhado por 3 horas em tempo acelerado, com memória estável.

**Não entra aqui:** Steam, Android.

**Conferência:** as duas tabelas completas nos relatórios.

**Pronto quando:** as metas estão batidas com folga e `layers.ts` não existe mais.

---

### Tópico 80 — Jogar e decidir

**O que existe hoje:** o jogo novo completo e as fotos do tópico 61.

**Por que importa:** só gente jogando responde se dá vontade de continuar.

**O que precisa acontecer:** uma partida inteira do dono e 5 pessoas de fora, com respostas escritas.

**Depende de:** 79.

**Criar:** `docs/progresso/relatorios/teste-lote-4.md`

**Como fazer:**
1. Montar uma página com as 8 fotos de antes e de agora, lado a lado.
2. O dono joga do começo ao fim e anota onde olhou para o relógio.
3. Cinco pessoas jogam 20 minutos, sem ajuda e sem explicação. Pelo menos uma num PC fraco.
4. Perguntas:
   - Em uma frase, que jogo é esse?
   - Está bonito, de 0 a 10?
   - Andar é gostoso, de 0 a 10?
   - Qual foi o melhor momento?
   - Quando deu vontade de parar?
   - Teve compra que não fez diferença?
   - Compraria por US$ 5?
5. Corrigir só o que 2 ou mais pessoas disserem. O resto vai para uma lista.

**Precisa de você:** jogar e chamar as pessoas.

**Continuar se:** aparência e movimento com média 7 ou mais, e pelo menos 4 das 5 pedem para jogar mais.

**Ajustar se:** uma das notas ficar entre 5 e 7. Refazer o tópico dela.

**Parar se:** a maioria larga antes dos 10 minutos. Aí o problema é a ideia, não o acabamento.

**Não entra aqui:** funcionalidade nova.

**Pronto quando:** a decisão está escrita: seguir para `lancamento.md`, ajustar ou parar.
