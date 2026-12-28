# Missões

As missões dizem o que há para fazer: o que limpar, consertar, reabrir, montar e plantar, quanto custa e onde fica. Elas **só leem** as outras regras. O preço, a sujeira e a condição de cada coisa vêm de quem já cuida dela, então a missão nunca diz uma coisa e o jogo outra.

## Capítulos

Há um capítulo por área, nas três regiões. Os passos são sempre nesta ordem:

1. limpar a área;
2. abrir o ralo;
3. consertar, montar ou plantar o que há nela.

Na praça, o conserto e a loja de número 3 são da área 3. O que se monta na feira e no parque pertence à área mais próxima. A loja é um extra: aparece nas missões, mas não segura o capítulo.

Um capítulo paga o que a pessoa ganharia em 45 segundos no ritmo dela, e no mínimo $25. O prêmio se divide pelos objetivos: cada um paga a sua parte na hora, e o último acerta a conta, com no máximo 40%. Se o ritmo sobe muito no meio do capítulo, esse limite faz a soma ficar um pouco abaixo do prêmio inteiro. Nada é pago duas vezes: a partida guarda os objetivos já pagos. Numa partida antiga aberta no meio de um capítulo, os objetivos que já estavam prontos não pagam, só os que faltam; os capítulos inteiros já prontos entram como pagos. A conta está em `src/regras/missoes/premio-do-capitulo.ts`.

## Tudo que vira missão

| Tipo | Quantas | Código |
|---|---|---|
| Capítulo | 8 na praça, 6 na feira, 6 no parque | `chapter` |
| Conserto, barraca, muda e brinquedo | 8, 8 e 21 | `repair` |
| Loja | 8 | `shop` |
| Portão | feira e parque | `gate` |
| Tampão do bueiro | 1 | `plug` |

Cada uma tem uma situação: pronta, falta limpar, falta dinheiro (ou adubo), presa ou feita. A presa diz o que a prende: um portão fechado ou quantas áreas faltam.

## As três vagas

O cartão tem três linhas, sempre nesta ordem, e o mesmo objetivo aparece uma vez só:

- **Aqui:** a área em que a pessoa está e o que falta nela. Troca depois de 3 segundos dentro da outra, para não piscar na divisa.
- **Capítulo:** o que a pessoa marcou. Sem marca, o tampão quando está solto, depois abrir a próxima região quando esta acabou, ou o primeiro capítulo da região com mais de 5% por limpar. Uma área com 95% ou mais continua no cartão até fechar. Se só falta o conserto dela, o capítulo seguinte entra, e o conserto vira **Pendência** no caderno. Capítulo pago nunca volta.
- **Chamado:** o morador que chama ou o pedido aceito. Sem pedido, o conserto ou a loja mais perto que já dá para fazer, até 25 m.

A lista é refeita quando algo muda e, no mínimo, uma vez por segundo.

## O cartão na tela

Fica sempre no alto à esquerda, com as três linhas. Linha sem nada some e o cartão encolhe. São no máximo 4 objetivos ao todo: o capítulo mostra o da vez e os seguintes, e o que acabou fica riscado por 5 segundos. Na área do próprio capítulo a linha "Aqui" some, porque diria a mesma coisa. Cada situação tem um ícone e um texto próprios, além da cor. O pedido é a terceira parte: de longe diz quem chama e a quantos metros; de perto, a fala, o prêmio e a tecla; aceito, o andamento.

- Missão de outra região diz onde é numa linha só, embaixo do título: "Na Rua da Feira". Sem lugar ao lado, a situação desce para a linha de baixo, e o texto nunca fica com uma palavra por linha.
- **H** esconde o cartão com o resto da interface.
- Em **Opções > Jogo > Missões na tela** a pessoa escolhe completo, sem chamados ou desligado.
- As dicas de baixo não falam mais de conserto, loja, área limpa nem de quem chegou: o cartão já diz. Ficaram as que ensinam a jogar.

## O fim de um capítulo

Duas faixas seguidas, sem parar o jogo, na mesma fila das outras: a primeira diz o capítulo, o prêmio, o tempo gasto na área e o que mudou; a segunda apresenta o próximo e a loja que ele libera, uma vez só por capítulo. Na Pausa, uma linha diz quanto falta para o capítulo mais adiantado, só quando faltam 15% ou menos. Não há contagem regressiva, missão diária nem castigo por parar.

## O caderno e o caminho

**J** (no controle, direcional para baixo) abre o caderno; também há uma placa na Pausa. São seis abas: Capítulos, Consertos, Lojas, Pedidos, Raros e Cidade. As missões vêm em um grupo por região, com a porcentagem limpa. Abre o da região em que a pessoa está, e o da missão da vez, que é a primeira linha e fica em amarelo; as outras regiões são uma linha, que abre ao clicar. Na feira e no parque, o nome da área diz os dois materiais dela (`src/interface/pecas/nome-da-area.ts`). Cada linha diz a situação, o preço, a distância e o que a pessoa ganha; a loja mostra a vantagem desde o começo.

**Marcar** uma linha faz dela a principal do cartão. A marcada ganha uma seta em volta da mira, um anel vermelho no mapa e um feixe de luz fraco no lugar. Se ela é de outra região, tudo aponta para o portão. No capítulo, aponta para o passo da vez. Marcar de novo desmarca.

- Uma área com 95% ou mais, ainda aberta, segura o cartão e a seta: de outra área, o capítulo diz "Volte: falta 1 monte e o ralo", com a distância. Só a caçamba, com a mochila cheia, ou outra missão marcada passam na frente.
- Só há uma seta de missão. Pedido com prêmio em dobro correndo passa na frente; os outros pedidos esperam a marcada. A seta da caçamba é outra e continua na borda.
- O feixe some a menos de 6 metros e fica mais fraco com "Reduzir brilhos".
- No mapa, conserto e portão que já dá para fazer ficam amarelos.

## Onde fica no código

- Números: `src/configuracao/missoes/capitulos.ts`
- Regras: `src/regras/missoes/`
- Cartão: `src/interface/painel/missoes/`, com os textos em `src/interface/pecas/texto-da-missao.ts`
- Caderno: `src/interface/telas/missoes/`; seta: `src/interface/painel/pedidos/seta-do-pedido.ts`; feixe: `src/desenho/pedidos/feixe-da-missao.ts`; mapa: `src/interface/telas/mapa/missoes-no-mapa.ts`
- Lugar da marcada: `src/regras/missoes/ponto-da-missao.ts`; números: `src/configuracao/missoes/caminho.ts`
- Arquivo salvo: `trackedMission` e `chaptersPaid`, os dois opcionais.
- Conferência: `npx vite-node scripts/conferir/regras/missoes.ts` falha se algo das três regiões ficar sem missão.
