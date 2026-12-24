# Melhorias — Página 2 (M21–M40)

> Detalhes das melhorias **M21** a **M40**. Regras de preenchimento em [README.md](README.md).

---

### ✅ Melhoria 21 — Importa os modelos dos lotes 9 e 10 (só guardar)

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: chegaram 40 modelos novos (9 lojas, 8 peças quebradas, 6 moradores e bichos, 9 objetos grandes e 8 itens da feira) para os lotes 9 e 10, ainda sem roteiro.
- **Solução**: arquivos copiados para `public/models/` e `public/models-light/` (pastas `kit`, `props`, `big` e a nova `people`), 23 ícones novos em `public/icons/3d/` e os scripts `art/gari_plaza.py`, `gari_regions.py` e `icons_9.py`. `art/lib.py` e `art/make_light.py` receberam só as partes novas do zip. Os 40 estão no grupo `lote9` de `config/models.ts` e **não são carregados**: nenhuma lista de carga os cita. `scripts/check-models.ts` passou a esperar 318 modelos, com `people` em 4.500 triângulos e limites de 6.000 (kit, props) e 5.000 (big) só para os 40 novos.
- **Verificação**: `make check` passa; `make models` passa nas duas pastas (318 modelos cada). `docs/modelos-3d.md` regenerado.
- **Pendente**: não vi nenhum modelo novo na tela, não medi tempo de abertura nem memória (a carga não os pede, então não deveria mudar) e não usei os ícones. Os roteiros dos lotes 9 e 10 vêm depois.
- **Arquivos**: `src/config/models.ts`, `scripts/check-models.ts`, `art/`, `public/`, `docs/importados/modelos-lotes-9-e-10*.md`, `docs/modelos-3d.md`

---
