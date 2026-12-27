# Progresso do Roadmap — Lote 19 (a Feira de verdade e o final que a praça merece)

> Detalhamento dos tópicos 348 ao 365.

---

### ✅ Tópico 348 — Ponto de volta e números de hoje
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: marca `antes-do-lote-19` criada e enviada; roteiro e imagens de referência no lugar; relatório `lote-19-antes-e-depois.md` com o tempo do robô e os quadros por segundo de antes.
- **Verificação**: robô com 3 partidas nas três regiões; quadros medidos na praça e na Feira nos três níveis, sem erro no console; 8 fotos da Feira e a vista de cima no Ultra, olhadas: o lado sul está aberto e a lama é roxa.
- **Pendente**: nada.
- **Diferente do plano**: a Feira foi medida numa cópia separada da versão marcada, com a partida pronta `PartidaFeira`.
- **Arquivos**: `docs/historico/progresso/relatorios/lote-19-antes-e-depois.md`, `docs/historico/roadmaps/lote-19.md`, `docs/referencia/lote-19/`

### ✅ Tópico 349 — Fechar a rua da Feira
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: a causa era o mapa: a Feira não tinha prédio nenhum do lado sul, e as colunas dos lados paravam antes da rua. Entraram 13 prédios no sul, 2 de cada lado, o pedaço de rua do canto e 3 carros parados, todos no fim da lista do mapa. Fora da praça, a lama agora acaba na calçada, também no Parque. A luz da Feira foi regravada.
- **Verificação**: teste novo com 200 pontos e 16 direções nas três regiões; testes de parede e de alcance a pé passam; os 436 lixos, ralos, lugares vazios e zonas da lama são idênticos aos da versão anterior; partida salva no meio da Feira abre no mesmo lugar. Fotos no Ultra em 8 direções e de cima, olhadas: não se vê o vazio.
- **Pendente**: nada.
- **Diferente do plano**: a variedade veio de carros parados; muro e lona não foram precisos. O `make check` agora confere a luz das três regiões, e a do Parque também estava velha e foi regravada. O gerador de mapas `gari_regions_layout.py` não foi mudado: rodar ele de novo desfaz o fechamento.
- **Arquivos**: `src/configuracao/regioes/mapas/region-market.json`, `src/desenho/lodo/lama-da-rua.ts`, `testes/configuracao/regioes/mapa-fechado.test.ts`, `scripts/conferir/luz.ts`, `public/baked/`

### 🔄 Tópico 350 — A Feira marrom, com cor de fruta
- **Status**: Parcial
- **Data**: 27/12/2026
- **Implementação**: a lama da Feira é marrom avermelhada, no lugar do roxo, com folhas, cascas e bagaço pintados por cima, aos montinhos e só até 16 m. A sujeira cobre no máximo 35% de cada peça dos montes, o material deles fica mais claro, e o que não é chão leva menos lama. No Cartoon, a lama na sombra recebe mais luz.
- **Verificação**: fotos olhadas nos três níveis e nas duas luzes. Claridade medida com a mesma foto com e sem o monte, no Ultra Realista: madeira 44% e 51%, metal 45%, barro 30%, caixotes de garrafa 4% e 12%. Feira no Ultra: 105,3 quadros antes da lama nova e 107,5 depois.
- **Pendente**: os caixotes de garrafa não chegam aos 25% em preto e branco, porque são azuis, laranja e vermelhos: destacam-se pela cor, não pela claridade. No Leve, os montes de barro também ficam abaixo.
- **Diferente do plano**: os restos de fruta são pintura no chão, não peças. Os prédios do 349 custaram 9% no Ultra da Feira (116,3 para 105,3), medidos agora.
- **Arquivos**: `src/configuracao/regioes/aparencia-das-regioes.ts`, `src/configuracao/lodo/aparencia-da-lama.ts`, `src/desenho/lodo/regioes/`, `src/desenho/ambiente/materiais/`

