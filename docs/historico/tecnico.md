# Simulador de Gari: documento técnico

23/12/2026 · Gabriel Cirqueira Barbosa

> **Aviso:** vale o resumo abaixo e o [jogo.md](jogo.md). Da seção "Uma partida do começo ao fim" em diante, partes do texto descrevem o jogo antigo (um entupimento único, camadas em ordem), guardado na tag `praca-unica`.

## O jogo atual em resumo (lote 6)

- **Mapa:** praça montada com o kit modular (`kit-modular.md`) a partir de `src/configuracao/regioes/mapas/`. 8 áreas em volta do bueiro grande; caçambas, banca e prateleira na calçada.
- **Ação:** um botão. Segurando e andando, a ferramenta de chão (6 tipos, pelo Tamanho) limpa lodo, manchas e lixo solto; com a mira num monte, objeto grande ou ralo, puxa. Mais 24 raros escondidos.
- **Melhorias:** Tamanho, Força, Velocidade e Mochila, em cartões (E) em qualquer lugar.
- **Controles:** andar, correr, pular, agachar e deslizar, olhar, botão esquerdo, E, H e Esc; há suporte a controle.
- **Tela:** contador de sujeira, nome e % da área, dinheiro, próxima melhoria, mochila, uma dica por vez, faixas de marco; mapa das 8 áreas na pausa; tamanho da interface do jogo de 50 a 140% (os menus não mudam).
- **Vida:** a praça ganha cor, flores, fontes, bichos e luzes conforme limpa.
- **Final:** com as 8 áreas prontas, o tampão do meio solta; câmera no alto, redemoinho, resultado com antes e depois.
- **Salvamento:** arquivo versão 8; partidas das versões 5 a 7 são convertidas.
- **Qualidade:** Leve, Normal e Alto; o cenário usa os modelos leves em todos.
- **Sons:** efeitos e ambiente gerados com ElevenLabs, em `public/audio/`; músicas sintetizadas.

Este documento descreve tudo o que precisa ser criado para o jogo. As regras de preço, ritmo e camadas ficam em [jogo.md](jogo.md).

## Uma partida do começo ao fim

O jogador começa sozinho numa praça alagada, em primeira pessoa, e termina com ela seca, cerca de 2 horas depois.

1. **Primeiros 10 segundos:** a câmera abre de frente para o entupimento gigante. O contador mostra “Faltam 10.000” e uma dica diz “Segure para puxar”.
2. **Primeiro minuto:** ele puxa folhas com a mão até encher a mochila de 10 peças. Uma seta aponta para a coleta.
3. **Primeira venda:** o dinheiro sobe na tela e a loja, ao lado, acende.
4. **Primeira melhoria:** sai com pouco mais de 1 minuto. A diferença aparece já na puxada seguinte.
5. **Primeira camada limpa:** a água baixa meio metro e surgem as copas das árvores.
6. **Meio do jogo:** ele escolhe melhorias, troca de ferramenta a cada 4 níveis de Força e acha objetos raros.
7. **Fim:** o último bloco sai do cano, a água vira um redemoinho e a praça seca.
8. **Depois do fim:** aparece o resultado, e ele pode andar livre pela praça limpa.

Todo o ensino acontece jogando. São só 4 dicas curtas: puxar, vender, comprar e abrir a coleção. Cada uma some depois que o jogador faz a ação.

## Estilo gráfico

O visual é 3D simples, colorido e limpo, como brinquedo: poucos polígonos, cores chapadas e cantos levemente arredondados.

A imagem abaixo é a referência de estilo. Ela mostra a praça no meio do jogo, montada com os modelos finais.

![Praça no meio do jogo, montada com os modelos finais](../../art/previews/scene_mid.png)

### Regras dos modelos

- Faces visíveis, sem tentar parecer real
- Uma cor por material, sem textura de foto
- Quinas arredondadas em tudo que é grande
- Silhueta fácil de reconhecer de longe
- Tamanho um pouco exagerado em ferramentas e objetos raros
- Nenhuma marca real em rótulos, placas ou carros

