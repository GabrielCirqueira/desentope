# Avaliação técnica do código

25/12/2026, commit `ac9ef83` (tag `pronto-para-jogar`), versão 0.1.0. Computador do dono: WSL2, com o Chrome do Windows para o que precisa de placa de vídeo.

## 1. Resultado

O código está em bom estado: as partes são bem separadas, os tipos são rígidos e as regras do projeto são cobradas por ferramenta. Não há erro de tipo, aviso do Biome nem vulnerabilidade conhecida nas dependências.

Encontrei **dois defeitos que podem travar o jogo**, os dois reproduzidos no navegador. Ambos dependem de algo dar errado antes (arquivo salvo estragado, falha ao carregar uma região), mas a pessoa não consegue sair deles sozinha com facilidade. Vale corrigir antes de distribuir.

| Área | Situação | Por quê |
|---|---|---|
| Separação das partes | Muito boa | nenhuma pasta importa o que não pode |
| Tipos | Muito boa | zero `any`, zero `@ts-ignore`, zero `!`, zero regra desligada |
| Regras do jogo (`sim/`) | Boa | repetível e rápida; tem dependências em círculo e nomes de um jogo antigo |
| Desenho (`render/`) | Boa | dentro das metas de quadros; cria objetos demais a cada quadro |
| Salvamento | **Precisa de correção** | a praça é bem conferida; a feira e o parque, não |
| Tratamento de erro | **Precisa de correção** | duas falhas deixam a pessoa presa |
| Testes | Regular | o robô cobre o ritmo; quase nada cobre salvamento e telas |
| Documentos e comentários | Regular | vários descrevem o jogo de lotes atrás |

## 2. Como foi avaliado

- **Todos os 3.116 arquivos do Git** foram contados. Os 553 de código, estilo e script têm linha própria no [anexo](avaliacao-tecnica-arquivos.md), que também traz a árvore completa do disco.
- **Todo o TypeScript de `src/`** passou por análise automática: tamanho, importações, círculos, repetição, nomes sem uso e números soltos.
- **Leitura direta**, inteira ou em grande parte, de cerca de 45 arquivos, escolhidos pelo risco: estado, passo, salvamento, regiões, cena, alvos, som, entrada e telas.
- **Experimentos**: 16 arquivos salvos estragados de propósito, tempo do passo e do salvamento, e as duas falhas reproduzidas no Chrome.

**Limites.** Não li linha por linha os outros arquivos: neles, só um defeito que a análise automática enxerga teria aparecido. Os scripts de arte em Python foram listados, não avaliados. Os tempos da seção 6 são do Node neste computador, não de um PC simples nem de celular.

## 3. O projeto em números

| Pasta | Arquivos `.ts` | Linhas | Papel |
|---|---:|---:|---|
| `src/render` | 128 | 12.083 | desenho em Three.js |
| `src/sim` | 81 | 8.376 | regras |
| `src/config` | 78 | 5.824 | números de equilíbrio |
| `src/ui` | 48 | 3.623 | telas (mais 23 arquivos CSS, 3.311 linhas) |
| `src/app` | 31 | 2.754 | liga as partes |
| `src/audio` | 15 | 969 | sons e músicas |
| `src/locales` | 2 | 613 | textos |
| `src/platform` | 5 | 405 | salvamento |
| `src/input` | 8 | 349 | teclado, mouse e controle |
| **Total de `src`** | **396** | **34.996** | |
| `scripts` | 81 | 6.503 | conferências e fotos |
| `tests` | 12 | 1.774 | robô e partida longa |

O jogo final depende de **uma** biblioteca, o Three.js. A versão final tem 1,18 MB de JavaScript, sem compactar.

## 4. Como o código funciona

```
teclado, mouse, controle
        │ ações: use, move, sellHold
        ▼
   sim/step.ts ──► muda o GameState e devolve eventos: sold, areaCleared
        │
        ├──► render/  desenha e reage
        ├──► ui/      escreve na tela
        └──► audio/   toca
```

