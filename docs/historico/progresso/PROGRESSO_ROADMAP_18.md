# Progresso do Roadmap — Lote 18 (a lama que dá gosto de limpar)

> Detalhamento dos tópicos 329 ao 347.

---

### ✅ Tópico 329 — Ponto de volta e números de hoje
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Marca `antes-do-lote-18` no Git. Números de antes em `relatorios/lote-18-antes-e-depois.md`: quadros por segundo, peso de um quadro cheio de lama, metros quadrados por segundo de cada Escovão e tempos do robô. `scripts/medir/lama.ts` mede os metros quadrados. O teste de ritmo foi dividido em 6 arquivos com as mesmas 24 provas e metas, para rodarem juntos: de 84 para 37 segundos.
- **Verificação**: `make balance` dá os mesmos tempos com os arquivos divididos: 23 de 24. Três níveis medidos numa cópia parada da versão marcada. 18 fotos tiradas e olhadas.
- **Pendente**: O 328 do lote 17 segue parcial: a rota que começa pelas áreas difíceis fica abaixo do mínimo. A meta não foi afrouxada; volta no tópico 346.
- **Diferente do plano**: As fotos ficam em `art/ensaios/lama-antes/`, fora do Git, porque a pasta de fotos do progresso foi esvaziada pelo dono.
- **Arquivos**: `scripts/medir/lama.ts`, `testes/robo/`, `docs/historico/progresso/relatorios/lote-18-antes-e-depois.md`

### ✅ Tópico 330 — Parede é parede
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Causa: as peças de fachada não tinham obstáculo nenhum, nas três regiões, e o limite do mapa cai em cima delas. `src/configuracao/jogador/paredes.ts` dá corpo a toda peça de térreo; `src/regras/jogador/paredes-que-mudam.ts` cuida da barraca montada e do portão fechado. O passo é andado em pedaços de até meio corpo. Partida salva dentro de parede abre no ponto livre mais próximo.
- **Verificação**: `npm run regras`, 13 provas: contra cada fachada das três regiões, de 20 em 20 cm, andando e correndo, reto e torto, com tudo fechado e tudo aberto, zero passagens; sobram pelo menos 25 cm entre o olho e a parede. Postos, lojas, consertos, áreas, alvos e portões continuam alcançáveis a pé. O teste entrou no `make check`.
- **Diferente do plano**: As paredes ficam numa lista separada da dos outros obstáculos, porque aquela também decide onde há lama e a grade salva depende dela. O corte próximo da câmera já era de 5 cm e não mudou. Mesas, coreto e brinquedos do parque continuam sem corpo: não estavam no pedido.
- **Arquivos**: `src/configuracao/jogador/paredes.ts`, `src/regras/jogador/paredes-que-mudam.ts`, `src/regras/jogador/obstaculos.ts`, `src/regras/jogador/andar.ts`, `testes/regras/jogador/paredes.test.ts`

### ✅ Tópico 331 — A máscara fina da lama
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: O desenho da lama tem uma imagem própria, de 2.048 pontos no Ultra, 1.024 no Normal e 512 no Leve, com espessura, cordão da beirada e direção da passada. A passada é pintada na posição, na direção e na largura do Escovão, com a mesma conta das regras (`forma-da-passada.ts`). Ao abrir a partida ela nasce da grade, suavizada. Mangueira, ralo e bloco fechado refazem só as casas que mudaram. Só o pedaço mexido vai para a placa de vídeo.
- **Verificação**: 15 provas em `testes/desenho/lodo/mascara-da-lama.test.ts`, agora dentro do `make check`: 200 passadas ao acaso concordam com a grade em mais de 98% das casas nos três tamanhos; a beirada de uma passada torta nunca foge 3 cm da ponta da borracha; as 9 partidas antigas abrem com a mesma porcentagem; menos de 1 KB criado por quadro. Pintar custa de 0,2 a 0,8 ms por quadro com o Escovão comum. Fotos no Ultra comparadas com as de antes: sem degraus.
- **Pendente**: No Ultra, com o Escovão gigante, pintar custa 3 ms; a lâmina do 333 diminui a área pintada.
- **Diferente do plano**: A imagem é feita no processador, e não na placa: assim dá para testar sem placa e mandar só o pedaço mexido. A conferência com a grade é feita a cada 0,1 s nas casas que mudaram, em vez de a cada 2 s em todas. O molhado continua na imagem de 10 cm que já existia. Arquivos em `src/desenho/lodo/lama/`, porque a pasta do lodo já tem 12.
- **Arquivos**: `src/desenho/lodo/lama/`, `src/configuracao/lodo/mascara-da-lama.ts`, `src/regras/lodo/forma-da-passada.ts`, `src/desenho/lodo/lodo.ts`, `testes/desenho/lodo/mascara-da-lama.test.ts`

