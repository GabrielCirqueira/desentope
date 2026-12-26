# O que falta para o jogo ficar pronto

> **Lista encerrada em 25/12/2026.** Os itens F01 a F53 viraram os tópicos 201 a 253, nos lotes [11](progresso/PROGRESSO_ROADMAP_11.md), [12](progresso/PROGRESSO_ROADMAP_12.md) e [13](progresso/PROGRESSO_ROADMAP_13.md) do progresso. O que ainda está aberto se vê lá. Este arquivo fica como histórico.

## Como trabalhar

1. `python3 scripts/registro/falta.py` mostra quantos faltam e o próximo item, com o texto inteiro.
2. Faça **esse** item até o fim: regra, desenho, movimento, som, texto e partida salva. Só depois passe ao seguinte.
3. Olhe primeiro o que já existe. Se já estiver pronto, só prove.
4. Prove: `docs/historico/progresso/provas/<item>/`, com as fotos (`.jpg`, 1280 × 720, tiradas no palco do F01) e um `prova.md` com as partes `## O que mudou` e `## O que vi`. **Abra e olhe cada foto antes de escrever.**
5. `python3 scripts/registro/falta.py feito <item>` confere a prova, roda o `make check` e marca. Não marque à mão.
6. Commit e envio, com o número no texto: `F05: machado e marreta`. Vá para o próximo sem escrever resumo.

**Travou?** Tente três jeitos diferentes de verdade. Escreva `Tentativa 1`, `Tentativa 2` e `Tentativa 3` no `prova.md` e rode `python3 scripts/registro/falta.py travado <item>`. Ele volta no fim da lista. Cabem no máximo 4 travados no total.

**Não pergunte nada ao dono.** As decisões estão em `docs/historico/DECISOES-DO-DONO.md`. Nada de relatório no meio: o único texto para ele é o do último item.

**Desempenho:** a cada 10 itens, `make medir` na praça, no Normal. Piorou mais de 10%, conserte antes de seguir.

**O robô da praça** ("só limpa") pode mudar de tempo quando o item muda regra. Fora isso, tem que dar igual.

## Lista

- [x] F01 · Palco de provas
- [x] F02 · Rastelo
- [x] F03 · Gancho
- [x] F04 · Pá
- [x] F05 · Machado e marreta
- [x] F06 · Mangueira
- [x] F07 · A mira explica
- [x] F08 · Vender com gosto
- [x] F09 · Barraca: antes e depois
- [x] F10 · Todas as ferramentas na mão
- [x] F11 · Níveis 5 e 10
- [x] F12 · Níveis 15
- [x] F13 · Níveis 20
- [x] F14 · Porta com o pé de cabra
- [x] F15 · Loja aberta, moedas e aluguel
- [x] F16 · Os 8 consertos em uso
- [x] F17 · Moradores
- [x] F18 · Caramelo e o gato
- [x] F19 · Pedidos completos
- [x] F20 · O robô cumpre os 10 pedidos da praça
- [x] F21 · Mapa
- [x] F22 · Festa das 8 lojas
- [x] F23 · Os primeiros 15 minutos
- [x] F24 · Os portões
- [x] F25 · A feira com cara de feira
- [x] F26 · Carrinho
- [x] F27 · Montar a barraca em etapas
- [x] F28 · Objetos grandes da feira
- [x] F29 · Objetos grandes do parque e a repetição
- [x] F30 · Gente na feira
- [x] F31 · Os 5 pedidos da feira
- [x] F32 · A grama levanta
- [x] F33 · Plantar
- [x] F34 · Brinquedos de verdade
- [x] F35 · Gente no parque e os 5 pedidos
- [x] F36 · O final
- [x] F37 · Sons que faltam ligar
- [x] F38 · Som preso
- [x] F39 · O robô termina tudo
- [x] F40 · Área 8 presa no começo
- [x] F41 · Ritmo
- [x] F42 · Nível Leve para computador fraco
- [x] F43 · Praça cheia
- [x] F44 · Trocar de região
- [!] F45 · Horas seguidas (com o dono)
- [x] F46 · Partidas antigas
- [x] F47 · Salvar no meio
- [x] F48 · Como jogar e controle
- [x] F49 · Pacote enxuto
- [x] F50 · Versão instalável do Linux
- [x] F51 · Quatro partidas prontas
- [!] F52 · A partida inteira, olhada (com o dono)
- [x] F53 · Fechar

