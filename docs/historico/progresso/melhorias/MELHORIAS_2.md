# Melhorias — Página 2 (M21–M40)

> Detalhes das melhorias **M21** a **M40**. Regras de preenchimento em [README.md](README.md).

---

### ✅ Melhoria 21 — Importa os modelos dos lotes 9 e 10 (só guardar)

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: chegaram 40 modelos novos (9 lojas, 8 peças quebradas, 6 moradores e bichos, 9 objetos grandes e 8 itens da feira) para os lotes 9 e 10, ainda sem roteiro.
- **Solução**: arquivos copiados para `public/models/` e `public/models-light/` (pastas `kit`, `props`, `big` e a nova `people`), 23 ícones novos em `public/icons/3d/` e os scripts `art/gari_plaza.py`, `gari_regions.py` e `icons_9.py`. `art/lib.py` e `art/make_light.py` receberam só as partes novas do zip. Os 40 estão no grupo `lote9` de `config/models.ts` e **não são carregados**: nenhuma lista de carga os cita. `scripts/check-models.ts` passou a esperar 318 modelos, com `people` em 4.500 triângulos e limites de 6.000 (kit, props) e 5.000 (big) só para os 40 novos.
- **Verificação**: `make check` passa; `make models` passa nas duas pastas (318 modelos cada). `docs/modelos-3d.md` regenerado.
- **Pendente**: não vi nenhum modelo novo na tela, não medi tempo de abertura nem memória (a carga não os pede, então não deveria mudar) e não usei os ícones. Os roteiros dos lotes 9 e 10 vêm depois.
- **Arquivos**: `src/config/models.ts`, `scripts/check-models.ts`, `art/`, `public/`, `docs/importados/modelos-lotes-9-e-10*.md`, `docs/modelos-3d.md`

---

### ✅ Melhoria 22 — Pedido: sinal sobre quem pede, tecla J e progresso com consertos e lojas

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: três pontos do lote 9 tinham ficado pendentes: (1) quem tem um pedido não aparecia de longe, só quando se chegava perto; (2) o cartão do pedido ficava no canto da tela sem como escondê-lo (ele pode cobrir parte do mapa); (3) a aba de progresso não mostrava consertos nem lojas abertas.
- **Como reproduzir**: abrir o jogo, limpar uma área até um morador oferecer um pedido, e olhar a praça e a tela de Progresso.
- **Causa**: tópicos 172 a 175 do lote 9 foram feitos só em parte.
- **Solução**: (1) um losango amarelo que flutua e gira sobre quem tem o pedido oferecido (`placeMarker` em `render/residents-view.ts`, números em `config/residents-view.ts`); (2) a tecla J mostra ou esconde o cartão, no mesmo lugar onde a H já esconde a interface (`app/quick-shop.ts`, `ui/styles/revival.css`); (3) o painel azul do Progresso ganhou as linhas "Consertos" e "Lojas abertas" (`ui/screens/progress.ts`, textos em `locales/pt-BR.ts`).
- **Arquivos**: `src/app/quick-shop.ts`, `src/config/residents-view.ts`, `src/render/residents-view.ts`, `src/ui/screens/progress.ts`, `src/ui/styles/revival.css`, `src/locales/pt-BR.ts`
- **Verificação**: `make check` passa. Só isso: não vi o losango, a tecla J nem as linhas novas na tela.
- **Pendente**: olhar os três no jogo. A seta no mapa e o mapa do tópico 175 continuam sem fazer.
- **Commits**: ver `git log` ("feat: sinal do pedido, tecla J e progresso com consertos e lojas")

---

### ✅ Melhoria 23 — O bolso não cobre mais a barra de ferramentas

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: com dinheiro, o bolso (valor e as 4 melhorias, no canto inferior direito) cobria o slot 8 e parte do 7 da barra de ferramentas.
- **Como reproduzir**: abrir o jogo com dinheiro na janela larga (vista na foto de 1904×985) e olhar o canto de baixo.
- **Causa**: a barra de ferramentas fica centrada e ocupa 960 px, e o bolso fica a 40 u do canto com 483 u de largura: em qualquer tamanho de janela os dois se encontram (a barra do tópico 143 foi desenhada sem o bolso).
- **Solução**: o bolso sobe para 176 u do chão, acima da barra (`.bolso` em `ui/styles/pecas.css`).
- **Arquivos**: `src/ui/styles/pecas.css`
- **Verificação**: foto em 1904×985 na RX 7600, com $100.000: o bolso fica acima da barra e nada se toca (`docs/progresso/fotos/m23/bolso2.jpg`), 0 erros no console. Não olhei em outros tamanhos de janela.
- **Pendente**: conferir em janela menor e no celular.
- **Commits**: ver `git log` ("fix: o bolso não cobre mais a barra de ferramentas")

