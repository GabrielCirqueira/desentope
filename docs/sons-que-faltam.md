# Sons: o que existe, o que o jogo usa e o que falta

Levantamento de 25/12/2026, feito contra o código (`src/configuracao/som/sons.ts`, `src/configuracao/som/musicas.ts`, `src/configuracao/som/natureza.ts`, `src/audio/`) e contra os arquivos de `public/audio/`. Os números vieram de um script que lê as listas do código e compara com o que está no disco, e conferi à mão o que ele marcou como sem uso (ele errou uma vez: a bicicleta toca, está em `config/nature.ts`). Não ouvi os arquivos: o que digo sobre o conteúdo vem do nome e da pasta.

**Resumo:** 248 arquivos de som em `public/audio/` (cerca de 26 MB em disco; a conferência `make audio` conta 22,3 MB de 25 MB do limite). O código aponta para 147 deles. Desses, 3 pertencem a sons que nenhum evento toca (veja a seção 3), então **144 arquivos tocam de verdade**. Os outros **101 estão no disco sem referência nenhuma**: são de conjuntos antigos que o lote 5 substituiu.

---

## 1. O que existe e é usado

### Músicas (5, todas em uso, `config/music.ts`)

| Faixa | Arquivo | Quando toca |
|---|---|---|
| menu | `music/menu.wav` | menu inicial e pausa |
| calm | `music/game-calm.wav` | jogo, com 0 a 2 áreas prontas |
| percussion | `music/game-percussion.wav` | jogo, com 3 a 5 áreas prontas |
| full | `music/game-full.wav` | jogo, com 6 a 8 áreas prontas |
| finale | `music/finale.wav` | o final do bueiro (toca uma vez) |

Todas têm 120 batidas por minuto e o mesmo compasso (2 s). A música abaixa num prêmio e descansa 45 s a cada 4 minutos. **Só a praça conta as áreas:** na feira e no parque a faixa continua a da praça, não existe música própria.

### Ambiente (21, todos em uso)

| Grupo | Arquivos | Como toca |
|---|---|---|
| `ambient/loops` (8 `.ogg`) | vento, cidade, água parada, água correndo, pássaros, conversa, fonte, grilos | contínuos; na praça o volume segue as áreas limpas; **na feira e no parque reaproveitam os mesmos** (`REGION_AMBIENCE`: feira = conversa + cidade + vento; parque = pássaros + vento + grilos) |
| `ambient/life` (13 `.wav`) | pássaro (4), cachorro (3), bicicleta (3), sino (3) | de vez em quando, um por vez, conforme a praça ganha vida (pássaro na área 1, cachorro na 3, bicicleta na 5, sino na 6; `config/nature.ts`) |

### Efeitos em uso, por pasta (`sfx/`)

| Pasta | Arquivos | Nome no código | O que faz |
|---|---|---|---|
| `monte` | 29 | `pullLeaves`, `pullBags`, `pullBottles`, `pullMud`, `pullWood`, `pullTires`, `pullMetal`, `pullConcrete` | puxar cada material do monte |
| `catar` | 19 de 23 | `pick` | catar solto (papel, plástico, garrafa, lata, folha), até 3 por vez subindo de tom |
| `arrancar` | 8 | `bigStrain` (laço), `bigRelease`, `truck` | objeto grande: força, soltar, cair no caminhão |
| `ralo` | 11 | `drainOpen`, `drainWhirl`, `areaClean` | grade abrindo, redemoinho, área pronta |
| `lavar` | 5 | `floorScrub`, `floorJet`, `cleanStep` | Escovão e mangueira: laços e o prêmio de 1% |
| `varrer` | 1 de 3 | `floorBroom` | laço da vassoura |
| `loja` | 12 | `sell`, `buy`, `shopOpen` | venda, compra e abrir loja (também reabrir a padaria e abrir a feira/parque) |
| `achados` | 7 | `backpackFull`, `prizeRare`, `rareHint` | mochila cheia, raro, pista de raro |
| `menu` | 7 | `button`, `noMoney` | clique e "não pode" |
| `passos` | 9 de 17 | `stepStone`, `stepWater`, `stepSludge` | calçada, água e lodo (o lodo é o "molhado" mais grave) |
| `tools` | 4 de 5 | `hand`, `shovel`, `hook`, `hose` | batida de cada ferramenta |
| `succao` | 1 de 5 | `suction` (laço) | sucção |
| `prizes` | 3 de 5 | `prizeTool`, `prizeAchievement`, `prizeCount` | prêmios |
| `ui` | 1 de 5 | `coin` | moeda |
| `water` | 1 de 3 | `waterWhirl`, `drainReady` | redemoinho |
| `plaza` | 0 de 11 | `sweep`, `scrub`, `blower` estão cadastrados, mas nenhum toca | a pasta inteira está parada (seção 3) |

---

## 2. O que o jogo toca hoje nos acontecimentos novos (provisório)

