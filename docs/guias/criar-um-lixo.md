# Criar um lixo
Uma peça nova no chão ou nos montes. Exemplo: uma **caixa de pizza**, com o código `pizza-box`, na área das sacolas.

## 1. O modelo
Faça o original em `art/geradores/modelos/`, no arquivo do lixo, com até 900 triângulos e as cores da paleta. Gere as duas versões:

```bash
make art-one G=trash
make art-light G=pizza-box
```

Saem `pizza-box.glb` em `public/models/trash/` e em `public/models-light/trash/`. Nunca edite um `.glb` à mão.

## 2. O cadastro
Acrescente `'pizza-box'` no fim de `LIXO`, em `src/configuracao/cena/pastas/lixo.ts`. Daí em diante o TypeScript conhece o nome.

## 3. Onde ele aparece
| Onde | Arquivo |
|---|---|
| solto no chão, por material | `src/configuracao/lixo/espalhamento.ts` |
| na lista do material | `src/configuracao/lixo/resistencia.ts`, em `modelosDoLixo` |
| na feira e no parque | `src/configuracao/feira/areas-da-feira.ts` e `src/configuracao/parque/areas-do-parque.ts` |

O material diz quanto a peça vale, quanto resiste e que ferramenta a tira. A caixa de pizza é `bags`: sai com as mãos e vale o mesmo que uma sacola.

## 4. Um material novo é outra história
Som, partícula e voo estão em `src/configuracao/lixo/materiais.ts`. Um material inteiro novo mexe também em ferramentas, áreas e textos. Prefira um dos oito.

## 5. A conta das peças
A praça tem 10.000 peças certas. Acrescentar um **modelo** não muda isso: só há mais variedade no sorteio. Mudar a **quantidade** de uma área mexe no ritmo.

## 6. As partidas guardadas
O modelo de cada peça sai do sorteio. Mudou a lista, a mesma partida passa a ter peças diferentes. Aumente `versaoDoMapa` em `src/configuracao/partida/salvamento.ts`.

## 7. Conferir
```bash
make models
make check
make balance
```

Depois abra o jogo, vá até a segunda área e procure a caixa. Confira se ela não afunda no chão, e olhe de longe também: é a versão leve que aparece.
