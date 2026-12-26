# Reforma do código

> **Encerrada em 26/12/2026.** Os itens R01 a R55 viraram os tópicos 254 a 308, nos lotes [14](../historico/progresso/PROGRESSO_ROADMAP_14.md), [15](../historico/progresso/PROGRESSO_ROADMAP_15.md) e [16](../historico/progresso/PROGRESSO_ROADMAP_16.md) do progresso.

Deixar o código bonito, em português, em pastas organizadas e documentado. **O jogo continua idêntico.**

O padrão está em [PADRAO.md](PADRAO.md). O destino de cada um dos 498 arquivos está em [mapa.csv](mapa.csv). As palavras estão em [glossario.csv](../referencia/glossario.csv).

## Como trabalhar

1. `python3 scripts/reforma/lista.py` mostra o próximo item.
2. Faça o item inteiro. Se ele tem `Pastas:`, siga a receita da fase 4.
3. `python3 scripts/reforma/lista.py feito R20` confere tudo (nomes, tamanhos, documento, `check` e retrato) e só marca se passar.
4. Um commit por item: `refactor: R20 rastelo e pegador`. Envie. Se um item for grande, faça commits menores no meio, sempre com `npm run check` passando.
5. Vá para o seguinte sem escrever resumo.

**Não pergunte nada.** Dúvida de nome: glossário, e na falta, a palavra mais simples. Dúvida de onde dividir: por assunto. Anote escolhas que afetam vários arquivos em `docs/reforma/escolhas.md`.

**Uma sessão só.** Mudar arquivos de lugar com outra IA ou outra cópia trabalhando junto causa conflito em tudo.

**Deu diferença no retrato?** O erro é da reforma. Ache o commit com `git bisect` ou desfaça o pedaço. **Nunca** grave o retrato de novo para passar.

**Travou?** Três caminhos diferentes, escritos em `docs/reforma/travados/Rxx.md`, e `lista.py travado Rxx`. Cabem 3 no total.

### Fora desta reforma

- **Corrigir defeitos** (D1 a D6 da avaliação técnica) e parar de criar objetos por quadro (M1): mudam o que o jogo faz. Ficam para depois, com o código já arrumado.
- **Os modelos novos.** O dono vai importar no fim. Não toque em `public/`: os caminhos de lá são os que o pacote de modelos usa.
- Função nova, ajuste de número, troca de texto, biblioteca nova, regenerar luz ou modelo.
- Teste unitário novo. O retrato é a prova.

### As ferramentas

| Comando | O que faz |
|---|---|
| `python3 scripts/reforma/mover.py src/config` | mostra o que mudaria de lugar; com `--ja`, muda e acerta as importações |
| `python3 scripts/reforma/nomes.py listar <pasta>` | lista os nomes em inglês que nascem ali, com um palpite de tradução |
| `python3 scripts/reforma/nomes.py aplicar` | troca todos pelo TypeScript, em todos os arquivos, e recusa nome que se misturaria com outro |
| `python3 scripts/reforma/medir.py <pasta>` | diz o que ainda está fora do padrão |
| `npm run retrato` | o robô joga e compara com o jogo de antes (criado no R02) |
| `npm run retrato:telas` | compara fotos com as de antes (criado no R03) |

**Nunca traduza nome por procurar e trocar no texto.** Use `nomes.py`: ele sabe a diferença entre dois `count` do mesmo arquivo.

## Lista

