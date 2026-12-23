# Roadmap — Lote 1: primeira versão jogável

> Substitua este arquivo na raiz (`ROADMAP.md`) a cada novo lote.
> O histórico concluído não fica aqui — ele vive em `docs/progresso/`.
> Próximos lotes: `docs/roadmaps/lote-2.md` e `docs/roadmaps/lote-3.md`
> Spec: [docs/jogo.md](docs/jogo.md) e [docs/tecnico.md](docs/tecnico.md) · regras: [CLAUDE.md](CLAUDE.md)

**Numeração:** tópicos 1–20.

**Meta do lote:** 500 lixos, camadas 1 e 2, cerca de 18 minutos de jogo no navegador. Ao final, decidir se o jogo continua, muda ou para.

## Como trabalhar em cada tópico

1. Faça **um tópico por vez**, na ordem. Confira antes o campo "Depende de".
2. Mexa **só nos arquivos listados** em "Criar" e "Modificar". Precisou de outro? Pare, explique o motivo e peça aprovação. Arquivo de teste do próprio tópico é sempre permitido.
3. O campo "Não entra aqui" é uma barreira. Se surgir uma ideia boa, anote no fim da resposta, sem fazer.
4. Biblioteca nova só com aprovação.
5. Ao terminar: `npm run check`, abrir o jogo e registrar: marcar o checklist, rodar `npm run progresso`, preencher o tópico em `docs/progresso/PROGRESSO_ROADMAP_N.md` e conferir com `npm run progresso:check`. O tópico só fecha com o registro completo.
6. Nomes de função citados aqui são sugestão. As responsabilidades de cada arquivo, não.

## Índice

| #   | Tópico                               | Área principal      |
| --- | ------------------------------------ | ------------------- |
| 1   | Base do projeto e checagens          | raiz                |
| 2   | Números do jogo em um lugar só       | `config/`           |
| 3   | Regras de puxar e das camadas        | `sim/`              |
| 4   | Regras de mochila, venda e melhorias | `sim/`              |
| 5   | Jogador automático                   | `tests/`            |
| 6   | Ciclo principal com tempo fixo       | `app/`              |
| 7   | Carregador de modelos e paleta única | `render/`           |
| 8   | Praça montada, com luz e céu         | `render/`           |
| 9   | Água que desce                       | `sim/`, `render/`   |
| 10  | Entrada por ações                    | `input/`            |
| 11  | Andar, olhar e não atravessar        | `sim/`, `render/`   |
| 12  | Mira e puxar                         | `render/`           |
| 13  | Sensação de puxar                    | `render/`, `audio/` |
| 14  | Plataforma e rampa seguem a água     | `render/`, `sim/`   |
| 15  | Coleta e venda                       | `render/`, `app/`   |
| 16  | Loja de melhorias                    | `ui/`               |
| 17  | Informações na tela e dicas          | `ui/`               |
| 18  | Menu, pausa, opções e resultado      | `ui/`, `app/`       |
| 19  | Salvamento automático                | `platform/`         |
| 20  | Desempenho e teste com pessoas       | todas               |

## Checklist

- [x] **1. Base do projeto e checagens**
- [x] **2. Números do jogo em um lugar só**
- [x] **3. Regras de puxar e das camadas**
- [ ] **4. Regras de mochila, venda e melhorias**
- [ ] **5. Jogador automático**
- [ ] **6. Ciclo principal com tempo fixo**
- [ ] **7. Carregador de modelos e paleta única**
- [ ] **8. Praça montada, com luz e céu**
- [ ] **9. Água que desce**
- [ ] **10. Entrada por ações**
- [ ] **11. Andar, olhar e não atravessar**
- [ ] **12. Mira e puxar**
- [ ] **13. Sensação de puxar**
- [ ] **14. Plataforma e rampa seguem a água**
- [ ] **15. Coleta e venda**
- [ ] **16. Loja de melhorias**
- [ ] **17. Informações na tela e dicas**
- [ ] **18. Menu, pausa, opções e resultado**
- [ ] **19. Salvamento automático**
- [ ] **20. Desempenho e teste com pessoas**

## Detalhamento

### Tópico 1 — Base do projeto e checagens

**O que existe hoje:** pastas, configurações, 84 modelos, documentos e uma página que mostra "Projeto funcionando". O Biome já barra importação proibida entre pastas. Nenhum código do jogo.

**Por que importa:** uma configuração pode ser afrouxada sem ninguém perceber. Um teste separado garante que a regra das pastas continua valendo.

**O que precisa acontecer:** a regra de pastas é conferida por um teste, e todos os comandos rodam no seu computador.

**Depende de:** nada.

**Criar:**
- `tests/architecture.test.ts` — confirma que cada pasta só importa o que pode

**Modificar:**
- `vite.config.ts` — remover `passWithNoTests`, porque agora existe teste

**Como fazer:**
1. Rodar `make setup` e `make check`. Se algo falhar, resolver antes de seguir.
2. No teste, ler os arquivos `.ts` de `src/`, extrair os `import` e comparar com uma tabela igual à do `CLAUDE.md`. Separar a função que confere, para poder testá-la com texto.
3. Pasta nova dentro de `src/` que não esteja na tabela deve reprovar.
4. Provar o bloqueio nos dois lugares com um arquivo errado temporário: `make lint` e `make test` precisam falhar. Apagar depois.

