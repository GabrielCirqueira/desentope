# Design do Simulador de Gari

Tudo o que o dono aprovou, exportado para consulta. **Nada desta pasta vai para o jogo**: o que vai já está em `public/`, `desktop/icons/` e `css/`.

| Pasta | O que é |
|---|---|
| `fotos/` | Foto de cada tela em 1600 × 900. É o que o jogo tem de parecer |
| `telas/` | As mesmas telas em HTML. Abra no navegador: funcionam, com clique, abas e arrasto |
| `css/tokens.css` | Fontes, cores e a escala `--u` |
| `css/pecas.css` | As peças prontas: placa, barra, contador, mochila, melhorias, faixa, seta |
| `css/exemplo.html` | As peças montadas. Copie a estrutura daqui. `?estado=monte`, `cheia` ou `area` |
| `TEXTOS.md` | Todo texto de cada tela |

## Como ler uma tela

- As medidas estão no `style` de cada elemento, em pixels, numa tela de 1600 × 900.
- No jogo, cada pixel do design vira `calc(N * var(--u))`.
- `{{ nome }}` é um valor que muda. A conta está na classe no fim do arquivo.
- `motor.js` só faz essas telas abrirem sozinhas. **Não copie para o jogo.**
- `?1x` no endereço mostra em tamanho real, sem ajustar à janela.

## Telas

| Arquivo | Quando aparece |
|---|---|
| `Carregando` | ao abrir o jogo |
| `Abertura` | logo depois de carregar |
| `Main` | menu com partida salva |
| `MenuPrimeira` | menu sem partida salva |
| `NovaFaxina` | confirmar que vai perder a partida |
| `Clique` | só se o navegador soltar o mouse |
| `Jogo` | jogando. Segure o clique, use 1 a 4 e E |
| `HudInicio` | primeiros segundos |
| `HudMonte`, `HudGrande`, `HudRalo` | puxar, arrancar, abrir |
| `HudCheia`, `HudVenda` | mochila cheia, vendendo |
| `HudCartoes` | melhorias com E, em qualquer lugar |
| `Melhorias` | melhorias na banca |
| `HudRaro`, `HudArea` | achados e área limpa |
| `Pausa`, `Progresso`, `Ajuda`, `Opcoes`, `Creditos`, `Final`, `Avisos` | as telas com esses nomes |
| `HudMapa`, `HudPecas`, `HudTextos` | lugar de cada coisa, estados das peças e o que muda nos textos |
| `Logo`, `Pecas` | marca, cores e letras |
| `Capa...`, `Compartilhar`, `Heroi`, `Textos` | loja |
