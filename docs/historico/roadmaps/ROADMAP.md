# Roadmap — Lote 21: cada lugar com as suas ferramentas

Tópicos 377 a 391, em 3 blocos. Progresso em `PROGRESSO_ROADMAP_21.md`.

Vem de um pedido do dono e das três gravações de 27/12 à noite. **V1** é a das 20:50, **V2** a das 21:14 e **V3** a das 21:29. Os erros estão em `docs/referencia/lote-21/erros-da-gameplay.jpg`.

Este roteiro foi escrito pelos vídeos e pela documentação, sem acesso ao código. Onde diz "suspeita", confira antes de mexer. Se um arquivo tiver outro nome, use o atual.

**O pedido do dono, com as palavras dele:** "ao iniciar a primeira fase, eu vou poder só comprar algumas ferramentas, e ao passar as fases e lugares vai desbloqueando as novas para comprar, e obviamente as coisas que eu consigo tirar com a nova ferramenta só aparecem na fase nova, também se atente aos níveis delas".

## Como trabalhar neste lote (decisão do dono)

O dono quer o lote rápido e com pouco gasto de tokens. **Neste lote, estas regras valem no lugar das regras de conferência do `CLAUDE.md` e dos lotes anteriores.**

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
- Robô (`make balance`): **duas vezes no lote**, no fim do Bloco 1 e no 391. Quadros por segundo: uma vez, no 391.
- Teste novo só quando muda uma regra do jogo, com até 3 casos. Visual e texto não ganham teste.
- Teste que passou e cujo código não mudou não roda de novo.
- Falhou? Rode de novo só o que falhou.
- **Exceção:** mudou algo que vai para o arquivo salvo, rode na hora os testes de partidas antigas.

### Quando parar de insistir

- O mesmo problema resistiu a 3 tentativas: deixe o jogo funcionando, anote e passe ao próximo.
- Sem relatório novo, tabela extra, refatoração fora do tópico nem subagentes.
- Se um gancho do git já roda a conferência, ela conta. Não o desligue.

## O que não muda

1. Preço e resistência não sobem. Baixar pode, onde o tópico pedir. A pá e a venda não mudam de tempo.
2. Os jogos salvos continuam abrindo, com tudo o que a pessoa já tem.
3. O tamanho da grade salva e os códigos em inglês (`rake`, `hook`, `sledgehammer`, `plaza`…) não mudam. Lista salva por posição só cresce no fim.
4. Sem biblioteca nova, sem apagar modelos nem sons, sem janela na tela do dono, sem afrouxar teste. As metas de ritmo mudam só como o 391 manda.
5. Número em `src/configuracao/`, texto em `src/textos/pt-BR/`. Nada criado a cada quadro.
6. Mudou uma regra, corrija a frase dela em `docs/funcionalidades/`.

**Pare e pergunte só se** um jogo salvo não abrir ou se o robô sair das metas do 391 mesmo depois dos ajustes permitidos.

## O desenho novo (vale para o Bloco 1 inteiro)

### Quando cada ferramenta aparece na barraca

| Ferramenta | Libera | Tira, na partida nova |
|---|---|---|
| Escovão e mãos | começo | lama do chão; sacos |
| Rastelo | começo | folhas |
| Pegador | 1 área da Praça limpa | garrafas |
| Pá | 2 áreas da Praça limpas | montes de lama |
| Gancho | 4 áreas da Praça limpas | pneus, metal e objetos grandes |
| Mangueira | ao chegar na Feira | manchas |
| Machado | 1 área da Feira limpa | madeira, **só ele** |
| Marreta | ao chegar no Parque | concreto, **só ela** |

Na partida nova, o gancho deixa de tirar madeira e a pá deixa de tirar concreto. Sem isso, o machado e a marreta continuariam dispensáveis.

### O lixo de cada área

**Praça:** sem madeira, sem concreto e sem manchas.