---

### ✅ Melhoria 24 — Depois do final do bueiro, puxar e limpar voltam a funcionar nas outras regiões

- **Status**: Concluído
- **Data**: 25 de dezembro de 2026
- **Problema**: depois de limpar a praça e tirar o tampão do bueiro, o jogo deixava de puxar, de limpar com o Escovão, de mirar nos alvos, de mostrar as dicas de conserto e de abrir a loja rápida (E e teclas 1 a 4) na feira e no parque. Quem seguisse para a outra região ficaria parado, sem poder fazer nada.
- **Como reproduzir**: o robô da cidade inteira (`playCity` em `tests/bot/bot.ts`): a praça termina, ele entra na feira e passa 4 horas em "puxar" sem tirar nada (os 426 alvos continuam lá). Os robôs de feira e parque sozinhos não mostravam isso, porque começam sem o final da praça.
- **Causa**: seis lugares (`sim/aim-target.ts`, `sim/use.ts` duas vezes, `sim/floor-tool.ts`, `sim/revival-hint.ts` e `app/quick-shop.ts`) paravam quando o final do bueiro não estava em `none`. No lote 10 o final deixou de encerrar o jogo e fica em `done` para sempre, então todos paravam.
- **Solução**: nova função `finaleBusy` em `sim/state.ts`, verdadeira só nas etapas `plug` e `draining`. Os seis lugares usam ela. Também ajustei dois defeitos do robô: ele tentava consertar planta do parque achando que custa dinheiro (agora usa `canPay`) e repetia sem fim o conserto que não completava (agora desiste na primeira falha).
- **Verificação**: `make check` passa. A praça segue idêntica (2h02m57 só limpando e 2h15m10 fazendo tudo). O robô da cidade inteira (`playCity`, semente 1) agora fecha: só limpa, 3h20 (praça 2h03, feira 47 min, parque 31 min); faz tudo, 3h41. Os dois encerram o jogo (`finished`). Não abri o jogo para ver.
- **Pendente**: o robô "faz tudo" não consegue consertar as barracas e as plantas da feira e do parque (gasta 44 s nisso), então a conta de 3h41 não inclui esses consertos. As duas partidas somam menos que as 4h a 5h pretendidas porque as melhorias da praça já valem na feira e no parque: o ritmo é decisão do dono.
- **Arquivos**: `src/sim/state.ts`, `src/sim/aim-target.ts`, `src/sim/use.ts`, `src/sim/floor-tool.ts`, `src/sim/revival-hint.ts`, `src/app/quick-shop.ts`, `tests/bot/bot.ts`, `tests/bot/revival.ts`
- **Commits**: ver `git log` ("fix: depois do final do bueiro...")

---

### ✅ Melhoria 25 — Levantamento de todos os sons e do que falta

- **Status**: Concluído
- **Data**: 25 de dezembro de 2026
- **Problema**: o `docs/sons-que-faltam.md` só tinha a lista do lote 10. Não dizia o que existe, o que o código toca e o que está parado.
- **Como reproduzir**: abrir o documento antigo.
- **Causa**: o documento foi escrito de passagem, sem conferir os arquivos de `public/audio/` contra o código.
- **Solução**: reescrevi o documento com o que existe (248 arquivos), o que toca (144), o que o código cita e nunca toca (3), o que está no disco sem referência (101), os sons emprestados dos acontecimentos novos e a lista do que falta, em três prioridades, com duração e onde ligar. Inclui o que dá para ligar sem gerar som novo.
- **Verificação**: contei com um script que lê `config/sounds.ts` e `config/music.ts` e compara com o disco. Conferi à mão os marcados como sem uso: o script errou na bicicleta (toca por `config/nature.ts`), corrigido. `make check` não rodou de novo porque só mudou texto. Não ouvi os arquivos: o que digo do conteúdo vem do nome e da pasta.
- **Pendente**: gerar os sons da lista; nada foi gerado.
- **Arquivos**: `docs/sons-que-faltam.md`
- **Commits**: ver `git log` ("docs: levantamento de todos os sons")

