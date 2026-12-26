# Roadmap — Lote 3: praça aberta

> O histórico concluído não fica aqui — ele vive em `docs/progresso/`.
> Lançamento na Steam e no Android: `docs/roadmaps/lancamento.md`, pendente e sem data.
> Spec: [docs/jogo.md](../../referencia/jogo.md), [docs/tecnico.md](../../referencia/tecnico.md) e [docs/kit-modular.md](../../referencia/kit-modular.md) · regras: [CLAUDE.md](../../../CLAUDE.md)

**Numeração:** tópicos 41–60.

**Meta do lote:** trocar o entupimento de um ponto só por uma praça inteira para limpar, com 6 atividades, 8 áreas em ordem livre e os 10.000 lixos jogáveis do começo ao fim.

**O que continua:** ciclo principal, loja, venda, mochila, telas, opções, salvamento, conquistas, sons, níveis de qualidade e a janela em Electron.

**O que sai:** pilha central, plataforma flutuante, rampa que acompanha a água, camadas em sequência e a praça antiga em peça única.

**Portão:** no tópico 53 você joga e decide. Os tópicos 54 a 60 só começam depois do seu sim.

## Como trabalhar em cada tópico

1. Faça **um tópico por vez**, na ordem. Confira antes o campo "Depende de".
2. Mexa **só nos arquivos listados** em "Criar", "Modificar" e "Apagar". Precisou de outro? Pare, explique e peça aprovação. Testes, textos em `locales/` e o registro do próprio tópico são sempre permitidos.
3. **Antes de começar, confira se os arquivos citados existem com esse nome.** Os nomes vêm do registro de progresso.
4. "Não entra aqui" é uma barreira. Ideia nova vai para o fim da resposta, sem fazer.
5. Não deixe os dois jogos vivos ao mesmo tempo. Quando o tópico manda apagar, apague com os testes. Se algo que só muda num tópico futuro ainda usa o arquivo, deixe, anote no registro e apague quando o último uso sair. O jogo antigo está guardado na tag.
6. Se `docs/jogo.md` e o código discordarem, vale o documento, porque ele é mais novo. Se dois documentos discordarem, pare e pergunte.
7. Meça desempenho **com o nome da placa de vídeo anotado**. Medida sem ele não vale.
8. Não deu para ver, ouvir ou jogar? Escreva em **Pendente**. Não apresente como feito.
9. Ao terminar: `make check`, abrir o jogo com `make dev` e registrar: marcar o checklist, rodar `make progresso`, preencher o tópico em `docs/progresso/PROGRESSO_ROADMAP_3.md` e conferir com `make progresso-check`.

## Pendências dos lotes anteriores

| Tópico | O que fazer com ele |
|---|---|
| 13, 16 e 20 | Os testes que faltavam eram do jogo antigo. O tópico 53 e o 60 fazem os novos |
| 21 e 40 | Perderam o sentido, porque o jogo testado mudou. Registrar isso no tópico 41 |
| 22, 23 e 24 | Continuam pendentes. Estão no roadmap de lançamento |

## Índice

| # | Tópico | Área principal |
|---|---|---|
| 41 | Guardar o jogo antigo e importar o kit | raiz, `config/` |
| 42 | Praça montada pelo mapa | `config/`, `render/` |
| 43 | Andar, correr e não atravessar | `sim/`, `input/` |
| 44 | Áreas e alvos nas regras | `config/`, `sim/` |
| 45 | Sorteio de onde fica cada lixo | `sim/` |
| 46 | Desenhar o lixo sem pesar | `render/` |
| 47 | Mira em qualquer alvo | `sim/`, `ui/` |
| 48 | Catar e varrer | `sim/`, `render/` |
| 49 | Tirar do monte | `sim/`, `render/` |
| 50 | Arrancar objetos grandes | `sim/`, `render/` |
| 51 | Lavar | `sim/`, `render/` |
| 52 | Ralos, água e área limpa | `sim/`, `render/` |
| 53 | Jogar e decidir | todas |
| 54 | Alcance e ferramentas por atividade | `sim/`, `render/`, `ui/` |
| 55 | Informações na tela e dicas | `ui/` |
| 56 | Raros escondidos | `sim/`, `render/` |
| 57 | Jogador automático e ritmo | `tests/`, `config/` |
| 58 | Final, resultado, conquistas e salvamento | `sim/`, `platform/` |
| 59 | Sons, efeitos e clima | `audio/`, `render/` |
| 60 | Limpeza, desempenho e teste geral | todas |

## Checklist

- [x] **41. Guardar o jogo antigo e importar o kit**
- [x] **42. Praça montada pelo mapa**
- [x] **43. Andar, correr e não atravessar**
- [x] **44. Áreas e alvos nas regras**
- [x] **45. Sorteio de onde fica cada lixo**
- [x] **46. Desenhar o lixo sem pesar**
- [x] **47. Mira em qualquer alvo**
- [x] **48. Catar e varrer**
- [x] **49. Tirar do monte**
- [x] **50. Arrancar objetos grandes**
- [x] **51. Lavar**
- [x] **52. Ralos, água e área limpa**
- [x] **53. Jogar e decidir** (decisão: muda — ver lote 4)
- [x] **54. Alcance e ferramentas por atividade**
- [x] **55. Informações na tela e dicas**
- [x] **56. Raros escondidos**
- [x] **57. Jogador automático e ritmo**
- [x] **58. Final, resultado, conquistas e salvamento**
- [x] **59. Sons, efeitos e clima**
- [x] **60. Limpeza, desempenho e teste geral**

## Detalhamento

### Tópico 41 — Guardar o jogo antigo e importar o kit

**O que existe hoje:** o jogo de um ponto só, completo até o tópico 39, e o kit de modelos novos extraído em `public/`.

**Por que importa:** o lote apaga bastante código. Sem uma volta garantida, qualquer arrependimento custa caro.

**O que precisa acontecer:** o jogo antigo pode ser recuperado com um comando, e os 213 modelos estão cadastrados.