| Área | Antes | Agora | Objetos grandes |
|---|---|---|---|
| 1 | Folhas | Folhas | nenhum |
| 2 | Sacos | Sacos | nenhum |
| 3 | Garrafas | Garrafas | nenhum |
| 4 | Lama | Lama | nenhum |
| 5 | Madeira | **Lama e garrafas** | nenhum |
| 6 | Pneus | Pneus | como hoje |
| 7 | Metal | Metal | como hoje |
| 8 | Concreto | **Pneus e metal** | como hoje |

**Feira:** entram a madeira e as manchas.

| Área | Antes | Agora |
|---|---|---|
| 1 | Sacolas e garrafas | igual |
| 2 | Madeira e sacolas | igual |
| 3 | Lama e madeira | igual |
| 4 | Garrafas e madeira | igual |
| 5 | Madeira e metal | igual |
| 6 | Metal e concreto | **Metal e pneus** |

**Parque:** entra o concreto, como entulho dos brinquedos velhos.

| Área | Antes | Agora |
|---|---|---|
| 1 | Folhas e lama | **Folhas e concreto** |
| 2 | Lama e folhas | igual |
| 3 | Madeira e folhas | igual |
| 4 | Garrafas e sacolas | **Garrafas e concreto** |
| 5 | Pneus e madeira | **Concreto e madeira** |
| 6 | Folhas e metal | igual |

### Até que nível dá para comprar

| | Praça, começo | Praça, 4 áreas | Feira, chegada | Feira, 3 áreas | Parque, chegada | Parque, 3 áreas |
|---|---|---|---|---|---|---|
| Rastelo, Pegador, Pá, Gancho | 3 | 5 | 8 | 10 | 15 | **20** |
| Escovão (Tamanho) | 5 | 8 | 11 | 14 | 17 | **20** |
| Mangueira, Machado | – | – | 5 | 8 | 12 | **15** |
| Marreta | – | – | – | – | 5 | **10** |

A ferramenta que chega mais tarde tem menos níveis, porque sobra menos jogo para usá-la. Força, Velocidade e Mochila ficam com os limites de hoje.

O limite só sobe. Voltar a um lugar anterior não o diminui.

## Checklist

**Bloco 1: ferramentas por fase**
- [x] **377. Partida nova com mapa novo, partida antiga intacta**
- [x] **378. Cada lixo no seu lugar**
- [x] **379. Ferramentas que liberam por fase**
- [x] **380. Níveis por lugar**
- [ ] **381. A barraca mostra o que vem depois** 📷
- [ ] **382. Missões, pedidos e dicas combinando**

**Bloco 2: Feira, lama e viagens**
- [ ] **383. A saída da Feira se acha** 📷
- [ ] **384. O final que a Feira merece** 📷
- [ ] **385. Lama sem barranco preto nem pontas** 📷
- [ ] **386. Lixo nunca escondido**
- [ ] **387. Menos viagens até a caçamba**

**Bloco 3: Parque e entrega**
- [ ] **388. Parque claro e com cara própria** 📷
- [ ] **389. O que ainda atravessa ou tampa a tela**
- [ ] **390. Textos e números**
- [ ] **391. Ritmo, partidas prontas e entrega**

---

## Bloco 1: ferramentas por fase

### 377. Partida nova com mapa novo, partida antiga intacta

**Problema.** Trocar o lixo das áreas muda o sorteio. Uma partida salva deixaria de combinar com o mapa.

**Onde:** `src/configuracao/partida/salvamento.ts` (`versaoDoMapa`), `src/configuracao/lixo/areas-da-praca.ts`, `src/configuracao/feira/areas-da-feira.ts`, `src/configuracao/parque/areas-do-parque.ts` e `src/plataforma/partida-salva/`.

**Fazer**
1. Antes de tudo, guarde uma cópia do arquivo salvo do dono fora da pasta do jogo e anote onde ela ficou.
2. Partida nova nasce com a versão nova do mapa. A partida salva guarda a versão dela.
3. Partida com a versão antiga usa as tabelas de áreas de hoje nas três regiões, até nas que ela ainda não visitou. Guarde essas tabelas à parte, sem mudar um número.
4. Na partida antiga também ficam como hoje: quem tira cada material, as ferramentas todas à venda e os limites de nível. A mecânica nova é só da partida nova.
5. Quem escolhe entre as duas é um lugar só, os dados da região. Não espalhe `if (versão)` pelo código.

