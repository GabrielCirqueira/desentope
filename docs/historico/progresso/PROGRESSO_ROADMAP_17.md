# Progresso do Roadmap — Lote 17 (Gostoso de limpar)

> Detalhamento dos tópicos 309 ao 328.

---

### ✅ Tópico 309 — Ponto de volta e números de hoje
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Marca `antes-do-lote-17`, troca de lote e o roteiro `scripts/medir/ferramentas.ts`, que mede pelas regras o gancho nos objetos grandes e as peças por segundo de cada ferramenta. A tabela de "antes" está em `relatorios/lote-17-antes-e-depois.md`.
- **Verificação**: O gancho parado leva 9,8 s no pneu, 20,8 s na geladeira e 29,7 s no armário, perto dos 9,5, 18 e 30 s da gravação. `make balance`: 23 de 24, com a falha antiga da rota `expensive`. Quadros por segundo: 233, 159 e 112.
- **Arquivos**: `scripts/medir/ferramentas.ts`, `testes/apoio/soltar-na-faixa.ts`, `docs/historico/roadmaps/lote-17.md`

### ✅ Tópico 310 — Defeitos vistos na gravação
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: 1) um Esc vale uma ação: com ele apertado o jogo não tenta prender o mouse, e perder o mouse logo depois de fechar uma tela não abre a Pausa; o E também fecha a barraca, e o botão do controle que fechou a tela não vale no jogo. 2) Toda dica sai em 8 s e descansa 5 minutos, dando a vez para a próxima. 3) "Fale com quem pede" saiu. 4) "Limpe em volta" tem uma barra em vez do número. 5) Folha a menos de 60 cm do olho não é desenhada. 6) O halo do poste acompanha a altura do sol. 7) Os hexágonos eram as flores das áreas limpas, e não papel picado: agora têm cinco pétalas. 8) A linha de medição some com uma tela aberta.
- **Verificação**: No Chrome, a barraca foi fechada 10 vezes de cada jeito (Esc, E, Fechar e controle simulado) e voltou ao jogo nas 40. A dica do começo sumiu em 8 s e voltou depois de 5 minutos. Fotos olhadas da barraca, da barra, do poste, das flores e da árvore.
- **Pendente**: Conferir o Esc com teclado de verdade na janela do `make dev`: os testes usam teclas simuladas e o mouse não fica preso neles.
- **Diferente do plano**: O tronco das árvores já era obstáculo; só a folha precisava mudar.
- **Arquivos**: `src/aplicacao/ligacoes/entrada.ts`, `src/aplicacao/abertura/fluxo-das-telas.ts`, `src/regras/pedidos/dicas.ts`, `src/interface/painel/avisos/dicas.ts`, `src/interface/painel/mira/nome-do-alvo.ts`, `src/desenho/praca/vida/flores.ts`, `src/desenho/praca/vida/lampadas-dos-postes.ts`

### ✅ Tópico 311 — O lodo sai em camadas e se junta na frente
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: O lodo aparece em três estados de borda nítida (grosso, película e chão), com troca em 0,12 s numa cópia da grade feita só para a tela. Um rolo de lama cresce de 2 a 14 cm na frente da cabeça, na cor da região, e se desfaz em 8 a 14 torrões ao encher, ao virar mais de 60 graus ou ao soltar. As gotas saem das pontas conforme a velocidade. No Leve o molhado é só o chão mais escuro.
- **Verificação**: Fotos do Escovão 1, 5 e 9 na praça e na feira, com e sem água: a listra fica nítida, com a película nas bordas, as pontas do rolo dos dois lados e os torrões depois de soltar. A grade é a mesma por construção: nenhum arquivo de `src/regras` mudou.
- **Diferente do plano**: De trás, a cabeça tapa o meio do rolo, então ele passa um pouco das pontas e dobra para trás para ser visto. As gotas ficaram em `respingos.ts`, e a espuma não precisou mudar.
- **Arquivos**: `src/configuracao/lodo/sensacao-de-limpar.ts`, `src/desenho/lodo/lodo.ts`, `src/desenho/lodo/rastro-molhado.ts`, `src/desenho/lodo/rolo-de-lodo.ts`, `src/desenho/lodo/torroes.ts`, `src/desenho/lodo/respingos.ts`, `src/desenho/lodo/escovao.ts`