**Depende de:** nada.

**Criar:** nenhum.

**Modificar:**
- `src/config/models.ts` — os 129 modelos novos, em grupos `kit`, `props`, `litter`, `piles`, `big`, `dirt`, `drains` e `newTools`
- `scripts/check-models.ts` — 213 modelos por pasta e os limites das pastas novas
- `tests/config/models.test.ts` e `tests/models/light-parity.test.ts` — novas quantidades
- `CLAUDE.md` — pastas novas, regra do kit e aviso de que o jogo mudou
- `docs/tecnico.md` — nota no topo: em conflito, vale `jogo.md`
- `docs/roadmaps/` — apagar o `lote-3.md` antigo, que virou `lancamento.md`
- `docs/progresso/PROGRESSO_ROADMAP_1.md` e `PROGRESSO_ROADMAP_2.md` — nota nos tópicos 13, 16, 20, 21 e 40

**Como fazer:**
1. Confirmar com `git status` que não há mudança solta. Se houver, parar e perguntar.
2. Criar a tag `praca-unica` no commit atual e a branch `lote-3`. Não enviar nada sem aprovação.
3. Se o kit já foi importado antes, só conferir a lista e seguir.
4. Limites de triângulos por pasta: `kit` 1.500, `props` 2.500, `big` 1.000, `piles` 6.500, `dirt` 500, `drains` 3.700. As outras pastas não mudam.
5. O carregamento da partida ainda não muda. Cadastrar não é carregar.

**Não entra aqui:** desenhar o kit, apagar código antigo.

**Testes:** as duas pastas têm os mesmos arquivos, partes e encaixes.

**Pronto quando:** `make check` e `make models` passam, e voltar para a tag abre o jogo antigo.

---

### Tópico 42 — Praça montada pelo mapa

**O que existe hoje:** `render/plaza.ts` monta a praça antiga pelos encaixes de `plaza-floor`. O mapa novo está em `public/layouts/plaza-base.json`.

**Por que importa:** com a praça em peças, aumentar o jogo vira mudar um mapa, não refazer código.

**O que precisa acontecer:** o jogo desenha a praça nova inteira a partir do JSON.

**Depende de:** 41.

**Criar:**
- `src/config/layouts/plaza-base.json` — movido de `public/layouts/`, sem `exampleTrash`
- `src/config/layout.ts` — tipos do mapa e o mapa já conferido
- `src/render/layout-view.ts` — transforma o mapa em malhas repetidas
- `tests/config/layout.test.ts`

**Modificar:**
- `art/layout.py` — grava em `src/config/layouts/`; `plaza-large` fica em `art/layouts/`, fora do jogo
- `biome.json` — não formatar os JSON gerados
- `src/render/scene.ts`, `lights.ts`, `water-view.ts` e `camera-rig.ts`
- `src/render/layer-assets.ts` — modelos da praça nova
- `src/config/world.ts`, `lighting.ts` e `camera.ts` — medidas novas
- `src/render/dumpster-view.ts` e `shelf-view.ts` — posição vinda do mapa

**Apagar:** `src/render/plaza.ts`, `buildings.ts`, `platform-view.ts`, `src/config/plaza-layout.ts` e os testes deles.

**Como fazer:**
1. O JSON mora em `config/` porque `sim/` também precisa dele para colisão. `public/` ficaria fora do alcance das regras.
2. Agrupar por modelo **e** por bloco de 12 × 12 m, com um `InstancedMesh` por grupo. O bloco permite descartar o que está atrás da câmera. Calcular a esfera de limite de cada grupo.
3. Prédios formam um bloco por lado da praça.
4. Modelo com partes que se mexem (`dumpster`, `drain`, `drain-small`) não entra no agrupamento: a parte móvel fica separada.
5. `items` usa Y para cima e `rotationY` em radianos, já nas coordenadas do jogo. Não converter.
6. Água: um plano sobre a área baixa, em Y = 0,45. Reduzir o tamanho das ondas, porque agora ela é rasa e fica perto dos olhos.
7. Sombra: o sol cobre 60 × 60 m. Conferir a nitidez e o custo no nível alto.
8. A pilha antiga some da cena, mas as regras dela ainda existem até o tópico 47.

**Não entra aqui:** lixo espalhado, andar pela área baixa.

**Testes:** todo modelo citado existe no registro; 8 áreas de 12 m, sem sobreposição; 8 ralos, cada um no centro de uma área; soma das peças igual a 10.000.

**Pronto quando:** a câmera livre mostra a praça igual a `art/previews/layout-base.jpg`, com até 120 chamadas de desenho.

---

### Tópico 43 — Andar, correr e não atravessar

**O que existe hoje:** `sim/walkable.ts` conhece calçada, plataforma e rampa. `walkable-dry.ts` cuida da praça seca.

**Por que importa:** andar livre é a primeira coisa que o jogo novo promete.

**O que precisa acontecer:** a pessoa anda e corre por toda a praça, sobe escadas e rampas e não atravessa nada.

**Depende de:** 42.

**Criar:**
- `src/config/footprints.ts` — tamanho ocupado por cada modelo sólido: círculo ou retângulo
- `src/sim/ground.ts` — altura do chão em qualquer ponto
- `src/sim/obstacles.ts` — lista de obstáculos montada a partir do mapa
- `tests/sim/ground.test.ts` e `tests/sim/movement.test.ts`

**Modificar:**
- `src/sim/player.ts`, `collision.ts`, `stats.ts`, `actions.ts` e `state.ts`
- `src/config/player.ts` — andar 3,4 m/s, correr 5,4 m/s, água 20% mais lenta acima de 20 cm
- `src/input/bindings.ts` e `input-state.ts` — correr no Shift
- `src/config/interactions.ts` — pontos de caçamba, loja e prateleira no mapa novo

**Apagar:** `src/sim/walkable.ts`, `walkable-dry.ts`, `src/config/colliders.ts` e os testes deles.

