# Roadmap — Lote 8: Ferramentas de gari

> O histórico concluído vive em `docs/progresso/`. O lote 7 vai para `docs/roadmaps/lote-7.md`.
> Spec: [docs/jogo.md](../../referencia/jogo.md), [docs/tecnico.md](../../referencia/tecnico.md) · regras: [CLAUDE.md](../../../CLAUDE.md) · design: [art/design/LEIA.md](../../../art/design/LEIA.md) e a parte da barra em [art/design/LEIA-BARRA.md](../../../art/design/LEIA-BARRA.md)

**Tópicos:** 141–160, no `PROGRESSO_ROADMAP_8.md`.

**Meta do lote:** acabar com o "minuto 40 igual ao minuto 5". A pessoa passa a escolher a ferramenta, comprar outras na barraca, vender com E e sentir cada uma de um jeito.

**Só usa o que já existe no projeto.** Nenhum tópico espera modelo novo. Machado, marreta, pé de cabra, montes e lixos novos estão sendo feitos em paralelo e chegam em outro pacote, com instrução própria. A regra 5 deixa tudo pronto para eles entrarem.

**Portões:** o dono joga e aprova no **151** (a ideia) e no **160** (tudo).

## O que o dono sentiu jogando

30 minutos de jogo, com 525.888 de sujeira restante.

| Ele disse | Vira |
|---|---|
| "Depois de 10 minutos fica muito monótono" | 148 a 154: cada ferramenta tem um gesto |
| "Sempre fico com esse esfregão na mão" | 143 e 144: barra estilo Minecraft e mãos vazias |
| "Quero iniciar com o escovão, as outras vou ter que comprar" | 142 e 146 |
| "Só digito uma tecla e melhora, tem que ter a barraca" | 146 |
| "Tenho que apertar E para vender" | 147 |
| "Mais satisfatório na hora de limpar e recolher" | 156 e 157 |
| "Em 30 minutos já cheguei na metade" | 141, 155 e 158 |
| Mais lixos, mais modelos | pacote de modelos, em paralelo |
| Mais uma coisa para fazer (reabrir a praça, chamados) | lote 9 |
| Praça maior | lote 10, em regiões que abrem |

**Vi na foto dele:** os montes têm quase a cor do lodo (157), o guidão da máquina fica atrás da mira (144) e o ícone mostrava vassoura com a máquina na mão (143).

## Decisões que este lote muda

Estas regras antigas **deixam de valer**. Atualize o `docs/jogo.md` junto com cada tópico.

| Antes | Agora |
|---|---|
| Teclas 1 a 4 compram | 1 a 8 escolhem a ferramenta |
| E abre os cartões em qualquer lugar | E abre a loja só na barraca |
| Passar perto da caçamba vende | Segurar E na caçamba vende |
| Um botão faz tudo | O botão faz o que a ferramenta da mão faz |
| A melhoria "Tamanho" troca a ferramenta | "Tamanho" vira o nível do Escovão |
| 4 vagas de melhoria na tela | Barra de ferramentas no lugar |

## As ferramentas

| Tecla | Ferramenta | Tira | Gesto | Modelo que já existe |
|---|---|---|---|---|
| 1 | **Escovão** (já começa com ele) | lodo | segurar e andar | as 6 de chão: `hand-brush` até `mega-scrubber` |
| X | **Mãos vazias** | sacolas e qualquer lixo solto | clicar e catar | `hand` |
| 2 | **Rastelo** | folhas | segurar e andar para trás, juntando | `rake` |
| 3 | **Pegador** | garrafas e latas | segurar e passar a mira por cima | `grabber` |
| 4 | **Pá** | lama; concreto, por enquanto | segurar para encher, soltar na hora certa | `shovel` |
| 5 | **Gancho** | pneus e metal; madeira, por enquanto; objetos grandes | lançar de longe e puxar andando | `hook` |
| 6 | **Mangueira** | manchas e crosta; tira a lama de cima dos montes | segurar o jato, de longe | `hose` |
| 7 e 8 | vazios | | | machado e marreta, depois |

**Ralo e tampão do final** abrem com qualquer ferramenta e com as mãos.

**Ferramenta errada não tira nada**, e a mira diz qual pegar. O escovão começa com a pessoa; o resto se compra.

## Regras do lote