### ✅ Tópico 312 — O peso, o brilho e o fecho do Escovão
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Blocos de 1 m com menos de 12% de lodo terminam sozinhos, pagam igual, brilham por 0,25 s e avisam com `blocoLimpo`, que sobe de nota até a oitava. A cabeça treme até 6 mm, inclina e atrasa no lodo grosso, cabe em 21% por 35% da tela e para antes de paredes e montes. Um "+$" ao lado da mira soma a sequência. O controle vibra no lodo grosso e em cada bloco, conforme a opção de tremor.
- **Verificação**: Numa área passada seis vezes com pouca força fecharam 67 blocos; o que saiu, o que falta e a soma da grade bateram, e nenhuma casa protegida mudou. Fotos do Escovão 1, 3, 5, 9 e 20 com listra, rolo, brilho e "+$", e encostado na barraca. `make balance`: 22 de 24. A rota `expensive` já falhava, e a cidade fazendo tudo ficou 4 minutos abaixo do mínimo; o ritmo é do tópico 327.
- **Pendente**: A vibração não foi sentida num controle de verdade.
- **Diferente do plano**: O recuo da cabeça é só no desenho. Nos níveis 8 e 9, olhando para longe, a mira ainda cai sobre o guidão da lavadora.
- **Arquivos**: `src/regras/lodo/fechar-bloco.ts`, `src/regras/lodo/apagar-lodo.ts`, `src/desenho/lodo/cabeca-na-tela.ts`, `src/desenho/lodo/brilho-do-bloco.ts`, `src/desenho/ferramentas/comum/peso-da-ferramenta.ts`, `src/interface/painel/mira/ganho-do-chao.ts`, `src/entrada/controle/vibracao.ts`, `src/aplicacao/ligacoes/vibracao.ts`

### ✅ Tópico 313 — O som de limpar
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: O laço único virou camadas que seguem o que acontece: atrito que sobe de tom com a velocidade e fica grave no lodo grosso, lama empurrada conforme a espessura, motor do nível 9 em diante, chiado curto no chão limpo, torrão quando o rolo se desfaz e uma nota que sobe a cada bloco. Com o pacote do lote 17, todas usam os sons próprios. São no máximo quatro vozes juntas.
- **Verificação**: Mistura de 5 s medida em LUFS com os sons do pacote: o Escovão fica de 4,0 a 6,4 dB acima dos passos no lodo, e a pá continua mais alta. No jogo, com a máquina, começaram os três contínuos, os torrões, o chiado e os blocos, sem erro no console.
- **Pendente**: Ninguém ouviu ainda: a medida não diz se é gostoso.
- **Arquivos**: `src/som/lugar/escovao.ts`, `src/configuracao/som/escovao.ts`, `src/configuracao/som/sons.ts`, `src/regras/lodo/encher-o-rolo.ts`, `src/desenho/lodo/rolo-de-lodo.ts`, `src/aplicacao/ligacoes/som.ts`

### ✅ Tópico 314 — Mancha que parece mancha
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: A regra de antes era que o Escovão já tirava a mancha, com a mesma força da mangueira, e o documento dizia o contrário. Agora a mangueira leva no máximo 1,2 s e o Escovão três vezes isso. A mancha virou óleo, limo ou ferrugem, com cor e recorte próprios, e boia onde está alagado: antes ficava no fundo da água turva, sem ninguém ver. Limpando, o anel da mira enche; com outra ferramenta, a mira diz "Mancha" e a tecla.
- **Verificação**: Conta em três áreas, com força 1 e 12: 1,20 s na mangueira e 3,60 s no Escovão nas mais duras, pagamento uma vez só, e a mancha salva pela metade voltou igual. Fotos das três manchas na praça alagada e no parque.
- **Pendente**: —
- **Diferente do plano**: Quem ainda não tem a mangueira vê a tecla do Escovão, que também resolve.
- **Arquivos**: `src/regras/lixo/alvos/mancha-na-mira.ts`, `src/regras/ferramentas/mangueira/lavar.ts`, `src/desenho/lodo/mancha.ts`, `src/desenho/lixo/alvos/lugar-do-alvo.ts`, `src/interface/painel/mira/acoes-da-mira.ts`, `src/interface/painel/mira/mira.ts`

