# Comandos
`make` sozinho mostra a lista, por assunto. Estes são os que se usam mais.

## Todo dia
| Comando | Para quê |
|---|---|
| `make dev` | abre o jogo numa janela, atualizando a cada mudança |
| `make dev-navegador` | o mesmo, no navegador |
| `make check` | tipos, escrita, provas das regras (`npm run regras`), luz e links; rode antes de todo commit |
| `make fix` | formata e corrige o que dá |

## Conferir o jogo
| Comando | Para quê |
|---|---|
| `make balance` | o robô joga tudo e mostra o ritmo |
| `make medir` | quadros por segundo em cada nível |
| `make tamanhos` | procura corte e sobreposição nas telas |
| `make comparar` | põe a tela do jogo ao lado do desenho aprovado |
| `make models` e `make audio` | conferem os modelos e os sons |

## Gerar
| Comando | Para quê |
|---|---|
| `make build` | a versão final, em `dist/` |
| `make pacote-linux` | o programa para instalar no Linux |
| `make luz` | calcula a luz de novo, quando o mapa ou um modelo muda |
| `make art-light` | gera os modelos leves |
| `make fotos-ui` | as fotos do menu e da ajuda |
| `make capas` | as imagens da loja |

## Registro
| Comando | Para quê |
|---|---|
| `make melhoria T="título"` | abre o registro de uma melhoria |
| `make progresso` | atualiza a tabela de progresso |

## Roteiros sem atalho
Ficam em `scripts/`, uma pasta por assunto: `conferir`, `medir`, `robo`, `fotos` e `montar`. A primeira linha de cada um diz para que serve.

Os que usam as regras do jogo rodam com `npx vite-node`; os que abrem o navegador, com `node`:

```bash
npx vite-node scripts/robo/ritmo.ts
node scripts/medir/carga.ts
```

## Sem `make`
Tudo tem um equivalente no `npm`: `npm run dev`, `npm run check`, `npm run balance`. A lista está no `package.json`.

## Cuidados
Medir e fotografar abrem um navegador escondido. Rode um de cada vez: dois juntos dividem a placa de vídeo, e os números saem errados.
