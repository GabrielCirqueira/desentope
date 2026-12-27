# Atalhos do projeto. Rode "make" para ver a lista.
.DEFAULT_GOAL := help
SHELL := /bin/bash

# O projeto precisa do Node 22.18 ou mais novo (scripts em .ts). Se o do terminal for
# antigo, usa o mais novo instalado pelo nvm.
NODE_OK := $(shell node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.stdout.write(a>22||(a===22&&b>=18)?"1":"")' 2>/dev/null)
ifeq ($(NODE_OK),)
NVM_NODE := $(shell ls -d $(HOME)/.nvm/versions/node/v2[2-9]* 2>/dev/null | sort -V | tail -1)
ifneq ($(NVM_NODE),)
export PATH := $(NVM_NODE)/bin:$(PATH)
endif
endif

PYTHON ?= python3
# O Blender (bpy) 5.3 só instala no Python 3.13.
PYTHON_ART ?= python3.13
ART_ENV := art/.venv
ART_PY := $(ART_ENV)/bin/python
GERADORES := art/geradores
# Os geradores se importam pelo nome, de uma pasta para a outra.
art art-one art-light art-preview luz: export PYTHONPATH := $(GERADORES)/comum:$(GERADORES)/modelos:$(GERADORES)/icones:$(GERADORES)/sons:$(GERADORES)/mapas
ART_GROUPS := trash tools layers scenery plaza stations rares

.PHONY: comparar tamanhos fotos-ui capas help setup doctor dev dev-navegador dev-rede build preview check types lint fix format \
	models audio balance fotos momentos medir size outdated clean clean-all progresso progresso-check melhoria proximo \
	art-setup art art-one art-light art-preview luz

##@ Começar

help: ## Mostra esta lista
	@awk 'BEGIN {FS = ":.*## "} /^##@/ {printf "\n\033[1m%s\033[0m\n", substr($$0, 5)} /^[a-z-]+:.*## / {printf "  \033[36m%-17s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo

setup: ## Instala as dependências
	npm install

doctor: ## Confere se o computador tem o que o projeto precisa
	@node -e 'const [a,b]=process.versions.node.split(".").map(Number); const ok=a>22||(a===22&&b>=18); console.log((ok?"ok    ":"FALTA ")+"Node "+process.versions.node+" (precisa de 22.18 ou mais novo)"); process.exit(ok?0:1)'
	@command -v $(PYTHON) >/dev/null && echo "ok    $$($(PYTHON) --version) (registro de progresso)" || echo "FALTA Python 3 (registro de progresso)"
	@test -d node_modules && echo "ok    dependências instaladas" || echo "FALTA dependências: rode make setup"
	@test -x $(ART_PY) && echo "ok    ambiente de arte" || echo "opcional: ambiente de arte, só para mudar modelos (make art-setup)"

##@ Desenvolver

dev: ## Abre o jogo numa janela própria (Electron), recarregando a cada mudança
	npm run dev:janela

dev-navegador: ## Abre o jogo no navegador, recarregando a cada mudança
	npm run dev -- --open

dev-rede: ## Igual ao dev, mas acessível pelo celular na mesma rede
	npm run dev:rede

build: ## Gera a versão final em dist/
	npm run build

preview: build ## Gera e abre a versão final
	npm run preview -- --open

##@ Conferir

check: ## Tipos e Biome: rode antes de todo commit
	npm run check

types: ## Só os tipos do TypeScript
	npm run types

lint: ## Só o Biome, sem alterar nada
	npm run lint

fix: ## Formata e corrige o que o Biome consegue
	npm run fix

format: ## Só formata
	npm run format

models: ## Confere triângulos, paleta e quantidade de modelos
	npm run models:check

size: build ## Mostra o tamanho da versão final
	@du -sh dist && du -h --max-depth=2 dist | sort -rh | head -12

audio: ## Confere os sons
	npm run audio:check

balance: ## Joga a partida inteira no robô e mostra o ritmo
	npm run balance

medir: ## Mede quadros andando 30 s em cada nível (make medir T=rótulo), sem abrir janela
	node scripts/medir/quadros.ts "$(T)"

fotos: ## Tira 8 fotos fixas da praça em docs/historico/progresso/fotos/T (make fotos T=61); o jogo precisa estar aberto
	node scripts/fotos/fotos-fixas.ts $(T)

comparar: ## tela do jogo ao lado da do design [T=HudMonte O=121]
	node scripts/fotos/comparar-com-o-design.ts

fotos-ui: ## Fotos do menu, da ajuda e das capas, da praça de verdade (SO=menu)
	SO=$(SO) node scripts/fotos/fotos-das-telas.ts

capas: ## Capas da loja em docs/loja/imagens
	node scripts/fotos/capas.ts

tamanhos: ## Procura corte e sobreposição nos tamanhos (T=telas FOTOS=1)
	node scripts/conferir/tamanhos-de-tela.ts

momentos: ## Fotografa os momentos do jogo sem abrir janela (make momentos T=101 SO=monte)
	SO=$(SO) node scripts/fotos/momentos.ts $(T)

##@ Registro

proximo: ## Mostra o próximo tópico do roadmap
	@grep -m1 -E '^- \[ \] \*\*' docs/historico/roadmaps/ROADMAP.md || echo "Lote completo."

progresso: ## Sincroniza docs/historico/progresso com o checklist do ROADMAP.md
	@$(PYTHON) docs/historico/progresso/update_roadmap.py

progresso-check: ## Aponta tópico ou melhoria concluída sem registro
	@$(PYTHON) docs/historico/progresso/update_roadmap.py --check

melhoria: export MELHORIA_TITULO = $(T)
melhoria: ## Abre a próxima melhoria: make melhoria T="Som da pá estourando"
	@$(PYTHON) docs/historico/progresso/update_roadmap.py --melhoria "$$MELHORIA_TITULO"

##@ Arte 3D

LIGHT_PY := art/light/.venv/bin/python

$(LIGHT_PY):
	python3 -m venv art/light/.venv
	$(LIGHT_PY) -m pip install -q -r art/requirements-light.txt

pacote-linux: ## Monta o jogo para instalar no Linux, em dist-linux/
	npm run build
	node scripts/montar/pacote-linux.ts

luz: $(LIGHT_PY) ## Grava a luz parada em public/baked: praça, ou R=market e R=park (refazer quando o mapa mudar)
	$(LIGHT_PY) art/geradores/luz/bake_light.py $(R)

art-setup: ## Instala o Blender para Python, só para quem vai mudar modelos
	@if command -v uv >/dev/null; then uv venv --python 3.13 $(ART_ENV) && uv pip install --python $(ART_PY) -r art/requirements.txt; \
	else $(PYTHON_ART) -m venv $(ART_ENV) && $(ART_PY) -m pip install -r art/requirements.txt; fi

art: ## Gera de novo todos os modelos de public/models
	@for g in $(ART_GROUPS); do echo "== $$g"; $(ART_PY) $(GERADORES)/modelos/$$g.py || exit 1; done
	@$(MAKE) --no-print-directory models

art-one: ## Gera um grupo e a imagem dele: make art-one G=trash
	@test -n "$(G)" || { echo "Escolha o grupo: make art-one G=trash  ($(ART_GROUPS))"; exit 1; }
	$(ART_PY) $(GERADORES)/modelos/$(G).py preview

art-light: ## Gera os modelos leves (public/models-light) dos originais: make art-light G=car
	$(ART_PY) art/geradores/modelos/make_light.py $(G)

art-preview: ## Desenha a praça montada: make art-preview M=mid (mid, fp, end ou shelf)
	$(ART_PY) art/geradores/modelos/compose.py $(or $(M),mid)

##@ Manutenção

outdated: ## Lista bibliotecas com versão nova
	-npm outdated

clean: ## Apaga a versão gerada e os caches
	rm -rf dist coverage .vite node_modules/.vite node_modules/.vitest

clean-all: clean ## Apaga também as dependências
	rm -rf node_modules

push:
	git add .
	commit-wizard
	git push