### ✅ Tópico 315 — Gancho em trancos
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: No objeto grande, segurar estica a corda por 0,8 s, com a barrinha da pá ao lado da mira. Soltar na faixa clara puxa o dobro, fora dela metade, e sem soltar o tranco sai sozinho. O gancho fica preso entre um tranco e outro, recuar soma 30% e ficar parado não castiga. Em 25%, 50% e 75% o objeto se arrasta até a pessoa, inclina, range e espirra lodo. O rangido da corda para 0,08 s antes do baque.
- **Verificação**: Tempos medidos só segurando e na faixa: pneu de trator 3,6 e 1,7 s; geladeira 7,6 e 3,5 s; armário 10,0 e 4,1 s. Conferidos por roteiro: alvo que some, corda que solta pela distância, gravar no meio, dois objetos no nível 20 e clicar sem parar, que não vira atalho. Fotos da máquina de lavar em quatro lugares antes de sair.
- **Pendente**: Sentir o ritmo dos trancos jogando.
- **Diferente do plano**: No nível 20, o segundo objeto podia ficar para trás quando havia um raro por perto; isso já acontecia antes e foi corrigido.
- **Arquivos**: `src/configuracao/ferramentas/gancho/tranco.ts`, `src/regras/lixo/usar/dar-tranco.ts`, `src/regras/ferramentas/gancho/gancho.ts`, `src/desenho/objetos-grandes/objeto-grande.ts`, `src/interface/painel/mira/barrinha-da-pa.ts`

### ✅ Tópico 316 — Marreta e machado que valem a compra
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: O golpe do machado e o da marreta passaram a render bem mais. A pá e o gancho não mudaram. Ao encostar, a ferramenta para 0,05 s e levanta pó. A borda da marreta acende no ponto mais alto, e o golpe seguinte pode ser pedido 0,15 s antes de o anterior acabar.
- **Verificação**: Peças por segundo nos níveis 1, 3, 7 e 10: marreta 7,67, 9,50, 13,17 e 15,93; pá na faixa 3,90, 4,83, 7,33 e 89,47; machado 59,37, 73,63, 102,13 e 123,53; gancho na madeira 13,27, 16,47, 45,73 e 55,30. As três metas fecham. Fotos da marreta subindo, no alto e batendo.
- **Pendente**: Sentir o peso do golpe jogando.
- **Diferente do plano**: A rachadura que cresce a cada golpe já existia e ficou como estava.
- **Arquivos**: `src/configuracao/ferramentas/comum/ferramentas.ts`, `src/regras/ferramentas/golpe/golpe.ts`, `src/desenho/ferramentas/golpe/borda-acesa.ts`, `src/desenho/ferramentas/golpe/pose-do-golpe.ts`

### ✅ Tópico 317 — A receita da pá nas outras ferramentas
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Cada ferramenta ganhou o que faltava. A pá joga um torrão 40% maior e bate mais seca na faixa clara. O rastelo desce na mão conforme enche e estoura em folhas ao soltar. O pegador fecha antes de a peça sair do chão. O saco puxa a mão e balança. No gancho, a peça estala, salta do monte e rola, agora também a madeira. Na mangueira, a água abre em roda onde bate e a sujeira escorre. O monte treme 0,2 s antes de cada leva cair, com poeira baixa e um som mais grave a cada vez.
- **Verificação**: Sequência de 6 fotos do rastelo, pegador, mãos, gancho, mangueira e pá, olhadas uma a uma, sem erro no console. Nenhum número de rendimento mudou.
- **Pendente**: O estalo, o tchac e os sons das levas foram ligados, mas ninguém ouviu ainda.
- **Diferente do plano**: O tremor vem entre a última peça da leva e a queda.
- **Arquivos**: `src/desenho/ferramentas/comum/peso-na-mao.ts`, `src/configuracao/ferramentas/comum/peso-na-mao.ts`, `src/desenho/lixo/pecas/estouros-da-puxada.ts`, `src/desenho/lixo/montes/sensacao-do-monte.ts`, `src/desenho/ferramentas/gancho/pecas-rolando.ts`, `src/desenho/efeitos/efeito-continuo.ts`

