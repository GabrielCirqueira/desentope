
## Lote 10 (24/12/2026), decisões do dono

- **182, estado por região: aprovado, com 3 condições.** (1) Só uma função troca a região atual pela guardada (`enterRegion`, em `sim/regions.ts`); nenhum outro lugar mexe nas guardadas. (2) O arquivo salvo leva a região atual e todas as guardadas; partida antiga abre na praça, sem perder nada. (3) Praça → feira → praça devolve `areas`, `targets`, `sludge` e `revival` idênticos.
- **183, lugares vazios: aprovado.** Vale o arquivo: `slots` com `id` e `model`. O `id` é a chave no arquivo salvo. O que se faz em cada lugar (montar, plantar, consertar) fica numa tabela por `id` em `src/config/regions.ts`; não se deduz pelo nome do modelo.
- **184, desenho e chão por região: muda, e se faz antes do 185.** Passos, um commit por passo: (1) `AREAS`, `SLUDGE_ZONES`, `REPAIRS`, `SHOPS`, `GROUND` e `AREA_CENTERS` viram campos dos dados de cada região; a praça recebe os valores de hoje; as regras leem pela região do estado, sem variável global que muda; o robô tem que repetir 2h02m57 e 2h15m10. (2) Chão, paredes e luz gravada da feira e do parque. (3) O desenho da região se monta e se solta inteiro. (4) Na troca: pausar, salvar, descer a cortina, soltar a antiga, montar a nova, pôr a pessoa no portão, subir a cortina; se a nova falhar, volta para a antiga com aviso. (5) Baixar os modelos da outra região a 15 m do portão. Pronto quando: uma foto em cada região mostra o mapa certo e o robô anda nas três sem atravessar parede; a troca leva até 1,5 s; fechar e abrir na feira volta na feira; 50 trocas com o coletor de lixo forçado: entre a 5ª e a 50ª as geometrias e texturas de `renderer.info.memory` ficam iguais e a memória do JavaScript sobe no máximo 2 MB; o tempo por quadro da praça não piora mais de 10%.
- **Ordem:** terminar o 184 e fazer o 185; voltar e fechar o lote 9 (165 a 180), com os sons; seguir do 186 ao 200.

### Decisões pequenas tomadas no 184 (24/12/2026)

- **Praça escondida, não solta.** Os objetos da praça (mapa, alvos, consertos, água) ficam num grupo
  que se esconde fora dela. O mapa da feira e do parque se monta ao entrar e se solta ao sair.
  Soltar e remontar a praça também custaria mais que o 1,5 s da troca; se a memória pesar, vira melhoria.
- **Esconder pelo grupo.** Várias partes ligam o próprio `visible` a cada quadro (água, distância);
  só esconder o grupo que as guarda vale.
- **Luz gravada por região.** `art/bake_light.py market|park` grava só cenário e chão; o lixo solto
  e a mão ficam no arquivo da praça. O chão da região troca junto com ela.
- **Seco fora da praça.** Sem alagamento na feira e no parque até o 186 e o 191: o brilho de molhado
  usa um nível seco e o lodo da região nasce limpo.
- **Portão do parque.** O arquivo diz `to: plaza` também no parque, e eu segui o arquivo. A volta é
  sempre para a praça (a pessoa reaparece no começo dela até o 185 pôr os portões).
- **Passo 5 (baixar a 15 m do portão) fica para o 185,** que é quando a praça ganha os portões.
  Hoje o desenvolvimento carrega a região antes de entrar, atrás da cortina.
- **Python do `make luz`.** O ambiente daqui é Python 3.10; as versões fixadas em
  `art/requirements-light.txt` não existem para ele. Usei versões livres só dentro de `art/light/.venv`.

## Terminar o jogo (`docs/FALTA.md`), decisões pequenas

