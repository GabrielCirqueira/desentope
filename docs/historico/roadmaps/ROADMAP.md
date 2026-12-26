# Roadmap — Lote 10: Rua da feira e parque

> O histórico concluído vive em `docs/progresso/`. O lote 9 vai para `docs/roadmaps/lote-9.md`.
> Spec: [docs/jogo.md](../../referencia/jogo.md), [docs/tecnico.md](../../referencia/tecnico.md) · regras: [CLAUDE.md](../../../CLAUDE.md) · design: [art/design/LEIA-PRACA.md](../../../art/design/LEIA-PRACA.md) · modelos: [docs/importados/modelos-lotes-9-e-10.md](../importados/modelos-lotes-9-e-10.md)

**Tópicos:** 181–200, no `PROGRESSO_ROADMAP_10.md`.

**Meta do lote:** o jogo cresce. Duas regiões novas, cada uma com **um jeito próprio de jogar**, mais níveis de ferramenta e um final que junta tudo. O dono pediu praça maior e mais melhorias; aqui chegam as duas coisas.

**No fim deste lote o dono joga.** O tópico 200 prepara essa hora.

## As três regiões

| | Praça | Rua da feira | Parque |
|---|---|---|---|
| Abre quando | começo | 4 áreas da praça limpas e $6.000 | 3 áreas da feira limpas e $24.000 |
| Áreas | 8 | 6 | 6 |
| Sujeira | 1.000.000 | 800.000 | 800.000 |
| Só aqui | reabrir lojas | **carrinho** e **montar barracas** | **plantar** e **brinquedos** |
| Tempo | 2h30 a 3h15 | 1h a 1h20 | 1h a 1h20 |

Preços de abertura são ponto de partida. O 197 acerta.

Dá para ir e voltar quando quiser. A feira abre com a praça pela metade, **de propósito**: quem cansar de uma vai para a outra.

## A decisão técnica que segura o desempenho

**Cada região é um lugar separado, com o próprio mapa.** Só uma fica carregada. Passar pelo portão troca de lugar em até 1,5 s, com uma cortina curta.

- O lodo continua numa grade de 512 × 512, igual hoje. Uma por região.
- O custo por quadro de cada região tem o mesmo teto da praça.
- Nada de mundo contínuo, nada de carregar pedaço enquanto anda.

## Modo direto

1. Um tópico por vez, na ordem, **sem parar entre eles**. Um commit por tópico, com o número no texto.
2. Confira tudo sozinho: robô, foto sem janela, `make check` e `make medir`. O que só dá para saber jogando vai para `docs/progresso/relatorios/TESTE-FINAL.md`.
3. "Concluído" exige ter visto funcionando em foto ou pelo robô. Sem isso, "Feito, falta ver", e segue.
4. Dúvida pequena: escolha o mais simples, anote em `docs/progresso/relatorios/DECISOES.md` e siga.
5. **Pare e me chame só se:** a partida antiga deixar de abrir; `make check` não passar depois de 3 tentativas; o tempo por quadro piorar mais de 10% sem jeito de recuperar; faltar arquivo do pacote; ou algo pedir para apagar trabalho meu.

## Regras do lote

1. **Mude o que já existe.** Se um arquivo de "Alterar" mudou de nome, use o atual e anote.
2. **A foto manda na interface.** `make comparar`, como nos lotes anteriores.
3. Texto em `src/locales/pt-BR.ts`. Número em `src/config/`.
4. **Região é dado:** mapa, áreas, lugares, moradores, chamados, preço e som ficam em `src/config/regions.ts`. Nenhum `if` com nome de região fora dali.
5. Só 40 modelos novos, os do pacote. O resto do que aparece nas regiões já existe no projeto. Não crie substituto.
6. **Desempenho por região igual ao da praça.** Medir no fim do 184, 190, 194 e 198, nos 3 níveis.
7. Um aviso por vez na tela, na mesma fila do lote 9.
8. Não abra janela na tela do dono. Não mexa em driver nem no sistema. Sem biblioteca nova.
9. Ao terminar cada um: `make check`, checklist, `make progresso`, registro e `make progresso-check`.