## Itens

### F01 · Palco de provas
Tópico: base · Prova: fotos 6

É o que faltou até agora para ver as coisas funcionando.

- `window.__palco`, só em desenvolvimento, com: `montar(estado)`, `passo(n)`, `tecla(codigo, ms)`, `segurar(codigo)`, `soltar(codigo)`, `olharPara(id, distancia)` e `foto(nome)`.
- `montar` cria uma **partida salva de verdade** e abre pelo caminho normal de carregar. Assim o jogo não zera o estado a cada passo.
- Com o palco ligado, o relógio do jogo para. `passo(n)` anda n passos e desenha um quadro. A foto sai sempre no momento certo.
- `olharPara` acha o alvo pelo id, escolhe um ponto a essa distância **sem nada na frente** e vira a câmera.
- As teclas entram pelo mesmo caminho do teclado.
- `node scripts/provas/prova.ts F05` roda `scripts/provas/itens/F05.ts` no Chrome sem janela e grava as fotos na pasta da prova.

**Pronto quando:** seis fotos: uma barraca montada de frente, uma criança num brinquedo, moedas no ar, o pé de cabra na mão, o cartão do pedido visível e o mesmo cartão escondido depois da tecla J.

### F02 · Rastelo
Tópico: 149 · Prova: fotos 6

- Segurar no monte de folhas gruda até 12 folhas no rastelo (cresce com o nível). Andando para trás junta 2,5 vezes mais rápido que parado.
- A carga fica num campo próprio do estado (`rakeLoad`), com quantidade e material. Entra na partida salva.
- No desenho: até 24 folhas numa malha só, na frente do rastelo, mais um volume que cresce de 0 a 100%. Elas seguem o rastelo com atraso de 0,1 s.
- Passar por folha solta também junta. O anel mostra "14 juntas".
- Soltou: rodopiam para a mochila em 0,5 s, com som de folha. Rastelo cheio paga 25% a mais por folha. O que não cabe cai no chão, solto.

**Pronto quando:** seis fotos em sequência: cravar, juntar, cheio, soltar, voando, mochila. E o robô vende folhas por esse caminho.

### F03 · Gancho
Tópico: 150 · Prova: fotos 6

- Clicar lança: voa até 6 m (cresce com o nível) em 0,3 s e prende. Errou, volta vazio em 0,3 s.
- A corda é uma linha de 12 pontos: curva quando frouxa, reta quando puxa.
- Segurar e andar para trás puxa com 100%; parado, 40%.
- Pneu e metal saem do monte um por um e vêm rolando até a pessoa em 0,6 s.
- Objeto grande: a corda treme, ele inclina até 12 graus e solta com tranco, com tremor de câmera curto. Depois segue como hoje.
- Soltou, o gancho volta e o progresso fica.

**Pronto quando:** seis fotos da geladeira: voando, preso, esticado, inclinado, solto, indo embora. E uma do pneu rolando pode trocar qualquer uma delas.

### F04 · Pá
Tópico: 153 · Prova: fotos 5

- A barrinha ao lado da mira sobe em 0,7 s. A faixa clara vai de 70 a 88%.
- Soltar na faixa: o dobro. Fora: metade. Segurar até o fim: normal.
- A pá mergulha, sobe com um torrão em cima que cresce com a barrinha, e joga por cima do ombro. O torrão voa pesado para a mochila.

**Pronto quando:** cinco fotos: vazia, meia, na faixa, jogando, torrão no ar. A faixa certa tira o dobro, com número na prova.

### F05 · Machado e marreta
Tópico: 153 · Prova: fotos 6

- **Machado:** cada clique é uma machadada de 0,45 s. A madeira racha: a cada golpe a peça mirada inclina mais e lascas saltam (até 8). No último, abre em duas metades que caem.
- **Marreta:** segurar levanta em 0,6 s, soltar desce em 0,15 s. O concreto ganha riscos escuros a cada golpe e quebra em até 6 pedaços. A câmera treme pouco e respeita a opção.
- Os dois aparecem inteiros na tela, à direita, sem cobrir a mira.

**Pronto quando:** três fotos em sequência de cada um.

### F06 · Mangueira
Tópico: 154 · Prova: fotos 5

