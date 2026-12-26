# Roadmap — Lote 6: terminar de verdade

> O histórico concluído vive em `docs/progresso/`. O lote 5 vai para `docs/roadmaps/lote-5.md`.
> Lançamento na Steam e no Android: `docs/roadmaps/lancamento.md`, pendente e sem data.
> Spec: [docs/jogo.md](../../referencia/jogo.md), [docs/tecnico.md](../../referencia/tecnico.md) · regras: [CLAUDE.md](../../../CLAUDE.md) · visual de referência: `art/prototipo-lodo/`

**Numeração:** tópicos 101–116.

**Meta do lote:** pegar o jogo novo, que já funciona, e deixar **visto, sentido e aprovado**. Nada de sistema novo.

**De onde veio:** o lote 5 fez 18 tópicos em um dia, e todos terminaram como "concluído em parte". O código existe. Falta olhar, medir, ouvir, equilibrar e fechar as pontas.

**Portões:** o dono joga e aprova depois do **108** e no **116**. Sem o sim, não siga.

## Situação de partida

| | Hoje | Meta |
|---|---|---|
| Normal, na máquina do dono | 58 a 59 quadros | manter, com folga conhecida |
| Alto | 41 (era 54) | 54 ou mais |
| 1% piores | abaixo da meta | acima de 45 |
| Metas de ritmo batidas | 12 de 20 | 20 de 20 |
| **Tempo limpando** | **11 a 17%** | **40% ou mais** |
| Maior espera entre compras | 7,8 min | 6 min |
| Ferramentas | formas provisórias | 6 modelos, já no pacote |

**O maior problema é o tempo limpando.** O jogo se vende como "segure, ande e limpe", mas a pessoa passa mais de 80% do tempo fazendo outra coisa. É o tópico 105, e vale mais que todo o resto.

## Regras do lote

1. **Um tópico por vez, na ordem.** Pare no fim de cada um com foto, número e o que ficou de fora.
2. **Mude o que já existe.** Antes de criar arquivo, procure o que faz algo parecido. Cada tópico lista os arquivos do lote 5 que ele altera.
3. **"Concluído" agora exige ter visto.** Sem foto do efeito acontecendo, o status é "Feito, falta ver", e a caixa do checklist fica vazia.
4. **Não abra janela na tela do dono.** Fotos e medições no Chrome sem janela, como já é.
5. Mudou imagem? `make medir` antes e depois. Piorou mais de 1 ms por quadro, pare e peça o sim.
6. Não mexa em driver nem no sistema.
7. Continua sem testes unitários novos. Robô e script descartável valem.
8. "Não entra aqui" é uma barreira. Ideia nova vai para o fim da resposta.
9. Ao terminar: `make check`, checklist, `make progresso`, `docs/progresso/PROGRESSO_ROADMAP_6.md` e `make progresso-check`.

## Para onde foi cada pendência do lote 5

| Pendência | Tópico |
|---|---|
| 81 apertar M no protótipo, medir | 102 |
| 82 comparar com o protótipo; 85 fotos em 25, 50, 75 e 100% | 101 |
| 83 metas da Intel; 85 custo do lodo abaixo de 1 ms; 99 Alto, 1% piores, 1280 × 800, sem placa, máquina gigante | 102 |
| 84 aviso de partida antiga; 91 conversão com arquivo real; 99 fechar no ralo e com 97% | 113 |
| 86 brilho molhado, tempo do clique, gesto em movimento | 104 |
| 87 escovinha tirar 3.000 em 10 s, robô chegar a zero | 105 |
| 88 tempos de 7, 25 e 45 s; 90 tempo vendendo; 98 todas as metas; 91 `priceMultiplier` | 105 |
| 88 pessoa de fora; 89 jogar 10 min; 92 derrubar 5 montes e dizer o mais fraco; 98 partida do dono | 108 |
| 89 contorno no que dá para puxar; 91 comprar com controle; 94 ícones, escala, resoluções | 112 |
| 90 animação de venda na caçamba do norte | 106 |
| 92 pausa, tombo, marca, objeto grande, pior quadro | 106 |
| 93 brilho do ralo, água descendo, pedaço de cada área | 107 |
| 95 onda não vista, flores, luminárias, mudança a cada 25%, céu | 109 |
| 95 comparação de fotos no final, som dos raros | 110 |
| 96 todas | 111 |
| 97 ferramentas em 3D | 103 |
| 99 apagar sobras, `docs/tecnico.md` | 114 |
| 99 abertura, 3 horas de robô | 115 |
| 100 jogar e decidir | 116 |