---

### ✅ Melhoria 26 — Interface do jogo menor na tela

- **Status**: Concluído
- **Data**: 25 de dezembro de 2026
- **Problema**: o contador, o dinheiro, as melhorias, a mochila e a barra de ferramentas tapavam boa parte da praça.
- **Como reproduzir**: abrir uma partida em 1920 × 1009, como no print do dono.
- **Causa**: a interface do jogo usava a mesma medida dos menus (`--u`), feita para encher uma tela de 1600 × 900. O cartão do pedido e os avisos dos moradores usavam pixels fixos e não acompanhavam a tela.
- **Solução**: o que aparece jogando (`.hud` e `.quick-shop`) tem medida própria, 75% da antiga (`--tamanho-jogo` em `tokens.css`). Os menus ficam como eram. Em `revival.css` os pixels fixos viraram medida que acompanha a tela; o cartão do pedido fica quase do tamanho de antes em 1080p, porque já era pequeno. O aviso "Pedido cumprido!" caía sobre a barra da área e desceu para baixo dela.
- **Verificação**: `npm run check` passa. No Chrome, em 1280 × 720, olhei a partida pronta da praça, a faixa de área limpa, as conquistas, o cartão do pedido e o aviso: nada se sobrepõe. Fotos em `docs/progresso/fotos/m26-m27/`.
- **Pendente**: o dono conferir na tela dele se 75% é o tamanho certo. Não olhei o aviso e a faixa de área limpa juntos, nem outras proporções de tela.
- **Arquivos**: `src/ui/styles/tokens.css`, `src/ui/styles/pecas.css`, `src/ui/styles/revival.css`
- **Commits**: ver `git log`

---

### ✅ Melhoria 27 — Opção de aumentar e diminuir a interface

- **Status**: Concluído
- **Data**: 25 de dezembro de 2026
- **Problema**: a opção "Tamanho da interface" existia, mas ficava na aba Jogo, só diminuía até 80% e mexia também nos menus.
- **Como reproduzir**: Opções, aba Jogo, na versão anterior.
- **Causa**: a opção mudava a medida de tudo, e a faixa era de 80 a 140%.
- **Solução**: a opção foi para **Opções > Imagem**, vai de 50 a 140% de 10 em 10 e muda só o que aparece jogando; 100% é o tamanho novo da M26. O máximo é 140% porque acima disso o contador e as melhorias se cobrem. Em 140% a mochila sobe para cima da barra (`UI_BIG_PERCENT`). A mira não encolhe abaixo do padrão, para não sumir.
- **Verificação**: `npm run check` passa. No Chrome, mexi na barra das Opções para 50, 80, 130 e 140% e voltei ao jogo em cada uma: um script não achou sobreposição nem corte entre as peças da tela, e olhei as fotos. O título das Opções ficou com a mesma largura em todas. Com 70% escolhido, fechei e reabri o jogo: continuou em 70%.
- **Pendente**: quem usava mais de 100% vê a interface menor que antes, porque 140% de agora equivale a 105% da antiga. Em 50% as letras pequenas ficam difíceis de ler em telas menores.
- **Arquivos**: `src/config/settings.ts`, `src/app/flow.ts`, `src/ui/styles/pecas.css`, `scripts/tamanhos.ts`, `docs/tecnico.md`
- **Commits**: ver `git log`

---

### ✅ Melhoria 28 — Esc na pausa volta direto ao jogo

