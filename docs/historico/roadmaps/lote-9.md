# Roadmap — Lote 9: A praça volta a viver

> O histórico concluído vive em `docs/progresso/`. O lote 8 vai para `docs/roadmaps/lote-8.md`.
> Spec: [docs/jogo.md](../../referencia/jogo.md), [docs/tecnico.md](../../referencia/tecnico.md) · regras: [CLAUDE.md](../../../CLAUDE.md) · design: [art/design/LEIA-PRACA.md](../../../art/design/LEIA-PRACA.md) · modelos: [docs/importados/modelos-lotes-9-e-10.md](../importados/modelos-lotes-9-e-10.md)

**Tópicos:** 161–180, no `PROGRESSO_ROADMAP_9.md`.

**Meta do lote:** o "mais um nível de coisa" que o dono pediu. Até aqui a pessoa limpa, vende e melhora. Agora ela também **conserta, reabre lojas e atende os moradores**, e vê a praça encher de gente.

**O dono só joga quando os lotes 8, 9 e 10 estiverem prontos.** Não há portão aqui. Leia "Modo direto".

## O ciclo novo

```
limpar → vender → melhorar a ferramenta
   ↓         ↘
limpou em volta → consertar o que quebrou → morador aparece → chamado → prêmio
   ↓
limpou a área → reabrir a loja → vantagem nova e um dinheirinho sempre
```

## Modo direto

1. Um tópico por vez, na ordem, **sem parar entre eles**. Um commit por tópico, com o número no texto.
2. Confira tudo sozinho: robô, foto sem janela, `make check` e `make medir`. O que só dá para saber jogando vai para `docs/progresso/relatorios/TESTE-FINAL.md`, com o que olhar e onde.
3. "Concluído" exige ter visto funcionando em foto ou pelo robô. Sem isso, "Feito, falta ver", e segue.
4. Dúvida pequena: escolha o mais simples, anote em `docs/progresso/relatorios/DECISOES.md` e siga.
5. **Pare e me chame só se:** a partida antiga deixar de abrir; `make check` não passar depois de 3 tentativas; o tempo por quadro piorar mais de 10% sem jeito de recuperar; faltar arquivo do pacote; ou algo pedir para apagar trabalho meu.

## Regras do lote

1. **Mude o que já existe.** Os nomes em "Alterar" vêm dos lotes anteriores. Se mudou, use o atual e anote.
2. **A foto manda na interface.** Compare com `make comparar`. As fotos deste lote chegam em outro zip, em `art/design/`. Se ainda não chegaram quando o tópico pedir "Ver", monte com as peças prontas dos lotes 7 e 8 e deixe "Feito, falta ver". Medida do design vira `calc(N * var(--u))`.
3. Texto em `src/locales/pt-BR.ts`. Número em `src/config/`.
4. Conserto, loja, chamado e morador são **linhas de tabela**. O lote 10 põe mais, sem código novo.
5. Nada disso é obrigatório para terminar a limpeza. Quem só quer limpar, limpa.
6. Nenhum chamado falha, nenhum morador reclama, nada tem prazo que tire dinheiro.
7. **Um aviso por vez na tela.** Chamado, conserto, loja, raro e conquista entram na mesma fila.
8. **Desempenho igual ao do lote 8.** Medir no fim do 166, 170 e 176, nos 3 níveis.
9. Não abra janela na tela do dono. Não mexa em driver nem no sistema. Sem biblioteca nova.
10. Ao terminar cada um: `make check`, checklist, `make progresso`, registro e `make progresso-check`.

## O que cada área ganha

Uma loja e um conserto por área. Os 8 consertos usam as peças `-broken` do pacote.

| Área | Conserto | Loja | Vantagem, para sempre |
|---|---|---|---|
| 1 Sul, folhas | banco | **Padaria** | andar e correr 10% mais rápido |
| 2 Sudoeste, sacolas | mesa de café | **Mercado** | mochila 15% maior |
| 3 Sudeste, garrafas | carrinho de pipoca | **Sorveteria** | "Sem parar" espera 0,8 s a mais antes de cair |
| 4 Oeste, lama | canteiro | **Floricultura** | consertos 15% mais baratos |
| 5 Leste, madeira | balanço | **Livraria** | os raros que faltam aparecem no mapa, por área |
| 6 Nordeste, pneus | ponto de ônibus | **Barbearia** | chamados pagam 25% a mais |
| 7 Noroeste, metal | poste | **Farmácia** | Força 10% maior |
| 8 Norte, concreto | fonte | **Bar do Zé** | carga cheia paga 20% a mais, no lugar de 10% |