## Índice

| # | Tópico | Tipo |
|---|---|---|
| | **A. Ver e deixar liso** | |
| 101 | Ver tudo que ainda não foi visto | conferir e corrigir |
| 102 | Liso em todos os níveis | ajustar |
| 103 | Ferramentas e placar em 3D | trocar |
| 104 | O gesto de limpar | ajustar |
| | **B. Equilibrar** | |
| 105 | Limpar é o jogo | reequilibrar |
| 106 | Montes, objetos grandes e caçamba | completar |
| 107 | Ralo e água | completar |
| 108 | O dono joga (portão) | decidir |
| | **C. Dar vida** | |
| 109 | Cada área e cada 25% | completar |
| 110 | Raros e final | completar |
| 111 | Sons e ambiente | completar |
| 112 | Tela, controle e resoluções | completar |
| | **D. Fechar** | |
| 113 | Salvar e abrir | conferir |
| 114 | Apagar o que sobrou | limpar |
| 115 | Abrir rápido e aguentar horas | conferir |
| 116 | Jogar e decidir (portão) | decidir |

## Checklist

- [ ] **101. Ver tudo que ainda não foi visto**
- [ ] **102. Liso em todos os níveis**
- [ ] **103. Ferramentas e placar em 3D**
- [ ] **104. O gesto de limpar**
- [ ] **105. Limpar é o jogo**
- [ ] **106. Montes, objetos grandes e caçamba**
- [ ] **107. Ralo e água**
- [ ] **108. O dono joga**
- [ ] **109. Cada área e cada 25%**
- [ ] **110. Raros e final**
- [ ] **111. Sons e ambiente**
- [ ] **112. Tela, controle e resoluções**
- [ ] **113. Salvar e abrir**
- [ ] **114. Apagar o que sobrou**
- [ ] **115. Abrir rápido e aguentar horas**
- [ ] **116. Jogar e decidir**

## Detalhamento

### Tópico 101 — Ver tudo que ainda não foi visto

**O que existe hoje:** o lodo só foi visto a 0%. A onda da área, o ralo, o desabamento e a praça limpa nunca apareceram numa foto.

**Por que importa:** não dá para ajustar o que ninguém viu.

**O que precisa acontecer:** um jeito de pular para qualquer momento do jogo, só em desenvolvimento, e as fotos de todos eles.

**Depende de:** nada.

**Alterar:** `scripts/fotos.ts`, `src/app/session.ts`, `src/sim/state.ts`, `Makefile`

**Como fazer:**
1. Parâmetros só no `make dev`: `?limpo=50`, `?areas=3`, `?tamanho=9`, `?forca=12`, `?dinheiro=5000`. Montam o estado pelas próprias regras, e não por atalho no desenho. Não podem existir no `make build`.
2. `make fotos` em 0, 25, 50, 75 e 100%, no mesmo ponto do alto e no ponto de partida.
3. Sequências de 6 fotos: monte desabando, objeto grande saindo, ralo abrindo com a água descendo, onda da área, troca de ferramenta.
4. Comparar 0% e 100% com `art/prototipo-lodo/fotos/1-comeco.jpg` e `7-tudo.jpg`.
5. **Corrigir aqui só erro visível:** cor errada, buraco, piscar, sombra solta. Efeito que falta tem tópico próprio.
6. Montar uma página simples com as fotos, para o dono olhar de uma vez.

