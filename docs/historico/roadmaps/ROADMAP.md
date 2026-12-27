# Roadmap — Lote 20: lama no chão e dinheiro na medida

Tópicos 366 a 376, em 3 blocos. Progresso em `PROGRESSO_ROADMAP_20.md`.

Vem da gravação de 27/12 (8min20, Feira, Ultra). Os erros estão em `docs/referencia/lote-20/erros-da-gameplay.jpg`.

Este roteiro foi escrito pelo vídeo e pela documentação, sem acesso ao código. Onde diz "suspeita", confira antes de mexer. Se um arquivo tiver outro nome, use o atual.

## Como trabalhar neste lote (decisão do dono)

O dono quer o lote rápido e com pouco gasto de tokens. **Neste lote, estas regras valem no lugar das regras de conferência do `CLAUDE.md` e dos lotes anteriores.** Anote isso em `docs/historico/DECISOES-DO-DONO.md`.

### Em cada tópico

1. Leia só o tópico e os arquivos que vai mudar. Procure com busca, não abra pastas inteiras nem roteiros antigos.
2. Escreva o código.
3. Rode a checagem de tipos e **só os testes da parte mudada**.
4. Faça o commit e anote o progresso em até 4 linhas: o que mudou, como conferiu, o que ficou pendente.

### Fotos

- Só nos tópicos marcados com 📷, e só no Ultra.
- Até 2 rodadas por tópico: uma para ver, outra depois do ajuste. Junte os ângulos na mesma rodada.
- Se ainda não ficou bom, anote em "Pendente" e siga. O dono olha jogando.
- Nos outros tópicos, não abra o jogo.

### Testes

- `make check`: **uma vez no fim de cada bloco**. Não rode em cada tópico.
- Robô (`make balance`) e quadros por segundo: **uma vez, no 376**.
- Teste novo só quando muda uma regra do jogo, com até 3 casos. Visual e texto não ganham teste.
- Teste que passou e cujo código não mudou não roda de novo.
- Falhou? Rode de novo só o que falhou.
- **Exceção:** mudou algo que vai para o arquivo salvo, rode na hora os testes de partidas antigas.

### Quando parar de insistir

- O mesmo problema resistiu a 3 tentativas: deixe o jogo funcionando, anote e passe ao próximo.
- Sem relatório novo, tabela extra, refatoração fora do tópico nem subagentes.
- Se um gancho do git já roda a conferência, ela conta. Não o desligue.

## O que não muda

1. Preço das melhorias e resistência não sobem. A pá e a venda não mudam de tempo.
2. Os jogos salvos continuam abrindo. A grade salva, a ordem das listas e do sorteio e `versaoDoMapa` não mudam.
3. Sem biblioteca nova, sem apagar modelos nem sons, sem janela na tela do dono, sem afrouxar teste.
4. Número em `src/configuracao/`, texto em `src/textos/pt-BR/`. Nada criado a cada quadro.
5. Mudou uma regra, corrija a frase dela em `docs/funcionalidades/`.

**Pare e pergunte só se** um jogo salvo não abrir ou se o 376 sair das metas.

## Checklist

**Bloco 1: lama**
- [x] **366. Lama encostada no chão** 📷
- [x] **367. Sem muretas entre as passadas**
- [x] **368. Chão limpo parece limpo** 📷

**Bloco 2: dinheiro e missão**
- [x] **369. Dinheiro na medida**
- [x] **370. Capítulo que fecha**
- [x] **371. Montar barraca sem confusão** 📷
- [x] **372. Texto das missões que dá para ler**

**Bloco 3: acabamento**
- [ ] **373. Nada atravessa nada**
- [ ] **374. Pedaços longe da cara** 📷
- [ ] **375. Gente variada**
- [ ] **376. Conferir uma vez e entregar**

---

## Bloco 1: lama

### 366. Lama encostada no chão 📷

**Problema (6:55, 7:22, 8:12).** A lama fica no ar. Vê-se o piso e o lixo por baixo dela, e uma parede preta com dentes na beirada.

**Suspeita.** No 359, a beirada passou a boiar na água em vez de afundar. Com a água quase transparente do 335, ela parece flutuar. Para confirmar, compare a altura da base da lama com a do piso num ponto com água.

**Onde:** `src/desenho/lodo/lama/sombreador-do-manto.ts`, `afinar-embaixo.ts` e `leitura-da-lama.ts`.