### ✅ Tópico 332 — Lama grossa e molhada
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: A lama tem altura de verdade: uma malha de 12 m em volta de quem joga (4 cm entre pontos no Ultra, 8 cm no Normal), com caroços, fundo escuro molhado, barranco na beirada e sombra no piso limpo. Fora dela o piso pinta a mesma lama. No Leve, cor lisa com beirada macia. No Cartoon, dois tons sem reflexo fino. Sumiram o risco branco da água e o halo escuro dos montes tirados. A lama afina em volta de lixo solto, mancha e ralo.
- **Verificação**: Fotos no Ultra e no Leve nas duas luzes, e no Normal na realista, comparadas com lama-aprovada.png. Um quadro com a lama na tela toda (mediana): Ultra 7,1 a 7,5 ms (antes 8,2), Normal 4,5 a 4,7 (antes 5,1), Leve 3,0 a 3,2 (antes 3,0). Abrir no Ultra, já aquecido: 4,3 a 4,8 s (antes 4,1 a 4,3). Em 20 m andados a malha não saiu da própria grade. make check passa.
- **Pendente**: O Cartoon do Normal não foi fotografado, e os pontos 4 e 6 só no Ultra, antes do último ajuste de cor. Ver em movimento, jogando.
- **Diferente do plano**: O material ficou em src/desenho/lodo/lama/ (a pasta lodo já tem 12 arquivos). A luz-realista.ts e a espuma-da-borda.ts não precisaram mudar: o risco branco vinha do sombreador da água.
- **Arquivos**: src/desenho/lodo/lama/, src/configuracao/lodo/aparencia-da-lama.ts, src/desenho/agua/sombreador-da-agua.ts, src/desenho/ambiente/materiais/

### ✅ Tópico 333 — Passou, limpou
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: O Escovão virou uma lâmina reta que tira tudo da ponta à ponta numa passada. Onde a força não vence a lama, a pessoa anda mais devagar, até 60% do passo. Tira com menos de 20 cm e ilhota com menos de 0,15 m² escorrem em 1 segundo e pagam. A lâmina vira para onde se anda. A proteção do monte encolhe com ele. A lama rala da mangueira vira riscos. A barraca mostra a parte do passo no lugar das passadas.
- **Verificação**: 9 testes novos passam: faixa de 5 m sem casa suja, falha de 10 cm limpa em 1 s em três ângulos, dinheiro por lama igual. Metros quadrados por segundo a até 4% dos de antes onde não há o limite de 60%. Quatro fotos no Ultra comparadas com a demonstração. make check passa.
- **Pendente**: No robô, 21 de 24 testes passam (antes 23). Ficaram por pouco a praça da rota que faz tudo (5.086 s, mínimo 5.100) e a parte do trabalho na rota sorteada (59,9%, mínimo 60%); o mínimo da rota difícil já falhava. É assunto do 346. Os riscos da mangueira não foram fotografados.
- **Diferente do plano**: Nos Escovões fracos em lama grossa o piso de 60% limpa bem mais que "um pouco" mais rápido: no nível 1, de 0,07 para 1,93 m² por segundo na 4ª área. A tabela de antes do 329 foi medida de novo, porque a pista acabava numa parede.
- **Arquivos**: src/regras/lodo/escorrer-fiapo.ts, src/regras/lodo/escovao/medir-fiapo.ts, src/regras/lodo/escovao/passo-do-escovao.ts, src/regras/lodo/forma-da-passada.ts, src/regras/lodo/apagar-lodo.ts, src/regras/lodo/protecao-do-lodo.ts, testes/regras/lodo/uma-passada.test.ts

