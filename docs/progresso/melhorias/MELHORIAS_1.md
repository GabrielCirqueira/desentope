# Melhorias — Página 1 (M1–M20)

> Detalhes das melhorias **M1** a **M20**. Regras de preenchimento em [README.md](README.md).

---

### ✅ Melhoria 1 — Porta do servidor de desenvolvimento

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: o `make dev` disputava a porta 5173 com outro sistema da máquina.
- **Como reproduzir**: rodar `make dev` com a porta 5173 ocupada.
- **Causa**: o projeto usava a porta padrão do Vite.
- **Solução**: `vite.config.ts` fixa a porta 5280 (e 5281 no `preview`), com `strictPort`. Antes: 5173. Conferido com `npm run dev` e o jogo aberto em `http://localhost:5280`.
- **Arquivos**: `vite.config.ts`
- **Commits**: 64c453e

---

### 🔄 Melhoria 2 — Jogo travando: desenho mais leve e resolução automática

- **Status**: Em andamento
- **Data**: 23 de dezembro de 2026
- **Problema**:
- **Como reproduzir**:
- **Causa**:
- **Solução**:
- **Arquivos**:
- **Commits**:

---