Os modelos são `shop-bakery`, `-market`, `-icecream`, `-florist`, `-bookstore`, `-barber`, `-pharmacy` e `-bar`.

## Índice

| # | Tópico | Tipo |
|---|---|---|
| | **A. Base** | |
| 161 | Fechar o lote 8 e guardar o ponto de volta | conferir |
| 162 | Consertos, lojas e chamados nas regras | criar |
| 163 | A praça começa quebrada e fechada | trocar |
| | **B. Consertar** | |
| 164 | Consertar com E | criar |
| 165 | Os 8 consertos em uso | criar |
| | **C. Reabrir** | |
| 166 | Abrir a porta com o pé de cabra | criar |
| 167 | A loja aberta | criar |
| 168 | Vantagens e aluguel | criar |
| | **D. Gente** | |
| 169 | Moradores de pé e andando | criar |
| 170 | A praça enche aos poucos | criar |
| 171 | Cachorro Caramelo e o gato | criar |
| | **E. Chamados** | |
| 172 | Pedir, aceitar e entregar | criar |
| 173 | Os 10 chamados | criar |
| 174 | O cartão e a seta | criar |
| | **F. Juntar** | |
| 175 | Mapa e progresso | trocar |
| 176 | Som e festa | melhorar |
| 177 | Os primeiros 15 minutos | ajustar |
| 178 | Ritmo e preços | ajustar |
| 179 | Partida antiga, controle, ajuda e conquistas | corrigir |
| 180 | Jogar com o robô e fechar | conferir |

## Checklist

- [ ] **161. Fechar o lote 8 e guardar o ponto de volta**
- [ ] **162. Consertos, lojas e chamados nas regras**
- [ ] **163. A praça começa quebrada e fechada**
- [ ] **164. Consertar com E**
- [ ] **165. Os 8 consertos em uso**
- [ ] **166. Abrir a porta com o pé de cabra**
- [ ] **167. A loja aberta**
- [ ] **168. Vantagens e aluguel**
- [ ] **169. Moradores de pé e andando**
- [ ] **170. A praça enche aos poucos**
- [ ] **171. Cachorro Caramelo e o gato**
- [ ] **172. Pedir, aceitar e entregar**
- [ ] **173. Os 10 chamados**
- [ ] **174. O cartão e a seta**
- [ ] **175. Mapa e progresso**
- [ ] **176. Som e festa**
- [ ] **177. Os primeiros 15 minutos**
- [ ] **178. Ritmo e preços**
- [ ] **179. Partida antiga, controle, ajuda e conquistas**
- [ ] **180. Jogar com o robô e fechar**

## Detalhamento

### Tópico 161 — Fechar o lote 8 e guardar o ponto de volta

**Por que importa:** este lote apoia tudo em ferramenta, barraca e E. Se algo ali está torto, aqui fica pior.

**Depende de:** lote 8 até o 159, e o 160 fechado no modo direto.

**Criar:** `docs/progresso/relatorios/{TESTE-FINAL,DECISOES}.md`, se ainda não existirem

**Como fazer:**
1. Listar o que ficou em "Feito, falta ver" no lote 8. O que der para ver por foto ou robô, ver agora.
2. Conferir que machado, marreta, montes e lixos novos do `modelos-lote-8.zip` estão encaixados, e os 40 dos lotes 9 e 10 estão registrados e fora do carregamento.
3. Rodar o robô do começo ao fim e guardar o tempo e os quadros como número de partida.
4. Criar a tag `antes-do-lote-9`.

**Pronto quando:** o robô termina a partida e os números estão escritos.

---

### Tópico 162 — Consertos, lojas e chamados nas regras

