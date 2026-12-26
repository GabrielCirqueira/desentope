# Roadmap — Lote 18: a lama que dá gosto de limpar

Tópicos 329 a 347. Progresso em `PROGRESSO_ROADMAP_18.md`.

## O que o dono pediu

> "melhore essa lama, isso tá muito ruim, não tá satisfatório, e tá muito feio essa lama e quando você limpa ela"

Pediu também o lote com os erros e melhorias vistos na segunda gravação (26/12, 5min33, Ultra).

## O alvo

Em `docs/referencia/lama-nova/` há uma demonstração que funciona, feita com o mesmo Three.js do jogo. Ela é o alvo de aparência e de sensação. **Copie o resultado, não o arquivo:** o jogo tem a própria grade, água, luz e níveis de gráfico.

- `lama-material.js`: material da lama, do piso, da onda e a passada na placa de vídeo.
- `lama.js`: movimento, onda, torrões, luz de bloco e som.
- `lama-aprovada.png`: **a aparência que o dono aprovou em 26/12**, no Normal, com a grossura no máximo. Vale mais que as outras imagens.
- `lama-antes-e-depois.jpg`: o jogo de hoje e a demonstração, com a lama mais fina.
- Testada com o Three.js 0.180, sem placa de vídeo de verdade. Mesmo assim o Leve rodou perto de 50 quadros por segundo em resolução reduzida. O custo dentro do jogo ainda não foi medido. Confira na versão do jogo se os trechos que o material procura continuam com o mesmo nome.
- Para abrir: rode um servidor local na pasta. O `index.html` baixa o Three.js da internet.

## O que há de errado na lama de hoje

| O que se vê | Quando | Tópico |
|---|---|---|
| Tinta mostarda lisa, sem altura nem brilho | sempre | 332 |
| Risco branco e manchas rosadas na borda | 0:59, 1:21 | 332 |
| Borda em degraus, faixa que não segue o Escovão | 2:37 | 331 |
| Véu cinza-esverdeado e ilhas de resto | 0:59, 2:41 | 333 |
| Rolo parece uma ripa flutuando, mais larga que o Escovão | 1:15, 5:16 | 334 |
| Chão limpo verde, coberto por reflexo torto | 1:34 | 335 |
| Mancha em pé no ar | 2:48, 3:34, 3:50 | 336 |

## Modo direto

Faça um tópico por vez, na ordem, sem pedir confirmação. Pare só se:

1. a meta de ritmo do 346 não fechar com os ajustes permitidos;
2. a lama nova passar do limite de quadros do 332 mesmo depois de diminuir a malha e a máscara;
3. um jogo salvo antigo não abrir.

## Regras do lote

1. Um commit por tópico, na `main`, com os testes passando.
2. Preço e resistência não sobem. A pá e a venda não mudam de tempo.
3. Número em `src/configuracao/`, texto em `src/textos/pt-BR/`.
4. As regras mudam o estado; desenho, painel e som só leem.
5. Nada é criado a cada quadro. Torrões e luzes saem de reservas prontas.
6. Efeito novo obedece a tremor, balanço, reduzir brilhos e limpar com um clique.
7. A grade salva, a ordem das listas e `versaoDoMapa` não mudam.
8. Se um arquivo citado tiver outro nome, use o atual e anote. Este roteiro foi escrito pela documentação, sem acesso ao código.
9. Sem biblioteca nova. Não apague modelos nem sons. O som todo fica em até 28 MB.
10. Não abra janela na minha tela.
11. Não afrouxe teste para passar.

## Índice

| # | Tópico | Tipo |
|---|---|---|
| | **A. Base** | |
| 329 | Ponto de volta e números de hoje | conferir |
| 330 | Parede é parede | corrigir |
| | **B. Lama nova** | |
| 331 | A máscara fina da lama | criar |
| 332 | Lama grossa e molhada | trocar |
| 333 | Passou, limpou | trocar |
| 334 | A onda de lama na frente | trocar |
| 335 | O chão limpo é o prêmio | trocar |
| 336 | Manchas deitadas no chão | corrigir |
| 337 | O ritmo e o som da limpeza | ajustar |
| | **C. Missões que guiam** | |
| 338 | A missão segue você | trocar |
| 339 | Mostrar a sujeira que falta | criar |
| 340 | Chamado que vale a pena e prêmio na medida | ajustar |
| | **D. Ferramentas e loja** | |
| 341 | A ferramenta certa | corrigir |
| 342 | A loja fala a verdade | corrigir |
| 343 | Cada nível da marreta muda algo | ajustar |
| | **E. Acabamento** | |
| 344 | Acertos menores | corrigir |
| 345 | Gente e bichos no Ultra | corrigir |
| | **F. Fechar** | |
| 346 | Ritmo e dinheiro | ajustar |
| 347 | Conferir tudo e entregar | conferir |

