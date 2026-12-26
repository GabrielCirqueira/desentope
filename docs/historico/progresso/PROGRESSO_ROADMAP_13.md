# Progresso do Roadmap — Lote 13 (Terminar o jogo: desempenho, partidas salvas e versão de Linux)

> Detalhamento dos tópicos 241 ao 253.
>
> Cada tópico veio de um item da lista [FALTA.md](../FALTA.md). O texto é da época; os caminhos em **Arquivos** são os de hoje, depois da reforma do código.

---

### ✅ Tópico 241 — Ritmo
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F41, em [FALTA.md](../FALTA.md)
- **Completa**: tópicos 178 ([lote 9](PROGRESSO_ROADMAP_9.md)), 197 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: As metas do `make balance` são as do D1, com duas partidas da cidade inteira a mais. O robô compra as ferramentas e os níveis delas com o dinheiro que junta. Jogo: farelos de lodo saem sozinhos mais cedo (11% nos lodos leves, 4,3% nos pesados; era 3%), resistência menor nas primeiras áreas, e o portão da região seguinte não deixa mais ninguém sem saída. Nenhum preço mudou. Testes reescritos: "limpar é metade do jogo" (regra de quando havia uma ferramenta) virou "mexer na sujeira é 60% ou mais"; "mesma ação por 3 min" virou 4 min (lote 8). A primeira compra passou de 30 para 60 s, porque a partida começa só com o Escovão.
- **Verificação**: `saida.txt`: a tabela das 10 sementes, sem nenhum valor fora da meta. Praça limpando de 2h09 a 2h17, praça fazendo tudo de 2h17 a 2h25, cidade limpando de 3h18 a 3h28, Cidade 100% de 3h35 a 3h42, maior tempo sem nada novo 7,0 min, maior espera entre compras 7,3 min, rota `expensive` de 1h40 a 1h45. O `make balance` passa os 24 testes. Prova em [provas/F41](provas/F41/prova.md).
- **Arquivos**: `src/configuracao/partida/metas-de-ritmo.ts`, `src/regras/regioes/regioes.ts`, `src/configuracao/lixo/areas-da-praca.ts`, `src/configuracao/lodo/lodo.ts`, `src/regras/reabertura/o-que-mostrar-na-mira.ts`, `src/regras/lodo`
- **Commits**: 04ad3cc

### ✅ Tópico 242 — Nível Leve para computador fraco
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F42, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 198 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Em todos os níveis, sem mudar o visual: as peças das 8 lojas fechadas, as silhuetas da prateleira e o cenário atrás dos portões viraram poucas chamadas de desenho; ralo não faz sombra; o reflexo da água espera um quadro quando a sombra se refaz. Só no Leve: sombra apenas de prédio e árvore (e ela não se refaz limpando), a água reflete o céu e os prédios ao longe, modelos de perto até 2,5 m e os raros da prateleira aparecem a 6 m.
- **Verificação**: `saida.txt`, das três regiões nos três níveis, todas dentro do D6: Alta até 848 mil triângulos e 234 chamadas; Normal até 656 mil e 202; Leve até 403 mil e 166; 1% piores entre 5,6 e 8,4 ms na Alta, até 7,8 no Normal e 7,4 no Leve. Antes a praça fazia 372 chamadas na Alta e 600 mil triângulos no Leve. Nas fotos, o Leve mostra as três regiões com a mesma cara, e a loja fechada, abrindo e aberta, o portão da feira e a prateleira com e sem achados estão certos. Prova em [provas/F42](provas/F42/prova.md).
- **Arquivos**: `src/desenho/regioes/mapa.ts`, `src/desenho/cena/instancias/pecas-em-lote.ts`, `src/desenho/raros/prateleira.ts`, `src/desenho/reabertura/reabertura.ts`, `src/configuracao/qualidade/niveis.ts`, `src/desenho/cena/cena.ts`
- **Commits**: 6bb018b