**O que existe hoje:** áreas, alvos, ferramentas e melhorias. Nada sabe o que é uma loja.

**Por que importa:** é a base do lote. Sem desenho nem tela ainda.

**Depende de:** 161.

**Criar:** `src/config/{repairs,shops,requests,residents}.ts`, `src/sim/{repairs,shops,requests}.ts`
**Alterar:** `src/sim/{state,step,actions,interactions,stats,snapshot}.ts`, `src/platform/save-schema.ts`

**Como fazer:**
1. Uma tabela para cada coisa:

| Tabela | Campos |
|---|---|
| `repairs` | id, área, modelo quebrado, modelo inteiro, posição, preço, raio a limpar |
| `shops` | id, área, modelo, posição, giro, preço, vantagem, aluguel por minuto |
| `requests` | id, quem pede, texto, condição para aparecer, meta, prêmio |
| `residents` | id, modelo, altura, quando chega, onde fica |

2. Estados de um conserto: `sujo` (falta limpar em volta), `pronto` (dá para pagar) e `feito`.
3. Estados de uma loja: `fechada`, `liberada` (área limpa) e `aberta`.
4. Um chamado por vez: `nenhum`, `oferecido`, `aceito` ou `cumprido`.
5. A vantagem entra em `stats.ts` como multiplicador, junto com as melhorias. Um lugar só calcula o valor final.
6. Tudo vai para o arquivo da partida, com valor padrão para partida antiga.

**Pronto quando:** o robô conserta, reabre e cumpre um chamado só pelas regras, sem tela.

---

### Tópico 163 — A praça começa quebrada e fechada

**O que existe hoje:** bancos, postes e fachadas inteiros desde o começo.

**Por que importa:** só tem graça consertar o que a pessoa viu quebrado.

**Depende de:** 162.

**Alterar:** `src/config/layouts/plaza-base.json` ou `art/layout.py`, `src/config/models.ts`, `src/render/{layout-view,scene}.ts`, `art/bake.py`

**Como fazer:**
1. Pôr os 8 consertos perto do ralo da área de cada um, a pelo menos 3 m dele. Banco, mesa, carrinho, canteiro, ponto e poste já estão no mapa: troque **um** de cada pela versão `-broken`. Fonte e balanço são novos no mapa.
2. O poste quebrado é um só. Os outros continuam, apagados até a área ficar limpa, como hoje.
3. **Lojas:** escolher a fachada `building-shop-*` mais perto de cada área. A área 1 usa a mais perto da caçamba. Em todas as 8, pôr `kit/shop-closed` na mesma posição e no mesmo giro.
4. As outras fachadas de loja ficam como estão, sem porta de aço: são só cenário.
5. O que muda durante a partida (8 consertos e 8 lojas) **sai dos blocos juntados** e vira peça solta. O resto continua junto.
6. Refazer a luz gravada. A sombra embaixo da peça quebrada serve para a inteira.
7. O mapa de colisão tem de aceitar a troca. O lodo embaixo da peça conta como inalcançável nos dois estados.

**Pronto quando:** foto do alto com as 16 coisas marcadas, e `make medir` com no máximo 24 chamadas de desenho a mais.

---

### Tópico 164 — Consertar com E

**Ver:** `Consertar`, `PracaPecas`

**Depende de:** 163.

**Alterar:** `src/sim/interactions.ts`, `src/config/{interactions,feel,sounds}.ts`, `src/render/{impacts,targets-view}.ts`, `src/ui/hud/{target-label,crosshair}.ts`

**Como fazer:**

| Situação | O que aparece ao chegar a 2,5 m |
|---|---|
| Falta limpar em volta | "Limpe em volta" e a porcentagem |
| Limpo, sem dinheiro | "Consertar o banco" e "Falta $120" |
| Pode | "Segure para consertar", tecla E e o preço em amarelo |

1. Raio a limpar: 2,5 m. Vale lodo e monte.
2. Segurar 1,2 s. O anel enche, com três marteladas.
3. O dinheiro sai **no fim**. Soltou antes, nada acontece.
4. A troca: a peça quebrada treme, encolhe até 0,9 e some numa nuvem de pó; a inteira nasce de 0,8 até 1,05 e assenta em 1. Tudo em 0,5 s.
5. Um pedaço do dinheiro volta como caixinha: 10%, com "Valeu!" de um morador, se houver um a menos de 12 m.
6. Os pedaços caídos ao lado somem junto com a peça.