## Checklist

- [x] **329. Ponto de volta e números de hoje**
- [x] **330. Parede é parede**
- [ ] **331. A máscara fina da lama**
- [ ] **332. Lama grossa e molhada**
- [ ] **333. Passou, limpou**
- [ ] **334. A onda de lama na frente**
- [ ] **335. O chão limpo é o prêmio**
- [ ] **336. Manchas deitadas no chão**
- [ ] **337. O ritmo e o som da limpeza**
- [ ] **338. A missão segue você**
- [ ] **339. Mostrar a sujeira que falta**
- [ ] **340. Chamado que vale a pena e prêmio na medida**
- [ ] **341. A ferramenta certa**
- [ ] **342. A loja fala a verdade**
- [ ] **343. Cada nível da marreta muda algo**
- [ ] **344. Acertos menores**
- [ ] **345. Gente e bichos no Ultra**
- [ ] **346. Ritmo e dinheiro**
- [ ] **347. Conferir tudo e entregar**

## Detalhamento

### Tópico 329 — Ponto de volta e números de hoje

**O que existe hoje.** O Lote 17 fechou com a praça em cerca de 1h35 e o Ultra em 118 quadros por segundo.

**Por que importa.** Sem o número de antes, ninguém sabe se a lama nova custou caro.

**Depende de:** nada.

**Criar:** `PROGRESSO_ROADMAP_18.md`.

**Como fazer**

1. Confira que o 327 e o 328 do Lote 17 fecharam. Se não, feche antes.
2. Crie a marca `antes-do-lote-18` no git.
3. Guarde: `make balance`, os quadros por segundo em Leve, Normal e Ultra, e o custo do desenho do lodo sozinho.
4. Tire 6 fotos do lodo no mesmo lugar e na mesma câmera: cheio, meia passada, passada inteira, borda, embaixo de um monte tirado e área limpa. Repita nos três níveis de gráfico.

**Não entra aqui.** Nenhuma mudança no jogo.

**Testes**

- Os testes de hoje passam.

**Pronto quando** as fotos e os números estão no arquivo de progresso.

### Tópico 330 — Parede é parede

**O que existe hoje.** Em 4:09 a 4:17 e 4:24 a 4:26 a pessoa atravessa a frente das lojas e anda dentro dos prédios, que são ocos.

**Por que importa.** É o erro mais grave do vídeo: mostra que o cenário é de mentira.

**Depende de:** 329.

**Alterar:** `src/regras/jogador/obstaculos.ts`, o arquivo que monta os prédios em volta da praça, da feira e do parque.

**Criar:** `testes/regras/jogador/paredes.test.ts`.

**Como fazer**

1. Descubra primeiro por que passa: falta obstáculo, o obstáculo é menor que o modelo, ou some quando a loja abre ou é consertada. Anote a causa.
2. Todo prédio, muro, banca e barraca fechada tem obstáculo com a medida da base do modelo. Porta de loja não é passagem.
3. Passo grande não pula parede: divida o movimento quando ele passar de metade do raio do jogador.
4. A câmera não chega a menos de 25 cm de uma parede. Ajuste o plano de corte próximo se ainda der para ver por dentro.
5. Se um jogo salvo abrir com a pessoa dentro de um prédio, leve-a para o ponto livre mais próximo.

**Não entra aqui.** Não criar interior de loja.

**Testes**

- Um robô anda contra cada parede das três regiões, de 20 em 20 cm, a pé e correndo, com lojas fechadas e abertas: zero passagens.
- Toda área, ralo, caçamba, banca, loja e pedido continua alcançável a pé.
- Jogo salvo dentro de uma parede abre do lado de fora.

**Pronto quando** o robô não entra em nenhum prédio e nada ficou preso.

### Tópico 331 — A máscara fina da lama

**O que existe hoje.** O lodo é uma grade de 512 por 512, com casas de 10 cm. O desenho usa essa grade direto, e por isso a borda sai em degraus e borrões, e a faixa limpa não acompanha a largura do Escovão.

