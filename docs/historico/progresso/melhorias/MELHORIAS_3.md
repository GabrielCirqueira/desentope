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