**Não entra aqui:** o uso da peça consertada.

**Pronto quando:** os 8 consertos foram vistos trocando, em sequência de 6 fotos cada um.

---

### Tópico 165 — Os 8 consertos em uso

**Por que importa:** conserto que só muda a foto cansa no terceiro.

**Depende de:** 164.

**Alterar:** `src/render/{layout-view,lights,water,ambient-life}.ts`, `src/sim/interactions.ts`, `src/config/repairs.ts`

**Como fazer:**

| Conserto | O que ganha vida |
|---|---|
| Banco | morador senta. A pessoa também: E senta, qualquer tecla levanta |
| Mesa de café | dois moradores tomam café |
| Carrinho de pipoca | pipoca pulando e cheiro no ar, com poucas peças |
| Canteiro | a árvore cresce em 1,5 s |
| Balanço | E balança. A câmera vai e volta de leve, e o tremor respeita a opção |
| Ponto de ônibus | gente esperando. A cada 4 min passa um carro, com o modelo que já existe |
| Poste | acende. Os da área dele ficam mais fortes |
| Fonte | jato de água no alto, com o som. É a maior mudança da praça |

1. Sentar e balançar não travam nada: a partida continua, e apertar andar sai.
2. A água da fonte é uma malha girando com o material da água, mais até 24 gotas. Nada de partícula nova.

**Pronto quando:** cada um tem um vídeo de 3 s em `docs/progresso/relatorios/`, ou 6 fotos em sequência.

---

### Tópico 166 — Abrir a porta com o pé de cabra

**Ver:** `LojaReaberta`

**O gesto:** é o melhor momento do lote. A pessoa arranca as tábuas uma a uma, a porta sobe e a loja está lá.

**Depende de:** 165.

**Alterar:** `src/sim/{shops,interactions}.ts`, `src/render/{hand-tool,layout-view,impacts}.ts`, `src/config/{shops,tool-view,feel,sounds}.ts`
**Criar:** `src/render/shop-door.ts`

**Como fazer:**
1. Área limpa: a loja dela fica `liberada`. A seta da borda aponta para ela uma vez, em azul.
2. Perto da porta, "Segure para reabrir", E e o preço.
3. Pagou no primeiro toque. O pé de cabra (`tools/crowbar`) entra na mão sozinho e sai no fim. Não ocupa espaço na barra.
4. `kit/shop-closed` tem as partes `plank-1`, `plank-2`, `plank-3`, `poster`, `mud` e `shutter`. A cada 0,6 s segurando:
   - uma tábua solta com estalo, gira e cai no chão;
   - na terceira, o cartaz voa e a lama escorre para baixo do piso.
5. Depois, a porta sobe em 0,9 s: `shutter` diminui em altura a partir do topo, com barulho de aço, e bate no fim.
6. A fachada comum vira a loja de verdade **enquanto a porta ainda cobre a frente**. Ninguém vê a troca.
7. Soltou no meio: as tábuas que já saíram continuam fora. O pagamento não se repete.
8. As tábuas do chão somem em 6 s. A moldura da porta fica até o fim e sai junto.

**Pronto quando:** sequência de 10 fotos da padaria, sem piscar e sem buraco na parede. Medir o quadro da troca.

---

### Tópico 167 — A loja aberta

**Depende de:** 166.

**Alterar:** `src/render/{lights,ambient-life,layout-view}.ts`, `src/config/shops.ts`, `src/ui/hud/hud.ts`

**Como fazer:**
1. Luz quente na vitrine: um plano claro no vidro, sem luz nova na cena.
2. Faixa "PADARIA REABERTA!" com a vantagem embaixo, como em `LojaReaberta`. Uma por vez, na fila de avisos.
3. O chão até 3 m da porta ganha o brilho de limpo, e folhas de papel colorido caem por 3 s: até 60 pedaços, desenhados de uma vez.
4. Um morador fica na porta: padeiro na padaria; os outros três se revezam nas demais.
5. De longe, dá para contar as lojas abertas pela luz.