**Por que importa.** Tudo o que vem depois depende de uma borda lisa e no lugar certo.

**Depende de:** 329.

**Alterar:** `src/desenho/lodo/lodo.ts`, `src/configuracao/lodo/lodo.ts`.

**Criar:** `src/desenho/lodo/mascara-da-lama.ts`, `testes/desenho/lodo/mascara-da-lama.test.ts`.

**Como fazer**

1. **A regra não muda de tamanho.** A grade de 512 continua sendo a verdade: paga, salva e conta a porcentagem.
2. Crie uma textura só de desenho: 2048 por 2048 (2,5 cm) no Ultra e 1024 no Normal. No Leve, use a grade de hoje com borda suavizada.
3. Canais: espessura, molhado, direção da passada e cordão da beirada.
4. A passada é pintada na placa de vídeo com a posição, a direção e a largura de verdade do Escovão. O código pronto é `FRAG_PASSADA`, em `docs/referencia/lama-nova/lama-material.js`.
5. Ao abrir um jogo salvo, monte a máscara a partir da grade, com suavização. Mangueira, ralo, enxurrada e qualquer outra coisa que mude a grade atualiza só o pedaço mexido.
6. Máscara e grade não podem discordar: a cada bloco fechado e a cada 2 segundos, corrija os pedaços mexidos em que a diferença passar de 25%.
7. Atualize só o retângulo em volta do Escovão e do chão que ainda está secando, nunca a textura inteira a cada quadro.

**Não entra aqui.** Não aumentar a grade salva nem mexer em `versaoDoMapa`.

**Testes**

- Abrir um jogo salvo de antes do lote dá a mesma porcentagem de limpeza.
- Depois de 200 passadas ao acaso, a máscara e a grade concordam em 98% das casas.
- Nada é criado na memória durante a passada.

**Pronto quando** a borda de uma passada reta sai reta, sem degrau, na largura da borracha.

### Tópico 332 — Lama grossa e molhada

**O que existe hoje.** A lama é uma tinta mostarda, lisa e borrada, sem altura e sem brilho. Tem a mesma cor dos montes. A borda tem um risco branco de mapa e manchas rosadas.

**Por que importa.** É a reclamação principal: "tá muito feio essa lama".

**Depende de:** 331.

**Alterar:** `src/desenho/lodo/lodo.ts`, `src/desenho/lodo/espuma-da-borda.ts`, `src/configuracao/ambiente/luz-realista.ts`, o material do piso.

**Criar:** `src/desenho/lodo/material-da-lama.ts`, `src/configuracao/lodo/aparencia-da-lama.ts`.

**Como fazer**

1. O alvo é a demonstração: abra `docs/referencia/lama-nova/index.html` por um servidor local e compare lado a lado. O material pronto é `materialDaLama`.
2. **Cor:** marrom chocolate escuro. Fundo dos buracos quase preto e molhado, alto mais claro e fosco. Nada de mostarda nem de verde.
3. **Altura:** grossa, como o dono aprovou em `lama-aprovada.png`: `uEsp` em 1,87, o que dá uns 14 cm em média e até uns 22 cm nos montinhos. No Ultra e no Normal, use uma malha só em volta do jogador (12 por 12 metros, pontos a cada 4 cm no Ultra e 8 cm no Normal), que anda em passos do tamanho da própria grade para não tremer. Longe dela, o piso pinta a mesma cor e o mesmo relevo falso, com troca suave no último metro.
4. **Molhado:** reflexo do sol nas partes baixas, sem pontinhos brancos piscando de longe.
5. **Beirada:** barranco inclinado e escuro, com sombra no piso limpo. Na demonstração, com essa grossura, a beirada sai com dentes e pontas viradas. No jogo ela tem de sair lisa: alargue o barranco junto com a grossura e aperte a malha perto da borda. Apague o risco branco e as manchas rosadas.
6. **Leve:** cor lisa nova, borda suave e uma faixa escura fingindo a sombra. Sem malha.
7. **Iluminação Cartoon:** mesma forma, com dois tons e sem reflexo fino.
8. Embaixo de um monte tirado, a lama aparece igual à do resto. Some o halo escuro e o círculo com borda.
9. **Não calcule ruído a cada quadro.** A primeira demonstração fazia isso e travou o navegador do dono. Asse uma vez, ao abrir o jogo, uma textura com altura, inclinação e cor (`FRAG_ASSA`). Depois, cada ponto lê 1 vez essa textura e 3 vezes a máscara. No teste sem placa de vídeo, o quadro caiu de 2.199 para 277 milésimos no Normal e 32 no Leve.
10. Desenhe a lama antes do piso, para não pintar duas vezes o que ela cobre. No Leve, piso e lama são um desenho só (`materialLeve`).
11. Se a sola do jogador afundar, tudo bem. Mochila, ferramenta, peças soltas, raros e montes não podem ficar enterrados: com 14 cm isso é fácil de acontecer. Confira os objetos baixos e, se preciso, afine a lama em volta deles.