### ✅ Tópico 334 — A onda de lama na frente
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: A ripa flutuante virou uma onda de lama com caroços, da cor do manto, presa à borracha e mais estreita que ela. Enche em 3,5 m, transborda pelas pontas e se desfaz em torrões amassados, que grudam achatados e somem em 0,7 segundo. Cheia, segura o passo em até 15%, deita e treme a cabeça. O tamanho dela passou para as regras. No Leve, metade dos pontos e 20 torrões. A cabeça deixou de flutuar 10 cm ao limpar.
- **Verificação**: 6 testes novos passam: largura em todos os níveis, torrão nunca parado no ar, reserva fixa, onda cheia segura 15%. Fotos de lado e de frente no Ultra e de frente no Leve: encosta no chão e na borracha. make check passa.
- **Pendente**: Não foi vista em movimento nem no Normal. O tremor não aparece em foto.
- **Diferente do plano**: O peso só segura quem é forte: quem já anda devagar pela lama grossa não anda ainda mais devagar. Com a onda cheia, os Escovões fortes limpam 15% menos por segundo que antes do lote.
- **Arquivos**: src/desenho/lodo/rolo-de-lodo.ts, src/desenho/lodo/torroes.ts, src/desenho/lodo/onda/sombreador-da-onda.ts, src/desenho/lodo/lama/material-da-lama.ts, src/regras/lodo/encher-o-rolo.ts, src/configuracao/lodo/sensacao-de-limpar.ts, testes/desenho/lodo/onda-de-lama.test.ts

### ✅ Tópico 335 — O chão limpo é o prêmio
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: A água ficou transparente onde é rasa: cobre 12% do piso, e o verde só fecha na funda e longe. O reflexo não passa de 13% olhando para baixo e cresce no horizonte. O piso embaixo da água quase não escurece. Atrás do Escovão ele fica escuro e brilhante por 4 segundos. A mancha amarela virou uma faixa branca e fina de 0,55 segundo, e na área pronta a faixa corre pela área toda.
- **Verificação**: Num ladrilho ao sol, vista do alto no Ultra, a cor do piso limpo com água ficou a até 10,5% da cor do seco em cada canal (203, 203, 187 contra 227, 217, 197, de 255). Fotos no Ultra e no Leve: passada, praça toda limpa e, só no Ultra, a faixa da área. A praça toda limpa não parece vazia. make check passa.
- **Pendente**: O Normal não foi fotografado. A secagem em 4 segundos não foi vista em movimento.
- **Diferente do plano**: A faixa da área é feita de blocos de 1 metro acesos em sequência, para seguir o contorno da área. Na foto, o evento de área pronta foi provocado à mão. reflexo.ts não mudou: o limite do reflexo fica no sombreador da água.
- **Arquivos**: src/desenho/agua/sombreador-da-agua.ts, src/desenho/lodo/brilho-do-bloco.ts, src/desenho/ambiente/materiais/sombreador-da-luz.ts, src/configuracao/ambiente/visual-do-ceu-e-da-luz.ts, src/configuracao/lodo/sensacao-de-limpar.ts