**Precisa de você:** olhar a página e marcar o que está feio.

**Pronto quando:** existe foto de cada momento acima, e a lista de defeitos tem o tópico que resolve cada um.

---

### Tópico 102 — Liso em todos os níveis

**O que existe hoje:** Normal e Leve empatam em 58 a 59 quadros. Alto caiu de 54 para 41. Os 1% piores estão abaixo de 45. Suavização nativa de 4 amostras nos três níveis.

**Por que importa:** dois níveis empatados perto de 60 podem estar só batendo no limite do monitor. A folga real é desconhecida.

**O que precisa acontecer:** saber quanto sobra em cada nível e tirar os engasgos.

**Depende de:** 101.

**Alterar:** `scripts/medir.ts`, `src/render/{renderer,adaptive-resolution,quality-manager,scene,water-reflection,layout-view,model-loader,sludge-view}.ts`, `src/sim/sludge.ts`, `src/config/quality.ts`

**Referência:** `docs/pesquisa/otimizacao-threejs.md`, `OPT` e `target` em `art/prototipo-lodo/src/fast.js`

**Como fazer:**
1. **Medir sem o limite de 60:** abrir o Chrome da medição com `--disable-gpu-vsync --disable-frame-rate-limit`. Gravar milissegundos do quadro do meio, dos 5% e dos 1% piores.
2. Gravar também o **nome da placa** que o navegador usou. Se aparecer "llvmpipe" ou "SwiftShader", a medição não vale.
3. **Bordas numa passada no fim**, em 8 bits. No protótipo, o quadro ficou de 30 a 46% mais rápido que com 4 amostras. Medir as duas na placa do dono e escolher: Leve usa a rápida; Normal usa a fina só se sobrarem 25% de folga; Alto usa a fina.
4. Desenhar o que é opaco do mais perto para o mais longe, pelo centro de cada bloco de 14 m. Os blocos têm a mesma origem, então a ordem de hoje não vale.
5. Não refazer o reflexo quando a água está fora da vista.
6. Descobrir o que derrubou o Alto: testar um por vez reflexo de 1024, sombra de 4096, resolução de 1,5 e modelo normal a 25 m. Baixar o que mais pesa e menos aparece.
7. **Engasgos:**
   - preparar todos os materiais na tela de carregamento, na mesma saída em que são usados. `renderer.info.programs.length` não pode subir jogando
   - nada de `new`, `clone`, `map` ou `filter` dentro do ciclo por quadro
   - quando uma zona termina sozinha, `wipe` chega a 5,7 ms. Dividir esse trabalho em vários quadros
8. Pior momento: máquina gigante correndo com um monte desabando ao lado.
9. Medir em 1600 × 900, 1280 × 800 e sem placa. O lodo custa menos de 1 ms por quadro.
10. Não tentar: passada só de profundidade e WebGPU.

**Precisa de você:** apertar **M** na "Praça bonita" e colar o resultado.

**Pronto quando:** Normal com 25% de folga, Alto em 54 ou mais e 1% piores acima de 45 nos dois. Se o Alto não chegar, mostrar a tabela e perguntar o que cortar.

---

### Tópico 103 — Ferramentas e placar em 3D

**O que existe hoje:** `tools/floor-tool.ts` desenha formas simples, e `scoreboard.ts` monta o placar no código. **Os modelos novos já estão no pacote.**

**Por que importa:** a ferramenta fica no meio da tela o jogo inteiro.

**O que precisa acontecer:** trocar as formas provisórias pelos modelos.

**Depende de:** 102.

**Alterar:** `src/render/tools/floor-tool.ts`, `src/render/scoreboard.ts`, `src/config/{models,floor-tools}.ts`, `scripts/check-models.ts`, `art/make_light.py`, `docs/tecnico.md`

