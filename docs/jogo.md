# 1 Bueiro, 10.000 Lixos: documento do jogo

23/12/2026 · Gabriel Cirqueira Barbosa

## Resumo e objetivo

Uma praça está alagada porque seu único bueiro está entupido com 10.000 lixos. **O objetivo é tirar todos e ver a água ir embora.**

- **Gênero:** jogo casual de evolução, em primeira pessoa
- **Duração:** cerca de 2 horas
- **Preço previsto:** US$ 3 a 5
- **Plataforma:** teste no navegador, versão final para PC na Steam e, depois, Android
- **Público:** quem gosta de jogos curtos de limpar, cavar e organizar
- **História:** nenhuma. O jogador entende tudo em 10 segundos

O jogo se apoia em três sensações: arrancar lixo é gostoso, a água baixando mostra o progresso, e sempre há uma melhoria quase ao alcance.

## O jogo em uma frase

> **Segure o botão, ande e limpe a praça inteira.**

| | Antes | Agora |
|---|---|---|
| Ação principal | catar peça por peça | passar a ferramenta no chão |
| Sujeira | lixo espalhado num lugar já bonito | lodo cobrindo tudo, com lixo em cima |
| Contador | "Faltam 10.000" | "Sujeira restante: 1.000.000" |
| Ações | 6, em 2 botões | 3, em 1 botão |
| Mochila cheia | para tudo | só para o lixo. O lodo continua |
| Vender | ir até a caçamba e apertar E | passar perto da caçamba |
| Melhorias | 6 | 4, e todas aparecem na tela |
| Áreas | travadas por Força | todas abertas. A mais grossa só demora mais |
| Desenho | pesado no Alto | leve em todos os níveis |

**Não muda:** a praça alagada, as 8 áreas, os 10.000 lixos, os montes, os raros, a água que baixa, o final no bueiro, os modelos, os sons, os ícones e o movimento.

> **O lote 5 está mudando o jogo para esta tabela**, um tópico por vez (`ROADMAP.md`). Até cada tópico entrar, vale o texto abaixo. Mudam: a ação principal (tópicos 86 e 89), a sujeira (84 e 85), o contador (87), a mochila e a venda (90), as melhorias (91), as áreas (93) e o desenho (82 e 83, já feitos em parte).

## Como se joga

O jogador repete um ciclo de quatro passos até o último lixo:

1. **Usar:** mira em um alvo da praça e clica ou segura para pegar, tirar ou arrancar o lixo (a regra da mira está em "Áreas da praça").
2. **Carregar:** cada lixo ocupa um espaço na mochila.
3. **Vender:** leva a mochila cheia ao ponto de coleta, na beira da praça.
4. **Melhorar:** gasta o dinheiro na loja, ao lado da coleta, e volta mais forte.

Não há tempo limite, energia nem como perder. O jogo salva sozinho.

### Controles

| Ação | Tecla |
|---|---|
| Andar | W A S D |
| Olhar e mirar | Mouse |
| Puxar lixo | Botão esquerdo, clicando ou segurando |
| Vender e abrir a loja | E |
| Pausar | Esc |

### O que aparece na tela

- **Contador grande:** “Sujeira restante”, começando em 1.000.000 (lodo vale 600.000 e cada um dos 10.000 lixos vale 40), e o placar “PRAÇA LIMPA %” no prédio do norte
- Dinheiro atual
- Mochila: quantos lixos e quantos cabem
- Próxima melhoria e quanto falta para comprar
- Camada atual e quanto dela já foi limpo

### Final

O último lixo é um bloco grande que tampa o cano. Quando ele sai, o resto da água desce num redemoinho, a praça seca por completo e aparece o tempo total do jogador.

## Cenário e camadas

Todo o jogo acontece em uma praça pequena, com o bueiro gigante no centro. O entupimento tem 8 camadas, cada uma mais dura e mais valiosa que a anterior.

| Camada | Lixo | Peças | Resistência | Valor por peça | O que a água revela |
|---|---|---|---|---|---|
| 1 | Folhas | 150 | 8 | $1 | Copa das plantas e topo do poste |
| 2 | Sacolas | 350 | 14 | $2 | Teto da banca de jornal |
| 3 | Garrafas | 700 | 26 | $5 | Teto do carro |
| 4 | Lama | 1.100 | 47 | $11 | Balcão da banca |
| 5 | Madeira | 1.500 | 84 | $23 | Encosto dos bancos e rodas do carro |
| 6 | Pneus | 1.900 | 151 | $52 | Bicicleta caída |
| 7 | Metal | 2.100 | 272 | $113 | Canteiros |
| 8 | Concreto | 2.200 | 490 | $249 | O piso da praça |

