# Simulador de Gari: documento do jogo

23/12/2026 · Gabriel Cirqueira Barbosa

## Resumo e objetivo

Uma praça está alagada e coberta de lodo, com 10.000 lixos em cima. **O objetivo é limpar tudo e ver a praça voltar à vida.** Este documento descreve o jogo depois do lote 6; o jogo antigo, de um bueiro só, está na tag `praca-unica`.

- **Gênero:** jogo casual de evolução, em primeira pessoa
- **Duração:** cerca de 2 horas
- **Preço previsto:** US$ 3 a 5
- **Plataforma:** teste no navegador, versão final para PC na Steam e, depois, Android
- **Público:** quem gosta de jogos curtos de limpar, cavar e organizar
- **História:** nenhuma. O jogador entende tudo em 10 segundos

O jogo se apoia em três sensações: limpar o chão é gostoso, o contador e a praça mostram o progresso, e sempre há uma melhoria quase ao alcance.

## O jogo em uma frase

> **Segure o botão, ande e limpe a praça inteira.**

## Como se joga

O jogador repete um ciclo de quatro passos até o último lixo:

1. **Limpar:** segurando o botão e andando, a ferramenta de chão tira o lodo, as manchas e o lixo solto. Com a mira num monte, objeto grande ou ralo, o mesmo botão puxa.
2. **Carregar:** cada lixo ocupa um espaço na mochila. O lodo não ocupa.
3. **Vender:** passar perto de uma das duas caçambas vende sozinho.
4. **Melhorar:** E abre os cartões em qualquer lugar, e a banca também vende.

Não há tempo limite, energia nem como perder. O jogo salva sozinho.

**Área pronta** (lote 6): não sobra alvo, nenhum raro esperando e o lodo dela está limpo. Faltando menos de 3% do lodo, o resto sai sozinho.

### Controles

| Ação | Tecla |
|---|---|
| Andar | W A S D ou setas |
| Olhar e mirar | Mouse |
| Limpar, puxar, abrir | Botão esquerdo, segurando |
| Correr | Shift |
| Pular | Espaço |
| Agachar e deslizar | Ctrl ou C |
| Cartões, loja e coleção | E (1 a 4 compram) |
| Esconder a interface | H |
| Pausar | Esc |

Há também controle de videogame e, nas opções, "limpar sem segurar".

### O que aparece na tela

- **Contador grande:** "Sujeira restante", começando em 1.000.000 (o lodo vale 600.000 e cada um dos 10.000 lixos vale 40), e o placar "PRAÇA LIMPA %" no prédio do norte
- Dinheiro, mochila e a próxima melhoria com quanto falta
- Nome e porcentagem da área, ao entrar nela
- Uma dica por vez, e faixas a cada 25% limpo, área pronta e raro achado

### Final

Com as 8 áreas prontas, o tampão do bueiro do meio solta segurando o botão perto dele. A câmera sobe, a água vira um redemoinho, a praça seca e aparece o resultado, com o antes e depois.



## Áreas da praça

A praça baixa tem 8 áreas de 12 m, uma por material, com um ralo pequeno no centro de cada uma (o bueiro grande fica no meio). A ordem é livre e não há Força mínima: o que é mais grosso só demora mais. Além do lodo, cada área tem estes alvos:

| Tipo | O que é | Como sai | Onde o dinheiro entra |
|---|---|---|---|
| Solto | lixo no chão | a ferramenta de chão recolhe ao passar | mochila, paga na caçamba |
| Monte | pilha do material | dano por puxada, uma peça por resistência | mochila, paga na caçamba |
| Grande | geladeira, sofá, pneu de trator | segurar até arrancar | paga na hora |
| Mancha | lama, limo, óleo | a ferramenta de chão lava ao passar | paga na hora |
| Ralo | entupimento da área | desentupir, depois de limpar o resto | paga na hora |

A resistência e o valor são da peça de monte; cada tipo os multiplica (monte: resistência ×0,31; grande: ×0,75 e valor ×1,5; mancha: ×0,5 e ×1,2; ralo: ×1,5 e ×1). Os números ficam em `src/config/areas.ts`.