| Níveis de Tamanho | Modelo | Largura do modelo | Triângulos |
|---|---|---|---|
| 0 | `tools/hand-brush` | 0,55 m | 1.636 |
| 1 e 2 | `tools/push-broom` | 0,72 m | 1.524 |
| 3 e 4 | `tools/mop` | 1,01 m | 2.716 |
| 5 e 6 | `tools/squeegee` | 1,62 m | 804 |
| 7 e 8 | `tools/floor-scrubber` | 2,48 m | 1.916 |
| 9 | `tools/mega-scrubber` | 3,81 m | 2.816 |
| — | `props/scoreboard` | 8,5 m | 1.350 |

**Como fazer:**
1. Origem no meio da borda que toca o chão. O lado que a pessoa vê é o **+Z**.
2. As quatro primeiras têm a parte `handle`: cabo de 1 m, com origem no encaixe. Girar para o canto inferior direito da tela e esticar no comprimento. **Nunca esticar a cabeça na altura.**
3. Largura da faixa manda: alargar só a cabeça em X, pela conta `largura do nível ÷ largura do modelo`.
4. As duas máquinas têm guidão fixo e não têm `handle`. Ficam retas na direção do olhar.
5. A máquina gigante precisa ir mais longe: 2,8 a 3,2 m à frente, com a câmera 10 cm mais alta. Mais perto, as pontas saem da tela.
6. Placar: a parte `screen` recebe a textura com a porcentagem. São 7,9 × 3 m.
7. Os arquivos em `models-light/` são iguais aos normais. Só existe uma ferramenta por vez na tela.
8. Trocar de tipo: a antiga encolhe em 0,12 s e a nova entra girando em 0,3 s.
9. Apagar as formas provisórias.

**Referência:** `docs/progresso/fotos/lote-6/ferramentas.png` e `ferramentas-dos-olhos.jpg`, vindas no pacote.

**Pronto quando:** 10 fotos, uma por nível, mostram a ferramenta inteira e a faixa com a mesma largura dela.

---

### Tópico 104 — O gesto de limpar

**O que existe hoje:** funciona por script. Falta o brilho molhado, e ninguém sentiu em movimento.

**Por que importa:** é o que a pessoa faz o jogo inteiro.

**O que precisa acontecer:** limpar 2 minutos sem objetivo nenhum já é gostoso.

**Depende de:** 103.

**Alterar:** `src/render/tools/floor-tool.ts`, `src/render/{sludge-view,light-shader,particles}.ts`, `src/sim/floor-tool.ts`, `src/config/feel.ts`

**Como fazer:**
1. **Brilho molhado:** a faixa recém-limpa brilha e seca em 1,5 s. Guardar numa segunda imagem de 256 × 256 com a hora em que limpou. Sem passada extra.
2. Medir do clique até a primeira faixa: menos de 0,1 s.
3. Resistência que se sente: no lodo grosso a ferramenta anda 15% mais devagar que o olhar e treme de leve. No limpo, desliza.
4. Ferramenta acompanha a virada com atraso curto e inclina até 8 graus na curva.
5. Respingos saem para os lados da passada, e não para o rosto.
6. Correr limpando: conferir que não sobra risca suja, com a escovinha e com a gigante.
7. Gravar 10 s de cada uma das 6 ferramentas.

**Precisa de você:** 2 minutos com a escovinha e 2 com o rodo. Nota de 0 a 10 para cada.

**Pronto quando:** nota 7 ou mais nas duas.

---

### Tópico 105 — Limpar é o jogo

**O que existe hoje:** 12 de 20 metas. Limpar ocupa 11 a 17% do tempo.

**Por que importa:** é a promessa do jogo. Se a pessoa passa o tempo andando e puxando, comprou outra coisa.

