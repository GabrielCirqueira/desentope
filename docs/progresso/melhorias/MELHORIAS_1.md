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

### ✅ Melhoria 2 — Jogo travando: desenho mais leve e resolução automática

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: o jogo não rodava liso, com muitos quadros atrasados.
- **Como reproduzir**: abrir o jogo em 1920×1080 num PC com vídeo integrado e puxar sem parar na plataforma.
- **Causa**: o limite é a placa de vídeo (o JavaScript gasta menos de 1 ms por quadro). O material realista custava caro por pixel, a resolução era fixa e os materiais só eram preparados na primeira vez que apareciam.
- **Solução**: material Lambert no lugar do Standard; resolução que baixa até 60% quando os quadros atrasam; preparo dos materiais no carregamento. Comparação alternada das duas versões em 1920×1080, 48 s cada: de 49,6 para 59,0 quadros por segundo; quadros acima de 25 ms de 13,5% para 1,4%; 99% dos quadros em até 33 ms (antes, 67 ms). Capturas lado a lado com o mesmo visual. Os números variam com a carga do computador (outra rodada: 43,5 para 55,1). Testado também refazer a sombra menos vezes: escurecia o deck e foi descartado. Não testado por uma pessoa jogando.
- **Arquivos**: `src/render/adaptive-resolution.ts`, `palette.ts`, `plaza.ts`, `renderer.ts`, `scene.ts`, `src/config/quality.ts`, `src/app/main.ts`, `tests/render/adaptive-resolution.test.ts`, `docs/tecnico.md`
- **Commits**: 0473baa

---
