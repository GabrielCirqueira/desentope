# Estilos
Como o CSS do jogo se organiza, para uma mudança numa tela não estragar outra.

## A ordem
`src/interface/estilos/estilos.css` é o único arquivo que importa os outros, e a ordem dele vale: com duas regras de mesma força, ganha a de baixo. Estilo novo entra no fim.

| Pasta | O que tem |
|---|---|
| `src/interface/estilos/base/` | cores, letras e as peças usadas em todo lugar |
| `src/interface/estilos/painel/` | o que aparece jogando |
| `src/interface/estilos/telas/` | um arquivo por tela |

## As peças prontas
Antes de escrever estilo, veja se já existe:

| Peça | Classe | Arquivo |
|---|---|---|
| botão grande colorido | `placa` | `src/interface/estilos/base/placa.css` |
| cartão e abas | `quadro` | `src/interface/estilos/base/quadro-e-abas.css` |
| barra que enche | `barra` | `src/interface/estilos/base/barra.css` |
| faixa no alto da tela | `faixa` | `src/interface/estilos/base/faixa-e-setas.css` |
| ícones | | `src/interface/estilos/base/icones.css` |

As cores têm nome em `src/interface/estilos/base/cores-e-letras.css`. Não escreva um código de cor numa tela.

## A medida
Tudo é medido em `--u`, uma unidade que cresce com a janela:

```css
.novidades-cartao {
  width: calc(420 * var(--u));
}
```

No painel, a unidade também segue a opção "Tamanho da interface". Quem escreve em pixels fica do mesmo tamanho para sempre e quebra as duas coisas.

## Os nomes
Classe em português, começando pelo assunto: `pedido-selo`, `barraca-lista`. O estado é uma segunda palavra: `aberta`, `cheia`. As classes nascem no TypeScript, com `criarElemento(pai, 'quadro creditos-cartao')`.

## Cuidados
- Mudou o nome de uma classe? Procure nos `.ts` também. O TypeScript não avisa: o estilo só some.
- Cada arquivo tem no máximo 250 linhas. Passou, divida por parte da tela.
- Movimento precisa respeitar quem pediu menos animação e a opção de reduzir brilhos.
- Confira com `make tamanhos` e olhando a tela. O desenho aprovado está em `art/design/`.
