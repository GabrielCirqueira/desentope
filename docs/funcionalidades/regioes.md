# Regiões, portões e mapas
A praça, a feira e o parque, e como se passa de uma para outra.

## O que é
| Região | Áreas | O que pede para abrir |
|---|---|---|
| Praça | 8 | nada: o jogo começa nela |
| Feira | 6 | 6 áreas da praça prontas e $15.000 |
| Parque | 6 | 5 áreas da feira prontas e $60.000 |

Os portões ficam na praça: a feira a leste, o parque a oeste. Segurar E por 1,2 segundo paga e abre. Terminada a praça, a Feira é o prêmio: abre de graça para quem ainda não pagou. Terminada uma região, o capítulo seguinte vira "Abra a Feira" ou "Abra o Parque" sozinho; o portão da vez ganha uma moldura de luz e a seta aponta para lá até a primeira visita (`regiaoDaVez`). "Ir para a Feira", na tela do fim, põe a pessoa diante da grade e ela abre. Quem pagou antes não recebe de volta, e o Parque não muda.

Dentro da feira e do parque, "Entrar: Praça" aparece a até 5 metros do portão, olhando para ele. Toda passagem tem a mesma grade, uma placa com o destino e luz; atrás da grade, a fachada sai e há uma entrada de 6 m. Uma cortina azul cobre a tela durante a troca. Cada região guarda o que foi feito nela enquanto a pessoa está em outra.

## Como funciona
1. O mapa de cada região é um arquivo em `src/configuracao/regioes/mapas/`, com as peças, as áreas e os pontos de uso.
2. `src/configuracao/regioes/ler-mapa-da-regiao.ts` lê e confere o arquivo.
3. `src/regras/regioes/dados-da-regiao.ts` junta mapa, áreas, consertos e lojas num pacote só. As regras perguntam a ele, e não ao nome da região.
4. `src/regras/regioes/portoes.ts` diz se o portão abre e quanto custa.
5. `src/regras/regioes/regioes.ts` faz a troca: guarda o lugar de antes e abre o novo, com `src/regras/regioes/guardar-regioes.ts`.
6. `src/aplicacao/partida/viagem-entre-regioes.ts` carrega os modelos quando a pessoa chega a 15 metros do portão, e troca atrás da cortina.
7. `src/desenho/regioes/mapa.ts` desenha as peças e `src/desenho/regioes/juntar-pecas.ts` as une em blocos, para a placa de vídeo trabalhar menos.

Exemplo: as folhas da praça e as da feira usam a mesma regra. Só mudam os números que `dadosDe(estado)` devolve.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| preço e condição de cada portão | `src/configuracao/regioes/regioes.ts` |
| onde ficam os portões | `src/configuracao/regioes/portoes.ts` |
| cor do lodo, água e chegada | `src/configuracao/regioes/aparencia-das-regioes.ts` |
| o que se monta nos lugares vazios | `src/configuracao/regioes/o-que-fazer-nos-lugares-vazios.ts` |
| as peças do mapa | `docs/referencia/kit-modular.md` |

## Cuidados
- Não escreva `if (regiao === 'plaza')` numa regra nova sem necessidade. Ponha a diferença nos dados da região.
- Mudou o mapa, rode `make luz`. A luz é calculada antes, e `npm run check` reprova quando ela está velha.
- Os códigos `plaza`, `market` e `park` estão no arquivo salvo.
- Para uma região nova, siga `docs/guias/criar-uma-regiao.md`.