**Não entra aqui:** Three.js na tela, Electron, Capacitor.

**Testes:** o de arquitetura passa e falha de propósito com o arquivo errado.

**Pronto quando:** `make dev`, `make check` e `make build` rodam sem erro no seu computador.

---

### Tópico 2 — Números do jogo em um lugar só

**O que existe hoje:** resistências, valores, preços e tempos estão em tabelas nos documentos.

**Por que importa:** número espalhado no código torna impossível ajustar o ritmo sem quebrar outra coisa.

**O que precisa acontecer:** todos os números de `docs/jogo.md` viram dados tipados, e o resto do código só lê dali.

**Depende de:** 1.

**Criar:**

- `src/config/layers.ts` — as 8 camadas: nome, peças, resistência, valor e modelos usados
- `src/config/upgrades.ts` — as 5 melhorias: níveis, valor inicial, efeito por nível, preço inicial e aumento
- `src/config/tools.ts` — nível de Força em que cada ferramenta aparece: 0, 4, 8, 12 e 16
- `src/config/timing.ts` — duração do passo, limite de passos por quadro e tempo de venda
- `src/config/world.ts` — medidas da praça, alturas da água e distância até a coleta
- `src/config/build.ts` — `ACTIVE_LAYERS = 2`, que limita o jogo a esta versão
- `tests/config/config.test.ts`

**Modificar:** nenhum.

**Como fazer:**

1. Declarar com `as const satisfies` para o TypeScript conhecer os nomes exatos, como `'strength' | 'speed' | 'backpack' | 'price' | 'boots'`.
2. Unidade no nome: `tripSeconds`, `waterDropMeters`, `growthPerLevel`.
3. Guardar regra, não tabela pronta: preço do nível é `base × aumento ^ nível`, calculado em `sim/`.
4. Aqui não há função de jogo, só dados e tipos.

**Não entra aqui:** cálculo de efeito, volumes de som, qualidade gráfica.

**Testes:** peças somam 10.000; as duas primeiras camadas somam 500; níveis somam 60; resistência e valor sempre crescem.

**Pronto quando:** nenhum número de equilíbrio existe fora de `config/`.

---

### Tópico 3 — Regras de puxar e das camadas

**O que existe hoje:** a regra está descrita, sem código.

**Por que importa:** é o coração do jogo. Precisa funcionar e ser testada antes de existir qualquer imagem.

**O que precisa acontecer:** o estado do jogo existe e uma puxada tira peças, com dano que passa de uma para outra.

**Depende de:** 2.

**Criar:**

- `src/sim/state.ts` — tipo `GameState` e `createInitialState(seed)`
- `src/sim/actions.ts` — tipo `Action`: `pull`, `sell`, `buyUpgrade`
- `src/sim/events.ts` — tipo `GameEvent`: `pieceRemoved`, `pieceHit`, `layerCleared`, `backpackFull`
- `src/sim/clog.ts` — `applyPull`, a conta de dano
- `src/sim/step.ts` — `step(state, actions, dtSeconds)` avança o jogo e devolve os eventos
- `tests/sim/clog.test.ts`

**Modificar:** nenhum.

**Como fazer:**

1. O estado guarda: camada atual, peças restantes nela, dano acumulado na peça da vez e tempo até a próxima puxada.
2. Calcular as peças removidas com divisão, não com laço por peça: `(dano guardado + Força) / resistência`, limitado pelo espaço na mochila e pelo que resta na camada.
3. Se a camada acabar no meio da puxada, a sobra continua na próxima, com a resistência dela.
4. Se a mochila encher, descartar a sobra e emitir `backpackFull` uma vez.
5. Segurar `pull` repete no ritmo da Velocidade. O tempo de espera fica no estado, não na entrada.
6. `step` é o **único** lugar que muda o `GameState`.
7. Respeitar `ACTIVE_LAYERS`: ao terminar a última camada ativa, marcar `finished`.

**Não entra aqui:** preço, loja, raros, qualquer coisa visual.

**Testes:** dano exato; dano que tira várias peças; dano que atravessa a camada; mochila cheia; ritmo de puxada em 10 segundos.

**Pronto quando:** um teste limpa as 2 camadas só chamando `step`.

---

### Tópico 4 — Regras de mochila, venda e melhorias

**O que existe hoje:** puxar funciona nos testes. Efeitos e preços já estão em `config/`.

**Por que importa:** é o que cria a sensação de evolução. Um erro de conta aqui estraga o ritmo do jogo inteiro.

**O que precisa acontecer:** encher, vender, comprar e ficar mais forte funciona por completo nas regras.

**Depende de:** 3.

**Criar:**

- `src/sim/stats.ts` — `getStats(levels)`: Força, Velocidade, capacidade, preço e tempo de viagem
- `src/sim/backpack.ts` — espaço livre e conteúdo por camada
- `src/sim/selling.ts` — `sellAll`
- `src/sim/upgrades.ts` — `getUpgradeCost`, `canBuy`, `buyUpgrade`
- `tests/sim/economy.test.ts`

**Modificar:**