| # | Área | Resistência | Valor | Montes (peças) | Soltos | Grandes | Manchas | Ralo | Peças |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Folhas | 8 | 1 | 5 (117) | 10 | 1 × 9 | 2 × 6 | 2 | 150 |
| 2 | Sacolas | 16 | 2 | 6 (280) | 16 | 1 × 21 | 3 × 9 | 6 | 350 |
| 3 | Garrafas | 31 | 6 | 6 (560) | 31 | 2 × 21 | 4 × 14 | 11 | 700 |
| 4 | Lama | 59 | 14 | 7 (880) | 46 | 2 × 33 | 5 × 18 | 18 | 1.100 |
| 5 | Madeira | 116 | 31 | 8 (1.200) | 66 | 3 × 30 | 6 × 20 | 24 | 1.500 |
| 6 | Pneus | 227 | 77 | 8 (1.520) | 82 | 3 × 38 | 7 × 22 | 30 | 1.900 |
| 7 | Metal | 443 | 181 | 9 (1.680) | 92 | 3 × 42 | 8 × 21 | 34 | 2.100 |
| 8 | Concreto | 864 | 432 | 10 (1.760) | 93 | 4 × 33 | 9 × 20 | 35 | 2.200 |

"1 × 9" é um alvo de 9 peças. São 10.000 peças.

**Lodo:** cobre a praça numa grade de casas de uns 10 cm. Cada área tem sua grossura; passar de novo, ou ter mais Força, limpa mais. O que se limpa paga por área coberta.

**Área pronta:** não sobra alvo, nenhum raro esperando e o lodo dela está limpo. Faltando menos de 3% do lodo, o resto sai sozinho.

### A mira

- **Alcance:** 2,6 m, contados no chão a partir da pessoa. Só entram na escolha os alvos das casas de 4 m vizinhas.
- **Cone:** 12° em volta do olhar; os soltos, que são pequenos, têm 18°. A nota soma o ângulo e a distância, com vantagem para o alvo que já estava mirado, para a mira não pular entre dois.
- **Segurando o botão**, o alvo fica preso até acabar, sair do alcance ou a mira virar mais de 35°.
- **O que aparece:** o alvo mirado fica mais claro (só a cor da instância, sem contorno em tela cheia) e um rótulo curto diz o que dá para fazer: "Catar", "Segurar: tirar do monte", "Segurar: arrancar", "Segurar: lavar", "Segurar: desentupir", "Precisa de Força N" ou "Mochila cheia". A mira vira mão aberta quando dá para usar, e mochila vermelha quando está cheia.
- **Ritmo:** usar acontece no ritmo da melhoria de Velocidade, como o puxar antigo. Catar um solto é a exceção: não segue a Velocidade e vai até 4 vezes por segundo, e segurar o botão repete nesse ritmo.

### Tirar do monte

O monte cai em 4 levas, uma a cada quarto. No último quarto desaba: as peças que sobraram ficam soltas e se catam passando por cima.

- Segurar o botão tira peça por peça, no ritmo da Velocidade. O monte **balança** para o lado da puxada, **abaixa** aos poucos (a altura alcança o que falta em 0,2 s, sem degrau) e, nas últimas 5 peças, o balanço fica 2,5 vezes maior. A última peça **estoura**: um jato curto de partículas do material, um tranco na tela, e o chão fica limpo.
- Os efeitos saem do ponto mirado, não do centro do monte. No máximo 6 peças voam por puxada, mesmo com Força alta; o contador mostra a quantidade real.

### Limpar, puxar e abrir

- **Um botão só.** Segurando, a ferramenta de chão vai à frente e limpa: lodo, mancha e lixo solto. Quem faz andar a limpeza é a pessoa.
- **Mochila cheia:** o solto é empurrado para a frente, num rolo de até 12 peças; o lodo continua saindo e pagando.
- **Puxar e abrir:** com a mira firme (0,12 s) num monte, objeto grande ou ralo, o mesmo botão puxa; a ferramenta sai da mão. Acabou, volta a limpar.

### Arrancar objetos grandes

