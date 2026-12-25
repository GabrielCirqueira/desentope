# F01 · Palco de provas

## O que mudou

- `src/app/stage.ts` e `stage-look.ts`: `window.__palco`, só em desenvolvimento e só com `?palco`. Tem `montar`, `passo`, `tecla`, `segurar`, `soltar`, `mouse`, `roda`, `olharPara` e `foto`.
- `montar` grava a partida com `saveGame`, lê com `loadGame` e abre com `restoreState`, como quem continua uma partida.
- Com o palco ligado, o relógio da página é o do palco: só anda com `passo(n)`. As animações andam em todos os passos e só o último se desenha.
- `node scripts/prova.ts F01` sobe o jogo se preciso, abre o Chrome sem janela e grava as fotos. Leva uns 16 segundos.
- `session.ts` perdeu a troca de região para `region-travel.ts`, e ficou com 300 linhas.

Defeitos do jogo que o palco mostrou, já consertados:

- **Ninguém chegava à padaria.** Ela fica do outro lado da rua, e a rua era parede. A faixa de pedestres agora se pisa.
- O pé de cabra não aparecia com o Escovão na mão.
- O aviso "Tinha dinheiro dentro!" saía coberto por uma placa azul vazia.
- As moedas subiam todas à mesma altura, como uma placa.
- O pedido "não consigo chegar na padaria" se cumpria no instante em que era aceito.
- A faixa "Praça 100% limpa" aparecia ao trocar de região, e com o nome errado na feira e no parque.
- Os tomates da barraca flutuavam na altura da cabeça do vendedor.

Robô, semente 1: só limpando, 2h02m57, igual a antes. Fazendo tudo, 2h15m57 (era 2h15m09), porque o pedido da porta deixou de se cumprir sozinho.

## O que vi

1. `1-barraca`: a barraca de frutas montada, de frente e inteira, sem nada na frente. O vendedor está de costas (assunto do F30).
2. `2-crianca`: o balanço montado e o menino nele, com a gangorra e o escorregador atrás. As pernas dele somem no chão (assunto do F34).
3. `3-moedas`: a máquina já arrancada, umas 15 moedas no ar em alturas diferentes e "+$60".
4. `4-pe-de-cabra`: a porta fechada da padaria, o anel em dois terços e o pé de cabra vermelho à direita, sem o Escovão.
5. `5-cartao`: Léo de frente e o cartão "Minha bola caiu no monte!", com barra e prêmio de $125.
6. `6-cartao-escondido`: a mesma cena depois da tecla J. O cartão sumiu e a seta ficou.
