# Progresso do Roadmap — Lote 21 (cada lugar com as suas ferramentas)

> Detalhamento dos tópicos 377 ao 391.

---

### ✅ Tópico 377 — Partida nova com mapa novo, partida antiga intacta
- **Status**: Concluído
- **Data**: 28/12/2026
- **Implementação**: A partida guarda a versão do mapa (novas: 2; salvas: 1). A tabela de áreas de cada versão é escolhida num lugar só, `configuracao/regioes/areas-por-mapa.ts`; a versão 2 ainda é igual à 1 até o 378. Cópia do salvamento do dono em `~/.config/simulador-de-gari-copia-antes-do-lote-21/`.
- **Verificação**: Tipos e testes de regra: as 10 partidas antigas abrem no mapa 1, com o mesmo dinheiro, áreas e ferramentas; a nova mantém o mapa 2. 208 de 209: o teste de memória da lama já falhava antes deste lote.
- **Pendente**: Comprar a marreta numa partida antiga é testado no 379, quando houver o que barrar.
- **Arquivos**: `src/aplicacao/partida/armazenamento.ts`, `src/configuracao/lixo/areas-da-praca.ts`, `src/configuracao/partida/salvamento.ts`, `src/configuracao/regioes/areas-por-mapa.ts`, `src/plataforma/partida-salva/conferir-campos.ts`, `src/plataforma/partida-salva/conferir.ts`, `src/regras/missoes/ver-da-regiao.ts`, `src/regras/partida/estado-inicial.ts`, `src/regras/partida/estado.ts`, `src/regras/partida/partida-salva.ts`, `src/regras/regioes/dados-da-regiao.ts`, `src/regras/regioes/guardar-regioes.ts`, `src/regras/regioes/postos-e-barracas.ts`, `src/regras/regioes/regioes.ts`, `testes/regras/lodo/manchas-no-chao.test.ts`, `testes/regras/partida/mapa-antigo-e-novo.test.ts`

### ⏳ Tópico 378 — Cada lixo no seu lugar
- **Status**: Pendente

### ⏳ Tópico 379 — Ferramentas que liberam por fase
- **Status**: Pendente

### ⏳ Tópico 380 — Níveis por lugar
- **Status**: Pendente

### ⏳ Tópico 381 — A barraca mostra o que vem depois
- **Status**: Pendente

### ⏳ Tópico 382 — Missões, pedidos e dicas combinando
- **Status**: Pendente

### ⏳ Tópico 383 — A saída da Feira se acha
- **Status**: Pendente

### ⏳ Tópico 384 — O final que a Feira merece
- **Status**: Pendente

### ⏳ Tópico 385 — Lama sem barranco preto nem pontas
- **Status**: Pendente

### ⏳ Tópico 386 — Lixo nunca escondido
- **Status**: Pendente

### ⏳ Tópico 387 — Menos viagens até a caçamba
- **Status**: Pendente

### ⏳ Tópico 388 — Parque claro e com cara própria
- **Status**: Pendente

### ⏳ Tópico 389 — O que ainda atravessa ou tampa a tela
- **Status**: Pendente

### ⏳ Tópico 390 — Textos e números
- **Status**: Pendente

### ⏳ Tópico 391 — Ritmo, partidas prontas e entrega
- **Status**: Pendente
