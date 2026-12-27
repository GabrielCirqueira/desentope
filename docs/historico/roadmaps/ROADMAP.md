# Roadmap — Lote 19: a Feira de verdade e o final que a praça merece

Tópicos 348 a 365. Progresso em `PROGRESSO_ROADMAP_19.md`.

## O que o dono pediu

> "analise a gameplay e os pontos de melhorias", sobre a gravação em que terminou a praça e entrou na Feira (27/12, 10min28, Ultra).

Depois da análise, aprovou este lote e a troca da lama roxa da Feira por marrom, com restos de fruta coloridos.

## O que a gravação mostrou

| O que se vê | Quando | Tópico |
|---|---|---|
| Feira sem parede, com o vazio à vista | 9:00, 9:39 | 349 |
| Lama e lixo da mesma cor roxa | 8:48 em diante | 350 |
| Fachadas iguais às da praça | 8:48 | 351 |
| 800.000 no contador e mochila de $7.834 | 8:48, 10:18 | 352 |
| Ralos de 8, 20 e 39 segundos | 3:15, 3:27, 3:53 | 353 |
| Uns 2 minutos até a última mancha | 4:33 a 6:35 | 354 |
| Final com painel na tela e foto com água verde | 7:00 a 7:27 | 355 |
| Quatro mochilas cheias sem cumprir o pedido | 1:30 a 2:48 | 357 |
| Pedido completo sem sujeira visível | 5:24 a 5:48 | 358 |
| Dentes e emenda na lama | 0:57, 9:48 | 359 |
| Onda quase duas vezes mais larga que o Escovão | 0:36, 2:03 | 360 |
| Faixas brancas no chão | 0:36, 9:54 | 361 |

Imagens em `docs/referencia/lote-19/`: `erros-da-gameplay.jpg` e `beirada-antes-e-depois.jpg`.

**O que já é bom e não muda:** o piso limpo, a cor da lama da praça, a pá, a venda e o ritmo do gancho.

## Modo direto

Faça um tópico por vez, na ordem, sem pedir confirmação. Pare só se:

1. a cidade inteira sair da faixa de tempo do 364;
2. fechar a Feira exigir mover áreas ou lixo de jogos salvos;
3. um jogo salvo antigo não abrir.

## Regras do lote

1. Um commit por tópico, na `main`, com os testes passando.
2. Preço e resistência não sobem. A pá e a venda não mudam de tempo.
3. Número em `src/configuracao/`, texto em `src/textos/pt-BR/`.
4. As regras mudam o estado; desenho, painel e som só leem.
5. Nada é criado a cada quadro.
6. Efeito novo obedece a tremor, balanço, reduzir brilhos e limpar com um clique.
7. A grade salva, a ordem do sorteio, a ordem das listas e `versaoDoMapa` não mudam.
8. Se um arquivo citado tiver outro nome, use o atual e anote. Este roteiro foi escrito pela documentação e pelo vídeo, sem acesso ao código.
9. Sem biblioteca nova. Não apague modelos nem sons.
10. Não abra janela na minha tela.
11. Não afrouxe teste para passar.
12. Mudou uma regra, atualize o documento dela em `docs/funcionalidades/`.

## Índice

| # | Tópico | Tipo |
|---|---|---|
| | **A. Base** | |
| 348 | Ponto de volta e números de hoje | conferir |
| | **B. A Feira** | |
| 349 | Fechar a rua da Feira | corrigir |
| 350 | A Feira marrom, com cor de fruta | trocar |
| 351 | Cara de feira | criar |
| 352 | Um começo que anima | ajustar |
| | **C. O final da praça** | |
| 353 | Ralo em 3 segundos | trocar |
| 354 | A última sujeira aparece | corrigir |
| 355 | O final que a praça merece | trocar |
| 356 | O caminho até a Feira | ajustar |
| | **D. Pedidos** | |
| 357 | Pedido que conta sozinho | trocar |
| 358 | Pedido que se entende | corrigir |
| | **E. Acabamento da lama** | |
| 359 | Beirada de lama sem dentes | corrigir |
| 360 | Escovão do tamanho da faixa | corrigir |
| 361 | A luz do chão limpo | corrigir |
| | **F. Painel** | |
| 362 | Cartão e lista de missões | corrigir |
| 363 | Aluguel que se sente | ajustar |
| | **G. Fechar** | |
| 364 | Ritmo e dinheiro | ajustar |
| 365 | Conferir tudo e entregar | conferir |

