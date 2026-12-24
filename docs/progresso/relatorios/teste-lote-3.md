# Teste do lote 3 com pessoas (tópico 60)

Roteiro para 5 a 10 pessoas jogarem a praça aberta. **Nada aqui foi feito ainda**: nenhuma pessoa jogou, e o dono do projeto ainda não decidiu "continua", "muda" ou "para" do tópico 53.

## Antes de chamar alguém

1. `make check` passa e `make balance` mostra as três rotas dentro das metas.
2. Abra o jogo (`make dev`) e jogue 10 minutos você mesmo: se algo trava ou quebra, conserte antes.
3. Teste também num PC com vídeo integrado (ou com o Chrome sem placa: `chrome://gpu`). O jogo deve avisar e começar na qualidade mínima.

## Como conduzir

- Uma pessoa por vez, **sem explicar nada**: só "joga e me diz o que achou".
- 20 minutos seguidos, com som. Quem quiser pode ir além.
- Anote, sem corrigir a pessoa: onde ela parou, o que tentou fazer e não conseguiu, onde riu.
- Ao terminar, em desenvolvimento, rode `JSON.stringify(window.__playLog)` no console e cole a linha abaixo.

## Perguntas (as mesmas do tópico 53)

1. Qual atividade foi a melhor?
2. Qual cansou?
3. Em que momento você parou de se divertir?
4. Para onde quis ir e não conseguiu?
5. Você sabia o que fazer a cada momento? O que faltou dizer?
6. Dava para reconhecer a atividade só pelo som, de olhos fechados?
7. Quanto tempo levou a primeira área? (meta: 4 a 8 minutos)
8. Quer jogar mais?

## Registro por pessoa

| Pessoa | Terminou a 1ª área? | Tempo da 1ª área | Atividade favorita | Cansou de | Quer jogar mais? | Placa de vídeo |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |
| 4 | | | | | | |
| 5 | | | | | | |

## Decisão

**Continuar se:** 7 em cada 10 pessoas terminam a primeira área e a maioria pede para jogar mais.

Decisão: ______

## O que ainda não foi conferido (do desenvolvimento)

- Salvar e abrir em cada atividade (grande segurado, varrer, lavar): só testei o caso simples (catar e vender), no Chrome com placa.
- O final no bueiro do meio, o tampão rachando e o redemoinho no lugar certo.
- Todos os sons e músicas: são provisórios e ninguém ouviu.
- Posição do som (ralo, caminhão, rádio), passos de grama e deck, e os detalhes de vida por área limpa não foram feitos.