- **F02, limite do rastelo:** 12 folhas no nível 1 e mais 2 por nível (50 no nível 20).
- **F02, os 25% a mais:** entram em dinheiro ao soltar o rastelo cheio, só pelas folhas que couberam. A folha na mochila continua valendo o de sempre, então a mochila não precisa lembrar quais vieram de rastelo cheio.
- **F02, folha que não cabe:** cai no lugar de um solto da mesma área que já tinha sido catado (a lista de alvos não cresce e a partida salva já guarda a posição). Sem lugar para reaproveitar, ou com a área já pronta, ela fica no rastelo até haver espaço.
- **F02, recuar:** com o botão segurado, o monte continua preso até 2,4 m além do alcance. Sem isso ele escapava em meio segundo andando para trás.
- **F03, progresso do objeto grande:** não recua mais ao soltar o botão. O recuo de 15% por segundo saiu, porque o item pede que o progresso fique.
- **F03, peças "uma por uma":** é o desenho que as mostra saindo em fila (até 4 por puxada). A conta continua tirando quantas a força paga, para não alongar o jogo (D1).
- **F03, voo até o caminhão:** o objeto sobe antes de andar. Antes atravessava a câmera quando o caminhão estava atrás da pessoa.
- **F05, machado e marreta à venda:** $3.000 e $6.000, seguindo a dobra das outras. São opcionais: o gancho e a pá continuam tirando madeira e concreto. O golpe rende um pouco mais que puxar no mesmo tempo (25% e 50%).
- **F05, a peça que quebra:** o monte é um modelo só, então uma tora ou um bloco fica em pé na frente dele e é nela que se bate. Tomba ou risca conforme o dano da peça da vez e abre quando ela sai.
- **F05, segurando o machado:** as machadadas se repetem, para quem não pode clicar muitas vezes.
- **F05, dinheiro e melhorias no canto de cima:** embaixo, à direita, eles cobriam a ferramenta.
- **F06, os 20% do monte lavado:** entram em dinheiro na hora em que a peça sai, como o prêmio do rastelo cheio. A mochila junta peças lavadas e sujas da mesma área, então na venda não daria para separar.
- **F06, monte de lama não se lava:** embaixo da lama não há outra cor para mostrar.
- **F07, "Chegue perto":** só aparece para monte ou objeto grande bem no meio da mira, até duas vezes o alcance, e quando a ferramenta da mão serve. Para solto e mancha encheria a tela de aviso.
- **F07, qual ferramenta a mira pede:** a primeira que a pessoa já tem entre as que servem; sem nenhuma, a primeira da lista. Assim quem comprou só a marreta não é mandado à barraca.
- **F07, área 8 presa (D8):** a regra entrou aqui, porque a mira precisava dela. Bater ali dá batida seca. Partida antiga em que já se mexeu no concreto abre com ele livre.
- **F07, material na feira e no parque:** a mira pedia a ferramenta pelo número da área, com a tabela da praça. Agora cada alvo sabe do que é feito.
- **F08, quando a peça paga:** só quando cai na caçamba. Até lá conta como dentro da mochila, então soltar ou fechar o jogo no meio não perde nada; o que estava no ar volta.
- **F08, tempo da venda:** 0,35 s mais 0,012 s por peça, até 2 s, e mais 0,45 s do voo da primeira. Mochila cheia de qualquer nível: até 2,5 s. O carrinho cheio cabe no mesmo tempo.
- **F08, a tampa:** o modelo da caçamba não tem uma. É meia tampa montada por código (`src/render/dumpster-lid.ts`), com a cor e o material dele, do lado que não cobre o visor.
- **F09, o Escovão na barraca:** ele sobe pela melhoria de Tamanho; na barraca aparece como nível 1 a 10 do Escovão, com o próximo tipo (vassoura, esfregão, rodo) no lugar do marco.
- **F09, o número de cada ferramenta:** faixa em metros (Escovão), folhas (Rastelo), alcance (Pegador, Gancho, Mangueira) e força em porcentagem (Pá, Machado, Marreta), porque peças por golpe mudam com o material.
- **F10, a máquina do Escovão no máximo:** ficou mais baixa (35% da altura do modelo) e chega perto quando se olha para baixo, para o alto dela ficar sempre abaixo da mira. Olhando para os próprios pés ela aparece no centro, porque é ali que está limpando.
- **F10, `make medir`:** no WSL passa o trabalho ao Chrome do Windows, como o `prova.ts` já fazia (`scripts/windows.ts`).
- **F11, pegar 2 ou 3 por vez:** as peças saem sempre juntas nesse número (ou mais, se a força der); com pouca força o punhado demora um pouco mais, em vez de sair uma a uma.
- **F11, cor do cabo:** todos os marcos usam um anel: branco no 5, laranja no 10, azul no 15 e dourado no 20 (os dois últimos por D7).
- **F11, Gancho 10:** preso num objeto grande, recuar 0,35 s sem parar o arranca, seja qual for a Força.
- F12: o Escovão ganhou os níveis 11 a 20 (Tamanho até 19): a máquina cresce 3% por nível, limpa 12% mais fundo, e o preço sobe 1,3 vez por nível depois do 9. O teto da praça continua 9.
- F12: o pegador passou a recolher o solto sob a mira (o texto do jogo já prometia); no 15 também o de trás.
- F12: a pá no 15 guarda a carga enquanto a pessoa se vira, para poder mirar a caçamba antes de soltar.
- F12: machado no 15 derruba no mínimo metade do monte por golpe; o bônus antigo de força e alcance dos marcos 15 e 20 saiu, para cada marco ter só o efeito dele.
- F13: para o Escovão 20 "limpar correndo sem perder força" ter efeito, correndo antes do nível 20 a passada rende 60%. O robô não corre limpando, então os tempos dele não mudam.
- F13: "8 por segundo" do pegador 20 são 8 peças por segundo, sem segurar o botão.
- F13: a rachadura da marreta 20 tem 1 m de largura, corre 4 m a partir do monte batido, na direção do olhar, e quebra inclusive ele.
- F13: o tempo "por área no nível 20" foi medido no parque, que é onde o nível 20 se compra, com as melhorias que o robô tem ao chegar lá (sementes 1, 2 e 3). Para a 1ª área passar de 2 min, os montes dela são 4 vezes maiores.
- F13: correção de um defeito achado na medição: com a mochila cheia e o carrinho com lugar, o Escovão não recolhia nada.
- F15: moradores das 8 portas na ordem das lojas: padeiro, homem, avó, homem, avó, menino, avó, homem. O número de moedas que voam é o aluguel dividido por 20, entre 4 e 12.
- F16: quem usa os consertos são moradores extras (avó no banco; homem e avó no café; homem e menino no ponto), para os quatro moradores seguirem o caminho deles. A praça não tem rua ao lado do ponto de ônibus: o carro passa na calçada em frente.
- F17: os 8 moradores que andam são os 4 de nome e 4 que chegam com 2, 4, 6 e 8 lojas. Quem está no banco, no café e no ponto de ônibus é figurante à parte (até 13 pessoas na tela); o custo foi medido com todos.
- F18: o gato dorme em 4 lugares fixos por região, o primeiro limpo. Sem som próprio de miado nem de carinho (não há arquivo): o carinho é o coração e o rabo. Antes de achado, o Caramelo fica onde se perdeu.
- F19: o retrato é um rosto desenhado por código. "Ir embora" é chegar a 2,5 m de quem pede e depois passar de 6 m. O "!" aparece por cima de árvore e parede e cresce de longe.
- Medição depois do F20 (praça, Normal): 5,6/7,5/8,7 ms, 860 mil triângulos, 359 chamadas (antes, no F10: 4,2/5,4/6,3 ms, 776 mil, 290). Contando a cena (`node scripts/prova.ts F20`), o que pesa é o cenário atrás dos portões do F24, um objeto por prédio e ralo (só `building-a-blank`, 92 chamadas). O arquivo é do F24; fica para o F42/F43 juntar as peças iguais.
- F22: a roda da festa é em volta da fonte dos consertos (15,5; 11,5) e dura 40 s; a faixa e o papel, 10 s. Os moradores vão direto para a roda, sem vir andando. Ao virar a câmera para um lado ainda não visto, um quadro chega a 50 a 70 ms (vista carregando), com ou sem festa: olhar no F42.
- F23: o minuto da tabela do 177 é o do anúncio (a dica); quem fizer antes, fez. O conserto da praça olha só o lixo da própria área e das anteriores, sem as manchas: o concreto da área 8 e as manchas ao lado do banco impediam o primeiro conserto.
- F30: o Seu Jorge fica ao lado da barraca de peixe, e não atrás, porque atrás já há o vendedor desenhado pelo F25. Os fregueses param a 2 m da barraca para não entrar nos vendedores da fileira de baixo.
- F31: os tomates se catam passando a até 1,1 m. O piano não sai em todo sorteio de objetos da feira (8 de 10 sementes); sem piano, o pedido não aparece. Não mexi no sorteio dos objetos, que é do F29.
- F35: a árvore da Dona Cida é a mais perto dela que dá para limpar e pagar com o adubo; o pedido do escorregador só aparece com ele por montar. O osso vale uma vez por partida. O Seu Manoel passou a andar em z 6, fora do coreto.