**Regra da resistência:** cada puxada causa dano igual à Força. Uma peça sai quando o dano chega à resistência dela, e o dano que sobra passa para a próxima.

**Regra da água:** cada camada baixa o nível em um oitavo, aos poucos, conforme as peças saem. Assim a primeira camada já mostra resultado, mesmo tendo só 150 peças.

O jogador anda por passarelas e pela borda da praça, que ficam sempre secas. A água é um plano que desce, sem simulação física.

## Áreas da praça (lote 3)

> Esta seção vale para o jogo novo da praça aberta (lote 3). As camadas acima descrevem o jogo de um ponto só, guardado na tag `praca-unica`, e saem à medida que o lote avança.

A praça baixa tem 8 áreas de 12 m, uma por material, com um ralo pequeno no centro de cada uma (o bueiro grande fica no meio da praça). A ordem de jogo é livre. Cada área tem 5 tipos de alvo:

| Tipo | O que é | Como sai | Onde o dinheiro entra |
|---|---|---|---|
| Solto | lixo no chão | um clique, sem dano, em qualquer área e com qualquer Força; sem a Força mínima paga como o das Folhas | mochila, paga na caçamba |
| Monte | pilha do material | dano por puxada, uma peça por resistência | mochila, paga na caçamba |
| Grande | geladeira, sofá, pneu de trator | segurar até arrancar | paga na hora |
| Sujeira | lama, limo, óleo | lavar com a mangueira | paga na hora |
| Ralo | entupimento da área | desentupir | paga na hora |

Os números por área. A Força mínima é o dano por puxada, abaixo do qual monte, objeto grande e ralo da área não se mexem. Solto e sujeira nunca travam: sem a Força, o solto paga como o das Folhas e a sujeira demora 3 vezes mais e também paga como a das Folhas; com a Força, pagam o valor cheio. A resistência e o valor são da peça de monte; cada tipo os multiplica (grande: resistência ×3 e valor ×1,5; sujeira: ×0,5 e ×1,2; ralo: ×1,5 e ×1).

| # | Área | Força mín. | Resistência | Valor | Montes | Soltos | Grandes | Sujeiras | Ralo | Peças | Alvos |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Folhas | 0 | 8 | 1 | 5 (120) | 7 | 1 × 9 | 2 × 6 | 2 | 150 | 16 |
| 2 | Sacolas | 0 | 14 | 2 | 6 (280) | 16 | 1 × 21 | 3 × 9 | 6 | 350 | 27 |
| 3 | Garrafas | 4 | 26 | 5 | 6 (560) | 31 | 2 × 21 | 4 × 14 | 11 | 700 | 44 |
| 4 | Lama | 8 | 47 | 11 | 7 (880) | 46 | 2 × 33 | 5 × 18 | 18 | 1.100 | 61 |
| 5 | Madeira | 14 | 84 | 23 | 8 (1.200) | 66 | 3 × 30 | 6 × 20 | 24 | 1.500 | 84 |
| 6 | Pneus | 25 | 151 | 52 | 8 (1.520) | 82 | 3 × 38 | 7 × 22 | 30 | 1.900 | 101 |
| 7 | Metal | 45 | 272 | 113 | 9 (1.680) | 92 | 3 × 42 | 8 × 21 | 34 | 2.100 | 113 |
| 8 | Concreto | 80 | 501 | 249 | 10 (1.760) | 93 | 4 × 33 | 9 × 20 | 35 | 2.200 | 117 |

Entre parênteses, as peças do conjunto de montes, divididas em partes iguais; "1 × 9" é um alvo de 9 peças. São 59 montes (8 de cada 10 lixos), 563 alvos e 10.000 peças. A sobra de dano de um alvo nunca passa para outro. As Forças mínimas são um ponto de partida: o tópico 57 as ajusta com o jogador automático.

### A mira