### ✅ Tópico 318 — Vender ainda melhor
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Cada material cai na caçamba com o próprio som, do pacote do lote 17. A caçamba balança conforme o peso da peça e um monte de lixo sobe dentro dela. O total ao lado da mira cresce a cada moeda e para com um estalo. Com a carga cheia, a tampa quica mais alto, o visor e o total piscam, aparece "Carga cheia +10%" e toca o som próprio.
- **Verificação**: Três vendas em foto e com os sons anotados: 5 peças em 0,9 s, meia mochila em 1,45 s e mochila cheia em 2,1 s contando o voo da última peça, o mesmo tempo de antes. Só a cheia tocou o som de carga cheia e mostrou o aviso. Sem erro no console.
- **Pendente**: Ninguém ouviu ainda os sons novos da caçamba.
- **Arquivos**: `src/configuracao/comercio/queda-na-cacamba.ts`, `src/desenho/comercio/lixo-na-cacamba.ts`, `src/desenho/comercio/cacamba.ts`, `src/desenho/comercio/visor-da-venda.ts`, `src/interface/painel/bolso/total-da-venda.ts`, `src/regras/comercio/venda.ts`, `src/som/reacoes/reacoes.ts`

### ✅ Tópico 319 — A loja mostra o que muda de verdade
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Cada ferramenta mostra na barraca o número que mais se sente, com o do próximo nível: peças por segundo, força do puxão, folhas por vez, tempo por mancha ou largura e passadas. Embaixo vêm o alcance, o próximo marco com os níveis que faltam e a comparação entre duas ferramentas do mesmo material. As contas ficam nas regras. A ferramenta comprada brilha no cabo no primeiro uso.
- **Verificação**: `scripts/medir/rendimento.ts` jogou pelas regras com as 7 ferramentas nos níveis 1, 5 e 10, e todos os números bateram, com diferença de até 6%. As 8 ferramentas foram abertas na barraca e o brilho no cabo da pá foi visto em foto, sem erro no console.
- **Pendente**: As passadas do Escovão são a conta da regra do lodo e não foram medidas jogando.
- **Arquivos**: `src/regras/comercio/rendimento-das-ferramentas.ts`, `src/interface/telas/barraca/rendimento-do-artigo.ts`, `src/interface/telas/barraca/artigos.ts`, `src/desenho/ferramentas/comum/brilho-da-compra.ts`, `scripts/medir/rendimento.ts`

### ✅ Tópico 320 — Missões nas regras
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: As missões nasceram nas regras: um capítulo por área nas três regiões, com limpar, abrir o ralo e consertar, mais cada conserto, barraca, muda, brinquedo, loja, portão e o tampão. Tudo é lido das regras que já existiam. O jogo escolhe a principal e a mais perto, paga o fim do capítulo uma vez e guarda a missão marcada e os capítulos pagos em campos opcionais do arquivo.
- **Verificação**: `scripts/conferir/regras/missoes.ts` passou inteiro: as 68 missões cobrem todas as áreas, ralos, consertos e lojas, os 2 portões e o tampão; partida nova, 72% com a mesa quebrada, marcar e desmarcar, marcada que termina, ida à feira, gravar e reabrir, e as 9 partidas antigas sem prêmio repetido. Refazer a lista levou 0,44 ms.
- **Pendente**: O prêmio do capítulo aumenta o dinheiro da partida; o ritmo do robô é acertado no 327.
- **Arquivos**: `src/configuracao/missoes/capitulos.ts`, `src/regras/missoes/missoes.ts`, `src/regras/missoes/capitulos.ts`, `src/regras/missoes/lista-de-missoes.ts`, `src/regras/missoes/estado-das-missoes.ts`, `src/regras/missoes/situacao.ts`, `src/regras/partida/passo.ts`, `src/regras/partida/partida-salva.ts`, `scripts/conferir/regras/missoes.ts`, `docs/funcionalidades/missoes.md`