- [x] R01 · Ponto de volta
- [x] R02 · Retrato das regras
- [x] R03 · Retrato das telas
- [x] R04 · Configuração e regras
- [x] R05 · Desenho e interface
- [x] R06 · As camadas pequenas
- [x] R07 · Testes e roteiros
- [x] R08 · Raiz do projeto
- [x] R09 · Documentos nas pastas certas
- [x] R10 · Pasta da arte
- [x] R11 · Conferir o glossário
- [x] R12 · Os códigos guardados
- [x] R13 · Onde o tipo não protege
- [x] R14 · Blindar o arquivo salvo
- [x] R15 · O estado e o passo
- [x] R16 · Jogador e câmera
- [x] R17 · Lodo e Escovão
- [x] R18 · Lixo: áreas e espalhamento
- [x] R19 · Lixo: alvos, montes e mochila
- [x] R20 · Objetos grandes
- [x] R21 · Ferramentas: a base
- [x] R22 · Rastelo, pegador e mãos
- [x] R23 · Gancho
- [x] R24 · Pá e mangueira
- [x] R25 · Machado e marreta
- [x] R26 · Dinheiro: vender e melhorar
- [x] R27 · Ralos, água e final
- [x] R28 · Raros e conquistas
- [x] R29 · Regiões, portões e mapas
- [x] R30 · Consertos e lojas
- [x] R31 · Moradores e bichos
- [x] R32 · Pedidos e novidades
- [x] R33 · Feira
- [x] R34 · Parque
- [x] R35 · Praça viva e efeitos
- [x] R36 · Luz, céu e clima
- [x] R37 · A cena e os modelos
- [x] R38 · Qualidade e desempenho
- [x] R39 · Som
- [x] R40 · Teclado, mouse e controle
- [x] R41 · Painel do jogo
- [x] R42 · Telas e textos
- [x] R43 · Estilos
- [x] R44 · Arquivo salvo e plataforma
- [x] R45 · Abrir o jogo e ligar as partes
- [x] R46 · Desenvolvimento e robô
- [x] R47 · Roteiros
- [x] R48 · Sem círculos
- [x] R49 · Sobras
- [x] R50 · A regra passa a valer sozinha
- [x] R51 · Documentos gerais
- [x] R52 · Guias
- [x] R53 · CLAUDE.md novo
- [x] R54 · Conferência geral
- [x] R55 · Entregar

## Fase 1: proteger

### R01 · Ponto de volta
- Retrato: não

- Guarde o que estiver solto num commit. Crie a marca `antes-da-reforma` e envie. Trabalhe num ramo novo, `reforma`.
- Confirme que nenhuma outra sessão ou `git worktree` está em uso (`git worktree list`). Se houver, termine e junte antes.
- Rode `python3 scripts/reforma/medir.py` e guarde a saída em `docs/reforma/antes.txt`.
- No `CLAUDE.md`, troque "Nomes de código em inglês" por "Nomes de código em português, sem acento. Ver `docs/reforma/PADRAO.md`".

### R02 · Retrato das regras
- Retrato: não
- Rodar: npm run retrato

O que prova que o jogo não mudou. Crie `scripts/reforma/retrato/regras.ts` com o robô que já existe:

- **Partidas:** a cidade inteira em 3 sementes, só a praça em mais 5, e as 5 ordens de compra de `scripts/ordens.ts`.
- **O que guarda:** a cada minuto de jogo, um resumo (`sha256`) do **texto do arquivo salvo** daquele instante e a quantidade de acontecimentos até ali. Não use nome de campo nem de evento no resumo: eles vão mudar de língua. O texto do arquivo salvo não muda.
- **Partidas antigas:** as 9 de `tests/saves/` abertas, jogadas por 10 minutos e salvas: guarde o resumo do texto final.
- **Sons:** a saída de `scripts/sons-eventos.ts`, só com o arquivo de som de cada linha.
- **Pacote:** a lista de arquivos de `dist/models`, `dist/audio` e `dist/icons` depois do pacote enxuto.
- Tudo em `docs/reforma/retrato/regras.json`. `npm run retrato -- --gravar` grava uma vez só; `npm run retrato` compara e diz a primeira semente e o primeiro minuto diferentes.

**Pronto quando:** rodou duas vezes seguidas sem diferença. E, trocando de propósito um preço em 1, ele acusa (desfaça depois).

### R03 · Retrato das telas
- Retrato: não
- Rodar: npm run retrato:telas

Crie `scripts/reforma/retrato/telas.ts`, com o palco (`scripts/palco.ts`) e `src/app/dev-screens.ts`:

- 40 fotos em 1280 × 720: as 20 principais telas e estados do painel; cada ferramenta na mão; as três regiões sujas e limpas; uma loja abrindo, uma barraca montada, moradores, Caramelo, plantio, um brinquedo, a festa e a tela final.
- Compare ponto a ponto dentro do próprio Chrome. Passa com até 0,2% de pontos diferentes. Fotografe duas vezes antes de gravar: se alguma variar mais que isso sozinha, congele melhor o momento dela ou troque a cena.
- Fotos de base em `docs/reforma/retrato/telas/`, em `.webp`. As diferenças vão para uma pasta fora do Git.
- Guarde também `make medir` nos três níveis, em `docs/reforma/retrato/quadros-antes.txt`.

**Pronto quando:** duas rodadas seguidas passam, e mudar uma cor de propósito é acusado.

## Fase 2: cada coisa na sua gaveta

Aqui **só se muda de lugar**. Nenhum nome de função, nenhuma divisão. Assim, se algo quebrar, a causa é uma só.

