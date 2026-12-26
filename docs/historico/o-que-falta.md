# O que falta (25/12/2026)

Este documento junta tudo o que está aberto nos lotes 8, 9 e 10: o que depende de uma decisão sua, o que só você pode fazer, o que eu ainda não fiz no código e o que fiz mas não vi funcionando. Cada item diz por que não foi feito.

**Aviso sobre os registros:** as linhas "Pendente" de `docs/progresso/PROGRESSO_ROADMAP_8.md`, `_9.md` e `_10.md` estão em parte desatualizadas. Algumas coisas que elas listam como faltando já existem no código (a linha de vantagens na barraca, o texto "Pegar o carrinho", os fogos do final, a faixa de cada região limpa, o café, o ônibus, os sons). Eu registrei cada passo no momento em que o fiz, mas não voltei para limpar as linhas antigas. Nenhum tópico dos três lotes está marcado como concluído.

---

## 1. Preciso da sua decisão

| # | Decisão | Por que eu não decidi sozinho |
|---|---|---|
| 1 | **Ritmo e preços da cidade inteira.** A praça fecha em 2h00 a 2h08 só limpando e em 2h13 a 2h21 fazendo tudo (meta: até 2h15). A cidade toda fecha em 3h44 no robô, e a meta do tópico 197 é de 5h a 6h30. O `make balance` falha em 10 de 20 testes desde o lote 8. | Corrigir isso muda preços e resistências. O `CLAUDE.md` e o roteiro dizem que preço é decisão sua. O relatório `ritmo-lote-6.md` recomendou jogar antes de mexer. |
| 2 | **Biblioteca para a versão instalável do Linux (tópico 200).** Precisa de algo como o `electron-builder`. | O `CLAUDE.md` exige sua aprovação para biblioteca nova. Não mexi. |
| 3 | **Limite de 27 MB dos sons.** Subi de 25 para 27 MB porque os sons novos fecharam em 25,9 MB. | O prompt dos sons autorizava, mas vale você confirmar. Se preferir 25 MB, o caminho é comprimir ou aposentar alguns dos 101 sons sem uso, e isso eu não faço sem sua aprovação. |
| 4 | **Os 101 sons sem uso.** Continuam no disco, ocupando espaço. | Você mandou não apagar nada. |
| 5 | **Triângulos e chamadas de desenho acima da meta.** Todas as telas passam de 350 mil triângulos (de 516 mil a 1,1 milhão), e a praça passa de 200 chamadas (253 a 285). Na RX 7600 o pior quadro é 7,1 ms, então não pesa aqui. | Reduzir muda o visual e os modelos. Não medi PC fraco nem sem placa, então não sei se é problema de verdade. Decida se quer que eu meça ou corte. |
| 6 | **Cor do cabo das ferramentas nos níveis 15 e 20.** | Exige material próprio por ferramenta, e a regra diz que todos os modelos usam a mesma paleta. Preciso saber se aceita uma exceção. |
| 7 | **O que fazer com a rota `expensive`.** Ela pula direto para a área mais rica e termina em 1h00. | É mudança de regra: prender a área 8 ou pagar menos nas áreas ricas. |

---

## 2. Só você pode fazer

- **Jogar.** Nada do que fiz foi jogado por uma pessoa. Tudo foi conferido por robô de linha de comando, `make check` e fotos do Chrome sem janela. O guia de o que olhar está em `docs/progresso/relatorios/TESTE-FINAL.md`.
- **O portão do tópico 151** (jogar 10 minutos e dar nota de 0 a 10 para mãos, rastelo e gancho) e o **portão do 160**.
- **A partida de 30 minutos do tópico 141**, para eu ajustar o robô com os seus números.
- **Ouvir os sons.** Volume, tempo da porta de aço e da martelada, se o vendedor fala demais ou de menos, se a música da feira e do parque combinam. Está em `docs/progresso/relatorios/SONS.md`.
- **Marcar na Steam** que o jogo usa conteúdo gerado por IA, e guardar o comprovante da assinatura da ElevenLabs.
- **Apagar o `scripts/arquivo/tmp-barraca.ts`.** Ele é temporário, está ignorado pelo git, e o sistema bloqueou a minha remoção.

---

## 3. Falta fazer (código ou arte)

