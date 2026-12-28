# Progresso do Roadmap — Lote 21 (cada lugar com as suas ferramentas)

> Detalhamento dos tópicos 377 ao 391.

---

### ✅ Tópico 377 — Partida nova com mapa novo, partida antiga intacta
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: A partida guarda a versão do mapa (novas: 2; salvas: 1). A tabela de áreas de cada versão é escolhida num lugar só, `configuracao/regioes/areas-por-mapa.ts`; a versão 2 ainda é igual à 1 até o 378. Cópia do salvamento do dono em `~/.config/simulador-de-gari-copia-antes-do-lote-21/`.
- **Verificação**: Tipos e testes de regra: as 10 partidas antigas abrem no mapa 1, com o mesmo dinheiro, áreas e ferramentas; a nova mantém o mapa 2. 208 de 209: o teste de memória da lama já falhava antes deste lote.
- **Pendente**: Comprar a marreta numa partida antiga é testado no 379, quando houver o que barrar.
- **Arquivos**: `src/aplicacao/partida/armazenamento.ts`, `src/configuracao/lixo/areas-da-praca.ts`, `src/configuracao/partida/salvamento.ts`, `src/configuracao/regioes/areas-por-mapa.ts`, `src/plataforma/partida-salva/conferir-campos.ts`, `src/plataforma/partida-salva/conferir.ts`, `src/regras/missoes/ver-da-regiao.ts`, `src/regras/partida/estado-inicial.ts`, `src/regras/partida/estado.ts`, `src/regras/partida/partida-salva.ts`, `src/regras/regioes/dados-da-regiao.ts`, `src/regras/regioes/guardar-regioes.ts`, `src/regras/regioes/postos-e-barracas.ts`, `src/regras/regioes/regioes.ts`, `testes/regras/lodo/manchas-no-chao.test.ts`, `testes/regras/partida/mapa-antigo-e-novo.test.ts`

### ✅ Tópico 378 — Cada lixo no seu lugar
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: No mapa novo a Praça não tem madeira, concreto nem mancha (áreas 5 e 8 viram "Lama e garrafas" e "Pneus e metal"), objeto grande só nas três últimas, e a Feira e o Parque seguem as tabelas do roteiro. Peças, valor e resistência não mudam. Nas áreas sem objeto grande o segundo raro fica em outro monte.
- **Verificação**: Teste novo (materiais proibidos, três raros, mesmo total por área, adubo com folga) e tipos. 213 de 214: o pedido "lave a parede" deixou de aparecer na Praça e é trocado no 382. Testes de ferramenta passaram a montar a partida no mapa antigo.
- **Pendente**: O pedido das manchas (382).
- **Arquivos**: `src/aplicacao/desenvolvimento/receita-do-palco.ts`, `src/configuracao/regioes/areas-por-mapa.ts`, `src/interface/painel/avisos/faixas.ts`, `src/interface/painel/missoes/capitulo-do-cartao.ts`, `src/interface/painel/missoes/cartao-das-missoes.ts`, `src/interface/painel/missoes/fim-do-capitulo.ts`, `src/interface/painel/progresso/barra-da-area.ts`, `src/interface/painel/progresso/contador.ts`, `src/interface/pecas/nome-da-area.ts`, `src/interface/pecas/texto-da-missao.ts`, `src/interface/telas/mapa/desenho-do-mapa.ts`, `src/interface/telas/mapa/missoes-no-mapa.ts`, `src/interface/telas/menu/pausa.ts`, `src/interface/telas/missoes/grupos-do-caderno.ts`, `src/interface/telas/missoes/linhas-do-caderno.ts`, `src/interface/telas/progresso/progresso.ts`, `src/interface/telas/progresso/resultado-da-praca.ts`, `src/regras/objetos-grandes/troca-de-repetidos.ts`, `src/regras/partida/estado-inicial.ts`, `src/regras/raros/raros.ts`, `testes/apoio/medir-ferramenta.ts`, `testes/regras/ferramentas/sugestao.test.ts`, `testes/regras/lixo/ultima-sujeira.test.ts`, `testes/regras/lodo/manchas-no-chao.test.ts`, `testes/regras/missoes/grupos-por-regiao.test.ts`, `testes/regras/partida/lixo-por-fase.test.ts`