`sim/step.ts` é a porta única das regras: 60 passos por segundo, sem relógio nem sorteio próprios. Por isso o robô joga horas em segundos e a mesma semente dá sempre a mesma partida.

## 5. O que está bem feito

**As fronteiras são cobradas por ferramenta.** O `biome.json` proíbe cada pasta de importar o que não deve. Medi as importações reais e nenhuma foge da tabela do `CLAUDE.md`. Em `sim/`, até `Date` e `window` são proibidos.

**O TypeScript obriga a completar o trabalho.** Em `audio/reaction-map.ts`, criar um evento sem dizer que som ele tem dá erro de tipo:

```ts
export const EVENT_SOUNDS: Record<GameEvent['type'], string> = {
```

**A tela só escreve quando muda** (`ui/hud/dom.ts`):

```ts
set(text: string): void {
  if (text === shown) return;
  shown = text;
  element.textContent = text;
```

**O atraso não vira bola de neve.** `app/loop.ts` limita os passos por quadro e joga fora o excesso.

**O salvamento da praça é cuidadoso.** O arquivo entra como `unknown`, é conferido campo a campo, tem conversão da versão 5 até a 11 e guarda uma cópia do que não consegue ler. Texto cortado, dinheiro negativo e lista de alvos incompleta foram recusados como deviam.

**Pouca repetição.** Procurando trechos de 7 linhas iguais entre arquivos, `src/` tem só 5 pares, todos pequenos. A repetição maior está em scripts (`pedidos-feira.ts` e `pedidos-parque.ts`).

## 6. Defeitos encontrados

### D1. Arquivo salvo estragado na feira ou no parque impede o jogo de abrir (grave)

**Reproduzido no Chrome.** O jogo não chega ao menu e o arquivo ruim continua guardado, então a falha se repete a cada abertura.

A praça tem cada alvo conferido. Das outras regiões, só se confere se são listas (`platform/save-schema.ts:125`):

```ts
isObject(slot) &&
Array.isArray(slot.areas) &&
Array.isArray(slot.targets) &&
```

O que passa por aí quebra em `restoreState`, chamado sem proteção em `app/session.ts:253`. E `main.ts:208` termina em `void main(root)`, sem ninguém para tratar o erro.

| O que estraguei | Resultado |
|---|---|
| alvo `null` na feira guardada | **quebra ao restaurar** |
| parque sem o bloco `revival` | **quebra ao jogar** |
| áreas do parque = lista vazia | aceito, com 0 áreas |
| peças negativas num alvo do parque | aceito |
| posição de um alvo = texto | aceito |
| alvos da feira = lista vazia | aceito |
| ferramenta na mão que não existe | aceito, e a mão não limpa |
| texto cortado, dinheiro negativo, alvos da praça a menos | recusado, como deve |

**Correção sugerida:** conferir os alvos e as áreas de cada região como os da praça e, como rede de segurança, tratar a exceção de `restoreState` como arquivo quebrado: guardar a cópia, avisar e começar novo. É o que o `CLAUDE.md` já promete.

### D2. Se a carga de uma região falhar, a cortina nunca sobe (grave)

**Reproduzido no Chrome**, fazendo a carga falhar de propósito: 6 segundos depois a cortina seguia abaixada. Em `ui/hud/curtain.ts:26`:

```ts
await onCovered();              // se falhar, nada abaixo roda
await wait(CURTAIN.holdSeconds);
curtain.classList.remove('desce');
await wait(CURTAIN.upSeconds);
busy = false;
```

**Correção sugerida:** `try/finally`, para a cortina subir sempre, e um aviso de que a região não carregou.

### D3. Compras e consertos não disparam o salvamento (médio)

`app/autosave.ts:17` só grava em três acontecimentos:

```ts
if (type === 'sold' || type === 'upgradeBought' || type === 'layerCleared') throttle.request();
```

Ficam de fora ferramenta comprada, conserto, loja, região aberta e pedido concluído. Fechar a janela normalmente grava tudo; numa queda de energia ou travamento, perde-se o que veio depois da última venda. **Correção:** acrescentar esses eventos.

