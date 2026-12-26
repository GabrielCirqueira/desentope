# Protótipo visual e de movimento

Alvo do lote 4. Usa os modelos e os sons do próprio jogo, sem nenhuma textura ou modelo novo. Não faz parte do jogo e não entra no pacote final.

## Abrir

```
cd art/prototipo/www && python3 -m http.server 8130
```

Depois, abra `http://localhost:8130`. **B** troca entre "como está hoje" e a proposta. **Q** troca alta e leve. **V** liga e desliga o balanço. **H** esconde os textos.

## Arquivos

| Arquivo | O que tem | Tópicos |
|---|---|---|
| `src/look.js` | céu, luz, material, água e acabamento. Números em `LOOK` | 63 a 66 |
| `src/world.js` | montagem em blocos e cidade ao longe | 67 |
| `src/player.js` | movimento e câmera. Números em `MOVE` | 68 e 69 |
| `src/main.js` | mão, catar, som e modo "antes" | 69, 74 e 77 |
| `fotos/` | resultado esperado | todos |
| `www/` | versão pronta para abrir | — |

Para mudar e montar de novo: `npx esbuild src/main.js --bundle --format=iife --outfile=www/app.js`, com `three@0.186.1`.

## Limites

- É referência de resultado. Falta tratamento de erro, tipos e a organização do projeto: não copie direto.
- Foi testado com three.js 0.186.1. O jogo usa outra versão: confira nomes e efeitos.
- O mapa é o do kit original, não o atual do jogo.
- As cores do modo "antes" são uma imitação das capturas do dono, não o código do jogo.
- Quadros por segundo **não foram medidos com placa de vídeo**. Medido: cerca de 215 chamadas e 1,6 milhão de triângulos por quadro no Alto, somando reflexo e sombra de contato.