**Como fazer:**
1. O chão vem do mapa de letras, não da malha: praça em 0, calçada em 0,6 e rua em 0,45. Escada e rampa são trechos inclinados com as medidas de `edge-stairs` (0,75 m) e `edge-ramp` (3,2 m).
2. Degrau máximo de 0,25 m. Parede de borda só se vence por escada ou rampa. Descer pulando da calçada é permitido e leva 0,2 s.
3. Obstáculos em uma grade de 4 m, para testar só os vizinhos.
4. A pessoa é um círculo de 0,3 m e desliza na parede.
5. A rua é o limite: barreira invisível no meio-fio.
6. Correr não gasta energia. Campo de visão abre 4 graus ao correr, desligado com "reduzir movimento".
7. Botas multiplicam andar e correr.

**Não entra aqui:** pulo, agachar, colisão com lixo.

**Testes:** 100 mil passos sorteados sem sair do mapa nem entrar em obstáculo; subir e descer cada escada e rampa; nenhuma área sem caminho até a caçamba.

**Pronto quando:** dá para dar a volta completa na praça correndo, sem prender em nenhum canto.

---

### Tópico 44 — Áreas e alvos nas regras

**O que existe hoje:** o estado guarda camada atual e peças restantes. `applyPull` faz a conta de dano com sobra.

**Por que importa:** tudo o que vem depois lê esta estrutura. Se ela for boa, as 6 atividades viram variações de uma regra só.

**O que precisa acontecer:** o estado descreve 8 áreas com alvos, e uma função única aplica dano a qualquer um deles.

**Depende de:** 41.

**Criar:**
- `src/config/areas.ts` — as 8 áreas: material, Força mínima, resistência, valor e quantidades de cada alvo
- `src/config/targets.ts` — por tipo: multiplicador de resistência e de valor, peso na conta, se usa mochila e se respeita a Força mínima
- `src/sim/targets.ts` — tipo `Target` e `applyDamage`
- `src/sim/areas.ts` — peças restantes, área liberada e área terminada
- `tests/config/areas.test.ts` e `tests/sim/targets.test.ts`

**Modificar:**
- `src/sim/state.ts` — `areas` e `targets`, ao lado do estado antigo
- `src/sim/events.ts` — `targetHit`, `pieceTaken`, `targetCleared`, `areaCleared` e `tooWeak`

**Como fazer:**
1. `Target` guarda: número, tipo (`loose`, `pile`, `big`, `dirt`, `drain`), área, modelo, posição, giro, peças restantes e dano acumulado.
2. Copiar os números das tabelas do `jogo.md`. As quantidades por área são fixas; só a posição é sorteada.
3. `applyDamage` reaproveita a conta por divisão de `clog.ts`. Diferente da pilha, a sobra **não** passa de um alvo para outro.
4. `loose` sai com um clique e ignora a Força.
5. Abaixo da Força mínima: nenhum dano e um evento `tooWeak`, no máximo um por segundo.
6. Alvos em lista fixa com índice, sem criar nem remover objeto durante a partida. Alvo limpo só muda de estado.
7. Guardar os totais por área em vez de somar a lista a cada passo.

**Não entra aqui:** posição dos alvos, tela, apagar as camadas antigas.

**Testes:** peças somam 10.000 e cada área bate com o `jogo.md`; dano exato em cada tipo; sobra dentro do monte; Força insuficiente; mochila cheia no meio do monte.

**Pronto quando:** um teste limpa uma área inteira só chamando as regras.

---

### Tópico 45 — Sorteio de onde fica cada lixo

**O que existe hoje:** `sim/random.ts` com semente e as áreas do tópico 44, sem posição.

**Por que importa:** lixo bem espalhado convida a andar. Mal espalhado vira caça ao último papel.

**O que precisa acontecer:** cada partida nova espalha os cerca de 560 alvos, sempre alcançáveis, e a mesma semente repete a mesma praça.

**Depende de:** 43 e 44.

**Criar:**
- `src/sim/placement.ts` — sorteia posições
- `src/config/placement.ts` — raio de cada tipo, distâncias mínimas e modelos usados por material
- `tests/sim/placement.test.ts`

**Modificar:**
- `src/sim/state.ts` — `createInitialState` chama o sorteio

**Como fazer:**
1. Ordem: ralo (fixo no centro da área), grandes, montes, sujeiras e, por fim, soltos. Do maior para o menor evita falta de espaço.
2. Montes a pelo menos 2,6 m um do outro e a 1,6 m do ralo. Se em 200 tentativas não couber, diminuir a distância em 10% e tentar de novo.
3. Um quinto dos soltos vai para lugares de propósito: embaixo de banco, em cima de mesa, atrás do carro. Esses pontos vêm de uma lista curta em `config/placement.ts`.
4. Sujeira também pode ficar em pé: porta do carro, lateral da banca, encosto do banco. Guardar a direção em que ela aponta.
5. Lixo leve recebe a marca `floats`: a altura segue a água enquanto ela for mais alta que o chão.
6. Nenhum alvo a menos de 0,8 m do caminho entre escada e ralo.
7. Montes por material: folhas `leaves-*`, sacolas `bags`, garrafas `bottles`, lama `mud`, madeira `wood`, pneus `tires`, metal `metal`, concreto `rubble`. O `mixed` entra uma vez por área a partir da terceira.

**Não entra aqui:** desenho, raros.

**Testes:** 500 sementes: tudo dentro da área, sem sobreposição de montes e grandes, tudo a menos de 1,8 m de um ponto onde dá para pisar; mesma semente, mesmo resultado; menos de 20 ms por sorteio.

**Pronto quando:** um desenho simples visto de cima, gerado pelo teste, mostra 8 áreas cheias e sem buracos.

---

### Tópico 46 — Desenhar o lixo sem pesar

**O que existe hoje:** peças soltas com `InstancedMesh` por modelo e níveis de qualidade que escolhem a pasta de modelos.