### Lote 8, ferramentas
| O que falta | Por que não foi feito |
|---|---|
| O gesto de verdade do **rastelo** (juntar folhas andando para trás, formar o monte e ensacar ao soltar). Hoje só muda a força: 2,5 vezes andando para trás. | O gesto pede uma carga acumulada no rastelo ligada à mochila e ao desenho. Fiz primeiro a regra de força e deixei o resto para depois. |
| O gesto do **gancho** (lançar, corda esticada, puxar com tranco). Hoje só muda a força (100% contra 40%). | Mesmo motivo, e precisa de uma corda desenhada. |
| Gestos da **pá** (a barrinha de encher existe, falta o desenho), da **mangueira** (lavar monte e pagar 20% a mais), do **machado** e da **marreta**. | Fiz a regra de força de cada um e o desenho na mão do machado e da marreta, mas não os gestos. |
| **Cadeado na mira** para a ferramenta ainda não comprada, **anel e som da venda** e a tela **Barraca** com "antes → depois". | Ficaram atrás de itens que mudavam mais o jogo. |
| **Ajustar o robô** com a sua partida de 30 minutos. | Depende de você jogar (ver acima). |

### Lote 9, praça viva
| O que falta | Por que não foi feito |
|---|---|
| **Pé de cabra:** a seta azul na borda e medir o quadro da troca. O pé de cabra na mão existe, mas não o vi funcionando. | A foto forçando o estado é zerada a cada passo do jogo. |
| **Luz na vitrine, moedas voando e saquinho do aluguel** (a faixa, o papel colorido e as bandeirinhas existem). As moedas nunca apareceram na foto. | Fiz primeiro a regra e deixei o desenho para depois. |
| **Morador na porta da loja e foto com 0, 4 e 8 lojas.** | Idem. |
| **Moradores:** virar o morador para a pessoa e medir o custo. **Caramelo e o gato:** animar e o encontro do cachorro. | Medi o desempenho só da praça, não deles isolados. |
| **Sinal amarelo sobre o morador que pede** e a **tecla J**: o sinal e a J existem (M22), mas não vi a J funcionando. | Não consegui apertar J de verdade no Chrome sem janela. |
| **Os 15 primeiros minutos (177):** conferir os horários jogando. | Depende de você. |
| **Calibrar preços em 20 sementes (178).** Rodei 6, e o robô não cumpre pedidos de lugar. A meta de 25 a 35 pedidos por partida não foi medida. | Calibrar muda preços (decisão 1) e o robô ainda não cumpre pedido de lugar. |
| **Página nova do Como jogar (179)** e conferir o botão X do controle segurando E. As linhas novas estão na ajuda atual, mas a página dedicada não. | A tela atual cobre o essencial, e o controle exige hardware. |
| **Partida de 2 horas e fotos a cada 5 minutos (180).** | Pesada de rodar e você pediu para não deixar teste longo. |

### Lote 10, feira e parque
| O que falta | Por que não foi feito |
|---|---|
| **Vãos nos prédios dos portões e cenário atrás da grade (185).** A grade fica diante de uma fachada. | Pede rodar `art/layout.py` e refazer a luz da praça. Preferi não mexer na praça pronta. |
| **Soltos próprios da feira, montes novos e moeda antiga por área (186).** A água não baixa na feira. | O mapa da feira ficou só com os alvos genéricos. |
| **Rampa do carrinho, tela de ajuda, virada com atraso, anel de 1 s e os 200 passeios (187).** | Fiz o carrinho e o texto na mira, mas não esses acabamentos. |
| **Etapas visuais da montagem das barracas (188).** | Fiz a regra e o desenho final, sem as etapas. |
| **Desenho de notas, latinhas, bolas, papéis e tambor, jingle do fliperama, trocar 3 repetidos (189).** | Prioridade menor que a jogabilidade. |
| **Gente andando entre barracas, o Caramelo com o osso, gente sentada e jogando xadrez (190 e 194).** Não há modelo de osso. | Faltou arte e tempo. |
| **Robô cumprindo os 10 chamados novos (190, 194).** | O robô só aceita chamados simples. |
| **Efeito da grama amassada que levanta em 4 s (191).** | É um shader no `sludge-view.ts`, mais arriscado de mexer às cegas. |
| **Pá cravando, folhinhas caindo e sequência de 8 fotos do crescimento (192).** | Idem. |
| **Subir no escorregador, sentar na gangorra com o Léo e crianças brincando com o parque a 50% (193).** Hoje o uso é só o movimento de câmera e o som. | Pede animação de pessoas. |
| **Jeito novo de usar nos níveis 15 e 20 (195):** espuma do Escovão, correr limpando, esvaziar um monte de garrafas, mangueira limpando lodo, gancho puxando 2 objetos. O que existe é força e alcance a mais por marco, mais o abalo da marreta. | Dependem dos gestos do lote 8. |
| **Festa dos moradores na fonte e música do final (196).** Os fogos e a faixa existem. | Falta arte e uma música nova. |
| **Robô "tudo 100%" encadeando as três regiões (197).** Ele hoje conserta só 6 das 8 barracas e cerca de 14 das 19 plantas e brinquedos, e não sei por quê o resto trava. | Não investiguei. |
| **Abrir direto no parque e `make medir` com a praça cheia (198).** | Medi os três níveis, mas não esse caso. |
| **Abrir partidas reais dos lotes 7, 8 e 9 e testar o controle (199).** Só testei por ida e volta do arquivo. | Não tenho arquivos reais, e controle exige hardware. |
| **Limpar `config/layers.ts` (199).** 19 arquivos ainda dependem dele. | É uma troca grande sem ganho para o jogador. |
| **Fotos a cada 5 minutos, instalável, 4 partidas conferidas e a tag `pronto-para-jogar` (200).** | O tópico 200 manda parar e chamar você. Não criei a tag porque o lote não está pronto. |

