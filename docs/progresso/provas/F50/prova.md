# F50: Versão instalável do Linux

## O que mudou
`make pacote-linux` monta `dist-linux/simulador-de-gari/` com o Electron que o projeto já usava, a versão final, o ícone e o `LEIA.txt`, e compacta em `dist-linux/simulador-de-gari-linux.tar.gz`. A pasta está no `.gitignore`. `desktop/main.cjs` serve os arquivos do pacote por um endereço próprio (`jogo://`), sem servidor.

## O que vi
`saida.txt`: 154 MB. Sem janela, o programa abriu, começou uma partida, andou e limpou por 60 segundos, fechou com saída 0 e, reaberto, continuou na mesma partida: mesmo dinheiro, tempo e número de peças. 0 arquivos faltando e 0 erros. Nas fotos a praça aparece com o Escovão, a mochila e o contador baixando.
**Limites desta conferência:** este computador roda o Linux sem placa de vídeo, então o desenho saiu pelo processador, com `--use-angle=swiftshader` e uma janela de 240 × 135. Nesse ritmo, 60 segundos de relógio viraram 5 de jogo. Também faltavam bibliotecas de janela no sistema: usei cópias numa pasta temporária, sem instalar nada. Num Linux de mesa comum elas já vêm instaladas. A fluidez com placa de vídeo no Linux o dono confere ao jogar.
