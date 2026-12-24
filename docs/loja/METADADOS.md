# Nome, textos e imagens da marca

Fonte única. Mudou aqui, muda no jogo.

## Nome

| Onde | Valor |
|---|---|
| Nome do jogo | Simulador de Gari |
| Inglês (sugestão, sem aprovação) | Street Janitor Simulator |
| Espanhol (sugestão, sem aprovação) | Simulador de Barrendero |
| `name` no `package.json` | `simulador-de-gari` |
| `productName` no `package.json` | `Simulador de Gari` |
| `appId` (só no pacote final) | `com.[ESTUDIO].simuladordegari` |

**Aviso:** existe um "Gari Simulator", jogo 2D pequeno, no itch.io. Falta consultar o INPI antes de abrir a página da Steam.

## Página e janela

| Campo | Valor |
|---|---|
| Título | Simulador de Gari |
| Descrição | Você é o gari. Uma praça alagada, lodo por todo lado e um rodo. |
| Idioma | `pt-BR` |
| Cor do tema | `#17479E` |
| Cor de fundo ao abrir | `#3B2413` |

```html
<title>Simulador de Gari</title>
<meta name="description" content="Você é o gari. Uma praça alagada, lodo por todo lado e um rodo." />
<meta name="theme-color" content="#17479E" />
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="pt_BR" />
<meta property="og:title" content="Simulador de Gari" />
<meta property="og:description" content="Você é o gari. Uma praça alagada, lodo por todo lado e um rodo." />
<meta property="og:image" content="/compartilhar.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
```

`og:image` precisa do endereço completo (`https://...`) quando o jogo tiver um site. Sem site, fica assim.

## Loja

**Frase:** Segure, ande e limpe a praça inteira.

**Descrição curta (português):** Você é o gari, e a praça está alagada, coberta de lodo e com 10.000 lixos. Comece com uma escovinha, termine com uma máquina gigante. Limpe andando, derrube montes, abra os ralos e veja a água baixar.

**Descrição curta (inglês):** You are the street janitor, and the plaza is flooded, buried in sludge and 10,000 pieces of trash. Start with a tiny brush, end with a giant machine. Clean as you walk, topple piles, open the drains and watch the water go down.

**Marcadores:** Simulação, Casual, Relaxante, Indie, 3D, Primeira pessoa, Um jogador, Satisfatório, Progressão.

**Uso de IA (a Steam pergunta):** Partes do código, dos modelos, da arte e dos sons foram criadas com ajuda de inteligência artificial e revisadas por uma pessoa. *O dono confirma se a frase é verdade antes de enviar.*

## Imagens

| Arquivo em `docs/loja/imagens/` | Uso |
|---|---|
| `cabecalho-920x430.png` | cabeçalho da página |
| `pequena-462x174.png` | listas e busca |
| `principal-1232x706.png` | destaque |
| `vertical-748x896.png` | promoções |
| `biblioteca-600x900.png` | biblioteca |
| `heroi-3840x1240.png` | faixa da biblioteca, sem logo |
| `logo-biblioteca.png` | logo transparente, 720 px de altura |
| `icone-comunidade-184.jpg` | ícone da comunidade |
| `link-1200x630.png` | link compartilhado |

Capa só leva arte e logo, sem preço, nota nem frase. Os tamanhos foram conferidos em 24/12/2026, menos o do ícone da comunidade. Confira todos na página da Steam antes de enviar.

## Falta o dono preencher

`[SEU NOME]`, `[NOME DO ESTÚDIO]` e `[ESTUDIO]` (sem espaço nem acento).
