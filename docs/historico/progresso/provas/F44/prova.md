# F44: Trocar de região

## O que mudou
`scripts/medir-regioes.ts` foi refeito: passa por feira, praça e parque, força o coletor antes de pesar e cronometra cada troca até a região nova ser desenhada. O jogo não precisou de correção.

## O que vi
`saida.txt`, 50 trocas: 394 geometrias e 17 texturas na 5ª e na 49ª. Peso na 49ª e não na 50ª porque ela cai na feira, como a 5ª; a 50ª cai no parque e teria outros modelos. A memória do JavaScript subiu 0,68 MB (até 2) e a troca mais lenta levou 0,52 s (até 1,5). Zero erros no console.
