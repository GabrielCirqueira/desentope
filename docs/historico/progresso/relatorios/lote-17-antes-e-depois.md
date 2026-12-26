# Lote 17: antes e depois

Medido em 26/12/2026. "Antes" é a marca `antes-do-lote-17`.

## Resumo (328)
O robô joga com a mesma semente nas duas versões.

| Medida | Antes | Depois |
|---|---|---|
| Praça só limpando | 2h13 | 1h39 (média de 10 sementes: 1h34) |
| Praça fazendo tudo | 2h16 | 1h39 (média de 10 sementes: 1h36) |
| Cidade inteira só limpando | 3h21 | 2h40 |
| Cidade inteira fazendo tudo | 3h33 | 2h45 |
| Pneu de trator, parado / recuando / na faixa | 9,8 / 4,1 / não havia | 3,6 / 2,8 / 1,7 s |
| Geladeira | 20,8 / 8,6 / não havia | 7,6 / 6,0 / 3,5 s |
| Armário | 29,7 / 12,2 / não havia | 10,0 / 8,4 / 4,1 s |
| Marreta no concreto, nível 1 / 10 (peças por segundo) | 2,4 / 5,0 | 7,7 / 15,9 |
| Machado na madeira, nível 1 / 10 | 16 / 34 | 59 / 124 |
| Pá e gancho em monte | iguais | iguais |
| Quadros por segundo: Leve / Normal / Ultra | 233 / 159 / 112 | 233 / 164 / 118 |
| Testes do robô | 23 de 24 | 23 de 24, com as metas novas |

## Gancho num objeto grande

`npx vite-node scripts/medir/ferramentas.ts`, com 4 áreas limpas, Escovão 9, Força 12, Velocidade 6 e Mochila 10.

| Objeto | Gancho | Parado, antes | Recuando, antes |
|---|---|---|---|
| Pneu de trator | 7 | 9,8 s | 4,1 s |
| Geladeira | 7 | 20,8 s | 8,6 s |
| Armário | 8 | 29,7 s | 12,2 s |

Na gravação foram 9,5 s, 18 s e perto de 30 s.

## Peças por segundo

| Ferramenta e material, antes | Nível 1 | Nível 3 | Nível 7 | Nível 10 |
|---|---|---|---|---|
| Pá no concreto, segurando | 1,47 | 1,80 | 2,50 | 3,03 |
| Pá no concreto, na faixa | 3,90 | 4,83 | 7,33 | 89,47 |
| Marreta no concreto | 2,37 | 2,97 | 4,10 | 4,97 |
| Gancho na madeira, recuando | 13,27 | 16,47 | 45,73 | 55,30 |
| Machado na madeira | 16,13 | 20,00 | 27,73 | 33,57 |

A pá 10 tira uma parte do monte de cada vez, e o roteiro repõe o monte: o número dela não se compara com os outros.

## Robô (`make balance`)

Antes: 23 de 24 testes passam. A falha é antiga (M31), e não deste lote: a rota `expensive` limpa a praça em 1h36m48, e o mínimo é 1h40.

| Rota | Tempo da praça, antes |
|---|---|
| easy | 2h13m18 |
| expensive | 1h36m48 |
| random | 1h50m43 |
| compra ao acaso | 2h15m29 |

## Quadros por segundo (praça, Realista)

| Nível | Antes |
|---|---|
| Leve | 233 |
| Normal | 159 |
| Ultra | 112 |

## Volume do Escovão (313)
Mistura de 5 s de cada situação, com os volumes do jogo e um passo a cada 0,21 s, medida em LUFS com o `ebur128` do ffmpeg. Quanto mais perto de zero, mais alto.

| Situação | Antes (só o laço) | Agora |
|---|---|---|
| passos no lodo | −34,8 | −34,8 |
| passos na pedra | −37,5 | −37,5 |
| Escovão no lodo grosso | cerca de −36 | −28,4 a −29,0 |
| Escovão no lodo fino | cerca de −36 | −29,8 a −30,8 |
| Escovão no chão limpo | cerca de −45 | −32,9 a −34,2 |
| pá | −24,4 a −26,2 | igual |

Medido com os sons do pacote do lote 17. No lodo, o Escovão fica de 4,0 a 6,4 dB acima dos passos no lodo, e a pá continua mais alta que ele.