- `src/sim/state.ts` — dinheiro, níveis e conteúdo da mochila
- `src/sim/events.ts` — `sold`, `upgradeBought`, `toolChanged`
- `src/sim/step.ts` — trata `sell` e `buyUpgrade`

**Como fazer:**

1. A mochila guarda **quantidade por camada**, porque uma viagem pode misturar materiais de valores diferentes.
2. Dinheiro é sempre número inteiro. Arredondar uma vez por venda, nunca por peça.
3. `getStats` é calculado a partir dos níveis. Não guardar Força no estado: guardar só o nível.
4. Compra inválida não muda nada e não gera erro.
5. `toolChanged` sai quando o novo nível de Força cruza um valor de `config/tools.ts`.

**Não entra aqui:** tela da loja, distância até a loja, raros.

**Testes:** preço de cada nível confere com o documento; não compra sem dinheiro nem além do máximo; venda mista soma certo; dinheiro nunca fica negativo em 1.000 ações sorteadas.

**Pronto quando:** as 5 melhorias mudam o resultado de `step` de forma visível nos testes.

---

### Tópico 5 — Jogador automático

**O que existe hoje:** as regras completas e uma simulação feita fora do projeto, com 1h55 para quem compra bem.

**Por que importa:** é a proteção contra um ajuste pequeno que faz o jogo zerar em 40 minutos.

**O que precisa acontecer:** um teste joga a partida inteira de 10.000 lixos usando as regras reais e reprova ritmo ruim.

**Depende de:** 4.

**Criar:**

- `src/config/balance-goals.ts` — limites aceitos de tempo e de espera
- `tests/bot/bot.ts` — joga usando só `Action`
- `tests/bot/strategies.ts` — compra bem, compra ao acaso e não compra
- `tests/bot/balance.test.ts`
- `tests/bot/report.ts` — tabela por camada, chamada por `npm run balance`

**Modificar:**

- `package.json` e `CLAUDE.md` — comando `balance`
- `src/sim/state.ts` — receber o número de camadas por parâmetro, para o teste usar 8

**Como fazer:**

1. O robô segura `pull` até encher, espera o tempo de viagem, vende, compra e volta.
2. "Compra bem" escolhe a melhoria com maior ganho de tempo por dinheiro gasto.
3. Para rodar rápido, avançar direto até a próxima puxada ou o fim da viagem, em vez de simular 60 passos por segundo.
4. Sorteios usam semente fixa, para o resultado ser igual sempre.
5. O relatório mostra: tempo por camada, compras a cada 15 minutos e maior espera.

**Não entra aqui:** mudar os números do jogo para passar no teste. Se falhar, mostrar a diferença e perguntar.

**Testes:** total entre 1h40 e 2h30; primeira compra em até 2 minutos; nenhuma espera acima de 8 minutos; roda em menos de 5 segundos.

**Pronto quando:** `npm run balance` imprime a tabela e o teste faz parte do `check`.

---

### Tópico 6 — Ciclo principal com tempo fixo

**O que existe hoje:** regras que só rodam em teste.

**Por que importa:** sem tempo fixo, o jogo anda em ritmo diferente em cada monitor.

**O que precisa acontecer:** o jogo roda no navegador, com regras a 60 passos por segundo e desenho na velocidade da tela.

**Depende de:** 4.

**Criar:**

- `src/app/loop.ts` — acumula tempo e chama passo e desenho
- `src/app/game.ts` — dono do `GameState`; junta ações, chama `step` e distribui eventos
- `src/app/event-bus.ts` — entrega eventos a quem se inscreveu
- `tests/app/loop.test.ts`

**Modificar:**

- `src/app/main.ts` — cria o jogo e inicia o ciclo

**Como fazer:**

1. Somar o tempo do quadro num acumulador. Enquanto houver tempo para um passo, rodar `step`.
2. No máximo 5 passos por quadro. O tempo que sobrar além disso é jogado fora.
3. Passar ao desenho uma fração de 0 a 1 entre o passo anterior e o atual, para o movimento ficar suave.
4. O relógio entra por parâmetro, para o teste controlar o tempo.
5. `visibilitychange` e `blur` pausam. Ao voltar, zerar o acumulador.
6. A lista de eventos é reaproveitada a cada passo, sem criar uma nova.

**Não entra aqui:** Three.js, telas, som.

**Testes:** 10 segundos dão o mesmo estado a 30, 60 e 144 quadros por segundo; uma pausa de 1 minuto não gera avanço.

**Pronto quando:** o console mostra o jogo avançando e pausando ao trocar de aba.

---

### Tópico 7 — Carregador de modelos e paleta única

**O que existe hoje:** 84 arquivos `.glb`, cada um com uma cópia da mesma paleta.

**Por que importa:** sem juntar a paleta, a placa de vídeo recebe dezenas de cópias iguais e o jogo perde desempenho à toa.

**O que precisa acontecer:** qualquer parte do desenho pede um modelo pelo nome e recebe a geometria já com o material compartilhado.

**Depende de:** 6.

**Criar:**

- `src/config/models.ts` — nome, caminho e grupo de carga (`lote1`, `lote2`) de cada modelo
- `src/render/renderer.ts` — `WebGLRenderer`, tamanho da tela e `pixelRatio` até 2
- `src/render/model-loader.ts` — carrega, guarda e entrega modelos
- `src/render/palette.ts` — material único e material de vidro
- `src/render/slots.ts` — lê os pontos de encaixe de um modelo
- `src/ui/screens/loading.ts` — barra de progresso
- `tests/config/models.test.ts`