**O que precisa acontecer:** limpar vira pelo menos 40% da partida, sem deixar a partida mais longa que 2h15.

**Depende de:** 104.

**Alterar:** `tests/bot/*`, `src/config/{sludge,targets,areas,upgrades,balance-goals,floor-tools}.ts`, `src/sim/sludge.ts`, `docs/jogo.md`, `docs/progresso/relatorios/ritmo-lote-5.md` (criar o `ritmo-lote-6.md`)

**Como fazer:**

1. **Primeiro descobrir para onde vai o tempo.** O robô separa em 6: limpando o sujo, passando no que já está limpo, puxando, andando sem usar, vendendo e parado. Por área e no total.
2. Orçamento de uma partida de 95 minutos:

| | Parte | Minutos |
|---|---|---|
| Limpar o sujo | 45% | 43 |
| Puxar montes e grandes | 27% | 26 |
| Andar e passar no limpo | 18% | 17 |
| Vender | até 7% | 6 |
| Ralos e final | 3% | 3 |

3. Mexer nesta ordem, um por vez, rodando o robô entre eles:
   1. **Conferir o robô.** Ele limpa em faixas enquanto vai de um monte ao outro? Uma pessoa limpa. Se ele anda sem segurar o botão, o número está errado, e não o jogo.
   2. **Montes mais rápidos:** cada um leva de 8 a 15 s na Força esperada para a área.
   3. **Lodo mais grosso** nas áreas 3 a 8: 2 passadas na Força esperada, 1 depois de melhorar.
   4. **Pagamento:** o lodo rende pelo menos metade do dinheiro de cada área.
   5. Lodo escondido embaixo dos montes, com a mesma espessura da área.
4. **Não resolver aumentando a praça nem deixando a escovinha lenta.** Lodo que não sai parece defeito.
5. Metas que já existem continuam, mais estas:
   - 10 s de escovinha tiram 3.000 ou mais
   - primeira faixa aos 7 s, primeira compra até 30 s, primeira ferramenta até 60 s
   - espera máxima de 6 min
   - vender até 10%
   - rota direta para a área 8 termina no máximo 10% antes da normal
   - o robô termina com 0 exato
6. 20 sementes em 3 rotas, com 5% de folga.
7. Tirar o `priceMultiplier` fixo em 1.

**Pronto quando:** 20 de 20, com a tabela dos 6 tempos no relatório. Se limpar parar entre 30 e 40%, mostrar a tabela e perguntar antes de forçar.

---

### Tópico 106 — Montes, objetos grandes e caçamba

**O que existe hoje:** o monte solta levas e desaba. Faltam a pausa, o tombo e a marca. O objeto grande não mudou. A venda só tem animação no sul.

**Depende de:** 105.

**Alterar:** `src/render/{targets-view,pull-effects,big-object-view,flying-pieces}.ts`, `src/sim/{targets,use,sludge}.ts`, `src/config/{targets,feel}.ts`

**Como fazer:**
1. A cada quarto, o monte **inclina e perde altura de um lado**, sempre o lado de quem puxa.
2. No desabamento, 0,04 s de pausa na imagem. Zero se o tremor estiver em 0.
3. Embaixo aparece a mancha de lodo com o formato do monte. A regra já protege o lodo; falta desenhar a borda mais escura.
4. Objeto grande: treme, inclina com a água puxando, solta com tranco e voa ao caminhão, que balança. Queda de 25 peças no contador de uma vez.
5. Venda com a mesma animação nas duas caçambas.
6. Pior quadro no desabamento: até 25 ms na placa do dono.

**Pronto quando:** as sequências de fotos do 101, refeitas, mostram o tombo e a marca.

---

### Tópico 107 — Ralo e água

**O que existe hoje:** as áreas estão abertas. O ralo liberado não acende, e ninguém viu a água descer.

**Por que importa:** é o prêmio de cada área e o que nenhum outro jogo do tipo tem.

**Depende de:** 106.