1. **Um tópico por vez, na ordem.** Pare no fim de cada um, com vídeo curto ou foto, número e o que ficou de fora.
2. **Mude o que já existe.** Cada tópico lista os arquivos de hoje. `sweep.ts` e `suction.ts` saíram no lote 5: olhe o histórico do git antes de escrever de novo.
3. **A foto manda na interface.** Compare com `make comparar`, como no lote 7. Medida do design vira `calc(N * var(--u))`.
4. Texto em `src/locales/pt-BR.ts`. Número em `src/config/`.
5. **Ferramenta é dado, não código espalhado.** Material, ferramenta, modelo, ícone, sons e níveis ficam numa tabela só. Pôr o machado depois tem de ser: uma linha na tabela, um gesto e o arquivo `.glb`.
6. Gesto novo não pode deixar nada parecer quebrado: todo clique responde em até 0,1 s com som ou movimento.
7. **Desempenho igual ao do lote 7.** Medir no fim dos tópicos 144, 154 e 157, nos 3 níveis.
8. "Concluído" exige ter visto funcionando. Sem isso, "Feito, falta ver".
9. Não abra janela na tela do dono. Não mexa em driver nem no sistema. Sem biblioteca nova.
10. Ao terminar cada um: `make check`, checklist, `make progresso`, registro e `make progresso-check`.

## Índice

| # | Tópico | Tipo |
|---|---|---|
| | **A. Base** | |
| 141 | Medir a partida de verdade e guardar o ponto de volta | medir |
| 142 | Ferramentas nas regras | criar |
| 143 | Barra de ferramentas na tela | trocar |
| 144 | A ferramenta na mão | trocar |
| 145 | A mira que ensina | trocar |
| | **B. Barraca e caçamba** | |
| 146 | A barraca com E | trocar |
| 147 | Vender com E | trocar |
| | **C. Um gesto para cada uma** | |
| 148 | Mãos vazias e sacolas | criar |
| 149 | Rastelo | criar |
| 150 | Gancho | criar |
| 151 | O dono joga 10 minutos (portão) | decidir |
| 152 | Pegador | criar |
| 153 | Pá | criar |
| 154 | Mangueira | criar |
| 155 | Melhorias de cada ferramenta | criar |
| | **D. Mais satisfatório** | |
| 156 | A passada que dá gosto | melhorar |
| 157 | Montes que se reconhecem e recolher com prazer | melhorar |
| | **E. Fechar** | |
| 158 | Ritmo e preços | ajustar |
| 159 | Partida antiga, controle, ajuda e conquistas | corrigir |
| 160 | Jogar e decidir (portão) | decidir |

## Checklist

- [ ] **141. Medir a partida de verdade e guardar o ponto de volta**
- [ ] **142. Ferramentas nas regras**
- [ ] **143. Barra de ferramentas na tela**
- [ ] **144. A ferramenta na mão**
- [ ] **145. A mira que ensina**
- [ ] **146. A barraca com E**
- [ ] **147. Vender com E**
- [ ] **148. Mãos vazias e sacolas**
- [ ] **149. Rastelo**
- [ ] **150. Gancho**
- [ ] **151. O dono joga 10 minutos**
- [ ] **152. Pegador**
- [ ] **153. Pá**
- [ ] **154. Mangueira**
- [ ] **155. Melhorias de cada ferramenta**
- [ ] **156. A passada que dá gosto**
- [ ] **157. Montes que se reconhecem e recolher com prazer**
- [ ] **158. Ritmo e preços**
- [ ] **159. Partida antiga, controle, ajuda e conquistas**
- [ ] **160. Jogar e decidir**

## Detalhamento

### Tópico 141 — Medir a partida de verdade e guardar o ponto de volta

**O que existe hoje:** o robô previa 95 minutos de partida. O dono chegou perto da metade em 30.

**Por que importa:** se o robô erra, todo preço do tópico 158 vai sair errado.

**Depende de:** nada.

**Alterar:** `tests/bot/{bot,report}.ts`, `src/app/session.ts`
**Criar:** `docs/progresso/relatorios/ritmo-lote-8.md`

**Como fazer:**
1. Fazer commit do que estiver solto e criar a tag `antes-do-lote-8`.
2. Copiar a partida do dono (30 minutos) e escrever: minuto, sujeira, dinheiro e nível de cada melhoria.
3. Rodar o robô até os 30 minutos e comparar. Onde ele ficou para trás, dizer por quê: anda mais devagar, compra pior, puxa mais?
4. Ajustar o robô até bater com o dono, com até 10% de diferença. Só o robô; o jogo não muda.
5. Guardar no arquivo da partida, a cada 5 minutos: sujeira, dinheiro ganho e ferramenta usada. Fica só no computador da pessoa. Serve para as próximas medidas.

**Pronto quando:** o robô e o dono estão no mesmo ponto aos 30 minutos.

---