**Modificar:**

- `src/app/main.ts` — carrega antes de iniciar o ciclo

**Como fazer:**

1. Usar `GLTFLoader`. O primeiro modelo carregado fornece o material da paleta; nos demais, trocar o material e chamar `dispose()` nas texturas repetidas.
2. Reconhecer o vidro pelo nome do material, `glass`.
3. As texturas da paleta usam filtro `NearestFilter`, sem mipmap. Sem isso, as cores vazam entre os quadradinhos.
4. `getModel(name)` devolve o original; quem precisa de cópia usa `clone()`, que divide a geometria.
5. `getSlots(name)` devolve posição e rotação dos nós vazios, como `slot-car`.
6. **Eixos:** os scripts de arte usam Z para cima. No jogo, Y é para cima, e a frente dos modelos fica em +Z.
7. Falha ao carregar mostra o nome do arquivo na tela, não uma tela preta.

**Não entra aqui:** montar a praça, níveis de detalhe, modelos de outros lotes.

**Testes:** todo caminho registrado existe em `public/models/`; nomes sem repetição.

**Pronto quando:** `renderer.info.memory.textures` mostra uma só paleta (3 texturas) com todos os modelos do lote carregados.

---

### Tópico 8 — Praça montada, com luz e céu

**O que existe hoje:** modelos carregando, tela vazia. A praça já foi montada em imagens, a partir dos mesmos arquivos.

**Por que importa:** mostra o tamanho e as distâncias reais. Se a praça for grande demais, andar vira tédio.

**O que precisa acontecer:** a praça inteira aparece no navegador, dentro do orçamento de desempenho.

**Depende de:** 7.

**Criar:**

- `src/render/scene.ts` — cria a cena e chama cada parte
- `src/render/plaza.ts` — posiciona cenário e pontos de uso pelos encaixes
- `src/render/buildings.ts` — prédios em volta, com repetição
- `src/render/lights.ts` — sol e luz ambiente
- `src/render/sky.ts` — cor do céu e neblina leve ao longe
- `src/render/debug-overlay.ts` — quadros, chamadas de desenho e triângulos
- `src/config/plaza-layout.ts` — só o que não tem encaixe: prédios, cones e lixeiras

**Modificar:**

- `src/app/main.ts` — cria a cena

**Como fazer:**

1. Usar os encaixes de `plaza-floor` e `sidewalk` para banca, carro, bancos, poste, coleta, loja e caminhão.
2. A árvore fica no encaixe do canteiro, a 0,66 m de altura.
3. Prédios, cones e lixeiras repetidos usam `InstancedMesh`.
4. Objetos parados: `matrixAutoUpdate = false`.
5. Só o sol faz sombra. Mapa de 2048, cobrindo a praça, atualizado só quando algo grande muda.
6. Saída em `SRGBColorSpace`. Comparar com as imagens de `art/previews/`.
7. O medidor só existe com `import.meta.env.DEV`.

**Não entra aqui:** água, jogador, clima que muda, animação da coleta.

**Testes:** conferência visual com 3 câmeras fixas; nenhum encaixe do layout sem modelo.

**Pronto quando:** até 200 chamadas de desenho, até 350 mil triângulos e a praça igual às imagens de referência em posição.

---

### Tópico 9 — Água que desce

**O que existe hoje:** a praça seca. A regra é 4 m no início e 50 cm a menos por camada.

**Por que importa:** a água baixando é a maior recompensa visual do jogo.

**O que precisa acontecer:** a altura da água vem das regras e o desenho a acompanha com suavidade.

**Depende de:** 4 e 8.

**Criar:**

- `src/sim/water.ts` — `getWaterLevel(state)`
- `src/render/water-view.ts` — o plano, as ondas e a cor
- `tests/sim/water.test.ts`

**Modificar:**

- `src/render/scene.ts` — inclui a água
- `src/config/world.ts` — cores e velocidade máxima da descida

**Como fazer:**

1. Altura = `4 − 0,5 × (camadas limpas + parte já limpa da camada atual)`. É um cálculo, não um valor guardado.
2. O desenho persegue a altura das regras com velocidade limitada. Assim uma puxada forte não causa salto.
3. Um plano único de 36 × 36 m, com ondas feitas no material, sem mover vértices no JavaScript.
4. Transparência em torno de 80%, `depthWrite` desligado e desenho depois do cenário.
5. Sem reflexo real da cena, porque exigiria desenhar tudo duas vezes.
6. Criar um atalho só de desenvolvimento para mudar a altura e conferir o que aparece em cada camada.

**Não entra aqui:** redemoinho, plataforma, cor mudando pelo progresso.

**Testes:** altura no início, no meio e no fim de cada camada; nunca sobe.

**Pronto quando:** os objetos surgem nas camadas da tabela do documento técnico e a água custa até 2 ms por quadro no PC simples.

---

### Tópico 10 — Entrada por ações

**O que existe hoje:** a tabela de controles.

**Por que importa:** se o código depender de tecla, colocar controle e toque depois exige refazer tudo.