**Alterar:** `src/render/{targets-view,water-view,sludge-view,scene}.ts`, `src/sim/{drains,areas}.ts`, `src/config/feel.ts`

**Como fazer:**
1. Ralo liberado: anel de luz pulsando e um feixe curto, visível de 20 m. Som baixo de água presa.
2. Ao abrir: grade gira 90 graus e sai, redemoinho de 4 s, folhas e espuma rodam para dentro.
3. **A água da praça inteira baixa 5 cm em 6 s**, à vista. Marca molhada na mureta mostra onde ela estava.
4. Conferir o lodo quando a água passa abaixo do piso: a mesma imagem passa a valer para o chão, sem salto de cor.
5. Conferir que, sem nenhuma melhoria, dá para limpar um pedaço de cada área e nenhum texto diz que não pode.

**Pronto quando:** a sequência de fotos mostra a água mais baixa, e de longe dá para achar o ralo pronto.

---

### Tópico 108 — O dono joga (portão)

**O que existe hoje:** ninguém jogou a versão nova por mais que alguns segundos.

**Depende de:** 107.

**Criar:** `docs/progresso/relatorios/partida-do-dono-lote-6.md`

**Como fazer:**
1. Gravar a partida com `__playLog`: tempo por ação, compras, áreas e pausas.
2. O dono joga 30 minutos do zero, com som, no Normal.
3. Depois, uma pessoa que nunca viu joga 10 minutos sem explicação. Anotar em quanto tempo começou a limpar e o que falou ao ver a praça.
4. Comparar com o robô. Diferença acima de 20%: corrigir o robô e voltar ao 105.
5. O dono derruba 5 montes diferentes e diz qual ficou fraco.

**Perguntas:**
- Limpar é gostoso, de 0 a 10?
- Em que minuto deu vontade de parar?
- Qual compra não fez diferença?
- Qual parte está feia?
- Travou em algum momento?

**Pronto quando:** o dono diz sim. Se a nota de limpar for menor que 7, refazer 104 e 105 antes de seguir.

---

### Tópico 109 — Cada área e cada 25%

**O que existe hoje:** onda de 3 s ao fechar a área, nunca vista. Fachadas clareiam. Faltam flores, luminárias, céu e a mudança a cada 25%.

**Depende de:** 108 aprovado.

**Alterar:** `src/render/{area-revival,scene,layout-view,sky,ambient-life}.ts`, `src/config/revival.ts`

**Como fazer:**
1. Ver a onda pelo `?areas=` e ajustar velocidade e cor.
2. Por área: flores abrem, copas ficam verdes, luminária acende e o marco da área liga.
3. Pelo total:

| Limpo | O que muda |
|---|---|
| 25% | pássaros no céu, folhas novas |
| 50% | céu mais azul, fachadas na metade |
| 75% | fonte ligada, borboletas |
| 100% | luz quente, luminárias acesas, placar pisca |

4. Céu: duas imagens de cubo misturadas por um número. Não recalcular durante o jogo.
5. A mudança leva 4 s, na frente da pessoa, com uma faixa curta: "Praça 50% limpa".
6. Tudo sai do estado: abrir um jogo salvo em 60% já mostra os dois primeiros.
7. Custo somado abaixo de 1 ms.

**Não entra aqui:** personagens.

**Pronto quando:** as 5 fotos parecem 5 dias diferentes.

---

### Tópico 110 — Raros e final

**O que existe hoje:** raros funcionam, sem som de pista. O final não mostra o antes e depois.

**Depende de:** 109.

**Alterar:** `src/render/rare-view.ts`, `src/audio/*`, `src/ui/screens/{result,collection,plaza-map}.ts`, `src/app/session.ts`, `src/render/camera-rig.ts`

