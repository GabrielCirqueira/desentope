# Simulador de Gari: documento do jogo

25/12/2026 · Gabriel Cirqueira Barbosa

Descreve o jogo como ele é hoje. O jogo antigo, de um bueiro só, está na tag `praca-unica`. Os números moram em `src/configuracao/`; se um deles mudar lá, mude aqui.

## Resumo

Uma cidade pequena está coberta de lodo e lixo. **O objetivo é limpar as três regiões e ver a vida voltar.**

- **Gênero:** jogo casual de limpar e evoluir, em primeira pessoa
- **Duração no robô:** praça em 2h09 a 2h17; cidade inteira em 3h18 a 3h28 só limpando, e em 3h35 a 3h42 fazendo tudo
- **Plataforma:** navegador e Linux hoje; Steam e Android depois
- **Preço previsto:** US$ 3 a 5
- **Público:** quem gosta de jogos curtos de limpar e organizar

> **Segure o botão, ande e limpe tudo.**

Não há tempo limite, energia nem como perder. O jogo salva sozinho.

## O ciclo

1. **Limpar:** segurando o botão e andando, o Escovão tira o lodo.
2. **Recolher:** cada material pede a sua ferramenta. A peça vai para a mochila; o lodo não ocupa espaço.
3. **Vender:** segurar **E** perto da caçamba esvazia a mochila peça por peça.
4. **Melhorar:** ferramentas na barraca, e quatro melhorias em cartões, em qualquer lugar.
5. **Devolver a vida:** consertar, reabrir lojas, atender pedidos, montar barracas e plantar.

## Controles

| Ação | Teclado e mouse | Controle |
|---|---|---|
| Andar e olhar | W A S D e mouse | Alavancas |
| Usar a ferramenta | Botão esquerdo, segurando | RT |
| Vender, consertar, abrir, falar, pegar | E | X |
| Trocar de ferramenta | 1 a 8 ou rodinha | LB e RB |
| Mãos | X | Y |
| Correr | Shift | L3 |
| Pular | Espaço | A |
| Agachar e deslizar | Ctrl ou C | B |
| Mapa da cidade | M | Exibir |
| Pausar | Esc | Menu |

"Como jogar", na pausa, tem quatro páginas com fotos: Limpe, Praça viva, Feira e Parque.

## As três regiões

| Região | Abre com | Áreas | Dinheiro do material | O que tem de próprio |
|---|---|---|---|---|
| Praça | começo do jogo | 8 | 1 vez | consertos, 8 lojas, 24 raros, bueiro grande |
| Rua da feira | 6 áreas da praça e $15.000 | 6 | 1,5 vez | carrinho de mão, 8 barracas, lodo roxo |
| Parque | 5 áreas da feira e $60.000 | 6 | 2 vezes | grama, 18 plantas, 4 brinquedos |

O portão se abre segurando E. Depois de aberta, a região também se alcança pelo mapa.

**Área pronta:** não sobra alvo nem raro esperando, e o lodo dela está limpo. Faltando menos de 3% do lodo, o resto sai sozinho.

### Áreas da praça

| # | Área | Resistência | Valor | Peças |
|---|---|---|---|---|
| 1 | Folhas | 8 | 1 | 150 |
| 2 | Sacolas | 16 | 2 | 350 |
| 3 | Garrafas | 31 | 6 | 700 |
| 4 | Lama | 59 | 14 | 1.100 |
| 5 | Madeira | 116 | 31 | 1.500 |
| 6 | Pneus | 227 | 77 | 1.900 |
| 7 | Metal | 443 | 181 | 2.100 |
| 8 | Concreto | 864 | 432 | 2.200 |

São 10.000 peças. A ordem é livre, com uma exceção: **o concreto só solta com 4 áreas limpas**, e a mira diz quantas faltam.

### O que há para tirar

| Tipo | Como sai | O dinheiro |
|---|---|---|
| Lodo | Escovão, passando por cima | na hora, por área |
| Solto | ferramenta do material | mochila |
| Monte | ferramenta do material, peça por peça | mochila |
| Objeto grande | gancho, segurando até arrancar | na hora |
| Mancha | mangueira | na hora |
| Ralo | qualquer ferramenta, depois do resto da área | na hora |