## Checklist

- [x] **348. Ponto de volta e números de hoje**
- [x] **349. Fechar a rua da Feira**
- [ ] **350. A Feira marrom, com cor de fruta**
- [x] **351. Cara de feira**
- [x] **352. Um começo que anima**
- [ ] **353. Ralo em 3 segundos**
- [ ] **354. A última sujeira aparece**
- [ ] **355. O final que a praça merece**
- [ ] **356. O caminho até a Feira**
- [ ] **357. Pedido que conta sozinho**
- [ ] **358. Pedido que se entende**
- [ ] **359. Beirada de lama sem dentes**
- [ ] **360. Escovão do tamanho da faixa**
- [ ] **361. A luz do chão limpo**
- [ ] **362. Cartão e lista de missões**
- [ ] **363. Aluguel que se sente**
- [ ] **364. Ritmo e dinheiro**
- [ ] **365. Conferir tudo e entregar**

## Detalhamento

### 348. Ponto de volta e números de hoje

**O que existe hoje.** O Lote 18 está no jogo. A praça levou 87 minutos na partida gravada.

**Por que importa.** Sem o número de antes não dá para saber o que mudou.

**Depende de:** nada.

**Criar:** `PROGRESSO_ROADMAP_19.md`.

**Como fazer**

1. Confira que o Lote 18 fechou. Se não, feche antes.
2. Crie a marca `antes-do-lote-19` no git.
3. Guarde `make balance` das três regiões e os quadros por segundo na praça e na Feira, nos três níveis.
4. Tire 8 fotos da Feira suja a partir do portão, uma a cada 45 graus, e uma vista de cima.

**Não entra aqui.** Nenhuma mudança no jogo.

**Testes**

- Os testes de hoje passam.

**Pronto quando** fotos e números estão no arquivo de progresso.

### 349. Fechar a rua da Feira

**O que existe hoje.** De alguns pontos a lama vai até o horizonte e se vê o vazio (9:00, 9:03, 9:39 e 9:48). De outros, os prédios aparecem.

**Por que importa.** É a primeira imagem da região nova, e parece jogo quebrado.

**Depende de:** 348.

**Alterar:** `src/configuracao/regioes/mapas/`, o mapa da Feira, `src/desenho/regioes/mapa.ts` e `src/desenho/regioes/juntar-pecas.ts`.

**Criar:** `testes/configuracao/regioes/mapa-fechado.test.ts`.

**Como fazer**

1. **Descubra a causa antes de mexer.** Ou o mapa não tem prédio daquele lado, ou os prédios existem e não são desenhados. Compare a vista de cima com o mapa e anote a resposta.
2. Se faltam no mapa: feche os lados com os prédios que já existem, com muro, lona de feira e caminhão parado para variar.
3. Se não são desenhados: conserte o corte de peças fora da tela ou a junção em blocos.
4. O piso e a lama terminam na calçada. Nada de lama depois dos prédios.
5. Atrás dos prédios, ponha a mesma cidade ao fundo da praça.
6. Faça a mesma conferência no Parque.
7. Mudou o mapa, rode `make luz`.

**Não entra aqui.** Não mover áreas, ralos, montes nem lugares vazios. A ordem das listas salvas não muda.

**Testes**

- De 200 pontos onde dá para pisar em cada região, 16 raios à altura dos olhos batem em algo antes de 80 m.
- Tudo continua alcançável a pé e com o carrinho.
- Jogo salvo no meio da Feira abre no mesmo lugar.

**Pronto quando** nas 8 fotos não se vê o vazio.

### 350. A Feira marrom, com cor de fruta

**O que existe hoje.** O lodo é roxo-escuro, e montes, caixas e pisos ficam da mesma cor. Não dá para ver o que é lixo.

**Por que importa.** A pessoa precisa bater o olho e saber onde ir. O dono aprovou a troca do roxo pelo marrom.

**Depende de:** 349.

**Alterar:** `src/configuracao/regioes/aparencia-das-regioes.ts`, `src/configuracao/lodo/aparencia-da-lama.ts`, a cor de sujeira dos montes da Feira.