**Por que importa:** só os montes, no modelo normal, passariam de 300 mil triângulos. É o maior risco técnico do lote.

**O que precisa acontecer:** todos os alvos aparecem, dentro do limite de triângulos de cada nível.

**Depende de:** 42 e 45.

**Criar:**
- `src/render/targets-view.ts` — desenha os alvos a partir do estado
- `src/render/instance-pool.ts` — reserva de instâncias por modelo, com troca de posição sem criar objeto
- `src/config/draw-distance.ts` — distâncias por nível
- `tests/render/instance-pool.test.ts`

**Modificar:**
- `src/config/quality.ts` — distância do modelo normal: 0 (mínima e baixa), 10 m (média) e 16 m (alta)
- `src/render/model-loader.ts` — permitir as **duas** versões só para `litter`, `piles` e `big` nos níveis médio e alto
- `src/render/layer-assets.ts`, `warm-up.ts` e `scene.ts`

**Como fazer:**
1. Dentro da distância, modelo normal. Fora dela, o leve. Usar 1,5 m de folga entre entrar e sair, para não piscar.
2. Reavaliar a distância em fatias: 60 alvos por quadro, não todos.
3. Soltos a mais de 30 m não são desenhados na mínima e na baixa.
4. Alvo no fundo, coberto pela água escura, não é desenhado se estiver a mais de 12 m.
5. Monte murcha conforme perde peças: altura até 25% e largura até 60%. É escala, não troca de modelo.
6. Sujeira é fina e cola na superfície. Usar `polygonOffset` para não piscar contra o piso.
7. Só monte e objeto grande fazem sombra, e só na média e na alta.
8. Limites na vista mais cheia: 120 mil triângulos (mínima e baixa), 250 mil (média) e 350 mil (alta), com até 200 chamadas de desenho.

**Não entra aqui:** efeitos, animação de coleta.

**Testes:** a reserva não cresce em 10 mil trocas; alvo limpo some da reserva; folga de distância sem alternar.

**Pronto quando:** com a praça cheia, girando no centro: 60 quadros na RX 7600 no nível alto e 30 sem placa no mínimo, com os números registrados.

---

### Tópico 47 — Mira em qualquer alvo

**O que existe hoje:** `aimAtPile` cruza o olhar com um cilindro só.

**Por que importa:** com centenas de alvos, mirar errado irrita mais do que qualquer outro defeito.

**O que precisa acontecer:** o jogo escolhe o alvo que a pessoa quer, mostra o que dá para fazer e aceita o uso.

**Depende de:** 46.

**Criar:**
- `src/sim/target-grid.ts` — alvos por casa de 4 m
- `src/sim/aim-target.ts` — escolha do alvo
- `src/render/target-highlight.ts` — realce do alvo mirado
- `src/ui/hud/target-label.ts` — texto da ação
- `tests/sim/aim-target.test.ts`

**Modificar:**
- `src/sim/actions.ts` — `use` no lugar de `pull`
- `src/sim/step.ts` — `use` aplica dano no alvo mirado, no ritmo da Velocidade
- `src/ui/hud/crosshair.ts` e `src/locales/pt-BR.ts`
- `src/app/game.ts` e `session.ts`

**Apagar:** `src/sim/aim.ts`, `clog.ts`, `pile.ts`, `platform-height.ts`, `src/config/pile.ts`, `src/render/pile-blocks.ts`, `loose-pieces.ts`, `loose-slots.ts` e os testes deles.

**Como fazer:**
1. Alcance de 2,6 m. Candidatos: alvos nas casas vizinhas, dentro de um cone de 12 graus.
2. Nota = ângulo + distância, com vantagem para o alvo atual, para a mira não pular. Solto pequeno ganha um cone maior, de 18 graus.
3. Enquanto o botão está segurado, o alvo fica preso até terminar, sair do alcance ou virar mais de 35 graus.
4. Realce: clarear a cor da instância. Nada de contorno em tela cheia, que custa caro sem placa.
5. Rótulo curto com verbo: "Catar", "Segurar: arrancar", "Precisa de Força 5", "Mochila cheia".
6. Alguns testes deixam de valer até o tópico que os refaz. Marcar com `skip` e `TODO(tópico N)`: raros (56), ritmo e robô (57), final, conquistas e salvamento (58). São as únicas exceções do lote. Salvar fica desligado até o 58, para não gravar partida pela metade.
7. `src/config/materials.ts` passa a ser indexado por material de área, sem depender de camada.

**Não entra aqui:** comportamento próprio de cada atividade.

**Testes:** dois alvos lado a lado; alvo atrás de outro; trava ao segurar; mira que não pula em 1.000 olhares sorteados.

**Pronto quando:** em 50 tentativas suas, o jogo pega o alvo certo em pelo menos 48.

---

### Tópico 48 — Catar e varrer

**O que existe hoje:** `use` aplica dano no alvo mirado. Peças voando e partículas já existem.

**Por que importa:** é o que a pessoa mais vai fazer. Precisa ser rápido e gostoso, correndo.

**O que precisa acontecer:** um clique recolhe, sem parar de andar, e o botão direito empurra o lixo solto em montinhos.

**Depende de:** 47.

**Criar:**
- `src/sim/pick-up.ts` — catar um ou vários no raio
- `src/sim/sweep.ts` — empurrar soltos
- `src/render/pick-up-view.ts` — voo até a mochila e movimento da mão
- `tests/sim/pick-up.test.ts` e `tests/sim/sweep.test.ts`

**Modificar:**
- `src/sim/actions.ts`, `step.ts`, `backpack.ts` e `selling.ts` — mochila por tipo e valor
- `src/input/bindings.ts` e `input-state.ts` — varrer no botão direito
- `src/render/flying-pieces.ts` e `pull-effects.ts`