### Tópico 142 — Ferramentas nas regras

**O que existe hoje:** a ferramenta de chão é sempre a mesma, o nível vem de "Tamanho", e a mesma ação serve para tudo.

**Por que importa:** é a base de todo o lote. Sem interface ainda.

**Depende de:** 141.

**Alterar:** `src/config/{tools,activity-tools,floor-tools,areas,targets}.ts`, `src/sim/{state,actions,use,aim-target,floor-tool,tool-collect,step}.ts`, `src/sim/snapshot.ts`, `src/platform/save-schema.ts`

**Como fazer:**
1. Uma tabela só em `config/tools.ts`, com: id, nome no `locales`, tecla, o que tira, gesto, modelo por nível, ícone por nível, sons, preço e níveis.
2. `activity-tools.ts` e o que sobrou das ferramentas antigas saem ou passam a ler dessa tabela.
3. No estado: ferramentas compradas com o nível de cada uma, e qual está na mão (ou nenhuma).
4. Cada alvo diz o material. O material diz a ferramenta. Uma função responde: "esta ferramenta tira este alvo?".
5. O lodo só sai com o Escovão. Parado com outra ferramenta, o lodo não reage.
6. **Lixo solto** (o que sobra do monte): sai passando a ferramenta certa por cima. As mãos catam qualquer solto.
7. Objeto grande: Gancho. Mancha e crosta: Mangueira. Ralo e tampão: qualquer uma.
8. Enquanto a barraca não vende (146), um atalho do modo de desenvolvimento dá as ferramentas: `?ferramentas=2,5`.

**Não entra aqui:** os gestos. Por enquanto, a ferramenta certa usa o "segurar e puxar" de hoje.

**Pronto quando:** o robô termina uma partida trocando de ferramenta, e nenhum alvo fica impossível.

---

### Tópico 143 — Barra de ferramentas na tela

**Ver:** `BarraFerramentas`, `BarraPecas` · CSS pronto em `art/design/css/pecas-barra.css`

**O que existe hoje:** as 4 vagas de melhoria embaixo à direita, com as teclas 1 a 4.

**Depende de:** 142.

**Alterar:** `src/ui/hud/{hud,money,next-upgrade,hints}.ts`, `src/app/quick-shop.ts`, `src/input/{bindings,input-state,keyboard-mouse}.ts`, `src/ui/styles/hud.css`, `src/config/hud.ts`
**Criar:** `src/ui/hud/toolbar.ts`

**Como fazer:**
1. As 4 vagas saem. No centro embaixo entra a barra: X (mãos), uma divisória e 8 espaços.
2. Estados do espaço:

| Estado | Como fica |
|---|---|
| Na mão | azul com borda branca, 12 mais alto |
| Tem | azul-escuro |
| O alvo mirado pede esta | amarelo, 12 mais alto |
| Falta comprar | apagado, com a silhueta |
| Sem ferramenta ainda | vazio |

3. Trocar: teclas 1 a 8, rodinha do mouse (pula o que falta comprar), X guarda. Apertar X de novo volta para a última.
4. Ao trocar, o nome aparece em cima da barra por 1,2 s.
5. **O ícone é o da versão que está na mão.** Os 6 do Escovão vieram neste pacote, em `public/icons/3d/tools/`.
6. O dinheiro continua embaixo à direita. Quando dá para comprar algo, aparece em cima dele "2 melhorias na barraca". É o que substitui as vagas amarelas.
7. A dica sobe para cima da barra.
8. "Tamanho da interface" acima de 120%: a mochila e o dinheiro sobem para cima da barra, para nada encostar.

**Pronto quando:** dá para trocar entre todas com a rodinha sem perder o passo, e nada se sobrepõe a 1280 × 720 em 80, 100 e 140%.

---

### Tópico 144 — A ferramenta na mão

**O que existe hoje:** só a ferramenta de chão, sempre presente. O guidão da máquina fica bem atrás da mira.

**Depende de:** 143.

**Alterar:** `src/render/{hand-tool,tool-view,scene,camera-rig}.ts`, `src/render/tools/*`, `src/config/{tool-feel,tool-view,feel}.ts`

**Como fazer:**
1. Cada ferramenta aparece com o modelo dela. Os arquivos de `render/tools/` do lote 2 e 3 servem de ponto de partida: pegador, rastelo, mangueira.
2. Troca em 0,25 s: a velha desce, a nova sobe. A pessoa já pode usar a partir de 0,15 s.
3. Mãos vazias: as luvas aparecem só quando há algo para catar. Sem alvo, a tela fica limpa.
4. **Nada na frente da mira.** Baixar a lavadora e a máquina gigante, ou subir um pouco a câmera, até o guidão ficar pelo menos 60 pontos abaixo do centro, em 1600 × 900.
5. Só a ferramenta da mão existe na cena. As outras não são desenhadas.
6. O Escovão nível 0 usa o modelo `hand-brush`, que já tem cara de escovão. "Escovinha" sai dos textos.