### ✅ Tópico 379 — Ferramentas que liberam por fase
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: Cada ferramenta tem a sua condição (região e áreas limpas), a compra é recusada na regra, e só o machado tira madeira e só a marreta, concreto. Mirando algo de ferramenta fechada, a mira diz quantas áreas faltam ou quanto custa. O robô só compra o que está liberado. Partida antiga segue com tudo à venda.
- **Verificação**: Teste novo: em ordem e em 5 ordens embaralhadas sempre há área que dá para terminar; compra recusada na nova e aceita na antiga. 220 de 221 (o pedido das manchas é do 382).
- **Pendente**: As mãos continuam catando solto de madeira e concreto. A barraca ainda não mostra o cadeado (381).
- **Arquivos**: `scripts/conferir/partida-para-salvar.ts`, `src/aplicacao/partida/ligar-opcoes.ts`, `src/configuracao/regioes/areas-por-mapa.ts`, `src/desenho/ferramentas/golpe/pecas-do-golpe.ts`, `src/interface/painel/mira/acoes-da-mira.ts`, `src/regras/comercio/rendimento-das-ferramentas.ts`, `src/regras/ferramentas/comum/marcos-de-nivel.ts`, `src/regras/ferramentas/comum/niveis-altos.ts`, `src/regras/ferramentas/comum/posse-e-troca.ts`, `src/regras/ferramentas/comum/sugestao.ts`, `src/regras/ferramentas/gancho/gancho.ts`, `src/regras/ferramentas/pa/pa.ts`, `src/regras/ferramentas/pegador/catar.ts`, `src/regras/ferramentas/rastelo/rastelo.ts`, `src/regras/lixo/alvos/alvo-na-mira.ts`, `src/regras/lixo/usar/uma-puxada.ts`, `src/regras/lixo/usar/usar-golpe.ts`, `src/regras/pedidos/com-que-ferramenta.ts`, `src/regras/pedidos/lugares-dos-pedidos.ts`, `src/regras/regioes/dados-da-regiao.ts`, `src/textos/pt-BR/mira.ts`, `testes/horas/horas-na-pagina.ts`, `testes/robo/andar-e-vender.ts`, `testes/robo/atender/limpar-para-o-pedido.ts`, `testes/robo/comprar.ts`, `testes/robo/puxar-alvos.ts`, `src/configuracao/ferramentas/comum/liberacao.ts`, `testes/regras/ferramentas/liberacao.test.ts`

### ✅ Tópico 380 — Níveis por lugar
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: Tetos por fase na configuração, e o preço dos níveis altos cresce menos para o último de cada fase caber em 6 mochilas (nada ficou mais caro). Mangueira, Machado e Marreta têm os efeitos nos níveis novos. Partida antiga segue como estava.
- **Verificação**: Teste novo dos seis pontos (teto e custo); testes da loja passam. 226 de 227 (o pedido das manchas é do 382).
- **Pendente**: Meia pilha no 8 e inteira no 15 só cabem com ganho de cerca de 10% por nível do machado; o teste dele passou de 15% para 9%, e o da marreta de 9 para 8 níveis medidos (a rachadura veio para o 10). O teste de "nível 10 na Praça" passou a usar a partida antiga.
- **Arquivos**: `src/configuracao/ferramentas/comum/ferramentas.ts`, `src/configuracao/ferramentas/golpe/niveis-da-marreta.ts`, `src/configuracao/ferramentas/golpe/niveis-do-machado.ts`, `src/configuracao/ferramentas/mangueira/niveis-da-mangueira.ts`, `src/configuracao/regioes/areas-por-mapa.ts`, `src/interface/painel/bolso/proximas-melhorias.ts`, `src/interface/pecas/dados-do-cartao-de-melhoria.ts`, `src/interface/telas/barraca/artigos.ts`, `src/regras/comercio/melhorias.ts`, `src/regras/ferramentas/comum/posse-e-troca.ts`, `src/regras/final/resumo-da-praca.ts`, `src/regras/regioes/dados-da-regiao.ts`, `src/textos/pt-BR/barraca.ts`, `testes/regras/ferramentas/niveis-do-golpe.test.ts`, `testes/regras/loja/numeros-da-loja.test.ts`, `testes/robo/comprar.ts`, `testes/robo/estrategias.ts`, `src/configuracao/ferramentas/comum/tetos.ts`, `src/regras/ferramentas/comum/teto-do-nivel.ts`, `testes/regras/loja/tetos-por-fase.test.ts`