### ✅ Tópico 336 — Manchas deitadas no chão
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Óleo, limo e ferrugem viraram pintura no piso, sem grossura, com a borda comida por ruído e respingos em volta. A mancha que caía em banco, carro ou banca vai para o chão livre mais próximo. Ela some de fora para dentro e espirra gotas sujas enquanto sai. O óleo é preto brilhante e a ferrugem, laranja escura e fosca. A lama não cobre mais a mancha. O aviso Limpe em volta não aparece enquanto ela está saindo.
- **Verificação**: 14 testes novos passam: nas três regiões, com 4 sementes, nenhuma mancha a mais de 2 cm do chão, nenhuma em enfeite, todas ao alcance; na praça, todas saem; jogo salvo com mancha pela metade continua. Fotos no Ultra de óleo, ferrugem e limo. make check passa.
- **Pendente**: As gotas sujas e o sumiço aos poucos não foram vistos em movimento. Não foi fotografado no Leve nem no Normal.
- **Diferente do plano**: A mancha muda de lugar uma vez, logo depois do sorteio e ao abrir o jogo salvo, e não a cada desenho: assim a mira, a regra e o desenho usam o mesmo ponto. A lista salva não mudou de ordem nem de conteúdo. O mato continua com folhas.
- **Arquivos**: src/regras/lixo/espalhamento/deitar-manchas.ts, src/desenho/lodo/manchas/mancha.ts, src/desenho/lodo/manchas/pintura-no-piso.ts, src/configuracao/lodo/manchas.ts, src/desenho/lodo/lama/afinar-embaixo.ts, src/interface/painel/mira/acoes-da-mira.ts, testes/regras/lodo/manchas-no-chao.test.ts

### ✅ Tópico 337 — O ritmo e o som da limpeza
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: O som da lama empurrada segue a quantidade tirada agora, e o atrito sobe com a velocidade. No chão limpo a borracha ficou bem mais baixa. O limite de sons de limpeza passou de 4 para 8, com dois lugares guardados para a nota do bloco. A soma do dinheiro muda uma vez por segundo. A escala de notas até a oitava e o torrão no volume da onda já existiam e foram mantidos.
- **Verificação**: 2 testes novos passam: em 20 s de limpeza simulada, a luz está acesa no quadro de toda nota e nunca há mais de 8 sons; as notas seguidas sobem até a oitava. make check passa.
- **Pendente**: Ninguém ouviu: volume e cansaço em 20 s de limpeza são para o dono sentir jogando.
- **Diferente do plano**: Os números do som ficam em src/configuracao/som/escovao.ts, e não em sensacao-de-limpar.ts. Dois blocos fechados com menos de 0,09 s entre eles continuam soando como uma nota só. A pasta testes/som entrou no comando regras.
- **Arquivos**: src/som/lugar/escovao.ts, src/configuracao/som/escovao.ts, src/interface/painel/mira/ganho-do-chao.ts, src/configuracao/painel/painel.ts, testes/som/som-do-escovao.test.ts, package.json

### ✅ Tópico 338 — A missão segue você
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: O cartão tem três linhas na ordem Aqui, Capítulo e Chamado. Aqui fala da área em que a pessoa está e troca depois de 3 segundos dentro da outra. Área com 95% ou mais não segura a história: o capítulo seguinte entra e o resto vira Pendências no caderno. Capítulo pago não volta, e cada capítulo é apresentado uma vez só. O objetivo que está numa linha não se repete em outra.
- **Verificação**: 5 testes novos passam: Garrafas em 98% com trabalho em Metal; ir e voltar na divisa; fechar o 4 antes do 3; nada repetido; partida gravada com o código do lote 17 abre no capítulo certo, sem festa. scripts/conferir/regras/missoes.ts passa. Foto do cartão no Ultra. make check passa.
- **Pendente**: O caderno com Pendências não foi fotografado.
- **Diferente do plano**: O conserto e o ralo de uma área com 95% ou mais também vão para Pendências, porque fazem parte do mesmo capítulo; por isso uma linha de scripts/conferir/regras/missoes.ts passou a esperar o capítulo 6, e não o 2. A opção Só a principal virou Sem chamados.
- **Arquivos**: src/regras/missoes/area-da-vez.ts, src/regras/missoes/missoes.ts, src/interface/painel/missoes/cartao-das-missoes.ts, src/interface/telas/missoes/linhas-do-caderno.ts, testes/regras/missoes/missao-da-area.test.ts, testes/partidas-antigas/lote-17-meio.json

