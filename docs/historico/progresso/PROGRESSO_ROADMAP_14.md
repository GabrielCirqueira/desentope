# Progresso do Roadmap — Lote 14 (Reforma do código: pastas, base e primeiros assuntos)

> Detalhamento dos tópicos 254 ao 273.
>
> Cada tópico veio de um item da reforma, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md). A reforma arrumou o código sem mudar o jogo: o "retrato" é a comparação automática de 43 telas e das partidas do robô com as de antes.

---

### ✅ Tópico 254 — Ponto de volta
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R01, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Marca `antes-da-reforma-do-codigo` como ponto de volta e ramo `reforma`. O estado do código foi medido e guardado: 12.577 nomes em inglês, 44 arquivos grandes, 28 funções grandes, 10 pastas cheias, 194 arquivos sem explicação e 1.929 importações relativas.
- **Verificação**: A medida está em `docs/reforma/antes.txt`.
- **Diferente do plano**: A marca pedida, `antes-da-reforma`, já existia de uma reforma antiga; usei outro nome. A trava automática `lista.py ligar` não foi ligada, porque muda as configurações do Claude Code.
- **Arquivos**: `docs/reforma/antes.txt`, `docs/reforma/escolhas.md`
- **Commits**: cc366fa

### ✅ Tópico 255 — Retrato das regras
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R02, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: `npm run retrato` guarda o que prova que o jogo não mudou: a cidade em 3 sementes, a praça em mais 5, as 5 ordens de compra, as 9 partidas antigas, os sons de cada acontecimento e a lista de arquivos do pacote.
- **Verificação**: O retrato serviu até o fim: em 26/12 acusou 37 figuras que tinham saído do pacote, e isso foi corrigido (1ca0cf3).
- **Arquivos**: `scripts/reforma/retrato/regras.ts`, `docs/reforma/retrato/regras.json`
- **Commits**: b8220d6

### ✅ Tópico 256 — Retrato das telas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R03, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: `npm run retrato:telas` fotografa 43 cenas em 1280 × 720 e compara ponto a ponto com as de base. Os quadros por segundo de antes foram guardados no mesmo lugar.
- **Verificação**: As 43 cenas acusaram a mudança de ordem dos estilos no R06, que foi corrigida. Quadros antes: 147 a 151 na Alta, 169 a 175 no Normal e 196 a 200 no Leve.
- **Arquivos**: `scripts/reforma/retrato/telas.ts`, `scripts/reforma/retrato/cenas.ts`, `docs/reforma/retrato/quadros-antes.txt`
- **Commits**: 0ca1179

### ✅ Tópico 257 — Configuração e regras
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R04, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: `src/config` virou `src/configuracao` e `src/sim` virou `src/regras`, com uma pasta por assunto. Entraram os atalhos `#camada/` no `package.json` e as fronteiras entre camadas no `biome.json`.
- **Verificação**: `npm run check` e o retrato das regras passaram.
- **Arquivos**: `src/configuracao`, `src/regras`, `biome.json`, `package.json`
- **Commits**: 7935e5a

### ✅ Tópico 258 — Desenho e interface
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R05, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: `src/render` virou `src/desenho` e `src/ui` virou `src/interface`, com as mesmas pastas de assunto.
- **Verificação**: `npm run check` e os dois retratos passaram.
- **Arquivos**: `src/desenho`, `src/interface`
- **Commits**: 53a16f6

### ✅ Tópico 259 — As camadas pequenas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R06, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Som, entrada, textos, plataforma e abertura foram para `src/{som,entrada,textos,plataforma,aplicacao}`. `src/` ficou só com as 9 pastas em português. Os estilos passaram a entrar por uma lista só, `estilos.css`.
- **Verificação**: O retrato das telas acusou 21 cenas diferentes, porque a interface dependia da ordem em que cada tela importava o estilo. Com a lista na ordem de antes, o `.css` final ficou idêntico, byte a byte.
- **Arquivos**: `src/aplicacao`, `src/som`, `src/entrada`, `src/textos`, `src/plataforma`, `src/interface/estilos/estilos.css`
- **Commits**: 9f949d4, 4383489

### ✅ Tópico 260 — Testes e roteiros
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R07, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: `tests` virou `testes`, e os roteiros foram separados por uso em `scripts/`. `package.json`, `Makefile`, `vite.config.ts` e os `tsconfig` foram acertados.
- **Verificação**: `check`, `build`, `models`, `audio`, `balance` (24 de 24) e `pacote-linux` passaram; a lista está em `docs/reforma/comandos.txt`.
- **Arquivos**: `testes`, `scripts`, `Makefile`, `docs/reforma/comandos.txt`
- **Commits**: 34c0d3f

### ✅ Tópico 261 — Raiz do projeto
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R08, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: A raiz ficou só com o necessário. Os pacotes `.zip` foram para `arquivo/pacotes/`, o roadmap antigo para `docs/historico/roadmaps/` e os arquivos locais para `.local/`. Nada foi apagado.
- **Verificação**: `npm run check` e o retrato das regras passaram.
- **Arquivos**: `arquivo`, `docs/historico/roadmaps`
- **Commits**: 2476144

### ✅ Tópico 262 — Documentos nas pastas certas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R09, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Os documentos foram separados em `comecar`, `arquitetura`, `funcionalidades`, `guias`, `referencia`, `loja`, `reforma` e `historico`. Um roteiro confere se algum link quebrou, dentro do `npm run check`.
- **Verificação**: `npm run check` passou, com a conferência de links.
- **Arquivos**: `docs/README.md`, `scripts/conferir/links-dos-documentos.ts`
- **Commits**: bef00c8