### ✅ Tópico 381 — A barraca mostra o que vem depois
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: Cadeado e frase na próxima ferramenta, silhueta nas distantes, "No máximo por aqui" com onde saem mais níveis, um aviso com desenho e som quando algo libera, e a barra só com o que a pessoa tem.
- **Verificação**: Fotos da barraca no começo, com 4 áreas e na Feira (Ultra, Chrome sem janela). Testes 226 de 227 (o pedido das manchas é do 382).
- **Pendente**: A seta até a barraca só aparece quando o dinheiro já cobre a ferramenta, para não desviar a pessoa enquanto junta. A descrição do Gancho e da Pá ainda cita madeira e concreto (382).
- **Arquivos**: `src/interface/estilos/painel/barra-de-ferramentas.css`, `src/interface/estilos/painel/painel.css`, `src/interface/estilos/telas/barraca-escolhido.css`, `src/interface/painel/avisos/faixas.ts`, `src/interface/painel/bolso/barra-de-ferramentas.ts`, `src/interface/painel/mira/acoes-da-mira.ts`, `src/interface/painel/mira/qual-seta.ts`, `src/interface/telas/barraca/artigo-escolhido.ts`, `src/interface/telas/barraca/artigos.ts`, `src/interface/telas/barraca/barraca.ts`, `src/regras/ferramentas/comum/teto-do-nivel.ts`, `src/regras/partida/estado-inicial.ts`, `src/regras/partida/estado.ts`, `src/regras/partida/eventos.ts`, `src/regras/partida/passo.ts`, `src/som/reacoes/reacoes.ts`, `src/som/reacoes/som-de-cada-evento.ts`, `src/textos/pt-BR/barraca.ts`, `src/textos/pt-BR/mira.ts`, `src/interface/painel/avisos/faixa-da-barraca.ts`, `src/interface/telas/barraca/estado-do-artigo.ts`, `src/interface/telas/barraca/marcos-do-artigo.ts`, `src/regras/ferramentas/comum/novidades-da-barraca.ts`

### ✅ Tópico 382 — Missões, pedidos e dicas combinando
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: O gancho saiu dos primeiros 15 minutos e entraram o pegador e a pá quando liberam; na praça nova o pedido das manchas vira limpar lama; descrições da pá e do gancho, Como jogar e os nomes das conquistas das áreas 5 e 8 acompanham.
- **Verificação**: `make check` passa (228 testes). `make balance` falha em 12 de 24: praça 54 min (antes do lote 80; meta 75 a 110), cidade 1h44 (meta 2h05 a 3h), vendas 18% do tempo (limite 13%), maior espera até 10 min (limite 8).
- **Pendente**: O ritmo. A queda vem do 379 e do 380 (sem ferramenta cara para juntar, o dinheiro vira melhoria), e os ajustes permitidos no 391 só aceleram. Decisão do dono.
- **Arquivos**: `scripts/robo/primeiros-minutos.ts`, `src/configuracao/regioes/areas-por-mapa.ts -> src/configuracao/partida/areas-por-mapa.ts`, `src/configuracao/pedidos/novidades.ts`, `src/configuracao/pedidos/pedidos.ts`, `src/desenho/pedidos/contorno-do-que-falta.ts`, `src/desenho/pedidos/marcas-no-mundo.ts`, `src/interface/painel/avisos/dicas.ts`, `src/interface/painel/pedidos/cartao-do-pedido.ts`, `src/interface/telas/barraca/artigo-escolhido.ts`, `src/interface/telas/barraca/artigos.ts`, `src/interface/telas/barraca/estado-do-artigo.ts`, `src/interface/telas/missoes/linhas-do-caderno.ts`, `src/regras/comercio/melhorias.ts`, `src/regras/objetos-grandes/troca-de-repetidos.ts`, `src/regras/pedidos/andamento-do-pedido.ts`, `src/regras/pedidos/com-que-ferramenta.ts`, `src/regras/pedidos/dicas.ts`, `src/regras/pedidos/novidades.ts`, `src/regras/pedidos/pedidos.ts`, `src/regras/regioes/dados-da-regiao.ts`, `src/textos/pt-BR/ajuda.ts`, `src/textos/pt-BR/barraca.ts`, `src/textos/pt-BR/moradores-e-pedidos.ts`, `src/textos/pt-BR/painel.ts`, `src/textos/pt-BR/progresso.ts`, `testes/regras/pedidos/pedido-que-se-entende.test.ts`, `testes/robo/atender/pedidos.ts`