**Como fazer**

1. A lama da Feira usa o marrom aprovado na praça, um pouco mais avermelhado, com folhas, cascas e bagaço espalhados por cima.
2. Os restos são só desenho, no próprio material ou em peças repetidas: laranja, amarelo, verde e vermelho, em até 8% do chão.
3. **Lixo se destaca da lama.** Os montes deixam ver a cor do material: madeira clara, folha verde, caixote azul e vermelho. A sujeira por cima cobre no máximo metade de cada peça.
4. Clareie a luz da Feira: a lama no sombreado não pode ficar preta.
5. Atualize a frase sobre o lodo arroxeado em `docs/funcionalidades/feira.md`.

**Não entra aqui.** Não mudar a lama da praça nem a quantidade de lixo.

**Testes**

- Foto em preto e branco: monte e lama têm pelo menos 25% de diferença de claridade.
- Conferir nos três níveis de gráfico e nas duas iluminações.
- O Ultra perde no máximo 3% de quadros.

**Pronto quando** olhando a foto por 2 segundos, dá para apontar os montes.

### 351. Cara de feira

**O que existe hoje.** A Feira repete as fachadas da praça: Bazar, Armazém e Quitanda, com os mesmos toldos.

**Por que importa.** Quem abriu a região quer ver um lugar novo.

**Depende de:** 349.

**Alterar:** o mapa da Feira, `src/configuracao/feira/vida-da-feira.ts`.

**Como fazer**

1. Use só modelos que já existem no projeto: caixotes, lonas, balança, caminhão, varal de lâmpada, bandeirinha e carrinho.
2. Duas fileiras de barracas quebradas e sujas formam a rua, ao lado dos 8 lugares vazios. Elas se endireitam quando a área fica limpa.
3. Fachadas da Feira: outra ordem de cores, placas de peixaria, hortifrúti e pastel, sem repetir o nome de loja da praça.
4. Uma entrada marcante: um arco com "Rua da Feira" na frente do portão.
5. Cada barraca montada acende luz, ganha freguês e som baixo de feira.
6. Enfeite novo não pode ter colisão que prenda a pessoa ou o carrinho.

**Não entra aqui.** Sem modelo novo. Se faltar algum, anote o nome no progresso e siga.

**Testes**

- O robô anda por toda a Feira com o carrinho sem prender.
- O espalhamento do lixo não muda em jogos salvos.

**Pronto quando** uma foto da Feira não se confunde com uma da praça.

### 352. Um começo que anima

**O que existe hoje.** O contador abre em 800.000. A mochila cheia de madeira rendeu $7.834, e na praça uma de metal chegou a $25.854.

**Por que importa.** A região nova não pode pagar menos e parecer infinita.

**Depende de:** 350.

**Alterar:** `src/configuracao/feira/areas-da-feira.ts`, o contador do painel.

**Criar:** `testes/regras/feira/comeco-da-feira.test.ts`.

**Como fazer**

1. Na Feira e no Parque, o número grande vira porcentagem da área em que a pessoa está. O total da região aparece menor, em porcentagem.
2. **Mochila cheia na primeira área da Feira rende pelo menos o que rendia a de metal na praça**, com as mesmas melhorias. Suba o valor das peças da Feira, não o preço das melhorias.
3. Confira a ordem: cada área paga mais que a anterior. No Parque, a primeira paga mais que a média da Feira.
4. O primeiro objetivo é curto: limpar o caminho do portão até a primeira barraca, em até 3 minutos, e montar essa barraca.
5. Ao chegar, Seu Manoel diz em uma frase o que há de novo: o carrinho de mão, e onde ele está.

**Não entra aqui.** Preço e resistência não sobem. O valor pago pela lama não muda sem passar pelo 364.

**Testes**

- Com as melhorias do vídeo, a mochila cheia rende de $25.000 a $32.000.
- O robô monta a primeira barraca em até 5 minutos.
- Jogo salvo no meio da Feira mantém o progresso.

**Pronto quando** os primeiros 5 minutos têm uma área à vista, uma barraca montada e o carrinho em uso.

### 353. Ralo em 3 segundos

**O que existe hoje.** Segurar o botão levou cerca de 8, 20 e 39 segundos em três ralos. A luz branca tapa a grade.

