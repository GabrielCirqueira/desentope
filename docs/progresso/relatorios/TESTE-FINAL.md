# Roteiro para jogar (uma página)

Abra com `make dev`. Jogue uns 40 minutos na praça e depois abra a feira e o parque. Foi tudo feito por robô e
por fotos: **ninguém jogou**. As partes que o robô não cumpre estão em "Falta" no fim.

## O que jogar, em ordem
1. **Começo (10 min):** catar solto com as mãos, pegar o Escovão, limpar o lodo, vender com E na caçamba.
2. **Barraca:** comprar o Rastelo, o Pegador e a Pá. Trocar de ferramenta com 1 a 8, X e a rodinha.
3. **Consertar e reabrir:** consertar um banco, reabrir a padaria (segurar E), ver os moradores e um pedido.
4. **Praça limpa:** abrir o bueiro (o jogo continua depois da faixa).
5. **Feira:** abrir o portão a leste ($6.000), pegar o carrinho, montar uma barraca, vender.
6. **Parque:** abrir o portão a oeste, plantar árvores, montar o balanço, o escorregador e a gangorra.
7. **Cidade limpa:** limpar as 3 regiões e ver a faixa final. Tecla M abre o mapa da cidade.

## Perguntas
- Em que minuto você cansou, e do quê?
- Nota de 0 a 10: cada ferramenta (Escovão, Rastelo, Pegador, Pá, Gancho, Mangueira), vender, a barraca,
  consertar, reabrir loja, chamados, carrinho, montar barraca, plantar. ____
- O que você ia tirar? O que queria mais?
- Travou? Onde, e fazendo o quê?

## Falta (o que ninguém viu funcionando)
- Os gestos de rastelo, gancho, pá, mangueira, machado e marreta (lote 8); sentar, balançar e descer o
  escorregador (lote 9 e 193); sons novos; ambiente por região; fogos e troféu do final.
- Preços e tempos da feira e do parque: o robô limpa a feira em 1h05 e o parque em 45 min, bem abaixo do
  que se pretende (4h a 5h as três). Veja `ritmo-lote-10.md`.
- `make balance` falha desde o lote 8; a partida longa do navegador não foi rodada neste lote.
- Parque com as 18 plantas: 494 mil triângulos (meta de 350 mil).

## Decisões que você pode querer trocar
Ver `DECISOES.md`. As principais: o preço do parque é 2 vezes o do material e o da feira 1,5; a feira abre com 4
áreas e $6.000 (cedo demais para a meta); o carrinho não é salvo; o Cidade 100% conta só os consertos.
