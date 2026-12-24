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

### ✅ Tópico 62 — Nada mais some da tela
- **Status**: Concluído em parte (nada some mais por distância; falta o detalhe "bem leve" e a troca em pontilhado)
- **Data**: 23/12/2026
- **Implementação**: `targets-view.ts` deixou de esconder alvos: as duas regras (soltos a mais de 30 m nos níveis baixos, e tudo o que está na água a mais de 12 m) foram apagadas, junto de `looseCullMeters` e `underwaterCullMeters`. Só continuam as duas condições de não desenhar: o alvo já foi limpo, ou está fora da vista da câmera. A sobra da esfera de teste da vista passou de 1,5 para 1 m, e a folga entre ir e voltar do modelo normal para 2 m. Distância do modelo normal: 25 m no Médio e 40 m no Alto (antes 10 e 16).
- **Verificação**: `make check` passa. **Não abri o jogo nem tirei as fotos de depois** (o usuário pediu para testar tudo no final).
- **Diferente do plano**: (1) **Não há o terceiro detalhe, "bem leve"**: ele sai de `art/make_light.py`, que precisa do Blender, e o Blender não está instalado aqui. (2) A Mínima e a Baixa continuam com `normalDrawMeters: 0`: elas só carregam a pasta leve (regra de carregar uma pasta por vez), então não há versão normal para trocar; para elas, "normal até 8 e 14 m" do roadmap não se aplica sem mudar essa regra. (3) A passagem em 0,2 s por pontilhado, no Médio e no Alto, não foi feita. (4) `render/instance-pool.ts`, `layer-assets.ts` e `model-loader.ts` não precisaram mudar.
- **Pendente**: foto do ponto de partida nos 4 níveis (lixo nas 8 áreas); gravação de 30 s girando; gerar o detalhe "bem leve" e a troca em pontilhado.
- **Arquivos**: `src/render/targets-view.ts`, `src/config/draw-distance.ts`, `src/config/quality.ts`
- **Commits**: ver `git log` ("feat: nada mais some da tela por distância")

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