**Não entra aqui.** Não mudar a cor dos montes nem o tamanho das áreas.

**Testes**

- Fotos nos mesmos 6 pontos do 329, nos três níveis e nas duas iluminações.
- O jogo abre no máximo 1 segundo mais devagar, contando assar a textura e preparar os materiais.
- A malha não treme nem pula ao andar 20 metros.
- O Ultra, com lama na tela toda, perde no máximo 8% de quadros. O Normal perde no máximo 5% e o Leve, nada.

**Pronto quando** as fotos lado a lado com a demonstração mostram a mesma lama: grossa, escura e molhada.

### Tópico 333 — Passou, limpou

**O que existe hoje.** Uma passada deixa um véu cinza-esverdeado, ilhas ovais e restos. Precisa passar de novo, e não dá para saber se está limpo.

**Por que importa.** Limpar só é gostoso quando a faixa sai perfeita atrás do Escovão.

**Depende de:** 331.

**Alterar:** `src/regras/lodo/escovao/escovao.ts`, `src/regras/lodo/apagar-lodo.ts`, `src/regras/lodo/protecao-do-lodo.ts`, `src/configuracao/lodo/escovoes.ts`.

**Criar:** `src/regras/lodo/escorrer-fiapo.ts`, `testes/regras/lodo/uma-passada.test.ts`.

**Como fazer**

1. Uma passada limpa a faixa inteira, da ponta à ponta da borracha. Não sobra véu.
2. **A força vira velocidade.** Onde a força não vence a lama, o Escovão anda mais devagar em vez de deixar resto. O ritmo em metros quadrados por segundo fica igual ao de hoje, medido no 329. Ele nunca anda a menos de 60% do passo normal: se a conta pedir menos, aceite limpar um pouco mais rápido.
3. **Fiapo escorre sozinho.** Tira de lama com menos de 20 cm entre dois lados limpos some em 1 segundo e paga normal. Vale só para tira tocada pelo Escovão nos últimos 5 segundos.
4. **Ilha pequena também.** Resto isolado com menos de 0,15 m² perto da passada escorre junto.
5. Quando ainda houver pouca lama por outro motivo, como a mangueira, desenhe riscos finos marrons no sentido da passada, nunca um véu.
6. Embaixo de monte a lama continua protegida, mas acompanha a base do monte. A proteção acaba no instante em que o monte some.

**Não entra aqui.** Não mudar quanto cada casa de lama paga.

**Testes**

- Uma passada reta de 5 m deixa 0 casas sujas na faixa.
- Passadas lado a lado com 10 cm de falha ficam limpas em 1 segundo.
- O dinheiro total da lama por área é igual ao de hoje.
- Os metros quadrados por segundo de cada nível do Escovão ficam a até 10% dos de hoje, fora os que bateram no limite de 60%.

**Pronto quando** dá para limpar uma área sem voltar atrás para catar resto.

### Tópico 334 — A onda de lama na frente

**O que existe hoje.** O rolo é uma ripa marrom, fina e reta, que sai até o dobro da largura do Escovão e flutua. Os torrões são bolinhas pretas no ar.

**Por que importa.** É a parte que você olha o tempo todo enquanto limpa.

**Depende de:** 332 e 333.

**Alterar:** `src/desenho/lodo/rolo-de-lodo.ts`, `src/desenho/efeitos/gotas.ts`, `src/configuracao/lodo/sensacao-de-limpar.ts`.

**Criar:** `testes/desenho/lodo/onda-de-lama.test.ts`.

**Como fazer**

