# Progresso do Roadmap — Lote 15 (Reforma do código: um assunto por vez)

> Detalhamento dos tópicos 274 ao 293.
>
> Cada tópico veio de um item da reforma, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md). A reforma arrumou o código sem mudar o jogo: o "retrato" é a comparação automática de 43 telas e das partidas do robô com as de antes.

---

### ✅ Tópico 274 — Ferramentas: a base
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R21, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Forma da ferramenta e troca foram separadas, e os marcos de nível foram para a pasta de cada ferramenta. Nomes em português em todos os arquivos. 26 arquivos viraram 27; o maior tem 222 linhas. Documentos do assunto: `docs/funcionalidades/ferramentas.md`, `docs/guias/criar-uma-ferramenta.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/ferramentas/comum`, `src/regras/ferramentas/comum`, `src/desenho/ferramentas/comum`, `src/desenho/ferramentas/curvas`, `docs/funcionalidades/ferramentas.md`, `docs/guias/criar-uma-ferramenta.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 275 — Rastelo, pegador e mãos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R22, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: A carga, as folhas e o voo delas foram separados no rastelo. Nomes em português em todos os arquivos. 4 arquivos viraram 8; o maior foi de 200 para 172 linhas. Documento do assunto: `docs/funcionalidades/ferramentas/rastelo-e-pegador.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/ferramentas/rastelo`, `src/regras/ferramentas/rastelo`, `src/regras/ferramentas/pegador`, `src/desenho/ferramentas/rastelo`, `docs/funcionalidades/ferramentas/rastelo-e-pegador.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 276 — Gancho
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R23, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O ponto em que o gancho prende e os marcos de nível foram separados. Nomes em português em todos os arquivos. 7 arquivos viraram 9; o maior tem 134 linhas. Documento do assunto: `docs/funcionalidades/ferramentas/gancho.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/ferramentas/gancho`, `src/regras/ferramentas/gancho`, `src/desenho/ferramentas/gancho`, `docs/funcionalidades/ferramentas/gancho.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 277 — Pá e mangueira
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R24, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Os marcos de nível da pá foram separados. Nomes em português em todos os arquivos. 5 arquivos viraram 6; o maior tem 176 linhas. Documentos do assunto: `docs/funcionalidades/ferramentas/pa.md`, `docs/funcionalidades/ferramentas/mangueira.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/ferramentas/pa`, `src/regras/ferramentas/pa`, `src/regras/ferramentas/mangueira`, `src/desenho/ferramentas/pa`, `docs/funcionalidades/ferramentas/pa.md`, `docs/funcionalidades/ferramentas/mangueira.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 278 — Machado e marreta
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R25, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O pôr de pé, as rachaduras e o partir em pedaços viraram três arquivos. Nomes em português em todos os arquivos. 5 arquivos viraram 11; o maior foi de 210 para 133 linhas. Documento do assunto: `docs/funcionalidades/ferramentas/machado-e-marreta.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/ferramentas/golpe`, `src/regras/ferramentas/golpe`, `src/desenho/ferramentas/golpe`, `docs/funcionalidades/ferramentas/machado-e-marreta.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 279 — Dinheiro: vender e melhorar
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R26, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Caçamba, venda, "sem parar", melhorias e barraca arrumados sem mudar nenhum preço. Nomes em português em todos os arquivos. 14 arquivos, o mesmo número de antes; o maior tem 191 linhas. Documentos do assunto: `docs/funcionalidades/vender-e-melhorar.md`, `docs/guias/mudar-precos-e-ritmo.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/comercio`, `src/regras/comercio`, `src/desenho/comercio`, `src/interface/telas/barraca`, `docs/funcionalidades/vender-e-melhorar.md`, `docs/guias/mudar-precos-e-ritmo.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 280 — Ralos, água e final
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R27, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Redemoinho, brilho do ralo, faróis e sombreador da água foram separados. Nomes em português em todos os arquivos. 11 arquivos viraram 16; o maior foi de 221 para 164 linhas. Documento do assunto: `docs/funcionalidades/ralos-agua-e-final.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/agua`, `src/configuracao/final`, `src/regras/agua`, `src/regras/final`, `src/desenho/agua`, `src/desenho/final`, `docs/funcionalidades/ralos-agua-e-final.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 281 — Raros e conquistas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R28, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Raros e conquistas ficaram com a mesma divisão, com nomes e explicações novos. Nomes em português em todos os arquivos. 8 arquivos, o mesmo número de antes; o maior tem 197 linhas. Documento do assunto: `docs/funcionalidades/raros-e-conquistas.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/raros`, `src/configuracao/conquistas`, `src/regras/raros`, `src/regras/conquistas`, `src/desenho/raros`, `docs/funcionalidades/raros-e-conquistas.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 282 — Regiões, portões e mapas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R29, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: A leitura do mapa, os blocos, os portões e o guardar das regiões foram separados. Nomes em português em todos os arquivos. 13 arquivos viraram 23; o maior foi de 253 para 180 linhas. Documentos do assunto: `docs/funcionalidades/regioes.md`, `docs/guias/criar-uma-regiao.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/regioes`, `src/regras/regioes`, `src/desenho/regioes`, `docs/funcionalidades/regioes.md`, `docs/guias/criar-uma-regiao.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 283 — Consertos e lojas
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R30, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Consertos na cena, lojas que reabrem e a conta do "limpo em volta" foram separados. Nomes em português em todos os arquivos. 12 arquivos viraram 16; o maior foi de 236 para 135 linhas. Documento do assunto: `docs/funcionalidades/consertos-e-lojas.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/reabertura`, `src/regras/reabertura`, `src/desenho/reabertura`, `docs/funcionalidades/consertos-e-lojas.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 284 — Moradores e bichos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R31, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Cachorro, gato e cada pessoa ganharam arquivo próprio. Nomes em português em todos os arquivos. 10 arquivos viraram 14; o maior foi de 236 para 151 linhas. Documentos do assunto: `docs/funcionalidades/moradores-e-bichos.md`, `docs/guias/criar-um-morador.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/moradores`, `src/regras/moradores`, `src/desenho/moradores`, `docs/funcionalidades/moradores-e-bichos.md`, `docs/guias/criar-um-morador.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 285 — Pedidos e novidades
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R32, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O andamento e os lugares dos pedidos foram separados. Nomes em português em todos os arquivos. 11 arquivos viraram 13; o maior tem 254 linhas. Documentos do assunto: `docs/funcionalidades/pedidos-e-novidades.md`, `docs/guias/criar-um-pedido.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/pedidos`, `src/regras/pedidos`, `src/desenho/pedidos`, `docs/funcionalidades/pedidos-e-novidades.md`, `docs/guias/criar-um-pedido.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 286 — Feira
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R33, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: A carga e as rampas do carrinho foram separadas. Nomes em português em todos os arquivos. 12 arquivos viraram 14; o maior foi de 220 para 157 linhas. Documento do assunto: `docs/funcionalidades/feira.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/feira`, `src/regras/feira`, `src/desenho/feira`, `docs/funcionalidades/feira.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 287 — Parque
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R34, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Aluguel das barracas e a procura do brinquedo perto foram separados. Nomes em português em todos os arquivos. 17 arquivos viraram 19; o maior foi de 176 para 141 linhas. Documento do assunto: `docs/funcionalidades/parque.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/parque`, `src/regras/parque`, `src/desenho/parque`, `docs/funcionalidades/parque.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 288 — Praça viva e efeitos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R35, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Um arquivo por coisa que se mexe na praça: fonte, bandeirinhas, pipoca, flores, lâmpadas, pássaros e papel colorido. Nomes em português em todos os arquivos. 14 arquivos viraram 25; o maior foi de 317 para 125 linhas. Documento do assunto: `docs/funcionalidades/praca-viva-e-efeitos.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/praca`, `src/desenho/praca`, `src/desenho/efeitos`, `docs/funcionalidades/praca-viva-e-efeitos.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 289 — Luz, céu e clima
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R36, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: O sombreador da luz foi dividido por trecho. Nomes em português em todos os arquivos. 15 arquivos viraram 16; o maior foi de 250 para 157 linhas. Documento do assunto: `docs/arquitetura/luz-materiais-e-clima.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/ambiente`, `src/desenho/ambiente`, `src/desenho/ambiente/materiais`, `src/desenho/ambiente/ceu`, `docs/arquitetura/luz-materiais-e-clima.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 290 — A cena e os modelos
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R37, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: A cena só chama cada assunto, na ordem de antes, e o cadastro de modelos virou uma tabela por pasta. Nomes em português em todos os arquivos. 10 arquivos viraram 26; o maior foi de 381 para 173 linhas. Documento do assunto: `docs/arquitetura/cena-e-modelos.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/cena`, `src/desenho/cena`, `src/desenho/cena/instancias`, `src/desenho/cena/modelos`, `docs/arquitetura/cena-e-modelos.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 291 — Qualidade e desempenho
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R38, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Medidor, níveis e ajuste automático arrumados. Nomes em português em todos os arquivos. 9 arquivos, o mesmo número de antes; o maior tem 106 linhas. Documento do assunto: `docs/arquitetura/desempenho.md`.
- **Verificação**: `make medir` em 26/12: 189 quadros por segundo na Alta, 217 no Normal e 250 no Leve, contra cerca de 150, 172 e 198 antes. A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/qualidade`, `src/desenho/qualidade`, `docs/arquitetura/desempenho.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 292 — Som
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R39, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Tipos, volumes, vozes e reações às ferramentas foram separados. Nomes em português em todos os arquivos. 18 arquivos viraram 22; o maior foi de 286 para 139 linhas. Documentos do assunto: `docs/funcionalidades/som-e-musica.md`, `docs/guias/colocar-um-som.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/som`, `src/som`, `docs/funcionalidades/som-e-musica.md`, `docs/guias/colocar-um-som.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f

### ✅ Tópico 293 — Teclado, mouse e controle
- **Status**: Concluído
- **Data**: 25/12/2026
- **Item da lista**: R40, em [docs/reforma/ROADMAP.md](../../reforma/ROADMAP.md)
- **Implementação**: Teclado, mouse e controle arrumados. Nomes em português em todos os arquivos. 10 arquivos, o mesmo número de antes; o maior tem 103 linhas. Documento do assunto: `docs/funcionalidades/controles.md`.
- **Verificação**: A conferência dos itens R15 a R53 passou inteira em 26/12/2026, no commit 1ca0cf3: `npm run check`, as 43 telas e as partidas do robô iguais às de antes.
- **Arquivos**: `src/configuracao/entrada`, `src/entrada`, `docs/funcionalidades/controles.md`
- **Commits**: 0983e9a, 456e1d9, 9ec6bb5, 9021c1f