**Teste, na hora:** todas as partidas antigas abrem com a mesma porcentagem, dinheiro e ferramentas; uma antiga compra e usa a marreta na Praça como antes; salvar e abrir uma nova mantém a versão nova.

**Pronto quando** os testes passam. Não siga para o 378 sem isso.

### 378. Cada lixo no seu lugar

**Fazer, só na partida nova**
1. Aplique as três tabelas de "O lixo de cada área".
2. Cada área mantém o **total de peças, o valor por peça e a resistência** que tem hoje. Muda o material, não a conta. O lodo no chão também não muda.
3. Onde sai objeto grande ou mancha, as peças dele viram montes ou soltos do material da área.
4. Os raros continuam três por área. Nas áreas da Praça sem objeto grande, o que ficava embaixo dele vai para um segundo monte. Moeda antiga segue a mesma ideia, se precisar.
5. A área 8 da Praça só solta com 4 áreas limpas, como o concreto de hoje.
6. O Parque precisa de folha e lama para o adubo. A soma das duas tem de dar pelo menos **1,3 vez** o adubo de todas as plantas. Se faltar, passe peças para a área 2.
7. As lojas, os consertos e os capítulos continuam ligados à posição da área.

**Teste:** na Praça não há madeira, concreto nem mancha, e na Feira não há concreto; o total de peças de cada área é o de hoje; o adubo dá.

### 379. Ferramentas que liberam por fase

**Problema.** Hoje dá para comprar as oito na Praça, sem usar metade.

**Onde:** `src/configuracao/ferramentas/comum/ferramentas.ts` e `src/regras/ferramentas/comum/posse-e-troca.ts`.

**Fazer**
1. Cada ferramenta ganha na configuração a sua condição: região e quantas áreas limpas nela. Os valores são os da tabela "Quando cada ferramenta aparece".
2. A compra é recusada na regra, e não só escondida na tela. Liberada uma vez, fica liberada.
3. Machado vira o único que tira madeira, e a marreta, a única que tira concreto. Ralo e tampão continuam abrindo com qualquer uma.
4. Mirar lixo de ferramenta ainda fechada diz o que falta: "Pneu: o Gancho libera com 4 áreas limpas (faltam 2)". Se já dá para comprar, diz "Compre o Gancho na barraca, $700".
5. A troca automática e a ferramenta sugerida (341) nunca indicam uma que a pessoa não tem.
6. Os preços ficam como estão.

**Teste, o mais importante do lote:** começando do zero, com as áreas em ordem e em 5 ordens embaralhadas, sempre existe uma área que dá para terminar com o que já está liberado, até a cidade fechar em 100%. Ninguém pode ficar preso.

### 380. Níveis por lugar

**Problema.** Ainda na Praça a pessoa leva ferramentas ao máximo. Depois não há o que esperar.

**Onde:** onde hoje ficam `toolLevelCap` e `upgradeCap`, e os arquivos `niveis-…` de cada ferramenta.

**Fazer**
1. Aplique a tabela "Até que nível dá para comprar", com os números na configuração.
2. Todo limite termina num nível que muda algo. Os efeitos que ficariam fora do alcance descem:
   - **Mangueira:** leque no 5, lavar vizinhos no 8, lodo em volta no 12, risco largo no 15.
   - **Machado:** meia pilha no 8, monte inteiro no 15.
   - **Marreta:** abalo e poeira continuam no 3, 5, 7 e 9; a rachadura vai para o 10.
3. **O último nível que o lugar permite tem de caber no bolso.** Ele custa no máximo 6 mochilas cheias do material da vez. Onde passar disso, baixe o crescimento do preço, nunca suba.
4. Quem já tem nível acima do limite, numa partida antiga, fica com ele.
5. Rode os testes da loja do 342: o número mostrado continua igual ao medido.