- Monte lavado perde a lama de cima, de cima para baixo, em até 2 s, e mostra a cor de verdade.
- Monte lavado paga 20% a mais. A mira mostra "Lavado +20%".
- Folha e garrafa soltas andam com o jato, a até 2 m por segundo.
- No lodo, abre um risco de 0,4 m. O jato para na parede.

**Pronto quando:** cinco fotos: monte sujo, metade, lavado, garrafa empurrada, risco no lodo.

### F07 · A mira explica
Tópico: 145 · Prova: fotos 5

| Situação | O que aparece |
|---|---|
| Tem a ferramenta certa, mas outra na mão | ícone, nome e tecla; o espaço dela fica amarelo |
| Ainda não comprou | **cadeado**, ícone e "Na barraca" |
| Longe | X e "Chegue perto" |
| Clicou com a errada | batida seca e o espaço certo balança |
| Área 8 presa (D8) | cadeado e "Limpe mais 2 áreas" |

**Pronto quando:** uma foto de cada linha.

### F08 · Vender com gosto
Tópico: 147 · Prova: fotos 5

- Segurar E: o anel enche, o lixo sai da mochila em arco e cai na caçamba, devagar no começo e rápido no fim. Mochila cheia leva até 2,5 s.
- Cada peça paga ao cair, com o som subindo de tom.
- No fim a tampa bate e aparece "+$257". Carga cheia mostra "Carga cheia +10%".
- Soltou no meio, para, e o resto fica.

**Pronto quando:** cinco fotos em sequência, com o dinheiro subindo entre elas.

### F09 · Barraca: antes e depois
Tópico: 146 · Prova: fotos 4

- À direita, o escolhido: imagem grande, para que serve, nível, **"antes → depois" com o número** (exemplo: "12 folhas → 14 folhas"), o próximo marco e o botão.
- Vale para as 8 ferramentas e para Força, Velocidade e Mochila.
- Ferramenta que falta: apagada, "Você ainda não tem" e "Comprar". Comprou, vai para a mão e a loja fecha em 0,8 s.

**Pronto quando:** quatro fotos: ferramenta com nível, ferramenta que falta, melhoria comum, sem dinheiro. Compare com a tela `Barraca` do design.

### F10 · Todas as ferramentas na mão
Tópico: 144 · Prova: fotos 9

- As 8 ferramentas e o pé de cabra, cada uma inteira na tela, a pelo menos 60 pontos do centro em 1600 × 900.
- Troca em 0,25 s: a velha desce, a nova sobe.
- Escovão no nível mais alto: o guidão não cobre a mira.

**Pronto quando:** nove fotos, uma de cada.

### F11 · Níveis 5 e 10
Tópico: 155 · Prova: fotos 10

A tabela do tópico 155 vale inteira: Rastelo, Pegador, Pá, Gancho e Mangueira mudam o jeito de usar no 5 e no 10.

**Pronto quando:** dez fotos, uma por marco, com o efeito aparecendo.

### F12 · Níveis 15
Tópico: 195 · Prova: fotos 8

| Ferramenta | O que muda |
|---|---|
| Escovão | a faixa limpa cresce 30 cm para os lados sozinha, em 0,5 s, com espuma na borda |
| Rastelo | puxa folha solta a até 3 m |
| Pegador | recolhe também o que está até 2 m atrás da pessoa |
| Pá | pá cheia na faixa certa arremessa a até 8 m, direto na caçamba se ela estiver na mira |
| Gancho | prende 4 peças |
| Mangueira | lava o monte e o chão em volta dele ao mesmo tempo |
| Machado | madeira cai em 2 golpes |
| Marreta | o abalo que já existe |

Anel azul no cabo (D7).

**Pronto quando:** oito fotos, com o anel visível.

### F13 · Níveis 20
Tópico: 195 · Prova: fotos 8

| Ferramenta | O que muda |
|---|---|
| Escovão | limpa correndo, sem perder força |
| Rastelo | ao soltar, o monte mirado inteiro vem (até o limite da mochila) |
| Pegador | mirar num monte de garrafas esvazia sozinho, 8 por segundo |
| Pá | crava e divide o monte: metade sai de uma vez |
| Gancho | prende dois objetos grandes a até 5 m um do outro e puxa os dois |
| Mangueira | o jato limpa lodo com a largura do Escovão nível 5 |
| Machado | 1 golpe |
| Marreta | rachadura corre 4 m em linha e quebra o que estiver nela |