### ✅ Tópico 351 — Cara de feira
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: arco "Rua da Feira" depois do portão; placas próprias nas lojas (Hortifrúti, Peixaria, Pastel, Queijos, Temperos, Grãos, Caldo de cana), por cima dos letreiros da praça; 6 barracas velhas entre os 8 lugares vazios, tortas na lama, que endireitam quando a área fica limpa; varal de lâmpadas e clarão em cada barraca montada.
- **Verificação**: fotos olhadas no Ultra com a Feira suja e com ela limpa e montada; o robô fez a cidade inteira, com carrinho, sem prender; os testes de parede passam e todo ponto de uso continua alcançável; os lixos ficam no mesmo lugar, porque as barracas velhas não entram no mapa.
- **Pendente**: não vi a barraca se endireitando em movimento.
- **Diferente do plano**: os toldos seguem com as cores do modelo; quem muda de cor são as placas. As barracas velhas barram a passagem, como as montadas. O freguês e o som de feira já existiam e continuam iguais. Placas, arco e lâmpadas são desenhados pelo código, sem modelo novo; não há modelo de varal nem de arco no projeto.
- **Arquivos**: `src/configuracao/feira/rua-da-feira.ts`, `src/desenho/feira/`, `src/regras/jogador/paredes-que-mudam.ts`

### ✅ Tópico 352 — Um começo que anima
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: na Feira e no Parque o número grande é a porcentagem limpa da área, e o total da região fica menor, embaixo; cada área tem preço próprio por peça, sempre maior que o da anterior (Feira de $112 a $122, Parque de $124 a $134); a primeira missão da Feira é montar a barraca perto do portão; na primeira visita Seu Manoel diz onde está o carrinho de mão.
- **Verificação**: teste novo com 3 casos: a mochila cheia da primeira área rende entre $25.000 e $32.000 com as melhorias do vídeo, a ordem dos preços sobe e o robô monta a primeira barraca em 17 segundos de jogo; olhei fotos da chegada e do contador; cidade com o robô (1 partida): 2h13m36s só limpando e 2h26m17s fazendo tudo.
- **Pendente**: só limpando, a cidade fica abaixo de 2h25; já ficava antes deste tópico e será visto no 364.
- **Diferente do plano**: fora das áreas, no meio da rua, o número mostra a porcentagem da região. As últimas áreas pagam menos por peça que antes ($122 no metal, em vez de $169,50), para a ordem subir sem disparar o dinheiro.
- **Arquivos**: `src/configuracao/feira/areas-da-feira.ts`, `src/configuracao/parque/areas-do-parque.ts`, `src/regras/comercio/venda.ts`, `src/regras/missoes/capitulos.ts`, `src/interface/painel/progresso/`, `testes/regras/feira/comeco-da-feira.test.ts`

### ✅ Tópico 353 — Ralo em 3 segundos
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: o ralo abre pelo tempo, e não pela força: três trancos de 1 segundo, com a grade subindo, respingos e som mais agudo a cada um; soltar no meio guarda o que já foi feito; o facho some a menos de 4 metros, o anel ficou fino e a cor não estoura mais em branco.
- **Verificação**: teste novo: os 8 ralos da praça, os 6 da Feira e os 6 do Parque abrem em 3,0 segundos com a força no nível 0 e no 20, e pagam o mesmo de antes; ralo pela metade de partida antiga termina em até 3 segundos. Olhei fotos no Ultra: de longe, de perto e nos três trancos.
- **Pendente**: ninguém ouviu ainda o som dos trancos.
- **Diferente do plano**: o teste de memória da lama falhava às vezes na bateria inteira, por medir uma vez só; agora usa a do meio de 5 medidas, com o mesmo limite, e continua pegando um vazamento posto de propósito. o som do tranco é um que já existia, mais agudo a cada vez.
- **Arquivos**: `src/regras/agua/abrir-ralo.ts`, `src/configuracao/lixo/tipos-de-alvo.ts`, `src/configuracao/agua/ralo-na-tela.ts`, `src/desenho/agua/`, `testes/regras/agua/tempo-do-ralo.test.ts`

