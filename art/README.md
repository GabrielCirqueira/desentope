# Arte 3D

Os 84 modelos de `public/models/` são gerados por estes scripts. **Para jogar ou programar, você não precisa mexer aqui.**

| Script | Gera |
|---|---|
| `trash.py` | 25 lixos |
| `tools.py` | 5 ferramentas |
| `layers.py` | 8 blocos de camada, que usam as peças de `trash.py` |
| `scenery.py` | cenário (usa `bike.py` e `newsstand_part.py`) |
| `plaza.py` | praça, calçada, plataforma e bueiro |
| `stations.py` | coleta, loja e prateleira |
| `rares.py` | 24 raros |
| `compose.py` | imagens da praça montada, para conferir |
| `lib.py` e `palette.json` | funções comuns e a paleta única de cores |

## Mudar um modelo

1. Uma vez só: `make art-setup`. Precisa do Python 3.13 ou do `uv`, que baixa essa versão sozinho.
2. Mude o script e rode `make art-one G=trash`. Ele regrava os modelos e a imagem em `previews/`.
3. Rode `make models` para conferir os limites.

Cor nova na paleta muda a textura de todos. Nesse caso, rode `make art` para gerar tudo de novo, senão as paletas ficam diferentes.

Para testar sem trocar os modelos do jogo: `OUT=/tmp/teste make art-one G=trash`.

Nunca edite um `.glb` à mão: a próxima geração apaga a mudança.