Para cada pasta: `mover.py <pasta>`, leia o resultado, `mover.py <pasta> --ja`, acerte à mão o que ele listar, `npm run fix`, `npm run check`, commit.

### R04 · Configuração e regras
- Retrato: regras

- `mover.py src/config` e depois `mover.py src/sim`. O primeiro cria os atalhos `#camada/` no `package.json`.
- No `biome.json`, as fronteiras: troque `src/config/**` por `src/configuracao/**` e `src/sim/**` por `src/regras/**`, e em **todos** os grupos proibidos troque `**/sim/**` por `#regras/**`, `**/render/**` por `#desenho/**`, e assim por diante, para todas as camadas. Mantenha também a forma antiga enquanto existir pasta antiga.
- Prove que a fronteira funciona: importe `#desenho/cena/cena` num arquivo de `regras`, veja o erro e desfaça.

### R05 · Desenho e interface
- Retrato: tudo

`mover.py src/render` e `mover.py src/ui`. Confira caminhos escritos em `url(...)` nos estilos e a ordem de `@import`.

### R06 · As camadas pequenas
- Retrato: tudo

- `mover.py src/audio src/input src/locales src/platform src/app`. O `index.html` passa a abrir `/src/aplicacao/principal.ts`.
- Confira `import.meta.glob`, `import.meta.url` e o carregamento das partidas prontas (F8), que a ferramenta não acerta sozinha.
- `src/` fica só com as 9 pastas em português. Tire do `biome.json` as formas antigas.

### R07 · Testes e roteiros
- Retrato: tudo
- Rodar: npm run build

- `mover.py tests` e `mover.py scripts`. Acerte `package.json`, `Makefile`, `vite.config.ts`, `tsconfig.node.json` e `biome.json`.
- **Atenção:** roteiro que acha a raiz do projeto com `'..'`, `import.meta.dirname` ou `__file__` desceu uma pasta. Procure todos.
- `scripts/provas/F*.ts` vão para `scripts/provas/itens/`.
- Rode cada comando do `make` que não gera arte e confira que ainda funciona: `check`, `build`, `models`, `audio`, `balance`, `medir`, `pacote-linux`. Guarde a lista com o resultado em `docs/reforma/comandos.txt`.

### R08 · Raiz do projeto
- Retrato: regras

- Na raiz ficam só: `README.md`, `CLAUDE.md`, `Makefile`, `package.json`, `package-lock.json`, `index.html`, os `tsconfig*.json`, `biome.json`, `vite.config.ts` e os arquivos que começam com ponto.
- `lote-10.zip`, `terminar-o-jogo.zip` e outros pacotes vão para `arquivo/pacotes/`. `ROADMAP.md` antigo vai para `docs/historico/roadmaps/`. **Não apague nada.**
- `fila.local` e `porta.local` são de uso local: se algum roteiro os lê, passam para `.local/`, fora do Git, e o roteiro lê de lá.
- Junte `tsconfig` repetido, se houver. Cada arquivo de configuração que aceita comentário explica no topo para que serve.

### R09 · Documentos nas pastas certas
- Retrato: regras

Só mudar de lugar e acertar os links. O texto é da fase 5.

```
docs/
  README.md            índice de tudo
  comecar/             instalar, comandos, primeira mudança
  arquitetura/         como o código funciona por dentro
  funcionalidades/     um documento por parte do jogo
  guias/               passo a passo: criar ferramenta, lixo, pedido...
  referencia/          modelos-3d, kit-modular, sons, estilo visual
  loja/                Steam
  reforma/             este roteiro
  historico/           progresso, roadmaps, importados, pesquisa, relatórios, decisões antigas
```

- `docs/progresso` inteira vai para `docs/historico/progresso`. Os roteiros que escrevem lá (`update_roadmap.py`, `falta.py`, `prova.ts`, `fotos-fixas.ts` e outros) passam a usar o caminho novo.
- `GUIA-SEGUNDA-IA.md`, `REGRAS-DUAS-IAS.md`, `contexto-proxima-sessao.md`, `FALTA.md`, `o-que-falta.md` e `sons-que-faltam.md` vão para `historico/`.
- Confira que nenhum link interno de `docs/` quebrou, com um roteiro curto em `scripts/conferir/links-dos-documentos.ts` ligado ao `npm run check`.

### R10 · Pasta da arte
- Retrato: regras