1. Use `materialDoRolo`: um monte só, com caroços, **preso à borracha e nunca mais largo que ela**.
2. Começa em 2 cm e cresce até uns 25 cm em 3 a 4 metros de lama. Gira conforme anda.
3. Encosta no chão. Nada de vão embaixo.
4. Cheio, transborda pelas duas pontas e deixa o cordão na beirada. No chão limpo, o cordão some em 1 segundo.
5. Ao soltar o botão, virar rápido ou erguer, a onda se desfaz em torrões de 2 a 7 cm, achatados ao cair, da mesma cor da lama. Eles somem em 0,7 segundo.
6. O Escovão pesa mais com a onda cheia: anda até 15% mais devagar, inclina para trás e treme de leve. Obedece à opção de tremor. Esse peso já entra na conta de velocidade do 333.
7. Leve: a mesma onda com metade dos pontos e no máximo 20 torrões.

**Não entra aqui.** O tamanho da onda não paga nem tira dinheiro.

**Testes**

- A largura da onda é menor ou igual à da borracha em todos os níveis.
- Nenhum torrão fica parado no ar.
- Os torrões saem de uma reserva fixa.

**Pronto quando** numa foto de lado, a onda encosta no chão e na borracha.

### Tópico 335 — O chão limpo é o prêmio

**O que existe hoje.** O chão limpo fica verde, embaixo de um reflexo forte e torto dos prédios. O brilho de bloco pronto é uma mancha amarelo-esverdeada.

**Por que importa.** Se o limpo não fica bonito, limpar não compensa.

**Depende de:** 332.

**Alterar:** `src/desenho/agua/agua.ts`, `src/desenho/agua/reflexo.ts`, `src/desenho/lodo/rastro-molhado.ts`, `src/configuracao/agua/agua-na-tela.ts`.

**Como fazer**

1. Onde a máscara diz limpo, a água fica rasa e transparente: a cor do piso aparece com pelo menos 80% da força. O verde só fica na água funda e longe.
2. O reflexo dos prédios cai para no máximo 15% olhando para baixo. Só perto do horizonte ele cresce.
3. Em cima da lama não há reflexo de prédio, só o brilho molhado dela.
4. Logo atrás do Escovão o piso fica escuro e brilhante, e em 4 segundos seca e clareia. O código é o `materialDoPiso`.
5. Bloco de 1 metro terminado: uma faixa de luz branca e fina corre por ele em 0,55 segundo. Apague a mancha amarela. Obedece à opção de reduzir brilhos.
6. Área terminada: a mesma faixa corre pela área inteira, uma vez.

**Não entra aqui.** A altura da água e o ralo não mudam.

**Testes**

- Foto do mesmo piso limpo antes e depois, vista do alto e de longe.
- A cor média do piso limpo na foto fica a até 20% da cor do piso seco.
- A praça toda limpa não ficou com cara de vazia: confira a foto do final.

**Pronto quando** na foto, dá para dizer em 1 segundo onde está limpo e onde está sujo.

### Tópico 336 — Manchas deitadas no chão

**O que existe hoje.** A ferrugem é uma placa grossa com lados. O óleo tem faixas de neon e fica em pé no ar, em cima do banco e na porta do carro (2:48, 3:34 e 3:50).

**Por que importa.** Parece defeito, e é: o óleo do banco pode ser o que prende a missão do capítulo 3.

**Depende de:** 332.

**Alterar:** `src/desenho/lodo/mancha.ts`, a regra que coloca as manchas no mapa.

**Criar:** `testes/regras/lodo/manchas-no-chao.test.ts`.

**Como fazer**

1. Mancha é pintura no piso, sem grossura, com a borda comida por ruído. Não aparece em banco, carro, poste ou parede.
2. Mancha que cairia em cima de um objeto vai para o ponto de chão livre mais próximo. Isso acontece ao desenhar e ao mirar, sem mudar a lista salva.
3. Óleo: preto brilhante com um reflexo colorido bem fraco, só de lado. Ferrugem: laranja escuro, fosca, com respingos.
4. Ao esfregar, ela perde a cor de fora para dentro e a espuma sai suja. Some de vez, sem sobrar contorno.
5. O aviso "Limpe em volta" não aparece enquanto a mancha está saindo.

**Não entra aqui.** Não mudar quantas manchas existem nem quanto pagam.

**Testes**

- Nenhuma mancha fica a mais de 2 cm do chão, nas três regiões.
- Toda mancha dá para alcançar e limpar.
- Jogo salvo com mancha pela metade continua de onde parou.