**Pronto quando:** as 7 opções foram fotografadas na mão, sem cobrir a mira, e `make medir` não piorou.

---

### Tópico 145 — A mira que ensina

**Ver:** `BarraErrada`, `BarraPecas`

**Por que importa:** ferramenta errada não tira nada. Se o jogo não explicar na hora, parece defeito.

**Depende de:** 144.

**Alterar:** `src/ui/hud/{crosshair,target-label,toolbar}.ts`, `src/sim/{aim-target,hints}.ts`, `src/locales/pt-BR.ts`

**Como fazer:**

| Situação | Mira | Texto |
|---|---|---|
| Ferramenta certa | ponto; anel ao usar | o gesto: "Segure e ande para trás" |
| Tem a certa, mas outra está na mão | ponto | ícone e "Pegue o rastelo", com a tecla. O espaço dele fica amarelo |
| Ainda não comprou | cadeado | ícone e "Na barraca" |
| Longe demais | X branco | "Chegue perto" |
| Mochila cheia | como hoje | nenhum |

1. O texto do gesto some depois de 3 usos daquela ferramenta. A mira continua mostrando o anel.
2. Clicar com a ferramenta errada: ela bate, faz um som seco e o espaço certo balança.
3. Opção nova em Opções, aba Jogo: **"Trocar de ferramenta sozinho"**, desligada. Ligada, o clique troca para a certa.
4. Tudo em volta vale: monte, solto, grande, mancha e lodo.

**Pronto quando:** uma pessoa que nunca jogou descobre a troca sem ninguém falar.

---

### Tópico 146 — A barraca com E

**Ver:** `Barraca` (abra o HTML: dá para escolher e comprar)

**O que existe hoje:** E abre cartões em qualquer lugar, e as teclas 1 a 4 compram.

**Depende de:** 145.

**Alterar:** `src/app/{quick-shop,controls,flow}.ts`, `src/ui/screens/shop.ts`, `src/ui/components/{upgrade-card,upgrade-card-model}.ts`, `src/ui/styles/shop.css`, `src/sim/{interactions,upgrades}.ts`, `src/config/{interactions,upgrades}.ts`, `src/ui/hud/compass-arrow.ts`

**Como fazer:**
1. **Só compra na barraca.** Chegou perto, "Melhorias" com E. Longe dela, E não abre loja. Os cartões rápidos saem.
2. Tela com duas partes: à esquerda, tudo que existe para comprar; à direita, o que está escolhido, com imagem grande, para que serve, nível, antes e depois, e o botão.
3. Abre já com a melhoria mais barata que dá para comprar. Sem dinheiro para nenhuma, abre na que falta menos.
4. Ferramenta que ainda não tem: apagada, "Você ainda não tem", botão "Comprar". Comprou, ela **vai para a mão** e a loja fecha sozinha depois de 0,8 s, para a pessoa experimentar.
5. Melhoria comum não fecha a loja. Segurar o clique não compra em sequência.
6. A loja pausa a partida, como já é na banca.
7. Setas escolhem, Enter compra, E e Esc fecham.
8. Na primeira vez que o dinheiro alcança algo, a seta da borda aponta a barraca em azul, uma vez só. A da caçamba continua vermelha e tem preferência.
9. A coleção continua na prateleira.

**Pronto quando:** do dinheiro suficiente até a ferramenta nova na mão, sem ninguém explicar.

---

### Tópico 147 — Vender com E

**Ver:** `BarraVender`

**O que existe hoje:** passar a menos de 2,5 m vende sozinho.

**Depende de:** 146.

**Alterar:** `src/sim/{interactions,actions,step,hints}.ts`, `src/render/{impacts,flying-pieces}.ts`, `src/audio/sound-reactions.ts`, `src/config/{interactions,feel,sounds}.ts`, `src/ui/hud/money.ts`