Anel dourado no cabo. O robô no nível 20 leva pelo menos 2 minutos por área.

**Pronto quando:** oito fotos e o tempo por área na prova.

### F14 · Porta com o pé de cabra
Tópico: 166 · Prova: fotos 10

- O pé de cabra entra na mão sozinho. A cada 0,6 s uma tábua solta com estalo, gira e cai. O som `sfx/loja/pe_de_cabra` toca no esforço e `tabua` quando solta.
- Na terceira, o cartaz voa e a lama escorre.
- A porta sobe em 0,9 s. A loja de verdade entra **enquanto a porta cobre a frente**.
- Soltou no meio: as tábuas que saíram ficam fora, e não paga de novo. Vale também depois de salvar e abrir.

**Pronto quando:** dez fotos da padaria, sem buraco na parede. O quadro da troca, medido, abaixo de 16 ms.

### F15 · Loja aberta, moedas e aluguel
Tópico: 167 e 168 · Prova: fotos 7

- Vitrine com luz quente: um plano claro no vidro, sem luz nova na cena.
- Um morador na porta de cada loja aberta. O padeiro na padaria.
- Aluguel: a até 3 m da porta, até 12 moedas voam em arco da porta para o contador, com `aluguel`, e aparece "+$180".
- Loja cheia: saquinho de moedas em cima da porta, visível a 20 m. Feito por código: um saco simples na cor da paleta.

**Pronto quando:** a rua com 0, 4 e 8 lojas do mesmo ponto, a vitrine de perto, o saquinho e duas das moedas no ar.

### F16 · Os 8 consertos em uso
Tópico: 165 · Prova: fotos 8

Banco (E senta, qualquer tecla levanta), mesa de café, pipoca, canteiro, balanço, ponto de ônibus, poste e fonte. O que cada um faz está no tópico 165.

**Pronto quando:** oito fotos, uma de cada **em uso**, com morador nos que têm morador.

### F17 · Moradores
Tópico: 169 e 170 · Prova: fotos 6

- Andar, respirar, acenar, comemorar, sentar e **olhar para a pessoa** (cabeça gira até 50 graus, a menos de 5 m).
- Chegam andando do canto da rua, e não pisam em lodo.
- Até 8 na praça, com custo de até 0,5 ms no Normal.

**Pronto quando:** seis fotos, uma por movimento, e o custo medido ligando e desligando os moradores.

### F18 · Caramelo e o gato
Tópico: 171 · Prova: fotos 6

- Caramelo segue a 3 m, corre junto, senta quando a pessoa para, e aponta um raro que falta com dois latidos.
- E faz carinho nos dois: rabo rápido e coração.
- O gato dorme em lugar limpo e foge se a pessoa corre.
- Vale nas três regiões. A opção "Cachorro acompanha" funciona.

**Pronto quando:** seis fotos: seguindo, sentado, apontando, carinho, gato dormindo, gato fugindo.

### F19 · Pedidos completos
Tópico: 172 a 174 · Prova: fotos 6

- Sinal amarelo na cabeça, cartão de fala, aceitar com E, cartão pequeno, seta na borda, contorno no alvo, prazo de 90 s e "+$420" verde.
- J esconde e mostra, com o som `cartao`.
- O cartão não cobre o mapa nem a barra a 1280 × 720, em 80, 100 e 140%.

**Pronto quando:** seis fotos, incluindo as três escalas.

### F20 · O robô cumpre os 10 pedidos da praça
Tópico: 173 · Prova: saída

O robô aprende a ir ao lugar marcado e cumprir cada um dos 10. Em 200 sorteios, nenhum pede algo impossível.

**Pronto quando:** a saída mostra os 10 cumpridos e os 200 sorteios.

### F21 · Mapa
Tópico: 175 · Prova: fotos 4

- Cada loja, conserto e pedido no mapa, com o estado. Embaixo: limpeza, consertos, lojas e **pedidos feitos**.
- Mouse na loja mostra o que falta e a vantagem. Com a Livraria, "faltam 2 raros" por área.
- As três regiões com "Ir para lá".