**Pronto quando** não há mancha no ar e todas podem ser limpas.

### Tópico 337 — O ritmo e o som da limpeza

**O que existe hoje.** O som do Lote 17 já entrou e é mais alto que os passos. Falta combinar com a lama nova.

**Por que importa.** Imagem e som precisam dizer a mesma coisa no mesmo instante.

**Depende de:** 333, 334 e 335.

**Alterar:** `src/configuracao/lodo/sensacao-de-limpar.ts`, o arquivo de som do Escovão.

**Como fazer**

1. Som de lama grossa sobe com a quantidade tirada agora, e o atrito sobe com a velocidade. Em chão limpo fica só a borracha, bem baixa.
2. Bloco fechado: nota no mesmo quadro da faixa de luz. Blocos seguidos em até 1,2 segundo sobem a escala, com teto na oitava nota.
3. Onda se desfazendo: som de torrão no volume do tamanho dela.
4. A soma do dinheiro aparece uma vez por segundo, junto, em vez de um número por pedaço.

**Não entra aqui.** Não criar som novo: use os do pacote do Lote 17.

**Testes**

- Nota e luz do bloco saem no mesmo quadro.
- No máximo 8 sons de limpeza ao mesmo tempo.

**Pronto quando** 20 segundos limpando não cansam nem ficam mudos.

### Tópico 338 — A missão segue você

**O que existe hoje.** O cartão ficou no "Capítulo 3, Garrafas, falta 2%" o vídeo inteiro, enquanto o trabalho era em Concreto, Metal e Pneus. O mesmo conserto apareceu duas vezes no cartão.

**Por que importa.** Um cartão que fala de outro lugar é ignorado.

**Depende de:** 329.

**Alterar:** as regras de missão e o cartão criados nos tópicos 320 e 321 do Lote 17.

**Criar:** `testes/regras/missoes/missao-da-area.test.ts`.

**Como fazer**

1. O cartão tem três linhas, sempre nesta ordem: **Aqui** (a área em que você está e o que falta nela), **Capítulo** (a história) e **Chamado** (um morador ou conserto perto).
2. A linha Aqui troca depois de 3 segundos dentro da outra área, para não piscar na divisa.
3. Capítulo não trava em sobra: quem passa de 95% numa área já recebe o capítulo seguinte. A sobra vira uma linha de "Pendências" no caderno.
4. Capítulo concluído nunca volta. Se fechar o 4 antes do 3, o cartão mostra o 3 com o que falta de verdade, sem repetir a faixa de vitória.
5. O mesmo objetivo aparece uma vez só.

**Não entra aqui.** Não mudar o conteúdo dos capítulos.

**Testes**

- Repita o caminho do vídeo: Garrafas em 98%, trabalho em Metal. O cartão fala de Metal.
- Concluir capítulos fora de ordem não repete aviso.
- Jogo salvo do Lote 17 abre no capítulo certo.

**Pronto quando** em qualquer ponto do mapa, a primeira linha fala do que está na sua frente.

### Tópico 339 — Mostrar a sujeira que falta

**O que existe hoje.** Com 98%, o jogo diz "falta 2%" e não diz onde.

**Por que importa.** Procurar resto por minutos é o que faz a pessoa fechar o jogo.

**Depende de:** 336 e 338.

**Alterar:** `src/regras/lodo/lodo-que-conta.ts`, as regras de porcentagem da área.

**Criar:** `src/regras/areas/onde-esta-o-resto.ts`, `src/desenho/areas/brilho-do-resto.ts`.

**Como fazer**

1. **Ache a causa primeiro.** Na praça do robô, liste o que sobra em Garrafas e Madeira a 98%. Se for algo que não dá para limpar, conserte isso.
2. A partir de 95%, uma seta na beira da tela aponta para o resto mais próximo, e ele ganha um contorno claro que pulsa devagar.
3. O cartão diz o quê e quanto: "Falta: 1 mancha e 6 peças".
4. A partir de 99%, com só lama solta faltando, ela escorre para o ralo e a área fecha.
5. Resto dentro de objeto, parede ou lugar sem acesso conta como limpo e vai para o registro de erros.

**Não entra aqui.** Sem mapa novo.

**Testes**

- As 8 áreas da praça, a feira e o parque chegam a 100% com o robô seguindo só a seta.
- Da marca de 95% até 100%, o robô leva no máximo 90 segundos por área.

