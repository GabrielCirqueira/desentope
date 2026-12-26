# Simulador de Gari

Jogo casual 3D em primeira pessoa. TypeScript + Three.js, sem engine.
Um código só para navegador, Steam (Electron) e Android (Capacitor).

> **O jogo agora é a praça aberta** (lote 3 do `docs/historico/roadmaps/ROADMAP.md`, montada com o kit modular de `docs/referencia/kit-modular.md`). O jogo de um ponto só (o bueiro entupido no centro) está guardado na tag `praca-unica`: `git switch --detach praca-unica` abre ele de novo. Partes de `docs/referencia/tecnico.md` ainda descrevem o jogo antigo; o resumo no começo dele vale.

- Regras do jogo e números: `docs/referencia/jogo.md`
- Telas, assets, controles e estilo: `docs/referencia/tecnico.md`

Se o código e os documentos discordarem, pare e pergunte. Não escolha sozinho.

## Comandos

Todos têm atalho no `Makefile`. `make` sozinho mostra a lista.

| Comando | O que faz |
|---|---|
| `make dev` | abre o jogo numa janela própria (Electron), atualizando a cada mudança |
| `make dev-navegador` | abre o jogo no navegador |
| `make check` | tipos + Biome |
| `make balance` | tabela de ritmo da partida inteira |
| `make fix` | formata e corrige o que o Biome consegue |
| `make build` | gera a versão final |
| `make luz` | grava a luz da praça parada em `public/baked/` (refazer quando o mapa ou um modelo mudar) |
| `make models` | confere limites e paleta dos modelos 3D |
| `make audio` | confere se os sons existem, duram pouco e cabem no tamanho (`scripts/conferir/sons.ts`) |
| `make pacote-linux` | monta o jogo para instalar no Linux, em `dist-linux/` |
| `make progresso` | sincroniza `docs/historico/progresso/` com o checklist do `docs/historico/roadmaps/ROADMAP.md` |
| `make progresso-check` | aponta o que foi concluído sem registro |
| `make melhoria T="título"` | abre o registro da próxima melhoria |

Sem `make`, use `npm run dev:janela`, `dev`, `check`, `fix`, `build`, `models:check`, `audio:check`, `balance`, `progresso` e `progresso:check`.

O Biome cuida de lint e formatação. Não instale ESLint nem Prettier. Não desligue regra do `biome.json` para passar: conserte o código ou peça aprovação.

**Uma tarefa só está pronta quando `make check` passa e o jogo foi aberto e olhado.**

## Pastas

```
src/
  regras/       lixo, dinheiro, mochila, melhorias, água
  configuracao/ todos os números de equilíbrio
  desenho/      Three.js: cena, câmera, luz, efeitos
  interface/    telas e menus em HTML/CSS
  entrada/      teclado, mouse, controle e toque viram ações
  som/          sons e músicas
  plataforma/   salvamento, conquistas e o que muda entre web, Steam e Android
  textos/       textos em pt-BR
  aplicacao/    início, ciclo principal, liga as partes
testes/       só o jogador automático (`robo/`), a partida longa (`horas/`) e o auxiliar deles
public/       o que o jogo carrega pronto
  models/     modelos 3D em .glb
    clog/     bueiro e tampão
    trash/    lixos soltos
    tools/    mão, pá, gancho, mangueira, sucção
    scenery/  banca, carro, árvore e outros objetos soltos
    stations/ coleta, loja e prateleira
    rares/    objetos raros
    kit/      peças do mapa da praça (piso, borda, calçada, rua, cerca, prédio)
    props/    enfeites: palmeira, fonte, coreto, balanço
    piles/    montes para juntar
    big/      objetos grandes para arrancar
    dirt/     sujeira para lavar
    drains/   ralos e entupimentos pequenos
  audio/      sons e músicas
  baked/      luz gravada por `make luz`
  fonts/      fontes
scripts/      conferências e ferramentas de desenvolvimento
art/          originais que geram os modelos (Blender e scripts)
docs/         índice em docs/README.md
  referencia/ regras do jogo, telas, mapa e modelos
  loja/       página da Steam
  reforma/    a arrumação do código
  historico/  progresso, roadmaps, importados e decisões antigas
arquivo/      pacotes recebidos (fora do Git)
```

## Modelos 3D