### Cores

| Uso | Cor | Código |
|---|---|---|
| Ferramentas e máquinas | Amarelo | #F5B52E |
| Destaques e avisos | Laranja | #F2652B |
| Banca, carro e loja | Azul | #2F7FD1 |
| Detalhes e botões de cancelar | Vermelho | #D8413A |
| Folhas e árvores | Verde | #7DA23C |
| Calçada | Bege | #D3CDBF |
| Bueiro e metal | Grafite | #3A3F47 |
| Água suja, no começo | Verde escuro | #3C5A50 |
| Água limpa, no fim | Azul claro | #4FB3C8 |
| Objetos raros | Dourado | #FFD45C |

### Luz e clima

A praça muda junto com o progresso, sem cortes:

| Momento | Céu | Luz | Cores |
|---|---|---|---|
| Camadas 1 e 2 | Nublado | Fria e fraca | Apagadas |
| Camadas 3 a 5 | Nuvens abrindo | Neutra | Normais |
| Camadas 6 a 8 | Azul | Quente, de fim de tarde | Vivas |
| Final | Pôr do sol | Dourada | Máximo de cor |

### Câmera

A visão é em primeira pessoa, com a ferramenta sempre visível no canto direito. O campo de visão padrão é de 75 graus. A tela treme pouco, e só ao arrancar peças.

## Mapa da praça

A praça é um quadrado de 36 m, rebaixado 4,5 m em relação à calçada. O entupimento fica no centro, a 18 m da coleta.

Vista de cima, fora de escala:

```
┌──────────────────── calçada seca ────────────────────┐
│                      [Caminhão]                      │
│  ┌──────────────── área alagada ──────────────────┐  │
│  │  [Banca]            (Poste)           [Carro]  │  │
│  │                                                │  │
│  │                  ╭───────────╮                 │  │
│  │  [Banco]         │ENTUPIMENTO│         [Banco] │  │
│  │                  ╰─────┬─────╯                 │  │
│  │          plataforma    │                       │  │
│  │  [Canteiro]  em volta  │ rampa     [Bicicleta] │  │
│  └────────────────────────┴───────────────────────┘  │
│      [Loja]           [Coleta]        [Prateleira]   │
└──────────────────────────────────────────────────────┘
```

O piso tem degraus, para cada objeto surgir na camada certa conforme a água baixa:

| Objeto | Altura do degrau | Topo do objeto | Aparece na camada |
|---|---|---|---|
| Poste e árvore | 0 m | 3,9 m e 3,8 m | 1 |
| Banca | 1,2 m | 3,3 m | 2, e o balcão na 4 |
| Carro | 1,2 m | 2,7 m | 3, e as rodas na 5 |
| Bancos | 0,8 m | 1,7 m | 5 |
| Bicicleta | 0,4 m | 1,4 m | 6 |
| Canteiros | 0 m | 0,8 m | 7 |
| Piso | 0 m | 0 m | 8 |

O jogador anda só na calçada, na rampa e na plataforma. Depois do final, a praça inteira fica liberada. Prédios simples fecham a vista em volta.

## Telas e menus

Desenho aprovado em `art/design/` (lote 7). Cada tela tem a foto em `art/design/fotos/`; `make comparar` põe o jogo ao lado.

```mermaid
flowchart LR
  Carregando --> Abertura --> Menu --> Praca["Praça (jogo)"] --> Resultado
  Resultado --> Menu
  Menu --> Creditos[Créditos]
  Menu --> Opcoes[Opções]
  Menu --> Progresso
  Menu --> Ajuda[Como jogar]
  Praca --> Pausa --> Opcoes
  Pausa --> Progresso
  Pausa --> Ajuda
  Praca --> Melhorias
```

A confirmação de nova faxina e o aviso aparecem por cima.

