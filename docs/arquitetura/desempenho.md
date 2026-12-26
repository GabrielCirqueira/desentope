# Desempenho
Por que o jogo roda leve, como medir e o que não fazer.

## Os quatro níveis
O Leve usa os modelos antigos. Normal, Alto e Ultra usam os detalhados: muda a nitidez e a distância em que aparece o de perto.

| | Leve | Normal | Alto | Ultra |
|---|---|---|---|---|
| resolução | 70 a 85% | 70 a 100%, sozinha | 100% | 100% |
| modelo de perto até | 2,5 m | 6 m | 25 m | 25 m |
| cenário de perto até (em blocos de 14 m) | nunca | 6 m | 25 m | 32 m |
| reflexo | a cada 3 quadros | a cada 2 | todo quadro | todo quadro |
| sombra | prédios e árvores | tudo | tudo, mais nítida | tudo, mais nítida |

O automático só escolhe Leve ou Normal. O Ultra é sempre escolha de quem joga, em Opções > Imagem > Qualidade, e troca na hora.

A troca é de `src/aplicacao/ligacoes/trocar-qualidade.ts`: os modelos do nível novo carregam com o jogo andando, a cena nova é montada entre dois quadros e a velha é solta com `dispose()`. A partida, o som e as telas não param. Quem usa a cena fala com `cena-trocavel.ts`, que repassa para a que estiver em uso. Se um arquivo falhar, fica o nível de antes.

No automático, `src/desenho/qualidade/placa-de-video.ts` lê o nome da placa, `src/desenho/qualidade/escolha-do-nivel.ts` escolhe e `src/desenho/qualidade/nivel-automatico.ts` vigia. Se ficar lento, o jogo **sugere** baixar. Nunca troca sozinho.

A resolução, essa sim, sobe e desce sozinha: `src/desenho/qualidade/resolucao-que-se-ajusta.ts`.

## Como medir
```bash
make medir
```
Anda 30 segundos por uma rota fixa em cada nível, sem abrir janela, e mostra os quadros por segundo. Rode sem mais nada pesado aberto e compare com a rodada de antes da mudança, na mesma máquina.

Outras medidas:

- `node scripts/medir/troca-de-regiao.ts`: a memória depois de 50 idas e voltas;
- `node scripts/medir/carga.ts`: o tempo de abrir uma partida;
- `node scripts/medir/horas.ts`: horas de jogo aceleradas.

## O que custa caro
1. **Chamadas de desenho.** Cada objeto separado é uma. Coisas iguais vão juntas, por instância; o mapa parado é unido em blocos.
2. **Triângulos.** Os limites por tipo de modelo são conferidos por `make models`.
3. **Criar coisas a cada quadro.** Um vetor novo por quadro parece nada, mas a limpeza de memória vira um engasgo. Crie fora e reaproveite.
4. **Primeira vez.** Um material novo trava a tela quando aparece. Por isso `src/desenho/cena/primeiro-desenho.ts` desenha tudo no carregamento.

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| os níveis e quando sugerir | `src/configuracao/qualidade/niveis.ts` |
| quando cada alvo troca de versão | `src/configuracao/qualidade/distancia-de-desenho.ts` |

## Cuidados
- As metas são 60 quadros por segundo em computador simples.
- Mudou algo no desenho, meça antes e depois. Mais de 5% pior, ache a causa.
- As medidas anteriores estão em `docs/historico/progresso/relatorios/`.
