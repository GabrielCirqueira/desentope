# Otimizar em Three.js sem ficar feio

Pesquisa de 24/12/2026, em documentação, guias e estudos de caso. O que deu foi testado no protótipo do lote 5.

> **Como medi:** 1280 × 720, placa simulada por processador. Serve para comparar uma opção com a outra. **Não prevê quadros na Intel do dono.** Quem decide é a tecla M na máquina dele.

## O que mais importa

Existem dois tipos de lentidão, e o remédio de um não cura o outro:

| | Sintoma | Remédio |
|---|---|---|
| **Processador** | diminuir a janela não muda os quadros | menos chamadas de desenho, menos conta por quadro |
| **Placa de vídeo** | diminuir a janela aumenta os quadros | menos conta por ponto da tela, menos passadas |

**O nosso é placa.** Temos 58 chamadas, e as fontes aceitam de 100 a 500. No teste, a imagem a 70% caiu de 395 para 278 ms. Por isso, juntar mais objetos quase não ajudaria.

## Testado no protótipo

| Técnica | Resultado | Decisão |
|---|---|---|
| Suavizar as bordas numa passada no fim, em 8 bits, no lugar de 4 amostras | 447 → 242 ms parado em 4 vistas; 304 → 212 ms na volta do M | **Entra.** Perde: grade fina de varanda ao longe fica picotada |
| 2 amostras no lugar de 4 | 447 → 443 ms | Não vale aqui. Pode mudar em placa real |
| Desenhar do mais perto para o mais longe | cerca de 5%, até 12% numa vista cheia | **Entra.** Não muda a imagem |
| Passada só de profundidade antes | ficou igual ou pior | **Não entra**, apesar de muito recomendada |
| Desligar o reflexo da água | 395 → 385 ms | Manter o reflexo. É bonito e barato |
| Não refazer o reflexo quando a água está fora da vista | sem ganho nas vistas testadas | Entra. É simples e ajuda olhando para a rua |
| Fachadas sem a sujeira | 395 → 392 ms | Manter a sujeira |
| Imagem a 80% e 70% | 322 e 278 ms | Já temos, automático, só quando precisar |

O three.js já ordena objetos por distância, mas usa o ponto de origem de cada um. Nossos blocos de cenário têm todos a mesma origem, então a ordem saía aleatória.

## O que as fontes recomendam, e como estamos

| Técnica | Temos? | Tópico |
|---|---|---|
| Luz e sombra gravadas no que não se mexe | Sim, no protótipo | 82 |
| `InstancedMesh` para repetidos | Sim | — |
| Juntar cenário por blocos, não tudo num só | Sim, blocos de 14 m | 82 |
| Modelo simples ao longe | Sim, a partir de 9 m | 83 |
| Sombra só quando algo muda | Sim | 83 |
| Fundir as passadas de tela inteira | Sim: de várias para uma | 83 |
| Conta por vértice, não por ponto | Sim, na luz | 82 |
| Mapa de sujeira pequeno, lido pelo material | Sim, 512 × 512 | 84 e 85 |
| Resolução que se ajusta, com a interface sempre nítida | Sim | 83 |
| Não criar objetos na memória durante o quadro | **Falta conferir no jogo.** O protótipo ainda cria alguns | 99 |
| Preparar todos os materiais na tela de carregamento | **Falta** | 99 |
| Nunca ligar e desligar luz ou sombra durante o jogo | **Falta conferir** | 99 |
| Medir o pior quadro, e não só a média | **Falta** | 81 |
| Comprimir modelos com Meshopt | **Falta.** Só melhora a abertura | 99 |
| Texturas KTX2 | Não precisa: quase não usamos textura | — |
| `BatchedMesh` | Não precisa: 58 chamadas | — |

## O que não fazer