### ✅ Tópico 354 — A última sujeira aparece
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: com até 3 coisas faltando na região, cada uma ganha uma coluna de luz que atravessa os objetos e o cartão diz o nome, o objeto mais perto e a distância; a escolha da seta virou uma função só, então nunca há duas; atrás da pessoa ela fica presa na beira da tela e some a 3 metros.
- **Verificação**: teste novo: em 9 manchas da praça, partindo dos quatro cantos, quem segue a seta chega em até 25 segundos; limpar a última começa o final em até 1 segundo; a escolha da seta dá sempre uma só. Olhei fotos no Ultra: de frente, de costas e de perto, com 1 seta na tela.
- **Pendente**: não vi na tela o texto com objeto de referência ("atrás do banco"); a mancha da foto estava longe de todos.
- **Diferente do plano**: os arquivos citados ficam em `src/regras/lixo/areas/` e `src/desenho/lixo/areas/`; a seta da caçamba, com a mochila cheia, passa na frente da do pedido.
- **Arquivos**: `src/regras/lixo/areas/ultimos-da-regiao.ts`, `src/desenho/lixo/areas/colunas-dos-ultimos.ts`, `src/interface/painel/mira/qual-seta.ts`, `src/interface/painel/missoes/cartao-das-missoes.ts`, `testes/regras/lixo/ultima-sujeira.test.ts`

### ✅ Tópico 355 — O final que a praça merece
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Na cena do fim só fica o "Pular", que vale desde o começo. A câmera sobe até a praça caber inteira, com ruas e quadras em volta e a cidade na neblina. A água escoa em 8 segundos e leva a lama que sobrou na calçada, recuando para o bueiro. Os oito moradores e passantes chegam um a um, os postes acendem e os pássaros sobem. A foto do Depois é tirada sem água. A nova tela da praça tem o antes e o depois grandes, tempo, lixos, raros, dinheiro ganho e área mais rápida, com "Ir para a Feira" e "Ficar na praça". Na praça pronta a placa mostra lojas fechadas, consertos e pedido no lugar do zero. Partida fechada no meio da cena abre no fim dela.
- **Verificação**: 4 testes novos em `testes/regras/final/cena-do-fim.test.ts`: 8 segundos, pular em 5 momentos dá no mesmo, salvar no meio e a placa. Fotos olhadas da cena, da tela, do Depois e da praça pronta, no Ultra. Verde-água no chão da foto do Depois: 0,50% (limite de 5%).
- **Pendente**: Os sons da cena não foram ouvidos. A cena não foi vista em movimento.
- **Diferente do plano**: A lama que sobrava na calçada também some na cena, sem pagar; antes a praça "limpa" podia acabar com lama em volta. O dinheiro ganho é o do bolso mais o que foi gasto, porque o jogo não guardava essa conta. Saíram os dois avisos "Praça limpa" que repetiam a tela.
- **Arquivos**: `src/regras/final/{final,resumo-da-praca}.ts`, `src/configuracao/final/cena-final.ts`, `src/desenho/final/antes-e-depois.ts`, `src/desenho/ambiente/ceu/quadras-em-volta.ts`, `src/interface/telas/progresso/resultado-da-praca.ts`, `src/interface/painel/progresso/contador.ts`, `src/regras/moradores/moradores.ts`, `src/regras/partida/partida-salva.ts`

### ✅ Tópico 356 — O caminho até a Feira
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Com a praça terminada, abrir a Feira é de graça para quem ainda não pagou. O portão ganha uma moldura de luz, e a seta e o feixe apontam para ele até a primeira visita, sem precisar marcar missão. "Ir para a Feira" põe a pessoa diante da grade, que se abre à vista dela. Dentro da feira e do parque, "Entrar: Praça" só aparece a menos de 2 metros e olhando para o portão. O número "−333.238" que ficava preso ao trocar de região agora some.
- **Verificação**: 4 testes novos em `testes/regras/final/caminho-ate-a-feira.test.ts`: menos de 40 segundos pela tela e a pé, sem gastar; quem pagou antes não perde nem recebe; o Parque continua a $60.000; a volta só aparece olhando. Fotos olhadas da seta, da grade abrindo e da chegada, no Ultra.
- **Pendente**: Não foi visto em movimento.
- **Diferente do plano**: "Ir para a Feira" deixa a pessoa a 4,5 metros da grade aberta, e ela entra com E; não passa sozinha.
- **Arquivos**: `src/regras/regioes/portoes.ts`, `src/regras/missoes/ponto-da-missao.ts`, `src/regras/partida/{acoes,comandos}.ts`, `src/desenho/regioes/{portoes,brilho-do-portao}.ts`, `src/configuracao/regioes/{portoes,portoes-na-tela}.ts`, `src/interface/painel/mira/acoes-da-mira.ts`