| Tela | Conteúdo | Botões |
|---|---|---|
| Carregando | O rodo limpando a foto no progresso real, e uma dica | Nenhum |
| Abertura | Logo e “Aperte qualquer tecla” | Qualquer tecla, clique ou botão |
| Menu | A praça suja que o mouse limpa | Continuar ou Começar, Nova faxina, Progresso, Como jogar, Opções, Sair (só no programa), Créditos |
| Nova faxina | “Começar do zero?” | Ficar com a minha, Sujar tudo |
| Clique para jogar | Só se o navegador não prender o mouse | A tela toda |
| Praça | O jogo e as informações abaixo | Nenhum |
| Melhorias | 4 cartões (E em qualquer lugar; na banca, a tela cheia) | Comprar, Fechar |
| Pausa | Porcentagem da praça, área, tempo e raros | Continuar, Progresso, Como jogar, Opções, Salvar e sair |
| Progresso | Abas Áreas, Raros e Conquistas | Voltar |
| Opções | Abas Som, Imagem, Jogo, Controles e Acessibilidade | Restaurar padrão, Voltar |
| Como jogar | 4 passos com foto e os botões (teclado ou controle) | Voltar |
| Praça limpa | Antes e depois com o rodo e 7 números | Passear na praça, Nova faxina, Menu |
| Créditos | Criação, ferramentas, sons, letras e uso de IA | Voltar |
| Aviso | Um só, com 6 textos (partida, carregamento, desempenho) | Um ou dois |

### Informações durante o jogo

| Posição | O que mostra |
|---|---|
| Alto, no centro | “Sujeira restante” e, embaixo, a barra da área |
| Alto, à direita | Raro achado e conquista |
| Centro | Mira em forma do alvo, e a ação com a tecla |
| Lado | Seta para a caçamba, com a mochila cheia |
| Embaixo, à esquerda | Mochila |
| Embaixo, no centro | Uma dica por vez, com a tecla desenhada |
| Em cima, à direita | Dinheiro e as 4 melhorias; embaixo, à direita, fica só a ferramenta |

## Opções

Abrem pelo menu ou pela pausa e valem na hora. “Restaurar padrão” vale só para a aba aberta.

| Aba | Opção | Valores | Padrão |
|---|---|---|---|
| Som | Volume geral, limpeza e lixo, som da praça, música | 0 a 100 | 80, 80, 60, 50 |
| Imagem | Qualidade (vale ao reiniciar) | Automática, leve, normal, alto | Automática |
| Imagem | Tela | Cheia, janela | Janela |
| Imagem | Limite de quadros | 30, 60, 120, sem limite | Sem limite |
| Imagem | Campo de visão | 60 a 100 graus | 75 |
| Jogo | Mostrar dicas, correr sempre | Sim, não | Sim, não |
| Imagem | Tamanho da interface (só o que aparece jogando) | 50 a 140% | 100% |
| Controles | Sensibilidade | 1 a 10 | 5 |
| Controles | Inverter olhar vertical | Sim, não | Não |
| Acessibilidade | Limpar | Segurando o botão, um clique liga e desliga | Segurando |
| Acessibilidade | Tremor da tela | 0 a 100% | 50% |
| Acessibilidade | Reduzir brilhos | Sim, não | Não |

A qualidade tem 3 níveis, em **Opções > Vídeo > Qualidade**: automática, leve, normal e alta. A troca vale na próxima vez que o jogo abrir. Os três têm a mesma cara; mudam só a nitidez e a distância. Os números estão em `src/configuracao/qualidade/niveis.ts`.

| | Leve | Normal | Alta |
|---|---|---|---|
| Resolução | 70 a 85% | até 100%, desce sozinha até 70% | 100%, até 1,5 em tela densa |
| Reflexo | 384 px, a cada 3 quadros | 640, a cada 2 | 1024, todo quadro |
| Sombra | 1024 | 2048 | 4096 |
| Modelo normal até | 5 m | 9 m | 25 m |