**Pronto quando** nenhuma área para em 98%.

### Tópico 340 — Chamado que vale a pena e prêmio na medida

**O que existe hoje.** Seu Jorge chamou o vídeo inteiro e foi ignorado: nada dizia o que ele queria. Já um conserto de $1.200, de 2 segundos, fechou o capítulo e pagou $32.959.

**Por que importa.** Um não convida, o outro paga demais por quase nada.

**Depende de:** 338.

**Alterar:** os textos e regras de pedidos, a regra de prêmio de capítulo.

**Como fazer**

1. A linha Chamado diz quem, o quê, quanto e a distância: "Seu Jorge: 3 pneus da calçada, $2.400, a 18 m".
2. Um chamado por vez. Ignorado por 4 minutos, dá lugar a outro e volta mais tarde.
3. O prêmio do capítulo se divide pelos objetivos: cada um paga a sua parte na hora, e o último paga no máximo 40%.
4. **O total do capítulo não muda.** Capítulo que já estava em andamento no jogo salvo paga só o que falta.
5. O conserto ganha uma ação de verdade: segurar por 2 a 3 segundos, com peça encaixando em três tempos.

**Não entra aqui.** Não aumentar nenhum preço.

**Testes**

- A soma paga por capítulo é igual à de hoje.
- Jogo salvo no meio do capítulo não paga duas vezes.

**Pronto quando** o último objetivo não paga mais que 40% do capítulo.

### Tópico 341 — A ferramenta certa

**O que existe hoje.** Com a pá na mão o jogo destaca a marreta (0:24). Com a marreta, destaca a pá (0:38).

**Por que importa.** Conselho que muda toda hora não é conselho.

**Depende de:** 329.

**Alterar:** a regra que sugere a ferramenta e o cinto do painel.

**Criar:** `testes/regras/ferramentas/sugestao.test.ts`.

**Como fazer**

1. A sugestão olha o alvo e os níveis que a pessoa tem, e escolhe a que tira mais por segundo **na prática**.
2. Só sugere trocar se a outra for pelo menos 25% melhor. Se a da mão serve, não destaca nada.
3. A sugestão fica firme por 3 segundos e não muda enquanto a pessoa bate.
4. A marreta mostra "Segure: Bater", não "Clique: Puxar". Confira a frase de cada ferramenta.

**Não entra aqui.** Não trocar de ferramenta sozinho.

**Testes**

- Para cada alvo e cada par de níveis, seguir a sugestão nunca leva a uma segunda sugestão de volta.

**Pronto quando** trocar pela sugerida apaga o destaque.

### Tópico 342 — A loja fala a verdade

**O que existe hoje.** A pá aparece com "89,6 na faixa clara" e tira umas 3 por segundo. A marreta promete 12,1 e tira perto de 6,8. "Faltam 11 níveis" aparece numa ferramenta que vai até o 10.

**Por que importa.** Quem gasta $226 mil e recebe metade se sente enganado.

**Depende de:** 329.

**Alterar:** a tela de melhorias, `src/configuracao/ferramentas/`.

**Criar:** `testes/regras/loja/numeros-da-loja.test.ts`.

**Como fazer**

1. O número da loja vem de uma medição, não de uma fórmula: um robô bate por 20 segundos no material principal daquele nível e guarda peças por segundo.
2. A loja mostra só dois números: agora e depois. Some a "faixa clara".
3. Se o número medido da marreta ficar abaixo do prometido, aumente a ferramenta, não baixe a promessa.
4. "Faltam N níveis" conta até o nível 10. No máximo, mostra "No máximo".
5. A linha de quadros por segundo não cobre o texto da loja.

**Não entra aqui.** Não aumentar preço.

**Testes**

- Para toda ferramenta e nível, o número da loja fica a até 10% do medido.
- Nenhum texto passa do nível 10.

**Pronto quando** promessa e medição batem em todas as ferramentas.

### Tópico 343 — Cada nível da marreta muda algo

**O que existe hoje.** Do nível 5 para o 6 foram $226 mil por 17% a mais.

**Por que importa.** Compra cara precisa ser vista no primeiro golpe.

**Depende de:** 342.

**Alterar:** `src/configuracao/ferramentas/`, o desenho do golpe da marreta.

**Como fazer**