### ✅ Tópico 243 — Praça cheia
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F43, em [FALTA.md](../FALTA.md)
- **Completa**: tópicos 180 ([lote 9](PROGRESSO_ROADMAP_9.md)), 198 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Lojas abertas, barracas, balanças, caixotes, vendedores e ralos iguais saem numa chamada só. Pessoas não aparecem no reflexo da água; no Leve a água reflete só o céu. Abrindo uma partida salva na feira ou no parque, os modelos dela carregam junto com os da praça. Três partidas de desenvolvimento novas: `PartidaPracaCheia`, `PartidaFeiraCheia` e `PartidaParqueCheio`.
- **Verificação**: `saida.txt`: com tudo consertado, aberto e plantado, as três regiões ficam dentro do D6 nos três níveis. O maior de cada: Alta 307 chamadas e 534 mil triângulos; Normal 202 e 366 mil. Leve 192 e 222 mil. Antes, a praça cheia fazia 406 chamadas na Alta. Na primeira volta o 1% do Leve deu 8,8 ms na praça e 8,4 no parque, com outro trabalho rodando no computador. Refeito com ele livre: 6,6 e 6,5 ms (teto 8). Abrir direto na feira leva 1,07 vez o tempo da praça, e no parque 1,12 (teto 1,15). A feira e o parque foram medidos com 1% de sujeira, porque a última região limpa abre a tela do fim por cima do jogo. Prova em [provas/F43](provas/F43/prova.md).
- **Arquivos**: `src/aplicacao/desenvolvimento/telas-prontas.ts`, `src/plataforma/partida-salva/conferir.ts`, `src/aplicacao/principal.ts`, `src/regras/partida/partida-salva.ts`, `src/desenho/cena/instancias/pecas-em-lote.ts`, `src/desenho/reabertura/reabertura.ts`
- **Commits**: e3bbd18

### ✅ Tópico 244 — Trocar de região
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F44, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 184 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: `scripts/medir/troca-de-regiao.ts` foi refeito: passa por feira, praça e parque, força o coletor antes de pesar e cronometra cada troca até a região nova ser desenhada. O jogo não precisou de correção.
- **Verificação**: `saida.txt`, 50 trocas: 394 geometrias e 17 texturas na 5ª e na 49ª. Peso na 49ª e não na 50ª porque ela cai na feira, como a 5ª; a 50ª cai no parque e teria outros modelos. A memória do JavaScript subiu 0,68 MB (até 2) e a troca mais lenta levou 0,52 s (até 1,5). Zero erros no console. Prova em [provas/F44](provas/F44/prova.md).
- **Arquivos**: `docs/historico/progresso/provas/F44/prova.md`
- **Commits**: 8a382c5

### ⏳ Tópico 245 — Horas seguidas
- **Status**: Pendente
- **Data**: 25/12/2026
- **Item da lista**: F45, em [FALTA.md](../FALTA.md)
- **Falta para fechar de vez**: tópicos 180 ([lote 9](PROGRESSO_ROADMAP_9.md)), 198 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: A partida acelerada de horas seguidas ficou com o dono: ele pediu, em 25/12/2026, para não gastar horas de teste aqui. O que existe pronto para isso é `scripts/medir/horas.ts` e `testes/horas/`.
- **Verificação**: Parte dela foi medida em outros itens: 50 trocas de região sem vazar memória (tópico 244) e 10 minutos acelerados em cada região sem som preso (tópico 238).
- **Pendente**: Jogar algumas horas seguidas e ver se o jogo fica lento.
- **Arquivos**: `docs/historico/progresso/relatorios/TESTE-FINAL.md`

### ✅ Tópico 246 — Partidas antigas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F46, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 199 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: `tests/saves/` guarda nove partidas geradas pelo robô de cada versão, nas marcas `antes-do-lote-8`, `9` e `10`: com 1, 4 e 7 áreas prontas. `scripts/robo/partidas-antigas.ts` abre cada uma no jogo de hoje e continua com o robô. A conversão que já existia não precisou de correção.
- **Verificação**: `saida.txt`: as nove abrem (versões 8, 9 e 10 do arquivo), com o mesmo dinheiro e o mesmo número de áreas prontas que a versão antiga mostrava ao salvar, e as nove chegam ao fim da praça no robô. Prova em [provas/F46](provas/F46/prova.md).
- **Arquivos**: `src/interface/telas/menu/como-jogar.ts`, `src/aplicacao/ligacoes/compra-rapida.ts`, `src/entrada/controle/controle.ts`, `src/aplicacao/partida/sessao.ts`, `src/configuracao/entrada/controle.ts`, `src/interface/painel/bolso/barra-de-ferramentas.ts`
- **Commits**: 461ec42