- Geladeira, sofá, fogão, pneu de trator e afins pedem **segurar o botão**. O progresso é o dano acumulado (um anel amarelo em volta da mira mostra quanto já cedeu); ele **treme**, vai **inclinando** até 12 graus para quem puxa e **solta** com um tranco.
- Clicar **lança o gancho**: ele voa até 6 m (mais a cada nível) em 0,3 s e prende; se errar, volta vazio. Recuando com o botão segurado a corda estica e a força é de 100%; parado, 40%.
- Soltando o botão, o gancho volta para a mão e o progresso fica.
- Ao soltar, o dinheiro entra **na hora** (valor 1,5 por peça) e o objeto voa em arco até o caminhão, em 1,2 s, terminando com um baque. Não usa a mochila, então ela cheia não atrapalha.
- Enquanto está preso, o objeto é obstáculo para a pessoa e para os soltos varridos. Ao soltar, o obstáculo some sem empurrar ninguém.

## Ferramentas e melhorias

Quatro melhorias, compradas em qualquer lugar (E abre os cartões, teclas 1 a 4) ou na banca.

| Melhoria | Níveis | Começa | Por nível | Preço inicial | Aumento |
|---|---|---|---|---|---|
| Tamanho | 9 | faixa de 0,55 m | +24% | $22 | ×2,72 |
| Força | 18 | dano 2 | +35% | $19 | ×2,05 |
| Velocidade | 8 | 1,6 puxada/s | +9% ao puxar, +4,5% ao andar | $38 | ×3,95 |
| Mochila | 10 | 28 peças | +25% | $45 | ×2,12 |

O efeito é composto: valor × (1 + bônus) elevado ao nível.

Tamanho troca a ferramenta de chão: escovinha, vassoura (1–2), esfregão (3–4), rodo largo (5–6), lavadora (7–8) e máquina gigante (9). A gigante vai de 2,8 a 3,2 m à frente, e a câmera sobe 10 cm com ela.

### Ferramentas de puxar

Nos montes, objetos grandes e ralos, a ferramenta muda conforme o nível de Força. Ela não é comprada à parte.

| Nível de Força | Ferramenta | Sensação |
|---|---|---|
| 0 | Mão | Lenta, uma peça exige várias puxadas |
| 4 | Pá | Primeiro salto visível |
| 8 | Gancho | Arranca peças em sequência |
| 12 | Mangueira | Jato que solta o lixo |
| 16 | Sucção industrial | Engole lixo sem parar |

## Ritmo e economia

A partida dura cerca de 1h30 no jogador automático, ainda sem teste com pessoas, que tendem a ser mais lentas. Os números medidos, as metas e o que ainda não bate estão em `progresso/relatorios/ritmo-lote-6.md`.

| Rota do robô | Duração | Tempo limpando | Maior espera sem comprar |
|---|---|---|---|
| Fácil primeiro | 1h28 | 37% | 5,9 min |
| Compra ao acaso | 1h31 | 37% | 5,8 min |
| Caras primeiro | 1h01 | 22% | 8,3 min |
| Sorteada | 1h18 | 28% | 7,6 min |

As metas de `make balance`: de 1h30 a 2h15, primeira compra em até 30 s, nenhuma espera maior que 6 min, limpar entre 40 e 60% do tempo e vender até 10%.

## Lixos raros e conquistas

Cada área esconde 3 objetos raros, 24 no total. A poucos metros de um escondido há um som e um brilho rápido. Eles vão para uma prateleira perto da loja, onde o jogador vê a coleção crescer.

| Área | Raros |
|---|---|
| 1. Folhas | Trevo de quatro folhas, ninho, pipa |
| 2. Sacolas | Carteira, guarda-chuva, chinelo |
| 3. Garrafas | Mensagem na garrafa, óculos, celular antigo |
| 4. Lama | Relógio, moeda antiga, pato de borracha |
| 5. Madeira | Violão, remo, cadeira de praia |
| 6. Pneus | Capacete, skate, bola de futebol |
| 7. Metal | Troféu, bicicleta, cofre |
| 8. Concreto | Anão de jardim, estátua, fóssil |

**Valor:** cada raro paga 1% do que as peças da área rendem.

### Conquistas

- Tirar 100, 1.000, 5.000 e 10.000 lixos
- Terminar cada uma das 8 áreas
- Usar a vassoura, o rodo largo, a lavadora e a máquina gigante
- Achar os 24 raros
- Chegar ao nível máximo de uma melhoria
- Terminar em menos de 2 horas

## Visual, som e modelos 3D