### ✅ Tópico 321 — O cartão fixo
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: O alto à esquerda ganhou o cartão fixo com a missão principal e os passos dela, a mais perto e o pedido, que virou a terceira parte. Vaga vazia some. Passo cumprido é riscado, o seguinte entra em 0,3 s com um som curto. Há uma opção para mostrar completo, só a principal ou nada, e as dicas de baixo que o cartão cobre saíram.
- **Verificação**: Fotos em 1280 × 720 de partida nova, 72% limpa, pedido chamando, pedido aceito, capítulo que termina, feira e parque, sem erro no console; o cartão ocupou 17% da largura e até 25% da altura, antes de a letra crescer um pouco. A conferência de tamanhos passou em 7 telas do jogo e na aba Jogo das Opções, em 6 tamanhos e 3 escalas, com 0 problemas. Os sons dos eventos passaram.
- **Pendente**: A troca de passo foi vista em foto parada, não em movimento.
- **Arquivos**: `src/interface/painel/missoes/cartao-das-missoes.ts`, `src/interface/painel/missoes/linha-da-missao.ts`, `src/interface/painel/pedidos/cartao-do-pedido.ts`, `src/interface/estilos/missoes/cartao.css`, `src/interface/pecas/texto-da-missao.ts`, `src/textos/pt-BR/missoes.ts`, `src/regras/pedidos/dicas.ts`, `scripts/conferir/tamanhos-de-tela.ts`

### ✅ Tópico 322 — O caderno de missões e o caminho até elas
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: J, o direcional para baixo do controle e uma placa na Pausa abrem o caderno, com seis abas. Marcar uma linha faz dela a principal do cartão e acende a seta em volta da mira, o anel no mapa e um feixe fraco no lugar; se é de outra região, tudo aponta o portão. Uma seta por vez, com o pedido de prêmio em dobro na frente.
- **Verificação**: No Chrome, numa partida de 72%, só com o teclado: caderno, aba Consertos, mesa de café marcada, seta e feixe no lugar certo, e o conserto feito. Com um controle simulado: abrir, trocar de aba, marcar, fechar e pausar. O teste achou e corrigiu o caderno que reabria sozinho no controle. Seta vista à frente, à direita e atrás. Pausa, Mapa e jogo sem sobreposição em 6 tamanhos e 3 escalas.
- **Pendente**: Nada foi testado com um controle de verdade.
- **Diferente do plano**: `teclas.ts` não mudou, porque as teclas de tela ficam em `fluxo-das-telas.ts`. Pedidos e raros aparecem no caderno, mas não se marcam.
- **Arquivos**: `src/interface/telas/missoes/caderno.ts`, `src/interface/telas/missoes/linhas-do-caderno.ts`, `src/interface/telas/mapa/missoes-no-mapa.ts`, `src/interface/painel/pedidos/seta-do-pedido.ts`, `src/desenho/pedidos/feixe-da-missao.ts`, `src/regras/missoes/ponto-da-missao.ts`, `src/configuracao/missoes/caminho.ts`, `src/interface/estilos/missoes/caderno.css`