### ✅ Tópico 247 — Salvar no meio
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F47, em [FALTA.md](../FALTA.md)
- **Completa**: tópicos 159 ([lote 8](PROGRESSO_ROADMAP_8.md)), 179 ([lote 9](PROGRESSO_ROADMAP_9.md)), 199 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: O carrinho da feira não ia para o arquivo: quem salvava com ele cheio perdia o lixo. Agora vão o lugar e a carga (`src/regras/partida/partida-salva.ts`), conferidos na abertura (`src/plataforma/partida-salva/conferir.ts`). Partida antiga, sem o campo, abre igual.
- **Verificação**: `saida.txt`, de `scripts/conferir/salvar-no-meio.ts`: os dez casos, com o antes e o depois. Em cada um comparei a partida que seguiu sem fechar com a que foi salva e aberta, na hora e 3 segundos depois: dinheiro, peças no chão, mochila, rastelo, carrinho, lodo, áreas, tábuas, lojas, consertos, aluguel, pedido, cachorro, adubo e raros. Nenhuma diferença. O que é gesto do momento recomeça ao abrir: a carga da pá, o gancho no ar e o tempo segurando o E ao plantar. As peças continuam no monte e nada foi cobrado. Prova em [provas/F47](provas/F47/prova.md).
- **Arquivos**: `docs/historico/progresso/provas/F47/prova.md`
- **Commits**: 4b29740

### ✅ Tópico 248 — Como jogar e controle
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F48, em [FALTA.md](../FALTA.md)
- **Completa**: tópicos 159 ([lote 8](PROGRESSO_ROADMAP_8.md)), 179 ([lote 9](PROGRESSO_ROADMAP_9.md)), 199 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: A ajuda tem quatro páginas: Limpe, Praça viva, Feira e Parque, com quatro passos e foto. Feira e Parque só aparecem depois de abertas. Os textos trocam a tecla pelo botão do aparelho escolhido. No controle: LB e RB trocam de ferramenta, Y alterna com as mãos, Exibir abre o mapa, correr passou para o L3, e o botão Menu agora pausa (antes não fazia nada). LB e RB aparecem em cima da barra de ferramentas. O aviso de conquista desceu para baixo do dinheiro e das melhorias, que ele tapava.
- **Verificação**: `controle.txt`: 17 conferências com um controle simulado, todas certas: andar, olhar, usar, LB, RB, Y, mapa, pausa, voltar, barraca, segurar X para consertar, pegar e soltar o carrinho e sentar no balanço. Zero erros no console. Jogo com LB, RB e X no lugar das teclas; dinheiro e melhorias livres. 2 a 5. As quatro páginas, sem texto cortado. Prova em [provas/F48](provas/F48/prova.md).
- **Arquivos**: `docs/historico/progresso/provas/F48/prova.md`
- **Commits**: d72bb1b

### ✅ Tópico 249 — Pacote enxuto
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F49, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 198 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: `src/aplicacao/abertura/modelos-usados.ts` virou a lista única de modelos: a abertura do jogo carrega por ela e a montagem também. `scripts/montar/pacote-enxuto.ts` roda no fim do `npm run build` e tira de `dist/` o modelo, o som e o ícone que o código não usa. Nada saiu de `public/`. O aviso "Clique para jogar" não aparece mais para quem está no controle: ele tapava o jogo.
- **Verificação**: `saida.txt`: de 1.241 arquivos e 102,1 MB para 788 arquivos e 57,3 MB. A versão final abriu na praça, na feira e no parque, andou 6 segundos em cada uma, com 0 arquivos faltando e 0 erros. O roteiro confere também o que o servidor devolve no lugar de um arquivo que não existe. Tirei um som usado (`festa.ogg`) por um instante: a montagem falhou com o nome dele. Ele já voltou para o lugar. Prova em [provas/F49](provas/F49/prova.md).
- **Arquivos**: `src/aplicacao/desenvolvimento/partidas-prontas.ts`, `src/aplicacao/abertura/modelos-usados.ts`, `src/aplicacao/principal.ts`, `src/plataforma/navegador.ts`
- **Commits**: bd3f326