- Os 34 programas soltos em `art/` vão para `art/geradores/`, em `modelos/`, `icones/`, `sons/`, `mapas/`, `luz/` e `comum/` (`lib.py`, `synth.py`, `bike.py`, `palette.json`).
- Eles se importam pelo nome. Em vez de mexer em cada um, o `Makefile` chama com `PYTHONPATH` apontando para essas pastas.
- Os três protótipos vão para `art/prototipos/`; `ensaios`, para `art/ensaios/` como está.
- **Prova:** gere um modelo, um ícone, um som e um mapa numa pasta temporária e compare com os de `public/`. Não gere nada por cima.
- `art/README.md` explica cada pasta e o comando de cada gerador.

## Fase 3: a base em português

### R11 · Conferir o glossário
- Retrato: não

- Rode `nomes.py listar src` e leia a parte "Palavras que o glossário não conhece". O que for inglês entra no `glossario.csv` (`ingles;portugues;tipo`, com `v` verbo, `n` nome, `a` qualidade, `p` ligação). Repita até a lista só ter português e nomes próprios.
- Decida de uma vez as palavras que se confundem e escreva em `docs/reforma/escolhas.md`: `layer` aqui quer dizer **área**, não camada; `view` em `desenho` é o próprio objeto desenhado; `step` é `passo`; `hud` é `painel`; `stall` é `barraca` e `shop` de comprar ferramenta também é "barraca" para quem joga, então use `barracaDaFeira` e `bancaDeFerramentas`.
- Não aplique nada ainda.

### R12 · Os códigos guardados
- Retrato: não

Escreva `docs/arquitetura/codigos-em-ingles.md`: a tabela de todos os códigos entre aspas que não podem mudar, com o nome em português ao lado (`rake`: rastelo, `market`: feira) e onde cada um aparece (arquivo salvo, modelo, som, ícone, texto, endereço). É ela que decide quando um nome tem o aviso TEXTO.

### R13 · Onde o tipo não protege
- Retrato: não

Liste em `docs/reforma/campos-por-texto.md` todo lugar em que um campo é lido sem o TypeScript conferir o nome: `JSON.parse(...) as`, `as unknown as`, `Object.entries`, `Object.keys`, `estado[chave]`, `['x', 'y'].every(...)`, código que roda dentro da página nos roteiros (`page.evaluate`, `window.__palco`) e atributos `data-`. Cada linha com o arquivo e o que quebraria. Volte a ela em todo item da fase 4.

### R14 · Blindar o arquivo salvo
- Retrato: regras

Hoje a partida guardada usa os nomes dos campos do estado, e a feira e o parque gravam **o alvo inteiro**. Se um campo mudar de nome, a partida antiga quebra em silêncio.

- Crie em `src/plataforma/partida-salva/` o tipo do arquivo (`formato.ts`, em inglês, igual ao que é gravado hoje) e a tradução nos dois sentidos, campo por campo: `estado-para-arquivo.ts` e `arquivo-para-estado.ts`. Como `plataforma` só usa tipos de `regras`, o que precisar de regra fica em `src/regras/partida/`.
- Vale para tudo que é guardado: partida, regiões, opções, conquistas, melhor tempo, amostras e as partidas prontas do F8.
- O texto gravado tem de sair **igual, letra por letra**, com os campos na mesma ordem. A versão do arquivo não muda.

**Pronto quando:** o retrato passa. Prova extra: troque `money` por `dinheiro` no estado com `nomes.py` (coluna `novo`: `!dinheiro`), rode o retrato, e ele continua passando. Pode deixar trocado.

Com `formato.ts` criado, `nomes.py` para de dar o aviso TEXTO por causa das partidas guardadas. Por isso este item vem antes de qualquer tradução.

### R15 · O estado e o passo
- Pastas: src/regras/partida; src/configuracao/partida
- Documento: docs/arquitetura/estado-passo-e-eventos.md
- Retrato: tudo

O miolo que todos usam: `estado.ts`, `passo.ts`, `eventos.ts`, `acoes.ts`, `progresso.ts`, `partida-salva.ts` e `sorteio.ts`.

- Traduza os campos do estado, os tipos de acontecimento e os de ação. São os nomes mais usados do projeto, por isso vêm antes dos assuntos.
- O estado vira a soma de partes: cada assunto declara a sua (`EstadoDosPedidos` em `regras/pedidos`), e `estado.ts` só junta.
- `passo.ts` deve ler como uma lista: uma linha por assunto, na ordem de hoje.
- Tire de `estado.ts` o que é função. É isso que cria o círculo de 23 arquivos.

## Fase 4: um assunto por vez

A receita, igual para todos:

1. **Leia** todos os arquivos do assunto, nas três ou quatro camadas, antes de mexer.
2. **Nomes:** `nomes.py listar <pastas do item>`, corrija a coluna `novo` inteira, `aplicar`, `npm run fix`, `npm run check`. Repita até `medir.py` não achar nome em inglês. Os campos com aviso TEXTO não reprovam: olhe um por um na tabela do R12 e traduza (`!novo`) os que não estão lá. Traduza também os códigos entre aspas que só vivem dentro do código. Commit.
3. **Dividir:** arquivos e funções acima do limite e os que misturam assunto. Commit.
4. **Clareza:** condição comprida com nome, saída cedo, número solto para `configuracao`, comentário vencido corrigido, nome de lote fora. Commit.
5. **Documento:** escreva o do item com o código fresco na cabeça, no molde abaixo.
6. `lista.py feito`.

O molde de cada documento de funcionalidade:

```md
# Gancho
Uma frase: o que é, para quem joga.
## O que é            o que a pessoa vê e faz, com os números de hoje
## Como funciona      o caminho pelos arquivos, do clique ao desenho, com um exemplo
## Onde mexer         tabela "quero mudar..." e o arquivo
## Cuidados           o que quebra se mexer errado, e códigos que não mudam
```

Escreva para alguém que sabe o básico de programação e nunca abriu o projeto. Frases curtas, sem número de lote. Cite os arquivos entre crases com o caminho inteiro: a conferência verifica se existem.

### R16 · Jogador e câmera
- Pastas: src/configuracao/jogador; src/regras/jogador; src/desenho/jogador
- Documento: docs/funcionalidades/jogador-e-camera.md
- Retrato: tudo

Andar, pular, correr, deslizar, subir degrau, esbarrar, balanço e tremor. `movimento.ts` (207 linhas) se divide por movimento.

### R17 · Lodo e Escovão
- Pastas: src/configuracao/lodo; src/regras/lodo; src/desenho/lodo
- Documento: docs/funcionalidades/lodo-e-escovao.md
- Retrato: tudo

A grade do lodo, o que protege o chão, a faixa que limpa, os 20 níveis e a espuma. `lodo.ts` (260) e `escovao.ts` (209): separe a grade, o apagar, a proteção e a contagem.

### R18 · Lixo: áreas e espalhamento
- Pastas: src/configuracao/lixo; src/regras/lixo/areas; src/regras/lixo/espalhamento; src/desenho/lixo/areas
- Documento: docs/funcionalidades/areas-e-lixo.md
- Retrato: tudo

As 8 áreas, os materiais e o sorteio de onde cada coisa cai. `espalhar.ts` (332 linhas) vira um arquivo por tipo de alvo mais um que chama na ordem. **A ordem do sorteio não pode mudar.** `layerIndex` vira `indiceDaArea`.

### R19 · Lixo: alvos, montes e mochila
- Pastas: src/regras/lixo/alvos; src/regras/lixo/mochila; src/desenho/lixo/alvos; src/desenho/lixo/montes; src/desenho/lixo/pecas
- Documento: docs/funcionalidades/alvos-montes-e-mochila.md
- Retrato: tudo

Mirar, puxar, tirar peça, encher a mochila e o que voa. `usar.ts` (273) ainda tem a ponte com o jogo antigo de camadas: tire a ponte, mantendo o que ela faz. `alvos.ts` (253 nas regras, 239 no desenho) se divide.

### R20 · Objetos grandes
- Pastas: src/configuracao/objetos-grandes; src/regras/objetos-grandes; src/desenho/objetos-grandes
- Documento: docs/funcionalidades/objetos-grandes.md
- Retrato: tudo

Arrancar, voar e o que cada um solta. `notas-bolas-e-papeis.ts` são três arquivos.

### R21 · Ferramentas: a base
- Pastas: src/configuracao/ferramentas/comum; src/regras/ferramentas/comum; src/desenho/ferramentas/comum; src/desenho/ferramentas/curvas
- Documento: docs/funcionalidades/ferramentas.md; docs/guias/criar-uma-ferramenta.md
- Retrato: tudo

Ter, trocar, níveis, marcos, barra, mão, anel no cabo e curvas de movimento. `marcos-de-nivel.ts` da configuração se divide: cada ferramenta fica com os marcos na pasta dela.

### R22 · Rastelo, pegador e mãos
- Pastas: src/configuracao/ferramentas/rastelo; src/regras/ferramentas/rastelo; src/regras/ferramentas/pegador; src/desenho/ferramentas/rastelo
- Documento: docs/funcionalidades/ferramentas/rastelo-e-pegador.md
- Retrato: tudo