No automático, o jogo lê o nome da placa de vídeo: "Basic Render", "SwiftShader", "llvmpipe" ou "software" começa na leve e mostra um aviso fechável explicando como ligar a aceleração gráfica; qualquer outra começa na normal. Se o jogo ficar lento (menos de 40 quadros por segundo: 5 s no automático, 10 s seguidos com nível escolhido), aparece uma sugestão de baixar o nível. Ele nunca troca de nível sozinho. Cada nível também define o máximo de peças soltas na pilha: 60, 110 e 150. A prateleira só desenha os raros quando o jogador está a menos de 12 m dela. O material é um só, com a luz no vértice e a sombra de contato gravada (`make luz`).

### Acessibilidade

| Opção | O que faz | Padrão |
|---|---|---|
| Puxar sem segurar | Um clique liga, outro desliga | Desligado |
| Tremor da tela | 0 a 100% | 50% |
| Balanço ao andar | Sim, não | Não |
| Tamanho do texto | Normal, grande, muito grande | Normal |
| Contorno nos raros | Linha forte, sem depender da cor | Ligado |
| Reduzir brilhos | Diminui flashes e partículas | Desligado |

## Controles

O jogo inteiro usa poucos botões e funciona com teclado e mouse ou com controle.

| Ação | Teclado e mouse | Controle |
|---|---|---|
| Andar | W A S D | Analógico esquerdo |
| Olhar | Mouse | Analógico direito |
| Puxar lixo | Segurar botão esquerdo | Segurar gatilho direito |
| Varrer os soltos à frente | Segurar botão direito | Segurar gatilho esquerdo (LT) |
| Correr (segurar) | Shift | Clique do analógico esquerdo (L3) |
| Interagir: vender, loja, coleção | E | X |
| Pular | Espaço | A |
| Agachar e deslizar | Ctrl esquerdo ou C | B |
| Pausar | Esc | Start |

Andar também com as setas. Opção "Correr sempre": Shift passa a andar.
| Navegar nos menus | Mouse ou setas | Direcional |
| Confirmar | Clique ou Enter | A |
| Voltar | Esc | B |

Anda a 4,2 m/s, corre a 6,8 e agacha a 2,2, sem gastar nada; com a água acima de 20 cm sobre o chão, 8% mais devagar. As Botas multiplicam as velocidades, com teto de 9 m/s. A resposta é rápida (90% da velocidade em 0,18 s). Pulo de 0,93 m (gravidade 17), com 0,12 s de tolerância ao sair da borda e 0,13 s de pulo antecipado. Sobe-se qualquer degrau de até 0,75 m andando, então a calçada (0,6 m) não pede escada; descer é andar para fora. Agachar correndo desliza 8,6 m/s por 0,65 s (cerca de 4 m) e cata os soltos por onde passa, até encher a mochila. Ao correr, o campo de visão abre 4° (desligado quando o tremor da tela está em zero).

Segurar o botão puxa no ritmo da melhoria de Velocidade. Clicar rápido não passa desse ritmo, para não cansar a mão nem estragar o equilíbrio.

### Mira

| Forma | Significado |
|---|---|
| Ponto branco | Nada para fazer aqui |
| Mão aberta | Dá para puxar |
| Mochila vermelha | Mochila cheia, hora de vender |

## Como cada sistema se comporta

### Entupimento

- É uma pilha redonda, com 8 m de largura e 4 m de altura, encaixada sobre o bueiro.
- Só a camada atual pode ser puxada, sempre de cima para baixo.
- As 10.000 peças não aparecem todas ao mesmo tempo. A superfície mostra umas 150 soltas, e um bloco único representa o resto.
- A peça mirada treme e solta partículas conforme perde resistência.
- O dano feito numa peça continua lá se o jogador sair para vender.
- Quando uma camada acaba, o jogo não para. Um aviso passa na tela e a próxima já aparece.

### Água e plataforma