- **Alcance:** 2,6 m, contados no chão a partir da pessoa. Só entram na escolha os alvos das casas de 4 m vizinhas.
- **Cone:** 12° em volta do olhar; os soltos, que são pequenos, têm 18°. A nota soma o ângulo e a distância, com vantagem para o alvo que já estava mirado, para a mira não pular entre dois.
- **Segurando o botão**, o alvo fica preso até acabar, sair do alcance ou a mira virar mais de 35°.
- **O que aparece:** o alvo mirado fica mais claro (só a cor da instância, sem contorno em tela cheia) e um rótulo curto diz o que dá para fazer: "Catar", "Segurar: tirar do monte", "Segurar: arrancar", "Segurar: lavar", "Segurar: desentupir", "Precisa de Força N" ou "Mochila cheia". A mira vira mão aberta quando dá para usar, e mochila vermelha quando está cheia.
- **Ritmo:** usar acontece no ritmo da melhoria de Velocidade, como o puxar antigo. Catar um solto é a exceção: não segue a Velocidade e vai até 4 vezes por segundo, e segurar o botão repete nesse ritmo.

### Tirar do monte

- Segurar o botão tira peça por peça, no ritmo da Velocidade. O monte **balança** para o lado da puxada, **abaixa** aos poucos (a altura alcança o que falta em 0,2 s, sem degrau) e, nas últimas 5 peças, o balanço fica 2,5 vezes maior. A última peça **estoura**: um jato curto de partículas do material, um tranco na tela, e o chão fica limpo.
- Os efeitos saem do ponto mirado, não do centro do monte. No máximo 6 peças voam por puxada, mesmo com Força alta; o contador mostra a quantidade real.

### Catar e varrer

- **Catar:** um clique recolhe o solto mirado. Soltos juntos viram um **punhado**: com 6 ou mais a até 0,8 m do mirado, um clique recolhe todos os que couberem na mochila. Com a mochila cheia o clique só toca o som curto e o rótulo avisa.
- **Varrer:** segurando o botão direito e andando, os soltos de um leque de 1,4 m à frente (60° para cada lado) andam junto, a 90% do que a pessoa andou, e se juntam à frente dela, sem passar por ela. Soltou o botão, eles ficam. Respeitam obstáculos e o nível do piso (não sobem degrau nem saem da praça baixa), mas podem trocar de área; a conta continua na área de origem.

### Arrancar objetos grandes

- Geladeira, sofá, fogão, pneu de trator e afins pedem **segurar o botão**. O progresso é o dano acumulado (um anel amarelo em volta da mira mostra quanto já cedeu); cada terço muda o jeito: **treme**, **inclina** para quem puxa e **solta**.
- Soltando o botão, ele recua 15% do total por segundo, mas só até o último terço completo: quem parou não perde tudo.
- Ao soltar, o dinheiro entra **na hora** (valor 1,5 por peça) e o objeto voa em arco até o caminhão, em 1,2 s, terminando com um baque. Não usa a mochila, então ela cheia não atrapalha.
- Enquanto está preso, o objeto é obstáculo para a pessoa e para os soltos varridos. Ao soltar, o obstáculo some sem empurrar ninguém.

## Ferramentas e melhorias

São 5 melhorias e 60 níveis no total. Todas ficam disponíveis desde o início, e o jogador escolhe a ordem.

O efeito por nível é **composto**: cada nível multiplica o valor do anterior. Força no nível 2, por exemplo, é 2 × 1,35 × 1,35.

| Melhoria | Níveis | Começa em | Efeito por nível | Preço do 1º nível | Aumento do preço por nível |
|---|---|---|---|---|---|
| Força | 20 | 2 de dano | +35% | $16 | 1,84 vez |
| Velocidade | 10 | 1,6 puxada por segundo | +9% | $35 | 2,28 vezes |
| Mochila | 15 | 10 peças | +32% | $26 | 1,95 vez |
| Preço de venda | 10 | valor normal | +10% | $54 | 2,28 vezes |
| Botas | 5 | 14 segundos por viagem | −12% de tempo | $65 | 3,04 vezes |

### Ferramentas

A ferramenta muda de aparência e de som conforme o nível de Força. Ela não é comprada à parte.

| Nível de Força | Ferramenta | Sensação |
|---|---|---|
| 0 | Mão | Lenta, uma peça exige várias puxadas |
| 4 | Pá | Primeiro salto visível |
| 8 | Gancho | Arranca peças em sequência |
| 12 | Mangueira | Jato que solta o lixo |
| 16 | Sucção industrial | Engole lixo sem parar |