## Ferramentas

A partida começa com o Escovão e as mãos. As outras se compram na barraca.

| Ferramenta | Tira | Preço | O jeito de usar |
|---|---|---|---|
| Escovão | lodo | já vem | andar segurando |
| Mãos | sacolas e soltos de perto | já vêm | mirar e segurar |
| Rastelo | folhas | $60 | andar para trás junta 2,5 vezes mais |
| Pegador | garrafas | $120 | peças em sequência tocam notas; a cada 10, um brinde |
| Pá | lama e concreto | $300 | soltar na faixa clara joga a pá cheia |
| Gancho | madeira, pneu, metal e objetos grandes | $700 | lançar, prender e puxar andando para trás |
| Mangueira | manchas | $1.500 | monte lavado paga 20% a mais |
| Machado | madeira, mais depressa | $3.000 | opcional |
| Marreta | concreto, mais depressa | $6.000 | opcional |

**Níveis:** até 10 na praça, 15 com a feira aberta e 20 com o parque. Cada nível dá mais força e alcance e custa 1,9 vez o anterior. Os níveis 5, 10, 15 e 20 mudam o jeito de usar, e um anel colorido no cabo mostra o marco (`src/configuracao/ferramentas/comum/marcos-de-nivel.ts`).

### Melhorias

| Melhoria | O que faz | Começa | Por nível | Preço inicial | Aumento |
|---|---|---|---|---|---|
| Tamanho | largura do Escovão | 0,55 m | +24% | $22 | ×2,72 |
| Força | quanto cada uso tira | 2 | +35% | $19 | ×2,05 |
| Velocidade | usos por segundo e passo | 1,6 | +9% (passo +4,5%) | $38 | ×3,95 |
| Mochila | peças que cabem | 28 | +25% | $45 | ×2,12 |

Cada região aberta libera mais 5 níveis. Tamanho troca o Escovão: escovinha, vassoura, esfregão, rodo largo, lavadora e máquina gigante. Do Tamanho 10 em diante a faixa cresce pouco e a limpeza fica mais forte.

**Sem parar:** limpando sem interromper, o lodo paga até 1,5 vez.

## A praça viva

- **Consertos (8):** com o lodo e o lixo limpos em volta, segurar E conserta, de $15 a $45.000. Com um morador por perto, 10% volta como caixinha. O banco, primeiro conserto, não espera as manchas. As peças consertadas se usam: sentar no banco, ligar a fonte, acender o poste.
- **Lojas (8):** a área pronta libera a loja. Segurar E solta as tábuas com o pé de cabra e sobe a grade. Cada loja dá uma vantagem para sempre e junta aluguel por até 8 minutos, pago a quem passa na porta.
- **Moradores (4):** Dona Cida, Seu Jorge, Seu Manoel e Léo chegam aos poucos, andam, acenam e fazem pedidos.
- **Pedidos (20, 10 na praça e 5 em cada outra região):** quem tem um sinal amarelo pede algo; E aceita. Um cartão mostra a meta e uma seta aponta o lugar. O prêmio vale 75 segundos de ganho, no mínimo $25.
- **Caramelo e o gato:** achado, o cachorro acompanha a pessoa e late perto de um raro. Dá para fazer carinho.
- **Festa:** a oitava loja junta todos em volta da fonte, com a faixa "A praça voltou!".

| Loja | Vantagem |
|---|---|
| Padaria | anda e corre 10% mais rápido |
| Mercado | mochila 15% maior |
| Sorveteria | "Sem parar" espera 0,8 s a mais |
| Floricultura | consertos 15% mais baratos |
| Livraria | o mapa mostra quantos raros faltam |
| Barbearia | pedidos pagam 25% a mais |
| Farmácia | Força 10% maior |
| Bar do Zé | carga cheia paga 20% a mais |

## A rua da feira