**Pronto quando:** quatro fotos: praça no meio, mouse na loja, livraria aberta, cidade.

### F22 · Festa das 8 lojas
Tópico: 176 · Prova: fotos 4

Bandeirinhas na rua, todos os moradores em volta da fonte, papel colorido por 10 s e a faixa "A PRAÇA VOLTOU!". Uma vez só.

**Pronto quando:** quatro fotos **olhando para a fonte**, nos segundos 1, 4, 8 e 15. Nenhum quadro acima de 16 ms.

### F23 · Os primeiros 15 minutos
Tópico: 177 · Prova: saída

O robô passa pelas novidades da tabela do 177, na ordem, em 10 sementes, com até 3 minutos de diferença. Duas novidades nunca a menos de 60 s.

**Pronto quando:** a tabela com o minuto de cada novidade nas 10 sementes.

### F24 · Os portões
Tópico: 185 · Prova: fotos 6

- Sem mexer no mapa gravado nem na luz: no carregamento, **esconder** o módulo de fachada comum que fica atrás de cada portão e pôr no lugar uma entrada com paredes dos lados, chão e, no fundo, a fachada e 3 peças da região. A 6 m de profundidade.
- A colisão não muda: a parede continua lá, e entrar é com E.
- Ao abrir: cones saltam, a grade gira, papel colorido e a faixa.

**Pronto quando:** as quatro situações do portão da feira, a grade aberta com o cenário atrás e o portão do parque.

### F25 · A feira com cara de feira
Tópico: 186 · Prova: fotos 6

- Lodo mais escuro e arroxeado. Cada área com o lixo da tabela do 186, 70% e 30%.
- Soltos: `fruit-net`, `banana-peel`, `apple-core`, `fish-bone`, `egg-carton`, `cardboard-box`, `crate-broken` e `milk-carton`. Montes: `wood-pallets`, `bottles-crates` e `bags-long`.
- A água baixa um degrau a cada ralo, como na praça.
- Uma `rares/old-coin` escondida por área, nas duas regiões. Vale 90 segundos de ganho.

**Pronto quando:** praça e feira do mesmo ângulo, os soltos de perto, a água em dois níveis, a moeda e a área limpa.

### F26 · Carrinho
Tópico: 187 · Prova: fotos 6

- Cheio em 4 alturas. Vira com atraso de 0,15 s. Desce a rampa 15% mais rápido. Não sobe escada.
- Vender vira a caçamba do carrinho em até 3 s. Carga cheia paga 25% a mais.
- Segurar E por 1 s, sem alvo e a mais de 20 m dele, chama de volta, com o anel.
- Liberado nas outras regiões depois da feira limpa.
- O robô dá 200 voltas pelos três mapas sem prender.

**Pronto quando:** as 4 alturas, virando na caçamba e o anel de chamar. As 200 voltas na prova.

### F27 · Montar a barraca em etapas
Tópico: 188 · Prova: fotos 8

- Em 1,6 s, com um **corte horizontal** que sobe no material da barraca: pés até 0,45 s, tampo até 0,8 s, lona até 1,3 s com um esticão de 8%, e as frutas caindo de 0,3 m nos últimos 0,3 s.
- Marteladas no ritmo e o som `barraca`.
- Antes de montar: um retângulo pintado no chão.
- O ponteiro da balança treme.

**Pronto quando:** seis fotos de uma montagem e a feira com 4 e com 8.

### F28 · Objetos grandes da feira
Tópico: 189 · Prova: fotos 6

| Objeto | Ao soltar | Como |
|---|---|---|
| Piano | notas desafinadas a cada tranco | `sfx/arrancar/piano`, e 3 notas musicais sobem |
| Máquina de bebida | 5 latinhas | viram lixo solto de verdade, para catar |
| Sinuca | 8 bolas rolam | esferas da paleta, somem em 6 s |
| Arquivo | 8 papéis voam | planos com balanço, somem em 6 s |
| Betoneira | o tambor gira uma volta | girar o objeto inteiro 20 graus e voltar serve, se o tambor não for separado |
| Fliperama | a tela acende | plano claro por 1,7 s e `sfx/arrancar/fliperama` |

**Pronto quando:** uma foto de cada no momento certo.

### F29 · Objetos grandes do parque e a repetição
Tópico: 189 · Prova: fotos 4