**O que precisa acontecer:** o jogo recebe intenções, sem saber de onde vieram.

**Depende de:** 6.

**Criar:**

- `src/input/input-state.ts` — tipo com `move`, `look`, `pull`, `interact` e `pause`
- `src/input/bindings.ts` — tecla para ação, com os padrões
- `src/input/keyboard-mouse.ts` — escuta o navegador
- `src/input/input-manager.ts` — junta as fontes e entrega um estado por quadro
- `src/input/pointer-lock.ts` — prende e solta o mouse
- `tests/input/input-manager.test.ts`

**Modificar:**

- `src/app/game.ts` — lê a entrada antes de cada passo

**Como fazer:**

1. Separar **estado contínuo** (andar, puxar segurado) de **toque único** (interagir, pausar), que vale uma vez por aperto.
2. Usar `event.code`, não `event.key`, para funcionar em qualquer teclado.
3. O movimento do mouse acumula entre quadros e zera ao ser lido.
4. Em `blur` ou perda do mouse preso, soltar todas as teclas.
5. O navegador só prende o mouse depois de um clique. Prever um "clique para jogar".
6. Aqui ninguém chama `sim/` direto. Só entrega intenções.

**Não entra aqui:** controle de videogame, toque, tela de trocar teclas.

**Testes:** segurar e soltar; toque único não repete; perder o foco limpa tudo; duas teclas opostas se anulam.

**Pronto quando:** o console mostra as ações certas, e nenhum outro arquivo usa `addEventListener` de teclado.

---

### Tópico 11 — Andar, olhar e não atravessar

**O que existe hoje:** praça visível com câmera parada.

**Por que importa:** andar é o que mais se faz entre uma puxada e outra. Câmera ruim causa enjoo.

**O que precisa acontecer:** a pessoa anda em primeira pessoa pela calçada, rampa e plataforma, sem cair nem travar.

**Depende de:** 9 e 10.

**Criar:**

- `src/sim/walkable.ts` — `groundHeightAt(x, z, waterLevel)`, que devolve a altura ou "não pode"
- `src/sim/player.ts` — posição, direção e movimento
- `src/config/colliders.ts` — círculos e retângulos dos obstáculos na calçada
- `src/render/camera-rig.ts` — câmera na altura dos olhos, com suavização
- `tests/sim/player.test.ts`

**Modificar:**

- `src/sim/state.ts` — posição e direção do jogador
- `src/sim/step.ts` — aplica o movimento
- `src/sim/stats.ts` — velocidade a partir das Botas

**Como fazer:**

1. A área permitida é a soma de 3 formas simples: anel da calçada (altura 4,5 m), faixa da rampa (altura inclinada) e anel da plataforma (altura da água). Não usar a malha 3D para colisão.
2. Se o novo ponto não é permitido, tentar só o eixo X e depois só o Z. Isso faz deslizar na borda, em vez de travar.
3. Velocidade: `36 m ÷ (tempo de viagem − 2,5 s de venda)`. Dá 3,2 m/s no início e 7,3 no máximo.
4. Limitar o olhar vertical a 85 graus. Sem balanço de câmera por padrão.
5. A câmera interpola entre o passo anterior e o atual.
6. A pessoa começa no encaixe `player-start`, olhando para o entupimento.

**Não entra aqui:** pulo, corrida, física, a rampa girando (tópico 14).

**Testes:** percorrer a borda inteira sem sair; 10 mil passos sorteados sem cair; ida e volta à coleta no tempo previsto.

**Pronto quando:** dá para ir da calçada ao entupimento e voltar sem travar em nada.

---

### Tópico 12 — Mira e puxar

**O que existe hoje:** as regras do tópico 3, sem imagem, e um jogador que anda.

**Por que importa:** é a primeira vez que o jogo pode ser jogado.

**O que precisa acontecer:** a pessoa mira na pilha, segura o botão e as peças somem de verdade.

**Depende de:** 11.

**Criar:**

- `src/render/clog-view.ts` — bloco da camada atual, com altura conforme o que resta
- `src/render/loose-pieces.ts` — as 150 peças soltas sobre o bloco
- `src/render/tool-view.ts` — mão e pá presas à câmera
- `src/sim/aim.ts` — verifica se a mira alcança a pilha
- `src/ui/hud/crosshair.ts` — as 3 formas da mira
- `tests/sim/aim.test.ts`

**Modificar:**

- `src/render/scene.ts` — inclui pilha, peças e ferramenta
- `src/sim/step.ts` — só aceita `pull` com a mira na pilha

**Como fazer:**

1. Mira por conta: cruzar a linha do olhar com um cilindro de 4 m de raio na altura da pilha. **Não** testar contra a malha de 38 mil triângulos.
2. Peças soltas: um `InstancedMesh` por modelo de lixo da camada. Cada peça tem um espaço; ao sair, o espaço recebe outra em posição nova, crescendo de 0 a 1.
3. A peça da vez é a solta mais próxima do ponto mirado. Ela treme conforme o dano guardado.
4. O número de peças soltas é só aparência. A conta real está em `sim/`. Perto do fim da camada, diminuir as soltas até sobrar o número verdadeiro.
5. O bloco desce conforme a camada é limpa. O próximo aparece quando faltam 15%.
6. Só o bloco atual e, no fim, o próximo ficam visíveis.
7. A ferramenta é desenhada por último, para não entrar na parede.

