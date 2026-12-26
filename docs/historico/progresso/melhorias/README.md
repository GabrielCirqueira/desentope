# Como registrar melhorias

Aqui fica o histórico de tudo que foi mexido **fora** do roadmap: erros corrigidos, ajustes de ritmo, visual, som, texto, modelos e ferramentas.

Sistema novo ou mudança de estrutura **não** entra aqui. Vai para o `ROADMAP.md` (veja [../README.md](../README.md)).

## Estrutura

| Arquivo | Conteúdo |
|---|---|
| [MELHORIAS.md](MELHORIAS.md) | Índice com todas as melhorias |
| [MELHORIAS_1.md](MELHORIAS_1.md) | Detalhes de **M1–M20** |
| `MELHORIAS_N.md` | Próximos blocos de 20 (`N = ceil(id / 20)`) |

## Registrar uma melhoria

**Jeito rápido:** `make melhoria T="Título curto"` pega o próximo ID, cria a linha no índice e o detalhe na página certa. Depois é preencher os campos e trocar 🔄 por ✅ nos dois arquivos. Os passos abaixo são o mesmo processo à mão.

### 1. Pegar o próximo ID

Veja a última linha de [MELHORIAS.md](MELHORIAS.md). Depois de `M3` vem `M4`.

### 2. Adicionar a linha no índice

```markdown
| M1 | Título curto | ✅ Concluído | DD/MM/AAAA | [ver](MELHORIAS_1.md) |
```

### 3. Escrever o detalhe no fim da página certa

M1–M20 vão em `MELHORIAS_1.md`, M21–M40 em `MELHORIAS_2.md`, e assim por diante. Ao criar uma página, adicione o link no topo do índice.

```markdown
### ✅ Melhoria 1 — Título descritivo

- **Status**: Concluído
- **Data**: DD de mês de AAAA
- **Problema**: o que estava errado ou faltando, do ponto de vista de quem joga.
- **Como reproduzir**: aparelho, camada, nível das melhorias e ação. Dispensado em ajuste só visual.
- **Causa**: por que acontecia. Só em correção de erro.
- **Solução**: o que mudou e como foi conferido. Em ajuste de número, escreva o valor antigo e o novo.
- **Arquivos**: `src/...`
- **Commits**: abc1234

---
```

### 4. Conferir

Rode `npm run progresso:check`. Ele acusa ID repetido, melhoria sem detalhe, campo faltando e página errada.

### 5. Atualizar o que mudou junto

- Regra, preço, tempo ou quantidade → [jogo.md](../../../referencia/jogo.md)
- Tela, controle, asset ou estilo → [tecnico.md](../../../referencia/tecnico.md)
- Erro corrigido em `sim/` → teste que falhava antes

## Convenções

- **ID:** `M` + número em sequência. Nunca reaproveite.
- **Status:** `✅ Concluído`, `🔄 Em andamento` ou `⏳ Pendente`.
- **Uma melhoria por ID.** Correções independentes têm registros separados.