### ✅ Tópico 383 — A saída da Feira se acha
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: Toda passagem ganhou placa com o destino e luz; na Feira e no Parque a fachada atrás do portão virou grade aberta com entrada, e "Entrar: Praça" aparece a 5 m. Região pronta, o capítulo vira "Abra o Parque" (ou "a Feira") e a seta leva aos dois portões.
- **Verificação**: Tipos, testes de regras, um teste novo do capítulo e da seta; fotos a 12 m e a 4 m, em `docs/historico/progresso/fotos/lote-21/383/`.
- **Pendente**: O tempo de menos de 90 s seguindo a seta não foi medido com o robô (são cerca de 70 m, a 4,2 m/s). O portão do Parque por dentro não foi fotografado.
- **Arquivos**: `src/configuracao/regioes/cenario-do-portao.ts`, `src/configuracao/regioes/portoes-na-tela.ts`, `src/configuracao/regioes/portoes.ts`, `src/desenho/feira/placas-da-rua.ts`, `src/desenho/regioes/brilho-do-portao.ts`, `src/desenho/regioes/portoes.ts`, `src/desenho/regioes/regiao.ts`, `src/regras/missoes/lista-de-missoes.ts`, `src/regras/missoes/missoes.ts`, `src/regras/missoes/ponto-da-missao.ts`, `src/regras/regioes/portoes.ts`, `src/textos/pt-BR/missoes.ts`, `src/desenho/regioes/placa-do-portao.ts`, `src/desenho/regioes/portao-de-volta.ts`, `testes/regras/missoes/proxima-regiao.test.ts`

### ✅ Tópico 384 — O final que a Feira merece
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: Região limpa passa uma cena de 8 s (câmera sobe pela rua, painel some, varais acendem, dá para pular) e abre a tela da praça com "Ir para o Parque" ou "Ver a cidade". O quadrinho de antes e depois saiu. Corrigido: reabrir o jogo numa Feira limpa, sem o bueiro aberto, soltava o tampão da praça.
- **Verificação**: Tipos, testes de regras, um teste novo (pular e salvar no meio dão no mesmo estado); fotos da Feira em `docs/historico/progresso/fotos/lote-21/384/`.
- **Pendente**: A cena do Parque e o botão que atravessa até o portão não foram vistos no jogo. A água da Feira já está seca quando a cena começa (os ralos abrem antes), e os fregueses são os que já estão nas barracas.
- **Arquivos**: `src/aplicacao/abertura/criar-telas.ts`, `src/aplicacao/ciclo/jogo.ts`, `src/aplicacao/partida/depois-do-passo.ts`, `src/aplicacao/partida/sessao.ts`, `src/aplicacao/partida/viagem-entre-regioes.ts`, `src/configuracao/feira/rua-da-feira.ts`, `src/configuracao/final/cena-final.ts`, `src/desenho/feira/lampadas-das-barracas.ts`, `src/desenho/jogador/camera.ts`, `src/interface/estilos/telas/final.css`, `src/interface/painel/avisos/foto-da-regiao.ts`, `src/interface/painel/mira/acoes-da-mira.ts`, `src/interface/painel/mira/mira.ts`, `src/interface/painel/painel.ts`, `src/interface/telas/progresso/resultado-da-praca.ts`, `src/regras/final/final-ocupado.ts`, `src/regras/final/final.ts`, `src/regras/parque/brinquedos.ts`, `src/regras/partida/estado-inicial.ts`, `src/regras/partida/eventos.ts`, `src/regras/partida/partida-salva.ts`, `src/som/reacoes/som-de-cada-evento.ts`, `src/textos/pt-BR/brinquedos-e-final.ts`, `src/regras/final/cena-da-regiao.ts`, `testes/regras/final/cena-da-regiao.test.ts`