**Pronto quando:** foto da rua com 0, 4 e 8 lojas abertas, e a diferença salta aos olhos.

---

### Tópico 168 — Vantagens e aluguel

**Depende de:** 167.

**Alterar:** `src/sim/{stats,shops,selling,washing,step}.ts`, `src/config/shops.ts`, `src/ui/screens/shop.ts`, `src/ui/hud/money.ts`

**Como fazer:**
1. Ligar as 8 vantagens da tabela "O que cada área ganha".
2. **Aluguel:** cada loja aberta junta dinheiro, até 8 minutos. Quem passa a menos de 3 m da porta recebe na hora: moedas voam e aparece "+$180". Sem apertar nada.
3. Loja cheia mostra um saquinho de moedas em cima da porta, visível de longe.
4. As 8 juntas rendem de 8 a 12% do dinheiro da partida. É mimo, não o jogo.
5. Só junta com a partida aberta e sem pausa.
6. Na barraca, embaixo de "Você", uma linha com as vantagens ligadas e o ícone de cada loja.

**Pronto quando:** cada vantagem foi medida pelo robô, com e sem a loja.

---

### Tópico 169 — Moradores de pé e andando

**Depende de:** 168.

**Criar:** `src/render/residents-view.ts`, `src/sim/residents.ts`
**Alterar:** `src/config/{residents,quality}.ts`, `src/render/scene.ts`

**Como fazer:**
1. Quatro modelos em `models/people/`: `grandma`, `man`, `baker` e `kid`. As partes `head`, `arm-l`, `arm-r`, `leg-l` e `leg-r` giram no eixo X, no próprio encaixe.
2. Movimentos por conta, sem animação gravada:

| Movimento | Como |
|---|---|
| Andar | braços e pernas opostos, 28 graus, no ritmo do passo; o corpo sobe 2 cm |
| Parado | respira: 1% de altura, devagar |
| Acenar | `arm-r` a −150 graus, balançando 15 |
| Comemorar | dois braços para cima e pulinho |
| Olhar para a pessoa | cabeça gira até 50 graus, a menos de 5 m |
| Sentar | pernas a −85 graus e corpo mais baixo |

3. Caminhos: pontos na calçada e no que já está limpo. Reta entre pontos, com desvio simples. **Morador não pisa em lodo:** se o caminho sujou, ele para e espera.
4. Ninguém empurra ninguém: a pessoa atravessa morador, que dá um passo para o lado.
5. Até 8 moradores ao mesmo tempo no Alto, 6 no Normal, 4 no Leve. Todos do mesmo modelo saem numa chamada por parte.
6. Para não parecer cópia: tamanho de 95 a 105% e 3 tons de roupa por modelo.
7. A mais de 25 m, movimento a 10 vezes por segundo. Fora da câmera, só a posição anda.

**Pronto quando:** 8 moradores custam até 0,4 ms no Normal, e os 6 movimentos foram vistos em foto.

---

### Tópico 170 — A praça enche aos poucos

**Depende de:** 169.

**Alterar:** `src/config/residents.ts`, `src/render/{ambient-life,area-revival}.ts`, `src/sim/residents.ts`

**Como fazer:**

| Quando | Quem chega |
|---|---|
| Minuto 4 | Dona Cida (`grandma`), na calçada perto da barraca |
| Primeiro conserto | Seu Jorge (`man`) |
| Padaria aberta | o padeiro, Seu Manoel |
| Área 2 limpa | Léo (`kid`) |
| Cada loja depois | mais um passando |
| 8 lojas | todos os 8, com festa no 176 |

1. Chegam andando, do canto da rua. Ninguém aparece do nada.
2. Fazem alguma coisa: sentam no banco consertado, olham a fonte, conversam de dois em dois. Ficam de 20 a 40 s em cada lugar.
3. Ao ver a pessoa limpando perto, às vezes acenam. No máximo um aceno a cada 30 s.
4. Balão de fala só nos chamados. Fora deles, silêncio.