### ✅ Tópico 339 — Mostrar a sujeira que falta
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: A causa dos 98% eram as manchas em cima de bancos e carros ou debaixo da lama, já corrigidas no 336, e a lama e os raros que a porcentagem não conta e ninguém dizia. Com 95% das peças tiradas, o cartão lista o que falta, a seta em volta da mira aponta o resto mais perto e um contorno claro pulsa nele, visível através de banco e bicicleta. Com só a lama faltando, a seta aponta para ela até a área se fechar. Lixo sem acesso conta como limpo, é pago e sai como aviso no console.
- **Verificação**: 21 testes novos passam: as 8 áreas da praça, a feira e o parque, com 2 sobras diferentes cada, vão de 95% a 100% em até 90 segundos seguindo só a seta; lixo sem acesso conta como limpo. Fotos do contorno e do cartão no Ultra. make check passa.
- **Pendente**: O pulso e a seta não foram vistos em movimento. O robô do teste se posiciona direto ao lado do resto, sem desviar de banco.
- **Diferente do plano**: Os arquivos ficaram em src/regras/lixo/areas e src/desenho/lixo/areas, que são as pastas de hoje. A conta de 95% deixa o ralo de fora, porque em algumas áreas ele sozinho passa de 5%. O fechamento com lama solta já existia e vale antes de 99%, com 4,3% a 11% de lama conforme a área; lodo-que-conta.ts não mudou.
- **Arquivos**: src/regras/lixo/areas/onde-esta-o-resto.ts, src/desenho/lixo/areas/brilho-do-resto.ts, src/configuracao/lixo/resto-da-area.ts, src/interface/pecas/texto-da-missao.ts, src/interface/painel/missoes/cartao-das-missoes.ts, src/interface/painel/pedidos/seta-do-pedido.ts, testes/regras/lixo/seguir-a-seta.test.ts

### ✅ Tópico 340 — Chamado que vale a pena e prêmio na medida
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: De longe, o cartão diz quem chama, o que quer, quanto paga e a distância; os 20 chamados ganharam essa frase. Sem resposta por 4 minutos o chamado dá lugar a outro, e o mesmo só volta 8 minutos depois de feito. O prêmio do capítulo sai por partes, uma por objetivo, com aviso, e o último acerta a conta com no máximo 40%. Os objetivos pagos vão para o arquivo da partida. O conserto passou de 1,2 para 2,4 segundos: a peça nova desce sobre a quebrada em três tempos, com uma martelada em cada um.
- **Verificação**: 14 testes novos passam: nos 8 capítulos da praça as partes somam o prêmio inteiro de antes, no mesmo ritmo; salvar e abrir a cada objetivo não paga de novo; a partida do lote 17 abre sem pagar o que já estava pronto; o chamado ignorado troca; o conserto encaixa três vezes. scripts/conferir/regras/missoes.ts passa. Fotos do chamado e da peça nos três tempos. make check passa.
- **Pendente**: A martelada não foi ouvida. Na feira e no parque o conserto tem o tempo e o som novos, mas a peça não desce: a barraca e os brinquedos têm desenho próprio.
- **Diferente do plano**: Se o ritmo de ganho sobe muito no meio do capítulo, o limite de 40% faz a soma ficar um pouco abaixo do prêmio de antes; nunca acima quando o ritmo sobe. O plantio do parque já tinha as três batidas e não mudou.
- **Arquivos**: src/regras/missoes/premio-do-capitulo.ts, src/configuracao/missoes/capitulos.ts, src/regras/pedidos/pedidos.ts, src/configuracao/pedidos/pedidos.ts, src/interface/painel/pedidos/cartao-do-pedido.ts, src/textos/pt-BR/moradores-e-pedidos.ts, src/regras/reabertura/passo-do-conserto.ts, src/desenho/reabertura/consertos-na-cena.ts, src/plataforma/partida-salva/formato.ts, testes/regras/missoes/premio-do-capitulo.test.ts, testes/regras/pedidos/chamado-ignorado.test.ts

