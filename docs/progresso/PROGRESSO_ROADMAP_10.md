# Progresso do Roadmap — Lote 10 (Rua da feira e parque)

> Detalhamento dos tópicos 181 ao 200.

---

### ⏳ Tópico 181 — Fechar o lote 9 e guardar o ponto de volta
- **Status**: Feito, falta ver (números e ponto de volta guardados; telas do lote 9 não comparadas com as fotos)
- **Data**: 24/12/2026
- **Implementação**: Pacote do lote 10 extraído: `art/design/` (telas, fotos e mapas), `public/layouts/region-{market,park}.json`, 6 retratos e `docs/roadmaps/lote-10.md`. O ROADMAP.md do lote 9 foi para `docs/roadmaps/lote-9.md` e o do lote 10 ocupa o lugar dele. Tag `antes-do-lote-10`. Números de hoje em `numeros-antes-lote-10.md`.
- **Verificação**: `make check` passa. Números: `make medir` nos 3 níveis e o robô em 4 partidas, ambos já registrados antes.
- **Diferente do plano**: O lote 9 **não foi fechado**: ficaram em aberto o 165 a 168, 172 a 176, 178 a 180 do lote 9. Não comparei as telas do lote 9 com as fotos de `art/design/fotos/` (olhei só o texto de `LEIA-PRACA.md`). Memória e tempo de abertura não foram medidos. Corrigi só uma frase do roadmap do lote 9 (cartão de fala à esquerda).
- **Pendente**: Comparar as telas do lote 9 com as fotos e fechar as pendências do lote 9.
- **Arquivos**: `ROADMAP.md`, `docs/roadmaps/{lote-9,lote-10}.md`, `docs/progresso/update_roadmap.py`, `art/design/`, `public/layouts/`, `public/icons/3d/portraits/`, `docs/progresso/relatorios/numeros-antes-lote-10.md`
- **Commits**: ver `git log` ("docs: abre o lote 10 e guarda o ponto de volta (181)")

### ⏳ Tópico 182 — Regiões nas regras
- **Status**: Feito em parte (a tabela das regiões e a regra de abertura; o estado por região ainda não foi separado)
- **Data**: 24/12/2026
- **Implementação**: `config/regions.ts` guarda as 3 regiões (praça, rua da feira, parque), com número de áreas, sujeira e a regra de abertura (4 áreas da praça e $6.000; 3 da feira e $24.000). `sim/regions.ts` diz em que região a pessoa está e quando as outras abrem. O estado ganhou `region` (sempre a praça por enquanto) e `regionProgress`.
- **Verificação**: `make check` passa. O robô repetiu a partida do 181 com o mesmo resultado, semente 1: só limpando 2h02m57 e fazendo tudo 2h15m10, iguais ao antes.
- **Diferente do plano**: Não separei o estado da pessoa do estado da região (a região atual segue nos campos de sempre, ver `DECISOES.md`), as regiões novas ainda não têm lodo, alvos nem áreas, nada guarda a região parada comprimida e o arquivo salvo não leva a região. O número grande da tela segue sendo o da praça.
- **Pendente**: Guardar e trocar o estado de cada região, salvar a região e criar o estado das duas novas.
- **Arquivos**: `src/config/regions.ts`, `src/sim/{regions,state}.ts`, `src/locales/pt-BR.ts`
- **Commits**: ver `git log` ("feat: as três regiões nas regras (182, em parte)")

### ⏳ Tópico 183 — Mapas, colisão e luz das regiões
- **Status**: Feito em parte (os dois mapas entram e são lidos; falta a luz gravada, a colisão e a foto)
- **Data**: 24/12/2026
- **Implementação**: Os mapas `region-market.json` e `region-park.json` foram para `src/config/layouts/` e são lidos por `parseRegionLayout`: 394 e 436 peças, portão, 8 barracas e 19 lugares vazios (10 árvores, 8 canteiros e 1 balanço), todos os modelos já registrados.
- **Verificação**: `make check` passa e a leitura dos dois mapas pelo `vite-node` deu os números acima.
- **Diferente do plano**: Não rodei o processo da praça sobre eles: sem blocos de 14 m, sem sombra gravada (`make luz`), sem mapa de colisão, sem conferir se ninguém fica preso nem se toda área é alcançável. Também não fiz a foto do alto para comparar com `art/design/mapas/`.
- **Pendente**: `make luz` e colisão para as duas regiões, foto do alto e robô andando por todas as áreas.
- **Arquivos**: `src/config/regions.ts`, `src/config/layouts/region-{market,park}.json`
- **Commits**: ver `git log` ("feat: os mapas da feira e do parque entram (183, em parte)")