**Pronto quando:** fotos do mesmo lugar nos minutos 5, 30, 60 e no fim contam a história sozinhas.

---

### Tópico 171 — Cachorro Caramelo e o gato

**Depende de:** 170.

**Alterar:** `src/render/residents-view.ts`, `src/sim/{residents,rares}.ts`, `src/config/residents.ts`

**Como fazer:**
1. **Caramelo** (`people/dog`): some no começo. Um chamado pede para achá-lo (173). Depois segue a pessoa a 3 m, corre quando ela corre e senta quando ela para.
2. **Ele ajuda:** a até 10 m de um raro que ainda falta, para, late duas vezes e olha para o lugar. Uma vez a cada 40 s. Ajuda quem não acha os últimos.
3. E perto dele faz carinho: rabo rápido e coração. Não vale nada, e é o que todo mundo vai fazer.
4. **O gato** (`people/cat`) dorme em lugar limpo, muda a cada 5 minutos e foge se a pessoa corre. Carinho também vale.
5. Partes: `head`, `tail`, `leg-fl`, `leg-fr`, `leg-bl`, `leg-br`.
6. Opção no menu: "Cachorro acompanha", ligada.

**Pronto quando:** o Caramelo aponta um raro de verdade e não atravessa parede no caminho.

---

### Tópico 172 — Pedir, aceitar e entregar

**Ver:** `ChamadoFala`

**Depende de:** 171.

**Alterar:** `src/sim/{requests,interactions,step}.ts`, `src/config/requests.ts`, `src/ui/hud/hud.ts`
**Criar:** `src/ui/hud/request-card.ts`

**Como fazer:**
1. Quem quer pedir algo para, acena e ganha um **"!" amarelo** na cabeça, visível a 30 m.
2. A menos de 2,5 m, abre o cartão de fala à esquerda, sem cobrir quem fala: retrato, nome, uma frase, o prêmio e "Aceitar" com E. **A partida não para.** Ir embora é recusar, e o morador pede de novo depois.
3. Aceitou: o cartão some e entra o aviso pequeno do 174.
4. Cumpriu: o prêmio cai **na hora**, sem precisar voltar. O morador comemora, onde estiver.
5. Primeiro no minuto 5. Depois, um novo de 3 a 5 minutos depois de terminar o anterior.
6. Só oferece o que dá para fazer agora: a ferramenta já comprada e o lugar ainda sujo.
7. Não repete o mesmo tipo duas vezes seguidas.

**Pronto quando:** dá para ignorar todos os chamados sem perder nada, e aceitar o primeiro sem ler instrução.

---

### Tópico 173 — Os 10 chamados

**Depende de:** 172.

**Alterar:** `src/config/requests.ts`, `src/sim/requests.ts`, `src/locales/pt-BR.ts`

**Como fazer:**

| Quem | Fala | Meta |
|---|---|---|
| Dona Cida | "Não consigo chegar na padaria. Me ajuda com esse lodo?" | limpar 4 m em volta da porta |
| Dona Cida | "Perdi meu relógio por aqui!" | achar um brilho novo, com seta para o pedaço da praça |
| Seu Jorge | "Tem uma geladeira no meio do caminho." | arrancar o objeto grande marcado |
| Seu Jorge | "Tá sobrando pneu nessa praça." | recolher 25 do material da área |
| Seu Manoel | "Preciso da calçada brilhando até abrir!" | limpar o trecho marcado. Em até 90 s, prêmio em dobro |
| Seu Manoel | "Leva esse lixo todo, por favor?" | vender uma mochila cheia |
| Léo | "Minha bola caiu no monte!" | desmontar o monte marcado; a bola pula para fora |
| Léo | "Meu cachorro sumiu. O nome dele é Caramelo." | achar o Caramelo atrás de um monte. **Acontece uma vez**, depois da área 2 |
| Qualquer um | "Um banco aqui ia cair bem." | fazer um conserto liberado |
| Qualquer um | "Essa parede tá um nojo." | lavar 3 manchas com a mangueira |

