# Jogador e câmera
O corpo de quem joga: andar, correr, pular, deslizar, e o que os olhos veem.

## O que é
A pessoa anda em primeira pessoa, com os olhos a 1,6 m do chão.

| Movimento | Como é hoje |
|---|---|
| andar | 4,2 metros por segundo |
| correr | 6,8 metros por segundo |
| agachar | 2,2 metros por segundo, com os olhos 55 cm mais baixos |
| velocidade máxima | 9 metros por segundo, por mais melhorias que se tenha |
| pular | 93 cm de altura |
| deslizar | agachar correndo: 0,65 segundo, e cata os soltos por cima de quem passa |
| subir degrau | até 75 cm, sem precisar pular |

Quem pula um instante depois de sair da borda ainda pula, e quem aperta um pouco antes de cair pula ao pousar. São duas folgas de pouco mais de um décimo de segundo que deixam o jogo gostoso.

Água funda, vender e empurrar o carrinho deixam a pessoa mais lenta.

## Como funciona
1. A entrada transforma teclas e mouse nas ações `andar`, `pular` e `olhar`.
2. `src/regras/jogador/passo-do-jogador.ts` gira a cabeça e calcula a velocidade do momento.
3. `src/regras/jogador/movimento.ts` chama o que for o caso: `src/regras/jogador/andar.ts`, `src/regras/jogador/pular.ts` ou `src/regras/jogador/escorregar.ts`.
4. `src/regras/jogador/chao.ts` diz a altura do chão em cada ponto. `src/regras/jogador/obstaculos.ts` diz onde não se passa, e `src/regras/jogador/paredes-que-mudam.ts` cuida da barraca montada e do portão fechado.
5. `src/desenho/jogador/camera.ts` põe a câmera nos olhos. `src/desenho/jogador/balanco-da-mao.ts` e `src/desenho/jogador/tremor-da-camera.ts` acrescentam o balanço e o tremor.

Exemplo: correndo contra uma parede na diagonal, a pessoa não para. O passo é testado em cada direção separada, e ela desliza ao longo da parede.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| velocidade, pulo, deslize, degrau | `src/configuracao/jogador/corpo.ts` |
| campo de visão, voo do começo, giro do menu | `src/configuracao/jogador/camera.ts` |
| o balanço ao andar | `src/configuracao/jogador/balanco-do-corpo.ts` |
| o que barra quem anda (fachada, barraca, portão) | `src/configuracao/regioes/paredes.ts` |
| de que distância se usa a caçamba ou a barraca | `src/configuracao/jogador/pontos-de-uso.ts` |

## Cuidados
- Prédio novo no térreo entra em `src/configuracao/regioes/paredes.ts`, e não em `espaco-ocupado.ts`: aquela lista também decide onde há lama, e mudar isso estraga partida salva. `npm run regras` anda contra todas as paredes.
- O balanço, a inclinação e o tremor obedecem às opções de quem joga. Tudo que mexe a câmera precisa parar quando a opção está em zero: há quem fique enjoado.
- Aumentar o degrau máximo deixa a pessoa subir em muretas que hoje fecham o caminho.
- A posição de começo está nos números do corpo. Se o mapa mudar, confira se ela não cai dentro de alguma coisa.