- **Status**: Concluído
- **Data**: 25 de dezembro de 2026
- **Problema**: na tela de pausa, o Esc mostrava "Clique para jogar" em vez de voltar ao jogo; outro Esc voltava para a pausa.
- **Como reproduzir**: jogar, apertar Esc e, na pausa, apertar Esc de novo.
- **Causa**: o navegador só prende o mouse depois de um clique ou de uma tecla que não seja o Esc. O jogo pedia a trava no Esc, era recusado e mostrava o aviso. Além disso, o Esc estava em dois lugares (`flow.ts` e `bindings.ts`): com o mouse solto, um aperto voltava ao jogo e pausava de novo.
- **Solução**: o Esc volta direto ao jogo, com o mouse solto e sem a seta; ele já gira a câmera, e a primeira tecla ou clique o prende. O jogo espera 1,5 s depois do Esc para pedir a trava (`config/mouse-lock.ts`), porque antes disso o navegador recusa. O aviso só aparece se o navegador recusar mesmo depois de um clique ou tecla. O Esc saiu de `bindings.ts`.
- **Verificação**: `npm run check` passa. No Chrome sem janela, com teclas e mouse simulados: Esc na pausa voltou ao jogo sem o aviso, o mouse girou a câmera, o W andou e prendeu o mouse; Esc de novo alternou entre pausa e jogo; um clique também prendeu.
- **Pendente**: conferir na janela do jogo (`make dev`) com teclado de verdade. Enquanto o mouse está solto, ele pode sair da janela, e a câmera para de girar até a primeira tecla ou clique.
- **Arquivos**: `src/app/controls.ts`, `src/config/mouse-lock.ts`, `src/input/bindings.ts`, `src/ui/styles/entry.css`
- **Commits**: ver `git log`

---

### ✅ Melhoria 29 — Machado e marreta batem com o lado certo

- **Status**: Concluído
- **Data**: 25 de dezembro de 2026
- **Problema**: o machado ficava com a lâmina virada para a direita e batia na madeira com o lado errado.
- **Como reproduzir**: comprar o machado e bater num monte de madeira.
- **Causa**: o modelo tem o fio para o lado, e a posição na mão não o girava para o alvo. Na batida, o cabo ainda subia acima da cabeça da ferramenta. A marreta tinha os dois defeitos.
- **Solução**: `rollRadians` em `config/tool-feel.ts` gira a ferramenta em volta do cabo, com o fio do machado e a face da marreta para baixo. A posição da batida em `config/swing-view.ts` leva a cabeça para a frente e mantém o cabo embaixo. O tempo e a força do golpe não mudaram.
- **Verificação**: `npm run check` passa. No Chrome, olhei seis momentos do golpe de cada ferramenta (parada, levantada, descendo, batendo e voltando), no nível 5. Fotos em `docs/progresso/fotos/m29/`.
- **Pendente**: o dono ver o golpe em movimento; conferi por fotos paradas.
- **Arquivos**: `src/config/tool-feel.ts`, `src/config/swing-view.ts`, `src/render/tool-view.ts`
- **Commits**: ver `git log`

---

### ✅ Melhoria 30 — Fundo do menu nítido

- **Status**: Concluído
- **Data**: 25 de dezembro de 2026
- **Problema**: o fundo da tela inicial aparecia borrado e serrilhado, com metade do chão quase preto.
- **Como reproduzir**: abrir o jogo em 1920 × 1009 e olhar o menu.
- **Causa**: o fundo são fotos da praça, não o jogo ao vivo. Tinham 1600 × 900, esticadas na tela, e compressão para caber em 200 KB. A câmera ficava baixa, com o chão borrado em primeiro plano, e a sombra do prédio cortava o chão em dois.
- **Solução**: as seis fotos de tela cheia (menu, carregamento, final e Como jogar) foram refeitas da praça de agora, em 2560 × 1440 e com menos compressão, sem a sombra do prédio. A câmera do menu subiu. A tela onde o rodo limpa também passou a 2560 × 1440. `make fotos-ui` agora usa a placa de vídeo no WSL.
- **Verificação**: `npm run check` passa. Olhei as seis fotos e, no Chrome em 1280 × 720, o menu com o rodo passando, as Opções e o Como jogar. Foto em `docs/progresso/fotos/m30/`.
- **Pendente**: o dono olhar na tela dele. As seis fotos juntas foram de cerca de 1 MB para 4,3 MB. Não olhei a tela de carregamento nem a do final com as fotos novas no lugar.
- **Arquivos**: `scripts/fotos-ui.ts`, `src/ui/screens/menu-wipe.ts`, `public/ui/`, `art/design/telas/img/`
- **Commits**: ver `git log`

