# Design da praça viva e das regiões (lotes 9 e 10)

Mesmas regras do `LEIA.md` e do `LEIA-BARRA.md`. O que está aqui se soma a eles.

| Tela | Mostra | Lote |
|---|---|---|
| `ChamadoFala` | o morador pede algo | 9 |
| `ChamadoAndando` | o cartão da tarefa e a seta do alvo | 9 |
| `Consertar` | segurar E numa peça quebrada | 9 |
| `LojaReaberta` | a faixa da loja aberta | 9 |
| `PracaPecas` | todos os estados, retratos e vantagens | 9 e 10 |
| `RegiaoPortao` | abrir uma região | 10 |
| `Mapa` | o mapa da cidade | 10 |

- `fotos/`: como tem de ficar. `telas/`: o HTML de cada uma. `css/pecas-praca.css`: as peças prontas, com os tokens do lote 7.
- `TEXTOS-PRACA.md`: os textos. `mapas/`: a feira e o parque vistos do alto, já limpos e com tudo montado.
- Retratos prontos em `public/icons/3d/portraits/`. Ícones das lojas em `public/icons/3d/shops/`.

**Regras novas:**
- O cartão de fala nunca cobre quem está falando: se o morador estiver à esquerda, o cartão vai para a direita.
- A faixa da loja fica abaixo do letreiro dela.
- Amarelo continua sendo só "dá para fazer agora". O verde aparece num lugar só: chamado cumprido.
- No lote 9, o `Mapa` mostra só a praça.

Nas fotos, preços, nomes de área e níveis são exemplos. O fundo é uma cena montada, não o jogo.
