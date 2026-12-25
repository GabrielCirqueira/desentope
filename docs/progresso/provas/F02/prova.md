# F02 Rastelo

## O que mudou

- As folhas grudam no rastelo (`src/sim/rake.ts`, campo `rakeLoad`, por área) e só vão para a mochila ao soltar. Limite de 12 no nível 1, mais 2 por nível.
- Folha solta por onde os dentes passam também gruda. O que não cabe na mochila cai no chão, solto.
- Rastelo cheio paga 25% a mais por folha, na hora de soltar.
- A carga entra na partida salva e é conferida ao abrir. Partida antiga, sem o campo, abre igual.
- Desenho em `src/render/rake-heap.ts`: até 24 folhas numa malha só, mais um volume que cresce com a carga, seguindo o rastelo com 0,1 s de atraso.
- As ferramentas foram reposicionadas na mão: o cabo vem do canto e a cabeça aparece no meio da tela. Segurando, o rastelo desce até o chão.
- O robô solta o rastelo quando ele enche ou quando já tem o que a mochila aguenta.

## O que vi

Seis fotos na mesma partida, com rastelo no nível 2 (limite 14):

1. `1-cravar`: anel começando, "3 juntas", três folhas nos dentes e a mochila em 0.
2. `2-juntar`: a pessoa recuou, "6 juntas", o montinho cresceu junto ao rastelo.
3. `3-cheio`: anel completo, "14 juntas: solte!", monte de folhas em volta dos dentes.
4. `4-soltar`: o volume sumiu, as folhas começam a subir, mochila em 14 e "+$4".
5. `5-voando`: folhas espalhadas pelo ar, a caminho da mochila.
6. `6-mochila`: chão limpo na frente do rastelo, 14 de 43 na mochila, $4 no bolso. O monte caiu de 24 para 10 folhas.

Conferido também pelas regras, fora da tela: 12 folhas levam 2,63 s parado e 1,38 s recuando (os dois tempos incluem firmar a mira). Partida salva com 12 no rastelo abre com 12 e elas entram na mochila. As 10 folhas soltas da área grudaram ao passar. Com a mochila cheia, as 10 que tinham lugar caíram no chão e 2 ficaram no rastelo.

O som de folha ao soltar está ligado ao acontecimento; foi conferido no código, porque o palco não grava áudio.

Robô, semente 1: só limpar 2h02m36 (antes 2h02m57) e tudo 2h15m48 (antes 2h15m57).

O robô passou 92 folhas da praça pelo rastelo, em cargas de até 12, e terminou com o rastelo e a mochila vazios: tudo vendido.
