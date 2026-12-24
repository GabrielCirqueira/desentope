# Protótipo do lote 5: a praça imunda

Abrir: `python3 -m http.server 8130 --directory art/prototipo-lodo/www` e depois `http://localhost:8130`.

| Tecla | O que faz |
|---|---|
| Segurar o clique e andar | limpa |
| E | compra a próxima ferramenta |
| M | mede o computador: bordas rápidas, bordas finas e o desenho antigo |
| B | troca o tipo de borda |
| WASD, Shift, Espaço, C | andar, correr, pular, agachar |
| H | esconde os textos |

| Arquivo | O que tem |
|---|---|
| `src/lodo.js` | a grade de sujeira, `wipe` e as ferramentas |
| `src/fast.js` | desenho leve. `LODO_GLSL` é o lodo no chão e na água; `grime`, nas fachadas; `OPT`, as opções medidas |
| `src/main.js` | `scrub`: posição da ferramenta, limpeza, respingos, dinheiro |
| `src/look.js`, `src/world.js` | versão pesada, só para comparar |
| `bake.py`, `pack.py` | gravam a luz e juntam os modelos. Os caminhos são de outra máquina: adaptar |
| `ritmo.py` | simulação dos preços e tempos do roadmap |
| `fotos/` | 1 é o começo e 7 é tudo limpo |

## O que falta nele, de propósito
- Montes e objetos grandes não saem.
- São 4 ferramentas de teste, em formas simples, com preços só para experimentar. Os que valem estão no tópico 91.
- O placar mostra só o lodo. No jogo, ele soma o lixo.
- Usa o mapa do kit, não o atual.
- Montar de novo: `npx esbuild src/main.js --bundle --format=iife --outfile=www/app.js`, com `three` instalado.