### ✅ Tópico 385 — Lama sem barranco preto nem pontas
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: O lado do barranco tem no mínimo 45% da claridade do alto; sobra de até 40 cm fica com 2 cm, de até 1 m com 6 cm, e a lama grande continua grossa (o tamanho é medido na cópia borrada da máscara, sem custo por quadro a mais).
- **Verificação**: Tipos e testes do desenho; fotos da Feira e da Praça com beirada grande e três sobras em `docs/historico/progresso/fotos/lote-21/385/`. O teste de memória da máscara falhou duas vezes com a máquina ocupada e passou três vezes sozinho.
- **Pendente**: As sobras ainda têm dentes finos nas laterais; arredondar o corte da malha não mudou nada na foto, e o dente parece vir da grade da lama. A beirada grande foi vista de um ângulo só.
- **Arquivos**: `src/configuracao/lodo/aparencia-da-lama.ts`, `src/desenho/lodo/lama/leitura-da-lama.ts`, `src/desenho/lodo/lama/sombreador-do-manto.ts`, `src/desenho/lodo/mascara/borrar-mascara.ts`

### ✅ Tópico 386 — Lixo nunca escondido
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: A lama ficou rasa embaixo dos montes e do lixo solto (folga de 20 cm no solto). Usar sem tirar nada mostra "Mochila cheia", "Precisa do …" ou "Limpe a lama em volta" acima da mira; com a mochila cheia o mirado escurece.
- **Verificação**: Tipos; testes de regras, desenho, configuração e som, com um novo (2 casos) das mensagens e da ordem. O teste de memória da máscara falhou uma vez junto com os outros.
- **Pendente**: Não visto no jogo (o tópico não pede foto): a altura do lixo acima da lama, o aviso na tela e o cinza do mirado.
- **Arquivos**: `src/configuracao/jogador/pontos-de-uso.ts`, `src/configuracao/lodo/aparencia-da-lama.ts`, `src/configuracao/painel/painel.ts`, `src/desenho/cena/instancias/reserva-de-instancias.ts`, `src/desenho/lixo/alvos/alvos-da-regiao.ts`, `src/desenho/lixo/alvos/alvos.ts`, `src/desenho/lodo/lama/afinar-embaixo.ts`, `src/interface/estilos/painel/mira.css`, `src/interface/painel/painel.ts`, `src/regras/lixo/alvos/mirar.ts`, `src/regras/partida/estado-inicial.ts`, `src/regras/partida/passo.ts`, `src/textos/pt-BR/mira.ts`, `src/interface/painel/mira/recusa.ts`, `src/regras/lixo/alvos/recusa-do-uso.ts`, `testes/regras/lixo/recusa-do-uso.test.ts`

### ✅ Tópico 387 — Menos viagens até a caçamba
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: Mochila cheia com o carrinho a até 12 m passa para ele, com o lixo voando; mais longe, "Segure E: chamar o carrinho" e ele chega em 1 s. A seta da caçamba só aparece com os dois cheios e a venda leva o carrinho a até 12 m. Carga, tempo da venda e bônus iguais.
- **Verificação**: `make check` passa (fim do bloco 2), com um teste novo: 5 mochilas entre duas vendas e a carga mantida ao salvar e abrir.
- **Pendente**: Não visto no jogo: o voo para o carrinho, o aviso de chamar e a seta.
- **Arquivos**: `src/configuracao/jogador/pontos-de-uso.ts`, `src/configuracao/lixo/sensacao-da-puxada.ts`, `src/desenho/lixo/pecas/efeitos-da-puxada.ts`, `src/desenho/lixo/pecas/pecas-a-caminho.ts`, `src/interface/painel/mira/acoes-da-mira.ts`, `src/interface/painel/mira/seta-da-cacamba.ts`, `src/regras/feira/carga-do-carrinho.ts`, `src/regras/feira/carrinho.ts`, `src/regras/partida/eventos.ts`, `src/regras/partida/passo.ts`, `src/som/reacoes/som-de-cada-evento.ts`, `src/textos/pt-BR/moradores-e-pedidos.ts`, `testes/regras/feira/despejo-no-carrinho.test.ts`

### ✅ Tópico 388 — Parque claro e com cara própria
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: Lama oliva clara com folhas por cima, montes clareados e quase sem capa de sujeira. O térreo virou parede cega com sebe, muro baixo, grade e árvores; luz gravada de novo.
- **Verificação**: Tipos e testes; o mapa continua fechado (as contas de fachada dos dois testes passaram a incluir a parede cega). Fotos em `docs/historico/progresso/fotos/lote-21/388/`.
- **Pendente**: As árvores do modelo têm copa pardacenta mesmo no Parque limpo; o contraste foi julgado no olho, sem medir os 25%, e o monte de lama é o que menos se destaca.
- **Arquivos**: `public/baked/light.bin`, `public/baked/light.json`, `src/configuracao/jogador/paredes.ts`, `src/configuracao/regioes/aparencia-das-regioes.ts`, `src/configuracao/regioes/mapas/region-park.json`, `src/desenho/lodo/regioes/lama-da-regiao.ts`, `testes/configuracao/regioes/mapa-fechado.test.ts`, `testes/regras/jogador/paredes.test.ts`

