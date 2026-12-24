# Som ambiente da praça

A praça começa quase vazia e ganha vida a cada área limpa. Cada som pertence a uma área, e não à ordem, porque a pessoa limpa na ordem que quiser.

Os volumes já estão equilibrados com os efeitos: use os valores das tabelas com os efeitos em 1. `n` é o número de áreas limpas, de 0 a 8. Tudo passa pelo volume "Ambiente" das opções.

## Contínuos (8, em OGG, emendam sem estalo)

| Arquivo | Quando toca | Volume | Posição |
|---|---|---|---|
| vento_loop | sempre | 0,65 + 0,35 × n/8 | não |
| cidade_loop | sempre | 1 − 0,35 × n/8 | não |
| agua_parada_loop | enquanto houver água | 1 − n/8, ou direto pela altura da água | não |
| agua_correndo_loop | ralo aberto, até a água acabar | 0,75 de perto | sim, só o ralo aberto mais próximo |
| passaros_loop | área das folhas limpa | 0,45 + 0,55 × n/8; no final, 0,5 | não |
| conversa_loop | área da madeira limpa | 0,7 | sim, no deck |
| fonte_loop | área do concreto limpa | 1 de perto | sim, na fonte |
| grilos_loop | só no final, com o pôr do sol | 1 | não |

## De vez em quando (13, em WAV mono)

Sorteie a variação sem repetir a última, tom entre 0,96 e 1,04, volume entre 0,8 e 1,1 e um lado ao acaso.

| Arquivo | Quando começa | Intervalo |
|---|---|---|
| passaro_1 a 4 | área das sacolas limpa; com a das garrafas também, dobra a frequência | 6 a 14 s; depois 3 a 7 s |
| cachorro_1 a 3 | área da lama limpa | 20 a 45 s |
| bicicleta_1 a 3 | área dos pneus limpa | 25 a 50 s |
| sino_1 a 3 | área do metal limpa | 60 a 120 s |

No instante em que a área fica limpa, toque o som dela uma vez, 2 s depois do som de área limpa. Assim a pessoa percebe a novidade.

## Licença (copiar para LICENSES.md)

Sons em `ambiente-novo/`: gerados com ElevenLabs Sound Effects (modelo eleven_text_to_sound_v3), plano pago Starter, em 23/12/2026. Uso comercial sem crédito obrigatório.