### ✅ Tópico 357 — Pedido que conta sozinho
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: O pedido vale desde que aparece no cartão: a barra anda, as marcas no chão e a seta aparecem, e o prêmio cai na hora, com o rosto de quem pediu no aviso. Conversar (E) virou opcional: mostra a fala, dá 10% a mais e, no pedido com prazo, começa a contagem. Afastar-se não recusa mais; há um botão "Recusar" no caderno. Sem começar em 4 minutos, o pedido dá lugar a outro.
- **Verificação**: 5 testes novos em `testes/regras/pedidos/pedido-sem-aceitar.test.ts`: mochila cheia paga uma vez e só uma, os 10%, o prazo, a recusa, e a partida salva com pedido no cartão ou já conversado abre e paga. Fotos olhadas do cartão andando e do aviso com o rosto.
- **Pendente**: Nada.
- **Diferente do plano**: O pedido já começado, ou com a pessoa a até 6 metros do lugar, não sai aos 4 minutos, para o trabalho não se perder.
- **Arquivos**: `src/regras/pedidos/{pedidos,ponto-do-pedido}.ts`, `src/interface/painel/pedidos/cartao-do-pedido.ts`, `src/interface/painel/avisos/reabertura.ts`, `src/interface/telas/missoes/{caderno,linhas-do-caderno}.ts`, `src/configuracao/pedidos/pedidos.ts`

### ✅ Tópico 358 — Pedido que se entende
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: O pedido da porta tinha dois defeitos. O texto dizia "padaria", mas marcava a primeira loja fechada com sujeira; e a conta olhava só 13 pontos e somava lama atrás da fachada, que ninguém vê nem limpa. Agora a porta é a da loja citada, só conta lama a que se chega, e o círculo é olhado a cada meio metro. Lugar já limpo ganha 12 pegadas de barro, com aviso de quem sujou. O cartão diz a ferramenta. A linha amarela contorna só o que falta. O prêmio não passa de 2 mochilas cheias do material da vez.
- **Verificação**: 23 testes novos em `testes/regras/pedidos/pedido-que-se-entende.test.ts`: os 20 pedidos têm o que ver, dizem com que se faz, esperam 30 segundos sem se cumprir sozinhos e o robô cumpre todos; a padaria é a padaria; o contorno encolhe; com a praça limpa, 30 minutos só com pedido possível e dentro do teto. Fotos olhadas das pegadas e do contorno na lama.
- **Pendente**: Não foi visto em movimento.
- **Diferente do plano**: As pegadas não entram na lama salva: são um desenho do pedido, para a porcentagem da área não voltar atrás. "Achar algo" não é oferecido a quem já está no lugar.
- **Arquivos**: `src/regras/pedidos/{sujeira-fresca,falta-no-pedido,com-que-ferramenta,metas-dos-pedidos,lugares-dos-pedidos,pedidos}.ts`, `src/desenho/pedidos/contorno-do-que-falta.ts`, `src/configuracao/pedidos/{pedidos,sujeira-fresca}.ts`, `src/interface/pecas/texto-do-pedido.ts`

### ✅ Tópico 359 — Beirada de lama sem dentes
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: A altura da lama agora sai de uma cópia borrada da máscara, de 512 pontos, refeita na placa de vídeo só no pedaço mexido. O barranco tem uns 25 cm; o corte entre lama e piso continua na máscara fina. A lama protegida embaixo dos montes, que saía em degraus de 10 cm porque era lida casa por casa, agora é misturada com as vizinhas. Embaixo dos montes ela tem 54% da grossura: quando o monte sai, não passa de 12 cm. Na água a beirada boia, em vez de afundar.
- **Verificação**: Fotos no Ultra em 6 pontos de vista, comparadas com as de antes: sem dentes no barranco nem embaixo dos montes. De perto resta uma ondinha de cerca de 1 cm na linha da água. Sem emenda reta nas fotos. Ultra na praça: 108,7 quadros antes e depois. Os 20 testes da máscara passam.
- **Pendente**: A emenda andando 30 metros não foi vista em movimento.
- **Diferente do plano**: O arquivo do material hoje é `sombreador-do-manto.ts`. O Leve não tem malha, então não faz a cópia. Os 12 cm saem da conta (22 cm vezes 0,54), não foram medidos na tela.
- **Arquivos**: `src/desenho/lodo/mascara/{borrar-mascara,pintar-passada,suavizar-grade}.ts`, `src/desenho/lodo/lama/{sombreador-do-manto,leitura-da-lama,afinar-embaixo}.ts`, `src/desenho/lodo/lodo.ts`, `src/configuracao/lodo/aparencia-da-lama.ts`

