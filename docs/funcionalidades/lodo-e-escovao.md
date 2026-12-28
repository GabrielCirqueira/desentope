# Lodo e Escovão
A camada de sujeira que cobre o chão e a ferramenta de passar nela, que é o começo e o coração do jogo.

## O que é
A praça começa coberta de lodo. A pessoa segura o botão e anda, e o Escovão vai à frente apagando o chão por onde passa. Cada pedaço limpo paga na hora.

O Escovão tem **20 níveis**, comprados na melhoria Tamanho, e muda de forma: escova de mão, vassoura, esfregão, rodo, lavadora e a máquina gigante. A largura começa em 55 cm. Do nível 11 em diante ele cresce pouco e passa a limpar com mais força.

Cada área tem um lodo mais grosso que a anterior. Uma passada limpa a faixa inteira, da ponta à ponta da borracha. Se a força não basta, a pessoa anda mais devagar, nunca a menos de 60% do passo (`src/regras/lodo/escovao/passo-do-escovao.ts`).

**Resto não fica:** tira mais fina que 25% da largura do Escovão (de 20 a 80 cm) entre dois chãos limpos e ilhota com menos de 0,15 m² escorrem sozinhas em 1 segundo, perto de onde o Escovão passou nos últimos 5 segundos, e pagam como o resto (`src/regras/lodo/escorrer-fiapo.ts`). A lâmina vira para o lado em que se anda.

| Nível | O que muda no jeito de usar |
|---|---|
| 15 | a faixa cresce sozinha 30 cm para cada lado enquanto se limpa, com espuma na borda |
| 20 | correr deixa de atrapalhar; antes disso, correndo a limpeza rende 60% |

**Sem parar:** limpar sem pausa faz o dinheiro subir um décimo a cada 2 segundos, até uma vez e meia. Uma pausa de mais de 1,2 segundo zera.

**Blocos:** o piso termina por pedaços de 1 m. Faltando menos de 12% do lodo, o bloco se completa sozinho, uma faixa branca e fina corre por ele em 0,55 s e ele paga como o resto. Blocos seguidos sobem uma nota. Com lodo protegido dentro, ele não fecha.

**Peso:** no lodo que não sai de primeira a cabeça treme, inclina e atrasa na curva; no chão limpo ela desliza.  Um "+$" ao lado da mira soma o que entrou desde a última pausa e muda uma vez por segundo.

**Som:** a lama empurrada fica mais alta quanto mais sai naquele instante, e o atrito sobe com a velocidade. No chão limpo fica só a borracha, bem baixa. A nota do bloco sai junto com a faixa de luz, e a onda que se desfaz toca no volume do tamanho dela. São no máximo 8 sons de limpeza ao mesmo tempo (`src/configuracao/som/escovao.ts`).

## Como funciona
O chão é uma grade de 512 por 512 casas de uns 10 cm. Cada casa guarda um número: 255 é sujo, 0 é limpo.

1. `src/regras/lodo/escovao/escovao.ts` anda com a cabeça da ferramenta à frente da pessoa.
2. `src/regras/lodo/apagar-lodo.ts` diminui o número das casas por onde ela passou.
3. `src/regras/lodo/grade-do-lodo.ts` mantém a conta do que falta em cada zona.
4. `src/regras/lodo/escovao/pagar-lodo.ts` paga, e `src/regras/lodo/escovao/sem-parar.ts` cuida do multiplicador.
5. `src/regras/lodo/fechar-bloco.ts` termina os blocos quase limpos e avisa com `blocoLimpo`.
6. `src/desenho/lodo/mascara/mascara-da-lama.ts` mantém uma imagem mais fina que a grade, só de desenho, e pinta nela a passada na largura exata do Escovão. `src/desenho/lodo/lodo.ts` a entrega ao chão e à água.
7. `src/desenho/lodo/lama/manto-de-lama.ts` levanta essa imagem numa malha de 12 m em volta de quem joga: é a lama grossa, com barranco. No resto da região, `manto-de-longe.ts` faz o mesmo com uma malha mais larga, em 64 pedaços: só aparecem os que têm lama. Assim a lama vai até o chão a qualquer distância. No Leve não há malha. A altura vem de uma cópia borrada da máscara (`borrar-mascara.ts`, 512 pontos, refeita só onde mudou): o barranco tem uns 25 cm e a beirada sai lisa. O corte entre lama e piso continua na máscara fina. Com ou sem água, a lama nasce do piso: o morro sobe até passar da linha da água e, na beirada, volta ao chão. Embaixo dos montes a lama é mais fina e, quando eles saem, não passa de 12 cm. Pedaço pequeno é baixo (até 40 cm, 2 cm; até 1 m, 6 cm) e não sobe com a água; o lado do barranco nunca fica abaixo de 45% da claridade do alto. O tamanho vem de um disco de 0,55 m, guardado no canal azul da cópia borrada.
8. `src/desenho/lodo/lama/assar-lama.ts` faz uma vez, ao abrir, a imagem dos caroços. Nada disso é calculado a cada quadro.

