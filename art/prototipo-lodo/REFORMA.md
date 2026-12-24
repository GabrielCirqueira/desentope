# Reforma do desenho: bonito e leve

> A ordem de trabalho que vale é a do ROADMAP do lote 5, tópicos 81 a 83. Este arquivo explica o porquê de cada troca. Os números são da versão sem lodo.

**Problema:** no Alto, a placa Intel integrada faz 18 quadros. O Médio também faz 18, sinal de que o corte entre os níveis não tira o que pesa.

**Causa:** a luz, o reflexo, a sombra de contato e o acabamento são refeitos a cada quadro. A praça é desenhada até 4 vezes por imagem.

**Solução:** o que não muda é calculado uma vez. As regras, os sons, os modelos e a interface não mudam. Só `src/render/` e o que alimenta ela.

## Medição do protótipo

Mesma cena, mesma câmera, 1280 × 720, placa simulada por processador. Serve para comparar uma com a outra, não para prever quadros por segundo.

| | Pesada | Leve |
|---|---|---|
| Tempo por quadro | 1.569 ms | 269 ms |
| Triângulos | 1,55 milhão | 123 mil |
| Chamadas de desenho | 209 | 54 |

Medição na placa real: aperte **M** no protótipo. **Só comece a reforma se a versão leve passar de 60 na Intel do dono.**

## O que troca

| Hoje | Passa a ser | Onde ver |
|---|---|---|
| Sombra de contato calculada na tela | gravada nos vértices e num mapa do chão de 512 × 512, por `bake.py` | `bake.py` |
| Iluminação física com ambiente | conta simples no vértice; no pixel, só sombra e cor | `VS` e `FS` em `fast.js` |
| Céu calculado por pixel | imagem feita na abertura, desenhada por último | `cube` e `sky` |
| Ruído do piso e da parede por pixel | uma imagem de 512 feita na abertura | `detailTexture` |
| Reflexo com a praça toda, todo quadro | 640 × 320, material simples, só cenário e montes, quadro sim, quadro não | `reflect` |
| Sombra com várias leituras | uma leitura com filtro da placa, refeita só quando algo grande sai | `bakeShadow` |
| Composição, brilho e cor em passadas de tela inteira | nenhuma. Tom e cor saem no próprio material | `finish` |
| Suavização por composição | a nativa do navegador, 4 amostras | `antialias: true` |
| Lixo todo no modelo normal | normal até 9 m, leve depois, só o que está na vista | `cull` |
| Cenário com modelos normais | modelos leves, em blocos de 14 m | `chunks` |

## Passos

Um por vez. Em cada um: foto antes e depois, quadros na placa Intel, e parar.

1. **Gravar a luz.** Adaptar `bake.py` ao mapa atual (`src/config/layouts/plaza-base.json`) e aos caminhos do projeto. Criar `make luz`. A saída fica em `public/baked/` e é refeita quando o mapa muda. Precisa de `pip install embreex scipy numpy`. Leva uns 10 segundos.
2. **Material leve.** Levar `VS` e `FS` para `src/render/`, no lugar do material atual do cenário e do lixo. Os números vão para `src/config/look.ts`.
3. **Céu, água e sombra.** Trocar pelos do protótipo e tirar as passadas de tela inteira.
4. **Níveis e resolução.** Uma aparência só, e os níveis mudam pouco:

| | Leve | Normal | Alto |
|---|---|---|---|
| Resolução | 70 a 85% | até 100%, desce sozinha para segurar 60 | 100%, até 1,5 em tela densa |
| Reflexo | 384, a cada 3 quadros | 640, a cada 2 | 1024, todo quadro |
| Sombra | 1024 | 2048 | 4096 |
| Modelo normal até | 5 m | 9 m | 25 m |
| Suavização | 2 amostras ou nenhuma | 4 | 4 |

5. **Limpeza.** Apagar composição, sombra de contato, brilho e os materiais antigos.

## Metas

| Placa | Nível | Quadros |
|---|---|---|
| Intel integrada, 1600 × 900 | Normal | 60, com 1% piores acima de 45 |
| Sem placa | Leve | 30 |
| Por quadro no Normal | — | até 300 mil triângulos e 120 chamadas, somando o reflexo |

**Regra daqui para frente:** toda mudança visual é medida na Intel antes de entrar. Se passar de 1 ms por quadro, precisa do sim do dono.

## Limites do protótipo

- Mapa do kit original, não o atual.
- As áreas que ficam bonitas ao limpar precisam mudar a cor pelo material, não pela luz gravada.
- Os 4 momentos do clima precisam de um céu e de uma cor de sol para cada um. A sombra gravada de contato serve para todos.
- Não tem brilho em volta das luzes. Se fizer falta, usar uma imagem somada no lugar da lâmpada, sem passada de tela inteira.
- Vidro transparente aparece opaco.
