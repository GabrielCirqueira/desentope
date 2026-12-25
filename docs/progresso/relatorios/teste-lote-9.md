# Teste do lote 9 (24/12/2026)

O que foi **rodado** e o que **não foi**. Nada aqui foi jogado por uma pessoa.

## Rodado

- `make check`: passa (tipos e Biome).
- Fotos da praça na RX 7600 pelo Chrome sem janela, 1920 × 1080, 60 fps, 0 erros no console: `docs/progresso/fotos/lote9-163/`, `lote9-169/` e `lote9-180/` (banco quebrado e trocando, fonte, padaria fechada, com tábuas, com a porta subindo e aberta, a praça com as 8 lojas, Dona Cida e o padeiro).
- `make medir` nos 3 níveis, praça no estado de início: mediana de 4,5 a 5,9 ms por quadro, 1% piores de 7,3 a 9,1 ms (tabela em `desempenho-lote-7.md`).
- Robô de `tests/bot/`: quatro partidas (ver `ritmo-lote-9.md`). Só limpando termina em 2h03; fazendo tudo, em 2h15, 2h07 e 3h08.
- Regras de conserto, loja e pedido pelo `vite-node`: conserto cobrou $15, a padaria $70, a porta abriu em 4,8 s de E, o primeiro pedido saiu aos 400 s.

## Não rodado

- **Partida de 2 horas** e vazamento de memória: não rodei.
- **`make medir` com a praça cheia** (8 lojas, 8 moradores e fonte ligada): só a volta de início.
- **`make comparar`** com as telas do pacote.
- **Fotos de 5 em 5 minutos** durante a partida do robô: o robô roda só na simulação, sem tela.
- **Partidas guardadas** dos lotes 7 e 8: nenhuma foi aberta.
- **Som:** nenhum som novo foi ligado (tópico 176).

## Estado dos tópicos

Concluídos: nenhum (todos terminam em "feito, falta ver" ou "feito em parte"). Os que mais faltam: 165 (usos dos consertos), 166 (pé de cabra na mão), 167, 168, 172 a 174 (sinal e seta), 175 (mapa), 176 (sons e festa), 178 (preços e metas) e 180.

## O que só quem joga pode dizer

Ver `TESTE-FINAL.md`.
