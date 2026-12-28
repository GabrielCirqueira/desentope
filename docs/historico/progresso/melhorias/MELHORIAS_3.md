# Melhorias — Página 3 (M41–M60)

> Detalhes das melhorias **M41** a **M60**. Regras de preenchimento em [README.md](README.md).

---

### ✅ Melhoria 41 — a dica dos raros some depois do Esc

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: "Esc: Veja os raros em Progresso" ficava na tela para sempre.
- **Como reproduzir**: achar um raro e apertar Esc, com ou sem abrir o Progresso.
- **Causa**: a dica só era dada como cumprida ao abrir a prateleira de raros na praça. O caminho que ela mesma ensina não contava.
- **Solução**: abrir a pausa com essa dica na tela já a dá como cumprida. A prateleira continua valendo.
- **Verificação**: no Chrome sem janela, a dica estava na tela, sumiu no Esc e não voltou ao retomar o jogo. `make check` passa.
- **Pendente**: nada.
- **Arquivos**: `src/aplicacao/abertura/mostrar-telas.ts`
- **Commits**: o que traz "(M41)" no título

---

### ✅ Melhoria 42 — as dicas da tecla E só aparecem de perto

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: "E: Fale com quem pede" ficava na tela longe de qualquer pessoa. "Reabra a loja" e "Segure para consertar" faziam o mesmo.
- **Como reproduzir**: esperar alguém ter um pedido e andar para longe.
- **Causa**: a dica só olhava se havia pedido, loja ou conserto disponível na região, sem olhar a distância.
- **Solução**: as três usam a mesma regra de alcance da mira (`pegarDicaDaReabertura`). De longe, quem mostra o pedido é o "!" sobre a pessoa.
- **Verificação**: no Chrome sem janela, pedido e loja: sem dica de longe (6 e 5 m), com dica de perto. `make check` passa.
- **Pendente**: a do conserto usa a mesma regra, mas não foi testada na tela.
- **Arquivos**: `src/regras/pedidos/dicas.ts`
- **Commits**: o que traz "(M42)" no título

---

### ✅ Melhoria 43 — luz Realista mais quente e com cor

- **Status**: Concluído
- **Data**: 26 de dezembro de 2026
- **Problema**: a luz Realista era fria e desbotada; o dono pediu uma como a da imagem de referência, com sol quente e parede colorida.
- **Como reproduzir**: olhar a calçada e as paredes na sombra.
- **Causa**: a luz do céu era tão azul que tingia de ciano o que é branco ou bege, e a cor das superfícies era reduzida de propósito.
- **Solução**: a luz do céu perde 72% do azul sem perder claridade (`ceuNeutro`), o sol ficou 20% mais forte e mais quente, e a cor das superfícies voltou. Vale nos três níveis. A Cartoon mantém a luz dela; no Normal e no Ultra ganhou um pouco de cor.
- **Verificação**: fotos do antes e do depois em 8 lugares das três regiões no Ultra, e em 3 lugares no Leve e no Normal, nas duas luzes. Sem erro na página. `make check` passa.
- **Pendente**: não medi os quadros de novo; só mudaram números, sem conta nova por ponto da tela. O gosto é do dono.
- **Arquivos**: `src/configuracao/ambiente/estilos-de-luz.ts`, `luz-realista.ts`, `src/desenho/ambiente/clima.ts`
- **Commits**: o que traz "(M43)" no título

---

### ✅ Melhoria 44 — fundos do menu com os modelos do Ultra

- **Status**: Concluído
- **Data**: 27 de dezembro de 2026
- **Problema**: O fundo do menu e das outras telas mostrava a praça com os modelos e a lama antigos.
- **Como reproduzir**: Abrir o menu.
- **Causa**: São fotos gravadas, tiradas antes dos modelos do Ultra, da luz Realista e da lama do lote 18.
- **Solução**: As 6 fotos de tela cheia e as 4 primeiras de Como jogar foram refeitas no Ultra, agora com sombra. A praça pronta sai seca, consertada, com lojas abertas e gente. Vistas no menu, Começar do zero, Opções, Progresso, Cidade limpa e abertura. As fotos 5 a 20 de Como jogar não foram refeitas: este roteiro não as tira.
- **Arquivos**: `scripts/fotos/fotos-das-telas.ts`, `public/ui/`, `art/design/telas/img/`
- **Commits**: fix: fundos do menu com os modelos do Ultra (M44)

---

### ✅ Melhoria 45 — a partida com capítulo começado volta a abrir

- **Status**: Concluído
- **Data**: 27 de dezembro de 2026
- **Problema**: "Não deu para abrir sua partida. O arquivo está quebrado", com o arquivo perfeito.
- **Como reproduzir**: Cumprir só uma parte de um capítulo, ou regar uma planta no parque, sair e abrir o jogo de novo.
- **Causa**: `every(ehQuantidade)` passava a posição na lista como valor máximo: um objetivo de número 2 na posição 0 era recusado. Nos capítulos veio com o tópico 340; nas plantas é mais antigo.
- **Solução**: As duas listas são conferidas só pelo valor. Sem partida aberta, o jogo tenta de novo a cópia `save.broken` e a traz de volta. A partida do dono (Feira, $193.477) abriu na versão montada, a partir dessa cópia.
- **Arquivos**: `src/plataforma/partida-salva/{conferir,conferir-campos,guardar-e-abrir}.ts`, `docs/arquitetura/arquivo-salvo.md`
- **Commits**: fix: a partida com capítulo começado volta a abrir (M45)

---

### ✅ Melhoria 46 — a lama vai até o chão também de longe

- **Status**: Concluído
- **Data**: 27 de dezembro de 2026
- **Problema**: de longe, a lama era uma folha plana na altura da água, com o piso e o lixo aparecendo por baixo; só de perto ela ia até o chão.
- **Como reproduzir**: na Feira com água, no Normal ou no Ultra, olhar uma mancha de lama a mais de 6 m.
- **Causa**: a malha com altura só cobria 12 m em volta de quem joga. O tópico 366 corrigiu só essa parte.
- **Solução**: uma segunda malha, com pontos a cada 26 cm, cobre a região inteira e nasce do piso como a de perto. Ela é dividida em 64 pedaços, e só aparecem os que têm lama. Feira no Ultra: 106,4 quadros com e sem ela. No Leve a lama continua uma folha na linha da água.
- **Arquivos**: `src/desenho/lodo/lama/manto-de-longe.ts`, `src/desenho/lodo/lama/quadriculado.ts`, `src/desenho/lodo/lama/manto-de-lama.ts`, `src/desenho/lodo/lama/sombreador-do-manto.ts`
- **Commits**: fix: a lama vai até o chão também de longe (M46)

---

### ✅ Melhoria 47 — o jogo abre numa subpasta do site

- **Status**: Concluído
- **Data**: 28 de dezembro de 2026
- **Problema**: numa subpasta do site, as imagens do menu e os ícones não carregavam.
- **Como reproduzir**: copiar `dist/` para uma subpasta de um site e abrir o menu.
- **Causa**: 13 arquivos de `src/interface/` pediam a imagem com barra no começo, e o navegador procurava na raiz do site.
- **Solução**: a barra saiu das 19 linhas; os `.css` não mudaram. O guia de publicação explica a regra. Conferido o menu, sem 404: numa subpasta com o servidor do Python, no `make dev` e na janela do programa (desenvolvimento e pacote montado, sem tela e sem placa de vídeo).
- **Arquivos**: 13 arquivos de `src/interface/`, `docs/guias/conferir-e-publicar.md`
- **Commits**: fix: o jogo abre numa subpasta do site (M47)

---
