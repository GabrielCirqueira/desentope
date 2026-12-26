# Simulador de Gari

Uma praça alagada, um bueiro gigante entupido e 10.000 lixos para arrancar. Jogo casual 3D em TypeScript e Three.js, para navegador, Steam e Android.

**Situação:** o jogo tem três regiões (praça, feira e parque), com 4 níveis de qualidade. O lote 10 do [ROADMAP.md](docs/historico/roadmaps/ROADMAP.md) (a cidade inteira, tópicos 181–200) está em andamento: quase tudo está feito em parte e falta ser jogado. O que falta de cada tópico está em `docs/historico/progresso/`.

## Começar

Precisa do [Node.js](https://nodejs.org) 22.18 ou mais novo. O registro de progresso usa Python 3.

```bash
make setup     # instala as dependências
make dev       # abre o jogo numa janela própria (Electron); make dev-navegador abre no navegador
make check     # tipos, Biome e testes
```

`make` sozinho lista todos os comandos. Sem `make`, no Windows, use `npm install`, `npm run dev` e `npm run check`.

Primeira vez com Git:

```bash
git init -b main && git add . && git commit -m "chore: base do projeto"
```

## Onde fica cada coisa

| Caminho | O quê |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Regras do projeto, lidas pelo Claude Code em toda sessão |
| [ROADMAP.md](docs/historico/roadmaps/ROADMAP.md) | O que fazer agora (lote 3, tópicos 41–60) |
| [docs/historico/roadmaps/](docs/historico/roadmaps/) | Lotes anteriores (1–20 está no histórico; 21–40 e o plano original do 41–60) |
| [docs/referencia/jogo.md](docs/referencia/jogo.md) | Regras, números e objetivo do jogo |
| [docs/referencia/tecnico.md](docs/referencia/tecnico.md) | Telas, assets, controles e estilo |
| [docs/historico/progresso/](docs/historico/progresso/README.md) | Histórico do que foi feito e como registrar |
| `src/` | Código, com um README em cada pasta |
| `public/models/` | Os 84 modelos 3D |
| [art/](art/README.md) | Scripts que geram os modelos |

## Trabalhar com o Claude Code

Abra o Claude Code nesta pasta e peça um tópico por vez:

> Faça o tópico 41 do ROADMAP.md. Mexa só nos arquivos listados e registre no final.


O jogo agora tem três regiões: a praça, a feira e o parque (veja `docs/referencia/jogo.md`, seção "A cidade inteira").