**Como fazer:**
1. Catar não respeita a Velocidade: até 4 cliques por segundo, e segurar repete nesse ritmo.
2. Varrer: soltos em um leque de 1,4 m à frente andam junto com a pessoa, a 90% da velocidade dela. Parou de segurar, eles param.
3. Punhado: 6 ou mais soltos com até 0,8 m entre si. Um clique em qualquer um recolhe todos os que couberem na mochila.
4. Soltos varridos respeitam obstáculos e o limite da área baixa. Podem trocar de área; a conta continua na área de origem.
5. Mexer em posição só de quem está no leque. Atualizar a grade de alvos quando mudarem de casa.
6. O punhado é detectado pela grade, sem comparar todos com todos.
7. Mochila cheia: o clique toca o som curto e o rótulo avisa. Varrer continua valendo.

**Não entra aqui:** melhoria Alcance, soprador, sucção.

**Testes:** catar correndo; limite da mochila no meio do punhado; varrer contra a parede; soltos nunca somem nem se multiplicam em 10 mil passos.

**Pronto quando:** você limpa os 50 soltos de uma área sem parar de andar mais de 2 segundos seguidos.

---

### Tópico 49 — Tirar do monte

**O que existe hoje:** montes desenhados, com dano e peças nas regras.

**Por que importa:** 8 de cada 10 lixos estão em montes. É a parte boa do jogo antigo, agora em 59 lugares.

**O que precisa acontecer:** segurar o botão tira peça por peça, com a sensação de cada material, e o monte murcha até sumir.

**Depende de:** 48.

**Criar:**
- `src/render/pile-feel.ts` — balanço, murchar e estouro final

**Modificar:**
- `src/render/pull-effects.ts`, `particles.ts` e `camera-shake.ts` — partir do alvo mirado
- `src/render/tool-view.ts` e `src/render/tools/`
- `src/audio/sound-reactions.ts` — som pelo material do alvo
- `src/config/feel.ts` e `materials.ts`

**Como fazer:**
1. Manter o ritmo e o tato do jogo antigo: puxada, peça que salta, som com variação.
2. O monte balança na direção da puxada e abaixa aos poucos, com 0,2 s de suavização.
3. Nas últimas 5 peças, o balanço aumenta. A última solta um estouro curto e deixa o chão limpo.
4. Efeitos partem do ponto mirado, não do centro do monte.
5. Nunca mais de 6 peças voando por puxada, mesmo com Força alta. O contador mostra a quantidade real.

**Não entra aqui:** montes novos, física de queda.

**Testes:** peças somadas à mochila iguais às que saíram do monte; monte terminado não aceita uso.

**Pronto quando:** você reconhece folhas, garrafas, madeira e metal só pelo som e pelo movimento.

---

### Tópico 50 — Arrancar objetos grandes

**O que existe hoje:** 31 objetos grandes nas regras, com 11 modelos. O tampão do final já tem a mecânica de segurar.

**Por que importa:** é a pausa forte entre um trabalho repetido e outro. Precisa parecer esforço e terminar em alívio.

**O que precisa acontecer:** segurar solta o objeto aos poucos, e ele voa até o caminhão, pagando na hora.

**Depende de:** 49.

**Criar:**
- `src/sim/big-objects.ts` — progresso, recuo e pagamento
- `src/render/big-object-view.ts` — tremer, inclinar, soltar e voar
- `src/ui/hud/hold-ring.ts` — anel de progresso na mira
- `tests/sim/big-objects.test.ts`

**Modificar:**
- `src/sim/finale.ts` — usar a mesma regra de segurar
- `src/render/falling-pieces.ts` — queda no caminhão
- `src/config/targets.ts` e `feel.ts`

**Como fazer:**
1. O progresso é o dano do alvo. Soltar o botão recua 15% por segundo, até o último terço completo. Quem para não perde tudo.
2. Três estágios: treme, inclina com barulho de sucção, solta.
3. O voo vai em arco até `scenery/vacuum-truck`, em 1,2 s, e termina com um baque.
4. O pagamento entra quando ele solta, não quando cai. Fechar o jogo no meio do voo não perde dinheiro.
5. O objeto é obstáculo enquanto está preso. Ao soltar, atualizar a grade de obstáculos.
6. Se a pessoa estiver encostada, ninguém é empurrado: só o obstáculo some.

**Não entra aqui:** carregar objeto na mão, física de verdade.

**Testes:** recuo para no terço; pagamento único; obstáculo removido; soltar com a mochila cheia.

**Pronto quando:** arrancar a geladeira dá vontade de procurar o próximo objeto grande.

---

### Tópico 51 — Lavar

**O que existe hoje:** 58 sujeiras nas regras, em piso e parede, e o jato da mangueira pronto.

**Por que importa:** apagar mancha é o prazer dos jogos de limpeza mais vendidos. Aqui ele aparece em dose pequena.

**O que precisa acontecer:** esfregar ou jogar água apaga a mancha aos poucos, onde a pessoa aponta.

**Depende de:** 50.

**Criar:**
- `src/sim/washing.ts` — progresso e pagamento
- `src/render/dirt-view.ts` — a mancha encolhe e perde força
- `src/render/tools/broom.ts` — esfregar
- `tests/sim/washing.test.ts`

**Modificar:**
- `src/render/tools/hose.ts` e `src/render/effects/continuous.ts`
- `src/render/tool-view.ts` e `src/config/tool-feel.ts`

**Como fazer:**
1. A mancha encolhe das bordas para o centro: escala até 30% e depois some em 0,3 s. Não usar textura pintada por ponto, que pesa sem placa de vídeo.
2. Espuma e respingo saem do ponto mirado, com a direção da superfície.
3. Ao terminar, um brilho curto passa pelo objeto que estava sujo.
4. A mangueira alcança 5 m. A vassoura, 2,6 m.
5. Limo e óleo usam a mesma regra, com cor e som próprios.

**Não entra aqui:** sujeira cobrindo o objeto inteiro, água escorrendo.

**Testes:** pagamento único; alcance de cada ferramenta; mancha na parede.

**Pronto quando:** o carro e os bancos passam de sujos a limpos de um jeito que se nota a 10 metros.