## Índice

| # | Tópico | Tipo |
|---|---|---|
| | **A. Base** | |
| 181 | Fechar o lote 9 e guardar o ponto de volta | conferir |
| 182 | Regiões nas regras | trocar |
| 183 | Mapas, colisão e luz das regiões | criar |
| 184 | [x] Trocar de região | criar |
| 185 | [x] O portão e o mapa da cidade | criar |
| | **B. Rua da feira** | |
| 186 | [x] A feira suja | criar |
| 187 | [x] O carrinho | criar |
| 188 | [x] Montar as barracas | criar |
| 189 | [x] Objetos grandes novos | criar |
| 190 | [x] Gente e chamados da feira | criar |
| | **C. Parque** | |
| 191 | [x] O parque sujo | criar |
| 192 | [x] Plantar | criar |
| 193 | [x] Brinquedos | criar |
| 194 | [x] Gente e chamados do parque | criar |
| | **D. Crescer** | |
| 195 | [x] Níveis 11 a 20 | criar |
| 196 | [x] O final de verdade | trocar |
| | **E. Fechar** | |
| 197 | [x] Ritmo e preços do jogo inteiro | ajustar |
| 198 | Som, desempenho e horas seguidas | conferir |
| 199 | [x] Partida antiga, controle, ajuda e conquistas | corrigir |
| 200 | Tudo pronto para o dono jogar | conferir |

## Checklist

- [ ] **181. Fechar o lote 9 e guardar o ponto de volta**
- [ ] **182. Regiões nas regras**
- [ ] **183. Mapas, colisão e luz das regiões**
- [x] **184. Trocar de região**
- [x] **185. O portão e o mapa da cidade**
- [x] **186. A feira suja**
- [x] **187. O carrinho**
- [x] **188. Montar as barracas**
- [x] **189. Objetos grandes novos**
- [x] **190. Gente e chamados da feira**
- [x] **191. O parque sujo**
- [x] **192. Plantar**
- [x] **193. Brinquedos**
- [x] **194. Gente e chamados do parque**
- [x] **195. Níveis 11 a 20**
- [x] **196. O final de verdade**
- [x] **197. Ritmo e preços do jogo inteiro**
- [ ] **198. Som, desempenho e horas seguidas**
- [x] **199. Partida antiga, controle, ajuda e conquistas**
- [ ] **200. Tudo pronto para o dono jogar**

## Detalhamento

### Tópico 181 — Fechar o lote 9 e guardar o ponto de volta

**Depende de:** 180.

**Como fazer:**
1. Ver agora, por foto ou robô, o que ficou em "Feito, falta ver" no lote 9.
2. Se as telas do lote 9 foram feitas antes de este pacote chegar, comparar com `art/design/fotos/` e acertar.
3. Guardar os números de hoje: tempo por quadro nos 3 níveis, memória, tempo de abertura e duração da partida.
4. Tag `antes-do-lote-10`.

**Pronto quando:** as telas do lote 9 batem com as fotos e os números estão escritos.

---

### Tópico 182 — Regiões nas regras

**O que existe hoje:** tudo supõe um lugar só: uma lista de áreas, uma grade de lodo, um total de sujeira.

**Por que importa:** é o tópico com mais risco do lote. Feito com calma, o resto é preencher tabela.

**Depende de:** 181.

**Criar:** `src/config/regions.ts`, `src/sim/regions.ts`
**Alterar:** `src/sim/{state,step,sludge,areas,progress,targets,interactions,snapshot}.ts`, `src/config/{areas,targets,repairs,shops,requests,residents}.ts`, `src/platform/{save-schema,migrations}.ts`

**Como fazer:**
1. Separar o estado em dois:

| Da pessoa, vale em todo lugar | De cada região |
|---|---|
| dinheiro, mochila, ferramentas, níveis, conquistas, tempo | lodo, alvos, áreas, consertos, lojas, chamado, moradores, raros |