- Barco sai arrastando de lado. Piscina murcha, com `sfx/arrancar/piscina`. Caixa d'água derrama e lava 3 m em volta.
- Nenhum objeto aparece 3 vezes na mesma região. Na praça, trocar 3 repetidos, só em partida nova.

**Pronto quando:** os três e uma vista da praça. A contagem de objetos por região na prova.

### F30 · Gente na feira
Tópico: 190 · Prova: fotos 5

- Seu Manoel, Seu Jorge no peixe, Dona Cida com `shopping-trolley`, Léo correndo entre as barracas e o Caramelo.
- Dois fregueses andam de barraca em barraca, param 8 s de frente para ela e seguem.

**Pronto quando:** cinco fotos, com a feira cheia numa delas.

### F31 · Os 5 pedidos da feira
Tópico: 190 · Prova: saída

Os 5 da tabela do 190. Os 12 tomates são esferas da paleta, soltas, para catar. O robô cumpre os 5.

**Pronto quando:** a saída mostra os 5 cumpridos.

### F32 · A grama levanta
Tópico: 191 · Prova: fotos 5

- O brilho do chão recém-limpo já guarda **quando** cada pedaço foi limpo. Use o mesmo valor: na grama, em 4 s, a cor vai de amarelada (`#b5a14e`) para o verde de hoje, com um balanço leve.
- Se esse valor não alcança 4 s, aumente a faixa dele só para isso.
- Lodo esverdeado no parque. Nenhuma árvore no gramado antes de plantar.

**Pronto quando:** cinco fotos do mesmo pedaço nos segundos 0, 1, 2, 3 e 4,5. Custo de até 0,2 ms.

### F33 · Plantar
Tópico: 192 · Prova: fotos 8

- Segurar 1 s: a pá entra na mão, crava 3 vezes (`sfx/plantio/cravar`) e a muda aparece.
- Em 2 s: tronco primeiro, copa depois, passa 8% do tamanho e volta. Até 12 folhinhas caem.
- Em volta, 4 m de grama mais verde com flores.
- Regada em até 60 s: 15% maior e prêmio. **Fica salvo.**

**Pronto quando:** oito fotos em sequência. A árvore regada continua maior depois de salvar e abrir.

### F34 · Brinquedos de verdade
Tópico: 193 · Prova: fotos 8

- **Escorregador:** a câmera sobe a escada em 1 s, desce pela rampa em 1,2 s e sai com impulso.
- **Balanço:** vai e vem de 25 graus.
- **Gangorra:** sobe e desce 0,5 m a cada 1,2 s. Se o Léo estiver a até 15 m, ele anda até o outro lado e senta.
- **Coreto:** acende as luzes, toca `coreto` e a música `festa` a 25% enquanto a pessoa estiver lá.
- Qualquer tecla de andar sai. A opção de movimento é respeitada. Usar os 4 dá a conquista.
- Com o parque a 50%, uma criança em cada brinquedo, **se mexendo com ele**.

**Pronto quando:** duas fotos de cada um. Em nenhuma a câmera atravessa o brinquedo.

### F35 · Gente no parque e os 5 pedidos
Tópico: 194 · Prova: fotos 5

- Gente senta nas mesas e no coreto. Dois jogam xadrez, frente a frente. Sentar é pernas a −85 graus e corpo mais baixo, na altura do assento.
- Os 5 pedidos do 194. O osso é `props/bone`, preso no `head` do Caramelo.
- O robô cumpre os 5.

**Pronto quando:** xadrez, piquenique, coreto, Caramelo com o osso e o parque cheio. A saída dos 5 pedidos na prova.

### F36 · O final
Tópico: 196 · Prova: fotos 8

- Cada região limpa: a faixa dela e a foto de antes e depois. O bueiro da praça **não encerra** o jogo.
- As três limpas: todos na fonte, bandeirinhas, lojas acesas, música `festa`, Dona Cida agradece e a tela final.
- Tela final: tempo, lodo, lixo, pedidos, moedas, raros e os três pares de antes e depois.
- Cidade 100%: troféu na prateleira e fogos por 10 s, com `fogos`.
- Depois dá para continuar andando.

**Pronto quando:** as três faixas, a festa, a tela final, o troféu, os fogos e a cidade depois do fim.