**Como fazer:**
1. Perto da caçamba com lixo na mochila: "Segure para vender" com E e o anel. A venda por aproximação sai.
2. Segurando, o lixo sai da mochila em arco e cai na caçamba. Começa devagar e acelera. Mochila cheia leva no máximo 2,5 s.
3. Cada peça paga ao cair. O dinheiro sobe junto, com um som que fica mais agudo até o fim.
4. Soltou no meio: para, e o resto fica na mochila.
5. A pessoa pode olhar em volta, mas anda na metade da velocidade.
6. No fim, tampa bate, moedas e "+$257".
7. **Carga cheia:** vender com a mochila cheia paga 10% a mais, e o jogo diz isso. Ajuda a decidir se vale voltar agora.
8. Mochila vazia: E não faz nada, e não aparece texto.

**Pronto quando:** as duas caçambas funcionam, e a venda completa dá vontade de repetir. Nota do dono no 151.

---

### Tópico 148 — Mãos vazias e sacolas

**Por que importa:** é o que a pessoa faz nos primeiros minutos, junto com o Escovão. Dá para jogar sem comprar nada.

**Depende de:** 147.

**Alterar:** `src/sim/{use,tool-collect,aim-target}.ts`, `src/render/{hand-tool,flying-pieces,pull-effects}.ts`, `src/config/{tools,tool-feel,sounds}.ts`

**Como fazer:**
1. Clique cata o lixo mirado, até 2,5 m. Segurar cata um atrás do outro, com ritmo de 4 por segundo.
2. **Sacola** é saco de verdade: a mão pega, o saco pesa na tela e vai para as costas. Um por vez.
3. O monte de sacolas diminui saco por saco. No último quarto, desaba como hoje.
4. Folha, lama, pneu e o resto **em monte** não saem com a mão. Soltos, saem.
5. Som de pano e de plástico: `catar/mochila` já existe e está sem uso.

**Pronto quando:** os 5 primeiros minutos funcionam só com Escovão e mãos.

---

### Tópico 149 — Rastelo

**O gesto:** segurar e **andar para trás**. As folhas vêm junto e formam um monte na frente da pessoa. Soltar ensaca tudo.

**Depende de:** 148.

**Alterar:** `src/render/tools/rake.ts` (se ainda existir), `src/config/{tools,tool-feel,sounds}.ts`, `src/sim/{use,targets}.ts`
**Criar:** `src/sim/tools/rake.ts`, se não couber no `use.ts`

**Como fazer:**
1. Cravou no monte, as folhas grudam no rastelo até o limite do nível (12 no começo). Andando para trás, vêm arrastando.
2. O anel mostra quantas: "14 juntas".
3. **Juntar mais vale mais:** com o rastelo cheio, cada folha paga 25% a mais.
4. Passar por folhas soltas também junta.
5. Soltou: rodopiam para a mochila de uma vez, com som de folha seca. `varrer/rastelo` já existe.
6. Se a mochila não couber tudo, entra o que cabe e o resto fica no chão, solto.
7. Parado, também junta, só que devagar: ninguém pode ficar preso num canto.
8. No desenho, as folhas arrastadas são poucas (até 24) mais um volume. Não mover todas as peças.

**Pronto quando:** limpar as folhas parece outra atividade, e não a mesma com outro desenho.

---

### Tópico 150 — Gancho

**Ver:** `BarraGancho`

**O gesto:** clicar **lança** de longe; segurar e **andar para trás** puxa; o objeto solta com tranco.

**Depende de:** 149.

**Alterar:** `src/sim/{big-objects,use,aim-target}.ts`, `src/render/{big-object-view,pull-effects,camera-shake}.ts`, `src/config/{tools,tool-feel,targets,sounds}.ts`

**Como fazer:**
1. Alcance de 6 m no começo. O gancho voa em até 0,3 s e prende, com som de metal.
2. A corda aparece esticada. Andar para trás puxa mais forte do que ficar parado: 100% contra 40%.
3. Pneu e metal saem do monte um por um e vêm rolando até a pessoa.
4. Objeto grande: a corda treme, ele inclina, a água puxa e ele solta com tranco. Depois voa para o caminhão, como hoje.
5. Soltou o botão, o gancho volta. O que já foi feito não se perde.
6. Errou o alvo: volta vazio, sem punição.
7. A corda é uma linha com poucos pontos. Sem física.

**Pronto quando:** arrancar a geladeira de longe é o melhor momento dos 10 minutos.

---

### Tópico 151 — O dono joga 10 minutos (portão)

**Por que importa:** antes de fazer mais 3 ferramentas, saber se a ideia tirou a monotonia.

**Depende de:** 150.

**Criar:** `docs/progresso/relatorios/partida-do-dono-lote-8.md`

