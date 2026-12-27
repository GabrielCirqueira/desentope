# Progresso do Roadmap — Lote 19 (a Feira de verdade e o final que a praça merece)

> Detalhamento dos tópicos 348 ao 365.

---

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

### 🔄 Tópico 350 — A Feira marrom, com cor de fruta
- **Status**: Parcial
- **Data**: 27/12/2026
- **Implementação**: a lama da Feira é marrom avermelhada, no lugar do roxo, com folhas, cascas e bagaço pintados por cima, aos montinhos e só até 16 m. A sujeira cobre no máximo 35% de cada peça dos montes, o material deles fica mais claro, e o que não é chão leva menos lama. No Cartoon, a lama na sombra recebe mais luz.
- **Verificação**: fotos olhadas nos três níveis e nas duas luzes. Claridade medida com a mesma foto com e sem o monte, no Ultra Realista: madeira 44% e 51%, metal 45%, barro 30%, caixotes de garrafa 4% e 12%. Feira no Ultra: 105,3 quadros antes da lama nova e 107,5 depois.
- **Pendente**: os caixotes de garrafa não chegam aos 25% em preto e branco, porque são azuis, laranja e vermelhos: destacam-se pela cor, não pela claridade. No Leve, os montes de barro também ficam abaixo.
- **Diferente do plano**: os restos de fruta são pintura no chão, não peças. Os prédios do 349 custaram 9% no Ultra da Feira (116,3 para 105,3), medidos agora.
- **Arquivos**: `src/configuracao/regioes/aparencia-das-regioes.ts`, `src/configuracao/lodo/aparencia-da-lama.ts`, `src/desenho/lodo/regioes/`, `src/desenho/ambiente/materiais/`

### ✅ Tópico 351 — Cara de feira
- **Status**: Concluído
- **Data**: 27/12/2026
- **Implementação**: arco "Rua da Feira" depois do portão; placas próprias nas lojas (Hortifrúti, Peixaria, Pastel, Queijos, Temperos, Grãos, Caldo de cana), por cima dos letreiros da praça; 6 barracas velhas entre os 8 lugares vazios, tortas na lama, que endireitam quando a área fica limpa; varal de lâmpadas e clarão em cada barraca montada.
- **Verificação**: fotos olhadas no Ultra com a Feira suja e com ela limpa e montada; o robô fez a cidade inteira, com carrinho, sem prender; os testes de parede passam e todo ponto de uso continua alcançável; os lixos ficam no mesmo lugar, porque as barracas velhas não entram no mapa.
- **Pendente**: não vi a barraca se endireitando em movimento.
- **Diferente do plano**: os toldos seguem com as cores do modelo; quem muda de cor são as placas. As barracas velhas barram a passagem, como as montadas. O freguês e o som de feira já existiam e continuam iguais. Placas, arco e lâmpadas são desenhados pelo código, sem modelo novo; não há modelo de varal nem de arco no projeto.
- **Arquivos**: `src/configuracao/feira/rua-da-feira.ts`, `src/desenho/feira/`, `src/regras/jogador/paredes-que-mudam.ts`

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