**Não entra aqui:** partículas, sons, peça voando, outras ferramentas.

**Testes:** mira dentro, fora e longe demais; conferência visual do fim da camada.

**Pronto quando:** dá para limpar as 2 camadas jogando, com venda por atalho de desenvolvimento.

---

### Tópico 13 — Sensação de puxar

**O que existe hoje:** a puxada funciona, mas sem graça.

**Por que importa:** é a pergunta que o lote inteiro tenta responder. Sem prazer aqui, nenhum conteúdo salva o jogo.

**O que precisa acontecer:** cada puxada tem resposta de som, movimento e efeito, e fica boa de repetir.

**Depende de:** 12.

**Criar:**

- `src/render/particles.ts` — reserva única de partículas
- `src/render/flying-pieces.ts` — peça que vai da pilha até a mochila
- `src/render/camera-shake.ts` — tremor leve
- `src/config/feel.ts` — tempos, forças e quantidades de cada efeito
- `src/audio/audio-engine.ts` — carrega e toca com a Web Audio
- `src/audio/sound-reactions.ts` — liga evento a som
- `src/config/sounds.ts` — nome, arquivos, volume e variação de tom
- `public/audio/LICENSES.md` — origem e licença de cada som

**Modificar:**

- `src/app/main.ts` — inscreve efeitos e sons nos eventos
- `src/render/tool-view.ts` — recuo e volta da mão

**Como fazer:**

1. Ordem de cada puxada: a mão avança, a peça é esticada, solta com som, voa em curva e entra na mochila. Tudo em até 350 ms.
2. O efeito começa no **mesmo quadro** da puxada. Quem dá o ritmo são as regras, nunca a animação.
3. Partículas e peças voando têm número fixo, criado no carregamento. Acabou a reserva, reaproveitar a mais antiga.
4. Se uma puxada tirar 30 peças, mostrar até 6 voando e aumentar o som, em vez de desenhar 30.
5. Som: 4 variações por material, sem repetir a última, com tom entre 0,94 e 1,06. Limite de 24 ao mesmo tempo.
6. O navegador só libera áudio depois de um clique. Iniciar no "clique para jogar".
7. Todos os valores em `feel.ts`, com atualização na hora em desenvolvimento, para ajustar enquanto joga.
8. Sons provisórios são aceitos. Anotar origem e licença em `public/audio/LICENSES.md`.

**Não entra aqui:** sons das outras camadas, música, raros.

**Testes:** a reserva nunca cresce em 5 minutos puxando; nenhum objeto novo criado por quadro.

**Pronto quando:** você puxa por 2 minutos seguidos e ainda quer continuar. É um critério de gosto, então a decisão é sua.

---

### Tópico 14 — Plataforma e rampa seguem a água

**O que existe hoje:** plataforma parada. O modelo já tem a parte `ramp` separada, com eixo próprio.

**Por que importa:** é ela que mantém o jogador ao alcance do lixo enquanto a água baixa.

**O que precisa acontecer:** plataforma, rampa e área de andar descem juntas, sem tremor.

**Depende de:** 11 e 12.

**Criar:**

- `src/sim/platform.ts` — altura da plataforma e ângulo da rampa
- `src/render/platform-view.ts` — aplica altura, ângulo e um leve balanço
- `tests/sim/platform.test.ts`

**Modificar:**

- `src/sim/walkable.ts` — usa a altura e o ângulo novos
- `src/sim/player.ts` — corrige a altura do jogador quando o chão desce

**Como fazer:**

1. Ângulo = arco-tangente da diferença de altura até a calçada (4,5 m) dividida pela distância de 11,1 m.
2. **Uma fonte só:** o desenho e a colisão leem a mesma altura suavizada. Duas suavizações diferentes fazem o pé flutuar ou afundar.
3. Por isso a altura suavizada fica no estado e avança em `step`. Ajustar o tópico 9 para o desenho ler esse valor.
4. O balanço da água é só visual, com até 2 cm, e não entra na colisão.
5. Altura mínima da plataforma: 0,36 m, para não entrar no piso.

**Não entra aqui:** física de barco, remover a plataforma no final.

**Testes:** ângulo com água a 4, 2 e 0 m; jogador na rampa durante a descida nunca sai da área.

**Pronto quando:** dá para ficar na rampa e na plataforma durante a troca de camada sem tremer.

---

### Tópico 15 — Coleta e venda

**O que existe hoje:** caçamba com as partes `bin` e `needle` separadas e um ponto `drop-point`.

**Por que importa:** é o momento do pagamento, a recompensa de cada viagem.

**O que precisa acontecer:** chegar perto, apertar uma tecla e ver o lixo virar dinheiro.

**Depende de:** 13 e 14.

**Criar:**

- `src/sim/interactions.ts` — `getNearbyInteraction(state)`: coleta, loja ou nada
- `src/render/dumpster-view.ts` — balanço, ponteiro e peças caindo
- `src/config/interactions.ts` — raio de cada ponto de uso
- `tests/sim/interactions.test.ts`

**Modificar:**