### ✅ Tópico 323 — O fim de um capítulo
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Terminar um capítulo mostra duas faixas de 4 segundos, na fila que já existia: a do que acabou (prêmio, tempo na área, o que mudou) e a do próximo, com a loja que ele libera. A Pausa ganhou a linha "Falta 4% para terminar Madeira", só com 85% ou mais da área limpa.
- **Verificação**: No Chrome, consertar a mesa de café numa partida com a área limpa mostrou "Capítulo 2 · Sacolas: pronto! Prêmio $68, em 6:54" e depois "Capítulo 3 · Garrafas", uma faixa por vez e sem abrir tela. A linha da Pausa apareceu com 4% por limpar.
- **Diferente do plano**: `vida-que-volta.ts` e `missoes.ts` não precisaram mudar: a vida já volta na hora e o aviso do fim do capítulo já existia.
- **Arquivos**: `src/interface/painel/missoes/fim-do-capitulo.ts`, `src/interface/painel/avisos/faixas.ts`, `src/interface/telas/menu/pausa.ts`, `src/textos/pt-BR/missoes.ts`

### ✅ Tópico 324 — Gente e bichos
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Gente e bichos novos no Leve e no Normal, retratos novos no cartão do pedido e no resto da interface. O aceno só acontece na chegada e quando algo perto é consertado; parado, cada um cruza as mãos, põe no bolso, olha o celular ou em volta. A cabeça acompanha quem passa a até 4 m por 3 segundos e depois solta. O estilo visual troca "como brinquedo" por colorido, estilizado e com proporção de adulto.
- **Verificação**: Comparei partes, encaixes, materiais e atributos dos 24 modelos com os do Git. Fotos no Chrome das quatro pessoas de pé, de lado, sentadas e em gestos, no Leve e no Normal, sem parte solta nem atravessando; gato e cachorro vistos no Normal. Depois de consertar a mesa, a Dona Cida acenou e parou.
- **Pendente**: Os 6 modelos do Ultra voltaram ao antigo, porque os do pacote vieram sem o atributo de textura; falta o dono decidir.
- **Diferente do plano**: O braço do modelo não dobra, então não há braço cruzado no peito nem mão no óculos.
- **Arquivos**: `src/desenho/moradores/descanso.ts`, `src/desenho/moradores/movimentos.ts`, `src/desenho/moradores/gente-andando.ts`, `src/configuracao/moradores/moradores-na-tela.ts`, `src/interface/painel/pedidos/retrato.ts`, `docs/referencia/estilo-visual.md`

### ✅ Tópico 325 — Música nova
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Sete músicas novas a 96 batidas por minuto, com o compasso guardado em cada faixa e lido da tabela. Jogando, a música toca mais baixa (0,36 no lugar de 0,45) e descansa 75 segundos a cada 4 minutos. A feira e o parque usam a faixa nova deles. A emenda da volta foi amaciada: a `game-calm` dava um salto que estalaria.
- **Verificação**: `make audio`: 22,5 MB de 28. No Chrome, as nove faixas carregam, voltam num número inteiro de compassos e o salto na emenda das que repetem é zero. Conta da troca conferida: entra no começo de um compasso. O volume médio medido dos arquivos novos é igual, -17 LUFS.
- **Pendente**: Ninguém ouviu ainda: falta o dono dizer se a música cansa e se o volume está bom.
- **Arquivos**: `src/configuracao/som/musicas.ts`, `src/som/musica/musica.ts`, `src/som/musica/volta-da-musica.ts`, `src/som/musica/escolha-da-musica.ts`, `docs/funcionalidades/som-e-musica.md`

### ✅ Tópico 326 — Cor, festa e falas
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: Na luz Realista, prédios, lojas, toldos e barracas têm 13% menos cor viva; lodo, água, avisos, ferramentas e a luz Cartoon ficam iguais. Papel picado só no fim de capítulo, na frente da pessoa, e no fim da região. 23 falas e avisos infantis viraram frases curtas de adulto, listadas em `docs/historico/progresso/relatorios/lote-17-antes-e-depois.md`. Os créditos dizem que as músicas vêm do ElevenLabs.
- **Verificação**: Seis fotos no Chrome, 3 níveis com as 2 luzes, na mesma câmera, e uma do papel picado ao terminar um capítulo. Sem erro na página.
- **Diferente do plano**: A roupa já veio com menos cor nos modelos do 324, então o ajuste não mexe nela. No Leve, só a parede muda: o toldo divide a cor da paleta com outras coisas.
- **Arquivos**: `src/configuracao/ambiente/luz-realista.ts`, `src/desenho/ambiente/materiais/luz-em-faixas.ts`, `src/desenho/ambiente/materiais/tipo-da-superficie.ts`, `src/desenho/praca/praca-viva.ts`, `src/textos/pt-BR/moradores-e-pedidos.ts`, `src/textos/pt-BR/brinquedos-e-final.ts`

