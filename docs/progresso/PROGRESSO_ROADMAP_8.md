# Progresso do Roadmap — Lote 8 (Ferramentas de gari)

> Detalhamento dos tópicos 141 ao 160.

---

### ⏳ Tópico 141 — Medir a partida de verdade e guardar o ponto de volta
- **Status**: Feito em parte (a gravação a cada 5 minutos; falta comparar o robô com a sua partida)
- **Data**: 24/12/2026
- **Implementação**: `app/samples.ts` e `config/samples.ts` (novos): a cada 5 minutos de jogo guarda minuto, sujeira restante, dinheiro e nível de cada melhoria no armazenamento local (`samples.v1`, até 36 amostras, nada sai do computador), ligado em `app/main.ts`. A tag `antes-do-lote-8` e o commit do que estava solto já tinham sido feitos no preparo.
- **Verificação**: `make check` passa. Não abri o jogo para ver a gravação.
- **Diferente do plano**: Não gravei o "dinheiro ganho" (o estado só tem o dinheiro no bolso): guardo o dinheiro de agora e os níveis, que bastam para comparar. Os arquivos `tests/bot/{bot,report}.ts` não foram mexidos.
- **Pendente**: Itens 2 a 4: **não tenho a partida de 30 minutos do dono** (minuto, sujeira, dinheiro, níveis) nem como copiá-la. Sem esses números não dá para ajustar o robô com margem de 10%. Mande a lista ou jogue 30 minutos com as amostras ligadas e eu leio o `samples.v1`.
- **Arquivos**: `src/app/samples.ts`, `src/config/samples.ts`, `src/app/main.ts`
- **Commits**: ver `git log` ("feat: amostras da partida a cada 5 minutos para medir o ritmo")

### ⏳ Tópico 142 — Ferramentas nas regras
- **Status**: Pendente

### ⏳ Tópico 143 — Barra de ferramentas na tela
- **Status**: Pendente

### ⏳ Tópico 144 — A ferramenta na mão
- **Status**: Pendente

### ⏳ Tópico 145 — A mira que ensina
- **Status**: Pendente

### ⏳ Tópico 146 — A barraca com E
- **Status**: Pendente

### ⏳ Tópico 147 — Vender com E
- **Status**: Pendente

### ⏳ Tópico 148 — Mãos vazias e sacolas
- **Status**: Pendente

### ⏳ Tópico 149 — Rastelo
- **Status**: Pendente

### ⏳ Tópico 150 — Gancho
- **Status**: Pendente

### ⏳ Tópico 151 — O dono joga 10 minutos
- **Status**: Pendente

### ⏳ Tópico 152 — Pegador
- **Status**: Pendente

### ⏳ Tópico 153 — Pá
- **Status**: Pendente

### ⏳ Tópico 154 — Mangueira
- **Status**: Pendente

### ⏳ Tópico 155 — Melhorias de cada ferramenta
- **Status**: Pendente

### ⏳ Tópico 156 — A passada que dá gosto
- **Status**: Pendente

### ⏳ Tópico 157 — Montes que se reconhecem e recolher com prazer
- **Status**: Pendente

### ⏳ Tópico 158 — Ritmo e preços
- **Status**: Pendente

### ⏳ Tópico 159 — Partida antiga, controle, ajuda e conquistas
- **Status**: Pendente

### ⏳ Tópico 160 — Jogar e decidir
- **Status**: Pendente