- O jogo só carrega `.glb` de `public/models/` e `public/models-light/`. Nada de `art/` vai para a versão final.
- Para mudar um modelo, mude o original em `art/` e exporte de novo. Nunca edite o `.glb` à mão.
- Nome em inglês, minúsculo, com hífen: `trash-bag-black.glb`.
- Medidas em metros, origem na base, frente para o mesmo lado.
- Partes que se mexem ficam separadas e com nome dentro do modelo: `ramp`, `grate`, `bin`, `needle`, `nozzle`, `piece-1`.
- Todo modelo é registrado em `src/configuracao/cena/modelos.ts`. O resto do código usa o nome do registro, nunca o caminho do arquivo.
- Limite de triângulos: lixo 900, raro 5.000, ferramenta 10.000, cenário comum 6.000, peça de destaque 20.000, peça do mapa (`kit`) 1.500, enfeite (`props`) 2.500, objeto grande (`big`) 1.000, monte (`piles`) 6.500, sujeira (`dirt`) 500, ralo (`drains`) 3.700.
- Todos os modelos usam a mesma paleta de cores. No jogo, carregue **uma** vez e troque o material de todos por ela. Só o vidro tem material próprio.
- Pontos de encaixe vêm dentro dos modelos, como nós vazios: `slot-newsstand`, `slot-01`, `stand`, `drop-point`. Leia a posição deles, não escreva coordenada no código.
- Modelo de fora só entra com a licença anotada em `art/LICENSES.md`.

### Kit modular da praça

- A praça é montada com peças soltas numa grade de 4 m, lidas de um mapa (`docs/referencia/kit-modular.md`). Nenhum modelo tem a praça inteira.
- Os 126 modelos do kit estão em `configuracao/cena/modelos.ts` no grupo `lote3`, com as pastas `kit`, `props`, `piles`, `big`, `dirt`, `drains` e os novos de `trash` e `tools`. O mapa carrega os que pede.
- O mapa é gerado por `art/geradores/mapas/layout.py`. Para aumentar a praça, mude as letras do mapa e rode de novo.

### Modelos leves

Cada modelo existe em duas versões: o original (`public/models/`, alvos de perto) e o leve (`public/models-light/`, cenário e alvos de longe). Os arquivos têm os mesmos nomes, partes e encaixes. **O cenário do mapa usa a versão leve em todos os níveis** (lote 5, tópico 82).

- O código pede o modelo pelo nome (`car`) e não sabe qual versão veio. Nada de `if (leve)` nem de nome como `car-light`.
- Só `desenho/cena/modelos/carregador.ts` junta a pasta com o caminho. A pasta de cada nível vem de `modelsDir` em `configuracao/qualidade/niveis.ts`.
- As duas pastas ficam carregadas; a distância do modelo normal muda com o nível. A troca de nível vale ao reiniciar o jogo.
- Nunca edite um modelo leve à mão. Mude o original e rode `make art-light G=car` (sem `G`, gera todos).
- Modelo novo: faça o original, rode `make art-light`, cadastre o nome uma vez em `configuracao/cena/modelos.ts` e rode `make models`, que compara as duas pastas.

## Quem pode importar quem

| Pasta                         | Pode usar                              |
| ----------------------------- | -------------------------------------- |
| `configuracao`                | nada                                   |
| `textos`                      | nada                                   |
| `regras`                      | `configuracao`                         |
| `desenho`, `interface`, `som` | `regras` (só leitura), `configuracao`  |
| `interface`                   | também `textos`                        |
| `entrada`, `plataforma`       | os tipos de `regras`                   |
| `aplicacao`                   | todas                                  |

O Biome barra quem descumprir a tabela.

- `regras/` nunca importa Three.js, HTML, `window`, `Date.now()` ou `Math.random()`.
- Tempo e sorteio entram em `regras/` por parâmetro. Assim a mesma partida pode ser repetida em teste.
- `desenho`, `interface` e `som` nunca mudam o estado do jogo.
- Só `plataforma/` sabe se está na Steam, no Android ou no navegador.

## Como os dados andam

1. `entrada` transforma tecla, botão ou toque em **ação**: `pull`, `sell`, `buyUpgrade`.
2. `regras` recebe a ação, muda o estado e devolve **eventos**: `pieceRemoved`, `layerCleared`.
3. `desenho`, `interface` e `som` leem o estado e reagem aos eventos.

Exemplo: dinheiro muda só em `regras`. O som de moeda toca porque `som` ouviu o evento `sold`.

## Ciclo principal

- `regras` roda em passo fixo de 60 vezes por segundo. O desenho roda na velocidade da tela.
- Limite de 5 passos por quadro, para o jogo não travar tentando recuperar atraso.
- Ao perder o foco ou ir para segundo plano: pausar e salvar.

## Regras de código