**Como fazer:**
1. Partida nova, com preços provisórios: rastelo perto do minuto 3 e gancho perto do minuto 7.
2. O dono joga 10 minutos e responde:
   - Trocar de ferramenta foi divertido ou foi trabalho?
   - Dar uma nota de 0 a 10 para mãos, rastelo e gancho.
   - Ir até a barraca valeu a pena ou cansou?
   - Vender com E ficou melhor?
   - Em que minuto deu vontade de parar?
3. Anotar também o que ele fez: quantas trocas, quanto tempo com cada uma.

**Continuar se:** nenhuma nota abaixo de 6. Ferramenta com nota menor é refeita aqui.

**Se a troca virou trabalho:** testar com "Trocar de ferramenta sozinho" ligada antes de mudar mais coisa.

---

### Tópico 152 — Pegador

**O gesto:** segurar e **passar a mira por cima**. Cada garrafa que a mira toca vem voando, em sequência.

**Depende de:** 151.

**Alterar:** `src/render/tools/grabber.ts` (se ainda existir), `src/sim/{use,tool-collect,aim-target}.ts`, `src/config/{tools,tool-feel,sounds}.ts`

**Como fazer:**
1. Alcance de 3,5 m. A pinça fecha a cada peça, até 6 por segundo.
2. A mira tem uma folga em volta: não precisa acertar em cheio.
3. **Sequência:** cada peça sem intervalo maior que 0,6 s toca uma nota mais aguda. Aos 10, a escala recomeça e cai um brinde de dinheiro pequeno.
4. No monte, puxa as de fora primeiro.
5. Vidro, plástico e lata com sons diferentes. Já existem em `catar/`.

**Pronto quando:** passar a mira num monte de garrafas toca uma melodia, sem falha.

---

### Tópico 153 — Pá

**Ver:** `BarraPecas`

**O gesto:** segurar **enche** a pá; soltar na faixa clara **joga** uma pá cheia.

**Depende de:** 152.

**Alterar:** `src/sim/use.ts`, `src/render/{hand-tool,pull-effects}.ts`, `src/config/{tools,tool-feel,sounds}.ts`, `src/ui/hud/hold-ring.ts`
**Criar:** `src/ui/hud/shovel-meter.ts`

**Como fazer:**
1. Encher leva 0,7 s. A barrinha sobe ao lado da mira.
2. Soltar na faixa clara (70 a 88%): pá cheia, o dobro de lama. Antes ou depois: metade. **Nunca zero.**
3. Quem só quer segurar: a pá joga sozinha no fim, com o valor normal. Vale para "um clique liga e desliga".
4. A lama voa pesada e cai na mochila com barulho molhado. O buraco aparece no monte.
5. Concreto usa a pá **por enquanto**, com o dobro do tempo. Quando a marreta chegar, muda uma linha da tabela.

**Pronto quando:** o ritmo encaixa e a pessoa quer acertar a faixa de novo.

---

### Tópico 154 — Mangueira

**O gesto:** segurar o jato, de longe, e ver a cor aparecer.

**Depende de:** 153.

**Alterar:** `src/render/tools/hose.ts` (se ainda existir), `src/sim/{washing,use,aim-target}.ts`, `src/render/effects/*`, `src/config/{tools,tool-feel,sounds}.ts`

**Como fazer:**
1. Alcance de 8 m. Tira manchas, musgo e óleo do chão.
2. **Tira a lama de cima dos montes:** monte lavado mostra a cor de verdade e paga 20% a mais. É escolha, não obrigação.
3. No lodo, abre um risco fino. Não substitui o Escovão.
4. Empurra o que é leve: folha e garrafa soltas andam com o jato, e dá para juntar.
5. O jato sai da ponta e não atravessa parede. Reaproveitar as gotas do Escovão. Sem fumaça na tela toda.
6. É a mais cara e a última: a lavagem é o prêmio de quem já tem as outras.

**Pronto quando:** lavar um monte de sacolas mostra o branco e o azul em até 2 s, e `make medir` não piorou.

---

### Tópico 155 — Melhorias de cada ferramenta

**O que existe hoje:** 4 melhorias. Perto do fim, só sobra juntar dinheiro.

**Depende de:** 154.

**Alterar:** `src/config/{tools,upgrades,floor-tools}.ts`, `src/sim/{stats,upgrades}.ts`, `src/ui/components/upgrade-card-model.ts`, `src/render/tools/*`

**Como fazer:**
1. Níveis:

| O quê | Níveis | Muda |
|---|---|---|
| Escovão | 10 (a versão nova a cada 2) | largura da faixa |
| Rastelo | 10 | quantas folhas junta |
| Pegador | 10 | alcance; nos 5 e 10, pega 2 e 3 por vez |
| Pá | 10 | quanto cabe |
| Gancho | 10 | alcance e força |
| Mangueira | 10 | alcance e largura do jato |
| Força, Velocidade, Mochila | como hoje | valem para tudo |