2. Primeiro **só reorganizar**, com a praça como única região. O robô tem de dar exatamente o mesmo resultado de antes, com a mesma semente. Commit.
3. Depois incluir `market` e `park` na tabela, fechadas.
4. A região parada não roda. Só o aluguel das lojas dela continua, por conta de tempo.
5. A grade de lodo da região parada fica guardada comprimida, do mesmo jeito que vai para o arquivo.
6. O número grande da tela é a sujeira **da região atual**.
7. Partida antiga vira praça, com as outras fechadas.

**Pronto quando:** o robô repete a partida do 181 com o mesmo resultado, e a partida do dono abre.

---

### Tópico 183 — Mapas, colisão e luz das regiões

**O que existe hoje:** `plaza-base.json`, com colisão e luz gravadas.

**Depende de:** 182.

**Alterar:** `art/{layout,bake}.py`, `scripts/`, `src/config/models.ts`, `Makefile`
**Criar:** `src/config/layouts/{region-market,region-park}.json`, a partir de `public/layouts/` deste pacote

**Como fazer:**
1. Os dois mapas já vêm prontos, feitos por `art/gari_regions_layout.py` no mesmo formato da praça, com a mesma grade de 4 m. Veja `art/design/mapas/`.
2. Além de `items` e `areas`, eles trazem:

| Campo | O que é |
|---|---|
| `gate` | onde a pessoa chega e por onde volta |
| `slots` | lugares que nascem vazios: 8 barracas na feira; 10 árvores, 8 canteiros e 1 balanço no parque |

3. `items` é desenhado desde o começo. **`slots` não:** só aparece quando a pessoa monta ou planta. A colisão deles também liga só aí.
4. Rodar o mesmo processo da praça: blocos de 14 m, sombra gravada, mapa de colisão e o que é alcançável pelo lodo.
5. O chão embaixo dos lugares vazios **conta** como lodo.
6. Conferir que ninguém fica preso e que toda área é alcançável andando do portão.
7. Só carrega os modelos que a região usa.

**Pronto quando:** foto do alto das duas, limpas, igual às de `art/design/mapas/`, e o robô anda por todas as áreas.

---

### Tópico 184 — Trocar de região

**Depende de:** 183.

**Alterar:** `src/app/{flow,session}.ts`, `src/render/{scene,layout-view,sludge-view,targets-view,model-loader}.ts`, `src/audio/audio-engine.ts`

**Como fazer:**
1. Cortina: a placa azul da marca desce em 0,3 s, com o nome da região; sobe em 0,3 s quando estiver pronta.
2. Por baixo: soltar a região velha, montar a nova e desenhar um quadro escondido antes de subir a cortina. Assim não engasga na entrada.
3. **Soltar de verdade:** geometria, textura e lista de alvos. Material e paleta são os mesmos e ficam.
4. O jogo pausa durante a troca. Salva antes de trocar.
5. A pessoa chega de costas para o portão, com a mesma ferramenta na mão.
6. Se a próxima região já está aberta, os modelos dela são baixados em segundo plano quando a pessoa chega a 15 m do portão.

**Pronto quando:** 50 trocas seguidas pelo robô terminam com a mesma memória da 5ª, e a troca leva até 1,5 s no Normal.

---

### Tópico 185 — O portão e o mapa da cidade

**Ver:** `RegiaoPortao`, `Mapa`

**Depende de:** 184.

**Alterar:** `src/ui/screens/plaza-map.ts`, `src/sim/{regions,interactions,hints}.ts`, `src/config/layouts/plaza-base.json`, `src/render/layout-view.ts`, `src/locales/pt-BR.ts`

**Como fazer:**
1. Na praça, abrir dois vãos entre os prédios: a **feira a leste** e o **parque a oeste**. Tirar a fachada comum daquele módulo e pôr `kit/fence-gate` com dois `scenery/cone`. **Não usar** o módulo de nenhuma das 8 lojas.
2. Atrás da grade, um cenário curto da região: 3 peças dela e a fachada do fundo. Não é a região de verdade.
3. Situações, a 3 m do portão:

| Situação | Texto |
|---|---|
| Falta limpar | nome da região e "Limpe mais 2 áreas" |
| Falta dinheiro | "Abrir" e "Falta $1.200" |
| Pode | "Segure para abrir" e o preço |
| Aberta | "Entrar", com E |

4. Ao pagar: os cones saltam, a grade abre girando, papel colorido, e a faixa "RUA DA FEIRA ABERTA!".
5. O mapa da cidade abre com M e mostra as três. **"Ir para lá" funciona de qualquer lugar**, sem precisar andar até o portão.
6. "Ver as áreas" abre o mapa da região, como já existe.

**Pronto quando:** as 4 situações batem com a foto e dá para ir e voltar pelo mapa.

---

### Tópico 186 — A feira suja

**Depende de:** 185.

**Alterar:** `src/config/{regions,areas,targets,rares}.ts`, `src/sim/targets.ts`

**Como fazer:**

| Área | Lixo principal | Segundo |
|---|---|---|
| Noroeste | sacolas | garrafas |
| Norte | madeira: caixotes e paletes | sacolas |
| Nordeste | lama | madeira |
| Sudoeste | garrafas | madeira |
| Sul | madeira | metal |
| Sudeste | metal | concreto |

1. Cada área tem o material principal em 70% e o segundo em 30%. **Toda área pede duas ferramentas.**
2. Soltos da feira, só com o que já existe: `fruit-net`, `banana-peel`, `apple-core`, `fish-bone`, `egg-carton`, `cardboard-box`, `crate-broken` e `milk-carton`.
3. Montes: preferir `wood-pallets`, `bottles-crates` e `bags-long`.
4. Por área: 6 a 8 montes, 4 objetos grandes, 4 a 8 manchas, 1 ralo.
5. O lodo da feira é mais escuro e puxado para o roxo, feito com o mesmo material e outra cor. De longe, já é outro lugar.
6. Água como na praça: baixa a cada ralo aberto.
7. Os 24 raros continuam na praça. Nas regiões, cada área esconde uma **moeda antiga** (`rares/old-coin`), que vale dinheiro.

**Pronto quando:** o robô limpa a feira inteira, e duas fotos lado a lado mostram que não é a praça.

---

### Tópico 187 — O carrinho

**O gesto:** é a novidade da feira. A pessoa empurra um carrinho e enche ele direto, sem ir e voltar com a mochila.

**Depende de:** 186.

**Criar:** `src/sim/cart.ts`, `src/render/cart-view.ts`
**Alterar:** `src/sim/{use,selling,interactions,movement}.ts`, `src/config/{interactions,feel,tool-view,sounds}.ts`

**Como fazer:**
1. Modelo que já existe: `tools/wheelbarrow`. Na feira, espera perto do portão, de graça.
2. E pega nas alças; E de novo solta onde estiver. Empurrando, as mãos estão ocupadas e a ferramenta some. A pessoa para, solta, limpa em volta e segue.
3. **Parado, o carrinho puxa:** com ele a menos de 6 m, o lixo recolhido vai para ele, e não para a mochila. Cabe 4 mochilas.
4. O lixo aparece dentro, subindo em 4 alturas. Cheio, balança mais.
5. Empurrar: 85% da velocidade vazio, 70% cheio. Vira com um pequeno atraso. Desce rampa mais rápido, e não sobe escada: a rampa do portão e a do lado servem.
6. Na caçamba, segurar E vira o carrinho: tudo escorrega de uma vez, em até 3 s. "Carga cheia" vale para ele também, com 25%.
7. Chamar de volta: segurar E em qualquer lugar por 1 s, sem alvo, traz o carrinho para perto se ele estiver a mais de 20 m.
8. Depois da feira limpa, o carrinho fica liberado nas outras regiões.

**Pronto quando:** o robô vende mais por viagem com ele, e nenhum canto do mapa prende o carrinho em 200 voltas.

---

### Tópico 188 — Montar as barracas

