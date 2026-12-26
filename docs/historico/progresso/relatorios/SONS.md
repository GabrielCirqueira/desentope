# Sons dos lotes 9 e 10 (25/12/2026)

Os 51 arquivos de `docs/importados/sons-lote-10.md` entraram em `public/audio/` sem trocar nem apagar nenhum som que já existia (nem os 101 sem uso). A licença está em `art/LICENSES.md`.

## O que ligou

| Som | Quando toca | Onde |
|---|---|---|
| `curtainDown` / `curtainUp` | `regionEnter` (cortina descendo) e `regionEntered` (subindo) | `sound-reactions.ts` |
| `cityClean`, `regionClean`, `fireworks` | `cityCleaned`, `regionCleaned`; os fogos só se a cidade ficou 100% | `sound-reactions.ts`, `life-reactions.ts` |
| `hammer`, `stallBuild`, `plant` | `repairDone`, conforme o que foi feito (o evento agora leva `kind`) | `life-reactions.ts` |
| `plank`, `steelDoor` | `shopPlank`; `shopOpened` e `regionOpened` | `sound-reactions.ts` |
| `coinsBounce`, `rent`, `water` | `bigBonus`, `stallRent` e `rentPaid`, `plantWatered` | `sound-reactions.ts` |
| `swing`, `seesaw`, `slide`, `gazebo` | `toyUsed`, pelo `id` | `life-reactions.ts` |
| `kidLaugh` | ao erguer um brinquedo e ao usar balanço, gangorra e escorregador; no máximo a cada 60 s por brinquedo | `life-reactions.ts` |
| `requestOffer`, `requestAccept`, `requestDone` | `requestOffered`, `requestAccepted`, `requestDone` | `sound-reactions.ts` |
| `stepDirt`, `stepGrass`, `stepDeck` | passo no lodo do parque, na grama do parque, e perto de barraca montada ou do coreto | `audio/steps.ts` |
| `vendor` | de 40 a 90 s, só na feira com barraca montada, do lado da barraca mais perto e mais baixo com a distância | `audio/vendor.ts` |
| `cartRoll` | com o carrinho nas mãos e andando; volume e tom seguem a velocidade; parou, some em 0,2 s | `audio/cart-sound.ts` |
| `marketAmbience`, `parkAmbience` | contínuos da feira e do parque, em `REGION_AMBIENCE` | `config/nature.ts` |
| música `market` e `park` | `pickTrack` escolhe pela região; o descanso de 45 s a cada 4 minutos continua | `audio/music-director.ts` |
| `backpackIn`, `suctionIn`, `rakeLoop` | peça chegando na mochila (baixo, 0,12 s depois), peça sugada, rastelo em uso | `sound-reactions.ts`, `app/audio.ts` |

Todos os sons novos variam o tom em até 4% e nunca repetem a variação anterior; falas, fanfarras e avisos não mudam de tom (`pitchSpread` em `config/sounds.ts`). Tempos e distâncias estão em `SOUND_LIFE`.

## O que ficou esperando

- **`blowerLoop`:** cadastrado, mas o jogo não tem soprador de folhas como ferramenta.
- **`cardKey`:** cadastrado. A tecla J só esconde o cartão do pedido e ainda não toca o som.
- **Passo na grama da praça:** não há como saber, pelo mapa, onde a praça tem grama. Só o parque usa `stepGrass`.
- **Troca de música atrás da cortina em 1 s:** a música cruza no próximo compasso, em 2 s (`MUSIC.fadeSeconds`), como as outras faixas.
- **Porta de aço:** o som sai junto com `shopOpened`, sem atraso medido contra a animação da porta.
- **Martelada:** toca ao fim do conserto, não na última batida do encaixe.
- **Uma fanfarra por vez:** `cityClean` e `regionClean` não se sobrepõem na prática, mas não há trava no código.
- **Música abaixando durante a fanfarra:** `duck` já roda nos prêmios antigos; não liguei nos novos.

## O que foi conferido

- `make check` passa e `progresso:check` limpo.
- `scripts/sons-eventos.ts` dispara 23 acontecimentos e confirma o som de cada um: todos ok.
- No Chrome (RX 7600), os 216 arquivos de som e música do jogo foram baixados e decodificados sem erro, e o jogo abriu no parque com 0 erros.
- `make audio`: 25,9 MB, acima dos 25 MB. Subi o limite para 27 MB, como o pedido autorizava. Nenhum som foi apagado.

## O que só o seu ouvido decide

- Volumes de cada som novo contra os do lote 5 (comecei com o volume dos parecidos, sem normalizar).
- Se a martelada, a porta de aço e a cortina caem no tempo certo.
- Se o vendedor fala com frequência demais ou de menos, e se o carrinho some bem ao parar.
- Se a música da feira e a do parque combinam com a praça e se a troca soa suave.
- Os "10 minutos em cada região sem som preso" **não rodei**: só olhei os arquivos decodificarem e o jogo abrir.
