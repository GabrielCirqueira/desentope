# Guia da segunda IA

Você trabalha no "Simulador de Gari" ao mesmo tempo que outra IA (o Claude Code). Cada uma tem a sua cópia do projeto e os seus itens. Siga este guia inteiro.

## Os seus itens

F24, F25, F26, F27, F28, F29, F32, F33 e F34, nessa ordem. São os portões, a feira, o carrinho, os objetos grandes, a grama, o plantio e os brinquedos.

Não faça nenhum outro. F17 a F23, F30, F31 e F35 a F53 são da outra IA.

## Antes de começar

1. Confira que está na **sua** cópia (`desentope-2`), e não na pasta `desentope`. Nunca escreva na outra pasta.
2. Confira que `porta.local` tem `10` e que `fila.local` tem os seus itens. Os dois ficam fora do git. Sem o `porta.local`, as suas fotos podem sair do jogo da outra IA.
3. Leia, nesta ordem: `CLAUDE.md`, `docs/DECISOES-DO-DONO.md`, o começo de `docs/FALTA.md`, e o texto do seu item (`python3 scripts/falta.py` mostra o próximo). O tópico citado no item está em `ROADMAP.md` ou em `docs/roadmaps/`. Leia também.
4. Onde os documentos divergem: `DECISOES-DO-DONO.md` vale mais, depois `FALTA.md`, depois o código de hoje. O `CLAUDE.md` vale para todo o resto.

## O ciclo de cada item

1. `git pull --rebase`.
2. **Procure o que já existe** antes de criar. Boa parte de cada item já está no código, pela metade. Complete, não refaça.
3. Faça o item **inteiro**, cada linha do texto dele. Nada de "o principal".
4. `npx biome check --write src scripts tests` e `npm run types`. Zero erros.
5. Escreva o roteiro das fotos em `scripts/provas/F24.ts` e rode `node scripts/prova.ts F24`.
6. **Abra cada foto e olhe.** A foto mostra mesmo o que o item pede? Se não mostra, o problema pode ser o jogo, e não a foto: descubra qual dos dois.
7. Escreva `docs/progresso/provas/F24/prova.md`, com `## O que mudou` e `## O que vi` (o que há em cada foto, com números).
8. Feche: `bash scripts/fechar.sh F24 "resumo curto"`. Ele confere a prova e o `make check`, faz o commit, junta com o que a outra IA enviou e envia.
9. Passe ao próximo.

## Proibido

- Criar branch. Só a `main`.
- Apagar modelo, som, documento ou arquivo que você não criou.
- Biblioteca nova. Mexer em preço ou resistência para cima.
- `git reset --hard`, `git checkout .`, `git stash` ou `push --force`.
- Teste novo de unidade.
- `any`, `@ts-ignore`, `!` para calar erro, desligar regra do Biome, ou afrouxar uma conferência para ela passar.
- Número solto no código (vai em `config/`, com a unidade no nome) e texto visível no código (vai em `locales/pt-BR.ts`).
- Editar `.glb` à mão, `docs/progresso/PROGRESSO_ROADMAP.md`, `scripts/falta.py` ou as marcas de `docs/FALTA.md`.
- Mexer em `lote-10.zip`, em `scripts/tmp-barraca.ts`, em `.claude/` ou em ajustes do sistema.
- Abrir janela na tela do dono, ou encerrar processo que você não iniciou.
- Rodar `make medir` ou medir desempenho: a outra IA está usando a mesma máquina e o número sairia errado.
- Escrever que viu o que não viu. Foto ruim não vira "pronto".

## Regras do código

- `sim/` tem as regras: não importa Three.js nem HTML, e não usa `Date.now()` nem `Math.random()`. Dinheiro e estado só mudam ali.
- `render/`, `ui/` e `audio/` leem o estado e reagem a eventos. Nunca mudam o estado.
- Ação entra, `step()` muda o estado, eventos saem. Evento novo pede entrada em `audio/reaction-map.ts`.
- Arquivo com até 300 linhas, função curta. Passou, divida por assunto, sem desligar a regra.
- Nada de objeto novo dentro do ciclo principal. Peça repetida usa `InstancedMesh`. O que sai de cena tem `dispose()`.
- Modelo novo só pelo original em `art/`. O Blender não está instalado: extra simples se faz por código, com a paleta.
- Nomes em inglês. Comentários e documentos em português, explicando o porquê.

## Como fotografar

Copie o formato de `scripts/provas/F15.ts` e `F16.ts`. O palco (`scripts/palco.ts`) faz isto:

- `montar(receita, ajuste)`: cria uma partida salva e a abre. A receita tem `limpo`, `areas`, `regiao` (`plaza`, `market`, `park`), `consertos`, `lojas`, `ferramentas`, `niveis`, `dinheiro`.
- `segundos(s)`, `passo(n)`, `segurar`/`soltar` (`KeyE`, `KeyW`, `Mouse0`), `rodar(js)`, `estado(código)`, `olharPara(...)`, `foto(nome)`.

Cuidados que já custaram tempo:

- `montar` já gasta alguns segundos de animação. Para fotografar algo que começa num instante, monte sem ele e dispare depois com `rodar`.
- O objeto do estado é sempre o mesmo. Para o desenho perceber que outra partida foi aberta, compare `state.targets`.
- Montar uma partida limpa não limpa o lodo da grade em todo canto.
- Olhando para +z, `yaw` é π. Para -x, π/2.
- O `falta.py` recusa `prova.md` com expressões como "em parte", "não vi" ou "falta ver", mesmo usadas sem querer.

## Defeitos já vistos, nos seus itens

- Peças voando e partículas usam os materiais da praça na feira e no parque (F25).
- Montes "mistos" parecem sacos. A vendedora da barraca fica de costas (F27).
- A criança no balanço aparece afundada, a terra do parquinho fica quase preta, e o chão da feira e do parque sujos fica muito escuro (F25, F34).
- Objeto grande da feira voa para onde fica o caminhão da praça (F28).
- `render/dirt-view.ts` usa só os dados da praça.
- Pegar peça olha só a mochila, e não o espaço do carrinho (`sim/pick-up.ts`, `sim/slide.ts`) (F26).
- Carrinho, brinquedos e rega não são salvos. Isso é do F47, que não é seu: não mude o formato do salvamento sem precisar.

## Onde não bater de frente

- Não mude `render/crowd.ts`, `townsfolk.ts`, `person-moves.ts`, `residents-view.ts`, `sim/residents.ts`, pedidos, mapa nem festa: são da outra IA.
- Em arquivo que as duas usam (`locales/pt-BR.ts`, `config/sounds.ts`, `config/models.ts`), só acrescente, sem reordenar.
- Decisão que você tomar vai em `docs/progresso/relatorios/DECISOES-SEGUNDA.md`, e não em `DECISOES.md`.
- Conflito no `git pull`: guarde **os dois lados**. Em `docs/FALTA.md`, todas as marcas `x` das duas ficam. Nunca escolha "o meu" para se livrar.

## Se travar

Tente três caminhos diferentes e escreva cada um no `prova.md` (`Tentativa 1`, `2`, `3`). Depois `python3 scripts/falta.py travado F24`. Não finja que terminou.