A cabeça desenhada tem a largura da faixa que limpa, em todos os níveis: o corpo do meio não estica, e quem cresce são as abas (`src/desenho/lodo/abas-do-escovao.ts`), inclusive com a espuma do nível 15. Ela não passa de 22% da altura da tela e para antes de parede, barraca montada, monte e objeto grande (`src/desenho/lodo/cabeca-na-tela.ts`). Num vão estreito, a aba que encosta na parede dobra para trás, só no desenho.

Na tela a grade aparece em três estados de borda nítida: lodo grosso, película e chão limpo. `src/desenho/lodo/rastro-molhado.ts` deixa o chão escuro e brilhante, e ele seca em 4 s. Cada bloco de 1 m que fica pronto ganha um reflexo dourado e macio, de 0,55 s, que soma no máximo 35% de claridade e nunca vira branco; no máximo 3 brilham juntos, e os outros só tocam a nota. Na área pronta, o reflexo corre por ela inteira, uma vez. 

**A onda:** a borracha empurra um monte de lama, que nunca passa da largura dela. Enche em 3,5 m, mais para a frente que para cima, e não passa de 35 cm. Cheia, transborda pelas pontas, junta mais lama na beirada e a pessoa anda até 15% mais devagar. Virar mais de 60 graus ou soltar o botão a desfaz em torrões. O tamanho dela fica em `src/regras/lodo/encher-o-rolo.ts`, porque pesa no passo; quem a mostra é `src/desenho/lodo/rolo-de-lodo.ts`. Não paga nem tira dinheiro.

Embaixo de monte, objeto grande e mancha o lodo fica protegido: `src/regras/lodo/protecao-do-lodo.ts`. Ele só sai depois do que está em cima. Quando o monte murcha, a lama que ficou fora da base já pode sair.

Exemplo: quando falta pouco numa zona, o resto sai sozinho. Ninguém precisa caçar o último pontinho.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| a espessura do lodo de cada área | `src/configuracao/lodo/lodo.ts` |
| a forma, a largura e o pagamento do Escovão | `src/configuracao/lodo/escovoes.ts` |
| o que os níveis 15 e 20 fazem | `src/configuracao/lodo/niveis-do-escovao.ts` |
| o ritmo do "Sem parar" | `src/configuracao/comercio/sem-parar.ts` |
| o passo na lama grossa e o resto que escorre | `src/configuracao/lodo/escovoes.ts` |
| a grossura, a cor, o brilho e a malha da lama | `src/configuracao/lodo/aparencia-da-lama.ts` |
| o corpo e as abas | `ABAS`, em `src/configuracao/lodo/sensacao-de-limpar.ts` |
| a largura do barranco | `BARRANCO`, em `src/configuracao/lodo/aparencia-da-lama.ts` |
| a beirada da passada e a lama que junta nela | `src/configuracao/lodo/mascara-da-lama.ts` |
| quantos pontos tem a imagem fina em cada nível | `src/configuracao/qualidade/niveis.ts` |
| o preço e a largura por nível | `src/configuracao/comercio/melhorias.ts` |
| as camadas, a onda, os torrões, os blocos, o peso e o tamanho na tela | `src/configuracao/lodo/sensacao-de-limpar.ts` |
| a aparência da espuma | `src/desenho/lodo/espuma-da-borda.ts` |

## Cuidados
- A lama tem uns 14 cm: o que é baixo ficaria enterrado. `src/desenho/lodo/lama/afinar-embaixo.ts` a deixa fina em volta de lixo solto e ralo, e a tira de cima da mancha.
- A imagem fina nunca decide nada: quem paga, conta e salva é a grade. Se as duas discordam, `corrigir-mascara.ts` refaz a imagem. A forma da passada é uma conta só, em `src/regras/lodo/forma-da-passada.ts`, usada pelas regras e pelo desenho.
- A grade vai para o arquivo salvo, comprimida por `src/regras/lodo/lodo-compactado.ts`. Mudar o tamanho dela estraga as partidas guardadas.
- Só o chão que a pessoa alcança conta para o placar: `src/regras/lodo/lodo-que-conta.ts`. Sem isso, a praça nunca chegaria a 100%.
- O lodo é quase toda a renda do começo. Mexeu no pagamento, rode `make balance`.
