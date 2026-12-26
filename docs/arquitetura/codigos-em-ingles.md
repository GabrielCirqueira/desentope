# Códigos que ficam em inglês

O código do jogo é em português, mas alguns nomes entre aspas não podem mudar: eles estão gravados na partida de quem joga, no nome de um arquivo de modelo ou de som, ou na chave de um texto. Trocar um deles estraga partida salva ou faz o jogo procurar um arquivo que não existe.

**Regra:** se o código está nas tabelas abaixo, fica como está. Se só vive dentro do código, vai para o português.

## Na partida salva

O arquivo salvo tem o próprio formato em `src/plataforma/partida-salva/formato.ts`. Os nomes dos **campos** só existem lá. Os **valores** abaixo aparecem também no resto do jogo.

| Código | Em português | Onde mais aparece |
|---|---|---|
| `plaza`, `market`, `park` | praça, feira, parque | textos, mapas, luz gravada (`public/baked/`) |
| `scrubber` | escovão | modelo, som, ícone, texto |
| `hands` | mãos | ícone, texto |
| `rake` | rastelo | modelo, som, ícone, texto |
| `grabber` | pegador | modelo, som, ícone, texto |
| `shovel` | pá | modelo, som, ícone, texto |
| `hook` | gancho | modelo, som, ícone, texto |
| `hose` | mangueira | modelo, som, ícone, texto |
| `axe` | machado | modelo, som, ícone, texto |
| `sledgehammer` | marreta | modelo, som, ícone, texto |
| `size`, `strength`, `speed`, `backpack` | punhado, força, velocidade, mochila (melhorias) | textos, ícones |
| `leaves`, `bags`, `bottles`, `mud`, `wood`, `tires`, `metal`, `concrete` | folhas, sacolas, garrafas, lama, madeira, pneus, metal, concreto | textos, sons, estilos (`data-layer`) |
| `loose`, `pile`, `big`, `dirt`, `drain` | solto, monte, objeto grande, sujeira, ralo (tipos de alvo) | pastas de modelos |
| `clover` a `fossil` (24 raros) | trevo a fóssil; a lista está em `src/configuracao/raros/raros.ts` | modelos, textos |
| `none`, `plug`, `draining`, `done` | nenhuma, tampão, escoando, acabou (etapas do final) | |
| `none`, `offered`, `accepted` | nenhum, oferecido, aceito (etapas do pedido) | |
| `none`, `repair`, `shop`, `gate` | nada, conserto, loja, portão (o que E segura) | |
| `chapter`, `repair`, `shop`, `gate`, `plug` | capítulo, conserto, loja, portão, tampão (começo do código da missão marcada: `repair/plaza/1`) | |
| `cida`, `jorge`, `manoel`, `leo` | os moradores | modelos, textos |
| `wipe`, `pull`, `sell`, `buy`, `collection`, `run`, `pile`, `big`, `drain` | esfregar, puxar, vender, comprar, coleção, correr, monte, grande, ralo (o que a pessoa já fez) | dicas (textos) |

## Guardados fora da partida

| Código | O que é |
|---|---|
| `save`, `settings`, `quality.auto`, `best.v5`, `achievements`, `samples.v1` | os nomes dos arquivos guardados |
| as chaves de `SETTINGS`, em `src/configuracao/partida/opcoes.ts` | as opções de quem joga (`fovDegrees`, `showHints`, `uiScalePercent`...); também são a chave dos textos `options.` |
| `ALL_RARES` e as outras de `src/configuracao/conquistas/conquistas.ts` | conquistas, com o mesmo código na Steam |
| `light`, `normal`, `high`, `ultra`, `auto` | níveis de imagem; `models-light`, `models-detail` e `models-detail-far` são pastas |
| `level`, `gpuName`, `rule` | o nível de imagem que o jogo escolheu sozinho |

## Arquivos do jogo

| Código | Onde |
|---|---|
| nomes de modelo (`trash-bag-black`) e das partes dentro deles (`ramp`, `grate`, `slot-01`) | `public/models/`, `src/configuracao/cena/modelos.ts` |
| nomes e caminhos de som | `public/audio/`, `src/configuracao/som/sons.ts` |
| campos do mapa (`position`, `rotationY`, `cells`...) | `src/configuracao/regioes/mapas/*.json` |
| campos da luz gravada | `public/baked/` |
| chaves de texto (`tool.rake`) | `src/textos/pt-BR.ts` |
| nomes dos ícones | `src/interface/pecas/` e os que saem de `art/geradores/icones` |

## Do navegador e das bibliotecas

Nomes do Three.js, do HTML, do CSS, das teclas (`KeyW`, `ShiftLeft`) e do Electron não são nossos e ficam iguais.

## Na dúvida

Procure o código entre aspas em `src/`, `public/` e `scripts/`. Se aparecer num `.json`, num `.glb`, num caminho de arquivo ou em `formato.ts`, ele fica.
