# Mangueira
O jato de água: limpa mancha, lava monte, abre risco no lodo e rega o parque.

## O que é
Segurar o botão solta o jato, que alcança 8 metros. Ele faz quatro coisas:

- **mancha:** sai em até 1,2 s, e o dinheiro entra uma vez só, quando ela some. O Escovão também tira, três vezes mais devagar;
- **monte:** lavar um monte leva 2 segundos no nível 1, e cada peça dele passa a valer 20% a mais;
- **lodo:** abre um risco onde bate, com quatro vezes a força da pessoa;
- **muda do parque:** regar dentro de 60 segundos do plantio faz a árvore nascer maior e paga $120.

O jato também empurra o que é leve.

| Nível | O que muda |
|---|---|
| 5 | o jato abre em leque, e o risco passa de 40 cm para 1 metro |
| 10 | lava junto os montes em volta |
| 15 | lavando um monte, o lodo em volta sai junto |
| 20 | o risco fica da largura do Escovão nível 5 |

## Como funciona
1. `src/regras/ferramentas/mangueira/jato.ts` segue a linha do jato, de 20 em 20 cm, até achar chão, monte ou parede.
2. `src/regras/ferramentas/mangueira/lavar.ts` conta o quanto cada coisa já foi lavada.
3. `src/regras/parque/rega.ts` usa o mesmo jato para as mudas.
4. `src/desenho/efeitos/jato-de-agua.ts` e `src/desenho/efeitos/gotas.ts` desenham a água.

Exemplo: lave um monte de garrafas antes de catar. As garrafas de $6 passam a valer $7,20.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| alcance, tempo de lavar, bônus, força no lodo | `src/configuracao/ferramentas/comum/ferramentas.ts` |
| o que cada nível faz | `src/configuracao/ferramentas/mangueira/niveis-da-mangueira.ts` |
| a rega | `src/configuracao/parque/rega.ts` |

## Cuidados
- O risco do nível 20 é lido da tabela dos escovões. Mudar a largura do Escovão muda o jato junto.
- Um monte pode ficar meio lavado e ser salvo assim. O quanto falta está no arquivo salvo.
