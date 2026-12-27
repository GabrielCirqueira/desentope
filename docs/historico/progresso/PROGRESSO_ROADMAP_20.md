# Progresso do Roadmap — Lote 20 (lama no chão e dinheiro na medida)

> Detalhamento dos tópicos 366 ao 376.

---

### ✅ Tópico 366 — Lama encostada no chão
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Confirmado: na água a lama partia do nível da água, a 45 cm do piso. Agora nasce sempre do piso e sobe em morro até passar da linha da água; em volta de lixo solto ela afunda. A beirada deixou de escurecer até o preto.
- **Verificação**: Duas rodadas de fotos na Feira com água, no Ultra: monte pela metade, lama sem o monte e tira. Não se vê piso nem lixo por baixo.
- **Pendente**: O Leve continua com a folha lisa na linha da água, porque não tem malha. A passagem para a folha, a 6 m, não foi vista em movimento.
- **Arquivos**: `src/desenho/lodo/lama/{sombreador-do-manto,leitura-da-lama}.ts`, `src/configuracao/lodo/aparencia-da-lama.ts`

### ✅ Tópico 367 — Sem muretas entre as passadas
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: A tira escorre se for mais fina que 25% da largura do Escovão, de 20 a 80 cm. Acima de 20 cm, só entre dois chãos limpos: encostada em parede ela fica. O pagamento é o mesmo de antes.
- **Verificação**: Teste novo: com o Escovão de 2,4 m, a sobra de 15% some em 1 segundo e a de 40% fica. O teste que já existia confirma o dinheiro igual. Os 26 da lama passam.
- **Pendente**: nada.
- **Arquivos**: `src/regras/lodo/escorrer-fiapo.ts`, `src/regras/lodo/escovao/medir-fiapo.ts`, `src/configuracao/lodo/escovoes.ts`, `testes/regras/lodo/uma-passada.test.ts`

### ✅ Tópico 368 — Chão limpo parece limpo
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: O reflexo da água não passa de 20% e sai borrado; de longe, a água rasa cobre 25% do piso, e não 80%. O asfalto perdeu o manchado claro e escuro. O molhado já secava em 4 segundos e ficou como estava.
- **Verificação**: Fotos da Feira meio limpa: de longe o piso é claro e a lama se distingue. O limite da cor do asfalto foi conferido nos modelos da rua. O jogo abre no Ultra e no Leve sem erro. `make check` do bloco verde.
- **Pendente**: O asfalto foi corrigido depois da última foto: falta ver a rua no jogo.
- **Arquivos**: `src/desenho/agua/{sombreador-da-agua,reflexo}.ts`, `src/desenho/ambiente/materiais/trechos-do-sombreador.ts`, `src/configuracao/ambiente/visual-do-ceu-e-da-luz.ts`

### ✅ Tópico 369 — Dinheiro na medida
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: O concreto não estava multiplicando: as 289 peças do vídeo eram só a mochila, e o carrinho virou junto na caçamba. Por peça, o material mais caro da Feira paga 1,35 vez o mais barato, e no Parque 1,08. O raro, a moeda antiga e o pedido agora pagam até 1 mochila cheia do material da vez; o pedido soma os 10% da conversa.
- **Verificação**: Testes dos três tetos na Feira e no Parque, dos pedidos, das lojas, do começo da Feira e das missões, que abrem uma partida do lote 17. O formato do arquivo salvo não mudou.
- **Pendente**: O ritmo da cidade com o teto menor fica para o 376.
- **Arquivos**: `src/regras/comercio/mochila-cheia.ts`, `src/regras/pedidos/pedidos.ts`, `src/regras/raros/raros.ts`, `src/regras/regioes/moedas-antigas.ts`

### ✅ Tópico 370 — Capítulo que fecha
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Área com 95% ou mais ainda aberta tem prioridade na seta sobre pedido e "Perto de você"; só a caçamba, com a mochila cheia, ou outra missão marcada no caderno passam na frente. O jogo lembra a área ao ir vender, e o capítulo dela diz "Volte: falta 1 monte e o ralo", com a distância.
- **Verificação**: Teste novo (97%, mochila cheia, venda e pedido ativo) e os testes das missões, dos pedidos e de seguir a seta. O teste da última sujeira mudou com a regra: o resto vem antes do pedido.
- **Pendente**: O texto "Volte" não foi visto na tela.
- **Arquivos**: `src/interface/painel/mira/qual-seta.ts`, `src/interface/painel/missoes/cartao-das-missoes.ts`, `src/regras/lixo/areas/onde-esta-o-resto.ts`, `src/regras/missoes/missoes.ts`