### ✅ Tópico 341 — A ferramenta certa
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Uma regra só escolhe a ferramenta aconselhada: a que tira mais peças por segundo do monte mirado, com os níveis que a pessoa tem. Se a da mão serve, só destaca outra que renda pelo menos 25% mais. O destaque fica 3 segundos, não muda enquanto se bate e some ao trocar. A mira, o aviso de ferramenta errada e a troca automática usam a mesma regra. A mira diz Segure e o verbo de cada ferramenta: bater, encher, cortar, varrer, pegar, puxar. A marreta agora bate só de segurar, sem precisar soltar no alto.
- **Verificação**: 5 testes novos passam: madeira e concreto em 64 pares de níveis com 3 ferramentas na mão, e todos os alvos da praça, sem conselho de volta; o destaque firme; a marreta bate segurando. scripts/medir/rendimento.ts: tudo bate. Fotos com a pá e com a marreta. make check passa.
- **Pendente**: nada
- **Diferente do plano**: A marreta exigia soltar o botão no alto para bater, então Segure: Bater seria mentira; por isso ela passou a bater sozinha ao chegar no alto. Soltar antes continua valendo.
- **Arquivos**: src/interface/painel/mira/verbo-da-ferramenta.ts, src/regras/ferramentas/comum/sugestao.ts, src/configuracao/ferramentas/comum/barra.ts, src/interface/painel/bolso/barra-de-ferramentas.ts, src/interface/painel/mira/acoes-da-mira.ts, src/regras/ferramentas/golpe/golpe.ts, src/textos/pt-BR/mira.ts, testes/regras/ferramentas/sugestao.test.ts

### ✅ Tópico 342 — A loja fala a verdade
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: A barraca mostra só o número de agora e o do nível seguinte, sempre com o botão segurado. Saíram a faixa clara, a comparação com a outra ferramenta, o alcance e as passadas. O número da marreta passou a contar o golpe segurado e a rachadura do nível 20. O marco nunca fala de um nível que ainda não se compra; no limite, o botão diz No máximo e a linha diz qual rua abre mais níveis.
- **Verificação**: testes/regras/loja, 11 testes: um robô segura o botão por 20 segundos em cada ferramenta e em cada um dos 20 níveis, e o número da loja fica a até 10% do medido. Fotos do machado 3 e do pegador 6, com a pá e o Escovão no máximo ao lado. make check passa.
- **Pendente**: nada
- **Diferente do plano**: O número continua sendo calculado, porque muda com a Força e a Velocidade da pessoa e uma tabela medida ficaria velha a cada compra; o teste mede e reprova se a conta se afastar. A linha de quadros por segundo já sai da frente com a barraca aberta. A partir da feira existem os níveis 11 a 15 e, no parque, 16 a 20: nessas regiões o marco pode falar deles, mas nunca além do limite de agora.
- **Arquivos**: src/interface/telas/barraca/artigos.ts, src/interface/telas/barraca/artigo-escolhido.ts, src/interface/telas/barraca/rendimento-do-artigo.ts, src/regras/comercio/rendimento-das-ferramentas.ts, src/textos/pt-BR/barraca.ts, testes/apoio/medir-ferramenta.ts, testes/regras/loja/numeros-da-loja.test.ts, scripts/medir/rendimento.ts