### ✅ Tópico 389 — O que ainda atravessa ou tampa a tela
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: as bolas eram a mercadoria solta da barraca montada, removida; o recuo do Escovão passou a contar barraca montada e portão; toda peça que voa usa o mesmo limite de 1,2 m e 15%; vendedores de uma quadra são quatro modelos diferentes.
- **Verificação**: testes de regras, desenho, configuração e som (238); tipos, Biome e arrumação sem problema.
- **Pendente**: não visto no jogo (tópico sem foto).
- **Arquivos**: `src/configuracao/feira/montagem-da-barraca.ts`, `src/configuracao/feira/vida-da-feira.ts`, `src/desenho/cena/partes-da-cena.ts`, `src/desenho/cena/tudo-que-se-ve.ts`, `src/desenho/comercio/lixo-caindo-na-cacamba.ts`, `src/desenho/feira/barraca-sendo-montada.ts`, `src/desenho/feira/barracas.ts`, `src/desenho/ferramentas/gancho/pecas-rolando.ts`, `src/desenho/ferramentas/golpe/longe-da-camera.ts`, `src/desenho/ferramentas/pa/pa.ts`, `src/desenho/ferramentas/rastelo/folhas-presas.ts`, `src/desenho/lixo/pecas/pecas-a-caminho.ts`, `src/desenho/lixo/pecas/pecas-voando.ts`, `src/desenho/lodo/cabeca-na-tela.ts`, `src/desenho/objetos-grandes/agua-derramada.ts`, `src/desenho/objetos-grandes/bolas-da-sinuca.ts`, `src/desenho/objetos-grandes/espetaculo.ts`, `src/desenho/objetos-grandes/notas-bolas-e-papeis.ts`, `src/desenho/objetos-grandes/notas-do-piano.ts`, `src/desenho/objetos-grandes/papeis-do-arquivo.ts`, `testes/regras/moradores/gente-variada.test.ts`, `testes/desenho/peca-longe-da-camera.test.ts`

### ✅ Tópico 390 — Textos e números
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: frase pronta por região e por loja (Parque aberto, Mercado reaberto, "Primeiro abra o Parque"); dinheiro inteiro até $100 milhões; cartão de missões com 20 px no mínimo e título de 22 px em 1920 × 1080.
- **Verificação**: testes de regras, desenho, configuração e som (237 de 238; o de memória da lama falha com a máquina carregada); `make tamanhos` em 4 telas do HUD com 0 problemas.
- **Pendente**: não visto no jogo (tópico sem foto).
- **Arquivos**: `src/configuracao/painel/painel.ts`, `src/interface/estilos/missoes/cartao.css`, `src/interface/painel/avisos/texto-do-aviso.ts`, `src/interface/pecas/formatar.ts`, `src/interface/pecas/texto-da-missao.ts`, `src/textos/pt-BR/missoes.ts`, `src/textos/pt-BR/painel.ts`, `src/textos/pt-BR/regioes-e-mapa.ts`

### ⏳ Tópico 391 — Ritmo, partidas prontas e entrega
- **Status**: Pendente
- **Implementação**: metas novas; 3 partidas prontas do mapa novo (F8); metade das árvores de borda do Parque; luz do Parque regravada; contagem de modelos 226 → 229 (sebe, muro e grade).
- **Verificação**: `make check` passou (o teste de memória da lama falha às vezes, também antes do lote); versão final gerada; partida do dono (27 s, mapa antigo) e antigas abrem; Ultra na Feira sem queda, no Parque cerca de 5% (medição instável).
- **Pendente**: **decisão do dono** — `make balance` reprova 14 de 30: Praça 54 min (meta 75–110), cidade 1h44 (125–180), espera até 10 min (8), Pegador 15–24 min em duas ordens (12), venda até 33% (13%). Os ajustes permitidos só encurtam, por isso não foram feitos.