### ✅ Tópico 371 — Montar barraca sem confusão
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: O retângulo azul virou a barraca que cabe ali, transparente, com o modelo que já existe: apagada enquanto falta limpar, clara quando dá para montar. O aviso e a tecla E pedem a mira nela, a até 3 metros; lixo na mira ganha. De perto, a mira diz o nome e o preço ("Barraca de pastel, $700: limpe em volta"). Os brinquedos do Parque seguem a mesma regra.
- **Verificação**: Duas rodadas de foto no Ultra (pronta, suja, de longe e de lado) e os testes da Feira, dos pedidos, do final e das lojas. O robô passou a olhar para a barraca antes de montar.
- **Pendente**: Os brinquedos do Parque transparentes não foram vistos.
- **Arquivos**: `src/desenho/feira/barraca-transparente.ts`, `src/desenho/feira/barracas.ts`, `src/regras/reabertura/consertos.ts`, `src/interface/painel/mira/acao-da-reabertura.ts`

### ✅ Tópico 372 — Texto das missões que dá para ler
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: O passo da vez vem primeiro, mesmo quando não é o primeiro da lista. O cartão ficou mais largo e nenhum texto dele tem menos de 18 px em 1080p (o título do capítulo tem 22 px). Mostra no máximo 4 objetivos, e o pronto some 5 segundos depois de riscado. Na área do próprio capítulo a linha "Aqui" sai, para não repetir a frase. A pausa diz o nome da região: "Voltar para a Feira", "da Feira limpa".
- **Verificação**: O teste dos textos abriu 3 telas do jogo e a pausa em 6 tamanhos, de 1280 a 2560, sem corte nem sobreposição. Vi os passos do cartão na praça e na Feira. Testes das missões.
- **Pendente**: O riscado que some em 5 segundos não foi visto em movimento.
- **Arquivos**: `src/interface/painel/missoes/capitulo-do-cartao.ts`, `src/interface/painel/missoes/cartao-das-missoes.ts`, `src/interface/estilos/missoes/cartao.css`, `src/interface/telas/menu/pausa.ts`

### ✅ Tópico 373 — Nada atravessa nada
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Empurrando o carrinho, o Escovão some da tela e volta quando ele é solto. A aba do Escovão dobra perto de barraca com a mesma conta da parede. O cachorro procura o caminho livre entre montes e objetos grandes; dentro de um, sai para o ponto livre mais próximo.
- **Verificação**: Teste novo: um minuto atrás da pessoa na praça suja, nunca dentro de um monte e a menos de 12 metros. Tipos.
- **Pendente**: O carrinho e a aba perto da barraca não foram vistos na tela.
- **Arquivos**: `src/regras/moradores/contornar-montes.ts`, `src/regras/moradores/achar-desvio.ts`, `src/desenho/lodo/escovao.ts`, `src/desenho/lodo/abas-do-escovao.ts`

### ✅ Tópico 374 — Pedaços longe da cara
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Os pedaços do machado e da marreta voam para os lados e para longe. Nenhum chega a menos de 1,2 metro da câmera nem passa de 15% da altura da tela, e as lascas não vêm mais para o rosto. A quantidade de lascas e a força do golpe são as mesmas.
- **Verificação**: Uma rodada de fotos no Ultra, três momentos de cada golpe: o meio da tela ficou livre, sem erro no console. Tipos.
- **Pendente**: Nada.
- **Arquivos**: `src/desenho/ferramentas/golpe/longe-da-camera.ts`, `src/desenho/ferramentas/golpe/peca-que-quebra.ts`, `src/desenho/lixo/pecas/pecas-voando.ts`, `src/configuracao/ferramentas/golpe/golpe-na-tela.ts`

### ✅ Tópico 375 — Gente variada
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Na praça e na feira, quem anda ou senta fica a 15 metros ou mais de outra pessoa do mesmo modelo. A Dona Cida cuida das barracas de oeste, e os fregueses, das de leste. No banco da praça senta o padeiro. A roupa tem 5 cores, e quem é igual sai com cor diferente.
- **Verificação**: Teste novo: 20 minutos de jogo na praça e na feira, com tudo pronto, sem dois iguais perto. Testes dos moradores e dos pedidos.
- **Pendente**: No parque as mesas são juntas, então há iguais a cerca de 8 metros, mas nunca lado a lado. Quem vende atrás do balcão não entra na regra. A cor pega também nas mãos, e não foi vista na tela.
- **Arquivos**: `src/configuracao/moradores/moradores.ts`, `src/configuracao/feira/fregueses.ts`, `src/configuracao/parque/visitantes.ts`, `src/desenho/moradores/gente-andando.ts`

### ✅ Tópico 376 — Conferir uma vez e entregar
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Conferência única do lote, roteiro para o dono jogar e versão final, com o pacote do Linux.
- **Verificação**: `make check` feito em partes, todas passam: dois testes estouraram o tempo com o computador cheio e passaram sozinhos. Robô: os 24 testes dentro das metas. Feira no Ultra: 122 quadros por segundo, contra 107,5 no lote 19. A partida do dono e 10 antigas abrem. A versão final abriu na praça, na Feira e no parque sem erro nem arquivo faltando.
- **Pendente**: O pacote do Linux foi montado, mas não aberto. O dono precisa jogar o roteiro.
- **Arquivos**: `docs/historico/progresso/relatorios/TESTE-FINAL.md`