### ⏳ Tópico 184 — Trocar de região
- **Status**: Feito em parte (passos 1 e 2 de 5)
- **Data**: 24/12/2026
- **Implementação**: Passo 1: `src/sim/region-data.ts` guarda, por região, o chão, os obstáculos, as áreas, os centros, as zonas e a espessura do lodo, os consertos e as lojas. A praça recebe os valores de hoje; as regras (`areas`, `targets`, `sludge`, `revival`, movimento, dicas, perks, pausa, barra de área) leem pela região do estado (`dataOf(state)`), sem variável global que muda. O lodo guarda as zonas e a espessura da região dele. Passo 2: `art/bake_light.py` aceita a região (`python art/bake_light.py market|park`) e grava `public/baked/light-market` e `light-park` (0,7 MB cada, cenário e chão). O lixo solto e a mão ficam só no arquivo da praça. Chão e paredes da feira e do parque saem do mapa de cada uma pelo mesmo gerador da praça.
- **Verificação**: `make check` passa. O robô repete 2h02m57 (só limpa) e 2h15m10 (faz tudo), semente 1, igual ao antes do passo 1. A luz da feira e do parque foi gravada sem erro, em 9 e 13 s.
- **Diferente do plano**: As feiras e o parque ainda não usam a luz gravada no jogo: ela só é lida quando o desenho da região for montado (passo 3). O ambiente do `make luz` usa Python 3.10 e versões livres de numpy, scipy e embreex, porque as versões fixadas em `art/requirements-light.txt` não existem para ele.
- **Pendente**: Passo 3 (montar e soltar o desenho da região inteiro), passo 4 (a troca real com cortina, falha volta para a antiga e salvar a região atual e as guardadas no arquivo), passo 5 (baixar modelos a 15 m do portão). Medir a troca (até 1,5 s), 50 trocas com GC forçado e o quadro da praça (não piorar mais de 10%). O robô andar na feira e no parque sem atravessar parede. Fotos das três regiões.
- **Arquivos**: 
- **Commits**: ver `git log` ("feat: luz gravada da feira e do parque (184, passo 2)")

### ⏳ Tópico 185 — O portão e o mapa da cidade
- **Status**: Pendente

### ⏳ Tópico 186 — A feira suja
- **Status**: Pendente

### ⏳ Tópico 187 — O carrinho
- **Status**: Pendente

### ⏳ Tópico 188 — Montar as barracas
- **Status**: Pendente

### ⏳ Tópico 189 — Objetos grandes novos
- **Status**: Pendente

### ⏳ Tópico 190 — Gente e chamados da feira
- **Status**: Pendente

### ⏳ Tópico 191 — O parque sujo
- **Status**: Pendente

### ⏳ Tópico 192 — Plantar
- **Status**: Pendente

### ⏳ Tópico 193 — Brinquedos
- **Status**: Pendente

### ⏳ Tópico 194 — Gente e chamados do parque
- **Status**: Pendente

### ⏳ Tópico 195 — Níveis 11 a 20
- **Status**: Pendente

### ⏳ Tópico 196 — O final de verdade
- **Status**: Pendente

### ⏳ Tópico 197 — Ritmo e preços do jogo inteiro
- **Status**: Pendente

### ⏳ Tópico 198 — Som, desempenho e horas seguidas
- **Status**: Pendente

### ⏳ Tópico 199 — Partida antiga, controle, ajuda e conquistas
- **Status**: Pendente

### ⏳ Tópico 200 — Tudo pronto para o dono jogar
- **Status**: Pendente