**Teste:** o limite em cada uma das seis colunas; o custo do último nível de cada coluna.

### 381. A barraca mostra o que vem depois 📷

**Onde:** `src/interface/telas/barraca/`, `src/interface/painel/bolso/` e a barra de ferramentas.

**Fazer**
1. Ferramenta fechada aparece apagada, com cadeado e uma frase curta: "Libera na Rua da Feira" ou "Falta 1 área limpa". Mostre só a **próxima** com nome; as mais distantes ficam como silhueta.
2. No limite de nível, o botão diz "No máximo por aqui" e, embaixo, "Mais níveis na Feira" ou "Mais níveis com 4 áreas limpas".
3. Ao liberar uma ferramenta, um aviso único: o desenho dela, o nome e o que ela tira. Um som de festa que já existe. A seta aponta a barraca até a compra, sem passar na frente do que o 370 manda.
4. Se subiu também o limite de nível, vai no mesmo aviso, sem um segundo.
5. A barra de baixo só mostra as ferramentas que a pessoa tem. As teclas de cada uma não mudam.

**Foto:** a barraca no começo da partida, com 4 áreas limpas e na chegada à Feira.

### 382. Missões, pedidos e dicas combinando

**Fazer**
1. As novidades dos primeiros minutos seguem a ordem nova. O gancho sai dos primeiros 15 minutos, e entram o pegador e a pá quando liberam.
2. Pedido, missão e dica nunca pedem material, mancha ou ferramenta que ainda não liberou. O pedido que hoje cita madeira, concreto ou mancha na Praça troca de alvo por outro material da mesma área, sem mudar de posição na lista.
3. O nome das áreas 5 e 8 da Praça muda em todas as telas, no mapa e no caderno.
4. Conquista que ficou impossível na Praça passa a valer em qualquer lugar. O código dela não muda.
5. Como jogar e as descrições das ferramentas falam da regra nova.
6. O robô passa a comprar conforme libera.

**Teste:** os 20 pedidos são possíveis quando aparecem; nenhum texto da Praça cita madeira ou concreto.

Feche o bloco com `make check` e **uma** rodada do robô. Os ajustes de ritmo permitidos estão no 391; faça-os já aqui se precisar.

---

## Bloco 2: Feira, lama e viagens

Este bloco e o próximo valem para partidas novas e antigas.

### 383. A saída da Feira se acha 📷

**Problema (V3, 10:04 a 12:00).** Com a Feira em 100%, a pessoa ficou cerca de 2 minutos procurando a saída. A passagem para a Praça parece uma vitrine de pastel. O aviso só surge a menos de 2 metros, como o 356 pediu, e isso piorou.

**Onde:** `src/desenho/regioes/portoes.ts`, `src/configuracao/regioes/portoes-na-tela.ts` e `src/interface/painel/mira/`.

**Fazer**
1. Toda passagem tem cara de portão dos dois lados: o mesmo portão que se vê na Praça, uma placa com o destino ("Praça") e luz. Nada de vitrine.
2. O aviso "Entrar: Praça" aparece a até 5 metros, olhando para o portão.
3. Terminada a Feira, o capítulo seguinte vira "Abra o Parque" sozinho, sem ir à aba Cidade. A seta leva primeiro ao portão da Praça e depois ao do Parque.
4. A mesma regra vale para o Parque e para quem chega à Feira pela primeira vez.

**Teste:** com a Feira pronta e nenhuma missão marcada, seguir a seta de qualquer canto leva até dentro do Parque em menos de 90 segundos.

**Foto:** a saída da Feira a 12 metros e a 4 metros.

### 384. O final que a Feira merece 📷

**Problema (V3, 8:32).** O fim da Feira é um quadrinho no meio da tela, com o painel por cima. A Praça ganhou uma cena.

**Onde:** `src/regras/final/`, `src/configuracao/final/cena-final.ts` e `src/interface/telas/progresso/resultado-da-praca.ts`.

