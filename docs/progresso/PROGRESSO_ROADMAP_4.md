# Progresso do Roadmap — Lote 4 (um jogo bonito e gostoso de jogar)

> Detalhamento dos tópicos 61 ao 80.

---

### ✅ Tópico 61 — Nível de qualidade certo e fotos de conferência
- **Status**: Concluído em parte (feito e fotografado o "antes"; a causa de a imagem parecer Mínima não foi confirmada)
- **Data**: 23/12/2026
- **Implementação**: `QUALITY.autoRuleVersion` e o nível que o jogo baixa sozinho passam a ser guardado à parte (`quality.auto`) **com o nome da placa e a versão da regra**: se a placa ou a regra mudar, mede de novo; a escolha da pessoa nunca é trocada. Aceitar a sugestão de baixar não grava mais como escolha da pessoa no modo automático. Resolução adaptativa nunca abaixo de 85% no Médio e no Alto. O medidor de desenvolvimento agora mostra resolução interna, nível, modo (auto ou escolhido) e placa. `scripts/fotos.ts` e `make fotos T=<tópico>` tiram 8 vistas em 1920 × 1080 (JPEG) em `docs/progresso/fotos/<tópico>/`. Fotos "antes" do lote em `docs/progresso/fotos/61-antes/`. Decisão "muda" escrita em `docs/jogo.md` e em `teste-praca-aberta.md`.
- **Verificação**: `make check` passa. No Chrome do Windows com perfil novo e a RX 7600 (`d3d11`), o nível que abriu foi **alto** (placa AMD Radeon RX 7600). As 8 fotos de "antes" saíram, sem erro no console. Não testei `d3d11-warp` nem a nova regra de guardar a placa.
- **Diferente do plano**: (1) A "medição de 3 s depois de carregar" não foi feita: o jogo continua começando no Alto numa placa que não é de software e só sugere baixar se ficar lento (já era assim). (2) A foto 8 (de cima) usa `?camera=top`. (3) Pequena mudança em `tests/soak/cdp.ts` (aceita a variável `ANGLE`), fora da lista.
- **Pendente**: **A causa das capturas do dono parecerem Mínima não foi confirmada.** A hipótese mais provável é uma opção salva de quando o navegador usava vídeo por software, mas não vi o arquivo de opções dele. Conferir no `make dev` o rótulo do medidor. Escolha da pessoa nunca é trocada.
- **Arquivos**: `src/config/quality.ts`, `src/app/{quality,storage,main}.ts`, `src/render/debug-overlay.ts`, `scripts/fotos.ts`, `Makefile`, `tests/soak/cdp.ts`, `docs/jogo.md`, `docs/progresso/relatorios/teste-praca-aberta.md`
- **Commits**: ver `git log` ("feat: nível de qualidade guardado com a placa e fotos de conferência")

### ⏳ Tópico 62 — Nada mais some da tela
- **Status**: Pendente

### ⏳ Tópico 63 — Céu, sol e sombra
- **Status**: Pendente

### ⏳ Tópico 64 — Piso, parede e vidro com detalhe
- **Status**: Pendente

### ⏳ Tópico 65 — Água com reflexo
- **Status**: Pendente

### ⏳ Tópico 66 — Acabamento da imagem e os 4 níveis
- **Status**: Pendente

### ⏳ Tópico 67 — Cenário cheio
- **Status**: Pendente
- **Pendente (herdado da importação, 23/12/2026)**: os 3 montes novos (`piles/mud`, `piles/tires` e `piles/metal`, normal e leve) já estão em `public/models/piles/` e `public/models-light/piles/`, mas **não estão cadastrados** em `config/models.ts`. Por isso `make models` falha com "213 modelos encontrados, esperados 210" nas duas pastas. Some quando o 67 cadastrar os três e subir `EXPECTED_MODELS` para 213. `make check` passa.

### ⏳ Tópico 68 — Correr, pular, subir e deslizar
- **Status**: Pendente

### ⏳ Tópico 69 — Câmera e mão com peso
- **Status**: Pendente

### ⏳ Tópico 70 — Controles e atalhos
- **Status**: Pendente

### ⏳ Tópico 71 — Os primeiros dois minutos
- **Status**: Pendente

### ⏳ Tópico 72 — Praça sem "não pode"
- **Status**: Pendente

### ⏳ Tópico 73 — Vender e comprar sem atrito
- **Status**: Pendente

### ⏳ Tópico 74 — Cada atividade com impacto
- **Status**: Pendente

### ⏳ Tópico 75 — Área limpa muda a praça
- **Status**: Pendente

### ⏳ Tópico 76 — Ícones novos e interface limpa
- **Status**: Pendente

### ⏳ Tópico 77 — Sons novos
- **Status**: Pendente

### ⏳ Tópico 78 — Ambiente vivo
- **Status**: Pendente

### ⏳ Tópico 79 — Ritmo, desempenho e limpeza
- **Status**: Pendente

### ⏳ Tópico 80 — Jogar e decidir
- **Status**: Pendente