- A água começa com 4 m de profundidade e baixa 50 cm por camada, aos poucos.
- Uma plataforma flutuante cerca o entupimento e desce junto com a água.
- Uma rampa flutuante liga a plataforma à calçada, então o jogador nunca se molha nem fica preso.
- A cor da água muda de verde escuro para azul claro ao longo do jogo.

### Mochila

- Cada peça puxada voa para a mochila e ocupa 1 espaço, seja qual for o material.
- Mochila cheia bloqueia a puxada, muda a mira e toca um som curto.
- Raros não ocupam espaço.

### Coleta

- O jogador chega à caçamba, aperta E e tudo é vendido de uma vez.
- As peças voam para dentro em até 2,5 segundos, com o dinheiro subindo.
- Uma viagem de ida e volta, com a venda, leva 14 segundos no início e 7,4 com as Botas no máximo.

### Loja

- Mostra as 5 melhorias, com nível, efeito atual, próximo efeito e preço.
- O que dá para comprar fica aceso. O resto mostra quanto falta.
- A compra é imediata, sem confirmação, e não pode ser desfeita.

### Raros

- Há 3 por camada, em posições sorteadas a cada jogo novo.
- Brilham e fazem um som fraco quando o jogador chega perto.
- Pagam na hora e aparecem na prateleira.
- Nunca se perdem: a camada só termina depois que os 3 foram achados.

### Bloco final

- Depois da última peça de concreto sobra um tampão no cano, fora da conta dos 10.000.
- O jogador segura o botão por 5 segundos para arrancá-lo, com som e tremor crescendo.
- A água desce num redemoinho de 15 segundos, a música abre e o resultado aparece.

## Lista de modelos 3D

O jogo completo usa 84 modelos. Todos estão prontos em GLB e usam a mesma paleta de cores.

### Entupimento e lixos (36)

| Grupo | Modelos | Quantidade |
|---|---|---|
| Bueiro | Moldura com grade, cano aberto, tampão final | 3 |
| Folhas | Folha larga, folha fina, galho com folhas | 3 |
| Sacolas | Saco preto, sacola branca, sacola rasgada | 3 |
| Garrafas | Garrafa, garrafa amassada, lata, galão | 4 |
| Lama | Bolota pequena, bolota grande, placa seca | 3 |
| Madeira | Tábua, caixote quebrado, tronco | 3 |
| Pneus | Pneu de carro, pneu de moto | 2 |
| Metal | Cano, chapa torta, engrenagem, calota | 4 |
| Concreto | Bloco, pedaço com ferro, pedra | 3 |
| Bloco de cada camada | Um por material, vai diminuindo | 8 |

### Ferramentas (5)

| Ferramenta | Descrição |
|---|---|
| Mão | Luva de borracha amarela |
| Pá | Cabo de madeira, lâmina de metal, punho vermelho |
| Gancho | Haste longa com garra tripla |
| Mangueira | Bico de pressão laranja com jato |
| Sucção industrial | Tubo largo preto, com motor amarelo nas costas |

### Cenário (16)

| Modelo | Observação |
|---|---|
| Piso da praça | Desenho em círculos em volta do bueiro, com degraus |
| Calçada | Borda onde ficam a coleta e a loja |
| Plataforma e rampa flutuantes | Madeira com boias laranja |
| Poste | 3,9 m, acende no final |
| Árvore | 3,8 m, plantada no canteiro |
| Canteiro | 80 cm de altura |
| Banca de jornal | Azul, com toldo e balcão |
| Carro | Compacto, sem marca |
| Banco de praça | Madeira e ferro |
| Bicicleta | Em pé, apoiada no descanso |
| Cone e lixeira | 2 modelos de enfeite |
| Caminhão de sucção | Parado na rua, só enfeite |
| Prédios de fundo | 3 modelos simples, repetidos em volta |

### Pontos de uso (3)