**Fazer**
1. Reaproveite a cena da Praça (355), agora com os dados da região: painel escondido, câmera subindo pela rua, água escoando em até 8 segundos, varais de lâmpadas acendendo, fregueses chegando às barracas montadas.
2. A tela de resultado é a mesma, com antes e depois grandes, e o botão "Ir para o Parque". Se o Parque ainda não está pago, o botão diz o preço e leva até o portão.
3. O Parque usa a mesma cena, com crianças e pássaros. O botão dele é "Ver a cidade".
4. "Pular" vale desde o começo.

**Teste:** pular e salvar no meio, na Feira e no Parque, terminam no mesmo estado.

**Foto:** o alto da cena da Feira e a tela de resultado.

### 385. Lama sem barranco preto nem pontas 📷

**Problema.** Há uma faixa preta em volta da lama (V1, 0:05) e pedaços rasgados, com pontas para cima (V3, 4:16).

**Suspeita.** A faixa preta é o lado do barranco sem luz. As pontas aparecem em pedaço pequeno, onde a altura cai do máximo a zero em poucos centímetros.

**Onde:** `src/desenho/lodo/lama/sombreador-do-manto.ts` e `leitura-da-lama.ts`.

**Fazer**
1. O lado do barranco nunca fica abaixo de 45% da claridade do topo da lama.
2. A altura depende do tamanho do pedaço: com menos de 1 metro de largura, no máximo 6 cm; com menos de 40 cm, rente ao chão, no máximo 2 cm.
3. O contorno do pedaço é arredondado, sem bico.
4. A lama grande continua grossa: esse visual o dono aprovou.

**Foto:** Feira e Praça, uma beirada grande e três sobras pequenas.

### 386. Lixo nunca escondido

**Problema (V3, 3:20).** O cartão dizia "falta 1 monte", mas só se via lama. A pessoa testou várias ferramentas com a mochila cheia e nada explicou o motivo.

**Fazer**
1. Pelo menos metade da altura de todo monte, e todo solto, fica acima da lama, inclusive quando o monte está quase no fim.
2. Lixo com menos de 25 cm afasta a lama em volta, com uma folga de 20 cm.
3. Usar uma ferramenta e não tirar nada sempre diz por quê, no meio da tela e na hora: "Mochila cheia", "Precisa do Gancho" ou "Limpe a lama em volta". Vale a primeira que se aplica, nessa ordem.
4. Com mochila cheia, o contorno do lixo mirado fica cinza.

**Teste:** as três mensagens, e a ordem entre elas.

### 387. Menos viagens até a caçamba

**Problema (V3, 1:28 a 2:38).** A pessoa vendeu a cada 12 segundos. A ferramenta enche a mochila em poucos golpes, e o resto é caminhada. O carrinho leva 4 mochilas e quase não foi usado.

**Onde:** `src/regras/feira/carrinho.ts`, `carga-do-carrinho.ts` e `src/configuracao/jogador/pontos-de-uso.ts`.

**Fazer**
1. Encheu a mochila com o carrinho a até 12 metros: o lixo voa para ele em 1 segundo, sem parar o trabalho.
2. Encheu com o carrinho longe e com espaço: o aviso diz "Segure E: chamar o carrinho", e ele chega em até 3 segundos.
3. Só quando os dois estão cheios a seta aponta a caçamba. A venda leva os dois juntos.
4. O tempo da venda, a carga do carrinho e o bônus de 25% ficam como estão.

**Teste:** com o carrinho perto, dá para encher 5 mochilas entre duas vendas; salvar com o carrinho cheio e abrir mantém a carga.

Feche o bloco com `make check`.

---

## Bloco 3: Parque e entrega

### 388. Parque claro e com cara própria 📷

**Problema.** O Parque é escuro, e o lixo tem quase a cor da lama, como acontecia na Feira roxa. As lojas em volta são as mesmas dos outros lugares.

**Onde:** `src/configuracao/regioes/aparencia-das-regioes.ts`, `src/configuracao/lodo/aparencia-da-lama.ts` e o mapa do Parque.