1. Cada nível dá pelo menos 25% a mais de peças por segundo que o anterior, medido.
2. Mudanças visíveis: no 3, rachaduras; no 5, o golpe abala o monte vizinho e solta de 1 a 3 peças; no 7, onda de poeira em volta; no 9, o monte pequeno cai em um golpe.
3. O primeiro golpe depois da compra vem com o efeito novo mais forte, uma vez.
4. A loja escreve a mudança em uma frase curta: "Abala o monte do lado".
5. Faça a mesma conferência no machado e no Escovão. Onde um nível der menos de 15%, corrija.

**Não entra aqui.** Não mexer na pá nem na venda.

**Testes**

- Tabela nível por nível, antes e depois.
- A pá continua sendo a melhor no lixo leve, e a marreta no concreto.

**Pronto quando** nenhum nível dá menos de 15% a mais, e a marreta dá 25%.

### Tópico 344 — Acertos menores

**O que existe hoje.** Pequenos defeitos vistos no vídeo.

**Por que importa.** Juntos, dão cara de inacabado.

**Depende de:** 330.

**Alterar:** cada arquivo do defeito.

**Como fazer**

1. A calçada perto da rua está sem textura (4:27).
2. "Ainda aguenta." aparece duplicado perto do balanço (5:01).
3. O número de quadros por segundo só aparece com a opção ligada e fica num canto livre.
4. Procure outros textos repetidos no mesmo quadro e conserte.

**Não entra aqui.** Não refazer o painel.

**Testes**

- Foto de cada ponto, antes e depois.

**Pronto quando** os três defeitos não aparecem mais.

### Tópico 345 — Gente e bichos no Ultra

**O que existe hoje.** Em 4:36 o padeiro do Ultra ainda é o antigo.

**Por que importa.** No Ultra, metade das pessoas ficou com a cara antiga.

**Depende de:** 329.

**Alterar:** os 6 modelos do Ultra: homem, padeiro, menino, senhora, cachorro e gato.

**Como fazer**

1. Se o pacote `ultra-gente-e-bichos.zip` ainda não foi aplicado, siga o `PROMPT-RITMO-E-ULTRA.md` dele. Se já foi e o padeiro continua antigo, ache por quê.
2. Se o pacote não estiver na pasta, anote, siga em frente e avise no fim.

**Não entra aqui.** Não refazer modelos.

**Testes**

- Foto de perto de cada um dos 6: tecido na roupa, pelo no bicho, pele no rosto.

**Pronto quando** os 6 aparecem novos no Ultra, ou o motivo está anotado.

### Tópico 346 — Ritmo e dinheiro

**O que existe hoje.** Metas de hoje: só limpando de 1h20 a 1h50, fazendo tudo de 1h25 a 1h55, venda até 12% do tempo.

**Por que importa.** Limpar em uma passada, fechar os 98% e a marreta mais forte encurtam o jogo.

**Depende de:** 337, 340 e 343.

**Alterar:** `src/configuracao/lodo/escovoes.ts`, `src/configuracao/ferramentas/`.

**Como fazer**

1. Rode as 10 partidas de cada jeito e compare com o 329.
2. Se ficar curto, primeiro baixe a velocidade do Escovão nos níveis altos, até 10%. Depois, reduza o ganho da marreta, sem passar do piso de 25% por nível.
3. Se ainda faltar, pare e me mostre a tabela. Não endureça o lixo.

**Não entra aqui.** Preço e resistência não sobem.

**Testes**

- `make balance` inteiro.

**Pronto quando** todas as metas de hoje fecham.

### Tópico 347 — Conferir tudo e entregar

**O que existe hoje.** Nada.

**Por que importa.** É a hora de pegar o que escapou.

**Depende de:** todos.

**Alterar:** `docs/funcionalidades/lodo-e-escovao.md`, os outros documentos mexidos.

**Como fazer**

1. Rode a conferência completa do projeto.
2. Compare os quadros por segundo e as 6 fotos com o 329, nos três níveis.
3. Abra três jogos salvos antigos: começo, meio e fim.
4. Atualize os documentos e apague o código da lama antiga que ficou sem uso.
5. Gere a versão do jogo e entregue: tabela de antes e depois, fotos da lama e a lista do que eu preciso sentir jogando.

**Não entra aqui.** Nenhuma novidade.

**Testes**

- Todos os testes.

**Pronto quando** tudo verde e a entrega escrita.
