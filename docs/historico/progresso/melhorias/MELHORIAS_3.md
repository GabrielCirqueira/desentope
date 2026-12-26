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