---

### Tópico 52 — Ralos, água e área limpa

**O que existe hoje:** água com altura calculada por camada, redemoinho pronto e 8 ralos no mapa.

**Por que importa:** é a recompensa grande de cada área. Sem ela, limpar vira tarefa sem fim.

**O que precisa acontecer:** o ralo se libera quando a área está quase limpa, abre com um redemoinho pequeno e a água da praça baixa.

**Depende de:** 51.

**Criar:**
- `src/sim/drains.ts` — liberar, desentupir e terminar a área
- `src/render/drain-view.ts` — entupimento, grade abrindo e redemoinho
- `src/render/area-clean.ts` — o momento de área limpa
- `tests/sim/drains.test.ts`

**Modificar:**
- `src/sim/water.ts` — altura pelas 8 áreas, de 45 a 5 cm
- `src/render/effects/whirlpool.ts` — tamanho ajustável
- `src/render/water-view.ts` e `src/ui/screens/` da camada completa, que vira área completa
- `src/config/finale.ts`

**Como fazer:**
1. O ralo aceita uso quando faltam até 10% das peças da área, sem contar as dele. Assim o último papelzinho não trava ninguém.
2. Antes disso, a mira mostra quanto falta: "Limpe mais 34".
3. Desentupir usa a regra do monte, com `clog-leaves` nas áreas 1 e 4 e `clog-trash` nas outras.
4. No fim, a parte `grate` gira 80 graus e volta, e o redemoinho dura 4 s.
5. Área terminada = tudo limpo, inclusive o ralo. Se sobrarem soltos depois do ralo, eles brilham de leve.
6. A água baixa aos poucos pelo total de peças, no máximo 3 cm por segundo.
7. Quando a água chega ao chão da área, trocar a cor da poça por piso molhado, só escurecendo o material por 20 s.

**Não entra aqui:** final do jogo, conquistas.

**Testes:** limite de 10%; água nunca sobe; oito áreas em 20 ordens sorteadas chegam a 5 cm.

**Pronto quando:** terminar a primeira área leva de 4 a 8 minutos, e o fim dela é o melhor momento até ali.

---

### Tópico 53 — Jogar e decidir

**O que existe hoje:** as 6 atividades funcionando nas 8 áreas, com a loja antiga.

**Por que importa:** o jogo anterior foi lapidado inteiro antes de alguém dizer que não era divertido. Este tópico existe para isso não se repetir.

**O que precisa acontecer:** você joga 20 minutos, e a decisão de continuar fica escrita.

**Depende de:** 52.

**Criar:**
- `docs/progresso/relatorios/teste-praca-aberta.md` — roteiro, anotações e decisão

**Modificar:** só o necessário para corrigir o que impedir de jogar, citado no relatório.

**Como fazer:**
1. Preparar uma partida nova, sem atalho, em `make dev`.
2. O relatório pergunta: qual atividade foi a melhor? Qual cansou? Em que momento você parou de se divertir? Para onde quis ir e não conseguiu?
3. Registrar sozinho, durante a partida: tempo em cada atividade, distância andada, vendas e compras. Só em desenvolvimento.
4. Se uma atividade ficar abaixo de 5% do tempo, sugerir juntar com outra ou melhorar.
5. Listar no máximo 5 ajustes, do mais importante para o menos, e **parar para aprovação**.

**Precisa de você:** jogar 20 minutos com som e responder. Se puder, chamar mais 1 ou 2 pessoas.

**Não entra aqui:** arte nova, preço de melhoria, lapidação.

**Testes:** nenhum novo. `make check` continua passando.

**Pronto quando:** você escreveu "continua", "muda" ou "para". Só "continua" libera o tópico 54.

---

### Tópico 54 — Alcance e ferramentas por atividade

**O que existe hoje:** 5 melhorias e ferramentas ligadas só à Força.

**Por que importa:** a promessa é começar com a mão e terminar correndo com a sucção ligada. Este tópico entrega isso.

**O que precisa acontecer:** a melhoria Alcance existe, e cada atividade mostra a ferramenta do momento.

**Depende de:** 53.

**Criar:**
- `src/config/activity-tools.ts` — tabela de ferramentas por atividade
- `src/render/tools/grabber.ts`, `rake.ts` e `blower.ts`
- `public/icons/` — ícone de Alcance e das ferramentas novas
- `tests/sim/reach.test.ts`

**Modificar:**
- `src/config/upgrades.ts` e `tools.ts`
- `src/sim/stats.ts`, `upgrades.ts`, `pick-up.ts` e `sweep.ts`
- `src/render/tool-view.ts` e `src/render/tools/suction.ts`
- `src/ui/screens/shop.ts`, `components/upgrade-card-model.ts` e `styles/shop.css` — 6 cartões
- `art/icons.py`

**Como fazer:**
1. Raio de catar: 0,5 m + 0,35 m por nível.
2. Com a sucção (Alcance 6), segurar o botão e andar recolhe tudo no raio, sem mirar. É o momento de poder do jogo: som contínuo e peças em espiral.
3. O soprador (Alcance 4) varre em um leque de 2,6 m.
4. A troca de ferramenta por mudança de alvo leva 0,2 s. A de ganho de ferramenta nova continua em 0,8 s.
5. A mesma ferramenta não reinicia a animação ao trocar de alvo.
6. Loja: 6 cartões em 3 × 2, sem rolagem em 1280 × 720.

**Não entra aqui:** carrinho de mão, mais melhorias, ajuste fino de preço.

**Testes:** cada nível de Alcance e de Força mostra a ferramenta certa; sucção para com a mochila cheia; efeito composto.

**Pronto quando:** com a sucção ligada, 20 soltos somem numa corrida de 5 segundos.

---

### Tópico 55 — Informações na tela e dicas

**O que existe hoje:** contador, barra da camada, dinheiro, mochila, próxima melhoria e 4 dicas.

**Por que importa:** com a praça aberta, a pessoa pode se perder. A tela precisa responder "o que falta e onde".

