# Progresso do Roadmap — Lote 3 (praça aberta)

> Detalhamento dos tópicos 41 ao 60.

---

### ✅ Tópico 41 — Guardar o jogo antigo e importar o kit
- **Status**: Concluído
- **Data**: 23/12/2026
- **Implementação**: tag `praca-unica` no commit `21fea0b` (o jogo de um ponto só, completo até o tópico 39): `git switch --detach praca-unica` abre ele de novo. Os 126 modelos do kit (importados na M7) entram em `config/models.ts` no grupo `lote3`, nas pastas `kit`, `props`, `piles`, `big`, `dirt`, `drains` e nos novos de `trash` e `tools`: 210 modelos no total. Nada pede esses modelos ainda: cadastrar não é carregar. `scripts/check-models.ts` confere 210 por pasta e ganhou os limites `kit` 1.500, `props` 2.500, `big` 1.000, `piles` 6.500, `dirt` 500 e `drains` 3.700. `CLAUDE.md` e `docs/tecnico.md` avisam que o jogo está mudando e apontam a tag; o `CLAUDE.md` ganhou as pastas novas, os limites e a regra do kit. `docs/roadmaps/lote-3.md`, o roadmap de lançamento, virou `docs/roadmaps/lancamento.md`. Notas nos tópicos 13, 16, 20, 21 e 40 de `PROGRESSO_ROADMAP_1.md` e `_2.md`.
- **Verificação**: `make check` com 434 testes (os 2 que estavam vermelhos desde a M7 voltaram a passar; ganhou um teste de 210 modelos e do grupo `lote3`); `make models`: 210 modelos em `models` (668.928 triângulos) e 210 em `models-light` (228.859), sem erro de limite nem de paleta. Não abri o jogo: nenhum código novo o altera, e os modelos novos não são carregados.
- **Diferente do plano**: o roadmap fala em 129 modelos novos e 213 no total, mas o kit tem 126 e o total é 210; vale o que existe nos arquivos. Os grupos `litter` e `newTools` não existem: o registro usa a pasta como chave, então os novos de lixo e ferramenta ficaram em `trash` e `tools`, dentro do grupo `lote3`. A branch `lote-3` não foi criada, porque o trabalho é só na `main`; a tag foi criada e enviada. `lote-3.md` não foi apagado: foi renomeado para `lancamento.md`, que é o que o ROADMAP.md já citava.
- **Pendente**: `docs/jogo.md` ainda descreve o bueiro único e não tem as 8 áreas nem as tabelas de quantidade por área que os tópicos 44 e 45 mandam copiar. Isso precisa existir antes do 44. O limite de triângulos dos modelos leves de `trash` e `tools` novos é o mesmo dos originais.
- **Arquivos**: `src/config/models.ts`, `scripts/check-models.ts`, `tests/config/models.test.ts`, `tests/models/light-parity.test.ts`, `CLAUDE.md`, `docs/tecnico.md`, `docs/roadmaps/lancamento.md`, `docs/progresso/PROGRESSO_ROADMAP_1.md`, `PROGRESSO_ROADMAP_2.md`
- **Commits**: ver `git log` ("feat: cadastra os modelos do kit da praça")

### ⏳ Tópico 42 — Praça montada pelo mapa
- **Status**: Pendente

### ⏳ Tópico 43 — Andar, correr e não atravessar
- **Status**: Pendente

### ⏳ Tópico 44 — Áreas e alvos nas regras
- **Status**: Pendente

### ⏳ Tópico 45 — Sorteio de onde fica cada lixo
- **Status**: Pendente

### ⏳ Tópico 46 — Desenhar o lixo sem pesar
- **Status**: Pendente

### ⏳ Tópico 47 — Mira em qualquer alvo
- **Status**: Pendente

### ⏳ Tópico 48 — Catar e varrer
- **Status**: Pendente

### ⏳ Tópico 49 — Tirar do monte
- **Status**: Pendente

### ⏳ Tópico 50 — Arrancar objetos grandes
- **Status**: Pendente

### ⏳ Tópico 51 — Lavar
- **Status**: Pendente

### ⏳ Tópico 52 — Ralos, água e área limpa
- **Status**: Pendente

### ⏳ Tópico 53 — Jogar e decidir
- **Status**: Pendente

### ⏳ Tópico 54 — Alcance e ferramentas por atividade
- **Status**: Pendente

### ⏳ Tópico 55 — Informações na tela e dicas
- **Status**: Pendente

### ⏳ Tópico 56 — Raros escondidos
- **Status**: Pendente

### ⏳ Tópico 57 — Jogador automático e ritmo
- **Status**: Pendente

### ⏳ Tópico 58 — Final, resultado, conquistas e salvamento
- **Status**: Pendente

### ⏳ Tópico 59 — Sons, efeitos e clima
- **Status**: Pendente

### ⏳ Tópico 60 — Limpeza, desempenho e teste geral
- **Status**: Pendente