### R23 · Gancho
- Pastas: src/configuracao/ferramentas/gancho; src/regras/ferramentas/gancho; src/desenho/ferramentas/gancho
- Documento: docs/funcionalidades/ferramentas/gancho.md
- Retrato: tudo

### R24 · Pá e mangueira
- Pastas: src/configuracao/ferramentas/pa; src/regras/ferramentas/pa; src/regras/ferramentas/mangueira; src/desenho/ferramentas/pa
- Documento: docs/funcionalidades/ferramentas/pa.md; docs/funcionalidades/ferramentas/mangueira.md
- Retrato: tudo

### R25 · Machado e marreta
- Pastas: src/configuracao/ferramentas/golpe; src/regras/ferramentas/golpe; src/desenho/ferramentas/golpe
- Documento: docs/funcionalidades/ferramentas/machado-e-marreta.md
- Retrato: tudo

`peca-que-quebra.ts` (210) mistura três coisas: pôr o modelo de pé, desenhar os riscos e partir em pedaços. Um arquivo para cada, e um que junta.

### R26 · Dinheiro: vender e melhorar
- Pastas: src/configuracao/comercio; src/regras/comercio; src/desenho/comercio; src/interface/telas/barraca
- Documento: docs/funcionalidades/vender-e-melhorar.md; docs/guias/mudar-precos-e-ritmo.md
- Retrato: tudo

Caçamba, venda, "sem parar", melhorias e a banca de ferramentas.

### R27 · Ralos, água e final
- Pastas: src/configuracao/agua; src/configuracao/final; src/regras/agua; src/regras/final; src/desenho/agua; src/desenho/final
- Documento: docs/funcionalidades/ralos-agua-e-final.md
- Retrato: tudo

### R28 · Raros e conquistas
- Pastas: src/configuracao/raros; src/configuracao/conquistas; src/regras/raros; src/regras/conquistas; src/desenho/raros
- Documento: docs/funcionalidades/raros-e-conquistas.md
- Retrato: tudo

### R29 · Regiões, portões e mapas
- Pastas: src/configuracao/regioes; src/regras/regioes; src/desenho/regioes
- Documento: docs/funcionalidades/regioes.md; docs/guias/criar-uma-regiao.md
- Retrato: tudo

Na configuração, use `docs/reforma/exemplo/` como modelo: pode copiar os arquivos, acertando os campos que o resto do código já usa. O exemplo deixou de fora `action: 'assemble'`, que era igual em todas as linhas: tire só se nada lê.

### R30 · Consertos e lojas
- Pastas: src/configuracao/reabertura; src/regras/reabertura; src/desenho/reabertura
- Documento: docs/funcionalidades/consertos-e-lojas.md
- Retrato: tudo

### R31 · Moradores e bichos
- Pastas: src/configuracao/moradores; src/regras/moradores; src/desenho/moradores
- Documento: docs/funcionalidades/moradores-e-bichos.md; docs/guias/criar-um-morador.md
- Retrato: tudo

### R32 · Pedidos e novidades
- Pastas: src/configuracao/pedidos; src/regras/pedidos; src/desenho/pedidos
- Documento: docs/funcionalidades/pedidos-e-novidades.md; docs/guias/criar-um-pedido.md
- Retrato: tudo

### R33 · Feira
- Pastas: src/configuracao/feira; src/regras/feira; src/desenho/feira
- Documento: docs/funcionalidades/feira.md
- Retrato: tudo

Barracas, carrinho, fregueses e vendedores. `carrinho.ts` (219): separe andar, puxar sozinho e virar na caçamba.

### R34 · Parque
- Pastas: src/configuracao/parque; src/regras/parque; src/desenho/parque
- Documento: docs/funcionalidades/parque.md
- Retrato: tudo

Plantar, regar, brinquedos, crianças e visitantes.

### R35 · Praça viva e efeitos
- Pastas: src/configuracao/praca; src/desenho/praca; src/desenho/efeitos
- Documento: docs/funcionalidades/praca-viva-e-efeitos.md
- Retrato: tudo

`praca-viva.ts` (317) e `vida-que-volta.ts` (292): um arquivo por coisa que se mexe.

### R36 · Luz, céu e clima
- Pastas: src/configuracao/ambiente; src/desenho/ambiente; src/desenho/ambiente/materiais; src/desenho/ambiente/ceu
- Documento: docs/arquitetura/luz-materiais-e-clima.md
- Retrato: tudo