- **Carrinho de mão:** E pega e solta. Cabe 4 mochilas, puxa o que a pessoa recolhe a até 6 m e, cheio, paga 25% a mais na caçamba. Não sobe escada. Longe dele, segurar E por 1 s o chama.
- **Barracas (8), de $400 a $2.600:** segurar E monta em etapas. Fruta e peixe aumentam o preço de dois materiais em 8%; pastel deixa o passo 5% mais rápido. Montada, a barraca ganha vendedor, fregueses e aluguel.
- **Objetos grandes:** piano, fliperama, sinuca e máquina de lanche soltam moedas ao sair.

## O parque

- **Grama:** nasce amassada sob o lodo e levanta por onde se limpa.
- **Plantar (10 árvores e 8 canteiros):** pago com **adubo**, que vem das folhas e da lama vendidas ali. Regada em até 60 s, a muda fica 15% maior e paga $120.
- **Brinquedos (4):** balanço, escorregador e gangorra se montam; o coreto já está lá. E usa, andar sai.
- **Osso do Caramelo:** num dos pedidos, ele leva a pessoa até o monte certo.

## Final

1. **Bueiro da praça:** com as 8 áreas prontas, o tampão do meio solta, a água vira um redemoinho e a praça seca. O jogo continua.
2. **Cidade limpa:** cada região limpa mostra a faixa e o antes e depois. Com as três, os moradores se reúnem na fonte e abre a tela final.
3. **Cidade 100%:** com todos os consertos, lojas, barracas, plantas e brinquedos feitos, há fogos e um troféu. Dá para continuar andando.

## Raros e conquistas

Cada área da praça esconde 3 raros, 24 no total, que vão para a prateleira perto da barraca. A poucos metros de um escondido há um som e um brilho.

São 31 conquistas: peças recolhidas (4), áreas da praça (8), tipos de Escovão (4), todos os raros, melhoria no máximo, praça em menos de 2 horas, consertos, lojas, Caramelo, 20 pedidos, brinquedos, barracas, plantas, abrir cada região, Cidade limpa e Cidade 100%.

## Ritmo

As metas de `make balance` ficam em `src/configuracao/partida/metas-de-ritmo.ts`. Medição de dez sorteios em `progresso/provas/F41/saida.txt`.

| O que | Meta | Medido |
|---|---|---|
| Praça só limpando | 1h50 a 2h20 | 2h09 a 2h17 |
| Praça fazendo tudo | 2h05 a 2h35 | 2h17 a 2h25 |
| Cidade só limpando | 3h a 3h50 | 3h18 a 3h28 |
| Cidade 100% | 3h30 a 5h | 3h35 a 3h42 |
| Primeira compra | até 60 s | 49 s |
| Maior espera entre compras | até 8 min | 7,3 min |

São números do robô. Uma pessoa tende a ser mais lenta.

## Visual e som

Formas simples, cores chapadas e luz de fim de tarde. No começo o lodo cobre tudo; conforme limpa, voltam as cores, as flores, a água, os bichos e as pessoas. Três níveis de qualidade: Leve, Normal e Alto, ou automático.

Efeitos e ambiente gerados com ElevenLabs; a feira, o parque e a festa têm música própria. Licenças em `art/LICENSES.md` e `public/audio/LICENSES.md`. A página da loja precisa declarar o uso de conteúdo gerado por IA.

## O que fica de fora

Funcionários e automação, veículos para dirigir, multiplayer, simulação real de água e versão para consoles.

## Decisões em aberto

- Nome: **Simulador de Gari**. Falta consultar o INPI (existe um "Gari Simulator" no itch.io).
- Nome em inglês para a Steam.
- Preço exato.

## Concorrentes

| Jogo | O que faz | Diferença deste jogo |
|---|---|---|
| [DrainSim](https://store.steampowered.com/app/2963800/DrainSim/) | Várias fases, água realista, US$ 14,99 | Mais curto e barato, e a cidade volta à vida |
| [GLUGTOWN](https://itch.io/t/7380611/glugtown-unclog-the-drains-and-watch-a-flooded-town-drain-away-free-browser-demo) | Cidade com muitos bueiros | Ferramentas com gestos próprios |
| [Empty The Lake!](https://store.steampowered.com/app/5291460/Empty_The_Lake/) | Esvaziar um lago | Arrancar lixo, não bombear água |
