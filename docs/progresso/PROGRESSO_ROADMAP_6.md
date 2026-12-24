# Progresso do Roadmap — Lote 6 (terminar de verdade)

> Detalhamento dos tópicos 101 ao 116.

### ⏳ Tópico 101 — Ver tudo que ainda não foi visto
- **Status**: Feito, falta ver (a onda da área não aparece na foto, e o dono ainda não olhou a página)
- **Data**: 24/12/2026
- **Implementação**: `?limpo=`, `?areas=`, `?tamanho=`, `?forca=`, `?dinheiro=` só no modo de desenvolvimento, pelas regras de `sim/jump`; `make momentos` tira as fotos sem abrir janela e monta a página.
- **Verificação**: `make check`; `make build` sem os atalhos; 36 fotos sem erro no console, todas olhadas. Defeitos em `relatorios/defeitos-lote-6.md`.
- **Arquivos**: `src/sim/{jump,sludge}.ts`, `src/app/{dev-jump,main,session}.ts`, `scripts/momentos.ts`, `Makefile`
- **Diferente do plano**: o fotógrafo dos momentos é um arquivo novo (`scripts/momentos.ts`); `fotos.ts` ficou como estava.
- **Pendente**: o dono olhar a página; a onda (109).

### ⏳ Tópico 102 — Liso em todos os níveis
- **Status**: Feito, falta ver (as metas de quadros não foram batidas)
- **Data**: 24/12/2026
- **Implementação**: `make medir` mede sem teto (esperando a placa) e no ritmo do monitor (`TETO=1`), com mediana, 5%, 1% e contagem de programas, e recusa desenho por software. Cada bloco do mapa ganhou posição própria, para ser desenhado do perto para o longe. O reflexo não é refeito sem água na tela.
- **Verificação**: `make check`; medições em `relatorios/desempenho-lote-6.md`, 1600×900 e 1280×800, sem erro no console.
- **Arquivos**: `scripts/medir.ts`, `tests/soak/cdp.ts`, `src/app/main.ts`, `src/render/{layout-view,water-view}.ts`
- **Diferente do plano**: a suavização de bordas barata não foi portada: a testada antes serrilhava os prédios. Nada da imagem mudou.
- **Pendente**: escolher a suavização de bordas (o dono apertar M no protótipo); baixar o reflexo do Alto para 640 a cada 2 quadros (ganha uns 8%, decisão do dono); 37 programas no fim contra 36 a 33 no começo (algum material compila no meio do jogo); custo do lodo; limpeza da área dividida entre quadros (depois do 105); medida sem placa.

### ⏳ Tópico 103 — Ferramentas e placar em 3D
- **Status**: Feito, falta ver (a animação da troca não saiu nas fotos)
- **Data**: 24/12/2026
- **Implementação**: cada nível de Tamanho mostra o modelo dele, com a cabeça alargada na largura e o cabo até a mão. Na troca, a velha encolhe e a nova entra girando. A gigante vai mais à frente e a câmera sobe 10 cm. O placar é o modelo, com a porcentagem na tela. As formas provisórias saíram.
- **Verificação**: `make check`; `make models` (220); dez fotos, uma por nível, em `fotos/lote-6/103/`, todas olhadas, sem erro no console.
- **Arquivos**: `src/render/tools/{floor-tool,floor-head,spray}.ts`, `src/render/{scoreboard,light-shader,scene,camera-rig}.ts`, `src/config/{models,floor-tools,feel}.ts`, `src/sim/floor-tool.ts`, `src/app/main.ts`, `docs/{jogo,tecnico}.md`
- **Diferente do plano**: `check-models.ts` e `make_light.py` já estavam certos desde a preparação do lote.
- **Pendente**: ver a troca de ferramenta e a câmera da gigante em movimento.

### ⏳ Tópico 104 — O gesto de limpar
- **Status**: Pendente

### ⏳ Tópico 105 — Limpar é o jogo
- **Status**: Pendente

### ⏳ Tópico 106 — Montes, objetos grandes e caçamba
- **Status**: Pendente

### ⏳ Tópico 107 — Ralo e água
- **Status**: Pendente

### ⏳ Tópico 108 — O dono joga
- **Status**: Pendente

### ⏳ Tópico 109 — Cada área e cada 25%
- **Status**: Pendente

### ⏳ Tópico 110 — Raros e final
- **Status**: Pendente

### ⏳ Tópico 111 — Sons e ambiente
- **Status**: Pendente

### ⏳ Tópico 112 — Tela, controle e resoluções
- **Status**: Pendente

### ⏳ Tópico 113 — Salvar e abrir
- **Status**: Pendente

### ⏳ Tópico 114 — Apagar o que sobrou
- **Status**: Pendente

### ⏳ Tópico 115 — Abrir rápido e aguentar horas
- **Status**: Pendente

### ⏳ Tópico 116 — Jogar e decidir
- **Status**: Pendente
