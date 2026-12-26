# A cena e os modelos
Como o que está nas regras vira imagem, e como um arquivo `.glb` chega à tela.

## A cena
`src/desenho/cena/cena.ts` junta tudo que se vê. A cada quadro ela faz duas coisas: `atualizar`, que lê o estado e acerta o que se mexe, e `desenhar`, que manda para a placa de vídeo. Quando algo acontece, `reagir` recebe o acontecimento.

| Arquivo | O que faz |
|---|---|
| `src/desenho/cena/tudo-que-se-ve.ts` | cria cada parte, na ordem, e atualiza uma por uma |
| `src/desenho/cena/partes-da-cena.ts` | monta os grupos: raros, final, consertos, objetos grandes |
| `src/desenho/cena/ceu-e-agua.ts` | céu, água e reflexo |
| `src/desenho/cena/cena-das-regioes.ts` | põe e tira as regiões |
| `src/desenho/cena/desenhista.ts` | cria o desenhista do Three.js e cuida do tamanho da imagem |
| `src/desenho/cena/primeiro-desenho.ts` | desenha tudo uma vez antes de começar, para não engasgar depois |

Para acrescentar algo que se vê, crie o arquivo na pasta do assunto, com funções `atualizar` e, se precisar, `reagir`. Depois ligue-o em `src/desenho/cena/tudo-que-se-ve.ts`.

## Os modelos
Cada modelo existe em duas versões, com os mesmos nomes e partes: a de perto e a de longe. O nível Leve usa os modelos antigos: `public/models/` de perto e `public/models-light/` no cenário e de longe.

Normal, Alto e Ultra usam o par detalhado: `public/models-detail/` de perto e `public/models-detail-far/` de longe. `npm run pastas:check`, que roda no `make check`, falha se um nível pedir da pasta errada. Quem escolhe a pasta é `src/configuracao/qualidade/pastas-dos-modelos.ts`. O modelo que não tem versão detalhada vem do par de hoje, e o que não tem a de longe usa a de perto.

Nos detalhados, a cor está em cada ponta do modelo e multiplica a da paleta. Por isso eles têm um material irmão, e `src/desenho/ambiente/materiais/tipo-da-superficie.ts` diz ao sombreador o que é folha, parede e piso: sem isso a árvore de área suja não seca e a parede não encarde. Nesses níveis, `src/desenho/regioes/juntar-pecas.ts` faz cada bloco do mapa nas duas versões e troca pela distância.

1. O modelo é cadastrado num arquivo de `src/configuracao/cena/pastas/`, e `src/configuracao/cena/modelos.ts` junta todos.
2. O código pede pelo **nome** (`car`). Nunca pelo caminho, nem sabendo qual versão veio.
3. `src/desenho/cena/modelos/carregador.ts` acha o arquivo, carrega e troca o material pelo comum.
4. `src/desenho/cena/modelos/pontos-de-encaixe.ts` lê os pontos vazios que vêm dentro do modelo (`stand`, `slot-01`), que dizem onde encostar ou encaixar.

Exemplo: a barraca diz onde a pessoa fica pelo ponto `stand`. Se o modelo mudar, a posição muda junto, sem mexer no código.

## Muitas coisas iguais
Centenas de sacos não podem ser centenas de objetos. `src/desenho/cena/instancias/reserva-de-instancias.ts` cria um modelo só e o desenha em muitos lugares de uma vez. Para peças que se mexem separadas, use `src/desenho/cena/instancias/pecas-em-lote.ts`.

## Onde mexer
| Quero | Onde |
|---|---|
| usar um modelo novo | cadastre em `src/configuracao/cena/pastas/` e rode `make models` |
| mudar um modelo | mude o original em `art/`, exporte e rode `make art-light` |
| ver o que existe | `docs/referencia/modelos-3d.md` |

## Cuidados
- **A ordem de criação em `criarPartes` é a ordem do desenho.** Trocar pode pôr a água por cima do que devia estar na frente.
- O que sai da cena precisa ser descartado com `dispose()`, senão a memória cresce a cada troca de região.
- A versão final só leva os modelos que `src/aplicacao/abertura/modelos-usados.ts` pede. Um modelo usado por outro caminho funciona em desenvolvimento e falta no pacote.
