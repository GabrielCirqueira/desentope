# Progresso do Roadmap — Lote 19 (a Feira de verdade e o final que a praça merece)

> Detalhamento dos tópicos 348 ao 365.

---

### ✅ Tópico 347 — Conferir tudo e entregar
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: Conferência final do lote. Saíram três números da película antiga que ninguém lia, em sensacao-de-limpar.ts. O documento dos consertos dizia 1,2 segundo e agora diz 2,4. Criado scripts/medir/cidade.ts, que joga as três regiões com várias sementes.
- **Verificação**: make check passa. Quadros por segundo medidos no mesmo dia, antes e depois: Leve 178,6 e 188,7; Normal 137,0 e 138,9; Ultra 92,6 e 97,1. As 6 fotos nos três níveis, ao lado das de antes. As 10 partidas antigas abrem, sem prêmio em cascata (scripts/conferir/regras/missoes.ts). A versão final monta: 176 MB. O robô passa 17 dos 24 testes, como no 346.
- **Pendente**: Os 7 testes de ritmo que falham são os do tópico 346 e voltam no 364 do lote 19. Ninguém ouviu os sons nem viu a lama em movimento.
- **Diferente do plano**: O computador reiniciou e ficou mais lento, então a versão antiga foi medida de novo no mesmo dia para a comparação valer.
- **Arquivos**: src/configuracao/lodo/sensacao-de-limpar.ts, docs/funcionalidades/consertos-e-lojas.md, scripts/medir/cidade.ts, docs/historico/progresso/relatorios/lote-18-antes-e-depois.md, docs/historico/progresso/relatorios/TESTE-FINAL.md


### ✅ Tópico 348 — Ponto de volta e números de hoje
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: marca `antes-do-lote-19` criada e enviada; roteiro e imagens de referência no lugar; relatório `lote-19-antes-e-depois.md` com o tempo do robô e os quadros por segundo de antes.
- **Verificação**: robô com 3 partidas nas três regiões; quadros medidos na praça e na Feira nos três níveis, sem erro no console; 8 fotos da Feira e a vista de cima no Ultra, olhadas: o lado sul está aberto e a lama é roxa.
- **Pendente**: nada.
- **Diferente do plano**: a Feira foi medida numa cópia separada da versão marcada, com a partida pronta `PartidaFeira`.
- **Arquivos**: `docs/historico/progresso/relatorios/lote-19-antes-e-depois.md`, `docs/historico/roadmaps/lote-19.md`, `docs/referencia/lote-19/`

### ✅ Tópico 349 — Fechar a rua da Feira
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: a causa era o mapa: a Feira não tinha prédio nenhum do lado sul, e as colunas dos lados paravam antes da rua. Entraram 13 prédios no sul, 2 de cada lado, o pedaço de rua do canto e 3 carros parados, todos no fim da lista do mapa. Fora da praça, a lama agora acaba na calçada, também no Parque. A luz da Feira foi regravada.
- **Verificação**: teste novo com 200 pontos e 16 direções nas três regiões; testes de parede e de alcance a pé passam; os 436 lixos, ralos, lugares vazios e zonas da lama são idênticos aos da versão anterior; partida salva no meio da Feira abre no mesmo lugar. Fotos no Ultra em 8 direções e de cima, olhadas: não se vê o vazio.
- **Pendente**: nada.
- **Diferente do plano**: a variedade veio de carros parados; muro e lona não foram precisos. O `make check` agora confere a luz das três regiões, e a do Parque também estava velha e foi regravada. O gerador de mapas `gari_regions_layout.py` não foi mudado: rodar ele de novo desfaz o fechamento.
- **Arquivos**: `src/configuracao/regioes/mapas/region-market.json`, `src/desenho/lodo/lama-da-rua.ts`, `testes/configuracao/regioes/mapa-fechado.test.ts`, `scripts/conferir/luz.ts`, `public/baked/`

### ⏳ Tópico 350 — A Feira marrom, com cor de fruta
- **Status**: Pendente

### ⏳ Tópico 351 — Cara de feira
- **Status**: Pendente

### ⏳ Tópico 352 — Um começo que anima
- **Status**: Pendente

### ⏳ Tópico 353 — Ralo em 3 segundos
- **Status**: Pendente

### ⏳ Tópico 354 — A última sujeira aparece
- **Status**: Pendente

### ⏳ Tópico 355 — O final que a praça merece
- **Status**: Pendente

### ⏳ Tópico 356 — O caminho até a Feira
- **Status**: Pendente

### ⏳ Tópico 357 — Pedido que conta sozinho
- **Status**: Pendente

### ⏳ Tópico 358 — Pedido que se entende
- **Status**: Pendente

### ⏳ Tópico 359 — Beirada de lama sem dentes
- **Status**: Pendente

### ⏳ Tópico 360 — Escovão do tamanho da faixa
- **Status**: Pendente

### ⏳ Tópico 361 — A luz do chão limpo
- **Status**: Pendente

### ⏳ Tópico 362 — Cartão e lista de missões
- **Status**: Pendente

### ⏳ Tópico 363 — Aluguel que se sente
- **Status**: Pendente

### ⏳ Tópico 364 — Ritmo e dinheiro
- **Status**: Pendente

### ⏳ Tópico 365 — Conferir tudo e entregar
- **Status**: Pendente