**Depende de:** 187.

**Alterar:** `src/config/{regions,repairs}.ts`, `src/sim/repairs.ts`, `src/render/layout-view.ts`

**Como fazer:**
1. Os 8 `slots` de `region-market.json` são **consertos sem peça quebrada**: antes de montar, há só um retângulo pintado no chão, que aparece quando o lodo sai.
2. Limpou 2 m em volta: "Segure para montar" e o preço. Usa as mesmas regras do 164.
3. A montagem tem etapas, em 1,6 s: pés, tampo, lona abrindo, frutas caindo no lugar. Se dividir o modelo der trabalho, crescer de baixo para cima com um corte horizontal.
4. Modelos: `stall-fruit`, `stall-fish` e `stall-pastel`. Em volta, `crate-tomato`, `crate-wood`, `grain-sacks` e `market-scale`. O ponteiro `needle` da balança treme.
5. Cada barraca montada paga aluguel, como as lojas, e melhora **o preço de venda de um material**:

| Barracas | Vantagem |
|---|---|
| 3 de fruta | madeira e folhas pagam 8% a mais cada uma |
| 3 de peixe | garrafas e metal pagam 8% a mais cada uma |
| 2 de pastel | andar 5% mais rápido cada uma |

6. As 8 montadas: a feira abre. Bandeirinhas, gente em todas e som de feira.

**Pronto quando:** sequência de fotos de uma montagem e da feira com 0, 4 e 8 barracas.

---

### Tópico 189 — Objetos grandes novos

**Depende de:** 188.

**Alterar:** `src/config/{big-objects,targets,regions,sounds}.ts`, `src/sim/big-objects.ts`, `src/render/{big-object-view,impacts}.ts`

**Como fazer:**
1. Nove novos em `models/big/`. Cada um faz **uma coisa** ao soltar:

| Objeto | Onde | Ao soltar |
|---|---|---|
| `piano` | feira | notas desafinadas a cada tranco |
| `vending-machine` | feira | cospe 5 latinhas para catar |
| `pool-table` | feira | as bolas rolam para fora |
| `filing-cabinet` | feira | papéis voam |
| `concrete-mixer` | feira | o tambor dá uma volta |
| `arcade` | feira | a tela acende e toca um jingle |
| `rowboat` | parque | sai arrastando de lado |
| `kiddie-pool` | parque | esvazia com barulho de borracha |
| `water-tank` | parque | derrama e lava 3 m em volta |

2. Os 11 antigos também entram nas regiões. Nenhum objeto aparece 3 vezes na mesma região.
3. As latinhas, bolas e papéis são poucos: até 8 peças. Somem em 6 s, menos as latinhas.
4. Na praça, trocar 3 dos repetidos por novos. Só em partida nova.

**Pronto quando:** os 9 foram vistos soltando.

---

### Tópico 190 — Gente e chamados da feira

**Depende de:** 189.

**Alterar:** `src/config/{residents,requests,regions}.ts`, `src/sim/{residents,requests}.ts`, `src/locales/pt-BR.ts`

**Como fazer:**
1. Seu Manoel vira o dono da feira. Seu Jorge vende peixe. Dona Cida faz compras com `shopping-trolley`. Léo corre entre as barracas. O Caramelo vem junto.
2. Quem compra: anda de barraca em barraca, para 8 s, segue.
3. Chamados novos, com as regras do 172:

| Quem | Fala | Meta |
|---|---|---|
| Seu Manoel | "Preciso de espaço para mais uma barraca." | limpar um lugar e montar |
| Seu Jorge | "Fugiu tudo do caixote!" | catar 12 tomates espalhados |
| Seu Jorge | "O carrinho cheio até em cima, você consegue?" | vender um carrinho cheio |
| Dona Cida | "O chão está escorregando." | limpar o corredor marcado |
| Léo | "Aposto que você não tira aquele piano!" | arrancar o objeto marcado |

4. Os tomates usam a esfera vermelha do `crate-tomato` como peça solta, feita por código com a cor da paleta. Sem modelo novo.