---

### ✅ Melhoria 31 — Pá acompanha a melhoria de Velocidade

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: com Força 11, um monte de concreto demorava mais de dois minutos na pá, e comprar Velocidade não mudava nada.
- **Como reproduzir**: comprar Velocidade e cavar um monte de concreto com a pá: o tempo é o mesmo em qualquer nível.
- **Causa**: a pá tem tempo próprio (0,7 s para encher) e a regra dela não lia a Velocidade. O machado e a marreta, que também têm tempo próprio, já liam.
- **Solução**: em `src/regras/ferramentas/pa/pa.ts`, a Velocidade aumenta a força de cada jogada. O tempo de encher não muda, para a faixa verde não ficar difícil de acertar. Sem Velocidade comprada, a pá rende o mesmo de antes. Nenhum preço mudou.
- **Verificação**: medido pelas regras, num monte de concreto de 176 peças, até ele desabar, com Força 11, pá no nível 1 e Velocidade 4: segurando, de 136 para 96 s; soltando na faixa verde, de 57 para 40 s. `npm run check` passa. O robô passou em 23 dos 24 trabalhos.
- **Pendente**: um trabalho do robô falha: gastando sem critério (rota `expensive`), ele limpa a praça em 97 minutos, e a meta é no mínimo 100. O dono decide entre baixar a meta ou enfraquecer o ganho da pá. Falta também sentir a diferença jogando.
- **Arquivos**: `src/regras/ferramentas/pa/pa.ts`, `docs/funcionalidades/ferramentas/pa.md`
- **Commits**: ver `git log`

---

### ✅ Melhoria 32 — Nível Ultra, com os modelos detalhados

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: pedido do dono: usar os modelos mais bonitos do pacote `modelos-detalhados.zip` num nível de imagem novo, acima dos de hoje, sem mudar os que existem.
- **Solução**: entrou o nível **Ultra**, em Opções > Imagem > Qualidade (vale ao reabrir o jogo). Ele usa 303 modelos de perto e 234 de longe, e o cenário troca de um para o outro a 32 m. Leve, Normal e Alto usam os mesmos modelos de antes, e o automático nunca escolhe o Ultra. O sombreador reconhece folha, parede e piso nos modelos novos, para a árvore secar e a parede encardir na área suja. `make models` confere as quatro pastas: quantidade, triângulos, cor nas pontas e partes com nome.
- **Verificação**: `npm run check`, `make models` e `npm run build` passam. Olhei fotos do Ultra nas três regiões: praça suja e limpa, morador, machado na mão, loja fechada, barraca, balanço e a tela de Opções. Medido em 1600 × 900, na RX 7600, sem teto: Ultra 120 quadros por segundo, Alto 167, Normal 185, Leve 204. Alto e Leve foram comparados com o código de antes, em rodadas alternadas, e não ficaram mais lentos. Fotos em `docs/historico/progresso/fotos/m32/`.
- **Pendente**: o dono jogar no Ultra e olhar a troca de perto para longe em movimento, que só vi em foto parada. Não medi o Ultra na feira nem no parque, nem em placa fraca. O programa do Linux não foi montado de novo. A versão final foi de cerca de 60 para 107 MB. Três materiais ainda são preparados com o jogo já andando no Ultra (70 para 73), o que pode dar um engasgo curto; o Alto já fazia o mesmo. Os ícones do pacote não entraram, porque trocariam os de todos os níveis.
- **Arquivos**: `public/models-detail/`, `public/models-detail-far/`, `src/configuracao/qualidade/`, `src/desenho/cena/modelos/`, `src/desenho/ambiente/materiais/`, `src/desenho/regioes/juntar-pecas.ts`, `scripts/conferir/modelos.ts`
- **Commits**: ver `git log`

---