**Por que importa.** É o fecho da área, e hoje é a parte mais parada.

**Depende de:** 348.

**Alterar:** a regra de abrir o ralo, `src/configuracao/lixo/tipos-de-alvo.ts`, `src/configuracao/agua/ralo-na-tela.ts`, `src/desenho/agua/farois-dos-ralos.ts`.

**Criar:** `testes/regras/agua/tempo-do-ralo.test.ts`.

**Como fazer**

1. Abrir leva **3 segundos em qualquer ralo**, com qualquer nível de força. São três trancos: a grade levanta, a sujeira espirra, o redemoinho puxa.
2. A sujeira do ralo conta como peças hoje. Mantenha a conta e o dinheiro, distribuídos nos três trancos.
3. Soltar no meio guarda o tranco já feito.
4. O feixe de luz some quando a pessoa chega a 4 metros. Fica só um anel fino, sem branco estourado.
5. Fim: a água da área desce, a tampa bate e o prêmio aparece.

**Não entra aqui.** Não mudar quando o ralo libera.

**Testes**

- Os 8 ralos da praça, os da Feira e os do Parque abrem em 2,8 a 3,2 segundos.
- O dinheiro total por ralo é igual ao de hoje.
- Ralo pela metade em jogo salvo termina certo.

**Pronto quando** nenhum ralo passa de 3,2 segundos.

### 354. A última sujeira aparece

**O que existe hoje.** Faltava uma mancha escura, meio escondida atrás de um banco. Entre as lojas e a procura foram uns 2 minutos (4:33 a 6:35).

**Por que importa.** No fim da região, procurar é o oposto de comemorar.

**Depende de:** 348.

**Alterar:** `src/regras/areas/onde-esta-o-resto.ts`, `src/desenho/areas/brilho-do-resto.ts`, a seta do painel.

**Como fazer**

1. Com 3 coisas ou menos faltando **na região**, cada uma ganha um brilho que se vê de longe e através dos objetos.
2. O cartão diz o nome e o lugar: "Última mancha: atrás do banco, a 12 m".
3. **Uma seta por vez.** Se há pedido aceito, a dele é amarela e a do resto some. Sem pedido, vale a do resto.
4. A seta fica presa na beira da tela quando o alvo está atrás, e some a 3 metros dele.
5. Ao limpar a última, a festa começa em até 1 segundo.

**Não entra aqui.** Sem mapa novo.

**Testes**

- Com 1 mancha faltando em qualquer ponto da praça, o robô que segue a seta chega em até 25 segundos.
- Nunca há duas setas na tela.

**Pronto quando** o robô termina a praça sem procurar.

### 355. O final que a praça merece

**O que existe hoje.** O painel fica na tela durante a cena. A cidade em volta é um vazio bege. A foto "Depois" ainda mostra água verde. O aviso "Praça limpa!" é pequeno.

**Por que importa.** São 87 minutos de trabalho. O fim precisa parecer prêmio.

**Depende de:** 353 e 354.

**Alterar:** `src/desenho/final/final.ts`, `src/desenho/final/antes-e-depois.ts`, `src/configuracao/final/cena-final.ts`.

**Como fazer**

1. Na cena, todo o painel some. Fica só "Pular".
2. A câmera sobe até ver a praça inteira e para antes de mostrar o vazio. Se ainda aparecer, ponha ruas e quadras simples em volta, com névoa.
3. A água escoa em 8 segundos, em vez de 15. Enquanto isso, moradores aparecem, luzes acendem e os pombos voam.
4. **A foto "Depois" é tirada com a água já escoada.**
5. A tela de resultado mostra: antes e depois em tamanho grande, tempo, peças tiradas, raros, dinheiro ganho e a melhor área. O botão principal é "Ir para a Feira". O outro é "Ficar na praça".
6. Na praça terminada, o contador "0" sai da tela e dá lugar ao que ainda dá para fazer: lojas fechadas e pedidos.

**Não entra aqui.** A festa das três regiões e a Cidade 100% não mudam.

**Testes**

- A foto Depois tem no máximo 5% de pontos verdes de água.
- Pular em qualquer momento chega ao mesmo estado.
- Jogo salvo durante a cena abre depois dela.

