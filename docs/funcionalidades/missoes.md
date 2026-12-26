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

## Onde fica no código

- Números: `src/configuracao/missoes/capitulos.ts`
- Regras: `src/regras/missoes/`
- Arquivo salvo: `trackedMission` e `chaptersPaid`, os dois opcionais.
- Conferência: `npx vite-node scripts/conferir/regras/missoes.ts` falha se algo das três regiões ficar sem missão.
