# O ciclo do jogo
O que acontece desde abrir o programa até cada quadro na tela.

## Abrir
`src/aplicacao/principal.ts` faz, nesta ordem:

1. mostra a tela de carregando e carrega as letras;
2. lê as opções e o nome da placa de vídeo, e escolhe o nível de imagem;
3. lê a partida salva;
4. carrega os modelos e a luz gravada, enchendo a barra;
5. cria a cena e desenha tudo uma vez;
6. chama `src/aplicacao/partida/sessao.ts`.

A **sessão** junta as partes: partida, salvamento automático, som, painel, conquistas, telas e ciclo. Lê-se de cima para baixo.

## Andar
`src/aplicacao/ciclo/ciclo.ts` tem dois ritmos:

- **as regras** andam 60 vezes por segundo, sempre no mesmo passo;
- **o desenho** roda na velocidade da tela.

Num monitor de 144 quadros, alguns quadros não têm passo novo. O desenho então fica entre o passo anterior e o atual, para parecer contínuo.

Se o computador engasga, o ciclo tenta recuperar no máximo 5 passos por quadro e joga o resto fora. O jogo anda mais devagar por um instante, em vez de travar.

Cada quadro está em `src/aplicacao/partida/um-quadro.ts`: cena, câmera, som e painel.

## Parar
`src/aplicacao/ciclo/pausa.ts` guarda os **motivos** para parar: menu aberto, janela sem foco, página escondida. O jogo só anda quando não há nenhum. Por isso voltar o foco com o menu aberto não solta a partida.

Ao perder o foco, a partida também é salva.

## As ligações
A pasta `src/aplicacao/ligacoes/` junta duas partes que não se conhecem: teclado e jogo, acontecimento e som, opções e câmera. Os acontecimentos passam por `src/aplicacao/ciclo/canal-de-eventos.ts`.

## Onde mexer
| Quero | Arquivo |
|---|---|
| mudar a ordem da abertura | `src/aplicacao/principal.ts` |
| ligar algo novo à partida | `src/aplicacao/partida/sessao.ts` |
| fazer algo depois de cada passo | `src/aplicacao/partida/depois-do-passo.ts` |
| fazer algo a cada quadro | `src/aplicacao/partida/um-quadro.ts` |

## Cuidados
- Nada do quadro pode criar objetos novos a cada vez.
- `aplicacao` liga, não decide. Se aparecer uma regra do jogo aqui, ela está no lugar errado.