### ✅ Melhoria 33 — Quem senta não atravessa mais o banco

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: no banco consertado, a Dona Cida aparecia afundada, com a saia atravessando o assento e as pernas esticadas no ar.
- **Como reproduzir**: consertar o banco da praça e olhar quem senta nele, em qualquer nível de imagem.
- **Causa**: sentar era girar a perna inteira no quadril e baixar todo mundo 32 cm, sem olhar a altura da pessoa. A saia faz parte do corpo e continuava reta.
- **Solução**: `src/desenho/moradores/corpo-sentado.ts` faz, na carga, uma cópia sentada das pernas e do corpo: a coxa vai para a frente, o joelho dobra e a saia acompanha. O quadril de cada pessoa fica na altura do assento, e as mãos descansam no colo. O parceiro da gangorra foi acertado para a mesma medida.
- **Verificação**: `npm run check` passa. Olhei fotos do banco (frente e lado no Ultra e no Normal; costas no Ultra) e da mesa do café, com a saia já dobrada. O xadrez, o piquenique e o coreto do parque foram vistos no Ultra antes de a saia dobrar. Fotos em `docs/historico/progresso/fotos/m33/`.
- **Pendente**: não olhei o parceiro na gangorra. A criança dos brinquedos do parque continua de pernas esticadas, como antes.
- **Arquivos**: `src/desenho/moradores/corpo-sentado.ts`, `src/desenho/moradores/multidao.ts`, `src/desenho/moradores/movimentos.ts`, `src/configuracao/moradores/moradores-na-tela.ts`
- **Commits**: ver `git log`

---

### ✅ Melhoria 34 — Fachadas corrigidas, e Normal e Alto com os modelos detalhados

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: O pacote `corrige-fachadas.zip` trouxe 57 modelos corrigidos: no conjunto anterior, paredes tampavam janelas e portas, e de longe os letreiros sumiam. O pacote também pede que Normal e Alto usem os modelos detalhados.
- **Como reproduzir**: olhar os prédios do meio da praça, no nível Normal ou Alto.
- **Causa**: O defeito das fachadas estava nos modelos. Normal e Alto usavam os antigos por decisão da melhoria 32, que deixou os detalhados só no Ultra.
- **Solução**: Troquei os 57 arquivos. Normal: detalhados até 6 m; Alto: até 25 m; depois, a versão de longe deles. O Leve segue com os antigos e o Ultra continua no topo (32 m). `npm run pastas:check`, dentro do `make check`, falha se um nível pedir da pasta errada; com os níveis de antes, ele falhou. A linha de medição escreve o nível em português. A senhora no banco já tinha sido corrigida na melhoria 33. A sombra não estava em dobro: a luz gravada só existe para os modelos antigos. O pacote pedia 9 m no Normal, mas a perda foi de 14% e ele manda diminuir a distância nesse caso.
- **Verificação**: Fotos do meio da praça nos três níveis, olhando uma esquina e uma fachada reta: nenhuma janela ou porta tampada. MELHORIAS e BANCA legíveis a cerca de 15 m no Normal e no Alto. Feira e parque abertos no Normal. Quadros por segundo antes e depois: Normal 233 e 208 (-10,6%), Alto 208 e 164 (-21%), Ultra 152 e 156, Leve 270 e 263. Com 4 m o Normal não melhorou (204): o que pesa são os triângulos dos modelos de longe. `make check`, `make models` e `npm run build` passam; a versão final tem 113 MB. Fotos em `docs/historico/progresso/fotos/m34/`.
- **Pendente**: A placa PARE existe entre os modelos, mas não está em nenhum mapa; não foi conferida. O programa do Linux não foi montado de novo.
- **Arquivos**: `public/models-detail/`, `public/models-detail-far/`, `src/configuracao/qualidade/niveis.ts`, `scripts/conferir/pastas-dos-niveis.ts`, `scripts/conferir/limites-do-detalhado.ts`, `scripts/conferir/modelos.ts`, `src/aplicacao/principal.ts`
- **Commits**: o que traz "(M34)" no título

---