**Fazer**
1. Repita o que deu certo no 350: lama verde-oliva puxando para o marrom, mais clara, com folhas por cima, e a sujeira sem cobrir as peças dos montes.
2. Em preto e branco, o monte difere da lama em pelo menos 25% de claridade. Se a cor do material não permitir, vale um contraste forte de cor.
3. Mais luz no chão, com sol entre as árvores. O Parque limpo é o lugar mais verde do jogo.
4. Em volta, troque as vitrines à vista por grade, árvores e muro baixo com modelos que já existem. As peças novas entram no fim da lista do mapa. Rode `make luz` uma vez.
5. O mapa continua fechado: passe o teste do 349.

**Foto:** a chegada, um monte de cada material e um pedaço limpo.

### 389. O que ainda atravessa ou tampa a tela

**Fazer**
1. **Bolas vermelhas e azuis chapadas** em cima das barracas, que continuam lá depois do pedido dos tomates: descubra o que são. Se for marca do pedido, some com ele; se for fruta, use o modelo e o tamanho certos.
2. **Escovão e barraca (V3, 9:40):** a aba ainda atravessa. Confira se a barraca montada entrou na conta do 373.
3. **Papéis gigantes (V1, 0:07; V2, 1:45):** a regra do 374 passa a valer para toda peça que voa. Nenhuma chega a menos de 1,2 metro da câmera nem passa de 15% da altura da tela.
4. **Homens iguais lado a lado (V3, 8:48):** a distância do 375 vale também para quem está parado ou conversando.

**Teste:** o limite de tamanho e distância em todos os tipos de peça que voam.

### 390. Textos e números

**Fazer**
1. "PARQUE ABERTA!" vira "PARQUE ABERTO!". Cada região tem na configuração a frase pronta, sem montar o gênero no código. Procure outras frases com o mesmo problema.
2. O dinheiro nunca parece parado. Acima de $1 milhão, mostre "$1.912.450" inteiro; só abrevie a partir de $100 milhões.
3. O texto do cartão de missões: confira se os 18 px do 372 valem de verdade em 1920 × 1080, porque no vídeo continua pequeno. Suba para 20 px e o título para 22 px.
4. "primeiro, Parque" ficou sem sentido no cartão. Diga "Primeiro abra o Parque".

**Conferir:** rode uma vez o teste que mede os textos do cartão.

### 391. Ritmo, partidas prontas e entrega

**Metas novas, para a partida nova.** Limites de nível menores alongam o jogo, e o dono pediu essa mudança. Ponha em `metas-de-ritmo.ts` e anote em `docs/historico/DECISOES-DO-DONO.md`:

| Medida | Limite |
|---|---|
| Praça, só limpando | 1h15 a 1h50 |
| Cidade, só limpando | 2h05 a 3h |
| Maior espera por algo novo (compra, ferramenta ou nível) | 8 minutos |
| Da chegada na Praça até o Pegador liberar | até 12 minutos |
| Vendas na Feira | pelo menos 25 segundos entre uma e outra, em média |

**Ajustes permitidos, nesta ordem:** subir o limite do Escovão na Praça de 8 para até 10; subir em até 2 os limites de nível das colunas do meio; baixar a resistência das áreas trocadas. Não mexa em mais nada. Se não bastar, pare e mostre a tabela.

**Fazer, uma vez cada**
1. `make check` e `make balance`.
2. Quadros por segundo no Ultra, na Feira e no Parque. Podem cair até 5%.
3. Abra a partida do dono e uma antiga da Praça.
4. Com o robô, gere **3 partidas prontas** do mapa novo: Praça com 4 áreas limpas, chegada na Feira e chegada no Parque. Explique em 3 linhas como o dono abre cada uma **sem perder a partida dele**. Assim ele testa cada fase sem jogar duas horas.
5. Gere a versão final.

**Entregar em até 15 linhas:** o que mudou, os tempos de antes e depois, o que ficou pendente, como abrir as partidas prontas e o que o dono precisa sentir jogando.