**Pronto quando:** os 5 foram cumpridos pelo robô, e a feira cheia fica no limite de tempo por quadro.

---

### Tópico 191 — O parque sujo

**Depende de:** 190.

**Alterar:** `src/config/{regions,areas,targets}.ts`, `src/render/{sludge-view,layout-view}.ts`

**Como fazer:**

| Área | Lixo principal | Segundo |
|---|---|---|
| Noroeste | folhas | lama |
| Norte | lama | folhas |
| Nordeste | madeira | folhas |
| Sudoeste | garrafas | sacolas |
| Sul, deck | pneus | madeira |
| Sudeste | folhas | metal |

1. Limpar grama: o lodo sai e a grama aparece **amassada e amarelada**. Em 4 s ela levanta e fica verde. Só cor e um leve balanço no material, sem mato de verdade.
2. O parque começa **sem nenhuma árvore no gramado**, só as da calçada. É o contraste do 192.
3. Coreto, mesas e brinquedos já estão no mapa, com lama por cima, como os montes.
4. O lodo daqui é esverdeado.

**Pronto quando:** a passada na grama ficou diferente da passada no piso, e agrada em vídeo.

---

### Tópico 192 — Plantar

**O gesto:** segurar E num canteiro limpo e ver a árvore crescer inteira.

**Depende de:** 191.

**Alterar:** `src/sim/repairs.ts`, `src/config/{regions,feel,sounds}.ts`, `src/render/{layout-view,area-revival}.ts`

**Como fazer:**
1. Lugares prontos em `region-park.json`: 10 árvores e 8 canteiros. São consertos, com as regras do 164. Antes de plantar, um montinho de terra (`kit/floor-dirt` em tamanho pequeno ou um círculo na cor da terra).
2. **A muda não custa dinheiro: custa folha.** Folhas e lama vendidas no parque viram adubo, com um contador ao lado do dinheiro. Só aparece no parque.
3. Segurar 1 s: a pá crava, a muda aparece.
4. A árvore cresce em 2 s: tronco primeiro, copa depois, passa um pouco do tamanho e volta. Folhinhas caem.
5. Em volta da árvore, 4 m de grama ficam mais verdes, com flores.
6. **Regar vale mais:** jato da mangueira na muda, em até 60 s, faz a árvore 15% maior e paga um prêmio.
7. As 18 plantadas: passarinhos, borboletas (até 12 pontos coloridos) e a luz do parque fica mais quente.

**Pronto quando:** foto do parque com 0, 6 e 18, e o crescimento em sequência de 8 fotos.

---

### Tópico 193 — Brinquedos

**Depende de:** 192.

**Alterar:** `src/sim/interactions.ts`, `src/render/{layout-view,camera-rig}.ts`, `src/config/{interactions,feel}.ts`

**Como fazer:**

| Brinquedo | Com E |
|---|---|
| Escorregador | sobe em 1 s e desce em 1,2 s, saindo com impulso |
| Balanço (o lugar vazio do mapa) | montar primeiro, depois balançar, como no 165 |
| Gangorra | senta; se o Léo estiver perto, ele vai do outro lado |
| Coreto | subir acende as luzes e toca a música tema baixinho |

1. Tudo sai com qualquer tecla de andar. O balanço da câmera respeita a opção de movimento.
2. Usar os 4 dá uma conquista.
3. Com o parque a 50%, crianças (`kid`) usam os brinquedos.

**Pronto quando:** os 4 foram vistos, sem a câmera atravessar nada.

---

### Tópico 194 — Gente e chamados do parque

**Depende de:** 193.

**Alterar:** `src/config/{residents,requests,regions}.ts`, `src/locales/pt-BR.ts`

**Como fazer:**

| Quem | Fala | Meta |
|---|---|---|
| Dona Cida | "Sinto falta de uma sombra aqui." | plantar uma árvore perto dela |
| Seu Jorge | "Quer jogar xadrez? A mesa está imunda." | lavar a mesa |
| Léo | "O escorregador tá grudando!" | lavar o escorregador e descer |
| Seu Manoel | "Vamos fazer um piquenique?" | limpar as duas mesas |
| Caramelo | late olhando para um monte | desmontar; tem um osso, e ele fica com ele na boca |