### D4. Salvar pode causar um pequeno engasgo (médio)

| Partida | Montar o que se salva | Arquivo |
|---|---:|---:|
| Praça na metade | 13,8 ms | 10 KB |
| Feira aberta | 22,0 ms | 113 KB |
| Parque aberto | 30,5 ms | 206 KB |

Um quadro a 60 por segundo dura 16,7 ms, e isso acontece logo na hora da venda. Duas causas:

- `sim/snapshot.ts:82` sorteia de novo todos os alvos da praça a cada gravação (cerca de 5 ms), só para saber quais mudaram de lugar. O resultado depende só da semente e pode ficar guardado.
- A feira e o parque gravam o alvo inteiro, e não só peças e dano. O `TODO(186)` em `sim/regions.ts:99` já aponta isso.

Além disso, `SAVE.maxBytes` (100 KB) **não é usado em lugar nenhum**, e o arquivo do parque já tem o dobro.

### D5. O anel da mira não fecha ao plantar (leve)

Plantar leva 1 s (`PLANTING.holdSeconds`), mas `ui/hud/crosshair.ts:52` sempre divide por 1,2 s, o tempo do conserto. O anel chega a 83% e a planta já nasceu. As regras usam a função certa, `holdSecondsOf`; a tela devia usar a mesma. Visto no código, não fotografado.

### D6. O intervalo entre salvamentos usa o relógio do computador (leve)

`app/throttle.ts` usa `Date.now()`. Se o relógio voltar uma hora, o próximo salvamento automático espera uma hora. `performance.now()` não tem esse problema. Visto no código.

## 7. O que dificulta a manutenção

### M1. Objetos criados a cada quadro

O `CLAUDE.md` proíbe criar listas e objetos no ciclo principal. Em `render/targets-view.ts:199-202`, isso ocorre uma vez **por alvo**, a cada quadro, e a praça tem 566:

```ts
const pair = pools.get(`${target.kind}:${target.model ?? ''}`);           // um texto novo
updateTarget(state, index, pair, { camera, preset, water, inSlice, feel }); // um objeto novo
```

Nas regras, cada passo deixa de 8 a 14 KB para o navegador recolher. Hoje não pesa: a mediana do passo fica entre 0,016 e 0,032 ms, e os quadros estão dentro da meta. Num celular simples pode virar engasgo. **Correção:** guardar a reserva de cada alvo ao ligar a região e reaproveitar um único objeto por quadro.

### M2. Dependências em círculo nas regras

Sem contar importações só de tipo, **23 arquivos de `sim/` dependem uns dos outros em círculo**, passando por `state.ts`, `targets.ts` e `use.ts`. Há outros dois círculos pequenos (3 arquivos em `sim/`, 2 em `render/`). Funciona, mas mexer num deles pode afetar qualquer outro. **Correção:** tirar de `state.ts` o que é função. Só `finaleBusy` já é importada por vários deles.

### M3. Restos do jogo antigo

O jogo de camadas virou praça aberta, mas a ponte entre os dois continua em `sim/use.ts:36`, com um TODO para sair. `layerIndex` aparece 50 vezes em 14 arquivos, e hoje quer dizer "área". Quem chega ao código entende errado.

### M4. Comentários e documentos vencidos

| Onde | Diz | Verdade |
|---|---|---|
| `sim/state.ts:86` | ferramentas "ainda não vão para o arquivo salvo" | vão |
| `sim/state.ts:90` e `sim/regions.ts:2` | só a praça é jogável | as três são |
| `app/README.md` | `main.ts` só mostra "Projeto funcionando" | abre o jogo todo |
| `sim/README.md` | toda regra tem teste em `tests/sim/` | a pasta não existe |
| `CLAUDE.md` e `tecnico.md` | textos em português, inglês e espanhol | só português |

Em 13 lugares há dois comentários de documentação seguidos, quase sempre porque uma função nova entrou no meio e o texto ficou preso à função errada. Exemplo: `sim/step.ts:117`, onde "Único lugar que muda o estado" ficou em cima de `buyAtShop`, e não de `step`.