**Como fazer:**
1. Raro: som fraco a 4 m, com lado e distância, e brilho rápido no esconderijo.
2. Ao fechar a área: "Raros 2 de 3".
3. Final: tampão, redemoinho grande, a câmera sobe para o mesmo ponto do começo e o contador chega a 0.
4. **Antes e depois:** desenhar a praça duas vezes do mesmo ponto, uma com o lodo a 100% e outra a 0%. Risco no meio que a pessoa arrasta. Não precisa guardar foto no arquivo salvo.
5. Resultado: tempo, raros, montes derrubados. Botão para continuar andando na praça limpa.

**Pronto quando:** com `?limpo=99`, o final roda inteiro e a comparação funciona.

---

### Tópico 111 — Sons e ambiente

**O que existe hoje:** sons contínuos por ferramenta e prêmio a cada 1%. Os de puxar são os antigos, e o ambiente novo não entrou.

**Depende de:** 107. Pode andar junto com o 109.

**Alterar:** `src/config/sounds.ts`, `src/audio/*`, `src/app/audio.ts`, `scripts/check-audio.ts`, `public/audio/`, `public/audio/LICENSES.md`

**Como fazer:**
1. Trocar puxar, desabar, arrancar, ralo, comprar e vender pelos de `sfx-novos/`, com variação sem repetir a última.
2. Tom do contínuo varia até 4% com a velocidade. Entra em 0,06 s e sai em 0,2 s.
3. Passos por superfície: lodo, calçada, água e grama. No lodo, som mais grudento e abafado.
4. Ambiente de `ambiente-novo/`: começa abafado e abre conforme o total limpo. Cada área liga o som dela, conforme o `LEIA.md` da pasta.
5. **Prêmio de 1%: são 100 na partida.** Volume baixo, e pelo menos 20 s entre dois. O de 25% é o especial.
6. Acabou de mover? `sfx-novos/` e `ambiente-novo/` deixam de existir.
7. Listar o que falta. O dono gera depois.

**Precisa de você:** 15 minutos com fone. Dizer o som que cansou primeiro.

**Pronto quando:** 10 minutos com a mesma ferramenta não irritam.

---

### Tópico 112 — Tela, controle e resoluções

**O que existe hoje:** tela limpa feita. Faltam ícones 3D em três telas, escala, controle de videogame e conferir tamanhos.

**Depende de:** 109.

**Alterar:** `src/ui/hud/*`, `src/ui/screens/{collection,plaza-map,achievements,options}.ts`, `src/ui/styles/*`, `src/app/quick-shop.ts`, `src/input/gamepad.ts`, `src/config/{gamepad,settings}.ts`, `src/render/targets-view.ts`

**Como fazer:**
1. Contorno claro no que dá para puxar, só na mira e a menos de 2,5 m.
2. Ícones 3D na coleção, no mapa e nas conquistas.
3. Escala da interface de 80 a 140%.
4. Controle: gatilho limpa, um botão abre os cartões, direcional escolhe, outro compra. Jogar 5 minutos sem teclado.
5. Fotos de todas as telas em 1280 × 720, 1280 × 800, 1600 × 900 e 2560 × 1440. Nada cortado e nada com rolagem.
6. Nenhuma palavra "camada" e nenhuma frase com mais de 5 palavras durante o jogo.
7. Tecla H esconde tudo, inclusive a mira, para gravar vídeo.

**Pronto quando:** a página de fotos das telas não tem defeito nos 4 tamanhos.

---

### Tópico 113 — Salvar e abrir

**O que existe hoje:** versão 6 converte, e salvar no meio de uma passada funciona.

**Depende de:** 112.

**Alterar:** `src/platform/{migrations,save-schema}.ts`, `src/sim/snapshot.ts`, `src/ui/screens/menu.ts`, `src/locales/pt-BR.ts`

