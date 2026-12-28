# Praça viva e efeitos
O que se mexe sozinho na praça e os efeitos de água, poeira e festa.

## O que é
A praça ganha vida conforme fica limpa:

- cada área limpa faz nascer flores em volta das árvores, dos canteiros e dos bancos;
- com um quarto limpo voltam os pássaros;
- com três quartos volta a fonte do norte;
- com tudo limpo, as luminárias acendem.

O que se conserta também se mexe: a pipoca estoura, o jato da fonte sobe, o poste brilha, as vitrines acendem e o café solta fumaça.

Os **efeitos** são o que dura pouco: lascas, gotas, jato, papel picado, fogos.

## Como funciona
- `src/desenho/praca/vida-que-volta.ts` cuida do que depende de limpeza. Chama `src/desenho/praca/vida/flores.ts`, `src/desenho/praca/vida/passaros-e-borboletas.ts`, `src/desenho/praca/vida/agua-da-fonte.ts` e `src/desenho/praca/vida/lampadas-dos-postes.ts`.
- `src/desenho/praca/praca-viva.ts` cuida do que depende de conserto e loja. Chama `src/desenho/praca/vida/jato-da-fonte.ts`, `src/desenho/praca/vida/carrinho-de-pipoca.ts`, `src/desenho/praca/vida/luzes-das-lojas.ts` e `src/desenho/praca/vida/bandeirinhas.ts`.
- `src/desenho/praca/placar.ts` escreve o quanto falta no prédio do norte.
- `src/desenho/efeitos/efeito-continuo.ts` liga e desliga o que dura enquanto o botão está apertado.

Exemplo: o papel picado não cria papel na hora. Uma reserva nasce no carregamento, e cada festa reaproveita as mesmas peças.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| quando flores, pássaros, fonte e luzes voltam | `src/configuracao/lixo/area-quase-limpa.ts` |
| pipoca, jato, poste e vitrine | `src/configuracao/praca/praca-viva.ts` |
| fogos e papel picado | `src/configuracao/final/cena-final.ts` |
| lascas e poeira da puxada | `src/configuracao/lixo/sensacao-da-puxada.ts` |

## Cuidados
- Nada pode ser criado a cada quadro: nem objeto, nem vetor, nem lista. Isso vira engasgo.
- Tudo que pisca ou brilha forte precisa perguntar a `src/desenho/qualidade/reduzir-brilhos.ts` quanto sobra. É uma opção de acessibilidade.
- Coisas iguais, como flores e papéis, saem numa chamada de desenho só. Veja `docs/arquitetura/desempenho.md`.

**Peça que voa:** nenhuma chega a menos de 1,2 m da câmera nem passa de 15% da altura da tela (`src/desenho/ferramentas/golpe/longe-da-camera.ts`). Vale para o que vai à mochila, à caçamba e ao carrinho, para o torrão da pá, as folhas, a madeira que rola e os papéis.