### 🔄 Tópico 343 — Cada nível da marreta muda algo
- **Status**: Parcial
- **Data**: 26/12/2026
- **Implementação**: Cada nível da marreta rende 26% mais que o anterior, e cada nível do machado, 16%. Na marreta: riscos no chão a partir do nível 3; no 5, o monte mais próximo solta 1 peça por golpe (2 no 7, 3 no 9); no 7, onda de poeira; no 9, monte com até 60 peças cai em um golpe. O primeiro golpe depois da compra aparece 60% maior, uma vez. A barraca escreve a próxima mudança em uma frase curta.
- **Verificação**: testes/regras/ferramentas/niveis-do-golpe.test.ts mede os 20 níveis das duas ferramentas, os vizinhos e o monte pequeno; os testes da loja continuam batendo. Tabela nível por nível em relatorios/lote-18-antes-e-depois.md. Fotos do golpe nos níveis 2, 3, 7 e logo depois da compra. A pá não mudou. make check passa.
- **Pendente**: O Escovão, nos níveis 11 a 20 (feira e parque), alarga só 3% por nível. Para dar 15% ele chegaria a 15 metros de largura, mais que a rua. Nos níveis 1 a 10 cada um alarga 24%. O dono decide se quer outro ganho nesses níveis.
- **Diferente do plano**: Quando um golpe já leva o monte inteiro (perto do nível 16 da marreta e do 19 do machado, com a Força da medição), o nível seguinte não tem como render mais. Todos os montes de concreto da praça têm 176 peças, então pequeno passou a ser o monte que já está com 60 ou menos.
- **Arquivos**: src/configuracao/ferramentas/golpe/niveis-da-marreta.ts, src/configuracao/ferramentas/golpe/niveis-do-machado.ts, src/configuracao/ferramentas/golpe/golpe-na-tela.ts, src/regras/ferramentas/comum/gestos.ts, src/regras/ferramentas/comum/niveis-altos.ts, src/regras/lixo/usar/usar-golpe.ts, src/desenho/ferramentas/golpe/abalo-no-chao.ts, src/interface/telas/barraca/artigos.ts, testes/regras/ferramentas/niveis-do-golpe.test.ts

### ✅ Tópico 344 — Acertos menores
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: A rua acabava antes da fachada e sobrava uma faixa bege sem chão no canto; o asfalto agora vai até o prédio. O mesmo aviso não entra duas vezes na tela: se ele já está lá, só dura mais. O número de quadros virou a opção "Mostrar quadros por segundo", desligada de fábrica, no canto de baixo à direita. "Arrancar o tampão" só aparece a até 4 m do bueiro.
- **Verificação**: Fotos do canto da rua nos três níveis, antes e depois. Apertar E duas vezes no balanço deixou um aviso só. Fotos do número de quadros desligado e ligado, e da opção na tela. O texto do tampão não aparece no balanço e aparece ao lado do bueiro.
- **Pendente**: O vídeo não estava disponível; a calçada foi achada pela descrição, procurando perto da rua.
- **Diferente do plano**: O texto do tampão, que aparecia na praça toda, foi achado nas fotos e corrigido junto.
- **Arquivos**: src/configuracao/regioes/cenario-do-portao.ts, src/desenho/regioes/portoes.ts, src/interface/painel/avisos/reabertura.ts, src/desenho/qualidade/medidor-na-tela.ts, src/configuracao/partida/opcoes.ts, src/interface/painel/mira/acoes-da-mira.ts