**Como fazer:**
1. Aviso curto para partida antiga: "A praça mudou. Seu dinheiro e suas melhorias continuam." Uma vez só.
2. Testar com um arquivo real de cada versão que o dono tiver. Pedir a ele a cópia.
3. Fechar e abrir: no meio de um monte, de um objeto grande, do ralo, da onda, no final e com 97%.
4. Fechar à força durante o salvamento: a partida anterior continua inteira.

**Pronto quando:** a tabela dos 8 casos está no registro, todos com o resultado.

---

### Tópico 114 — Apagar o que sobrou

**O que existe hoje:** o lote 5 trocou quase tudo, e nada foi apagado.

**Por que importa:** código morto confunde o próximo lote e aumenta o jogo.

**Depende de:** 113.

**Como fazer:**
1. Procurar o que ninguém usa: `layers.ts`, ações antigas, efeitos de tela inteira, ferramentas sem uso, sons provisórios, textos, estilos e ícones antigos, `art/prototipo/` do lote 4.
2. **Mostrar a lista com o tamanho e esperar o sim.** Um commit por assunto.
3. Modelos fora de uso saem de `public/`, mas o gerador continua em `art/`.
4. Arquivo com mais de 300 linhas: dividir por assunto.
5. Atualizar `docs/jogo.md`, `docs/tecnico.md` e as metas do `CLAUDE.md`. Se um documento contradiz o jogo, perguntar qual vale.

**Não entra aqui:** mudar comportamento.

**Pronto quando:** `make check` e `make fotos` dão o mesmo resultado de antes, e o tamanho final está anotado antes e depois.

---

### Tópico 115 — Abrir rápido e aguentar horas

**Depende de:** 114.

**Alterar:** `src/app/main.ts`, `src/render/model-loader.ts`, `scripts/medir.ts`

**Como fazer:**
1. Abertura em até 6 s na máquina do dono. Carregar só o que a praça usa.
2. Se passar, comprimir modelos com Meshopt. É biblioteca nova: pedir aprovação, com o ganho medido.
3. Robô desenhado por 3 horas em tempo acelerado: memória, número de materiais e quadros estáveis do começo ao fim. O jogo do estádio recebe crítica por travar depois de 20 minutos.
4. 50 vezes abrir, sair para o menu e abrir de novo.
5. Medição final dos 3 níveis, com a coluna do lote 5 ao lado.

**Pronto quando:** a hora 3 tem os mesmos quadros da hora 0, com até 5% de diferença.

---

### Tópico 116 — Jogar e decidir (portão)

**O que precisa acontecer:** uma partida inteira do dono e 5 pessoas de fora, com respostas escritas. É o tópico 100 do lote 5.

**Depende de:** 115.

**Criar:** `docs/progresso/relatorios/teste-lote-6.md`

**Como fazer:**
1. O dono joga do começo ao fim.
2. Cinco pessoas jogam 20 minutos, sem explicação. Pelo menos duas em PC simples.
3. Gravar o primeiro minuto de cada uma.
4. Perguntas:
   - O que você pensou ao ver a praça?
   - Em uma frase, que jogo é esse?
   - Limpar é gostoso, de 0 a 10?
   - Teve compra que não fez diferença?
   - Quando deu vontade de parar?
   - Compraria por US$ 5?
5. O dono grava 20 s do começo. Dá para entender sem narração?
6. Corrigir só o que 2 ou mais pessoas disserem.

**Continuar se:** limpar tem média 7 ou mais, 4 das 5 começam sozinhas em até 10 s e 4 das 5 querem jogar mais.

**Ajustar se:** a média ficar entre 5 e 7. Refazer 104 a 106.

**Parar se:** a maioria larga antes dos 10 minutos.

**Pronto quando:** a decisão está escrita: seguir para `lancamento.md`, ajustar ou parar.

## Fora deste lote

- Modo Live, com o chat sujando a praça.
- Máquinas que limpam sozinhas.
- `plaza-large`.
- Nome final. "10.000 lixos" não combina mais com o contador de 1.000.000. Decidir antes da página da Steam.