Dentro do texto dos sombreadores, só mexa nos nomes que são nossos, e com o retrato das telas a cada troca. `sombreador-da-luz.ts` (250) se divide por trecho.

### R37 · A cena e os modelos
- Pastas: src/configuracao/cena; src/desenho/cena; src/desenho/cena/instancias; src/desenho/cena/modelos
- Documento: docs/arquitetura/cena-e-modelos.md
- Retrato: tudo

`cena.ts` (359) deve só chamar cada assunto, na ordem de hoje. `modelos.ts` (381) é o cadastro: divida por pasta de `public/models`, um arquivo de tabela para cada.

### R38 · Qualidade e desempenho
- Pastas: src/configuracao/qualidade; src/desenho/qualidade
- Documento: docs/arquitetura/desempenho.md
- Retrato: tudo
- Rodar: make medir

Compare com `quadros-antes.txt`. Mais de 5% pior em qualquer nível, ache a causa antes de seguir.

### R39 · Som
- Pastas: src/configuracao/som; src/som
- Documento: docs/funcionalidades/som-e-musica.md; docs/guias/colocar-um-som.md
- Retrato: tudo

### R40 · Teclado, mouse e controle
- Pastas: src/configuracao/entrada; src/entrada
- Documento: docs/funcionalidades/controles.md
- Retrato: tudo

### R41 · Painel do jogo
- Pastas: src/configuracao/painel; src/interface/painel
- Documento: docs/funcionalidades/painel.md
- Retrato: tudo

### R42 · Telas e textos
- Pastas: src/interface/pecas; src/interface/telas; src/textos
- Documento: docs/funcionalidades/telas.md; docs/guias/criar-uma-tela.md
- Retrato: tudo

`pt-BR.ts` (605 linhas) vira um arquivo por assunto em `src/textos/pt-BR/`, e um que junta. As chaves e os textos não mudam, nem a ordem.

### R43 · Estilos
- Documento: docs/arquitetura/estilos.md
- Retrato: tudo
- Pastas: src/interface/estilos

- `pecas.css` (609) se divide: botão, placa, cartão, barra, tecla, avisos. `nomes-antigos.css` some: use os nomes novos nas telas.
- Classe em inglês que é nossa passa para português, no `.css` e onde é usada, uma tela por vez.
- Um arquivo só lista os `@import`, na ordem de hoje.

### R44 · Arquivo salvo e plataforma
- Pastas: src/plataforma
- Documento: docs/arquitetura/arquivo-salvo.md
- Retrato: tudo

Conferir o arquivo, converter versões antigas, guardar e abrir. `conferir.ts` (218) se divide por parte da partida. O que está em `formato.ts` fica em inglês, e as ferramentas já sabem disso.

### R45 · Abrir o jogo e ligar as partes
- Pastas: src/aplicacao/abertura; src/aplicacao/ciclo; src/aplicacao/ligacoes; src/aplicacao/partida; src/aplicacao/principal.ts
- Documento: docs/arquitetura/visao-geral.md; docs/arquitetura/ciclo-do-jogo.md
- Retrato: tudo

`sessao.ts` (334) e `fluxo-das-telas.ts` (288). Começar uma partida deve ler como uma lista: som, salvamento, telas, câmera, ciclo.

### R46 · Desenvolvimento e robô
- Pastas: src/aplicacao/desenvolvimento; src/regras/desenvolvimento; testes
- Documento: docs/arquitetura/robo-e-palco.md
- Retrato: tudo

`robo.ts` (705 linhas) se divide: olhar em volta, limpar, vender, comprar, andar entre áreas. O robô é quem faz o retrato: **se ele mudar de decisão, o retrato acusa.**

### R47 · Roteiros
- Pastas: scripts/comum; scripts/conferir; scripts/desenvolvimento; scripts/fotos; scripts/medir; scripts/montar; scripts/robo
- Documento: docs/comecar/comandos.md
- Retrato: tudo

- `pedidos-da-feira.ts` e `pedidos-do-parque.ts` são quase iguais: junte o que se repete.
- `scripts/provas/itens` e `scripts/arquivo` ficam como estão; só precisam compilar.
- `make` sozinho lista os comandos por assunto, em português.

## Fase 5: fechar

### R48 · Sem círculos
- Rodar: python3 scripts/arrumacao/medir.py --circulos
- Retrato: tudo

Nenhum grupo de arquivos dependendo uns dos outros. O caminho comum: mover o tipo para um arquivo só dele, ou passar a função como parâmetro.