- `src/app/game.ts` — transforma `interact` em `sell` quando perto da coleta
- `src/audio/sound-reactions.ts` — sons de queda e de moeda
- `src/render/scene.ts`

**Como fazer:**

1. Venda só vale perto da coleta e com algo na mochila. Quem decide é `sim/`.
2. O dinheiro entra **inteiro no início** da venda. O número subindo na tela é só visual.
3. Mostrar até 40 peças caindo em 2,5 segundos, seja qual for a quantidade vendida.
4. A pessoa pode sair andando durante a animação. Não travar o controle.
5. O visor do modelo é a parte `display`. Desenhar o valor numa textura pequena, atualizada até 10 vezes por segundo.

**Não entra aqui:** vender por partes, bônus, tela da loja.

**Testes:** longe não vende; mochila vazia não vende; valor pago igual ao de `sellAll`; apertar duas vezes não paga duas vezes.

**Pronto quando:** o ciclo puxar, andar, vender funciona sem nenhum atalho.

---

### Tópico 16 — Loja de melhorias

**O que existe hoje:** o modelo da barraca, as regras de compra e o dinheiro entrando.

**Por que importa:** é onde a pessoa sente que está evoluindo e planeja o próximo passo.

**O que precisa acontecer:** abrir a loja, entender cada melhoria em segundos, comprar e sentir a diferença.

**Depende de:** 15.

**Criar:**

- `src/ui/ui-root.ts` — cria a camada de HTML sobre o jogo
- `src/ui/screens/shop.ts` — a tela
- `src/ui/components/upgrade-card.ts` — um cartão
- `src/ui/format.ts` — dinheiro curto: 1,2 mil, 3,4 mi
- `src/ui/styles/base.css` e `src/ui/styles/shop.css`
- `src/locales/pt-BR.ts` e `src/locales/index.ts` — textos e função `t()`
- `tests/ui/format.test.ts`

**Modificar:**

- `src/app/game.ts` — abre a loja com `interact` e pausa as regras
- `src/render/tool-view.ts` — troca da mão pela pá em `toolChanged`

**Como fazer:**

1. HTML e CSS puros, sem framework. A tela recebe um resumo do estado e devolve `buyUpgrade` por uma função.
2. Cada cartão mostra nível, efeito agora, efeito depois e preço. Ex.: "Mochila 10 → 13".
3. Três estados: dá para comprar, falta dinheiro (com o valor que falta) e nível máximo.
4. A tela não faz conta. Usa `getStats` e `getUpgradeCost`.
5. Atualizar só o que mudou, sem recriar os cartões a cada quadro.
6. Compra com som, brilho e cartão que dá um pulo curto. Sem janela de confirmação.
7. Soltar o mouse ao abrir e prender ao fechar. Esc fecha.

**Não entra aqui:** descrição longa, vender melhoria, comprar várias de uma vez.

**Testes:** formatação de números; o cartão certo em cada um dos 3 estados.

**Pronto quando:** alguém que nunca viu a loja compra a primeira melhoria sem ajuda.

---

### Tópico 17 — Informações na tela e dicas

**O que existe hoje:** só a mira. A posição de cada informação está no documento técnico.

**Por que importa:** o contador grande é a identidade do jogo e o que faz os vídeos se explicarem sozinhos.

**O que precisa acontecer:** a pessoa sempre sabe quanto falta, quanto tem e o que fazer agora.

**Depende de:** 16.

**Criar:**

- `src/ui/hud/hud.ts` — monta e atualiza o conjunto
- `src/ui/hud/counter.ts`, `layer-bar.ts`, `money.ts`, `backpack.ts`, `next-upgrade.ts`
- `src/ui/hud/hints.ts` — as 4 dicas
- `src/sim/hints.ts` — qual dica está ativa, a partir do que já foi feito
- `src/ui/styles/hud.css`
- `tests/sim/hints.test.ts`

**Modificar:**

- `src/sim/state.ts` — ações já feitas pela primeira vez
- `src/locales/pt-BR.ts`

**Como fazer:**

1. Atualizar o texto só quando o valor muda. Escrever no HTML a cada quadro custa caro.
2. O contador usa números de largura fixa (`tabular-nums`), para não tremer.
3. Usar `transform` para animar, nunca largura ou margem.
4. Dica aparece quando a ação faz sentido e some depois de feita: puxar, vender, comprar. A da coleção fica desligada neste lote.
5. "Próxima melhoria" mostra a mais barata ainda não comprada.
6. O contador começa no total das camadas ativas: 500 aqui, 10.000 no jogo completo.

**Não entra aqui:** aviso de conquista, mapa, versão para celular.

**Testes:** ordem das dicas; dica não volta depois de feita.

**Pronto quando:** legível em 1280 × 720 e 1920 × 1080, custando até 0,3 ms por quadro.

---

### Tópico 18 — Menu, pausa, opções e resultado

**O que existe hoje:** o jogo abre direto na praça.

**Por que importa:** quem testar precisa conseguir começar, pausar e ajustar o som sem ajuda.

**O que precisa acontecer:** existe um caminho completo do menu ao resultado e de volta.

**Depende de:** 17.

**Criar:**