**O que precisa acontecer:** em qualquer momento dá para saber a área, o que falta nela e onde vender.

**Depende de:** 54.

**Criar:**
- `src/ui/hud/area-bar.ts` — no lugar da barra da camada
- `src/ui/hud/compass-arrow.ts` — seta da caçamba
- `src/ui/screens/plaza-map.ts` — mapa simples das 8 áreas, dentro da pausa

**Modificar:**
- `src/sim/hints.ts` e `progress.ts`
- `src/ui/hud/hud.ts`, `hints.ts` e `styles/hud.css`
- `src/ui/screens/pause.ts`, ou o arquivo da pausa, e `src/locales/pt-BR.ts`

**Apagar:** `src/ui/hud/layer-bar.ts`.

**Como fazer:**
1. A barra troca ao entrar em outra área, com meio segundo de espera, para não piscar na divisa. No centro e na calçada, ela mostra o total da praça.
2. Área trancada mostra um cadeado e a Força que falta.
3. Quando faltarem 5 alvos ou menos na área, cada um ganha um brilho leve visível a 12 m.
4. Seta da caçamba só com a mochila cheia e a caçamba fora da tela.
5. Dicas, na ordem: correr, catar, varrer, tirar do monte, vender, comprar, arrancar, lavar, ralo. Cada uma aparece só quando a situação acontece e some depois de feita.
6. O mapa é um desenho de 8 quadrados com porcentagem. Não é uma câmera nova.

**Não entra aqui:** minimapa fixo na tela, lista de tarefas.

**Testes:** troca de área na divisa; ordem e desaparecimento das dicas; cadeado some ao comprar Força.

**Pronto quando:** alguém que nunca viu o jogo diz, sem ajuda, o que falta para terminar a área.

---

### Tópico 56 — Raros escondidos

**O que existe hoje:** 24 raros que surgem na pilha, prateleira e coleção prontas.

**Por que importa:** agora há lugares para esconder. Procurar vira a sétima atividade, de graça.

**O que precisa acontecer:** cada área esconde 3 raros, e achar um é um pequeno susto bom.

**Depende de:** 55.

**Criar:** nenhum.

**Modificar:**
- `src/sim/rares.ts` e `src/config/rares.ts` — área e esconderijo
- `src/render/rare-view.ts` e `shelf-view.ts`
- `tests/sim/rares.test.ts`

**Como fazer:**
1. Esconderijos: dentro de um monte (aparece na metade), embaixo de um objeto grande e dentro do ralo. Na área 1, que não tem grandes, embaixo de uma sujeira.
2. Os pontos saem da semente. Só os coletados são salvos, como hoje.
3. O raro surge, gira e espera. Coletar usa o mesmo clique de catar, sem ocupar a mochila.
4. A 4 m de um raro ainda escondido, um som fraco. Com a opção de contorno, o esconderijo brilha.
5. A área só termina com os 3 coletados. Como os três esconderijos fazem parte da limpeza, ninguém fica preso.

**Não entra aqui:** raros novos, dica paga.

**Testes:** 1.000 partidas com os 24 alcançáveis; raro esperando ao salvar; área presa só enquanto o raro está visível.

**Pronto quando:** você acha os 3 raros da primeira área sem saber onde estavam.

---

### Tópico 57 — Jogador automático e ritmo

**O que existe hoje:** robô do jogo antigo, com o teste desligado desde o tópico 47.

**Por que importa:** ordem livre é difícil de equilibrar no olho. Sem robô, um atalho para terminar em 1 hora passa sem ninguém ver.

**O que precisa acontecer:** o robô joga a praça aberta, com três jeitos de escolher área, e as metas do `jogo.md` viram teste.

**Depende de:** 56.

**Criar:**
- `tests/bot/routes.ts` — escolha de área e de alvo

**Modificar:**
- `tests/bot/bot.ts`, `strategies.ts`, `report.ts`, `tune.ts` e `balance.test.ts` — religar o teste
- `src/config/balance-goals.ts`, `upgrades.ts` e `areas.ts`
- `docs/jogo.md` e `docs/progresso/relatorios/ritmo.md`

**Como fazer:**
1. Rotas: área mais fácil primeiro, área mais cara liberada primeiro e ao acaso.
2. O robô anda de verdade: tempo de caminhada, correr, água e mira de 0,4 s por alvo novo.
3. Saltar de uso em uso, sem rodar todos os passos, para o teste durar menos de 5 s.
4. Metas: 1h40 a 2h30 para quem compra bem, em qualquer rota; diferença entre rotas de até 20%; primeira compra em até 2 minutos; espera máxima de 9 minutos; Alcance e Botas compradas ao menos até a metade.
5. Mudar um grupo de números por vez, nesta ordem: preço das melhorias, Força mínima, resistência. Registrar antes e depois.
6. Teste da trava: com Força mínima zerada, a rota cara termina bem mais cedo. Se não terminar, a trava perdeu o sentido e deve ser revista.
7. Relatar também o tempo por atividade. Nenhuma pode passar de 60% de um trecho de 10 minutos.

**Não entra aqui:** melhoria nova, moeda nova.

**Testes:** as metas acima, com 60 partidas ao acaso.

**Pronto quando:** `make balance` mostra as três rotas dentro das metas.

---

### Tópico 58 — Final, resultado, conquistas e salvamento

**O que existe hoje:** final do tampão, resultado, 19 conquistas e arquivo na versão 4, todos lendo camadas.

**Por que importa:** é onde o jogo antigo mais se espalhou. Um resto de camada aqui vira partida perdida.

**O que precisa acontecer:** o fim da praça aberta funciona inteiro, e o arquivo novo guarda cada alvo.

**Depende de:** 57.

**Criar:**
- `tests/platform/save-v5.test.ts`