1. Prêmio: o que a pessoa ganharia em 60 a 90 s jogando normal, medido nos últimos 5 minutos dela. Assim serve no começo e no fim.
2. O lugar marcado ganha um contorno pontilhado amarelo no chão. O alvo marcado ganha um contorno amarelo.
3. Se a pessoa cumprir sem querer enquanto o chamado está aceito, vale.
4. Tudo que o chamado marca já existia na praça. Só o relógio, a bola e o Caramelo são colocados na hora.

**Pronto quando:** o robô cumpriu os 10, e nenhum pede algo impossível em 200 sorteios.

---

### Tópico 174 — O cartão e a seta

**Ver:** `ChamadoAndando`, `PracaPecas` · CSS em `art/design/css/pecas-praca.css`

**Depende de:** 173.

**Alterar:** `src/ui/hud/{request-card,compass-arrow,hud}.ts`, `src/ui/styles/hud.css`, `src/config/hud.ts`

**Como fazer:**
1. Cartão em cima, à esquerda: retrato, a tarefa em até 5 palavras, a barra e o prêmio.
2. Seta amarela na borda quando o alvo está fora da tela. A vermelha da caçamba tem preferência: com a mochila cheia, a amarela espera.
3. Prazo de 90 s, quando existe: um anel em volta do retrato. Acabou, o anel some e o chamado continua, com o prêmio normal.
4. Cumpriu: o cartão fica verde, mostra "+$420" e sai em 2 s.
5. J esconde e mostra o cartão.

**Pronto quando:** nada se sobrepõe a 1280 × 720, em 80, 100 e 140%.

---

### Tópico 175 — Mapa e progresso

**Ver:** `Mapa` (a parte da praça; as outras regiões chegam no lote 10)

**Depende de:** 174.

**Alterar:** `src/ui/screens/{plaza-map,progress}.ts`, `src/ui/styles/*`, `src/locales/pt-BR.ts`

**Como fazer:**
1. O mapa mostra, além da sujeira: loja (fechada, liberada, aberta), conserto (falta ou feito), quem está pedindo algo e onde você está.
2. Embaixo, três contadores: limpeza, consertos de 8, lojas de 8.
3. Passar o mouse na loja mostra o que falta e a vantagem dela.
4. Com a Livraria aberta, cada área mostra "faltam 2 raros".
5. **Praça 100%** passa a ser limpeza, 8 consertos e 8 lojas. O final da limpeza continua no bueiro, como hoje.

**Pronto quando:** abrir o mapa responde "o que eu faço agora?".

---

### Tópico 176 — Som e festa

**Depende de:** 175.

**Alterar:** `src/audio/{audio-engine,sound-reactions}.ts`, `src/config/{sounds,revival}.ts`, `src/render/ambient-life.ts`

**Como fazer:**
1. Usar o que já existe em `public/audio/`. O que faltar entra em `docs/sons-que-faltam.md`, com nome, duração e quando toca, e usa o mais parecido por enquanto.

| Momento | Som |
|---|---|
| Consertar | três marteladas e um "pronto" |
| Tábua | estalo de madeira |
| Porta | aço subindo e batida |
| Loja aberta | sininho de porta e conversa baixa ao passar perto |
| Chamado | dois toques curtos; ao cumprir, os mesmos, subindo |
| Caramelo | latido curto |
| Fonte | água, em volta dela |

2. Conforme as lojas abrem, o ambiente troca de vazio para rua viva: passarinho, conversa, louça.
3. **Festa das 8 lojas:** bandeirinhas na rua, todos os moradores na fonte, papel colorido por 10 s e a faixa "A PRAÇA VOLTOU!". Uma vez só. Dá para continuar limpando durante a festa.
4. As bandeirinhas são triângulos desenhados de uma vez, com as cores da paleta. Ficam até o fim da partida.

**Pronto quando:** a festa roda sem quadro acima do limite do lote 6.

---

### Tópico 177 — Os primeiros 15 minutos

**Por que importa:** são eles que dizem se a pessoa fica. Tudo que é novo precisa aparecer aqui, um de cada vez.

**Depende de:** 176.

**Alterar:** `src/sim/hints.ts`, `src/config/{repairs,shops,requests,balance-goals}.ts`, `src/locales/pt-BR.ts`

**Como fazer:**