### F37 · Sons que faltam ligar
Tópico: 176 e 198 · Prova: saída

- Os do pacote novo (tabela no fim) e a tecla J.
- Passo na grama e no deck da praça, pelos pisos do layout.
- Troca de região: as músicas cruzam em 1 s atrás da cortina, sem esperar o compasso.
- Uma fanfarra por vez, em fila. A música abaixa em todas elas.
- A porta de aço dura o mesmo que a animação. A última martelada cai no encaixe.
- Limite do `make audio` em 28 MB (D4).

**Pronto quando:** o script dos acontecimentos cobre todos, inclusive os novos, com o tempo de cada som contra a animação.

### F38 · Som preso
Tópico: 198 · Prova: saída

10 minutos de jogo em cada região, acelerado. No fim, com a pessoa parada, só tocam ambiente e música. Contar as fontes de som abertas a cada minuto.

**Pronto quando:** a contagem não cresce em nenhuma das três.

### F39 · O robô termina tudo
Tópico: 197 · Prova: saída

Ele conserta as 8 barracas e as 19 plantas e brinquedos, reabre as 8 lojas e chega à Cidade 100%. Para cada um que falhar, escreva o motivo (longe, sujo em volta, sem adubo, preso) antes de corrigir. Se o motivo travaria uma pessoa também, corrija **o jogo**, não o robô.

**Pronto quando:** Cidade 100% em 3 sementes.

### F40 · Área 8 presa no começo
Tópico: 178 · Prova: saída

A decisão D8, com o texto na mira (F07). A rota `expensive` leva pelo menos 1h40.

**Pronto quando:** as 5 ordens de compra terminam, com o tempo de cada uma.

### F41 · Ritmo
Tópico: 178 e 197 · Prova: saída

- Troque as metas do `make balance` pelas do D1.
- Teste que mede regra que não existe mais: reescreva para a regra de hoje, dizendo qual e por quê. Não apague teste para passar.
- Falhou de verdade: baixe preço em até 25% (D2).

**Pronto quando:** `make balance` passa inteiro, e a tabela das 10 sementes está na prova.

### F42 · Nível Leve para computador fraco
Tópico: 198 · Prova: saída

- Tetos do D6. Pode: modelo de longe em tudo, objeto pequeno some a 30 m, sombra só de prédio e árvore, menos moradores.
- Não pode: sumir prédio, loja, monte ou alvo. Não pode ficar feio de perto.

**Pronto quando:** as três regiões dentro do teto, nos três níveis, com a tabela.

### F43 · Praça cheia
Tópico: 180 e 198 · Prova: saída

`make medir` com 8 lojas, 8 moradores, fonte e bandeirinhas; a feira com 8 barracas; o parque com 18 plantas. Abrir direto no parque não demora mais que abrir na praça, com até 15% de folga.

**Pronto quando:** a tabela, dentro dos tetos.

### F44 · Trocar de região
Tópico: 184 · Prova: saída

50 trocas forçando o coletor antes de medir. Geometrias e texturas iguais entre a 5ª e a 50ª, memória do JavaScript até 2 MB a mais, e troca em até 1,5 s.

**Pronto quando:** os números na prova.

### F45 · Horas seguidas
**Com o dono (25/12/2026):** ele vai jogar. O roteiro automático está pronto em `scripts/medir/horas.ts`, mas não chegou a completar nenhuma hora.

Tópico: 180 e 198 · Prova: saída

4 horas de jogo **aceleradas**: 20 passos de regra por quadro, desenhando, trocando de região a cada 10 minutos de jogo. Cabe em uns 15 minutos de relógio.

**Pronto quando:** a memória da última hora fica a até 5% da memória da segunda.

### F46 · Partidas antigas
Tópico: 199 · Prova: saída

- Gere partidas de verdade nas três tags `antes-do-lote-*`, no começo, no meio e quase no fim. Guarde em `tests/saves/`.
- As 9 abrem, continuam e terminam no robô. Dinheiro e áreas iguais aos de antes.

**Pronto quando:** a tabela das 9.

### F47 · Salvar no meio
Tópico: 159, 179 e 199 · Prova: saída

Salvar e abrir com: rastelo carregado, pá cheia, gancho preso, tábuas pela metade, pedido aceito, Caramelo seguindo, aluguel guardado, carrinho cheio, plantando e na feira. Nada some e nada duplica.