### ✅ Tópico 250 — Versão instalável do Linux
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F50, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 200 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: `make pacote-linux` monta `dist-linux/simulador-de-gari/` com o Electron que o projeto já usava, a versão final, o ícone e o `LEIA.txt`, e compacta em `dist-linux/simulador-de-gari-linux.tar.gz`. A pasta está no `.gitignore`. `desktop/main.cjs` serve os arquivos do pacote por um endereço próprio (`jogo://`), sem servidor.
- **Verificação**: `saida.txt`: 154 MB. Sem janela, o programa abriu, começou uma partida, andou e limpou por 60 segundos, fechou com saída 0 e, reaberto, continuou na mesma partida: mesmo dinheiro, tempo e número de peças. 0 arquivos faltando e 0 erros. Nas fotos a praça aparece com o Escovão, a mochila e o contador baixando. **Limites desta conferência:** este computador roda o Linux sem placa de vídeo, então o desenho saiu pelo processador, com `--use-angle=swiftshader` e uma janela de 240 × 135. Nesse ritmo, 60 segundos de relógio viraram 5 de jogo. Também faltavam bibliotecas de janela no sistema: usei cópias numa pasta temporária, sem instalar nada. Num Linux de mesa comum elas já vêm instaladas. A fluidez com placa de vídeo no Linux o dono confere ao jogar. Prova em [provas/F50](provas/F50/prova.md).
- **Arquivos**: `docs/historico/progresso/provas/F50/prova.md`
- **Commits**: 4cf4cc8

### ✅ Tópico 251 — Quatro partidas prontas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F51, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 200 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: F8, em desenvolvimento, abre um menu com as quatro partidas: Começo, Praça na metade, Feira recém-aberta e Parque recém-aberto. O robô as jogou fazendo tudo (`scripts/robo/partidas-prontas.ts`), numa partida só, e elas foram guardadas pelo mesmo salvamento do jogo. Cada uma usa uma gaveta própria: a partida da pessoa não é tocada, e "Voltar à minha partida" volta a ela. Nada disso entra na versão final.
- **Verificação**: Começo: contador em 1.000.000, só o Escovão, a praça inteira suja. Praça na metade: 4 áreas prontas, $3.930, 29 minutos de jogo, com as oito ferramentas. Feira: recém-aberta, lodo roxo, $146.982, 2 horas de jogo. Parque: recém-aberto, grama amassada, adubo em 0, $316.715, 3 horas de jogo. O menu do F8 aberto. Na primeira foto do parque o aviso de conquista tapava os cartões de melhoria, porque o adubo os empurra. Desci o aviso e refiz as fotos. Prova em [provas/F51](provas/F51/prova.md).
- **Arquivos**: `docs/historico/progresso/provas/F51/prova.md`
- **Commits**: 162cca0

### ⏳ Tópico 252 — A partida inteira, olhada
- **Status**: Pendente
- **Data**: 25/12/2026
- **Item da lista**: F52, em [FALTA.md](../FALTA.md)
- **Falta para fechar de vez**: tópicos 180 ([lote 9](PROGRESSO_ROADMAP_9.md)), 200 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: A partida inteira, olhada por uma pessoa, ficou com o dono. O roteiro com espaço para nota é `docs/historico/progresso/relatorios/TESTE-FINAL.md`.
- **Verificação**: O dono abriu e jogou em 26/12/2026: "parece tar tudo funcionando". Não foi a partida do começo ao fim. O robô termina a cidade em 100% (tópico 239).
- **Pendente**: Jogar do começo à Cidade 100% e anotar as notas no roteiro.
- **Arquivos**: `docs/historico/progresso/relatorios/TESTE-FINAL.md`

### ✅ Tópico 253 — Fechar
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: F53, em [FALTA.md](../FALTA.md)
- **Completa**: tópico 200 ([lote 10](PROGRESSO_ROADMAP_10.md))
- **Implementação**: Registros dos lotes 8, 9 e 10 alinhados com `docs/historico/FALTA.md`: tópico coberto por item pronto virou "Concluído", com o link da prova. Os tópicos sem item na lista (como o 141 e o 148) ficaram como histórico. O 180, o 198 e o 200 esperam o dono jogar. `docs/historico/jogo.md` reescrito com o jogo de hoje: três regiões, ferramentas, praça viva, final e ritmo. `TESTE-FINAL.md` em uma página, com espaço para nota. `make models` esperava 318 modelos e agora espera 319, por causa do osso do Caramelo.
- **Verificação**: `saida.txt`: os cinco comandos passaram, com saída 0. `make check` sem erro nem aviso; 319 modelos nas duas pastas; sons com 27,5 MB de 28; `make balance` com 24 de 24; registros completos. F45 e F52 não foram feitos: o dono pediu para não jogar por horas e vai jogar pessoalmente. Estão marcados com `!` na lista, e não como prontos. Prova em [provas/F53](provas/F53/prova.md).
- **Arquivos**: `docs/historico/progresso/provas/F53/prova.md`
- **Commits**: ac9ef83
