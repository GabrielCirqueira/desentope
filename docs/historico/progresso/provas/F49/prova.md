# F49: Pacote enxuto

## O que mudou
`src/app/used-models.ts` virou a lista única de modelos: a abertura do jogo carrega por ela e a montagem também. `scripts/pacote-enxuto.ts` roda no fim do `npm run build` e tira de `dist/` o modelo, o som e o ícone que o código não usa. Nada saiu de `public/`.
O aviso "Clique para jogar" não aparece mais para quem está no controle: ele tapava o jogo.

## O que vi
`saida.txt`: de 1.241 arquivos e 102,1 MB para 788 arquivos e 57,3 MB. A versão final abriu na praça, na feira e no parque, andou 6 segundos em cada uma, com 0 arquivos faltando e 0 erros. O roteiro confere também o que o servidor devolve no lugar de um arquivo que não existe.
Tirei um som usado (`festa.ogg`) por um instante: a montagem falhou com o nome dele. Ele já voltou para o lugar.