### ✅ Melhoria 35 — Luz mais realista

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: tudo parecia desenho animado e massinha: superfície lisa, sem brilho próprio, sombra de borda dura.
- **Como reproduzir**: olhar a praça no Normal, Alto ou Ultra.
- **Causa**: o sombreador pintava cada cor chapada e só somava luz geral e sol.
- **Solução**: `superficie-realista.ts` dá relevo fino, brilho conforme o material, reflexo do céu, sombra macia e tufos na copa a quem usa modelo detalhado. Cores menos vivas e água com reflexo menos torcido (esta, também no Leve). É uma primeira versão, para o dono dizer o que ajustar.
- **Ajuste depois de o dono olhar**: a máquina de lavar parecia pixelada, porque o ruído é uma grade reta e escorregava no que se move. Ferramenta na mão, pintura e plástico ficam lisos; no resto o ruído sai girado e mais fraco. As gotas da máquina, que eram quadradas, são cortadas em círculo.
- **Verificação**: `make check` passa. Olhei fotos da praça, da feira e do parque no Ultra, da praça no Leve e, de perto, da máquina, da caçamba e das peças do monte. Quadros por segundo na primeira versão: Normal 208 e 156, Ultra 156 e 116.
- **Pendente**: as gotas redondas não apareceram em nenhuma foto. Não medi de novo depois do ajuste. A perda de uns 25% ainda pede economia.
- **Arquivos**: `src/configuracao/ambiente/luz-realista.ts`, `src/desenho/ambiente/materiais/superficie-realista.ts`, `sombreador-da-luz.ts`, `tom-de-cor.ts`, `src/desenho/cena/desenhista.ts`
- **Commits**: o que traz "(M35)" no título

---

### ✅ Melhoria 36 — trocar o nível de imagem vale na hora

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: mudar a Qualidade nas Opções só valia depois de fechar e abrir o jogo.
- **Como reproduzir**: Opções > Imagem > Qualidade, escolher outro nível e voltar ao jogo.
- **Causa**: os modelos, a cena e o tom de cor eram escolhidos uma vez só, na abertura.
- **Solução**: `trocar-qualidade.ts` carrega os modelos novos com o jogo andando, monta a cena nova entre dois quadros e solta a velha. `cena-trocavel.ts` repassa tudo à cena em uso, e a partida não percebe. Enquanto carrega aparece "Trocando os gráficos…". Se um arquivo falhar, fica o nível de antes, com um aviso. O botão "Baixar" do aviso de jogo pesado usa o mesmo caminho, sem recarregar a página.
- **Verificação**: `make check` passa. No Chrome sem janela: troca entre os quatro níveis na praça, e para o Leve e o Ultra na feira e no parque, de 1,3 a 2,6 s cada; em três idas e voltas entre Leve e Normal a memória da placa voltou aos mesmos números; três cliques seguidos ficam com o último; arquivo que falha mantém o nível; troca com o jogo pausado. Comparei fotos do Leve e do Ultra trocados com os mesmos níveis abertos do zero: iguais, fora nuvem, água e avisos. Fotos em `docs/historico/progresso/fotos/m36/`.
- **Pendente**: não testei na janela do `make dev` nem no programa do Linux. O botão "Baixar" não foi apertado.
- **Arquivos**: `src/aplicacao/ligacoes/trocar-qualidade.ts`, `cena-trocavel.ts`, `qualidade.ts`, `src/aplicacao/abertura/carregar-modelos.ts`, `src/aplicacao/principal.ts`, `src/desenho/cena/soltar-cena.ts`, `src/desenho/ambiente/materiais/tom-de-cor.ts`
- **Commits**: o que traz "(M36)" no título

---

### ✅ Melhoria 37 — lista de modelos por nível de gráfico

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: `modelos-3d.md` era de 24/12: dava 63 modelos em uso como "sem uso" e não conhecia as pastas detalhadas. `graficos.md` não dizia que modelo cada nível usa.
- **Como reproduzir**: procurar o machado ou o piano em `modelos-3d.md` de antes.
- **Causa**: o gerador só conhecia as duas pastas antigas e as listas da praça.
- **Solução**: o gerador lê as mesmas listas que o jogo usa para carregar, inclui feira, parque e lojas, e escreve os dois documentos: `modelos-3d.md` inteiro e, em `graficos.md`, a pasta de cada um dos 226 modelos em cada nível.
- **Verificação**: `make check` passa. O gerador rodou: 226 em uso e 93 guardados, os 319 do cadastro; cada modelo em uso aparece uma vez só. As regras de perto e de longe foram conferidas lendo o código que desenha, não com o jogo aberto.
- **Pendente**: nada refaz os documentos sozinho; quem mudar um modelo roda o comando escrito neles.
- **Arquivos**: `scripts/registro/documento-dos-modelos.ts`, `uso-dos-modelos.ts`, `modelos-por-nivel.ts`, `linha-do-modelo.ts`, `como-o-jogo-usa-os-modelos.ts`, `docs/referencia/modelos-3d.md`, `docs/funcionalidades/graficos.md`
- **Commits**: o que traz "(M37)" no título

