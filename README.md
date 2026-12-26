# Simulador de Gari
Uma cidade pequena coberta de lodo e lixo. Você limpa, vende, melhora as ferramentas e vê a vida voltar.

![A praça no jogo](docs/loja/imagens/principal-1232x706.png)

Jogo casual em primeira pessoa, para navegador e computador, com três regiões: a praça, a rua da feira e o parque. Sem tempo limite e sem perder. Feito em TypeScript e Three.js.

## Começar
Precisa do [Node.js](https://nodejs.org) 22.18 ou mais novo e do Python 3.

```bash
make setup   # instala
make dev     # abre o jogo
make check   # confere, antes de todo commit
```

O passo a passo está em [instalar](docs/comecar/instalar.md). Os outros comandos, em [comandos](docs/comecar/comandos.md).

## Onde fica cada coisa
| Pasta | O que tem |
|---|---|
| `src/` | o código do jogo, com um README em cada camada |
| `public/` | o que o jogo carrega pronto: modelos, sons, imagens |
| `testes/` | o robô que joga sozinho |
| `scripts/` | conferências, medidas, fotos e pacotes |
| `art/` | os originais dos modelos e dos ícones |
| `docs/` | a explicação de tudo |

## Por onde ler
1. [Visão geral](docs/arquitetura/visao-geral.md): cinco minutos para entender o projeto.
2. [Sua primeira mudança](docs/comecar/primeira-mudanca.md): mudar um preço e ver no jogo.
3. [Todos os documentos](docs/README.md): um por assunto do jogo.

As regras para mexer no projeto estão no [CLAUDE.md](CLAUDE.md).
