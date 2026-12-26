# Mudar preços e ritmo
Como deixar algo mais caro, mais barato ou mais demorado sem estragar a partida.

## Onde está cada número
| O quê | Arquivo |
|---|---|
| melhorias | `src/configuracao/comercio/melhorias.ts` |
| ferramentas | `src/configuracao/ferramentas/comum/ferramentas.ts` |
| valor e resistência do lixo da praça | `src/configuracao/lixo/areas-da-praca.ts` |
| valor na feira e no parque | `src/configuracao/feira/areas-da-feira.ts` e `src/configuracao/parque/areas-do-parque.ts` |
| dinheiro do lodo | `src/configuracao/lodo/escovoes.ts` |
| consertos e lojas | `src/configuracao/reabertura/consertos.ts` e `src/configuracao/reabertura/lojas.ts` |
| barracas e plantas | `src/configuracao/regioes/o-que-fazer-nos-lugares-vazios.ts` |
| portões | `src/configuracao/regioes/regioes.ts` |

## O passo a passo
1. Rode `make balance` **antes** de mexer e guarde a tabela.
2. Mude **um** número.
3. Rode de novo e compare.
4. Passou? Abra o jogo e sinta. O robô mede tempo, não diversão.

## As metas
O robô reprova a mudança que sair destes limites, que estão em `src/configuracao/partida/metas-de-ritmo.ts`:

| Medida | Limite |
|---|---|
| praça, só limpando | 1h20 a 1h50 |
| praça, fazendo tudo | 1h25 a 1h55 |
| cidade, só limpando | 2h10 a 3h |
| cidade, fazendo tudo | 2h25 a 3h45 |
| primeira compra | até 60 segundos |
| maior espera por algo novo | 8 minutos |
| tempo mexendo na sujeira | pelo menos 60% |
| tempo vendendo | até 12% |

## Como pensar
- O preço cresce por multiplicação. Mudar o crescimento de 2,0 para 2,1 quase não aparece no nível 3 e pesa muito no 15.
- Está lento no começo? Mexa no preço de base. Está lento no fim? Mexa no crescimento.
- O lodo é a renda do começo; o concreto, a do fim. Mexer num não corrige o outro.
- Para ver se uma ordem de compra estranha quebra o jogo, rode `npx vite-node scripts/robo/ordens-de-compra.ts`.

## Cuidados
Mudou uma regra ou um preço, atualize também o documento do assunto em `docs/funcionalidades/`. Não afrouxe as metas para passar: elas são a decisão de quanto o jogo deve durar.
