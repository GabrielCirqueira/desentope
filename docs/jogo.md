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

## Como se joga

O jogador repete um ciclo de quatro passos até o último lixo:

1. **Puxar:** mira no entupimento e clica ou segura para arrancar lixo.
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

- **Contador grande:** “Faltam 9.999”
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

## Ferramentas e melhorias

São 5 melhorias e 60 níveis no total. Todas ficam disponíveis desde o início, e o jogador escolhe a ordem.

O efeito por nível é **composto**: cada nível multiplica o valor do anterior. Força no nível 2, por exemplo, é 2 × 1,35 × 1,35.

| Melhoria | Níveis | Começa em | Efeito por nível | Preço do 1º nível | Aumento do preço por nível |
|---|---|---|---|---|---|
| Força | 20 | 2 de dano | +35% | $16 | 1,9 vez |
| Velocidade | 10 | 1,6 puxada por segundo | +9% | $26 | 2,4 vezes |
| Mochila | 15 | 10 peças | +32% | $19 | 2,05 vezes |
| Preço de venda | 10 | valor normal | +10% | $40 | 2,4 vezes |
| Botas | 5 | 14 segundos por viagem | −12% de tempo | $48 | 3,2 vezes |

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

Um jogador que compra bem termina em 1h55. Quem compra sem pensar leva entre 2h12 e 2h30. Os números vêm de uma simulação de partidas, ainda sem teste com pessoas.

| Camada | Tempo na camada | Tempo total | Lixos por minuto |
|---|---|---|---|
| 1. Folhas | 7 min | 7 min | 21 |
| 2. Sacolas | 11 min | 18 min | 31 |
| 3. Garrafas | 15 min | 33 min | 48 |
| 4. Lama | 15 min | 48 min | 72 |
| 5. Madeira | 16 min | 1h04 | 95 |
| 6. Pneus | 17 min | 1h21 | 114 |
| 7. Metal | 17 min | 1h38 | 123 |
| 8. Concreto | 17 min | 1h55 | 126 |

### O que impede de zerar rápido

- **Resistência crescente:** cada camada é 1,8 vez mais dura que a anterior.
- **Dinheiro limitado:** só existem 10.000 peças, então não dá para repetir uma parte fácil e ficar forte demais.
- **Preços que sobem:** cada nível custa pelo menos 1,9 vez o anterior.

### O que garante a sensação de evolução

- A primeira melhoria sai com 1 min e 20 s.
- A espera entre compras nunca passa de 8 minutos.
- O jogador faz 54 compras e termina limpando 6 vezes mais rápido.
- A última compra acontece cerca de 7 minutos antes do fim.

**Ponto fraco:** as compras diminuem ao longo do jogo. São 21 nos primeiros 30 minutos e só 6 nos últimos 25. Os lixos raros e as conquistas existem para preencher esse trecho.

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

**Valor:** cada raro paga 1% do que a camada inteira rende. É um bônus que se sente sem estragar o ritmo. A simulação ainda não inclui esse dinheiro.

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