**Modificar:**
- `src/sim/snapshot.ts`, `finale.ts`, `run-summary.ts` e `achievements.ts`
- `src/platform/save-game.ts` e a conversão de versões
- `src/config/save.ts`, `finale.ts` e `achievements.ts`
- `src/render/finale-view.ts` e `camera-rig.ts`
- `src/ui/screens/` do resultado e do menu, e `src/locales/pt-BR.ts`

**Apagar:** `src/config/layers.ts`, quando nada mais usar.

**Como fazer:**
1. Versão 5. Guardar semente, peças restantes por alvo, dano dos alvos começados, soltos varridos com posição, dinheiro, níveis, mochila, raros, posição e tempo.
2. Alvos na ordem do sorteio e em lista compacta. Meta: até 20 KB.
3. Partida das versões 1 a 4 não tem equivalente. Guardar uma cópia, começar nova e avisar no menu. **Opções e conquistas continuam.** O melhor tempo antigo sai, porque é de outro jogo.
4. Mudança no sorteio ou nas quantidades precisa de versão nova. Guardar um número de versão do mapa junto.
5. O tampão central só aceita uso com as 8 áreas prontas. A câmera do final sobe e mostra a praça inteira.
6. Conquistas de camada viram de área, mantendo os códigos fixos, para a Steam depois.
7. Resultado: tempo, área mais demorada, distância andada e atividade favorita.

**Não entra aqui:** nuvem, Steam.

**Testes:** ida e volta em 200 estados sorteados; arquivos das versões 1 a 4; cortado; fechar no meio de cada atividade; partida completa do robô cumpre as 19 conquistas.

**Pronto quando:** fechar e abrir em qualquer momento volta ao mesmo ponto, com o lixo no mesmo lugar.

---

### Tópico 59 — Sons, efeitos e clima

**O que existe hoje:** 78 sons e 5 músicas pensados para 8 camadas em ordem, e clima pelo total de peças.

**Por que importa:** seis atividades só parecem seis se soarem diferentes.

**O que precisa acontecer:** cada atividade tem som próprio, e música e clima acompanham a praça, não a camada.

**Depende de:** 58.

**Criar:**
- `public/audio/sfx/` — catar, varrer, soprador, esfregar, arrancar em 3 estágios, baque no caminhão, ralo abrindo e área limpa

**Modificar:**
- `art/sounds.py` e `sounds_more.py`
- `src/config/sounds.ts`, `music.ts` e `weather.ts`
- `src/audio/sound-reactions.ts` e `music-director.ts`
- `src/render/particles.ts` e `weather.ts`
- `scripts/check-audio.ts` e `public/audio/LICENSES.md`

**Como fazer:**
1. Passos: calçada, água rasa, piso molhado, grama e deck. Correr só acelera o mesmo som.
2. Som com posição: ralo, caminhão e rádio da banca ficam mais altos de perto. Usar o volume pela distância, sem efeito de sala.
3. Catar vários de uma vez toca no máximo 3 sons, com tom subindo.
4. Música muda pelo número de áreas prontas: 0 a 2, 3 a 5 e 6 a 8.
5. Manter o limite de 24 vozes e a prioridade.
6. Cada área limpa deixa um detalhe de vida: pássaros, conversa no café, água da fonte. Som, não animação.

**Precisa de você:** ouvir 15 minutos, com fone e com alto-falante, e marcar o que incomoda.

**Não entra aqui:** voz, música nova.

**Testes:** nenhuma atividade sem som; limite de vozes com a sucção no máximo; `make audio` sem apontamentos.

**Pronto quando:** de olhos fechados, você diz qual atividade está acontecendo.

---

### Tópico 60 — Limpeza, desempenho e teste geral

**O que existe hoje:** o jogo novo completo, com possíveis restos do antigo.

**Por que importa:** código morto confunde o Claude Code e volta como erro. E o jogo precisa rodar bem para todo mundo.

**O que precisa acontecer:** nenhum resto do jogo antigo, metas de desempenho medidas e uma partida inteira jogada por gente.

**Depende de:** 59.

**Criar:**
- `docs/progresso/relatorios/desempenho-lote-3.md`
- `docs/progresso/relatorios/teste-lote-3.md`

**Modificar:**
- `docs/tecnico.md` — mapa, telas, controles, modelos, sons e desempenho do jogo novo
- `CLAUDE.md` — pastas, regras e comandos atuais
- `tests/soak/` — o robô novo no jogo desenhado
- arquivos com sobra do jogo antigo, listados antes de mexer

**Apagar:** `src/config/build.ts` (`ACTIVE_LAYERS`) e o que a busca encontrar sem uso. Modelos antigos em `public/`: `clog/layer-*`, `scenery/plaza-floor`, `sidewalk`, `platform` e `building-a/b/c`, nas duas pastas e no registro. Os scripts em `art/` ficam.

**Como fazer:**
1. Procurar por `layer`, `pile`, `platform` e `clog` em `src/` e `tests/`. Mostrar a lista e pedir aprovação antes de apagar.
2. Medir na vista mais cheia e numa partida acelerada, nos 4 níveis, com e sem placa de vídeo.
3. Metas: 60 quadros em 1080p na RX 7600, no alto, com 1% piores acima de 50; 30 estáveis sem placa, no mínimo.
4. Se passar do limite de triângulos, reduzir primeiro a distância do modelo normal, depois os soltos ao longe. Não mexer na quantidade de lixo das regras.
5. Rodar `npm run soak` com 3 horas de jogo em tempo acelerado. Memória estável depois da primeira partida.
6. Escrever o roteiro do teste com 5 a 10 pessoas, com as perguntas do tópico 53.

**Precisa de você:** jogar uma partida inteira e chamar as pessoas. Testar também num PC com vídeo integrado.

**Não entra aqui:** Steam, Android, tradução.

**Testes:** todos os do projeto, sem nenhum `skip`.

**Pronto quando:** as metas estão registradas com o nome da placa, e pelo menos 5 pessoas jogaram.

**Continuar se:** 7 em cada 10 pessoas terminam a primeira área e a maioria pede para jogar mais.