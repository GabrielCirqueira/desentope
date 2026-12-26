# Sons dos lotes 9 e 10

51 arquivos `.ogg`, 44,1 kHz, 2,7 MB no total. Ficam nas pastas novas de `public/audio/`, sem trocar nenhum arquivo que já existe.
São `.ogg` e não `.wav` porque em `.wav` dariam mais de 7 MB e estourariam o limite de 25 MB. Os ambientes de hoje já são `.ogg`, então o carregador é o mesmo.

Os volumes já estão equilibrados com os sons do lote 5. Comece com o mesmo volume dos sons parecidos e não normalize os arquivos.

| Arquivo | Variações | Segundos | Quando toca | Acontecimento |
|---|---|---|---|---|
| `sfx/regiao/cortina` | 2 | 0,8 | a 1 descendo, a 2 subindo | `regionEnter`, `regionEntered` |
| `sfx/festa/cidade_limpa` | 1 | 3,6 | fim das três regiões | `cityCleaned` |
| `sfx/festa/regiao_limpa` | 1 | 1,8 | última área da feira ou do parque | `regionCleaned` |
| `sfx/festa/fogos` | 1 | 9,5 | festa final na praça | `FINALE_VIEW` |
| `sfx/conserto/martelada` | 4 | 0,7 | consertar qualquer objeto | `repairDone` |
| `sfx/conserto/barraca` | 2 | 1,7 | barraca crescendo | conserto de barraca |
| `sfx/loja/tabua` | 4 | 0,2 | cada tábua que sai da loja | `shopPlank` |
| `sfx/loja/porta_aco` | 2 | 2,2 | porta sobe, sininho no fim | `shopOpened`, `regionOpened` |
| `sfx/loja/moedas_saltando` | 2 | 1,0 | objeto grande com dinheiro | `bigBonus` |
| `sfx/loja/aluguel` | 2 | 0,7 | aluguel das barracas | `stallRent` |
| `sfx/plantio/plantar` | 2 | 1,8 | plantar árvore ou canteiro | conserto de planta |
| `sfx/plantio/regar` | 3 | 0,8 | regar a muda | `plantWatered` |
| `sfx/carrinho/rodando_loop` | contínuo | 3,6 | empurrando o carrinho cheio | movimento do carrinho |
| `sfx/brinquedos/balanco` | 2 | 2,2 | balanço | `toyUsed` |
| `sfx/brinquedos/gangorra` | 2 | 1,1 | gangorra | `toyUsed` |
| `sfx/brinquedos/escorregador` | 2 | 1,2 | escorregador | `toyUsed` |
| `sfx/brinquedos/coreto` | 1 | 1,9 | subir no coreto | `toyUsed` |
| `sfx/brinquedos/crianca_ri` | 2 | 1,2 | criança aparece no brinquedo | brinquedo consertado |
| `sfx/chamado/oferta` | 1 | 0,6 | morador oferece um pedido | `requestOffered` |
| `sfx/chamado/aceitar` | 1 | 0,5 | aceitar | `requestAccepted` |
| `sfx/chamado/concluir` | 1 | 1,1 | concluir | `requestDone` |
| `sfx/passos/terra` | 4 | 0,3 | andar na terra | passo |
| `sfx/menu/cartao` | 1 | 0,4 | tecla J | cartão do pedido |
| `sfx/feira/vendedor_laranja`, `_pastel`, `_peixe` | 3 falas | 2 a 3 | de vez em quando, na feira com barraca montada | ambiente da feira |
| `ambient/loops/feira` | contínuo | 29 | na feira | `REGION_AMBIENCE` |
| `ambient/loops/parque` | contínuo | 29 | no parque | `REGION_AMBIENCE` |
| `music/feira` | contínuo | 60 | na feira | música |
| `music/parque` | contínuo | 60 | no parque | música |

As músicas têm 120 batidas por minuto e 30 compassos de 2 s, começando no tempo 1. O laço fecha certo com as outras faixas.

## Já existem no projeto, não gere

| Arquivo | O que é | Onde usar |
|---|---|---|
| `sfx/passos/grama_1..4` | passo na grama | grama do parque e da praça |
| `sfx/passos/deck_1..4` | passo na madeira | deck e coreto |
| `sfx/catar/mochila_1..4` | peça chegando na mochila de lona | logo depois de catar, bem baixo |
| `sfx/succao/entrou_1..4` | peça entrando na sucção | cada peça sugada |
| `sfx/varrer/rastelo_loop` | rastelo em uso | rastelo |
| `sfx/varrer/soprador_loop` | soprador em uso | soprador de folhas |

## Licença (copiar para LICENSES.md)

Gerados com ElevenLabs em 25/12/2026, plano pago Starter: efeitos com `eleven_text_to_sound_v3`, falas com `eleven_v4`, músicas com `eleven_music_v2_5`. O sininho da `porta_aco` vem do lote 5. Sem crédito obrigatório. Guardar o comprovante da assinatura.

- **Músicas:** o termo libera jogo vendido enquanto ele tiver faturado menos de US$ 500 mil e a empresa menos de US$ 1 milhão no ano, já sem as taxas da loja. Se passar disso, há 60 dias para trocar de plano. Não pode pôr a trilha no Spotify e afins neste plano.
- **Steam:** marcar na página da loja que o jogo usa conteúdo gerado por IA.
- Termo: https://elevenlabs.io/eleven-music-model-specific-terms