Os acontecimentos dos lotes 9 e 10 reaproveitam sons que já existiam. Estão em `src/som/reacoes/som-de-cada-evento.ts` e `src/som/reacoes/reacoes.ts`. **Funcionam, mas soam como "outra coisa"**:

| Acontecimento | Som atual (emprestado) | Deveria soar como |
|---|---|---|
| `repairDone` (consertar) | `buy` | martelada e peça encaixando |
| `shopPlank` (cada tábua da loja) | `bigRelease` | estalo seco de tábua |
| `shopOpened` / `regionOpened` | `shopOpen` | porta de aço subindo e sininho |
| `regionEntered` / `regionEnter` | `prizeLayer` / nada | cortina da troca (hoje só silêncio atrás da cortina) |
| `toyUsed` (balanço, gangorra, escorregador, coreto, banco) | `prizeTool` | rangido, baque ou deslizar, conforme o brinquedo |
| `plantWatered` (regar) | `coin` | jato de água na terra |
| `stallRent` (aluguel) | `coin` | moedinhas caindo |
| `bigBonus` (objeto grande com dinheiro) | `coin` | moedas saltando |
| `requestOffered` | `bell` | um "psiu" ou sininho curto |
| `requestAccepted` | `buy` | "combinado" curto |
| `requestDone` | `prizeRare` | fanfarra curta |
| `regionCleaned` / `cityCleaned` | `prizeCount` | fanfarra de verdade |
| `finaleEnded` | `prizeCount` | o final do bueiro tem a música `finale`, sem efeito próprio |
| `dogFound` | `dog` (latido) | está certo |

---

## 3. Arquivos que o código cita mas nunca toca

| Nome | Arquivo | Por quê |
|---|---|---|
| `sweep` | `plaza/sweep.wav` | está em `SOUNDS`, nenhum evento o toca (a vassoura toca por `floorBroom`) |
| `scrub` | `plaza/scrub.wav` | igual (o Escovão toca por `floorScrub`) |
| `blower` | `plaza/blower.wav` | igual: o nome só existe como "visual" da ferramenta, não como som |

Dá para usá-los como o som de uma ferramenta de chão nova (rastelo, soprador) sem gerar nada.

---

## 4. Arquivos no disco sem nenhuma referência (101)

São de conjuntos que o lote 5 trocou pelos de hoje. **Não apague**: o dono pediu para guardar modelos e arquivos antigos, e alguns servem de matéria-prima (seção 6).

| Pasta | Arquivos | O que são |
|---|---|---|
| `sfx/pull` | 32 | puxadas do jogo antigo (`pull-bags-1`…) |
| `sfx/release` | 24 | soltar do jogo antigo (`release-bags-1`…) |
| `sfx/passos` (parte) | 8 | `deck_1..4` e outros passos que o código não sorteia |
| `sfx/plaza` (parte) | 8 | `big-1..3`, `drain-open`, `pick-1..3`, `truck` (substituídos por `arrancar`, `ralo`, `catar`) |
| `sfx/catar` (parte) | 4 | `mochila_1..4` |
| `sfx/bin` | 4 | `drop-1..4` |
| `sfx/succao` (parte) | 4 | `entrou_1..4` |
| `sfx/ui` (parte) | 4 | `backpack-full`, `button`, `buy`, `no-money` |
| `sfx/steps` | 5 | passos do jogo antigo |
| `sfx/prizes` (parte) | 2 | `layer`, `rare` |
| `sfx/water` (parte) | 2 | `draining`, `still` |
| `sfx/varrer` (parte) | 2 | `rastelo_loop`, `soprador_loop` |
| `sfx/ambience` | 1 | `ambience.wav` |
| `sfx/tools` (parte) | 1 | `suction.wav` |

---

## 5. O que falta (preciso de som novo)

Ordem por quanto muda a sensação de jogar. Duração e quando toca estão escritos para quem for gerar. Tudo em `.wav` mono, como os de `sfx/`; os contínuos em laço, como os de `ambient/loops`.

### Prioridade alta (o jogo hoje fica mudo ou soa trocado)

| # | Som | Duração | Quando toca | Onde ligar |
|---|---|---|---|---|
| 1 | **Cortina da troca de região** (vento curto subindo e descendo) | 0,6 s | ao entrar e ao sair da cortina | `regionEnter`, `regionEntered` |
| 2 | **Fanfarra "Cidade limpa"** | 4 s | quando o jogo encerra pelas três regiões | `cityCleaned` |
| 3 | **Fanfarra curta de região** | 2 s | ao limpar a última área da feira ou do parque | `regionCleaned` |
| 4 | **Martelada e peça encaixando** | 0,6 s (4 variações) | ao consertar um banco, poste, fonte etc. | `repairDone` |
| 5 | **Estalo de tábua** | 0,3 s (3 variações) | cada tábua que a loja ganha | `shopPlank` |
| 6 | **Porta de aço subindo + sininho** | 1,5 s | quando uma loja reabre | `shopOpened`, `regionOpened` |
| 7 | **Montar barraca (martelada e lona)** | 1,6 s | durante a barraca crescendo | conserto de barraca na feira |
| 8 | **Pá cravando e muda crescendo** | 1,6 s | ao plantar árvore ou canteiro | conserto de planta no parque |
| 9 | **Jato de água na terra** | 0,8 s | ao regar uma muda com a mangueira | `plantWatered` |