**Pronto quando** a foto e a tela final podem virar uma imagem de divulgação.

### 356. O caminho até a Feira

**O que existe hoje.** Depois do final, o portão custa $15.000 e a missão "Abrir a Feira" aparece sem destaque. A pessoa gastou quase um minuto passeando e abriu a lista de missões para achar.

**Por que importa.** A empolgação do final tem de levar direto à região nova.

**Depende de:** 355.

**Alterar:** `src/regras/regioes/portoes.ts`, o cartão de missões.

**Como fazer**

1. Terminada a praça, a seta aponta para o portão da Feira e ele brilha.
2. Se a pessoa ainda não abriu, abrir a Feira passa a ser o prêmio do final da praça, sem custo. Quem já pagou não recebe de volta.
3. O botão "Ir para a Feira" leva até o portão com a cena de ele abrindo.
4. Na chegada, "Entrar: Praça" só aparece olhando para o portão a menos de 2 metros.

**Não entra aqui.** As condições do Parque não mudam.

**Testes**

- Do fim da cena até a Feira o robô leva menos de 40 segundos.
- Quem abriu a Feira antes não perde nada.

**Pronto quando** ninguém precisa abrir a lista de missões para achar a Feira.

### 357. Pedido que conta sozinho

**O que existe hoje.** Seu Manoel oferecia $52.335 por vender uma mochila cheia. A pessoa vendeu quatro cheias e não ganhou, porque precisava ir até ele aceitar.

**Por que importa.** O cartão mostrou o pedido, a pessoa cumpriu e o jogo não pagou. Parece defeito.

**Depende de:** 348.

**Alterar:** `src/regras/pedidos/pedidos.ts`, `src/regras/pedidos/andamento-do-pedido.ts`, `src/interface/painel/pedidos/cartao-do-pedido.ts`.

**Criar:** `testes/regras/pedidos/pedido-sem-aceitar.test.ts`.

**Como fazer**

1. Pedido que aparece no cartão já vale. O que a pessoa fizer desde aquele momento conta.
2. Falar com o morador vira opcional: mostra a fala e dá 10% a mais.
3. Cumprido longe dele, o prêmio cai na hora, com o rosto do morador no aviso.
4. Recusar continua existindo no caderno, com um clique. Sem recusa, ele sai depois de 4 minutos, como hoje.
5. Pedido com tempo só começa a contar quando a pessoa fala com o morador.

**Não entra aqui.** Não mudar a lista de pedidos nem a posição deles, que está no jogo salvo.

**Testes**

- Repetir o vídeo: vender uma mochila cheia com o pedido na tela paga uma vez.
- O mesmo pedido não paga duas vezes.
- Jogo salvo com pedido aceito e com pedido só oferecido abre certo.

**Pronto quando** nada que o cartão pede é feito de graça.

### 358. Pedido que se entende

**O que existe hoje.** "Limpar a porta da padaria" não tinha sujeira à vista. A pessoa tentou a mangueira e andou em volta até ele se completar sozinho, por $58.446.

**Por que importa.** Pedido sem alvo confunde, e prêmio enorme sem esforço tira o valor do resto.

**Depende de:** 357.

**Alterar:** `src/regras/pedidos/metas-dos-pedidos.ts`, `src/desenho/pedidos/marcas-no-mundo.ts`, `src/configuracao/pedidos/pedidos.ts`.

**Como fazer**

1. **Ache por que se completou sem sujeira visível** e conserte. Com a praça limpa, esse pedido não pode ser oferecido, a menos que ele traga sujeira nova.
2. Pedido de limpar cria sujeira fresca no lugar: pegadas de barro ou folhas, com aviso de quem sujou.
3. O cartão diz a ferramenta: "Limpar a porta da padaria, com o Escovão".
4. A linha amarela no chão vira um contorno só do que falta. Ela some conforme limpa.
5. Prêmio com teto: no máximo o valor de 2 mochilas cheias do material que a pessoa está tirando.
6. A porta certa é a da loja citada: confira que "padaria" não marca a sorveteria.

**Não entra aqui.** O prêmio não sobe em nenhum pedido.

**Testes**

- Cada um dos 20 pedidos: há alvo visível, ferramenta citada e pelo menos uma ação da pessoa antes de completar.
- Praça 100% limpa: nenhum pedido impossível em 30 minutos.