---

## 4. Sons

Os 51 sons novos estão ligados (`docs/progresso/relatorios/SONS.md`). Falta:

- **Soprador (`blowerLoop`):** o jogo não tem soprador como ferramenta.
- **Tecla J (`cardKey`):** cadastrado, mas a J ainda não toca.
- **Passo na grama da praça:** não sei onde a praça tem grama. Só o parque usa grama.
- **Cruzar a música em 1 s** atrás da cortina: hoje cruza em 2 s, no compasso.
- **Música abaixando durante as fanfarras novas** e **uma fanfarra por vez:** não liguei.
- **Os 10 minutos por região sem som preso:** não rodei.
- **Sons que ainda não existem:** pé de cabra estalando, pá cravando, passos na grama da praça e a música do final. A lista está em `docs/sons-que-faltam.md`.

---

## 5. Fiz mas não vi funcionando

Conferido só por `make check`, pelo robô ou por mapa de regras:

- Vapor do café, muda que cresce, balanço e mesa de café com E (só vi o ônibus).
- O pé de cabra na mão e o machado e a marreta (só vi o machado, baixo no canto).
- Anel da mira ao segurar E, caixinha de 10% de verdade e a tecla J.
- Trocar de ferramenta sozinho (a opção em Opções).
- Os marcos 15 e 20 e o abalo da marreta.
- Crianças nos brinquedos e moedas saltando.
- Todos os sons novos.
- Quase tudo do lote 10 (feira, parque, plantar, regar, brinquedos, aluguel, carrinho): conferido por foto da cena em estado forçado, não jogando.

---

## 6. Por que tanta coisa ficou pela metade

Em ordem de peso:

1. **Eu fiz largura em vez de profundidade.** Em cada tópico fiz primeiro a regra no `sim/` e deixei para depois o gesto, a animação e a conferência na tela. Isso empilhou "feito em parte".
2. **As sessões enchem e perco o fio.** Cada resumo perdeu detalhes, e por isso a lista de pendências ficou desatualizada em alguns pontos.
3. **Não consigo jogar nem ouvir.** O que eu vejo é foto do Chrome sem janela e o que o robô faz. Efeito que depende de movimento, som ou sensação só você confere.
4. **Várias coisas dependem de você.** Preço, biblioteca nova, jogar e ouvir. Eu não tenho autorização para decidir.
5. **Respeitei as regras do projeto.** Sem testes novos, sem mexer em preço, sem apagar nada e sem biblioteca nova. Isso me fez parar em alguns pontos.
6. **Erros meus pelo caminho.** A caixinha do conserto mostrava dinheiro que nunca voltava, um modelo faltando impediu o jogo de abrir, e o final do bueiro travava as outras regiões. Corrigi cada um, mas gastei tempo achando.

---

## 7. O que eu faria a seguir, nesta ordem

1. Você joga 10 a 15 minutos e me diz o que está ruim.
2. Você decide o ritmo e a biblioteca do instalável (itens 1 e 2).
3. Eu faço os gestos do rastelo e do gancho, depois os efeitos visuais do parque.
4. Eu faço o robô conseguir todos os consertos e pedidos, e rodo a partida de 2 horas.
5. Eu limpo as linhas "Pendente" antigas dos registros.