- **Coleta:** caçamba amarela com balança e visor de dinheiro
- **Loja:** barraca com as ferramentas penduradas
- **Prateleira:** 24 espaços, com a silhueta de cada raro

### Raros (24)

A lista está em [jogo.md](jogo.md#lixos-raros-e-conquistas). Todos têm acabamento dourado. A bicicleta rara reaproveita o modelo do cenário.

### Limites por modelo

| Tipo | Máximo de triângulos |
|---|---|
| Peça de lixo | 900 |
| Raro | 5.000 |
| Cenário comum | 6.000 |
| Ferramenta | 10.000 |
| Peça de destaque: banca, carro, caminhão, praça, plataforma, coleta, loja | 20.000 |
| Bloco de camada | 38.000 |

Todos são entregues em GLB, em metros e com o ponto de origem na base.

## Animações e efeitos visuais

São 20 animações curtas e 14 efeitos. A maior parte do prazer do jogo vem daqui, então eles entram já na primeira versão.

### Animações (20)

| Item | Animações | Quantidade |
|---|---|---|
| Cada uma das 5 ferramentas | Parada, puxando, entrando em cena | 15 |
| Tampão final | Resiste, racha e salta | 1 |
| Caçamba | Balança ao receber lixo | 1 |
| Árvore | Balança com o vento | 1 |
| Raro | Gira ao ser encontrado | 1 |
| Câmera do final | Sobe e mostra a praça inteira | 1 |

### Efeitos (14)

| Efeito | Quando aparece |
|---|---|
| Respingo de água | Toda puxada |
| Folhas voando | Camadas 1 e 2 |
| Lama espirrando | Camada 4 |
| Lascas de madeira | Camada 5 |
| Faíscas | Camada 7 |
| Poeira de concreto | Camada 8 |
| Jato de água | Mangueira |
| Vento de sucção | Sucção industrial |
| Moedas subindo | Venda |
| Brilho dourado | Raro por perto ou encontrado |
| Onda na água | Camada terminada |
| Estouro de luz | Melhoria comprada ou ferramenta nova |
| Redemoinho | Final |
| Confete | Tela de resultado |

## Ícones, fontes e imagens de interface

A interface usa painéis grafite quase opacos, cantos arredondados e botões amarelos com texto escuro.

### Ícones do jogo (52)

| Grupo | Quantidade |
|---|---|
| Melhorias: Força, Velocidade, Mochila, Preço, Botas | 5 |
| Ferramentas | 5 |
| Camadas | 8 |
| Raros | 24 |
| Interface: dinheiro, mochila, cadeado, engrenagem, som, sair, certo | 7 |
| Miras | 3 |

Todos têm formas cheias e contorno grosso, e precisam ser legíveis em 32 pixels.

### Conquistas (19)

Cada conquista precisa de uma imagem colorida e uma cinza, 38 no total: 4 por quantidade de lixo, 8 por camada, 4 por ferramenta nova, 1 pelos raros, 1 por nível máximo e 1 por tempo.

### Fontes

- **Títulos e contador:** Baloo 2, em negrito
- **Textos e números pequenos:** Nunito
- **Tamanho mínimo:** 24 pixels em uma tela de 1080p

As duas são gratuitas e têm acentos do português. A licença deve ser conferida antes do lançamento.

### Imagens para a loja

- Logo do jogo, em português e em inglês
- Capas da Steam, nos tamanhos pedidos por ela na época do envio
- Ícone do programa
- 6 a 8 capturas de tela
- 1 trailer de 30 a 45 segundos, com a água baixando nos primeiros 3 segundos

## Sons e músicas

São 78 efeitos e 5 músicas. O som de puxar toca milhares de vezes, por isso cada material tem variações e o tom muda um pouco a cada vez.

### Efeitos (78)

| Grupo | Sons | Quantidade |
|---|---|---|
| Puxar | 4 variações para cada um dos 8 materiais | 32 |
| Peça soltando | 3 variações para cada um dos 8 materiais | 24 |
| Ferramentas | 1 som próprio para cada | 5 |
| Água | Parada, baixando, redemoinho | 3 |
| Passos | Calçada, plataforma de madeira | 2 |
| Ambiente | Cidade e pássaros | 1 |
| Caçamba | Lixo caindo | 1 |
| Interface | Botão, compra, sem dinheiro, moedas, mochila cheia | 5 |
| Prêmios | Raro, camada completa, ferramenta nova, conquista, contagem final | 5 |

### Como cada material soa

| Material | Som |
|---|---|
| Folhas | Leve e molhado |
| Sacolas | Plástico amassando |
| Garrafas | Estalo oco |
| Lama | Sucção grudenta |
| Madeira | Rangido e estalo |
| Pneus | Borracha esticando |
| Metal | Raspada e tinido |
| Concreto | Racha grave |

### Músicas (5)

| Música | Clima |
|---|---|
| Menu | Violão leve |
| Jogo, camadas 1 e 2 | Calma, poucos instrumentos |
| Jogo, camadas 3 a 5 | A mesma melodia, com percussão |
| Jogo, camadas 6 a 8 | A mesma melodia, completa e animada |
| Final | A melodia aberta, por 1 minuto |

## Idiomas, salvamento e desempenho

### Idiomas

O jogo sai em português, inglês e espanhol. Os textos são curtos: menus, 4 dicas, nomes de itens e conquistas. Não há voz.

### Salvamento

- Existe um único jogo salvo por jogador.
- O jogo salva depois de cada venda, de cada compra, de cada área limpa e ao sair.
- Versão 5 do arquivo: guarda a semente, o que falta de cada alvo (peças e dano, na ordem do sorteio), os soltos que foram varridos (com posição), dinheiro, níveis, mochila, raros, posição, tempo e estatísticas. Opções, conquistas e o melhor tempo ficam em arquivos à parte.
- Um número de versão do mapa vai junto: se o sorteio ou as quantidades mudarem, ele sobe e o arquivo antigo deixa de servir.
- Partida das versões 1 a 4 (jogo de um ponto só) não tem equivalente: o jogo guarda uma cópia (`save.broken.vN`), começa novo e avisa no menu. Opções e conquistas continuam; o melhor tempo antigo não vale e sai.
- “Novo jogo” pede confirmação antes de apagar o anterior.

### Desempenho

| Item | Meta |
|---|---|
| Computador simples, com vídeo integrado | 60 quadros por segundo em 1080p, na qualidade média |
| Triângulos na tela | Até 350 mil no PC e 120 mil no celular, com versões leves |
| Tamanho do jogo | Até 1 GB |
| Tempo para abrir | Até 10 segundos |

Medido em 23/12/2026 (ver `docs/historico/progresso/relatorios/desempenho-lote-2.md`): com placa, 60 quadros em todos os níveis; sem placa, só a mínima e a baixa passam de 30 na média. Os modelos leves já existem em `public/models-light/` (mínima e baixa), com 171 mil triângulos no total contra 574 mil dos originais.

## Total de assets e ordem de produção

A primeira versão precisa de 30 dos 84 modelos: a praça é montada inteira desde o começo. O resto só começa se o teste der certo.

| Tipo | Jogo completo | Primeira versão |
|---|---|---|
| Modelos 3D | 84 | 30 |
| Animações | 20 | 7 |
| Efeitos visuais | 14 | 6 |
| Ícones | 52 | 19 |
| Efeitos sonoros | 78 | 28 |
| Músicas | 5 | 1 |
| Telas | 11 | 6 |

### O que entra na primeira versão

- [ ] **Entupimento:** bueiro gigante, 3 folhas, 3 sacolas e 2 blocos de camada
- [ ] **Ferramentas:** mão e pá
- [ ] **Cenário:** os 16 modelos da praça, com prédios, carro, bancos e caminhão
- [ ] **Pontos de uso:** coleta e loja
- [ ] **Animações:** 3 da mão, 3 da pá e a caçamba
- [ ] **Efeitos:** respingo, folhas, moedas, onda, estouro de luz e redemoinho
- [ ] **Ícones:** 5 melhorias, 2 ferramentas, 2 camadas, 7 de interface e 3 miras
- [ ] **Sons:** puxar e soltar de 2 materiais, 2 ferramentas, água, passos, ambiente, caçamba e 5 de interface
- [ ] **Telas:** menu, praça, loja, pausa, opções e resultado

### Ordem

1. Praça com formas simples, sem arte, para testar tamanho e distância
2. Puxar, com som e efeito, até ficar gostoso
3. Coleta, loja e melhorias
4. Modelos e luz da primeira versão
5. Menus e opções
6. Teste com pessoas
7. Outras 6 camadas, raros, conquistas e idiomas

## Ferramentas de chão e placar (lote 6)

- Os modelos são gerados por `art/geradores/modelos/floor_tools.py`. Cada ferramenta tem a cabeça (origem no meio da borda que toca o chão, lado visível em +Z) e, menos as máquinas, o cabo `handle`, de 1 m, que o jogo aponta para a mão e estica só no comprimento.
- A cabeça só é alargada na largura (largura do nível ÷ largura do modelo, em `config/floor-tools.ts`).
- Usam a paleta sem lodo nem detalhe de cenário (variante `HELD` do material).
- O placar é `props/scoreboard`; o jogo desenha na parte `screen`.

## A cidade em três regiões (lotes 9 e 10)

- **Regiões:** `sim/regions.ts` guarda o estado de cada região (`areas`, `targets`, `sludge`, `revival`) e só `enterRegion` troca a atual. O arquivo salvo leva a região atual e as outras. `sim/region-data.ts` entrega os dados fixos de cada uma (mapa, áreas, consertos, lojas, chão).
- **Desenho:** `render/region-host.ts` monta a região de fora e a solta ao sair; a praça só se esconde. Os modelos da região carregam antes de entrar (`prepareRegion`), também ao abrir uma partida salva lá.
- **Portões e cortina:** `sim/regions.ts` (`nearbyPortal`, `openRegion`) e `ui/hud` (cortina e mapa da cidade, tecla M).
- **Carrinho, barracas, plantas:** `sim/cart.ts`, `sim/stalls.ts`; barracas e plantas são consertos sem peça quebrada (`SLOT_ACTIONS` em `config/regions.ts`, mostrados por `render/market-stalls.ts`).
- **Final:** `sim/finale.ts`: o bueiro da praça é o primeiro final e `settleCity` encerra com as três regiões limpas.
- **Níveis:** `toolLevelCap` e `upgradeCap` limitam os níveis pela quantidade de regiões abertas.
- **Brinquedos e bancos:** `sim/toys.ts` (E perto de brinquedo montado, do coreto ou de banco consertado) e `render/toy-ride.ts` (o passeio da câmera). O estado de uso (`state.toys`) não é salvo.
- **Regar e adubo:** `sim/watering.ts` (jato da mangueira numa muda recém-plantada) e `sim/repairs.ts` (`earnCompost`, `canPay`): no parque o conserto da planta se paga com adubo, que vem das folhas e da lama. O adubo é salvo com a região (`revival.compost`).
- **Vida da região:** `render/park-life.ts` (borboletas, luzes do coreto, luz quente do sol, crianças nos brinquedos) e `render/market-life.ts` (bandeirinhas, caixas, balança e vendedores). Os dois são montados e soltos junto com a região em `render/region-view.ts`.
- **Carga:** perto do portão de uma região aberta (15 m, `PORTAL.preloadMeters`) o jogo já baixa os modelos dela (`createGatePreload` em `app/session.ts`).
- **Objetos grandes:** `sim/targets.ts` (`applyBigEffect`) dá dinheiro ou lava em volta; `render/coin-burst.ts` desenha as moedas que saltam.