**Fazer**
1. A lama nasce sempre do piso, com ou sem água. A altura conta a partir do chão, nunca do nível da água.
2. Na beirada, a altura desce até encostar no piso. Não pode sobrar vão nem lado de baixo visível.
3. O lado do barranco usa a cor da lama, não preto.
4. O lixo do monte fica por cima da lama ou meio enterrado, nunca aparece por baixo.
5. Mantenha a beirada lisa do 359: não volte aos dentes antigos para resolver isto.

**Foto:** Feira com água, a 1,5 m, olhando para baixo: um monte pela metade, a lama depois que o monte saiu e uma tira de lama.

**Pronto quando** não se vê piso nem lixo por baixo da lama nas três.

### 367. Sem muretas entre as passadas

**Problema (1:02, 5:12, 8:00).** Entre duas passadas sobra uma tira alta de lama. A regra do 333 só escorre tira com menos de 20 cm.

**Onde:** `src/regras/lodo/escorrer-fiapo.ts` e `src/regras/lodo/escovao/medir-fiapo.ts`.

**Fazer**
1. Escorre a tira mais fina que **25% da largura do Escovão atual**, com mínimo de 20 cm e máximo de 80 cm.
2. Só vale para tira com chão limpo dos dois lados. A lama que protege monte e a borda da lama grande não escorrem.
3. Escorre em 1 segundo e paga o mesmo que pagaria limpa.

**Teste:** duas passadas com sobra de 15% da largura terminam limpas; com sobra de 40%, a tira fica; o dinheiro é igual.

**Pronto quando** o teste passa.

### 368. Chão limpo parece limpo 📷

**Problema.** De longe, o chão limpo vira um espelho com os prédios distorcidos e se confunde com sujeira (0:30, 7:50). No asfalto, manchas escuras parecem lama: de 1:02 a 1:28 a pessoa ficou uns 25 segundos esfregando a rua por 0,1%.

**Onde:** `src/desenho/agua/sombreador-da-agua.ts` e o material do asfalto.

**Fazer**
1. No chão limpo, o reflexo não passa de 20% em nenhuma distância e fica borrado, sem desenho de janela reconhecível.
2. O piso limpo continua mais claro que a lama, de perto e de longe.
3. Asfalto limpo tem um cinza só. O molhado depois da passada seca em 4 segundos e não deixa mancha escura.
4. O brilho molhado de perto, que ficou bonito, continua.

**Foto:** a Feira meio limpa vista de longe, e a rua de asfalto limpa.

**Pronto quando** dá para apontar na foto o que falta limpar. Feche o bloco com `make check`.

---

## Bloco 2: dinheiro e missão

### 369. Dinheiro na medida

**Problema.** Uma carga com concreto, de 289 peças, deu $143.145. Uma de madeira, com 407, deu $54.399. A moeda rara deu $129.655, e o pedido do Léo paga $125.418. Limpar deixa de ser o que mais rende.

**Onde:** `src/configuracao/feira/areas-da-feira.ts`, `src/configuracao/parque/areas-do-parque.ts`, `src/regras/comercio/venda.ts`, `src/configuracao/raros/raros.ts` e `src/configuracao/pedidos/pedidos.ts`.

**Fazer**
1. Descubra por que o concreto paga tanto. O 352 previa de $112 a $122 por peça na Feira. Veja se o valor do material ou do objeto grande está multiplicando de novo.
2. Na mesma região, a mochila cheia do material mais caro paga **no máximo 1,6 vez** a do mais barato. Baixe o caro, não suba o barato.
3. O raro paga até **1 mochila cheia** do material da vez.
4. O pedido paga até **1 mochila cheia**, mais os 10% da conversa. O teto de 2 mochilas do 358 sai.
5. Na praça, mude só o raro e o pedido. O valor das peças dela fica como está.
6. O dinheiro que a pessoa já tem não muda.

**Teste:** os três tetos, na Feira e no Parque; e as partidas antigas abrem.

**Pronto quando** os testes passam. O robô fica para o 376.

### 370. Capítulo que fecha

**Problema (6:55 em diante).** A área chegou a 97%, a mochila encheu, a pessoa foi vender e a seta passou a apontar para um pedido. O capítulo 1 ficou aberto por um monte e um ralo.

**Onde:** `src/interface/painel/mira/qual-seta.ts` e `src/interface/painel/missoes/cartao-das-missoes.ts`.

**Fazer**
1. Área com 95% ou mais e ainda aberta tem prioridade na seta sobre pedido e "Perto de você". Só a caçamba, com a mochila cheia, passa na frente.
2. Depois de vender, a seta volta para o que faltava nessa área.
3. Na linha do capítulo, o cartão diz "Volte: falta 1 monte e o ralo", com a distância, mesmo com a pessoa em outra área.
4. Se a pessoa marcou outra missão no caderno, respeite a escolha dela.