---

### ✅ Melhoria 38 — três níveis de gráfico, cada um com os próprios modelos

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: Normal, Alto e Ultra usavam os mesmos modelos, e o Alto e o Ultra eram quase iguais.
- **Como reproduzir**: Opções > Imagem > Qualidade, comparando Alto e Ultra.
- **Causa**: só havia dois conjuntos de modelos em uso para quatro níveis.
- **Solução**: pacote `tres-niveis.zip`: Leve usa `models-light`, Normal usa `models-detail` e Ultra usa `models-ultra`. O Alto saiu, e quem o tinha salvo passa para o Ultra. `public/models` ficou no disco e ninguém o carrega. Os prédios têm distância própria para o modelo de perto.
- **Verificação**: `make check` passa, com a prova de pasta dos 226 modelos e o `conferir-tres-niveis.mjs`. Na praça, a 1600 × 900: Leve de 227 para 270 quadros por segundo, Normal de 159 para 175 (o Alto fazia 149) e Ultra de 147 para 123. Em 21 trocas de nível, a memória da placa voltou sempre aos mesmos números. Fotos das três regiões nos três níveis, sem erro na página.
- **Pendente**: não montei o programa do Linux nem medi a feira e o parque. A troca de perto para longe só foi vista em fotos paradas.
- **Arquivos**: `src/configuracao/qualidade/`, `src/desenho/cena/modelos/`, `src/desenho/regioes/blocos-do-mapa.ts`, `scripts/conferir/`, `scripts/registro/`
- **Commits**: o que traz "(M38)" no título

---

### ✅ Melhoria 39 — textura nas superfícies do Ultra

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: de perto, as superfícies do Ultra ainda eram lisas.
- **Como reproduzir**: chegar perto de madeira, parede ou pedra.
- **Causa**: os modelos não tinham desenho de superfície.
- **Solução**: 16 desenhos em `public/texturas/`, só carregados no Ultra e soltos ao sair dele. O pacote trazia um código para o material padrão do Three.js; o jogo tem um sombreador próprio, então o efeito foi reescrito nele. O grão do Normal não entra onde há textura.
- **Verificação**: fotos de perto: veio da madeira no machado, manchas na parede e grão na pedra. `make check` passa.
- **Pendente**: não vi em movimento.
- **Arquivos**: `src/desenho/ambiente/materiais/textura-ultra.ts`, `vertice-da-superficie.ts`, `superficie-realista.ts`, `src/desenho/cena/modelos/carregador.ts`
- **Commits**: o que traz "(M39)" no título

---

### ✅ Melhoria 40 — iluminação Realista ou Cartoon

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: não havia como escolher o estilo da luz.
- **Como reproduzir**: Opções > Imagem.
- **Causa**: a luz era uma só por nível.
- **Solução**: opção Iluminação, com Realista como padrão. O Cartoon deixa a cor mais viva, põe o sol em faixas, recorta a sombra e tira relevo e brilho. Troca na hora, sem acumular. De quebra, a cor do sol passou a ser escrita num lugar só: o clima a trocava e o quadro seguinte a desfazia.
- **Verificação**: seis fotos da mesma câmera, 3 níveis × 2 luzes, em `docs/historico/progresso/fotos/m38/`. Troca pelos botões das Opções. Cartoon: Leve 270, Normal 189 e Ultra 133 quadros por segundo.
- **Pendente**: o gosto é do dono: a força do Cartoon se ajusta em `estilos-de-luz.ts`.
- **Arquivos**: `src/configuracao/ambiente/estilos-de-luz.ts`, `src/desenho/ambiente/materiais/luz-em-faixas.ts`, `src/desenho/ambiente/clima.ts`, `src/desenho/cena/ceu-e-agua.ts`, `src/aplicacao/ligacoes/cena-trocavel.ts`, `src/configuracao/partida/opcoes.ts`
- **Commits**: o que traz "(M40)" no título

---