### ✅ Tópico 360 — Escovão do tamanho da faixa
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: A causa era uma regra que encolhia a cabeça para caber em 35% da largura da tela: no nível 10 ela aparecia com perto de um terço do que limpava. Agora a cabeça tem a largura da faixa em todos os níveis. O corpo do meio não estica; crescem as abas, e no nível 15 elas acompanham a espuma. Perto de parede a aba dobra para trás, só no desenho. A onda ocupa até 97% da borracha, enche mais para a frente, tem caroços redondos e não passa de 35 cm.
- **Verificação**: Teste novo nos 20 níveis, com e sem a espuma: a largura desenhada é a limpa, a ponta do modelo cai nela com menos de 5% de diferença, e a onda não passa da borracha nem de 35 cm. Fotos no Ultra em 7 níveis, antes e depois: máquina, onda e faixa da mesma largura, e a mira livre.
- **Pendente**: A aba dobrando no vão estreito não foi vista na tela.
- **Diferente do plano**: As abas crescem no sombreador, sem mexer nos modelos. Os testes cobrem 20 níveis, porque o Escovão hoje tem 20.
- **Arquivos**: `src/desenho/lodo/{abas-do-escovao,escovao,cabeca-do-escovao,cabeca-na-tela,rolo-de-lodo}.ts`, `src/desenho/lodo/onda/sombreador-da-onda.ts`, `src/configuracao/lodo/sensacao-de-limpar.ts`

### ✅ Tópico 361 — A luz do chão limpo
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: A luz do bloco limpo agora se soma cada vez menos quanto mais claro é o piso: no máximo 35%, com a textura por baixo e tom dourado. A borda é macia, de uns 20 cm, e a luz some antes da beira do bloco, para não aparecer o quadrado. No máximo 3 blocos brilham juntos; os outros só tocam a nota.
- **Verificação**: 20 fotos no Ultra durante a limpeza, em 4 lugares: no máximo 11 pontos branco-puros por foto na área do piso, menos que o contorno dos botões do painel. Antes a faixa saía branca chapada. Reduzir brilhos continua valendo, pela mesma conta.
- **Pendente**: Não foi visto em movimento.
- **Diferente do plano**: Em vez de 20 segundos gravados, foram 20 fotos espaçadas de 0,35 segundo. A luz é uma folha por cima do piso, então o material do piso não mudou.
- **Arquivos**: `src/desenho/lodo/brilho-do-bloco.ts`, `src/configuracao/lodo/sensacao-de-limpar.ts`

### ✅ Tópico 362 — Cartão e lista de missões
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: No cartão, missão de outra região diz o lugar numa linha só, "Na Rua da Feira", e o objetivo usa a largura toda; a situação desce de linha quando não cabe ao lado. O portão de graça da Feira diz "de graça", e não "$0". A lista de missões tem um grupo por região, com a porcentagem, e abre no grupo daqui com a missão da vez em primeiro, em amarelo; as outras regiões são uma linha. As áreas da Feira e do Parque dizem os dois materiais em todas as telas. O placar "0,0%" saiu do fundo das telas Missões e Progresso.
- **Verificação**: Medido no Chrome, com cada missão das três regiões marcada: em 1280 e 1920 de largura, 1.156 textos do cartão em cada tamanho e nenhuma linha com uma palavra só. Fotos das três listas em 1280: na Feira e no Parque a missão da vez está à vista sem rolar. Testes novos: nenhum nome repetido na mesma região, e região não visitada em 0%.
- **Pendente**: Na praça, a lista com a missão da vez não foi fotografada depois do último ajuste.
- **Diferente do plano**: O placar é parte da foto do fundo; a foto agora é cortada antes dele. Os números dos capítulos continuam por região, porque o título do grupo já diz qual é.
- **Arquivos**: `src/interface/telas/missoes/{caderno,grupos-do-caderno,linhas-do-caderno,uma-linha}.ts`, `src/interface/painel/missoes/cartao-das-missoes.ts`, `src/interface/pecas/nome-da-area.ts`, `src/regras/missoes/ver-da-regiao.ts`, `src/interface/estilos/missoes/{cartao,caderno}.css`