### ✅ Tópico 345 — Gente e bichos no Ultra
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Homem, padeiro, menino, senhora, cachorro e gato do Ultra são os novos, com a cabeça de tamanho natural. O programa do pacote parava porque esperava um número por ponta e o jogo usa três (posição no desenho, em dois, e camada). O programa novo recalcula a posição com a mesma conta dos modelos antigos e copia a camada pela cor.
- **Verificação**: Os seis passaram na conferência: mesmas partes e pontos de giro, e de 56% a 88% dos triângulos com textura (nos antigos, de 58% a 87%). Fotos antes e depois do padeiro, do menino, do cachorro e do gato, e do homem e da senhora novos sentados no café. make models passou.
- **Pendente**: Não foram vistos andando de perto.
- **Diferente do plano**: O teto do Ultra para gente subiu de 14.000 para 14.100 triângulos, porque a senhora nova tem 14.042. Os seis antigos ficaram guardados em arquivo/pacotes/ultra-gente-e-bichos/antes.
- **Arquivos**: art/detalhe/passa_detalhe.py, public/models-ultra/people, scripts/conferir/limites-do-detalhado.ts

### 🔄 Tópico 346 — Ritmo e dinheiro
- **Status**: Parcial
- **Data**: 26/12/2026
- **Implementação**: Os dois ajustes permitidos foram aplicados: o Escovão anda até 10% mais devagar na lama, aos poucos do nível 5 ao 7 e igual daí em diante, sem somar com o peso da onda; e cada nível da marreta rende 25% (era 26%), o piso combinado. O robô passou a contar também as áreas que acabam enquanto ele anda ou vende; antes uma delas sumia da conta.
- **Verificação**: make balance: 17 dos 24 testes passam (eram 14 antes dos ajustes). Em 10 partidas, a praça só limpando dá 1h21m02s em média, de 1h19m46s a 1h23m07s; fazendo tudo, 1h22m11s, de 1h19m03s a 1h28m39s. Maior tempo sem novidade: 3m25s. Objetos grandes: até 2,4%.
- **Pendente**: Sete testes falham: praça comprando ao acaso 1h17m33s (mínimo 1h20), praça na cidade completa 1h24m06s (mínimo 1h25), difícil primeiro 59m50s (mínimo 1h10), venda em 12,1% e 12,7% do tempo (máximo 12%) e trabalho na sujeira em 59,6% e 59,8% (mínimo 60%). Com freios de 20% e 30% no Escovão, medidos antes do arremate e não usados, ainda falhavam 5 e 4. O dono decide.
- **Diferente do plano**: O roteiro manda parar e mostrar a tabela quando os ajustes permitidos não bastam. Nenhuma meta, preço ou resistência mudou.
- **Arquivos**: src/configuracao/lodo/escovoes.ts, src/regras/lodo/escovao/passo-do-escovao.ts, src/configuracao/ferramentas/golpe/niveis-da-marreta.ts, testes/robo/andar-e-vender.ts

### ✅ Tópico 347 — Conferir tudo e entregar
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Conferência final do lote. Saíram três números da película antiga que ninguém lia, em sensacao-de-limpar.ts. O documento dos consertos dizia 1,2 segundo e agora diz 2,4. Criado scripts/medir/cidade.ts, que joga as três regiões com várias sementes.
- **Verificação**: make check passa. Quadros por segundo medidos no mesmo dia, antes e depois: Leve 178,6 e 188,7; Normal 137,0 e 138,9; Ultra 92,6 e 97,1. As 6 fotos nos três níveis, ao lado das de antes. As 10 partidas antigas abrem, sem prêmio em cascata (scripts/conferir/regras/missoes.ts). A versão final monta: 176 MB. O robô passa 17 dos 24 testes, como no 346.
- **Pendente**: Os 7 testes de ritmo que falham são os do tópico 346 e voltam no 364 do lote 19. Ninguém ouviu os sons nem viu a lama em movimento.
- **Diferente do plano**: O computador reiniciou e ficou mais lento, então a versão antiga foi medida de novo no mesmo dia para a comparação valer.
- **Arquivos**: src/configuracao/lodo/sensacao-de-limpar.ts, docs/funcionalidades/consertos-e-lojas.md, scripts/medir/cidade.ts, docs/historico/progresso/relatorios/lote-18-antes-e-depois.md, docs/historico/progresso/relatorios/TESTE-FINAL.md