## Falas trocadas (326)
| Texto | Antes | Agora |
|---|---|---|
| `toy.swing-1` | Balançou! | Ainda aguenta. |
| `toy.swing-plaza` | Balançou! | Ainda aguenta. |
| `toy.slide-1` | Wheee! | Desceu. |
| `toy.seesaw-1` | Sobe e desce! | Sobe e desce. |
| `toy.gazebo` | No coreto! | Boa vista daqui. |
| `toy.cafe` | Um café quentinho. | Café forte. |
| `big.bonus` | Tinha dinheiro dentro! | Tinha dinheiro dentro. |
| `plant.watered` | Regou! Vai crescer mais. | Regou. Vai crescer mais. |
| `result.thanks` | Dona Cida: "Obrigada por devolver a nossa cidade!" | Dona Cida: "Ficou melhor do que era. E olha que eu reclamo de tudo." |
| `city.thanks` | Valeu de coração. A rua, a feira e o parque são de todo mundo de novo. | A rua, a feira e o parque são de todo mundo de novo. Agora é não sujar. |
| `credits.soundsEleven` | Parte dos efeitos gerada com ElevenLabs | Músicas e parte dos efeitos gerados com ElevenLabs |
| `credits.soundsOwn` | Outros efeitos e músicas sintetizados pelo projeto | Outros efeitos sintetizados pelo projeto |
| `repair.thanks` | Valeu! | Valeu. |
| `request.done` | Pedido cumprido! | Pedido cumprido |
| `request.dogFound` | Caramelo foi achado! | O Caramelo voltou para casa |
| `request.cidaDoor` | Não consigo chegar na padaria. Me ajuda com esse lodo? | Faz três meses que eu não vejo esse chão. Abre caminho até a padaria? |
| `request.cidaWatch` | Perdi meu relógio por aqui! | Perdi meu relógio aí no meio. Ainda deve estar andando. |
| `request.manoelCurb` | Preciso do chão brilhando até abrir! | Com a calçada desse jeito eu não abro. Dá um trato nela? |
| `request.manoelSell` | Leva esse lixo todo, por favor? | Enche a mochila e some com isso daqui. |
| `request.leoBall` | Minha bola caiu no monte! | Minha bola entrou naquele monte. Eu não vou lá buscar. |
| `request.leoPiano` | Aposto que você não tira aquele piano! | Duvido que você tire aquele piano. |
| `request.jorgeTomatoes` | Fugiu tudo do caixote! Me ajuda a catar? | O caixote abriu e os tomates foram embora. Me ajuda a catar? |
| `request.leoSlide` | O escorregador tá grudando! | No escorregador ninguém escorrega. Gruda. |
| `request.manoelPicnic` | Vamos fazer um piquenique? Limpa em volta das mesas. | Marquei um piquenique e só depois vi essas mesas. |

O resto foi lido e ficou: avisos curtos, ajuda e nomes já eram neutros.

## Ritmo (327): a praça ficou curta
Robô com 10 sementes (`npx vite-node scripts/medir/ritmo.ts`). Ele agora dá o tranco, acerta a faixa clara do gancho e da pá em 60% das vezes, usa a marreta no alto do golpe e, em "fazendo tudo", segue o cartão de missões.

| Meta | Pedido | Medido | Fecha? |
|---|---|---|---|
| Praça só limpando | 1h50 a 2h20 | média 1h34 (1h30 a 1h39) | não |
| Praça fazendo tudo | 2h05 a 2h35 | média 1h36 (1h18 a 1h40) | não |
| Maior espera por algo novo | até 8 min | 4 min 31 | sim |
| Tempo puxando objetos grandes | até 3% | 2,1% | sim |
| Capítulos 1 e 2 seguindo o cartão | até 25 min | 20 min | sim |
| Lodo sobre o material, da 5ª área em diante | 15 a 25% | 18 a 26% (a 5ª área chega a 26,3% fazendo tudo) | quase |

Os três ajustes que o roteiro permite foram experimentados com 2 sementes e **não ficaram no jogo**, porque nem juntos chegam perto:

| Ajuste | Só limpando | Fazendo tudo |
|---|---|---|
| nenhum | 1h36 | 1h38 (antes de o robô seguir o cartão) |
| prêmio do capítulo de 45 para 20 s | 1h36 | 1h37 |
| e objeto grande de 1,5 para 1,25 | 1h37 | 1h38 |
| e lodo pagando 21% menos | 1h37 | 1h39 |

O que resta mexe no que as regras do lote proíbem, então a escolha é do dono:

| Caminho | Só limpando | Fazendo tudo | O que custa |
|---|---|---|---|
| deixar como está e baixar a meta | 1h34 | 1h36 | a praça dura uns 40 min a menos que antes do lote |
| peças 25% mais duras (com os três ajustes) | 1h46 | 1h48 | montes um pouco mais lentos; ainda fora da meta |
| peças 80% mais duras | 1h55 | 2h03 | quase fecha; montes bem mais lentos |
| peças 130% mais duras | 2h09 | 2h19 | fecha as duas; desfaz boa parte do lote |
| peças pagando 30% menos (com os três ajustes) | 1h40 | 1h41 | menos dinheiro e quase nada de tempo |

Quem nunca acerta a faixa clara leva 1h39 e 1h41: a pressa não vem da habilidade do robô, e sim das ferramentas mais fortes.

**Escolha do dono:** deixar o lixo como está e baixar as metas. A praça só limpando passa a 1h20 a 1h50, fazendo tudo a 1h25 a 1h55, e vender a até 12% do tempo.

Com as metas novas o robô passa em 23 de 24 testes. O que falha é começar pelas áreas mais difíceis: a praça sai em 1h00, e o mínimo dessa rota é 1h10 (era 1h40, e baixou os mesmos 30 minutos da praça). As áreas caras pagam muito logo no começo e o resto cai em minutos; o limite de 14 trancos por objeto grande responde por 8 minutos disso, e o prêmio de capítulo por nada.

## Quadros por segundo, depois (327)
| Nível | Antes do lote | Com o defeito do 310 | Agora |
|---|---|---|---|
| Leve | 233 | 204 | 233 |
| Normal | 159 | 147 | 167 |
| Ultra | 112 (123 repetido hoje) | 95 | 118 |

O defeito: o 310 escondia a folha perto do olho com um descarte no sombreador de todas as superfícies, e a placa passava a pintar também o que está escondido. Agora a folha some nas pontas do modelo.