| Minuto | Acontece |
|---|---|
| 0 | faixa limpa na primeira passada |
| 1 | primeira venda com E |
| 3 | rastelo |
| 4 | Dona Cida chega |
| 5 | primeiro chamado, a menos de 15 m |
| 7 | primeiro conserto, o banco |
| 9 | gancho |
| 11 a 13 | área 1 limpa, padaria liberada |
| 13 a 15 | **padaria reaberta** |

1. Uma dica por novidade, com até 5 palavras, que some depois de feita.
2. Duas novidades nunca a menos de 60 s uma da outra. Se coincidir, a menor espera.
3. O primeiro conserto custa pouco de propósito.

**Pronto quando:** o robô passa por todos na ordem, em 20 sementes, com até 2 minutos de diferença.

---

### Tópico 178 — Ritmo e preços

**Depende de:** 177.

**Alterar:** `src/config/{repairs,shops,requests,upgrades,balance-goals}.ts`, `tests/bot/*`, `docs/jogo.md`
**Criar:** `docs/progresso/relatorios/ritmo-lote-9.md`

**Como fazer:**
1. O robô aprende a consertar, reabrir e atender. Três jeitos de jogar: faz tudo, só limpa, só melhora.
2. Metas:

| Meta | Valor |
|---|---|
| Praça completa, fazendo tudo | 2h30 a 3h15 |
| Praça só na limpeza | 2h a 2h45, como no lote 8 |
| Dinheiro gasto em consertos e lojas | 25 a 35% |
| Maior tempo sem nada novo | até 6 minutos |
| Tempo limpando | 35 a 45% |
| Chamados numa partida | 25 a 35 |
| Quem faz tudo, comparado a quem só limpa | nunca mais pobre depois da 3ª loja |

3. Preço da loja: de 4 a 6 minutos de ganho da área em que ela abre. Conserto: de 1 a 2 minutos.
4. **Não encarecer as ferramentas** para compensar.

**Pronto quando:** as metas batem em 20 sementes, ou o que faltou está escrito com o motivo.

---

### Tópico 179 — Partida antiga, controle, ajuda e conquistas

**Depende de:** 178.

**Alterar:** `src/platform/{migrations,save-schema}.ts`, `src/config/{achievements,gamepad}.ts`, `src/ui/screens/{help,settings}.ts`, `docs/{jogo,tecnico}.md`, `src/locales/pt-BR.ts`

**Como fazer:**
1. **Partida antiga:** área já limpa começa com a loja `liberada`, e consertos com `pronto`. Nada é dado de graça e nada some.
2. Salvar e abrir no meio: tábuas pela metade, chamado aceito, Caramelo seguindo, aluguel guardado.
3. Controle: X segura tudo que é E; direcional para baixo esconde o cartão.
4. Como jogar ganha uma página: Limpe em volta, Conserte, Reabra, Atenda.
5. Cinco conquistas novas: primeiro conserto, primeira loja, 8 lojas, achar o Caramelo, 20 chamados. As antigas continuam.
6. Listar e apagar o que ficou sem uso.

**Pronto quando:** as partidas guardadas dos lotes 7 e 8 abrem e terminam.

---

### Tópico 180 — Jogar com o robô e fechar

**Depende de:** 179.

**Criar:** `docs/progresso/relatorios/teste-lote-9.md`

**Como fazer:**
1. Partida inteira do robô, fazendo tudo, com foto a cada 5 minutos. Olhar as fotos uma por uma e listar o que está estranho. Consertar.
2. Duas horas seguidas sem vazamento de memória.
3. `make medir` nos 3 níveis, na praça cheia: 8 lojas, 8 moradores, fonte ligada.
4. `make comparar` com as telas do pacote.
5. Atualizar o `TESTE-FINAL.md` com tudo que só o dono pode dizer.
6. Commit, tag `lote-9` e **seguir direto para o lote 10**.

**Pronto quando:** a partida inteira roda sem erro e o relatório tem as fotos.

## Fora deste lote

- Rua da feira e parque: lote 10.
- Entrar nas lojas.
- Dar nome ou roupa ao jogador.
- Outra pessoa jogando junto.
- Página na Steam e Android.