- TypeScript com `strict` e `noUncheckedIndexedAccess` ligados.
- Proibido: `any`, `@ts-ignore`, `!` para calar erro e variável global que muda.
- Dado de fora (arquivo salvo, por exemplo) entra como `unknown` e é validado.
- Nenhum número solto no código. Preço, tempo, velocidade e chance ficam em `configuracao/`, com a unidade no nome: `tripSeconds`, `waterDropMeters`.
- Nenhum texto visível no código. Tudo em `textos/`.
- Nomes de código em português, sem acento. Ver `docs/reforma/PADRAO.md`. Documentos e comentários em português.
- Função faz uma coisa só. Passou de 40 linhas, considere dividir.
- Arquivo passou de 300 linhas, divida por assunto.
- Comentário explica o porquê, não o que a linha faz.
- Prefira funções e dados simples. Classe só quando há algo para criar e destruir.
- Não crie abstração para um uso só. Espere aparecer o terceiro caso.
- Erro nunca é engolido em silêncio. Trate ou mostre.

## Regras de desempenho

- Peças repetidas usam `InstancedMesh`. Nunca um objeto por lixo.
- Não criar `Vector3`, listas ou funções dentro do ciclo principal. Reaproveitar.
- Partículas e peças voando vêm de uma reserva criada no carregamento.
- Tudo que sai de cena libera geometria, material e textura com `dispose()`.
- Só o sol faz sombra.
- `pixelRatio` no máximo 2.
- Metas:

|                     | PC simples  | Celular simples                |
| ------------------- | ----------- | ------------------------------ |
| Quadros por segundo | 60          | 30                             |
| Chamadas de desenho | até 200     | até 100                        |
| Triângulos na tela  | até 350 mil | até 120 mil, com modelos leves |

Medidor de quadros disponível em modo de desenvolvimento.

## Salvamento

- O arquivo tem número de versão.
- Mudou o formato, escreva a conversão da versão antiga.
- Arquivo quebrado nunca derruba o jogo: guarde uma cópia, avise e comece novo.

## Testes

- Não há testes unitários: o dono do projeto confere jogando (decisão de 23/12/2026, tópico 43). Não crie testes novos sem pedido.
- Ficam o jogador automático (`make balance`: praça entre 1h50 e 2h20, cidade entre 3h e 3h50, primeira compra em até 60 s, nenhuma espera maior que 8 minutos, mexer na sujeira em 60% do tempo ou mais, vender até 10%) e a partida longa em `testes/horas/`.
- A tarefa está pronta quando `make check` passa e o jogo foi aberto e olhado.

## Registro

Tudo que muda no projeto fica escrito. Formato completo em `docs/historico/progresso/README.md`.

| O que foi feito                             | Onde registrar                                    |
| ------------------------------------------- | ------------------------------------------------- |
| Tópico do roadmap                           | `docs/historico/progresso/PROGRESSO_ROADMAP_N.md`           |
| Correção, ajuste ou pedido fora do roadmap  | `docs/historico/progresso/melhorias/`, com o próximo ID `M` |
| Medição, teste com pessoas, captura de tela | `docs/historico/progresso/relatorios/`                      |

- Registre na mesma tarefa, antes de dizer que terminou. Rode `npm run progresso:check`.
- Em **Verificação**, escreva só o que foi mesmo rodado ou visto, com o resultado.
- O que não deu para conferir vai em **Pendente**. Nunca apresente como feito.
- `PROGRESSO_ROADMAP.md` é gerado pelo script. Não edite à mão.

## Jeito de trabalhar

- Com duas IAs ao mesmo tempo, `docs/historico/REGRAS-DUAS-IAS.md` diz de quem é cada arquivo e como fazer commit e envio. Leia antes do primeiro commit.

- O trabalho segue o `docs/historico/roadmaps/ROADMAP.md`, um tópico por vez.
- Mexa só nos arquivos listados no tópico, mais o registro dele. Precisou de outro, pare, explique e peça aprovação.
- O que está em "Não entra aqui" não é feito, nem que pareça rápido.
- Uma mudança por vez, pequena e funcionando.
- Antes de criar algo, procure se já existe.
- Não misture reorganização com função nova no mesmo commit.
- Biblioteca nova só com aprovação. Explique para que serve e o que pesa.
- Commits curtos: `feat:`, `fix:`, `refactor:`, `balance:`, `docs:`, `test:`.
- Solução provisória leva `TODO(motivo)` e entra na lista de pendências da resposta.
- Mudou uma regra do jogo, atualize o documento em `docs/` junto.
- Não adicione função que ninguém pediu.