### ✅ Tópico 263 — Pasta da arte
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R10, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Os 34 programas soltos de `art/` foram para `art/geradores/`, por tipo, e os protótipos para `art/prototipos/`.
- **Verificação**: `npm run check` e o retrato das regras passaram.
- **Pendente**: A comparação dos modelos gerados de novo não foi feita: o Blender usado no teste (3.6) não tem partes que as receitas pedem. Os modelos do jogo não foram tocados.
- **Arquivos**: `art/geradores`, `art/prototipos`, `art/README.md`
- **Commits**: 610339b

### ✅ Tópico 264 — Conferir o glossário
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R11, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O glossário inglês–português foi completado e as palavras que se confundiam foram decididas (`layer` é área, `step` é passo, `hud` é painel).
- **Verificação**: A lista de nomes em inglês fechou em zero no fim da reforma (tópico 303).
- **Arquivos**: `docs/referencia/glossario.csv`, `docs/reforma/escolhas.md`
- **Commits**: 9128b76

### ✅ Tópico 265 — Os códigos guardados
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R12, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Tabela dos códigos gravados em arquivo que não podem mudar de nome, com o nome em português ao lado e onde cada um aparece.
- **Verificação**: Sobraram 805 campos em inglês, todos dessa tabela.
- **Arquivos**: `docs/arquitetura/codigos-em-ingles.md`
- **Commits**: 9128b76

### ✅ Tópico 266 — Onde o tipo não protege
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R13, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Lista dos lugares em que um campo é lido sem o TypeScript conferir o nome, usada a cada troca.
- **Verificação**: Um lugar escapou: o `make medir` ainda usava nomes antigos dentro da página. Corrigido em 36a2de8.
- **Arquivos**: `docs/reforma/campos-por-texto.md`
- **Commits**: 9128b76

### ✅ Tópico 267 — Blindar o arquivo salvo
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R14, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O arquivo salvo ganhou formato próprio, em inglês, com a tradução campo por campo nos dois sentidos. Mudar um nome no jogo não quebra mais partida guardada.
- **Verificação**: O texto salvo saiu igual, letra por letra, no retrato das regras.
- **Arquivos**: `src/plataforma/partida-salva/formato.ts`, `src/plataforma/partida-salva/estado-para-arquivo.ts`, `src/plataforma/partida-salva/arquivo-para-estado.ts`
- **Commits**: 9128b76

### ✅ Tópico 268 — O estado e o passo
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R15, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O estado virou a soma das partes de cada assunto, o passo virou uma lista com uma linha por assunto, e os acontecimentos e ações ganharam nomes em português. Nomes em português em todos os arquivos. 12 arquivos viraram 14; o maior foi de 205 para 199 linhas. Documento do assunto: `docs/arquitetura/estado-passo-e-eventos.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/regras/partida`, `src/configuracao/partida`, `docs/arquitetura/estado-passo-e-eventos.md`
- **Commits**: 0983e9a, cf7c59f

### ✅ Tópico 269 — Jogador e câmera
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R16, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O movimento foi dividido em andar, pular e escorregar. Nomes em português em todos os arquivos. 13 arquivos viraram 18; o maior foi de 207 para 186 linhas. Documento do assunto: `docs/funcionalidades/jogador-e-camera.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/jogador`, `src/regras/jogador`, `src/desenho/jogador`, `docs/funcionalidades/jogador-e-camera.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 270 — Lodo e Escovão
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R17, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: A grade do lodo, o apagar, a proteção, a contagem e o pagamento viraram arquivos separados. Nomes em português em todos os arquivos. 13 arquivos viraram 22; o maior foi de 260 para 185 linhas. Documento do assunto: `docs/funcionalidades/lodo-e-escovao.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/lodo`, `src/regras/lodo`, `src/desenho/lodo`, `docs/funcionalidades/lodo-e-escovao.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 271 — Lixo: áreas e espalhamento
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R18, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O sorteio do lixo virou um arquivo por tipo de alvo e um que chama na ordem, sem mudar o sorteio. Nomes em português em todos os arquivos. 14 arquivos viraram 21; o maior foi de 332 para 194 linhas. Documento do assunto: `docs/funcionalidades/areas-e-lixo.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/lixo`, `src/regras/lixo/areas`, `src/regras/lixo/espalhamento`, `src/desenho/lixo/areas`, `docs/funcionalidades/areas-e-lixo.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 272 — Lixo: alvos, montes e mochila
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R19, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Mirar, puxar, tirar peça e terminar o alvo foram separados. Nomes em português em todos os arquivos. 18 arquivos viraram 23; o maior foi de 273 para 179 linhas. Documento do assunto: `docs/funcionalidades/alvos-montes-e-mochila.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/regras/lixo/alvos`, `src/regras/lixo/mochila`, `src/desenho/lixo/alvos`, `src/desenho/lixo/montes`, `src/desenho/lixo/pecas`, `docs/funcionalidades/alvos-montes-e-mochila.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 273 — Objetos grandes
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R20, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Cada objeto que solta alguma coisa ganhou o próprio arquivo: notas do piano, bolas da sinuca, papéis do arquivo e água da caixa. Nomes em português em todos os arquivos. 9 arquivos viraram 16; o maior foi de 204 para 170 linhas. Documento do assunto: `docs/funcionalidades/objetos-grandes.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/objetos-grandes`, `src/regras/objetos-grandes`, `src/desenho/objetos-grandes`, `docs/funcionalidades/objetos-grandes.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f