### M5. Arquivos e funções grandes

Passam de 300 linhas, o limite do projeto: `config/models.ts` (381), `render/scene.ts` (359), `app/session.ts` (334), `sim/placement.ts` (332) e `render/plaza-life.ts` (317), além de `pt-BR.ts` e `tests/bot/bot.ts` (705). Das 1.160 funções de primeiro nível, 86 passam de 40 linhas e 30 passam de 60. A maior parte é de funções `create…`, que juntam outras menores. `startSession` (96 linhas) é a que mais mereceria divisão: liga som, salvamento, telas, câmera e ciclo.

### M6. Sobras sem uso

- **11 nomes exportados que nada usa:** `toolFor`, `Rare`, `GATHER_OFFSETS`, `SLUDGE_ZONES`, `GARI_TOOL_LEVELS`, `walkPlayer`, `RARE_FLOAT_METERS`, `openRegions`, `requestGiver`, `getRunSummary` e `toolTakesSludge`.
- **Até 9 textos sem uso aparente**, como `shop.keys` e `result.trips`. Conferir antes de tirar.
- `GARI_TOOL_LEVELS = 10` ainda engana: as ferramentas vão até o nível 20.
- `render/scene.ts:223` recebe um parâmetro `_water` que ignora.

### M7. Números fora de `config/`

Uma contagem aproximada achou 487 números soltos fora de `config/`. Muitos são de desenho (SVG, efeitos) ou de telas de desenvolvimento e não incomodam. Os que valem mover são os de comportamento, como a distância do cachorro até a pessoa em `sim/pets.ts`:

```ts
const x = player.x + Math.sin(player.yaw) * 1.5;
```

## 8. Testes

| Existe | Cobre |
|---|---|
| `make balance`: 24 testes, 2min13 | ritmo, dinheiro, esperas |
| `tests/soak` | partida longa no navegador |
| `make check` | tipos, estilo, luz gravada |
| `scripts/provas` | fotos, conferidas por quem olha |

O dono decidiu não ter testes unitários, e isso é respeitado aqui. Mas D1 é o tipo de defeito que jogar não revela, porque exige um arquivo estragado. **Sugestão, se o dono aprovar:** um único teste que estraga arquivos salvos e confere que o jogo abre. O experimento deste relatório já faz isso em segundos. Também não há conferência automática no GitHub: tudo depende de rodar `make check` antes de enviar.

## 9. Segurança e dependências

- `npm audit`: 0 vulnerabilidades. Só `vite` (8.4.5 para 8.4.6) e `@types/node` têm versão mais nova.
- `innerHTML` aparece 5 vezes, sempre com desenho escrito no próprio código, nunca com texto de fora.
- O repositório é pesado: 413 MB de histórico, 357 MB em `art/` (a pasta `art/light` tem 267 MB no disco) e 154 MB em `docs/`. Não afeta o jogo, só o tempo de copiar o projeto.

## 10. O que fazer, em ordem

| Ordem | O quê | Tamanho | Risco de mexer |
|---:|---|---|---|
| 1 | D1: conferir as regiões salvas e tratar a exceção | médio | baixo |
| 2 | D2: cortina com `try/finally` e aviso | pequeno | baixo |
| 3 | D3, D5 e D6: salvar mais vezes, anel, relógio | pequeno | baixo |
| 4 | D4: guardar o sorteio e encolher o arquivo | médio | médio: muda o formato salvo, pede conversão |
| 5 | M4 e M6: comentários vencidos e sobras | pequeno | baixo |
| 6 | M1: parar de criar objetos por quadro | médio | médio: medir antes e depois |
| 7 | M2, M3 e M5: círculos, nomes antigos, arquivos grandes | grande | alto: só depois de o dono jogar |

Os itens 1 a 3 valem antes de mostrar o jogo a outras pessoas. O 7 não traz nada que o jogador veja e pode esperar.
