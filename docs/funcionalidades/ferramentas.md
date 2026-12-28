# Ferramentas
As oito ferramentas da barra, as mãos vazias e os níveis que mudam o jeito de usar.

## O que é
| Tecla | Ferramenta | Tira | Preço | Aparece |
|---|---|---|---|---|
| 1 | Escovão | lodo | começa com a pessoa | no começo |
| 2 | Rastelo | folhas | $60 | no começo |
| 3 | Pegador | garrafas | $120 | 1 área limpa na Praça |
| 4 | Pá | lama | $300 | 2 áreas limpas na Praça |
| 5 | Gancho | pneus, metal e objetos grandes | $700 | 4 áreas limpas na Praça |
| 6 | Mangueira | manchas | $1.500 | ao chegar na Feira |
| 7 | Machado | madeira (só ele) | $3.000 | 1 área limpa na Feira |
| 8 | Marreta | concreto (só ela) | $6.000 | ao chegar no Parque |
| X | Mãos | sacos e qualquer coisa solta | de graça | no começo |

Antes da hora a compra é recusada, e a mira diz o que falta. Liberada, não fecha mais. Partida salva antes do lote 21 tem tudo à venda, e nela o gancho também tira madeira e a pá, concreto. A tabela é `src/configuracao/ferramentas/comum/liberacao.ts`.

Cada nível custa 1,9 vez o anterior; na partida nova os mais altos sobem menos, para o último de cada fase caber em 6 mochilas. Até onde dá para comprar (`src/configuracao/ferramentas/comum/tetos.ts`):

| | Praça | 4 áreas | Feira | 3 áreas | Parque | 3 áreas |
|---|---|---|---|---|---|---|
| Rastelo, Pegador, Pá | 3 | 5 | 8 | 10 | 15 | 20 |
| Gancho | | 5 | 8 | 10 | 15 | 20 |
| Escovão | 5 | 8 | 11 | 14 | 17 | 20 |
| Mangueira, Machado | | | 5 | 8 | 12 | 15 |
| Marreta | | | | | 5 | 10 |

Quem já passou do limite fica com o nível. Partida antiga segue no 10, 15 e 20 por região aberta. Todo nível dá 12% mais força e 25 cm mais alcance. Em alguns níveis (**5, 10, 15 e 20**; mangueira, machado e marreta têm os seus) muda o jeito de usar, e um anel colorido aparece no cabo.

Usar a ferramenta errada não tira nada: o jogo diz qual é a certa. Ralo e tampão abrem com qualquer uma.

**Na tela.** A barra de baixo só mostra o que a pessoa tem, com as mesmas teclas. Na barraca, a próxima ferramenta a liberar aparece com cadeado e o que falta; as mais distantes, só a silhueta. No limite, o botão diz "No máximo por aqui" e onde saem mais níveis. Quando algo libera ou o limite sobe, sai um aviso só (`src/regras/ferramentas/comum/novidades-da-barraca.ts`), e, se o dinheiro já cobre a ferramenta nova, a seta leva à barraca.

## Como funciona
1. `src/regras/ferramentas/comum/posse-e-troca.ts` guarda o que a pessoa tem e o que está na mão, e sabe quem tira cada material.
2. `src/regras/ferramentas/comum/gestos.ts` dá o alcance e a potência.
3. A regra de cada uma fica na própria pasta, dentro de `src/regras/ferramentas/`.
4. `src/desenho/ferramentas/comum/ferramenta-na-mao.ts` mostra o modelo, e a pasta `src/desenho/ferramentas/curvas/` tem o movimento de cada uma.
5. `src/desenho/ferramentas/comum/peso-da-ferramenta.ts` faz a ferramenta chegar atrasada na curva, como quem tem peso.

Exemplo de tabela por nível: `[[1, 1], [5, 2], [15, 4]]` quer dizer 1 peça no nível 1, 2 do nível 5 em diante e 4 do 15 em diante. Quem lê é `src/regras/ferramentas/comum/marcos-de-nivel.ts`.

**O conselho.** Diante de um monte, a barra destaca a ferramenta que rende mais ali, com os níveis que a pessoa tem. Se a da mão já serve, só aparece quando a outra rende pelo menos 25% mais. O destaque fica 3 segundos, não muda enquanto se bate e some ao trocar. A regra é `src/regras/ferramentas/comum/sugestao.ts`; ela também diz qual tecla a mira ensina quando a ferramenta é a errada.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| preço, quem tira o quê, força por nível, gesto | `src/configuracao/ferramentas/comum/ferramentas.ts` |
| tecla e ícone da barra | `src/configuracao/ferramentas/comum/barra.ts` |
| o que um nível alto faz | o arquivo `niveis-…` na pasta da ferramenta, em `src/configuracao/ferramentas/` |
| como ela se mexe na mão | `src/configuracao/ferramentas/comum/sensacao-na-mao.ts` |

## Cuidados
- Os códigos (`rake`, `hook`, `sledgehammer`) vão para o arquivo salvo. Não traduza.
- Todo material precisa de pelo menos uma ferramenta que o tire. Senão a praça não chega a 100%.
- Para criar uma ferramenta nova, siga `docs/guias/criar-uma-ferramenta.md`.