2. O nível 5 e o 10 de cada ferramenta **mudam o jeito de usar**, não só o número:

| Ferramenta | Nível 5 | Nível 10 |
|---|---|---|
| Rastelo | junta também garrafa e papel soltos | as folhas vêm em redemoinho |
| Pegador | pega 2 por vez | pega 3 por vez |
| Pá | a faixa clara fica maior | a pá cheia derruba um quarto do monte |
| Gancho | prende 2 peças | arranca objeto grande com um tranco só |
| Mangueira | o jato abre em leque | lava em volta de onde bate |

3. Na loja, o próximo marco aparece: "No nível 5: pega 2 por vez".
4. Até chegarem os modelos melhorados, a cor do cabo muda nos níveis 5 e 10. Usar a paleta que já existe.
5. **Cada nível tem de ser sentido:** pelo menos 12% no que ele muda.

**Pronto quando:** os níveis 5 e 10 das 5 ferramentas foram vistos funcionando.

---

### Tópico 156 — A passada que dá gosto

**O que existe hoje:** o chão limpo escurece e brilha por 1,5 s, com respingos.

**Depende de:** 155.

**Alterar:** `src/render/{sludge-view,light-shader}.ts`, `src/render/tools/{spray,floor-tool}.ts`, `src/audio/{audio-engine,sound-reactions}.ts`, `src/sim/{sludge,progress}.ts`, `src/config/{feel,sounds,sludge}.ts`, `src/ui/hud/hud.ts`

**Como fazer:**
1. **Contraste:** o caminho limpo fica visivelmente mais claro que o lodo a 10 m. Conferir pela foto, em preto e branco.
2. Espuma branca na frente da cabeça, que fica para trás e some em 0,8 s. Desenhada no próprio material do chão, sem partícula nova.
3. **Sem parar:** limpando lodo sem intervalo maior que 1,2 s, o multiplicador sobe de ×1,0 até ×1,5 no **dinheiro**. Aparece ao lado do contador, como em `BarraFerramentas`. O contador de sujeira não muda.
4. O som da ferramenta sobe meio tom a cada degrau do multiplicador.
5. A cada pedaço de 2 × 2 m que fica 100% limpo, um brilho rápido passa por ele, com um som curto. No máximo 2 por segundo.
6. Beirada fina que sobra ao lado da passada sai sozinha, para não obrigar a voltar.
7. "Reduzir brilhos" nas opções corta a espuma pela metade e tira o brilho do pedaço.

**Pronto quando:** em vídeo sem som, alguém de fora aponta onde está limpo; e com som, sorri. Custo de até 0,3 ms no Normal.

---

### Tópico 157 — Montes que se reconhecem e recolher com prazer

**O que existe hoje:** coberto de lama, todo monte fica do mesmo marrom.

**Por que importa:** se a ferramenta depende do lixo, a pessoa tem de saber qual é de longe.

**Depende de:** 156.

**Alterar:** `src/render/{targets-view,surface-material,pile-marks,flying-pieces,impacts}.ts`, `src/config/{look,feel,sounds,targets}.ts`, `src/audio/sound-reactions.ts`

**Como fazer:**
1. **A lama cobre só a parte de baixo do monte**, até uns 40% da altura, com a borda irregular. Em cima, a cor de verdade.
2. A lama ganha um tom mais escuro e frio que o lodo do chão, para o monte destacar.
3. Teste: foto a 15 m, sem interface. Os 8 materiais têm de ser reconhecidos.
4. Menos repetição, sem modelo novo: giro livre, tamanho de 85 a 120% e 3 variações de cor por material. Dois montes iguais nunca lado a lado.
5. Recolher: a peça sai com um estalo, faz um arco e entra na mochila. **A nota sobe a cada peça da mesma leva.**
6. A mochila na tela dá um pulinho a cada entrada e aparece "+12" ao fim da leva.
7. O desabamento de cada material soa diferente: seco, plástico, vidro, molhado, oco, borracha, metal, pedra. Conferir o que já existe em `desabar/`.

**Pronto quando:** 8 de 8 materiais reconhecidos a 15 m por alguém que não fez o jogo, e o pior quadro no desabamento continua no limite do lote 6.

---

### Tópico 158 — Ritmo e preços

**Depende de:** 157.

**Alterar:** `src/config/{upgrades,tools,sludge,targets,areas,balance-goals}.ts`, `tests/bot/*`, `docs/jogo.md`, `docs/progresso/relatorios/ritmo-lote-8.md`

