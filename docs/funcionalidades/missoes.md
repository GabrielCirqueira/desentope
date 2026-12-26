# Missões

As missões dizem o que há para fazer: o que limpar, consertar, reabrir, montar e plantar, quanto custa e onde fica. Elas **só leem** as outras regras. O preço, a sujeira e a condição de cada coisa vêm de quem já cuida dela, então a missão nunca diz uma coisa e o jogo outra.

## Capítulos

Há um capítulo por área, nas três regiões. Os passos são sempre nesta ordem:

1. limpar a área;
2. abrir o ralo;
3. consertar, montar ou plantar o que há nela.

Na praça, o conserto e a loja de número 3 são da área 3. O que se monta na feira e no parque pertence à área mais próxima. A loja é um extra: aparece nas missões, mas não segura o capítulo.

Terminar um capítulo paga o que a pessoa ganharia em 45 segundos no ritmo dela, e no mínimo $25. Paga uma vez só. Uma partida de antes das missões entra com os capítulos prontos já pagos, sem dinheiro e sem festa.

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

- **Principal:** a que a pessoa marcou. Sem marca, o tampão quando está solto, ou o primeiro capítulo por fazer da região.
- **Perto de você:** a mais próxima que já dá para fazer, até 25 m. Só troca depois de 3 segundos, para não piscar.
- **Pedido:** o aceito, ou quem está chamando.

A lista é refeita quando algo muda e, no mínimo, uma vez por segundo.

## O cartão na tela

Fica sempre no alto à esquerda, com as três vagas. Vaga sem nada some e o cartão encolhe. O capítulo mostra até três passos: o que acabou, riscado, o da vez e o seguinte. Cada situação tem um ícone e um texto próprios, além da cor. O pedido é a terceira parte: de longe diz quem chama e a quantos metros; de perto, a fala, o prêmio e a tecla; aceito, o andamento.

- **H** esconde o cartão com o resto da interface.
- Em **Opções > Jogo > Missões na tela** a pessoa escolhe completo, só a principal ou desligado.
- As dicas de baixo não falam mais de conserto, loja, área limpa nem de quem chegou: o cartão já diz. Ficaram as que ensinam a jogar.

## O fim de um capítulo

Duas faixas seguidas, sem parar o jogo, na mesma fila das outras: a primeira diz o capítulo, o prêmio, o tempo gasto na área e o que mudou; a segunda apresenta o próximo e a loja que ele libera. Na Pausa, uma linha diz quanto falta para o capítulo mais adiantado, só quando faltam 15% ou menos. Não há contagem regressiva, missão diária nem castigo por parar.

## O caderno e o caminho

**J** (no controle, direcional para baixo) abre o caderno; também há uma placa na Pausa. São seis abas: Capítulos, Consertos, Lojas, Pedidos, Raros e Cidade. Cada linha diz a situação, o preço, a distância e o que a pessoa ganha; a loja mostra a vantagem desde o começo.

**Marcar** uma linha faz dela a principal do cartão. A marcada ganha uma seta em volta da mira, um anel vermelho no mapa e um feixe de luz fraco no lugar. Se ela é de outra região, tudo aponta para o portão. No capítulo, aponta para o passo da vez. Marcar de novo desmarca.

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