- `src/app/screens.ts` — controla qual tela está ativa e quem pode ir para onde
- `src/ui/screens/menu.ts`, `pause.ts`, `options.ts`, `result.ts`, `confirm.ts`
- `src/config/settings.ts` — opções, limites e padrões
- `src/app/settings-store.ts` — lê, valida e avisa quem usa
- `src/audio/music.ts` — uma música em repetição
- `src/ui/styles/screens.css`
- `tests/app/screens.test.ts`

**Modificar:**

- `src/app/main.ts` — começa no menu
- `src/audio/audio-engine.ts` — volumes separados: geral, música, efeitos e ambiente
- `src/render/camera-rig.ts` — campo de visão e sensibilidade

**Como fazer:**

1. Tratar as telas como lista de estados com passagens permitidas. Só `screens.ts` troca de tela.
2. O fundo do menu é a própria praça, com câmera lenta. Não criar outra cena.
3. Opções valem na hora. Cada sistema se inscreve no `settings-store`.
4. Opções neste lote: volumes, sensibilidade, inverter eixo, campo de visão, tela cheia e tremor.
5. Navegação por teclado com foco visível. Esc sempre volta um passo.
6. O resultado aparece quando `finished` fica verdadeiro, com tempo total e melhorias compradas.

**Não entra aqui:** trocar teclas, créditos, idiomas, níveis de qualidade.

**Testes:** nenhuma passagem proibida; valor inválido de opção volta ao padrão.

**Pronto quando:** dá para abrir, jogar, pausar, mudar o som, terminar e recomeçar só com o teclado nos menus.

---

### Tópico 19 — Salvamento automático

**O que existe hoje:** fechar a aba perde tudo.

**Por que importa:** perder o progresso uma única vez basta para a pessoa desistir.

**O que precisa acontecer:** a partida volta exatamente de onde parou, mesmo depois de um fechamento brusco.

**Depende de:** 18.

**Criar:**

- `src/platform/platform.ts` — o que toda plataforma oferece: ler, gravar e apagar
- `src/platform/web.ts` — versão do navegador
- `src/platform/save-schema.ts` — formato, versão e validação
- `src/platform/migrations.ts` — conversões entre versões
- `src/app/autosave.ts` — quando salvar
- `tests/platform/save.test.ts` e `tests/platform/fixtures/`

**Modificar:**

- `src/app/main.ts` — carrega ao abrir
- `src/ui/screens/menu.ts` — "Continuar" só aparece se houver partida
- `src/ui/screens/confirm.ts` — aviso de "Novo jogo"

**Como fazer:**

1. Ler e gravar são funções assíncronas, mesmo no navegador, porque no PC e no Android serão.
2. Salvar só o necessário: camada, peças, dano, dinheiro, níveis, mochila, posição, tempo e semente. O que é calculado não entra.
3. O conteúdo lido é `unknown` até passar pela validação campo a campo.
4. Gravar numa segunda chave e só depois trocar pela principal, para não perder tudo se fechar no meio.
5. Salvar após venda, compra e camada, e em `visibilitychange`. No máximo uma vez por segundo.
6. Arquivo inválido: guardar cópia, avisar e oferecer jogo novo.
7. Opções ficam separadas da partida.

**Não entra aqui:** várias partidas, nuvem, exportar arquivo.

**Testes:** salvar e abrir dá o mesmo estado; arquivo cortado; campo com tipo errado; versão antiga convertida.

**Pronto quando:** fechar a aba em qualquer momento e reabrir perde no máximo a última viagem.

---

### Tópico 20 — Desempenho e teste com pessoas

**O que existe hoje:** a versão completa do lote, nunca medida em aparelho simples nem jogada por estranhos.

**Por que importa:** é a decisão de continuar, mudar ou parar, antes de gastar com o resto.

**O que precisa acontecer:** números reais de desempenho e observação real de pessoas jogando.

**Depende de:** todos os anteriores.

**Criar:**

- `src/render/perf-recorder.ts` — grava tempos de quadro em desenvolvimento
- `docs/progresso/relatorios/desempenho-lote-1.md` — tabela por aparelho
- `docs/progresso/relatorios/teste-lote-1.md` — roteiro, anotações e decisão

**Modificar:** só o necessário para corrigir o que a medição mostrar, com o arquivo citado no resumo.

**Como fazer:**

1. Medir a mesma volta de 3 minutos: praça parada, puxando sem parar, vendendo e trocando de camada.
2. Registrar a média e os 1% piores quadros. Média boa esconde travadinha.
3. Se passar do limite, atacar nesta ordem: chamadas de desenho, sombra, resolução, partículas, triângulos.
4. No celular, só abrir e medir. Não corrigir agora.
5. Publicar por link, sem página de loja.
6. No teste, não explicar nada e não ajudar. Anotar onde a pessoa para, erra ou sorri.
7. Perguntas no fim: "o que você tinha que fazer?", "em que momento cansou?" e "jogaria mais?".

**Não entra aqui:** conteúdo novo, mesmo que alguém peça. Anotar para o tópico 21.

**Testes:** 30 minutos jogando sem crescimento contínuo de memória.

**Pronto quando:** 60 quadros por segundo no PC simples e a decisão escrita.

**Continuar se:** 7 em cada 10 terminarem os 500 lixos e a maioria pedir para jogar mais.