O visual é simples e colorido: formas com poucos polígonos, cores chapadas e luz de fim de tarde. No começo o lodo cobre tudo e a praça parece triste; conforme limpa, voltam as cores, as flores, a água das fontes, os bichos e as luzes.

Há três níveis de qualidade: Leve, Normal e Alto (e automático).

### Modelos

Os modelos 3D ficam em `public/models/` e `public/models-light/`; o cadastro é `src/config/models.ts`.

## O que fica de fora

Estes itens não entram na primeira versão vendida, para o jogo continuar pequeno:

- História, diálogos e personagens
- Funcionários e automação
- Veículos para dirigir
- Outros mapas
- Multiplayer
- Simulação real de água
- Versão para consoles

Se o jogo vender bem, um segundo mapa e o modo cooperativo são os primeiros candidatos.

## Primeira versão e teste

A primeira versão tem só as camadas 1 e 2: 500 lixos e cerca de 18 minutos de jogo, no navegador. Ela responde a uma pergunta: **puxar lixo e ver a água baixar dá vontade de continuar?**

### O que entra

- [ ] Praça com o bueiro e a água que desce
- [ ] Folhas e sacolas, com som e efeito de puxar
- [ ] Mochila, ponto de coleta e dinheiro
- [ ] Loja com as 5 melhorias
- [ ] Mão e pá
- [ ] Contador de lixos que faltam
- [ ] Salvamento automático

### Como decidir

O teste é com 5 a 10 pessoas que gostam desse tipo de jogo, sem explicar nada antes.

| Sinal | Continuar | Mudar |
|---|---|---|
| Terminam os 500 lixos | 7 em cada 10 ou mais | Menos da metade |
| Pedem para jogar mais | A maioria | Quase ninguém |
| Entendem o objetivo sozinhas | Todas | Alguém fica perdido |
| Vídeos curtos de 15 segundos | Pelo menos 1 em 10 passa muito da média do canal | Nenhum se destaca |

Os limites são um ponto de partida e podem ser ajustados.

### Depois do teste

1. Ajustar ritmo, sons e efeitos com base no que as pessoas fizeram.
2. Abrir a página na Steam e publicar vídeos curtos toda semana.
3. Fazer as outras 6 camadas, os raros e as conquistas.
4. Lançar uma demo grátis com as 2 primeiras camadas.
5. Lançar o jogo completo.

## Concorrentes e riscos

Já existem jogos de desentupir e secar lugares, então este precisa se destacar pela evolução rápida e pelo objetivo claro.