### Prioridade média (dão vida às regiões)

| # | Som | Duração | Quando toca |
|---|---|---|---|
| 10 | **Feira**: conversa de gente ao longe e louça, **mais própria** | laço de 30 s | enquanto a pessoa está na feira (hoje reaproveita `conversa` e `cidade` da praça) |
| 11 | **Parque**: passarinho e vento nas folhas **próprios** | laço de 30 s | enquanto a pessoa está no parque (hoje reaproveita `passaros`, `vento` e `grilos`) |
| 12 | **Carrinho de mão rodando** | laço de 2 s | ao empurrar o carrinho cheio |
| 13 | **Balanço**: rangido de corrente | 2,6 s | `toyUsed` no balanço |
| 14 | **Gangorra**: baque seco duplo | 1,2 s | `toyUsed` na gangorra |
| 15 | **Escorregador**: deslizar e "tum" | 1,5 s | `toyUsed` no escorregador |
| 16 | **Coreto**: acorde curto de acordeão ou sino de bandinha | 2 s | ao subir no coreto e acender as luzes |
| 17 | **Moedas saltando** | 1,1 s | `bigBonus` (hoje toca uma moeda só) |
| 18 | **Chamado**: "psiu" curto, aceitar e concluir | 0,4 s cada | `requestOffered`, `requestAccepted`, `requestDone` |
| 19 | **Aluguel**: moedinhas caindo | 0,6 s | `stallRent` |

### Prioridade baixa (acabamento)

| # | Som | Duração | Quando toca |
|---|---|---|---|
| 20 | **Passos na grama e na terra** (3 variações cada) | 0,2 s | andando no parque e na feira (hoje toca o passo da calçada) |
| 21 | **Fogos de artifício** | 10 s | a festa final na praça (`FINALE_VIEW`) |
| 22 | **Música da feira e do parque** (mesmos 120 bpm e compasso de 2 s) | laço de 60 s | enquanto se está lá |
| 23 | **Brinquedo pronto e criança rindo** | 1 s | uma criança aparece no brinquedo consertado |
| 24 | **Vendedor chamando freguês** | 1,5 s (3 variações) | de vez em quando, na feira com barracas montadas |
| 25 | **Tecla J (esconder o cartão do pedido)** | 0,1 s | esconder ou mostrar o cartão |

---

## 6. O que já existe e **ajuda sem gerar nada**

Itens que dá para ligar com trabalho só de código, a maioria hoje parada no disco:

| Ideia | Arquivos | Como ajuda |
|---|---|---|
| Passo na madeira nas barracas e no coreto | `sfx/passos/deck_1..4` | já estão gravados e nunca tocam: bom para o piso das barracas e do coreto |
| Soprador, vassoura e Escovão de bancada | `plaza/blower`, `plaza/sweep`, `plaza/scrub` | já cadastrados e nunca tocados: servem de laço curto para o rastelo e o soprador |
| Mochila (abrir, esvaziar) | `sfx/catar/mochila_1..4` | pelo nome, servem para o esvaziar da mochila (tópico 73); não ouvi para confirmar |
| Sucção engolindo peça | `sfx/succao/entrou_1..4` | para a sucção pegando peça, hoje só toca o laço |
| Baque na caçamba | `sfx/bin/drop-1..4` | peça caindo na caçamba, junto com o `coin` |
| Água escoando e parada | `sfx/water/draining`, `sfx/water/still` | pelo nome, para o ralo da feira e a água do parque; não ouvi para confirmar |
| Rastelo e soprador em laço | `sfx/varrer/rastelo_loop`, `soprador_loop` | o rastelo e o soprador de folhas hoje usam o laço da vassoura |
| Prêmio de raro e de área | `sfx/prizes/layer`, `sfx/prizes/rare` | variar o prêmio das regiões novas |
| Sons de puxar e soltar antigos | `sfx/pull`, `sfx/release` (56 arquivos) | variações extras dos materiais, se faltar variedade nos montes |

### Se for gerar tudo

- **Os 9 da prioridade alta** já resolvem o essencial: troca de região, conserto, loja, plantio e final.
- Mantenha os volumes no padrão dos arquivos de hoje (pico perto de −3 dB) e cada som dentro de 1 MB. O orçamento de `make audio` tem **2,7 MB de folga** (22,3 de 25 MB). Dá para gerar algumas dezenas de sons curtos antes de estourar. Se passar, comprimir os `.wav` de `sfx/` mais compridos ou aposentar os 101 arquivos sem uso (só com a aprovação do dono).
- Depois de colocar um som novo: cadastrar em `config/sounds.ts`, trocar o texto de `reaction-map.ts` e de `sound-reactions.ts` pelo nome novo e rodar `make audio`.