**Teste:** com 97% e mochila cheia, a seta vai para a caçamba; depois da venda, para o monte, mesmo com pedido ativo.

**Pronto quando** o teste passa.

### 371. Montar barraca sem confusão 📷

**Problema.** "Segure para montar barraca" aparece com a mira num monte de lixo (3:30). O lugar é um retângulo azul no chão, que não diz o que é.

**Onde:** `src/interface/painel/mira/acoes-da-mira.ts` e `src/desenho/feira/`.

**Fazer**
1. O aviso só aparece com a mira no lugar da barraca, a até 3 metros. Se a mira está num lixo, o lixo ganha.
2. Troque o retângulo por uma barraca transparente, feita com o modelo que já existe, sem peça nova.
3. A barraca transparente fica clara quando dá para montar e apagada quando falta limpar em volta.
4. De perto, ela mostra o nome e o preço: "Barraca de peixe, $1.200".

**Foto:** um lugar pronto para montar e um ainda sujo.

**Pronto quando** a foto se explica sozinha.

### 372. Texto das missões que dá para ler

**Problema.** Em 1920 × 1080, o texto do cartão é pequeno demais para ler jogando. E na Feira a pausa ainda diz "Voltar para a praça" e "da praça limpa".

**Onde:** `src/interface/estilos/missoes/cartao.css` e os textos da pausa.

**Fazer**
1. Em 1080p, o texto do cartão tem pelo menos 18 px e o título do capítulo, 20 px. Alargue o cartão o necessário e mantenha a proporção nas outras telas.
2. Mostre no máximo 4 objetivos ao todo. O riscado some depois de 5 segundos; a lista completa fica no J.
3. Não repita uma frase quando a área daqui é a mesma do capítulo.
4. A pausa usa o nome da região: "Voltar para a Feira", "da Feira limpa".

**Conferir:** rode uma vez o teste que já mede os textos do cartão, em 1280 e 1920.

**Pronto quando** nenhum texto corta. Feche o bloco com `make check`.

---

## Bloco 3: acabamento

### 373. Nada atravessa nada

**Problema.** O Escovão passa por dentro da barraca (5:16) e do carrinho (5:22). O cachorro entra no monte de lixo (1:52).

**Fazer**
1. Empurrando o carrinho, a ferramenta some da tela e volta quando ele é solto.
2. Perto de barraca, a aba do Escovão dobra como já dobra perto de parede (360). Use a mesma conta.
3. O cachorro contorna montes e objetos grandes. Se já estiver dentro de um, sai para o ponto livre mais próximo.

**Teste:** o cachorro nunca para dentro de um monte. O resto o dono vê jogando.

### 374. Pedaços longe da cara 📷

**Problema (4:15, 4:39, 5:38).** Ao cortar ou bater, tora, tábuas e blocos enormes tampam a mira.

**Onde:** o desenho dos pedaços que voam do machado e da marreta.

**Fazer**
1. Nenhum pedaço chega a menos de 1,2 metro da câmera nem ocupa mais de 15% da altura da tela.
2. Eles voam para os lados e para longe, deixando livre o meio da tela.
3. Mantenha a quantidade de lascas e a força do golpe: o impacto está bom.

**Foto:** o meio de um golpe do machado e um da marreta.

### 375. Gente variada

**Problema (7:17).** Duas senhoras iguais e dois homens iguais andam lado a lado.

**Fazer**
1. Duas pessoas do mesmo modelo não ficam a menos de 15 metros uma da outra.
2. Cada pessoa sorteia a cor da roupa entre 5 opções. O modelo é o mesmo, só muda a cor.

**Pronto quando** os testes dos moradores passam.

### 376. Conferir uma vez e entregar

**Fazer, uma vez cada:**
1. `make check`.
2. `make balance`. As metas são as atuais, as que o dono aceitou no 364. O dinheiro menor do 369 pode alongar a cidade; se a espera por uma melhoria passar de 8 minutos, suba um pouco o teto do pedido, até 1,3 mochila.
3. Quadros por segundo só na Feira, no Ultra, comparados com os 107,5 do lote 19. Pode cair até 5%.
4. Abra a partida salva do dono e uma antiga da praça.
5. Gere a versão final.

**Entregar em até 15 linhas:** o que mudou, a tabela de quanto paga cada mochila cheia, o que ficou pendente e o que o dono precisa sentir jogando.