| Jogo | O que faz | Diferença deste jogo |
|---|---|---|
| [DrainSim](https://store.steampowered.com/app/2963800/DrainSim/) | Várias fases, água realista, US$ 14,99 | Um lugar só, mais curto e barato |
| [GLUGTOWN](https://itch.io/t/7380611/glugtown-unclog-the-drains-and-watch-a-flooded-town-drain-away-free-browser-demo) | Cidade com muitos bueiros, demo no navegador | Um bueiro gigante, com camadas |
| [Empty The Lake!](https://store.steampowered.com/app/5291460/Empty_The_Lake/) | Esvaziar um lago e achar o que há no fundo | Arrancar lixo, não bombear água |

| Risco | O que fazer |
|---|---|
| Ficar repetitivo depois de 1 hora | Material, som e ferramenta novos ao longo das camadas |
| Parecer cópia do GLUGTOWN | Mostrar o contador e o entupimento gigante em todo vídeo |
| Alguém copiar a ideia | Ter a página na Steam pronta antes de um vídeo estourar |
| Rejeição a conteúdo feito com IA | Declarar o uso na página e revisar tudo à mão |

## Decisões em aberto

- [x] Tecnologia: TypeScript + Three.js, sem engine
- [ ] Nome: **Simulador de Gari**. Falta consultar o INPI (existe um "Gari Simulator" no itch.io).
- [ ] Nome em inglês para a Steam
- [ ] Preço exato


## Decisão do teste da praça aberta (23/12/2026)

O dono jogou a praça aberta e decidiu **"muda"**: a praça aberta fica, e a aparência, o movimento e o começo do jogo são refeitos no lote 4 (`ROADMAP.md`, tópicos 61 a 80).


## A praça viva (lote 9)

- **Consertos (8):** cada área tem uma peça quebrada (banco, mesa de café, carrinho de pipoca, canteiro, balanço, ponto de ônibus, poste, fonte). Com a área em volta limpa (2,5 m), segurar **E** por 1,2 s conserta e cobra de $15 a $45.000. 10% do preço volta como caixinha, se há algum morador a até 12 m.
- **Lojas (8):** cada área libera uma loja fechada quando fica pronta. Segurar E diante da porta paga na primeira vez ($70 a $220.000), solta 3 tábuas (0,6 s cada) e levanta a porta em 0,9 s. Cada loja aberta dá uma vantagem (anda mais rápido, mochila maior, mais tempo sem parar, consertos mais baratos, mapa dos raros, pedidos pagam mais, mais Força, carga cheia paga mais) e rende aluguel por até 8 minutos, recebido ao passar a menos de 3 m da porta.
- **Moradores (4) e pedidos (10):** Dona Cida chega no minuto 4, Seu Jorge no primeiro conserto, Seu Manoel quando a padaria abre e Léo com a área 2 limpa. Cada um pede coisas (E perto de quem pede aceita). O prêmio sai de 75 segundos de ganho, no mínimo $25.
- **Partida salva:** versão 10; arquivo sem esses campos abre com tudo no começo.
- O que não está pronto desta parte (usos dos consertos, festa das 8 lojas, mapa, calibração de preços) está em `docs/progresso/PROGRESSO_ROADMAP_9.md`.

## A cidade inteira (lote 10)

Além da praça há duas regiões, abertas pelos portões da praça (o leste leva à feira e o oeste ao parque):

- **Feira:** abre com 4 áreas limpas na praça e $6.000. Tem 6 áreas, paga 1,5 vez o preço do material, e a pessoa pode usar o **carrinho de mão** (E perto do portão, puxa o que ela cata e cabe 4 mochilas). Tem 8 barracas para montar (fruta, peixe e pastel), cada uma com uma vantagem.
- **Parque:** abre com a feira limpa. Tem 6 áreas, paga 2 vezes o preço do material e nasce sem árvore: dá para plantar 10 árvores, 8 canteiros, o balanço, o escorregador e a gangorra.
- **Níveis:** abrir a feira libera os níveis 11 a 15 das ferramentas e abrir o parque libera 16 a 20; Força, Velocidade e Mochila ganham 5 níveis por região.
- **Final:** o bueiro da praça é o primeiro final e não encerra o jogo. O jogo só encerra com as três regiões limpas, com a faixa "Cidade limpa!". Se tudo também foi consertado, vira "Cidade 100%!". Depois dá para continuar andando.
- **Mapa da cidade:** a tecla M mostra as três regiões e leva a qualquer uma que esteja aberta.
- **Aluguel das barracas:** cada barraca montada na feira junta aluguel (até 8 minutos, 2% do preço por minuto) e paga a quem passa a 3 m dela.
- **Adubo:** no parque, folha e lama vendidas viram adubo (1 por peça) e a muda custa adubo (o preço em dólares dividido por 20), não dinheiro.
- **Regar:** a muda plantada no parque, regada com a mangueira em até 60 s, fica 15% maior e paga $120.
- **Brinquedos e banco:** com E no balanço, no escorregador, na gangorra e no coreto (já montados) a pessoa os usa; no banco consertado ela senta. A câmera faz um passeio curto em cada um. Usar os 4 brinquedos dá a conquista "Brincou de tudo".
- **Objetos grandes que guardam dinheiro:** a máquina de lanche, o fliperama, a mesa de sinuca, o piano e o barco soltam dinheiro ao sair; a caixa-d'água e a piscininha lavam em volta.
- **Marcos 15 e 20:** nesses níveis as ferramentas ganham 30% de força cada vez (o Pegador pega 4 e 6 peças).
- **Faixas e festa:** terminar a feira ou o parque mostra "Rua da feira limpa!" ou "Parque limpo!". No final, os moradores se juntam em volta da fonte e, no "Cidade 100%", aparece um troféu ao lado dela.

Preços e tempos dessas regiões são provisórios: o ritmo de verdade está em `docs/progresso/relatorios/ritmo-lote-10.md`.
