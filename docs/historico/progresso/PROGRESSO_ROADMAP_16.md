# Progresso do Roadmap — Lote 16 (Reforma do código: telas, robô e fechamento)

> Detalhamento dos tópicos 294 ao 308.
>
> Cada tópico veio de um item da reforma, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md). A reforma arrumou o código sem mudar o jogo: o "retrato" é a comparação automática de 43 telas e das partidas do robô com as de antes.

---

### ✅ Tópico 294 — Painel do jogo
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R41, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: As ações da mira foram separadas do desenho dela. Nomes em português em todos os arquivos. 27 arquivos viraram 28; o maior foi de 204 para 177 linhas. Documento do assunto: `docs/funcionalidades/painel.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/painel`, `src/interface/painel`, `docs/funcionalidades/painel.md`
- **Commits**: 0983e9a, 9ec6bb5, ea6393f, 9021c1f

### ✅ Tópico 295 — Telas e textos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R42, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Os textos, antes num arquivo de 605 linhas, viraram um arquivo por assunto. Nenhum texto mudou. Nomes em português em todos os arquivos. 25 arquivos viraram 38; o maior foi de 605 para 187 linhas. Documentos do assunto: `docs/funcionalidades/telas.md`, `docs/guias/criar-uma-tela.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/interface/pecas`, `src/interface/telas`, `src/textos`, `docs/funcionalidades/telas.md`, `docs/guias/criar-uma-tela.md`
- **Commits**: 0983e9a, 9ec6bb5, ea6393f, 9021c1f

### ✅ Tópico 296 — Estilos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R43, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: As peças comuns foram divididas em botão, placa, barra, faixa e outras, e as classes passaram para português. Nomes em português em todos os arquivos. 24 arquivos viraram 32; o maior foi de 596 para 237 linhas. Documento do assunto: `docs/arquitetura/estilos.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/interface/estilos`, `docs/arquitetura/estilos.md`
- **Commits**: 0983e9a, 9ec6bb5, ea6393f, 9021c1f

### ✅ Tópico 297 — Arquivo salvo e plataforma
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R44, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Conferir, converter, guardar e abrir a partida foram separados. Nomes em português em todos os arquivos. 5 arquivos viraram 10; o maior foi de 218 para 165 linhas. Documento do assunto: `docs/arquitetura/arquivo-salvo.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/plataforma`, `docs/arquitetura/arquivo-salvo.md`
- **Commits**: 9128b76, 0983e9a, 9021c1f

### ✅ Tópico 298 — Abrir o jogo e ligar as partes
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R45, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Começar uma partida passou a ler como uma lista: som, salvamento, telas, câmera e ciclo. Nomes em português em todos os arquivos. 24 arquivos viraram 31; o maior foi de 338 para 198 linhas. Documentos do assunto: `docs/arquitetura/visao-geral.md`, `docs/arquitetura/ciclo-do-jogo.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/aplicacao/abertura`, `src/aplicacao/ciclo`, `src/aplicacao/ligacoes`, `src/aplicacao/partida`, `src/aplicacao/principal.ts`, `docs/arquitetura/visao-geral.md`, `docs/arquitetura/ciclo-do-jogo.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 299 — Desenvolvimento e robô
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R46, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O robô, que era um arquivo de 710 linhas, foi dividido em limpar, vender, comprar, andar e atender pedidos. Nomes em português em todos os arquivos. 21 arquivos viraram 31; o maior foi de 710 para 185 linhas. Documento do assunto: `docs/arquitetura/robo-e-palco.md`.
- **Verificação**: O robô tomou as mesmas decisões de antes em todas as sementes. A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/aplicacao/desenvolvimento`, `src/regras/desenvolvimento`, `testes`, `docs/arquitetura/robo-e-palco.md`
- **Commits**: 0983e9a, 9ec6bb5, ea6393f, 9021c1f

### ✅ Tópico 300 — Roteiros
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R47, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O que se repetia nos pedidos da feira e do parque foi juntado, e `make` sozinho lista os comandos por assunto. Nomes em português em todos os arquivos. 35 arquivos viraram 40; o maior foi de 256 para 197 linhas. Documento do assunto: `docs/comecar/comandos.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `scripts/comum`, `scripts/conferir`, `scripts/desenvolvimento`, `scripts/fotos`, `scripts/medir`, `scripts/montar`, `scripts/robo`
- **Commits**: 0983e9a, 9ec6bb5, ea6393f, 9021c1f

### ✅ Tópico 301 — Sem círculos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R48, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Nenhum grupo de arquivos depende uns dos outros em volta. Na avaliação técnica eram 23 arquivos de regras em círculo.
- **Verificação**: `medir.py --circulos` dá 0. A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/regras/partida`, `scripts/arrumacao/medir.py`
- **Commits**: cf7c59f, 9ec6bb5

