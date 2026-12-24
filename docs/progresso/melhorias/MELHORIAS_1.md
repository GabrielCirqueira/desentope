# Melhorias — Página 1 (M1–M20)

> Detalhes das melhorias **M1** a **M20**. Regras de preenchimento em [README.md](README.md).

---

### ✅ Melhoria 1 — Porta do servidor de desenvolvimento

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: o `make dev` disputava a porta 5173 com outro sistema da máquina.
- **Como reproduzir**: rodar `make dev` com a porta 5173 ocupada.
- **Causa**: o projeto usava a porta padrão do Vite.
- **Solução**: `vite.config.ts` fixa a porta 5280 (e 5281 no `preview`), com `strictPort`. Antes: 5173. Conferido com `npm run dev` e o jogo aberto em `http://localhost:5280`.
- **Arquivos**: `vite.config.ts`
- **Commits**: 64c453e

---

### ✅ Melhoria 2 — Jogo travando: desenho mais leve e resolução automática

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: o jogo não rodava liso, com muitos quadros atrasados.
- **Como reproduzir**: abrir o jogo em 1920×1080 num PC com vídeo integrado e puxar sem parar na plataforma.
- **Causa**: o limite é a placa de vídeo (o JavaScript gasta menos de 1 ms por quadro). O material realista custava caro por pixel, a resolução era fixa e os materiais só eram preparados na primeira vez que apareciam.
- **⚠ Conclusão inválida (23/12/2026)**: "o limite é a placa de vídeo / são os pixels" não foi provado: a placa que o Chrome usava não foi conferida. Os números de antes e depois (49,6 para 59,0 quadros) continuam sendo o que foi visto naquele aparelho, mas não se aplicam a outro. Ver [desempenho-lote-2](../relatorios/desempenho-lote-2.md#medidas-que-valem-e-as-que-não-valem).
- **Solução**: material Lambert no lugar do Standard; resolução que baixa até 60% quando os quadros atrasam; preparo dos materiais no carregamento. Comparação alternada das duas versões em 1920×1080, 48 s cada: de 49,6 para 59,0 quadros por segundo; quadros acima de 25 ms de 13,5% para 1,4%; 99% dos quadros em até 33 ms (antes, 67 ms). Capturas lado a lado com o mesmo visual. Os números variam com a carga do computador (outra rodada: 43,5 para 55,1). Testado também refazer a sombra menos vezes: escurecia o deck e foi descartado. Não testado por uma pessoa jogando.
- **Arquivos**: `src/render/adaptive-resolution.ts`, `palette.ts`, `plaza.ts`, `renderer.ts`, `scene.ts`, `src/config/quality.ts`, `src/app/main.ts`, `tests/render/adaptive-resolution.test.ts`, `docs/tecnico.md`
- **Commits**: 0473baa

---

### ✅ Melhoria 3 — Sons de soltar peça fora do repositório

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: num clone limpo, `make check` falhava e o jogo tentava carregar 24 sons que não existiam.
- **Como reproduzir**: clonar a branch `lote-1`, rodar `npm ci` e `make check`: `tests/audio/sounds.test.ts` acusa `audio/sfx/release/*.wav`.
- **Causa**: o `.gitignore` tinha `release/` (pensado para a pasta de build do Android), que também pegava `public/audio/sfx/release/`. Os sons do tópico 37 nunca foram commitados.
- **Solução**: `.gitignore` passa a ignorar só `/release/` na raiz; os 24 arquivos foram gerados de novo por `art/sounds.py` (semente fixa: os outros sons saíram idênticos aos do git) e commitados. Conferido: `make check` com 206 testes, `make audio` sem apontamentos (9,5 MB de 25 MB). Não foram ouvidos.
- **Arquivos**: `.gitignore`, `public/audio/sfx/release/`
- **Commits**: ver `git log` (mensagem "fix: sons de soltar peça")

---

### ✅ Melhoria 4 — Níveis de qualidade e aviso sem placa de vídeo

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: o jogo travava e ficava borrado no Chrome do usuário, e para ajustar era preciso ficar baixando a qualidade.
- **Como reproduzir**: abrir o jogo num Chrome sem aceleração gráfica (nome da placa "Microsoft Basic Render Driver"), ou com `--use-angle=d3d11-warp`.
- **Causa**: o Chrome desenhava por software, não pela RX 7600. O limite único de 1280×720 (M2) e o piso de 60% foram feitos com medidas que não conferiam a placa. Na RX 7600, em Electron e Chrome, o jogo dá 60 quadros em 1080p.
- **Solução**: 4 níveis (mínima, baixa, média e alta) em `config/quality.ts`; opção "Qualidade" no vídeo, com automático (o nome da placa decide: sem placa, mínima); aviso fechável quando não há placa; sugestão de baixar o nível se o jogo ficar lento, sem trocar sozinho. O limite de 1080p do nível médio incorpora o que seria a M4 antiga. Antialias e sombra só mudam ao reiniciar. Conferido: `make check` com 218 testes; medições dos 4 níveis com e sem placa em `relatorios/desempenho-lote-2.md`; aviso visto na tela com `d3d11-warp`.
- **Diferente do pedido**: no automático com placa de verdade, o jogo não escolhe o nível pela medida de 5 s, só sugere baixar (a escolha pelo nome da placa é automática). "Sombra simples embaixo dos objetos" na mínima não foi feita: a mínima fica sem sombra. Limites de triângulos por nível dependem dos modelos leves (tópico 45) e não entraram. Textos só em português: o projeto ainda não tem en e es.
- **Arquivos**: `src/config/quality.ts`, `settings.ts`, `src/render/gpu-info.ts`, `quality-manager.ts`, `auto-quality.ts`, `renderer.ts`, `adaptive-resolution.ts`, `scene.ts`, `src/app/quality.ts`, `main.ts`, `settings-store.ts`, `storage.ts`, `src/ui/hud/quality-notice.ts`, `screens/options.ts`, `styles/quality-notice.css`, `src/locales/pt-BR.ts`, `tests/config/quality.test.ts`, `tests/render/`, `docs/tecnico.md`
- **Commits**: ver `git log` ("feat: níveis de qualidade e aviso sem placa de vídeo")

---

### ✅ Melhoria 5 — Janela de desenvolvimento em Electron

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: testar no Chrome do computador dava um resultado diferente do jogo de verdade, porque o Chrome estava sem placa de vídeo.
- **Solução**: `make dev` (`npm run dev:janela`) sobe o servidor do Vite e abre o jogo numa janela do Electron, que atualiza a cada mudança. Fechou a janela, o servidor fecha junto (se já estava rodando, só se liga a ele). O título da janela mostra a placa de vídeo. No WSL a janela abre no Windows, para usar a placa de verdade; o Electron é instalado uma vez em `%LOCALAPPDATA%\bueiro-dev`. O jeito antigo ficou em `make dev-navegador`. `DEVTOOLS=1` abre as ferramentas de desenvolvedor. Conferido: janela aberta com a RX 7600 no título; ao mudar um texto em `src/locales/pt-BR.ts` o Vite avisou "page reload" com a janela aberta. Não visto: a janela mostrando a mudança na tela.
- **Diferente do plano**: `electron` entra como dependência de desenvolvimento (aprovado), instalada com `--ignore-scripts` no WSL. Não é o tópico 22: não há empacotamento, instalador nem Steam, e `desktop/main.cjs` só serve ao desenvolvimento.
- **Arquivos**: `desktop/main.cjs`, `scripts/dev-window.ts`, `package.json`, `package-lock.json`, `Makefile`, `CLAUDE.md`
- **Commits**: ver `git log` ("feat: janela de desenvolvimento em Electron")

---

### ✅ Melhoria 6 — Modelos leves por nível de qualidade

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: sem placa de vídeo, a mínima e a baixa ainda desenhavam 280 mil triângulos.
- **Solução**: os 84 modelos leves (`public/models-light/`, 171 mil triângulos contra 574 mil; mesmos nomes, partes e encaixes) entram nas mínima e baixa. O registro (`config/models.ts`) guarda o caminho sem a pasta, `config/quality.ts` diz a pasta e as peças soltas de cada nível, e só `render/model-loader.ts` (`modelUrl`) junta os dois: o resto do jogo pede pelo nome. Só uma pasta fica na memória, e a troca de nível vale ao reiniciar. Peças soltas: no máximo 60 (mínima e baixa), 110 (média), 150 (alta). A prateleira só desenha os raros a menos de 12 m. Testes: `tests/models/light-parity.test.ts` (84 arquivos, partes, encaixes e triângulos), `tests/render/model-loader.test.ts` (pasta por nível e 20 ciclos de carregar e liberar sem geometria presa). `make models` confere as duas pastas. `make art-light G=car` gera os leves (não rodado aqui, o Blender não está instalado). Medição: cena de 99 mil triângulos; sem placa, mínima de 44 para 58 quadros e baixa de 39 para 51 (relatório `modelos-leves.md`).
- **Corrigido junto**: `tests/sim/walkable-dry.test.ts` fazia um `expect` por ponto (centenas de milhares) e estourava os 5 s com a máquina carregada; agora é uma conta e uma verificação.
- **Diferente do pedido**: a troca de nível não recarrega os modelos na hora: reinicia o jogo, o que já carrega só a pasta certa; por isso as miniaturas da coleção não precisaram ser refeitas. O teste de "20 trocas" ficou como 20 ciclos de carregar e liberar, com o carregamento de arquivos simulado. Parte do tópico 45 do lote 3 (modelos leves, sem `loose-pieces` por qualidade do celular).
- **Arquivos**: `src/config/models.ts`, `quality.ts`, `interactions.ts`, `src/render/model-loader.ts`, `scene.ts`, `loose-pieces.ts`, `shelf-view.ts`, `src/app/main.ts`, `scripts/check-models.ts`, `Makefile`, `CLAUDE.md`, `art/make_light.py`, `art/compare_light.py`, `public/models-light/`, `tests/`, `docs/tecnico.md`
- **Commits**: ver `git log` ("feat: modelos leves por nível de qualidade")

---

### ✅ Melhoria 7 — Importa o kit modular da praça (só guardar)

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: a nova proposta do jogo (limpar a praça inteira, em vez de um único monte no centro) precisa de peças que se encaixam numa grade e de objetos para novas atividades. Nada disso existia.
- **Solução**: importados do `kit-praca.zip` 126 modelos, cada um na versão normal e na leve (`public/models/` e `public/models-light/`, agora com 210 arquivos cada): `kit` (54, mapa em grade de 4 m), `props` (25), `trash` (12 novos), `piles` (8), `big` (11), `dirt` (7), `drains` (4) e `tools` (5 novos). Junto vieram `public/layouts/plaza-base.json` e `plaza-large.json`, `docs/kit-modular.md` (regras de encaixe), os scripts `art/kit.py`, `props.py`, `junk.py`, `layout.py` e `render_layout.py`, 7 imagens em `art/previews/` e uma versão ampliada de `art/make_light.py` (cobre as pastas novas; alvos dos modelos antigos iguais). Os 84 modelos e os 84 leves antigos não mudaram. **Nenhum código foi alterado: os modelos não estão cadastrados em `config/models.ts` e o jogo não os usa.**
- **Verificação**: nenhum nome colidiu com arquivo existente; `make models` não acusou erro de triângulo nem de paleta, só falta de limite para as pastas novas e a contagem de 210 contra 84 esperados. **Não foi visto nenhum modelo novo, nem medido o peso, fps ou colisão.**
- **Pendente (de propósito)**: `make check` falha em 2 testes (`tests/config/models.test.ts`, "registra todos os arquivos", e `tests/models/light-parity.test.ts`, "têm os mesmos arquivos") e `make models` falha, porque contam 210 arquivos e esperam 84. Isso some quando os modelos forem cadastrados e o conferidor aceitar as pastas novas (limites de triângulos para `kit`, `props`, `piles`, `big`, `dirt` e `drains` ainda não existem). Não afrouxei nenhuma conferência para esconder isso.
- **Arquivos**: `public/models/`, `public/models-light/`, `public/layouts/`, `docs/kit-modular.md`, `art/kit.py`, `art/props.py`, `art/junk.py`, `art/layout.py`, `art/render_layout.py`, `art/make_light.py`, `art/previews/`
- **Commits**: ver `git log` ("feat: importa o kit modular da praça")

---

### ✅ Melhoria 8 — Tela cortada na janela e rua aberta sem prédios

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: duas coisas feias, vistas pelo dono na janela do `make dev`. (1) A imagem 3D ficava em 1600 × 900 numa janela maior: o resto da tela era uma faixa escura, com os menus nos cantos da janela inteira. (2) Da calçada do sul, olhando para a rua, não havia nada em volta: só uma pista que acabava no céu, com o caminhão no meio do nada e um "paredão" claro no horizonte.
- **Como reproduzir**: (1) abrir a janela do Electron em 1600 × 900 e aumentá-la **enquanto o jogo ainda carrega** (a janela abre, o dono maximiza). (2) Ir à calçada do sul (z perto de 20) e olhar para a rua; ou, na rua, olhar para leste e para oeste.
- **Causa**: (1) o jogo só ouvia o evento `resize` da janela depois de terminar de montar a cena. Quem redimensiona durante o carregamento nunca mais recebe o evento, e a imagem fica no tamanho em que foi criada. (2) `art/layout.py` só punha fileiras de prédios no norte, no oeste e no leste, e as laterais acabavam antes do fim da rua. Do lado sul da rua e nas duas pontas não havia nada.
- **Solução**: (1) `render/scene.ts` e `render/adaptive-resolution.ts` trocaram o evento da janela por um `ResizeObserver` no elemento do jogo, que avisa já ao começar a observar e depois de cada mudança. (2) `art/layout.py`: as fileiras do oeste e do leste passam de 13 para 15 módulos, para cobrir a rua toda, e há uma fileira nova ao sul da rua, virada para o norte. `plaza-base.json` foi gerado de novo (519 peças, antes eram 459 aproximadamente). O mapa de letras e as colisões não mudaram, só os prédios do fundo.
- **Verificação**: (1) No Electron 45 do Windows, com a janela aumentada durante o carregamento: **antes** da correção `1919x1007 canvas 1600x900`, **depois** `1919x1007 canvas 1919x1007`. Também conferido aumentando depois de carregado e maximizando: a imagem acompanha. (2) No Chrome do Windows com a RX 7600: capturas olhando a rua para o leste e para o sul mostram prédios nos dois lados e no fundo, sem horizonte vazio; zero erros no console. `make check` e `make models` passam. **Não medi** o custo em quadros dos prédios novos: as capturas mostraram 60 fps, 11 a 22 chamadas de desenho e 93 a 123 mil triângulos nessas vistas.
- **Pendente**: o dono precisa abrir de novo (`make dev`) e confirmar a tela inteira e o cenário. O resto do que há além dos prédios (céu) não foi mexido. O chão fora da praça não existe: não dá para chegar lá andando, mas aparece se alguém olhar por cima de um prédio de uma vista alta.
- **Arquivos**: `src/render/scene.ts`, `src/render/adaptive-resolution.ts`, `art/layout.py`, `src/config/layouts/plaza-base.json`
- **Commits**: ver `git log` ("fix: imagem acompanha a janela e prédios fecham a rua")

### ✅ Melhoria 9 — Importa ambiente, sons e ícones 3D novos (só guardar)

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: três pacotes novos de arquivos (`ambiente-novo.zip`, `sons-novos.zip`, `icones-3d.zip`) precisavam entrar no projeto, organizados, sem mexer em código.
- **Solução**: extraídos em pastas separadas, fora do projeto, e copiados sem sobrescrever (nenhum arquivo colidiu). Ficaram em: `public/audio/ambiente-novo/` (8 contínuos em OGG e 13 sons de vez em quando em WAV, mais o `LEIA.md`), `public/audio/sfx-novos/` (127 WAV em 11 grupos, mais o `LEIA.md`), `public/icons/3d/` (120 WebP de 256 × 256 em 7 pastas, mais o `LEIA.md`), e em `art/`: `icons_3d.py`, `icons_3d.json`, `icons_finish.py` e `upgrade_models.py` (geram os ícones a partir dos modelos). Os três `PROMPT.md` que vieram dentro dos zips foram para `docs/importados/`, porque são pedidos para uma sessão de código futura e **não foram executados**. **Nenhum código mudou** e nenhum arquivo foi registrado em `config/sounds.ts` nem em outro lugar: o jogo ainda não usa nada disto.
- **Verificação**: as contagens batem com os `LEIA.md` (120 ícones: 6 upgrades, 10 tools, 8 areas, 24 rares, 24 rares-locked, 37 trash, 11 big; 127 sons; 8 + 13 de ambiente). Nenhum arquivo foi aberto, ouvido ou visto. Não rodei `make check` nem `make audio`: não houve mudança de código, e o `make audio` só confere os sons cadastrados.
- **Pendente (de propósito)**: (1) tudo em `public/` entra na versão final do jogo (`make build`): são 17 MB a mais (4,6 de ambiente, 11 de sons, 1,4 de ícones) até serem usados ou movidos. O limite de 25 MB do `make audio` conta só os sons cadastrados, então ainda não pesa lá. (2) Os `PROMPT.md` mandam apagar as pastas `ambiente-novo/` e `sfx-novos/` depois de mover os arquivos e copiar as licenças para `public/audio/LICENSES.md`. A licença dos sons (ElevenLabs Sound Effects, plano pago Starter, 23/12/2026) ainda **não** foi copiada para o `LICENSES.md`. (3) O `PROMPT.md` do ambiente depende do tópico 52 (área limpa) e o dos ícones cita os tópicos 54 e 55 do `ROADMAP.md`: se estes já estiverem feitos, a ordem do pedido muda. (4) Os zips foram apagados da raiz depois do commit.
- **Arquivos**: `public/audio/ambiente-novo/`, `public/audio/sfx-novos/`, `public/icons/3d/`, `art/icons_3d.py`, `art/icons_3d.json`, `art/icons_finish.py`, `art/upgrade_models.py`, `docs/importados/`
- **Commits**: ver `git log` ("feat: importa ambiente, sons e ícones 3D novos")

### ✅ Melhoria 10 — Importa o lote 4 (roadmap 61–80) e corrige o script de progresso

- **Status**: Concluído
- **Data**: 23 de dezembro de 2026
- **Problema**: o dono mandou o `lote-4.zip`: um roadmap novo (tópicos 61 a 80), um protótipo visual jogável e 3 modelos que faltavam no kit. O `PROMPT.md` do zip pede para organizar tudo e parar antes do tópico 61.
- **Solução**: o `ROADMAP.md` do lote 3 foi para `docs/roadmaps/lote-3.md` e o `ROADMAP-LOTE-4.md` virou o `ROADMAP.md`. O protótipo está em `art/prototipo/` (fora do build, do Biome e do `tsconfig`: `art` já era ignorado e `tsconfig.json` só olha `src`). Os 3 montes (`piles/mud`, `tires`, `metal`, normal e leve) foram para `public/models/piles/` e `public/models-light/piles/`, sem cadastro. O `PROMPT.md` do zip está em `docs/importados/lote-4-PROMPT.md`. O tópico 53 foi registrado como concluído com a decisão **"muda"** (em `PROGRESSO_ROADMAP_3.md`, no índice e no checklist de `docs/roadmaps/lote-3.md`). `PROGRESSO_ROADMAP_4.md` foi criado pelo script. No roadmap novo só corrigi 3 nomes: as referências genéricas "o `PROMPT.md` de ícones/sons/ambiente" agora apontam para `docs/importados/icones-3d-PROMPT.md`, `sons-novos-PROMPT.md` e `ambiente-novo-PROMPT.md`.
- **Causa do erro do script**: `docs/progresso/update_roadmap.py` lia como tópico **qualquer** linha de tabela que começasse com número, em qualquer parte do roadmap. A tabela "Pendências do lote 3" do roadmap novo (linhas 48, 53, 57, 58, 59 e 60) trocou título e status desses seis tópicos no índice e em `PROGRESSO_ROADMAP_3.md`. Desfeito, e o script agora só lê a tabela da seção "Índice".
- **Verificação**: `make check` passa. `make progresso` e `make progresso-check` passam, e a única mudança de status no índice é a do tópico 53. Todos os arquivos citados em "Modificar" existem; os que pareciam faltar são nomes abreviados (`input-manager.ts` está em `src/input/`, `layers.ts` em `src/config/`, `plaza-base.json` em `src/config/layouts/`) ou arquivos que o próprio tópico cria (`config/look.ts` no 63, `scripts/fotos.ts` no 61). **Não abri o jogo nem o protótipo**: só li o roadmap, o `LEIA.md` e olhei 2 das 6 fotos.
- **Pendente**: (1) `make models` falha (213 arquivos contra 210 esperados) até o tópico 67 cadastrar os 3 montes. (2) O protótipo usa three.js 0.186.1 e o jogo usa `^0.188.0`: nomes e efeitos precisam de conferência (diz o próprio `LEIA.md`). (3) O dono ainda não preencheu a linha "Decisão" de `teste-praca-aberta.md`; o 61 a preenche. (4) O `lote-4.zip` continua solto na raiz, fora do git.
- **Arquivos**: `ROADMAP.md`, `docs/roadmaps/lote-3.md`, `art/prototipo/`, `public/models/piles/`, `public/models-light/piles/`, `docs/importados/lote-4-PROMPT.md`, `docs/progresso/` (índice, páginas 3 e 4), `docs/progresso/update_roadmap.py`
- **Commits**: ver `git log` ("docs: importa o lote 4 e abre o roadmap 61–80")

### ✅ Melhoria 11 — make dev no Linux com o Node antigo no terminal

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: no Linux, `make dev` parava com `ERR_UNKNOWN_FILE_EXTENSION` no terminal com Node 18.
- **Como reproduzir**: rodar `make dev` com o Node 18 no `PATH`.
- **Causa**: os scripts são `.ts` e precisam do Node 22.18 ou mais novo.
- **Solução**: o `Makefile` usa o Node mais novo do nvm quando o do terminal é antigo. Também rodei `npm ci` (o Electron não estava instalado nesta máquina). Verificação: `make dev` com o Node 18 abriu a janela do jogo no Electron; `make doctor` passa. Pendente: a RTX 3050 desta máquina está com o driver `nouveau` e o jogo usa a placa Intel (instalar o driver da NVIDIA é com o dono).
- **Arquivos**: `Makefile`
- **Commits**: ver `git log` ("fix: make usa o Node do nvm quando o do terminal é antigo")

---

### ✅ Melhoria 12 — Níveis Baixo e Mínimo travavam no carregamento

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: nos níveis Baixo e Mínimo o jogo ficava em "Carregando a praça…" para sempre.
- **Como reproduzir**: salvar o nível Baixo ou Mínimo e recarregar.
- **Causa**: desde o tópico 65, a água sem reflexo passava `null` como matriz ao shader, e o three quebra ao enviar (`TypeError ... reading 'elements'`).
- **Solução**: sem reflexo, a água recebe uma matriz vazia (`new Matrix4()`). Verificação: `make check` passa; no Chrome sem janela, com a Intel (Raptor Lake), sem erro na página: Alto 9 fps, Baixo 29 fps, Mínimo 54 fps (médias de 15 s no ponto de partida).
- **Arquivos**: `src/render/water-view.ts`
- **Commits**: ver `git log` ("fix: níveis Baixo e Mínimo voltam a abrir e o jogo fica mais leve")

---

### ✅ Melhoria 13 — Mais quadros sem mudar a imagem: ruído, céu e suavização

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: o jogo trava numa placa de vídeo integrada (Intel Raptor Lake) no nível Alto. O dono pediu mais desempenho sem diminuir a qualidade, e sem mexer em drivers.
- **Como reproduzir**: `make dev` numa máquina que usa a Intel; o medidor mostra cerca de 10 quadros no Alto.
- **Causa**: medindo por partes: o céu calculava as nuvens na tela inteira antes de a cidade cobri-la; céu, água e piso recalculavam o mesmo ruído dezenas de vezes por pixel; e os passos de acabamento eram suavizados à toa.
- **Solução**: o ruído vira uma textura de 256×256 gerada uma vez, com os mesmos valores (`render/noise.ts`); o céu é desenhado por último entre os sólidos; só o alvo da cena tem 4 amostras. Verificação: `make check` passa; Chrome sem janela, Alto em 1632×844, ponto de partida: 8,9 para 11,4 quadros, 0 erros, fotos de antes e depois comparadas sem diferença visível. No Electron (1600×900, 12 s andando): Alto 17,8, Médio 17,9, Baixo 43,6, Mínimo 48,8 quadros, 0 erros. Pendente: o Alto continua longe de 60 nesta placa; medir em outra máquina.
- **Arquivos**: `src/render/noise.ts`, `sky.ts`, `water-view.ts`, `surface-material.ts`, `post.ts`
- **Commits**: ver `git log` ("fix: níveis Baixo e Mínimo voltam a abrir e o jogo fica mais leve")

---

### ✅ Melhoria 14 — Alto e Médio um pouco mais leves, sem mexer na nitidez

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: o Alto continuava travando na placa integrada. O dono pediu para baixar um pouco a qualidade dele, sem serrilhado, borrão ou feiura.
- **Como reproduzir**: `make dev` numa máquina que usa a Intel, nível Alto.
- **Causa**: o material físico, o brilho em volta das luzes (que obrigava uma segunda resolução das bordas) e os modelos normais até 40 m custavam muito por quadro.
- **Solução**: Alto e Médio usam o material difuso (Lambert), mantendo piso em placas, reboco, janelas, folhagem e molhado; sem o brilho; modelo normal até 22 m no Alto (antes 40) e 18 m no Médio (antes 25). Resolução, bordas (4 amostras), reflexo e sombras não mudaram. Testei SMAA no lugar das 4 amostras e descartei por serrilhar os prédios. O que muda na tela: cores um pouco mais fortes, sombras mais escuras, sem o brilho suave. Verificação: `make check` passa; fotos comparadas; no Electron (1600×900, 12 s andando), Alto de 17,8 para 38,5 e 39,8 quadros, 0 erros; Médio 32,3, Baixo 57,5, Mínimo 59,2 (uma medição cada; a primeira do Alto nesta rodada não valeu, a janela não estava sendo exibida). Pendente: o dono olhar e aprovar o visual; 60 quadros no Alto não foi atingido.
- **Arquivos**: `src/config/quality.ts`, `src/config/look.ts`, `src/render/surface-material.ts`
- **Commits**: ver `git log` ("fix: níveis Baixo e Mínimo voltam a abrir e o jogo fica mais leve")

---

### ✅ Melhoria 15 — Reforma leve, passo 1: medições e luz gravada

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: o dono mandou o `reforma-leve.zip`: um protótipo de desenho mais leve e um roteiro em passos (`docs/importados/reforma-leve-PROMPT.md`).
- **Como reproduzir**: `make dev` numa máquina com vídeo integrado.
- **Causa**: a luz, o reflexo e o acabamento são refeitos a cada quadro.
- **Solução**: tag `antes-da-reforma`; protótipo em `art/prototipo-leve/` (sem os 18 MB gerados); medições do jogo e do protótipo no relatório `reforma-leve.md`; `art/bake_light.py` e `make luz`, com as bibliotecas num ambiente isolado em `art/light/.venv`; metas e tabela de níveis dos tópicos 63 a 66 trocadas no `ROADMAP.md`. Verificação: protótipo a 58,6–59,5 quadros andando (1% piores 30–40); `make luz` grava 1,1 MB; vértices de 250 modelos conferem; `make check` passa. Pendente: passos 2 a 5, só depois do "ok" do dono.
- **Arquivos**: `art/bake_light.py`, `art/requirements-light.txt`, `Makefile`, `public/baked/`, `ROADMAP.md`, `.gitignore`, `art/prototipo-leve/`
- **Commits**: ver `git log` ("feat: luz da praça gravada com make luz")

---

### ✅ Melhoria 16 — Reforma leve, passo 2: material leve no cenário e no lixo

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: o passo 2 da reforma (`art/prototipo-leve/REFORMA.md`): trocar o material do cenário e do lixo pelo leve.
- **Como reproduzir**: `make dev` numa máquina com vídeo integrado.
- **Causa**: o material anterior fazia a luz por pixel e calculava o ruído do detalhe ali.
- **Solução**: material próprio com a conta de cor no vértice, sombra de contato gravada e detalhe numa imagem de 512 feita na abertura; segue o sol e o ambiente dos 4 momentos do clima. Verificação: `make check` e `make build` passam; os 4 níveis desenham sem erro de shader; Alto 18,8 → 20,0 quadros e Baixo 41,9 → 42,4, dentro da variação entre rodadas. Pendente: o dono aprovar o visual; uma queda do processo gráfico sem causa conhecida (ver `relatorios/reforma-leve.md`); raros e prateleira não foram abertos na tela.
- **Arquivos**: `src/render/{surface-material,light-shader,detail-texture,baked-light,model-loader,layout-view,palette}.ts`, `src/config/look.ts`, `CLAUDE.md`
- **Commits**: ver `git log` ("feat: material leve no cenário e no lixo")

---

### ✅ Melhoria 17 — Reforma leve, passo 3: céu, água e sombra

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: o passo 3 da reforma: céu calculado por pixel, reflexo da praça toda a cada quadro e passadas de tela inteira.
- **Como reproduzir**: `make dev` numa máquina com vídeo integrado.
- **Causa**: a praça e a tela eram desenhadas várias vezes por imagem.
- **Solução**: tom e cor no material; suavização nativa em todos os níveis (saem composição e FXAA); céu numa imagem refeita quando o clima muda; reflexo de 640 px a cada 2 quadros, sem lixo solto nem sujeira; sombra com uma leitura; a vinheta saiu. Verificação: `make check` e `make build` passam; Alto parado de 21,0 para 26,5 quadros; sem serrilhado novo nas fotos. Pendente: o dono aprovar o visual; não foram vistos na tela o redemoinho do final, a troca de momento do clima, os raros e a água do Baixo.
- **Arquivos**: `src/render/{tone,sky,sky-image,water-view,water-reflection,light-shader,skyline,detail-texture,surface-material,renderer,scene,instance-pool,targets-view}.ts`, `src/config/{look,quality,draw-distance}.ts`; `src/render/post.ts` apagado
- **Commits**: ver `git log` ("feat: céu, água e sombra leves")

---

### ✅ Melhoria 18 — Importa os 58 modelos do lote 8 (só cadastrar)

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: chegaram 58 modelos (17 ferramentas, 24 lixos e 17 montes), nas duas pastas, com `art/gari_tools.py`, `art/gari_trash.py` e as instruções em `docs/importados/modelos-lote-8.md`.
- **Como reproduzir**: `make models` acusava 278 modelos contra 220 esperados.
- **Causa**: os modelos não estavam cadastrados.
- **Solução**: grupo `lote8` em `config/models.ts` e contagem 278 em `scripts/check-models.ts`. Nada foi carregado pelo jogo: o `crowbar` fica só cadastrado, e as ferramentas 2 e 3, o machado e a marreta entram nos tópicos 153 e 155. Só `art/make_light.py` foi sobrescrito (pelo do zip). `make check` e `make models` passam.
- **Arquivos**: `src/config/models.ts`, `scripts/check-models.ts`, `public/models*/{tools,trash,piles}/`, `public/icons/3d/`, `art/`, `docs/importados/`
- **Commits**: ver `git log` ("feat: cadastra os 58 modelos do lote 8")

---

### ✅ Melhoria 19 — Documento dos modelos 3D refeito e gerado por script

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: `docs/modelos-3d.md` tinha 210 modelos e não dizia nada da pasta `models-light`, do que o jogo carrega nem se as duas versões são usadas direito.
- **Como reproduzir**: abrir o documento antigo (23/12) e comparar com as 278 pastas de hoje.
- **Causa**: o documento era escrito à mão e não acompanhou o lote 8.
- **Solução**: `scripts/models-doc.ts` (rodar com `npx vite-node scripts/models-doc.ts`) lê as duas pastas, o registro, as listas de carga (`render/layer-assets.ts`, `app/main.ts`) e uma busca de texto em `src/`, e gera a tabela de todos os modelos (arquivo normal e leve, registro, carga de cada versão, uso no código, papel e achado) mais a revisão. Achados principais: 278 em cada pasta, nenhum sem registro nem sem uma das versões; 116 modelos só guardados (58 do lote 8 e 58 antigos); 54 modelos do mapa têm a versão normal carregada mas o mapa desenha só a leve (talvez memória à toa; precisa conferir antes de tirar da carga).
- **Arquivos**: `docs/modelos-3d.md`, `scripts/models-doc.ts`
- **Commits**: ver `git log` ("docs: modelos 3D com as duas pastas, carga e revisão")

---

### ✅ Melhoria 20 — Mapa da praça deixa de carregar a versão normal

- **Status**: Concluído
- **Data**: 24 de dezembro de 2026
- **Problema**: a abertura carregava a versão normal das 54 peças do mapa (kit e enfeites), mas `render/layout-view.ts` desenha só a leve. A normal era baixada, lida e guardada sem nunca entrar na cena (cerca de 6 MB em disco).
- **Como reproduzir**: `docs/modelos-3d.md` (M19) lista as 54 peças com o achado "normal carregada sem ser desenhada".
- **Causa**: `app/main.ts` punha `getPlazaModels()` na lista da pasta normal e na da pasta leve.
- **Solução**: `getPlazaModels()` saiu da lista normal e ficou só na leve. As peças que os alvos pedem na normal (ralo, `drain-small`) continuam, porque entram por `getTargetModels()`. O gerador do documento passou a refletir isso.
- **Verificação**: `make check` passa. Jogo aberto no Chrome com a RX 7600: 60 fps, 201 chamadas de desenho, 0 erros no console, praça igual (prédios, piso, rua, caçamba). Antes da mudança deu 199 chamadas; a diferença é só o sorteio do lixo. Fotos em `docs/progresso/fotos/m20/`.
- **Pendente**: não medi memória nem tempo de carregamento; só conferi o resultado na tela. Não testei os 3 níveis de qualidade nem o Electron.
- **Arquivos**: `src/app/main.ts`, `scripts/models-doc.ts`, `docs/modelos-3d.md`

---