### ✅ Tópico 327 — Ritmo e dinheiro
- **Status**: Concluído
- **Data**: 26/12/2026
- **Implementação**: O robô dá o tranco, acerta a faixa clara em 60% das vezes, usa a marreta no alto do golpe e, fazendo tudo, segue o cartão. Medição nova com 10 sementes em paralelo. O dono escolheu não endurecer o lixo: as metas de duração baixaram e vender pode tomar até 12% do tempo. Corrigida a queda de quadros que o 310 trouxe.
- **Verificação**: 10 sementes de cada jeito: 1h34 só limpando e 1h36 fazendo tudo, em média. `make balance`: 23 de 24 testes passam. Quadros por segundo medidos antes e depois, e fotos sob a copa das árvores no Leve e no Ultra, sem erro na página.
- **Pendente**: Começar pelas áreas mais difíceis limpa a praça em 1h00, abaixo do mínimo de 1h10 dessa rota. Uma das 10 sementes fazendo tudo levou 1h18, abaixo de 1h25.
- **Arquivos**: `src/configuracao/partida/metas-de-ritmo.ts`, `scripts/medir/ritmo.ts`, `testes/robo/andar-e-vender.ts`, `testes/robo/puxar-alvos.ts`, `testes/robo/robo.ts`, `testes/robo/comprar.ts`, `src/desenho/ambiente/materiais/vertice-da-superficie.ts`

### 🟡 Tópico 328 — Conferir tudo e entregar
- **Status**: Parcial
- **Data**: 26/12/2026
- **Implementação**: Página nova em Como jogar, "Tranco e missões", com quatro passos e fotos. A lista de botões do controle voltou a caber sem rolar, e o nome da alavanca esquerda, que estava errado, foi corrigido. Com a interface abaixo de 75%, a barrinha do tranco e a ação não caem mais sobre o anel da mira. Relatório de antes e depois, roteiro de 20 minutos no TESTE-FINAL e a marca `gostoso-de-limpar`.
- **Verificação**: As 9 partidas antigas abrem, o robô termina a praça em todas e nenhuma ganha prêmio em cascata. Quadros por segundo nos 3 níveis: 233, 164 e 118 (antes 233, 159 e 112). No Chrome: tremor em 0 não mexe a câmera, um clique dá os trancos sozinho, interface em 50, 60, 100 e 140%. Com controle simulado: caderno, tranco e venda. `make check`, `make audio` e `make models` passam. `make tamanhos` em todas as telas: só a lista de conquistas rola. `make balance`: 23 de 24.
- **Pendente**: Um teste do robô falha: quem começa pelas áreas mais difíceis limpa a praça em 1h00, e o mínimo é 1h10. Os 6 modelos de gente e bichos do Ultra não entraram, porque `passa_detalhe.py` parou com erro. Falta o dono jogar o roteiro de 20 minutos e ouvir os sons.
- **Arquivos**: `src/interface/telas/menu/como-jogar.ts`, `src/textos/pt-BR/ajuda.ts`, `src/interface/estilos/base/controle-e-tamanho.css`, `src/interface/estilos/telas/opcoes.css`, `scripts/conferir/limites-do-detalhado.ts`, `docs/historico/progresso/relatorios/lote-17-antes-e-depois.md`, `docs/historico/progresso/relatorios/TESTE-FINAL.md`

### ⏳ Tópico 328 — Conferir tudo e entregar
- **Status**: Pendente