A última ferramenta chega no nível 16 porque, na simulação, quem compra bem termina o jogo com Força 17. Assim o jogador consegue usá-la antes do fim.

## Ritmo e economia

Um jogador que compra bem termina entre 1h40 e 1h58, conforme a rota (fácil primeiro, cara primeiro ou ao acaso). Quem compra sem pensar leva perto de 2h. Os números vêm de uma simulação de partidas, já com o dinheiro dos raros e ainda sem teste com pessoas, que tendem a ser mais lentas que o robô.

| Camada | Tempo na camada | Tempo total | Lixos por minuto |
|---|---|---|---|
| 1. Folhas | 7 min | 7 min | 22 |
| 2. Sacolas | 11 min | 18 min | 31 |
| 3. Garrafas | 14 min | 32 min | 50 |
| 4. Lama | 14 min | 46 min | 77 |
| 5. Madeira | 14 min | 1h00 | 109 |
| 6. Pneus | 14 min | 1h14 | 136 |
| 7. Metal | 14 min | 1h28 | 155 |
| 8. Concreto | 14 min | 1h41 | 161 |

### O que impede de zerar rápido

- **Resistência crescente:** cada camada é 1,8 vez mais dura que a anterior.
- **Dinheiro limitado:** só existem 10.000 peças, então não dá para repetir uma parte fácil e ficar forte demais.
- **Preços que sobem:** cada nível custa pelo menos 1,8 vez o anterior.

### O que garante a sensação de evolução

- A primeira melhoria sai com 1 min e 20 s.
- A espera entre compras nunca passa de 9 minutos (a compra "bem", em qualquer rota).
- As três rotas diferem até 20% no tempo total; Alcance e Botas são comprados ao menos até a metade; nenhuma atividade passa de 60% de um trecho de 10 minutos.
- O jogador faz 55 compras ao longo da partida.
- Na última meia hora ainda saem pelo menos 9 compras.

## Lixos raros e conquistas

Cada camada esconde 3 objetos raros, 24 no total. Eles brilham no meio do entupimento e vão para uma prateleira perto da loja, onde o jogador vê a coleção crescer.

| Camada | Raros |
|---|---|
| 1. Folhas | Trevo de quatro folhas, ninho, pipa |
| 2. Sacolas | Carteira, guarda-chuva, chinelo |
| 3. Garrafas | Mensagem na garrafa, óculos, celular antigo |
| 4. Lama | Relógio, moeda antiga, pato de borracha |
| 5. Madeira | Violão, remo, cadeira de praia |
| 6. Pneus | Capacete, skate, bola de futebol |
| 7. Metal | Troféu, bicicleta, cofre |
| 8. Concreto | Anão de jardim, estátua, fóssil |

**Valor:** cada raro paga 1% do que a camada inteira rende. É um bônus que se sente sem estragar o ritmo. A simulação já inclui esse dinheiro.

### Conquistas

- Tirar 100, 1.000, 5.000 e 10.000 lixos
- Terminar cada uma das 8 camadas
- Usar cada ferramenta
- Achar os 24 raros
- Chegar ao nível máximo de uma melhoria
- Terminar em menos de 2 horas

## Visual, som e modelos 3D

O visual é simples e colorido: formas com poucos polígonos, cores chapadas e luz de fim de tarde. No começo a água é escura e a praça parece triste. Conforme seca, as cores ficam mais vivas.

### O que cada puxada precisa ter

- Som próprio para cada material, com pequenas variações
- Peça que salta do entupimento e voa para a mochila
- Respingo de água e leve tremida na tela
- Número de dinheiro subindo na hora da venda
- Som mais grave e efeito maior quando uma camada termina

### Modelos

Os 84 modelos 3D estão prontos: bueiro e camadas, 25 lixos, 5 ferramentas, cenário, coleta, loja, prateleira e 24 raros. A lista completa está em [tecnico.md](tecnico.md#lista-de-modelos-3d).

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
- [ ] Nome final. “1 Bueiro, 10.000 Lixos” é provisório e falta checar se está livre
- [ ] Nome em inglês para a Steam
- [ ] Preço exato


## Decisão do teste da praça aberta (23/12/2026)

O dono jogou a praça aberta e decidiu **"muda"**: a praça aberta fica, e a aparência, o movimento e o começo do jogo são refeitos no lote 4 (`ROADMAP.md`, tópicos 61 a 80).