**Como fazer:**
1. O robô aprende a trocar de ferramenta, ir à barraca e segurar E.
2. **Uma novidade a cada 8 a 10 minutos** na primeira hora:

| Minuto | Novidade |
|---|---|
| 0 | Escovão e mãos |
| 3 | Rastelo |
| 9 | Gancho |
| 18 | Pegador |
| 28 | Pá |
| 40 | Mangueira |
| depois | marcos dos níveis 5 e 10 |

3. Metas, com o robô calibrado no 141:

| Meta | Valor |
|---|---|
| Partida completa | 2h a 2h45 |
| Metade da sujeira | depois de 60 minutos |
| Maior tempo com a mesma ferramenta, sem trocar | até 4 minutos |
| Maior espera entre compras | até 7 minutos |
| Tempo indo e voltando da barraca e da caçamba | até 15% |
| Limpar lodo | 35 a 45% |

4. **Não alongar deixando lento.** Escovão nível 0 e tempo de cada monte continuam como estão. O tempo a mais vem de mais o que fazer e de preços.
5. Ordem de compra livre: a partida termina bem mesmo comprando a Pá antes do Gancho. O robô testa 5 ordens.
6. Nunca ficar sem saída: sempre há lodo ou sacola para limpar até juntar a próxima compra.

**Pronto quando:** as metas batem em 20 sementes, ou o que faltou está escrito com o motivo.

---

### Tópico 159 — Partida antiga, controle, ajuda e conquistas

**Depende de:** 158.

**Alterar:** `src/platform/{migrations,save-schema}.ts`, `src/config/{achievements,gamepad,save}.ts`, `src/sim/{achievements,hints}.ts`, `src/input/*`, `src/ui/screens/{help,settings}.ts`, `src/locales/pt-BR.ts`, `docs/{jogo,tecnico}.md`

**Como fazer:**
1. **Partida antiga:** "Tamanho" vira o nível do Escovão. Quem já tem partida ganha as 5 ferramentas no nível 1, para nenhum monte ficar preso. Dinheiro e o resto continuam. Aviso único: "Chegaram ferramentas novas. Aperte 1 a 6."
2. Controle: LB e RB trocam de ferramenta, Y guarda, X é o E. Correr passa para o clique da alavanca esquerda. Conferir se algo ficou sem botão.
3. Como jogar: os 4 passos viram Limpe, Troque, Venda, Melhore. Ajustar as teclas.
4. Conquistas de ferramenta: comprar o rastelo, o pegador, a pá e o gancho. Continuam 19; manter o que a pessoa já ganhou.
5. Salvar e abrir no meio de cada gesto: folhas juntas, pá cheia, gancho preso. Ao abrir, nada some e nada duplica.
6. Apagar o que os cartões rápidos e a venda automática deixaram para trás. Listar antes.
7. `make medir` nos 3 níveis e 8 minutos do robô sem vazamento.

**Precisa de você:** uma cópia da sua partida de 30 minutos.

**Pronto quando:** a partida do dono abre, com as ferramentas, e termina.

---

### Tópico 160 — Jogar e decidir (portão)

**Depende de:** 159.

**Criar:** `docs/progresso/relatorios/teste-lote-8.md`

**Como fazer:**
1. O dono joga uma partida nova por 60 minutos. Anotar em que minuto cansou.
2. Três pessoas de fora jogam 20 minutos, sem explicação. Observar: descobriram a troca? Foram à barraca sozinhas? Venderam?
3. Perguntar: qual ferramenta você mais gostou? Qual foi chata? O que você ia fazer em seguida?

**Continuar se:** o dono passa dos 40 minutos sem achar repetitivo, e 2 das 3 pessoas trocam de ferramenta sem ajuda.

**Pronto quando:** a decisão está escrita: seguir para o lote 9 (reabrir a praça e chamados), ajustar ou parar.

## Quando os modelos novos chegarem

Vêm em outro zip, com instrução própria. **Não esperar por eles e não criar substituto.** O encaixe é entre um tópico e outro, nunca no meio.

| Chega | Entra em |
|---|---|
| Machado | espaço 7, e passa a tirar madeira |
| Marreta | espaço 8, e passa a tirar concreto |
| Versões melhoradas das ferramentas | níveis 5 e 10 (155) |
| Montes e lixos novos | sorteio do 157 |

## Fora deste lote

- Reabrir a praça e chamados: lote 9.
- Regiões novas: lote 10.
- Machado, marreta e pé de cabra.
- Ajudantes, robôs e outra pessoa jogando junto.
- Página na Steam e Android.