### ✅ Tópico 363 — Aluguel que se sente
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: O aluguel das lojas e das barracas só se recebe com pelo menos 1 minuto juntado, e o das lojas, com $2 ou mais; os centavos que não cabem continuam juntando. Várias lojas em sequência somam num aviso só: "Aluguel: $7.819". Antes de comprar, a porta, o mapa e o caderno mostram a vantagem e quanto a loja rende por minuto. Na porta, a loja cara agora diz "custa", e não "falta", o preço inteiro.
- **Verificação**: Teste novo: em 20 minutos passando pelas 8 lojas, o total recebido é o de antes, com até 3% de diferença, e nenhum aviso vem com menos de 1 minuto nem de $1. Fotos: ficha da Farmácia e da Padaria na porta, e um aviso só para duas lojas.
- **Pendente**: Nada.
- **Diferente do plano**: Havia dois limites: só com 1 minuto, a Padaria, que rende $0,42 por minuto, ainda mostraria $1. Por isso o mínimo de $2.
- **Arquivos**: `src/regras/reabertura/aluguel-das-lojas.ts`, `src/regras/parque/aluguel-das-barracas.ts`, `src/interface/pecas/ficha-da-loja.ts`, `src/interface/painel/avisos/{reabertura,texto-do-aviso}.ts`, `src/interface/painel/mira/acao-da-reabertura.ts`

### ✅ Tópico 364 — Ritmo e dinheiro
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: A cidade ficou mais curta que as 2h25 do roteiro: 2h13 só limpando e 2h22 fazendo tudo, em média. Baixar o valor das últimas áreas da Feira e do Parque foi tentado e desfeito, porque alongava só 1 minuto. O dono viu a tabela e aceitou o jogo mais curto: as metas novas estão em `DECISOES-DO-DONO.md`. Preço, resistência e valor das áreas não mudaram. Cada ordem de limpeza da praça passou a ter o seu mínimo no teste.
- **Verificação**: `make balance`: 24 de 24. Em 10 partidas da praça, média de 1h19m21s só limpando e 1h20m07s fazendo tudo. Em 3 partidas da cidade, a maior espera por uma melhoria na Feira e no Parque foi de 3m38s; o limite é 8 minutos.
- **Pendente**: Nada.
- **Diferente do plano**: As metas mudaram, com autorização do dono, em vez do valor das últimas áreas.
- **Arquivos**: `src/configuracao/partida/metas-de-ritmo.ts`, `testes/robo/ritmo/conferir-ritmo.ts`, `docs/guias/mudar-precos-e-ritmo.md`, `docs/historico/DECISOES-DO-DONO.md`

### ✅ Tópico 365 — Conferir tudo e entregar
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Conferência completa e entrega. Tempos dos ralos, tabela de ritmo, quadros por segundo e fotos de antes e depois em `lote-19-antes-e-depois.md`; o que sentir jogando, em 20 minutos, no começo do `TESTE-FINAL.md`.
- **Verificação**: `make check`, `make audio`, `make models` e `make balance` (24 de 24) passam. `make tamanhos` nas 26 telas: só a lista de conquistas rola, como antes. Quatro partidas gravadas pela versão de antes do lote abrem na versão final montada, de 176 MB, sem erro; as 9 antigas abrem e o robô termina a praça em todas. Feira fotografada de novo nos 8 ângulos e de cima, ao lado de antes. Quadros medidos na praça e na Feira nos três níveis.
- **Pendente**: O dono jogar o roteiro. Os sons novos não foram ouvidos, e a luz, a onda e o final só foram vistos em fotos. No 350, os caixotes de garrafa seguem abaixo dos 25% de contraste.
- **Diferente do plano**: As fotos do final, do Escovão e da luz são as tiradas em cada tópico. A praça no Leve deu 175,4 e, medida de novo, 196,1 quadros por segundo (antes, 188,7): varia de uma medição para outra.
- **Arquivos**: `docs/historico/progresso/relatorios/lote-19-antes-e-depois.md`, `docs/historico/progresso/relatorios/TESTE-FINAL.md`