### R49 · Sobras
- Retrato: tudo

- Tire o que nada usa: os 11 nomes e os 9 textos listados na avaliação técnica, parâmetros ignorados como `_water`, e `TODO` já resolvido. Confira cada um antes: texto pode ser montado (`` `loja.${id}` ``).
- Confira se `public/layouts` ainda é lido por alguém. Se não for, só anote em `defeitos-achados.md`: `public/` não se mexe.

### R50 · A regra passa a valer sozinha
- Pastas: src
- Rodar: npm run arrumado
- Retrato: regras

- No `biome.json`, o limite de função cai de 80 para 50 linhas.
- `medir.py`, `nomes.py`, `mover.py`, `base.py`, o glossário e `ficam-em-ingles.txt` saem da reforma e vão para `scripts/arrumacao/` e `docs/referencia/`, com os caminhos acertados. Crie `npm run arrumado` e ligue ao `npm run check`. Nome em inglês, arquivo grande e pasta cheia passam a reprovar.
- `lista.py` continua funcionando até o fim: confira os `import` dele.

### R51 · Documentos gerais
- Documento: README.md; docs/README.md; docs/comecar/instalar.md; docs/comecar/primeira-mudanca.md; docs/arquitetura/camadas-e-pastas.md; docs/arquitetura/glossario.md; docs/referencia/estilo-visual.md
- Retrato: não

- `README.md` da raiz: o que é o jogo, uma foto, três comandos e o mapa das pastas. Uma página.
- `jogo.md` e `tecnico.md` descrevem versões antigas. Aproveite o que ainda vale em `funcionalidades/`, `arquitetura/` e `referencia/`, e mande os originais para `historico/`.
- `primeira-mudanca.md`: mudar o preço de uma ferramenta, ver no jogo e enviar, passo a passo.
- `glossario.md`: as palavras do jogo em linguagem comum, geradas do `glossario.csv` e da tabela de códigos.
- Cada pasta de `src/` tem um `README.md` curto e verdadeiro: o que entra, o que não entra e um exemplo.
- Só português do Brasil: tire dos documentos a promessa de inglês e espanhol.

### R52 · Guias
- Documento: docs/guias/criar-um-lixo.md; docs/guias/criar-uma-loja-ou-conserto.md; docs/guias/conferir-e-publicar.md; docs/guias/instalar-os-modelos-detalhados.md
- Retrato: não

- Teste cada guia de `docs/guias/` seguindo ele de verdade num ramo descartável. Se faltou um passo, corrija o guia.
- **`instalar-os-modelos-detalhados.md`** é para o próximo passo do dono. O pacote `modelos-detalhados.zip` traz um prompt com os caminhos antigos. O guia diz, para cada passo dele, o arquivo novo: `config/quality.ts` virou `src/configuracao/qualidade/niveis.ts`, `render/layout-view.ts` virou `src/desenho/regioes/mapa.ts`, e assim por diante, incluindo o conferidor de modelos, o carregador, o material da paleta, as reservas de instâncias e os moradores. **Não instale os modelos.**

### R53 · CLAUDE.md novo
- Retrato: não

- Reescreva para o código de hoje, em até 150 linhas: comandos, pastas, quem usa quem, nomes, tamanhos, desempenho, salvamento e jeito de trabalhar. O que for explicação longa vira link para `docs/`.
- Tire o que não vale mais: nomes em inglês, três idiomas, testes unitários, metas de triângulos antigas.
- Traga do `PADRAO.md` as regras que ficam para sempre.

### R54 · Conferência geral
- Rodar: npm run build; make balance; make models; make audio; make medir
- Retrato: tudo

- Antes e depois lado a lado em `docs/reforma/resultado.md`: a saída do `medir.py` de `antes.txt` e a de agora, tamanho do pacote, quadros por segundo nos três níveis e o retrato sem diferença.
- Confira o pacote do Linux abrindo, jogando 1 minuto, salvando e abrindo de novo, sem janela.
- Leia 10 arquivos sorteados de camadas diferentes como quem nunca viu o projeto. O que não der para entender em um minuto, arrume.

### R55 · Entregar
- Retrato: tudo

- Junte `reforma` ao ramo principal sem espremer os commits, crie a marca `codigo-arrumado` e envie.
- Retrato, exemplo e lista continuam em `docs/reforma/` como histórico.
- Mensagem final ao dono, em até 12 linhas: os números de antes e depois, por onde começar a ler, os itens travados (se houver), o que está em `defeitos-achados.md` e o próximo passo, que é o guia dos modelos.