1. Fora dos chamados: gente senta nas mesas e no coreto, joga xadrez, corre.

**Pronto quando:** os 5 foram cumpridos e o parque cheio fica no limite de tempo por quadro.

---

### Tópico 195 — Níveis 11 a 20

**O que existe hoje:** as ferramentas param no 10. Com três regiões, a pessoa chega ao máximo cedo.

**Depende de:** 194.

**Alterar:** `src/config/{tools,upgrades,floor-tools}.ts`, `src/sim/{stats,upgrades}.ts`, `src/ui/components/upgrade-card-model.ts`

**Como fazer:**
1. Abrir a feira libera os níveis 11 a 15. Abrir o parque, 16 a 20. Antes disso, a barraca mostra "Abra a rua da feira".
2. Todo nível muda pelo menos 8% no que é dele. O 15 e o 20 **mudam o uso**:

| Ferramenta | Nível 15 | Nível 20 |
|---|---|---|
| Escovão | espuma: a faixa limpa cresce sozinha 30 cm | limpa também correndo, sem perder força |
| Rastelo | junta o que estiver a 3 m | solta e o monte inteiro vem |
| Pegador | recolhe o que está atrás também | mirar num monte de garrafas o esvazia sozinho |
| Pá | pá cheia dá para arremessar longe | crava e abre o monte ao meio |
| Gancho | arrasta 4 peças | puxa dois objetos grandes juntos |
| Mangueira | lava monte e chão ao mesmo tempo | o jato limpa lodo como o Escovão |
| Machado | 2 batidas | uma |
| Marreta | a batida abala os montes vizinhos | rachadura corre 4 m no chão |

3. Força, Velocidade e Mochila ganham 5 níveis por região. Velocidade tem teto: a corrida não passa de 9 m/s.
4. A cor do cabo muda no 15 e no 20, com a paleta. Sem modelo novo.

**Pronto quando:** os 16 marcos foram vistos, e o robô no nível 20 não termina uma área em menos de 3 minutos.

---

### Tópico 196 — O final de verdade

**Depende de:** 195.

**Alterar:** `src/ui/screens/ending.ts`, `src/app/flow.ts`, `src/sim/{progress,regions}.ts`, `src/render/ambient-life.ts`, `src/locales/pt-BR.ts`

**Como fazer:**
1. O bueiro da praça continua especial: faixa "PRAÇA LIMPA!" e o antes e depois, **sem encerrar o jogo**.
2. Cada região limpa tem a própria faixa e a própria foto de antes e depois.
3. **O final:** as três limpas. Todos os moradores se juntam na praça, com bandeirinhas, música e as lojas acesas. Dona Cida agradece em uma frase. Vem a tela final, com os números do jogo inteiro.
4. Quem também consertou, reabriu, montou e plantou tudo ganha **"Cidade 100%"**, um troféu na prateleira e fogos por 10 s.
5. Depois, dá para continuar andando na cidade limpa.
6. Na tela final: tempo, lodo, lixo, chamados, moedas, raros. Três fotos de antes e depois.

**Pronto quando:** os dois finais foram vistos em sequência de fotos.

---

### Tópico 197 — Ritmo e preços do jogo inteiro

**Depende de:** 196.

**Alterar:** `src/config/*`, `tests/bot/*`, `docs/jogo.md`
**Criar:** `docs/progresso/relatorios/ritmo-lote-10.md`

**Como fazer:**

| Meta | Valor |
|---|---|
| Três regiões, só limpando | 4h a 5h |
| Tudo 100% | 5h a 6h30 |
| Feira abre | entre 1h10 e 1h40 |
| Parque abre | entre 2h30 e 3h15 |
| Maior tempo sem nada novo | até 7 minutos |
| Maior espera entre compras | até 7 minutos |
| Tempo limpando | 35 a 45% |
| Tempo indo e voltando | até 12%, com o carrinho |