**Pronto quando:** os 10 casos, com antes e depois.

### F48 · Como jogar e controle
Tópico: 159, 179 e 199 · Prova: fotos 5

- Páginas: Limpe, Praça viva, Feira e Parque. As duas últimas só depois de abrir.
- Controle simulado no palco: andar, mirar, usar, trocar com LB e RB, X segurando o E, barraca, mapa, carrinho e brinquedos. Os botões aparecem no lugar das teclas.

**Pronto quando:** as quatro páginas e uma foto da tela com os botões. A lista do controle na prova.

### F49 · Pacote enxuto
Tópico: 198 · Prova: saída

A versão final leva só modelo, som e ícone que o código usa. Nada sai do projeto. Se faltar um arquivo usado, a montagem falha com o nome dele.

**Pronto quando:** o tamanho antes e depois, e o jogo abre nas três regiões a partir da versão final, com 0 erros.

### F50 · Versão instalável do Linux
Tópico: 200 · Prova: saída

Sem biblioteca nova (D3), pelo caminho manual que o Electron documenta:

1. `make pacote-linux` copia `node_modules/electron/dist` para `dist-linux/simulador-de-gari/`.
2. A versão final do jogo, com o `package.json` e o arquivo principal do Electron, vai para `resources/app/`.
3. O executável `electron` vira `simulador-de-gari`. Junto, o ícone e um `LEIA.txt` de 5 linhas.
4. Compacta em `dist-linux/simulador-de-gari-linux.tar.gz`. A pasta fica no `.gitignore`.
5. Confere sem janela, com `--ozone-platform=headless`: abre, joga 1 minuto, salva, fecha e abre de novo na mesma partida.

**Pronto quando:** a saída da conferência, o caminho do arquivo e o tamanho.

### F51 · Quatro partidas prontas
Tópico: 200 · Prova: fotos 4

Começo, praça na metade, feira recém-aberta e parque recém-aberto, no menu de desenvolvimento. Feitas pelo robô, não montadas à mão.

**Pronto quando:** uma foto de cada, aberta.

### F52 · A partida inteira, olhada
**Com o dono (25/12/2026):** ele vai jogar a partida inteira e dizer o que está estranho.

Tópico: 180 e 200 · Prova: fotos 24

O robô joga do começo à Cidade 100% no palco, com uma foto a cada 10 minutos de jogo. Abra **todas**. Liste o que está estranho (flutuando, enterrado, branco, preto, texto cortado, coisa por cima de coisa) e conserte. Tire de novo as que tinham defeito.

**Pronto quando:** as fotos sem defeito e a lista do que foi consertado.

### F53 · Fechar
Tópico: 200 · Prova: saída

1. Alinhe os registros dos lotes 8, 9 e 10 com esta lista: tópico coberto por item pronto vira "Concluído".
2. Reescreva o `docs/referencia/jogo.md` com o jogo como é hoje.
3. `TESTE-FINAL.md` em uma página: o que jogar, em que ordem e as perguntas do tópico 200, com espaço para nota.
4. `make check`, `make models`, `make audio`, `make balance` e `progresso:check` passam.
5. Tag `pronto-para-jogar`, enviada.
6. Mensagem final ao dono, em até 10 linhas: como abrir o jogo, os travados (se houver) e o que ele deve olhar primeiro.

**Pronto quando:** a saída dos cinco comandos e a tag.

## O que veio neste pacote

| Arquivo | Onde usar |
|---|---|
| `models*/props/bone.glb` | osso do Caramelo, 22 cm. Está nas quatro pastas de modelos |
| `audio/music/festa.ogg` | festa das lojas, coreto e final. 120 batidas, 30 compassos de 2 s |
| `audio/sfx/loja/pe_de_cabra_1..3.ogg` | forçando a tábua |
| `audio/sfx/plantio/cravar.ogg` | pá entrando na terra. Varie o tom em 6% |
| `audio/sfx/arrancar/piano_1..3.ogg` | tranco no piano |
| `audio/sfx/arrancar/fliperama.ogg` | tela acendendo |
| `audio/sfx/arrancar/piscina_1..2.ogg` | piscina murchando |

Licença dos sons: a mesma do pacote anterior (ElevenLabs, plano Starter, 25/12/2026).
