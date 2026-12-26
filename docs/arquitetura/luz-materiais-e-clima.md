# Luz, materiais e clima
De onde vem a cara do jogo: uma luz calculada antes, um material para quase tudo e um céu que muda com o progresso.

## A ideia
O jogo precisa rodar em computador simples. Por isso quase nada de luz é calculado na hora:

- a **sombra de contato** (o escurinho nos cantos) é calculada antes, por `make luz`, e guardada em `public/baked/`;
- só o **sol** faz sombra em tempo real;
- **um material** serve a quase tudo, com as cores saindo de uma paleta única.

## Os arquivos
| Arquivo | O que faz |
|---|---|
| `src/desenho/ambiente/clima.ts` | mistura as cores do momento, conforme o quanto está limpo |
| `src/desenho/ambiente/luzes.ts` | o sol e a luz geral |
| `src/desenho/ambiente/luz-gravada.ts` | lê a luz calculada e a põe nos modelos |
| `src/desenho/ambiente/ceu/ceu.ts` | o céu, as nuvens e o disco do sol |
| `src/desenho/ambiente/materiais/material-da-superficie.ts` | o material comum |
| `src/desenho/ambiente/materiais/paleta.ts` | a paleta e quem usa qual cor |
| `src/desenho/ambiente/materiais/sombreador-da-luz.ts` | o programa que roda na placa de vídeo |
| `src/desenho/ambiente/materiais/trechos-do-sombreador.ts` | os pedaços dele: chão, janela, parede, folha, lodo |
| `src/desenho/ambiente/materiais/superficie-realista.ts` | do Normal para cima: relevo, brilho do material, reflexo do céu e sombra macia |
| `src/desenho/ambiente/materiais/vertice-da-superficie.ts` | a parte dele que roda em cada ponta do modelo |
| `src/desenho/ambiente/materiais/textura-ultra.ts` | a textura do Ultra |
| `src/desenho/ambiente/materiais/luz-em-faixas.ts` | a luz Cartoon |

## Realista e Cartoon
`src/configuracao/ambiente/estilos-de-luz.ts` tem os dois estilos. O clima calcula o sol e o céu do momento e multiplica pelo estilo a cada acerto, sempre a partir da tabela: trocar várias vezes não acumula. O sombreador lê `uCartoon`, um valor só para todos os materiais, e por isso a troca é na hora. `ceuNeutro` diz quanto a luz do céu perde do azul: perto de 0, o branco e o bege ficam azulados.

A cor do sol é escrita só por `src/desenho/cena/ceu-e-agua.ts`, que também a esquenta no parque.

## O clima
São 4 momentos, em `src/configuracao/ambiente/clima.ts`: manhã com nuvens, nuvens abrindo, azul de fim de tarde e o final dourado. Cada um diz a cor do céu, a do sol, a altura dele, a névoa e as nuvens. O jogo mistura os dois mais próximos do progresso atual. Nada muda de repente.

A praça nunca começa cinza: ela já nasce colorida, e melhora.

## Como a luz gravada funciona
1. `make luz` calcula, para cada ponta de cada modelo, quanto do céu ela enxerga.
2. O resultado vai para `public/baked/`, com um arquivo por região.
3. Ao carregar um modelo, o jogo põe esses valores nele.
4. O sombreador multiplica a cor por eles.

Mudou o mapa ou um modelo? A luz fica velha, e `npm run check` reprova até rodar `make luz`.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| cor do céu, do sol e da névoa | `src/configuracao/ambiente/clima.ts` |
| força da sombra gravada, nuvens e detalhes | `src/configuracao/ambiente/visual-do-ceu-e-da-luz.ts` |
| relevo, brilho, sombra macia e cor do Normal para cima | `src/configuracao/ambiente/luz-realista.ts` |
| vento, molhado, janela acesa | `src/desenho/ambiente/materiais/trechos-do-sombreador.ts` |

## Cuidados
- O texto dos sombreadores é um programa em outra linguagem. O TypeScript não o confere: um erro só aparece com o jogo aberto, como tela preta ou peça sumida.
- Os nomes dentro dos arquivos de `public/baked/` são em inglês. Traduzir um campo ali apaga a sombra do chão, sem erro nenhum.
- Todo material novo é uma troca a mais para a placa de vídeo. Só o vidro tem o próprio.