### ✅ Tópico 302 — Sobras
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R49, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Saíram 11 nomes, 8 textos e um arquivo que nada usava. `public/layouts/plaza-base.json` não é lido pelo jogo e só foi anotado.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `docs/reforma/defeitos-achados.md`
- **Commits**: 9021c1f

### ✅ Tópico 303 — A regra passa a valer sozinha
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R50, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: `npm run check` passou a reprovar arquivo grande, função acima de 50 linhas, pasta cheia, arquivo sem explicação, importação relativa e nome em inglês. A conferência de nomes não mexe em nenhum arquivo.
- **Verificação**: Tudo em zero. Pus um nome em inglês de propósito e ela acusou.
- **Arquivos**: `scripts/arrumacao/medir.py`, `scripts/arrumacao/nomes.py`, `biome.json`
- **Commits**: 65e2132, 45252bd

### ✅ Tópico 304 — Documentos gerais
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R51, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: README, instalação, primeira mudança, camadas, glossário e estilo visual escritos para o código de hoje, e um README curto em cada pasta de `src/`. `jogo.md` e `tecnico.md` antigos foram para o histórico.
- **Verificação**: A conferência de links passou.
- **Arquivos**: `README.md`, `docs/README.md`, `docs/comecar/instalar.md`, `docs/comecar/primeira-mudanca.md`, `docs/arquitetura/camadas-e-pastas.md`, `docs/arquitetura/glossario.md`
- **Commits**: 34aa108

### ✅ Tópico 305 — Guias
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R52, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Guias passo a passo para criar lixo, loja, conserto e publicar, e o guia para instalar os modelos detalhados.
- **Verificação**: Segui os guias de pedido, morador, som, tela e ferramenta num ramo descartável, depois apagado; faltava um passo no das telas, já acrescentado.
- **Pendente**: Os guias de conserto e de lixo foram seguidos só em parte, e o dos modelos detalhados não foi seguido.
- **Arquivos**: `docs/guias/criar-um-lixo.md`, `docs/guias/criar-uma-loja-ou-conserto.md`, `docs/guias/conferir-e-publicar.md`, `docs/guias/instalar-os-modelos-detalhados.md`
- **Commits**: 34aa108, ee09bbf

### ✅ Tópico 306 — CLAUDE.md novo
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R53, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: `CLAUDE.md` reescrito para o código de hoje, com 95 linhas.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `CLAUDE.md`
- **Commits**: 34aa108

### ✅ Tópico 307 — Conferência geral
- **Status**: Concluído
- **Data**: 26/12/2026
- **Item da lista**: R54, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Conferência geral e relatório de antes e depois em `docs/reforma/resultado.md`. Dez arquivos sorteados foram lidos, e nomes e comentários confusos deles foram corrigidos.
- **Verificação**: No código de `1ca0cf3`, o último que mexeu no jogo, passaram a conferência completa, as 43 telas e as partidas do robô. Na repetição final, os outros comandos rodaram e a comparação das telas foi interrompida, porque o computador estava ocupado com o dono jogando; duas cenas foram refeitas e saíram iguais. O pacote do Linux (158 MB) abriu sem janela, jogou 1 minuto, salvou e reabriu na mesma partida, sem erro. O dono jogou em 26/12/2026 e achou tudo funcionando.
- **Pendente**: Ninguém jogou a partida inteira depois da reforma (tópico 252).
- **Arquivos**: `docs/reforma/resultado.md`, `scripts/montar/versao-final.ts`
- **Commits**: 36a2de8, 1ca0cf3, 0306c01

### ✅ Tópico 308 — Entregar
- **Status**: Concluído
- **Data**: 26/12/2026
- **Item da lista**: R55, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O ramo `reforma` foi juntado na `main` sem espremer os commits, com a marca `codigo-arrumado`.
- **Verificação**: Ver o tópico 307. O jogo não mudou entre a última conferência completa e a entrega.
- **Arquivos**: `docs/reforma/ROADMAP.md`, `docs/reforma/resultado.md`
- **Commits**: marca `codigo-arrumado`