1. Quatro jeitos de jogar no robô: uma região de cada vez, alternando, faz tudo, só limpa.
2. **Não alongar deixando lento.** Se faltar tempo, sobra jogo: não encher de preço.
3. O começo da feira não pode ser fácil nem travado com ferramentas no nível 6 a 8.

**Pronto quando:** as metas batem em 20 sementes, ou o que faltou está escrito com o motivo.

---

### Tópico 198 — Som, desempenho e horas seguidas

**Depende de:** 197.

**Alterar:** `src/audio/*`, `src/config/{sounds,quality}.ts`, `docs/sons-que-faltam.md`

**Como fazer:**
1. Cada região tem o próprio ambiente: feira com conversa e louça; parque com passarinho e vento. Usar o que existe; anotar o que falta com nome, duração e quando toca.
2. `make medir` nas 3 regiões, nos 3 níveis, sujas e cheias de gente. Escrever a tabela.
3. Quatro horas do robô, trocando de região a cada 10 minutos, sem vazamento.
4. Abrir o jogo direto no parque não demora mais que abrir na praça.
5. Tamanho final do pacote do jogo, e o que mais pesa.

**Pronto quando:** as 3 regiões ficam a até 5% da praça do 181.

---

### Tópico 199 — Partida antiga, controle, ajuda e conquistas

**Depende de:** 198.

**Alterar:** `src/platform/{migrations,save-schema}.ts`, `src/config/{achievements,gamepad}.ts`, `src/ui/screens/{help,settings}.ts`, `src/locales/pt-BR.ts`, `docs/{jogo,tecnico}.md`, `README.md`

**Como fazer:**
1. As partidas guardadas dos lotes 7, 8 e 9 abrem, continuam e terminam.
2. Salvar e abrir no meio: empurrando o carrinho cheio, plantando, dentro da troca de região.
3. Controle: o carrinho, os brinquedos e o mapa da cidade funcionam inteiros nele.
4. Como jogar: uma página da feira e uma do parque, que só aparecem depois de abrir.
5. Conquistas novas: abrir cada região, 8 barracas, 18 plantas, 4 brinquedos, carrinho cheio, cidade limpa, Cidade 100%. As antigas continuam.
6. Reescrever `docs/jogo.md` com o jogo como ele é hoje. Listar e apagar o que ficou sem uso.

**Pronto quando:** tudo acima foi conferido com arquivo de verdade.

---

### Tópico 200 — Tudo pronto para o dono jogar

**Depende de:** 199.

**Alterar:** `docs/progresso/relatorios/TESTE-FINAL.md`

**Como fazer:**
1. O robô joga do começo ao Cidade 100%, com uma foto a cada 5 minutos. Olhar todas e consertar o que estiver estranho.
2. Gerar a versão instalável para Linux e conferir que abre, salva e fecha. **Não abrir na tela do dono:** conferir sem janela e deixar o arquivo pronto.
3. Guardar 4 partidas prontas, com atalho no menu de desenvolvimento: começo, praça na metade, feira recém-aberta, parque recém-aberto.
4. Reescrever o `TESTE-FINAL.md` num roteiro de até uma página: o que jogar, em que ordem, e as perguntas abaixo, com espaço para nota.
   - Em que minuto você cansou, e do quê?
   - Nota de 0 a 10: cada ferramenta, vender, a barraca, consertar, reabrir loja, chamados, carrinho, montar barraca, plantar.
   - O que você ia tirar? O que queria mais?
   - Travou? Onde, e fazendo o quê?
5. Juntar as `DECISOES.md` numa lista curta, com o que o dono pode querer trocar.
6. Tag `pronto-para-jogar`. **Aqui sim: pare e me chame.**

**Pronto quando:** o dono abre o jogo, lê uma página e começa.

## Fora deste lote

- Mais regiões. O formato em tabela permite, depois do teste.
- Outra pessoa jogando junto.
- Página na Steam, Android e tradução.