**Pronto quando** os 20 pedidos passam no teste.

### 359. Beirada de lama sem dentes

**O que existe hoje.** A beira da lama tem pontas viradas, principalmente embaixo dos montes. Perto da caçamba há uma emenda reta (9:48).

**Por que importa.** É o que mais denuncia a lama nova como falsa.

**Depende de:** 348.

**Alterar:** `src/desenho/lodo/material-da-lama.ts`, `src/desenho/lodo/mascara-da-lama.ts`.

**Como fazer**

1. **Causa:** o barranco é mais estreito que um quadrado da malha. Cada ponto cai de uma vez, e vira dente.
2. **Solução testada na demonstração:** a altura sai de uma máscara borrada, com o barranco de uns 25 cm, e o corte continua na máscara fina. O código está em `lama-material-sem-dentes.js`, em `mascaraLarga` e `alturaLarga`. Veja `beirada-antes-e-depois.jpg`.
3. Na demonstração o borrão é calculado em cada ponto, o que custa caro. **No jogo, guarde a máscara borrada numa textura menor** (512), refeita só no pedaço mexido.
4. A lama protegida embaixo dos montes passa pelo mesmo caminho e acompanha a base do monte, com até 20 cm de sobra.
5. Quando o monte sai, o que fica no chão tem no máximo 12 cm de altura no centro.
6. Na emenda da malha em volta do jogador com o chão pintado, a altura desce a zero no último metro, sem degrau.

**Não entra aqui.** Não mudar a grade salva.

**Testes**

- Foto da beirada a 1,5 m de distância em 5 lugares: nenhuma ponta com mais de 3 cm.
- Não há linha reta de emenda andando 30 metros.
- O Ultra perde no máximo 3% de quadros.

**Pronto quando** as 5 fotos têm beirada lisa.

### 360. Escovão do tamanho da faixa

**O que existe hoje.** O modelo tem quase metade da largura da onda, porque a faixa cresce com o nível e o modelo não. A onda vira uma parede redonda na frente.

**Por que importa.** Melhorar a faixa precisa aparecer na mão.

**Depende de:** 348.

**Alterar:** `src/desenho/lodo/escovao.ts`, `src/desenho/lodo/cabeca-do-escovao.ts`, `src/desenho/lodo/onda` ou `rolo-de-lodo.ts`.

**Como fazer**

1. A borracha do modelo tem a largura da faixa que ele limpa, em todos os níveis. No nível 10 são 3,81 m. O corpo do meio não estica: crescem as abas.
2. A onda fica dentro da borracha, com 97% da largura.
3. Altura máxima da onda: 35 cm no centro. Ela enche para a frente, em caroços, e não para cima.
4. O centro da tela fica livre: a onda não cobre a mira.
5. Passar por vão estreito dobra as abas no desenho, sem mudar a limpeza.

**Não entra aqui.** Não mudar a faixa limpa nem a velocidade.

**Testes**

- A largura desenhada difere da limpa em no máximo 5%, nos 15 níveis.
- A onda nunca passa da borracha.

**Pronto quando** na foto, a onda, a borracha e a faixa limpa têm a mesma largura.

### 361. A luz do chão limpo

**O que existe hoje.** O brilho de bloco limpo aparece como faixas brancas chapadas, que parecem folhas de papel (0:36, 1:57 e 9:54).

**Por que importa.** Era para ser prêmio, e parece erro.

**Depende de:** 348.

**Alterar:** `src/configuracao/lodo/sensacao-de-limpar.ts`, o material do piso.

**Como fazer**

1. A luz soma no máximo 35% de claridade ao piso, e a textura continua visível por baixo.
2. A faixa tem borda suave de 20 cm e corre em 0,55 segundo.
3. No máximo 3 blocos brilham ao mesmo tempo. Os outros só tocam a nota.
4. Em piso claro, use um brilho dourado bem fraco em vez de branco.
5. Obedece à opção de reduzir brilhos.

**Não entra aqui.** Não mexer no som.

**Testes**

- Em 20 segundos de limpeza gravados, nenhum pedaço de piso fica branco puro.

**Pronto quando** a luz parece reflexo de chão molhado.

