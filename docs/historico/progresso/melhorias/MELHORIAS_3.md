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
