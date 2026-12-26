# Instalar
Do zero até o jogo aberto na tela.

## O que precisa
- **Node.js 22.18 ou mais novo**, de [nodejs.org](https://nodejs.org).
- **Python 3**, para as conferências.
- **Git** e o comando `make`. No Linux e no Mac costumam já vir.

No Windows, use o WSL: as ferramentas do projeto foram feitas para ele.

## Passo a passo
1. Baixe o projeto com `git clone` e entre na pasta.
2. Instale:

```bash
make setup
```

3. Veja se está tudo certo:

```bash
make doctor
```

4. Abra o jogo:

```bash
make dev
```

Uma janela abre com o jogo. Cada arquivo salvo atualiza sozinho. Prefere o navegador? `make dev-navegador`, e abra o endereço que aparecer.

## Primeiros minutos
- **F8** abre partidas prontas: começo, praça na metade, feira e parque. Não mexem na sua.
- `?dinheiro=9000&limpo=50` no fim do endereço começa rico e com metade limpa.

## Se der errado
| O que aparece | O que fazer |
|---|---|
| versão do Node | `make doctor` diz qual falta |
| a janela não abre no WSL | use `make dev-navegador` |
| "porta em uso" | outro jogo está aberto; feche-o, ou escreva `10` num arquivo `.local/porta` |
| falta um pacote | rode `make setup` de novo |

Só quem vai mudar modelos 3D precisa do Blender: veja `art/README.md`.

Agora faça [a sua primeira mudança](primeira-mudanca.md).