### 362. Cartão e lista de missões

**O que existe hoje.** Missão da Feira marcada na praça quebra uma palavra por linha. A lista abre nos capítulos prontos, com "Praça limpa 0,0%" no fundo. Os capítulos da Feira recomeçam do 1, e "Madeira" aparece duas vezes.

**Por que importa.** A lista foi aberta para achar o próximo passo e não ajudou.

**Depende de:** 348.

**Alterar:** `src/interface/painel/` do cartão, a tela de Missões.

**Como fazer**

1. No cartão, "só na região Rua da feira" vira uma linha única embaixo do título: "Na Rua da Feira". O objetivo usa a largura toda.
2. A lista tem um grupo por região, com porcentagem. Abre no grupo e no capítulo atual. Região pronta fica fechada, em uma linha.
3. Os nomes da Feira dizem os dois materiais da área: "Madeira e garrafas". Nenhum nome se repete na mesma região.
4. O placar do fundo mostra a porcentagem certa, ou some.

**Não entra aqui.** Não mudar o conteúdo dos capítulos.

**Testes**

- Nenhuma linha do cartão tem uma palavra só, em 1280, 1920 e 2560 de largura.
- A lista abre com o capítulo atual visível nas três regiões.

**Pronto quando** o próximo passo aparece sem rolar a lista.

### 363. Aluguel que se sente

**O que existe hoje.** O aviso "+$1 aluguel" aparece toda hora ao passar pelas lojas, até por uma de $100.000.

**Por que importa.** Loja cara precisa parecer bom negócio.

**Depende de:** 348.

**Alterar:** `src/configuracao/reabertura/lojas.ts`, `src/configuracao/painel/avisos-da-reabertura.ts`.

**Como fazer**

1. A causa é recolher a cada instante perto da porta. Passe a recolher só quando houver pelo menos 1 minuto juntado.
2. Várias lojas recolhidas em sequência somam um aviso só: "Aluguel: $1.240".
3. A ficha da loja, antes de comprar, mostra a vantagem e o aluguel por minuto.

**Não entra aqui.** O total do aluguel não muda.

**Testes**

- Em 20 minutos, o total recolhido é igual ao de hoje, com até 3% de diferença.
- Nenhum aviso de aluguel abaixo de 1 minuto juntado.

**Pronto quando** não aparece mais "+$1".

### 364. Ritmo e dinheiro

**O que existe hoje.** Metas: praça só limpando de 1h20 a 1h50, fazendo tudo de 1h25 a 1h55, venda até 12% do tempo. A cidade inteira leva perto de 2h40.

**Por que importa.** Ralo rápido encurta a praça, e a Feira passa a pagar mais.

**Depende de:** 352, 353, 357 e 358.

**Alterar:** `src/configuracao/feira/areas-da-feira.ts`, `src/configuracao/parque/areas-do-parque.ts`.

**Como fazer**

1. Rode as 10 partidas de cada jeito e compare com o 348.
2. Se a Feira ficar rápida demais, baixe o valor das últimas áreas, nunca o da primeira.
3. Se a praça sair da meta só pelo tempo do ralo, aceite até 5 minutos a menos e anote.
4. A cidade inteira fica entre 2h25 e 3h. Fora disso, pare e me mostre a tabela.

**Não entra aqui.** Preço e resistência não sobem.

**Testes**

- `make balance` inteiro.
- Na Feira e no Parque, a espera máxima por uma melhoria é de 8 minutos.

**Pronto quando** as metas fecham.

### 365. Conferir tudo e entregar

**O que existe hoje.** Nada.

**Por que importa.** É a hora de pegar o que escapou.

**Depende de:** todos.

**Alterar:** os documentos das partes mexidas.

**Como fazer**

1. Rode a conferência completa do projeto.
2. Refaça as fotos do 348 e ponha lado a lado.
3. Abra quatro jogos salvos: começo da praça, praça 99%, praça terminada e meio da Feira.
4. Gere a versão do jogo e entregue: fotos da Feira e da lama, tempos dos ralos, tabela de ritmo e a lista do que eu preciso sentir jogando.

**Não entra aqui.** Nenhuma novidade.

**Testes**

- Todos os testes.

**Pronto quando** tudo verde e a entrega escrita.
