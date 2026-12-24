# O que sobrou sem uso (tópico 114)

Levantado em 24/12/2026. **Nada foi apagado:** falta o seu sim. Se vier, sai um commit por assunto. Tudo continua no histórico do git.

| Assunto | O que é | Tamanho | Observação |
|---|---|---|---|
| Sons | 101 arquivos em `public/audio/sfx/` que nenhum nome em `config/sounds.ts` toca: `pull` (32), `release` (24), `varrer/rastelo` e `soprador`, `ambience`, `passos/grama` e `deck`, `plaza`, `steps`, `ui` antigos e outros; mais os nomes `sweep` e `scrub` | 2,6 MB | Os passos de grama e deck servem se o mapa ganhar esses pisos |
| Modelos | 56 nomes cadastrados que o jogo não usa (prédios antigos, cercas, pisos, `layer-*`, `clog-*`, balanço, gangorra, coreto e outros), nas duas pastas | 22,1 MB | 19 deles aparecem em `art/layout.py` (1,8 MB): apagar esses impede o mapa de usá-los sem exportar de novo. O gerador em `art/` fica |
| Ícones | 66 em `public/icons/`: lixos, objetos grandes e ferramentas antigas em 3D, `boots`, `sell-price` e os SVG antigos | 0,5 MB | |
| Protótipo do lote 4 | `art/prototipo/` | 9,6 MB | Não vai para o jogo |
| Outros protótipos | `art/prototipo-leve/` e `art/prototipo-lodo/` | 20,3 e 20,5 MB | Fora do que o roadmap pede; o `make luz` cita o primeiro só como referência |
| Código | `walkPlayer`, miniaturas dos raros (`model-thumbnails.ts` e `getRareSheet`), tipo `Rare`, textos `tool.*` (5) | pequeno | |

Não é sobra, apesar do nome: `config/layers.ts` (raros, conquistas e mochila usam), as ferramentas pá, gancho, mangueira e sucção (usadas ao puxar) e `audio/reaction-map.ts` (existe para o TypeScript cobrar som de todo evento). Nenhuma classe de estilo sem uso foi encontrada.

Tamanho hoje: `public/` 75,1 MB e versão final (`dist/`) 80,1 MB.