| Conselho comum | Por que não |
|---|---|
| Trocar para WebGPU | Há vários relatos de cena mais lenta que no WebGL, e um teste em Intel UHD deu WebGL na frente. Exigiria reescrever os materiais |
| Trocar de linguagem ou de engine | O peso está na placa de vídeo. O mesmo desenho pesaria igual |
| Sombra em tempo real em tudo | É o erro mais comum dos exemplos lentos |
| Empilhar efeitos: brilho, sombra de contato, desfoque | Cada um lê e escreve a tela inteira |
| Medir só na placa boa | Foi o que travou o lote 4 |
| `alpha: false` e `readPixels` | A Mozilla desaconselha os dois. O protótipo só usa `readPixels` ao medir |

## Jogos que rodam bem

| Jogo | Feito com | O que faz | O que copiar |
|---|---|---|---|
| **Messenger** (Abeto, 2025) | Three.js | Mundo pequeno e estilizado. Abre com 5,7 MB e chega a 17,5 MB. Um comentário relata quadros perfeitos num celular simples | Mundo pequeno e bem cuidado |
| **PolyTrack** (Kodub) | Three.js | Formas simples, sem textura e sem efeito de tela. Evita recompilar material durante o jogo | Preparar materiais antes |
| **Krunker** | Three.js e Electron, esteve na Steam | Tiro rápido com blocos simples. Descrito como bom até em PC fraco | A nossa combinação funciona |
| **Slow Roads** | Three.js | Junta a geometria de perto e reaproveita a memória. Detalhe alto só perto da estrada | Nada de criar memória no quadro |
| **Portfólio de Bruno Simon** (2025) | Three.js com WebGPU | 2.950 objetos em 24 chamadas. No nível baixo, sombra de 2048 para 512 e menos brilho | Repetidos em grupo. **Não copiar** as quase 20 passadas por quadro |

**Contraexemplo:** Fire Up the Stadium, o das cadeiras. Nas avaliações, uma RTX 3060 Ti fica a 100% no nível baixo, e há relato de travar depois de 15 a 20 minutos.

**Slow Roads avisa:** só 52% dos jogadores passam de 55 quadros, em boa parte por usarem aparelhos leves sem placa de vídeo. É um jogo de navegador, e parte dos dados vem de gente com a aceleração desligada, então na Steam o número deve ser melhor. Mesmo assim, PC simples não é exceção.

## Regra prática para o nosso jogo

1. Uma passada na tela, um reflexo pequeno e uma passada de bordas. Nada além disso.
2. Beleza vem de cor, luz gravada e composição. Isso custa zero por quadro.
3. Efeito novo só entra medido. Passou de 1 ms na Intel, precisa do sim do dono.
4. Medir andando, com o pior quadro anotado.

## Fontes

- Regras com números: https://docs.nodetool.ai/research/threejs-game-performance.html
- Mozilla: https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices
- Slow Roads: https://web.dev/case-studies/slow-roads · https://anslo.medium.com/slow-roads-tl-dr-a664ac6bce40
- Bruno Simon: https://rickcreates.com/design/r/2026-01-21-brunos-portfolio
- Messenger: https://webgpu.com/showcase/messenger/ · https://news.ycombinator.com/item?id=45396441
- PolyTrack: https://www.kodub.com/updates · https://marsrallychampionship.com/blog/racing-games-for-chromebook-browser
- Krunker: https://ioground.com/blog/the-history-behind-krunker-io · https://steamdb.info/app/1408720/info/
- WebGPU e WebGL: https://github.com/mrdoob/three.js/issues/30560 · https://discourse.threejs.org/t/webgpu-performance-issue/87939 · https://aestar.tech/en/blog-en/webgpu-vs-webgl-practical-three-js-performance-test-for-complex-3d-scenes/ (lido só no resumo da busca)
- Intel integrada: https://rapidmade.com/webgl-three-js-cad-rendering-optimization/
- Fire Up the Stadium: https://steamcommunity.com/app/5563270