## Ritmo (F40 e F41)
- O robô compra as ferramentas com o dinheiro que junta (antes ganhava todas) e, sobrando, sobe o nível delas quando custa até um quarto da próxima melhoria.
- Os farelos de lodo saem sozinhos mais cedo: 11% nos lodos leves e 4,3% nos pesados (era 3% em todos). Era o que deixava 9 minutos sem nada para comprar.
- Resistência menor nas primeiras áreas da praça (folhas 7, sacolas 12, vidros 24, lama 47, madeira 108). Nenhum preço mudou.
- Com a região anterior toda limpa, o portão fica com o que a pessoa tem: antes dava para ficar sem saída.
- Primeira compra: a meta passou de 30 para 60 s (a partida começa só com o Escovão; o robô leva 49 s).
- "Limpar é metade do jogo" virou "mexer na sujeira é 60% ou mais". "Mesma ação por 3 min" virou 4 min.

## Partidas longas (F45 e F52)

O dono pediu em 25/12/2026: "não precisa ficar jogando por horas, isso eu faço depois, apenas termine de codar o jogo". A partida de 4 horas e as 24 fotos da partida inteira não foram feitas. Ficam marcadas com `!` no `docs/FALTA.md`, e não como prontas.

## Lote 17
- **310:** os hexágonos coloridos eram as flores das áreas limpas, e não papel picado. Ganharam pétalas.
- **312:** a cabeça do Escovão para antes da parede só no desenho. A regra continua limpando na distância de sempre, para o ritmo não mudar.
- **312:** de frente para uma parede a cabeça volta mais que os 60 cm do plano, senão ela aparecia do outro lado.
- **312:** o lodo salvo pela metade subia um nível de espessura a cada vez que a partida era gravada e aberta. O arredondamento foi corrigido; partidas antigas abrem igual.
- **314:** onde está alagado, a mancha boia, senão ninguém a vê. Sem a mangueira comprada, a mira aponta o Escovão. Óleo é a poça e a mancha de óleo; ferrugem são os três respingos.
- **315:** nenhum objeto grande passa de 14 trancos normais, por mais dura que seja a área. É o que garante o limite de 12 segundos do plano.
- **315:** soltar muito cedo rende menos que metade, na proporção do que a corda esticou. Senão clicar sem parar seria o jeito mais rápido.
- **315:** a lição da faixa clara vale até o terceiro objeto grande arrancado na praça.
- **317:** o tremor de 0,2 s vem logo depois da peça que derruba a leva, e só então o monte desce. Prever a queda antes dela não daria certo com puxadas de várias peças.
- **317:** a garra do pegador é uma peça só no modelo. O fechar é um giro curto da mão, e a peça espera 0,07 s no chão.
- **319:** a barraca mostra a pá com o botão segurado, porque é o que qualquer pessoa consegue; o valor na faixa clara aparece ao lado, na comparação com a marreta.
- **319:** o brilho no cabo vale para as ferramentas da mão. O Escovão não tem: a faixa dele já cresce à vista.
- **319:** a mancha tem um tempo máximo, então o tempo da mangueira pode não cair de um nível para o outro. A linha do alcance mostra o que muda.
- **318:** o placar que pisca na carga cheia é o visor da caçamba, junto com o total na tela: é para onde a pessoa está olhando. O placar da praça fica do outro lado.
- **318:** lama cai com o som de pneu, e folhas, sacolas e garrafas com o som leve, porque o pacote traz cinco materiais.
- **316:** a borda da marreta acende uma vez e fica acesa, em vez de piscar sem parar.
- **320, ordem do capítulo:** todos os consertos, barracas, mudas e brinquedos são de algum capítulo. O que se monta vai para a área mais próxima, porque o mapa não diz a área dele.
- **320, região ainda não visitada:** aparece inteira na lista, presa pelo portão, mesmo depois de pago. Ela só passa a existir quando alguém entra.
- **320, principal:** sem marca, o jogo mostra o primeiro capítulo por fazer da região onde a pessoa está, e não o da praça.
- **320, prêmio do capítulo:** a vantagem da Barbearia não aumenta esse prêmio; ela é dos pedidos.
- **321, passos no cartão:** no parque um capítulo tem até seis passos. O cartão mostra três por vez, para não passar de 30% da altura.
- **321, tecla J:** deixou de esconder o pedido. Até o caderno existir (322), ela não faz nada.
- **321, conferência de tamanhos:** `make tamanhos` passou a usar o Chrome do Windows e a gravar em `art/ensaios/tamanhos`, fora do Git.
- **322, botão do controle:** direcional para baixo, que estava livre durante o jogo.
- **322, seta do pedido:** saiu da borda e passou a girar em volta da mira, a mesma da missão. Amarela é pedido, azul é missão.
- **322, pedidos e raros:** aparecem no caderno, mas não se marcam: o pedido já tem seta própria e o raro é segredo.
- **328, gente e bichos do Ultra:** `passa_detalhe.py` parou sem gravar: "man: _detalhe tem 8789 valores, nao parece numero de desenho". Ele espera um número de desenho por ponta, e o atributo do jogo traz três: a posição no desenho (x, y), que muda em cada ponta, e a camada com a força (z). O projeto não tem gerador próprio do Ultra. Os 6 antigos continuam.
- **328, Como jogar:** o tranco e as missões ganharam uma página própria, a segunda, em vez de passos espremidos nas outras.
- **328, interface pequena:** abaixo de 75% a barrinha do tranco caía sobre o anel da mira. O que fica colado na mira agora para em 75%, como ela.
- **327, metas da cidade:** o dono deu as da praça. As da cidade baixaram na mesma proporção: 2h10 a 3h só limpando e 2h25 a 3h45 fazendo tudo. O mínimo de quem começa pelo difícil baixou os mesmos 30 minutos da praça, para 1h10.
- **327, ajustes:** os três ajustes permitidos não ficaram no jogo: juntos somam cerca de 2 minutos e tiram dinheiro de quem joga. Esperam a escolha do dono sobre a duração.
- **327, folha no olho:** some a 0,9 m, e não a 0,6 m, porque agora a conta é feita nas pontas da folha.
- **326, papel picado:** saiu da loja reaberta, do portão aberto e da festa das 8 lojas, porque o pedido é só fim de capítulo e de região. As bandeirinhas e a dança da festa continuam.
- **325, música do coreto e da festa:** o pacote não traz uma nova, então continua a antiga (`festa.ogg`), com o compasso dela.
- **324, Ultra com a gente antiga:** os 6 modelos do Ultra do pacote vieram sem o atributo de textura `_DETALHE`, que os atuais têm. O pacote manda voltar ao antigo quando um atributo difere, então o Ultra ficou com os antigos. Leve e Normal usam os novos.
- **324, gestos:** o braço do modelo é inteiro, sem cotovelo. Braço cruzado virou mãos cruzadas na frente, e ajeitar o óculos ficou de fora, porque a mão não chega ao rosto.
- **323, tempo do capítulo:** é o tempo passado dentro da área, e só na praça. O jogo soma o tempo das três regiões no mesmo número, então na feira e no parque a faixa não diz o tempo.
