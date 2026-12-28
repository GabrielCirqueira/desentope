# Feira
A segunda região: barracas para montar, carrinho de mão e fregueses.

**Carrinho.** Com a mochila cheia e o carrinho a até 12 m, o lixo voa para ele sem parar o trabalho; mais longe, a mira diz "Segure E: chamar o carrinho". A seta da caçamba só aparece com os dois cheios, e a venda leva os dois se o carrinho estiver a até 12 m.

## O que é
A feira é uma rua fechada por prédios dos quatro lados, com a rua dos carros ao sul, onde não se pisa e não há lama.

A feira tem 6 áreas, com dois materiais misturados em cada uma. O lodo é marrom avermelhado, com folhas, cascas e bagaço pintados por cima; eles não se recolhem. Nos montes a sujeira cobre no máximo metade de cada peça, para a cor do material aparecer.

**Começo.** O primeiro objetivo é montar a barraca perto do portão, antes de limpar a área. Na primeira visita, Seu Manoel avisa onde está o carrinho de mão. O número grande da tela é a porcentagem limpa da área em que a pessoa está; o total da feira fica menor, embaixo. Fora das áreas, ele mostra a feira toda.

**Quanto paga.** Cada área tem o seu preço por peça: de $112 na primeira a $122 na última, mais que o metal da praça. O parque vai de $124 a $134.

**Barracas.** São 8 lugares vazios, de $400 a $2.600. Cada um mostra a barraca que cabe ali, transparente: apagada enquanto falta limpar em volta, clara quando dá para montar. Monta-se com a mira nela, a até 3 metros, segurando E. De perto, a mira diz o nome e o preço; se há lixo na mira, vale o lixo.

| Barraca | O que dá, em qualquer região |
|---|---|
| fruta (3) | madeira e folhas vendem 8% mais caro |
| peixe (3) | garrafas e metal vendem 8% mais caro |
| pastel (2) | andar 5% mais rápido |

**Carrinho.** Leva 4 mochilas. Empurrado, deixa a pessoa a 85% da velocidade vazio e a 70% cheio. Parado, puxa sozinho o lixo recolhido a até 6 metros. Vira na caçamba, e cheio paga 25% a mais. Segurar E por 1 segundo, sem nada na mira, chama o carrinho de longe.

**Rua.** Um arco "Rua da Feira" fica logo depois do portão, e as lojas têm placas próprias: Hortifrúti, Peixaria, Pastel, Queijos, Temperos, Grãos e Caldo de cana. Entre os lugares vazios há 6 barracas velhas, tortas na lama, que barram a passagem e endireitam quando a área mais perto fica limpa. Cada barraca montada acende um varal de lâmpadas.

Com barraca montada, os fregueses andam de uma para outra, cada um nas barracas longe de quem tem o mesmo modelo, e o vendedor de peixe grita de vez em quando. Quem vende nas quatro barracas de uma quadra é sempre gente diferente.

## Como funciona
1. `src/regras/feira/barracas.ts` soma o que as barracas montadas dão.
2. `src/regras/feira/carrinho.ts` move o carrinho, que vira com um pequeno atraso e desce rampa mais rápido.
3. `src/regras/feira/carga-do-carrinho.ts` conta o que ele leva e quando puxa sozinho.
4. `src/regras/feira/fregueses.ts` calcula onde está cada freguês, pelo relógio.
5. `src/desenho/feira/barraca-sendo-montada.ts` faz a barraca subir em etapas, e `src/desenho/feira/carrinho.ts` mostra o monte crescendo dentro dele.

Exemplo: montar é a mesma regra do conserto da praça. O lugar vazio do mapa vira um conserto com o preço da tabela.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| peças, valor e resistência das áreas | `src/configuracao/feira/areas-da-feira.ts` |
| preço e vantagem das barracas | `src/configuracao/regioes/o-que-fazer-nos-lugares-vazios.ts` |
| capacidade, velocidade e bônus do carrinho | `src/configuracao/jogador/pontos-de-uso.ts` |
| giro, rampa e desenho da carga | `src/configuracao/feira/carrinho.ts` |
| placas, arco, barracas velhas e lâmpadas | `src/configuracao/feira/rua-da-feira.ts` |
| bandeirinhas e enfeites | `src/configuracao/feira/vida-da-feira.ts` |

## Cuidados
- As barracas velhas ficam na configuração, e não no mapa: no mapa elas mudariam onde há lama e quebrariam a partida salva.
- O carrinho é salvo com o lixo dentro. Mudar a carga dele mexe no arquivo salvo.
- Empurrando, as mãos estão ocupadas: nenhuma ferramenta funciona. O passo trata isso no começo.
- O carrinho não sobe escada. Todo lugar em que ele pode ficar precisa ter saída por rampa.
