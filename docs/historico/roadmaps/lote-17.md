# Roadmap — Lote 17: Gostoso de limpar

> O histórico concluído vive em `docs/historico/progresso/`.
> Regras do projeto: `CLAUDE.md` · decisões do dono: `docs/historico/DECISOES-DO-DONO.md`

**Tópicos:** 309–328, em `PROGRESSO_ROADMAP_17.md`.

**Meta do lote:** cada ação do jogo dá prazer, a pessoa sempre sabe o que fazer em seguida, e o jogo deixa de parecer feito para criança.

## O que o dono pediu

1. O rodo (Escovão) precisa dar sensação de limpar. Hoje "a sujeira só fica diminuindo".
2. Tirar com a pá e vender na caçamba já são muito bons. O resto tem de chegar nesse nível, com sons novos se precisar.
3. Um cartão fixo de missões, que cite tudo o que há para fazer: banco, padaria e o resto espalhado pelo mapa.
4. Menos cara de criança: música, pessoas e bichos.
5. Corrigir o que apareceu na gameplay gravada.

## O que a gravação mostrou

Vídeo de 26/12/2026, 3min57, nível Ultra, praça de 71,8% a 73,7% limpa. Gancho nível 7 e depois 8, pá nível 7, marreta nível 3.

| Medida | Valor | Tópico |
|---|---|---|
| Pico de som nos trechos com o Escovão | −25 a −29 dB. Só andando: −22,5 dB. Limpar não soa mais forte que andar | 313 |
| Pico de som nos trechos com a pá | −16 dB | 313 |
| Gancho no pneu de trator, quase parado | 9,5 s | 315 |
| Gancho na geladeira, quase parado | 18 s | 315 |
| Gancho no armário, já no nível 8 | 18% em 6 s; daria uns 30 s; o dono desistiu | 315 |
| O que a loja mostrou por $62.571 no gancho | "Alcance: 7,5 m → 7,75 m" | 319 |
| Marreta nível 3 (custou $39.060) | cerca de 0,9 peça por segundo, em poucos golpes | 316 |
| Pá nível 7, no mesmo monte | cerca de 2,4 peças por segundo | 316 |
| Renda do Escovão | $825 em 18 s | 327 |
| Renda da pá no concreto | uns $11 mil em 22 s | 327 |
| Mesa de café ($50) e pipoca ($300) | ainda quebradas com quase 1 hora de jogo e mais de $20 mil no bolso | 320 a 322 |

O volume é do vídeo inteiro misturado. Serve para comparar trechos, não como medida do arquivo de som.

## A receita do que é gostoso

A pá e a venda funcionam porque têm as cinco partes. **Toda ação do lote é conferida contra esta lista:**

1. **Preparo:** a ferramenta carrega, afunda ou estica antes de agir.
2. **Contato:** uma pancada clara de som e movimento no instante certo.
3. **Consequência:** algo sai do lugar, voa, escorre ou cede, na direção esperada.
4. **Subida:** acertos seguidos sobem de tom ou de brilho.
5. **Fecho:** o fim é diferente do meio, com som e imagem próprios.

## Modo direto

1. Um tópico por vez, na ordem, **sem parar entre eles**. Um commit por tópico, com o número no texto, na `main`.
2. Confira sozinho: `make check`, foto ou sequência de fotos no palco e, quando mexer em regra, `make balance`.
3. "Concluído" exige ter visto funcionando. O que só se sente jogando vai para `docs/historico/progresso/relatorios/TESTE-FINAL.md`, com o que olhar e onde.
4. Dúvida pequena: escolha o mais simples, anote em `docs/historico/progresso/relatorios/DECISOES.md` e siga.
5. **Só pare e me chame se:** uma partida antiga deixar de abrir; `make check` não passar depois de 3 tentativas diferentes; o desempenho piorar mais de 5% sem jeito de recuperar; as metas de ritmo não fecharem com os ajustes do 327; ou algo pedir para apagar trabalho meu.

## Regras do lote

1. **Não estrague o que já é bom.** O tempo da pá, a faixa clara dela e a venda peça por peça ficam como estão.
2. **Não suba preço nem resistência.** Baixar pode.
3. Número em `src/configuracao/`, texto em `src/textos/pt-BR/`. Nada solto no código.
4. As regras mudam o estado; desenho, painel e som só leem e reagem aos acontecimentos.
5. Nenhum objeto criado a cada quadro. Gotas, torrões e espuma saem de reservas prontas.
6. Efeito novo obedece às opções que já existem: tremor, balanço, reduzir brilhos e limpar com um clique.
7. Não mude a ordem do sorteio nem a ordem das listas salvas. `versaoDoMapa` não sobe neste lote.
8. Se um arquivo citado tiver outro nome, use o atual e anote. Se o retrato da reforma ainda fizer parte da conferência, grave de novo só nos tópicos que mudam o jogo de propósito.
9. Sem biblioteca nova. Não abra janela na minha tela.
10. Mudou uma regra, atualize o documento dela em `docs/funcionalidades/`.

## O pacote de sons, músicas e modelos

Chega à parte. Os nomes já estão fechados nos tópicos 313, 318, 324 e 325, para bastar copiar por cima.

- **313 e 318 não esperam o pacote:** ligue os nomes novos com os sons provisórios indicados.
- **324 e 325 esperam.** Se o pacote não chegou, faça a parte de código, siga para os outros e volte neles no fim. Só o 328 depende dos dois prontos.

## Índice

| # | Tópico | Tipo |
|---|---|---|
| | **A. Base** | |
| 309 | Ponto de volta e números de hoje | conferir |
| 310 | Defeitos vistos na gravação | corrigir |
| | **B. Limpar** | |
| 311 | O lodo sai em camadas e se junta na frente | trocar |
| 312 | O peso, o brilho e o fecho do Escovão | criar |
| 313 | O som de limpar | trocar |
| 314 | Mancha que parece mancha | corrigir |
| | **C. Tirar, vender e melhorar** | |
| 315 | Gancho em trancos | trocar |
| 316 | Marreta e machado que valem a compra | ajustar |
| 317 | A receita da pá nas outras ferramentas | criar |
| 318 | Vender ainda melhor | criar |
| 319 | A loja mostra o que muda de verdade | trocar |
| | **D. Missões** | |
| 320 | Missões nas regras | criar |
| 321 | O cartão fixo | criar |
| 322 | O caderno de missões e o caminho até elas | criar |
| 323 | O fim de um capítulo | criar |
| | **E. Menos cara de criança** | |
| 324 | Gente e bichos | trocar |
| 325 | Música nova | trocar |
| 326 | Cor, festa e falas | ajustar |
| | **F. Fechar** | |
| 327 | Ritmo e dinheiro | ajustar |
| 328 | Conferir tudo e entregar | conferir |

## Checklist

- [x] **309. Ponto de volta e números de hoje**
- [x] **310. Defeitos vistos na gravação**
- [x] **311. O lodo sai em camadas e se junta na frente**
- [x] **312. O peso, o brilho e o fecho do Escovão**
- [x] **313. O som de limpar**
- [x] **314. Mancha que parece mancha**
- [x] **315. Gancho em trancos**
- [x] **316. Marreta e machado que valem a compra**
- [x] **317. A receita da pá nas outras ferramentas**
- [x] **318. Vender ainda melhor**
- [x] **319. A loja mostra o que muda de verdade**
- [x] **320. Missões nas regras**
- [x] **321. O cartão fixo**
- [x] **322. O caderno de missões e o caminho até elas**
- [x] **323. O fim de um capítulo**
- [x] **324. Gente e bichos**
- [x] **325. Música nova**
- [x] **326. Cor, festa e falas**
- [x] **327. Ritmo e dinheiro**
- [ ] **328. Conferir tudo e entregar**

## Detalhamento

### Tópico 309 — Ponto de volta e números de hoje

**Depende de:** nada.

**Como fazer:**
1. Marca `antes-do-lote-17`. Guarde este arquivo e siga "Ao trocar de lote" em `docs/historico/progresso/README.md`.
2. Rode `make balance` e `make medir` e guarde os números. **Atenção:** a melhoria M31 registrou uma falha do robô (rota `expensive`, praça em 97 minutos, mínimo de 100). Anote se ela continua, para não ser confundida com defeito deste lote.
3. Prepare no palco uma partida igual à da gravação: praça perto de 72%, gancho 7, pá 7, Escovão 9, Força e Velocidade no nível que essa partida teria.
4. Nessa partida, meça pelas regras: segundos para arrancar pneu de trator, geladeira e armário (parado e recuando) e peças por segundo de pá, marreta, machado e gancho.

**Pronto quando:** a tabela de "antes" está no relatório, e os tempos do gancho parado ficam perto dos da gravação.

---

### Tópico 310 — Defeitos vistos na gravação

**Depende de:** 309.

| # | O que acontece | O que deve acontecer | Onde começar |
|---|---|---|---|
| 1 | Sair da barraca abre a Pausa, vista em 1:08 e 3:09. Suspeita: um Esc valendo por dois | fecha a barraca e volta ao jogo. Um Esc, uma ação | `src/aplicacao/abertura/fluxo-das-telas.ts` |
| 2 | A dica "Veja os raros em Progresso" fica na tela o vídeo inteiro | toda dica some em 8 s ou quando é cumprida, e só volta depois de 5 minutos | `src/regras/pedidos/dicas.ts` |
| 3 | A dica "Fale com quem pede" não diz quem nem onde | sai daqui: o cartão de missões mostra nome e distância (321) | `src/regras/pedidos/dicas.ts` |
| 4 | "Limpe em volta: 1473" | sem número solto: "Limpe em volta" e uma barra que enche | `src/regras/reabertura/limpo-em-volta.ts` |
| 5 | A câmera entra na copa e no tronco da árvore (3:32) | a pessoa não atravessa o tronco, e folha a menos de 60 cm da câmera some | `src/regras/jogador/obstaculos.ts` |
| 6 | A luz do poste é uma bola branca enorme de dia | de dia, só a lâmpada acesa. O halo cresce quando escurece | `src/desenho/praca/vida/lampadas-dos-postes.ts` |
| 7 | Hexágonos coloridos parados no chão por minutos, sob árvores e no lodo | confirme se são do papel picado. Se forem, somem em 10 s | `src/desenho/efeitos/` |
| 8 | A linha de medição cobre um texto no pé da barraca | nada fica cortado ou coberto, com a medição ligada ou não | estilos da barraca |

**Pronto quando:** cada linha tem foto de depois, e o item 1 foi repetido 10 vezes com Esc, com E, com o botão Fechar e com o controle.

---

### Tópico 311 — O lodo sai em camadas e se junta na frente

**O que existe hoje:** cada casa da grade perde valor aos poucos e o chão clareia por igual. Não há uma linha entre "aqui passei" e "aqui não", e nada mostra para onde a sujeira foi.

**Por que importa:** o Escovão é o coração do jogo. É a ação mais repetida e hoje a menos sentida.

**Depende de:** 309.

**Alterar:** `src/desenho/lodo/lodo.ts`, `src/desenho/lodo/espuma-da-borda.ts`, `src/configuracao/lodo/escovoes.ts`
**Criar:** `src/desenho/lodo/rolo-de-lodo.ts`, `src/desenho/lodo/rastro-molhado.ts`, `src/configuracao/lodo/sensacao-de-limpar.ts`

**Como fazer:**
1. **Camadas visíveis.** A grade continua guardando 0 a 255. Só o desenho muda: em vez de clarear por igual, mostra três estados com borda nítida: lodo grosso, película fina e limpo. A troca de um para o outro leva 0,12 s.
2. **Faixa reta.** A borda do que foi limpo acompanha a largura do Escovão. Olhando para trás, a pessoa vê a listra que acabou de abrir.
3. **Rolo de lodo.** Um cordão de lama se forma na frente do Escovão e cresce com o que foi tirado: de 2 a 14 cm de altura. É uma malha só, esticada e deformada, na cor do lodo da região.
4. **O rolo se solta.** Ao virar mais de 60 graus, ao soltar o botão ou ao encher, ele se desfaz para os lados em 8 a 14 torrões que somem em 0,8 s. É só efeito: não devolve sujeira ao chão.
5. **Rastro molhado.** A faixa limpa fica brilhando por 1,5 s e seca. No Leve, só a troca de cor.
6. Gotas saem das duas pontas conforme a velocidade. Parado sobre chão limpo não sai nada.

**Não entra aqui:** mudar quanto o lodo resiste ou paga.

**Testes:** a mesma sequência de passos deixa a grade idêntica à de antes. Só o desenho mudou.

**Pronto quando:** numa foto tirada 1 segundo depois de passar, qualquer pessoa aponta por onde o Escovão andou.

---

### Tópico 312 — O peso, o brilho e o fecho do Escovão

**O que existe hoje:** a máquina desliza igual no lodo grosso e no chão limpo, tapa o centro da tela e atravessa carro, armário e pneus. Quando uma parte termina, nada acontece.

**Depende de:** 311.

**Alterar:** `src/regras/lodo/escovao/escovao.ts`, `src/desenho/lodo/cabeca-do-escovao.ts`, `src/desenho/lodo/escovao.ts`, `src/desenho/ferramentas/comum/peso-da-ferramenta.ts`, `src/configuracao/lodo/sensacao-de-limpar.ts`, `src/regras/partida/eventos.ts`
**Criar:** `src/regras/lodo/fechar-bloco.ts`

**Como fazer:**
1. **Peso.** No lodo grosso a máquina treme de leve (até 6 mm), inclina para a frente e chega atrasada na curva. No chão limpo ela solta e desliza. A velocidade da pessoa **não** muda.
2. **Tamanho na tela.** Nenhum nível do Escovão ocupa mais de 22% da altura e 36% da largura da tela, e a mira fica livre. A largura que limpa não muda: a faixa no chão mostra o tamanho real.
3. **Não atravessa.** A cabeça para ao encostar em carro, armário, monte e parede e recua até 60 cm. O lodo que ela já alcançava embaixo da borda continua saindo.
4. **Fecho por bloco.** Cada bloco de 1 × 1 m que fica com menos de 12% do lodo termina sozinho, com um brilho que corre pelo piso em 0,25 s, e avisa com `blocoLimpo`. Não vale para lodo protegido.
5. **Subida.** Blocos seguidos, com menos de 1,2 s entre eles, sobem um tom até 8 notas. É o mesmo tempo do "Sem parar", então os dois andam juntos.
6. Um só "+$" perto da ponta do Escovão soma o que entrou, em vez de vários números.
7. No controle, vibração fraca no lodo grosso e um toque curto no bloco fechado. A opção de tremor desliga.

**Cuidados:** o item 4 muda a regra. A soma do que falta limpar e o pagamento têm de bater no centavo com o lodo tirado à mão.

**Testes:** limpar uma área inteira dá o mesmo total de sujeira de antes; bloco protegido não fecha; salvar no meio e abrir volta igual.

**Pronto quando:** em 10 segundos limpando dá para ver tremor, rolo, rastro e pelo menos 3 blocos fechando, no Escovão 1, 5 e 9.

---

### Tópico 313 — O som de limpar

**O que existe hoje:** um laço (`floorScrub`) sempre igual, tão baixo que limpar não soa mais forte que andar.

**Depende de:** 312.

**Alterar:** `src/configuracao/som/sons.ts`, `src/som/reacoes/reacoes.ts`, `src/som/reacoes/som-de-cada-evento.ts`
**Criar:** `src/som/lugar/escovao.ts`

**Como fazer:** três camadas que tocam juntas e seguem o que está acontecendo.

| Camada | Quando se ouve | Arquivo novo em `public/audio/sfx/` | Provisório |
|---|---|---|---|
| cerda ou borracha no piso | sempre que limpa; o tom sobe com a velocidade | `escovao/atrito_1` a `_3` (laço, 2 s) | laço de hoje |
| lama grossa sendo empurrada | cresce com a espessura do lodo | `escovao/lama_1` a `_3` (laço, 2 s) | passo no lodo, mais grave |
| chiado de chão limpo | a borracha no piso já limpo, bem curto | `escovao/limpo_1` a `_4` (0,2 s) | `plaza/scrub` |
| motor da máquina | do nível 9 em diante | `escovao/motor` (laço, 3 s) | nenhum |
| torrão que se solta | quando o rolo se desfaz | `escovao/torrao_1` a `_5` (0,3 s) | `pullMud`, mais baixo |
| bloco limpo | `blocoLimpo`, subindo de tom | `escovao/bloco_1` a `_3` (0,25 s) | `cleanStep` |

1. O laço entra em 0,08 s e sai em 0,2 s, sem clique.
2. Volume: gravando os dois na mesma partida, o Escovão fica entre 4 e 8 dB acima dos passos, e a pá continua mais forte que ele.
3. No máximo 4 vozes ao mesmo tempo. O bloco limpo cede a vez a prêmio e venda.

**Pronto quando:** as medidas de volume estão no relatório, e o som muda sozinho entre lodo grosso, película e chão limpo.

---

### Tópico 314 — Mancha que parece mancha

**O que existe hoje:** o documento diz que só a mangueira tira mancha. Na gravação, uma sumiu de repente com o Escovão (0:16) e outra não saiu depois de vários segundos (2:54). Mancha e lodo têm a mesma cor.

**Depende de:** 311.

**Alterar:** `src/desenho/lodo/mancha.ts`, `src/regras/ferramentas/mangueira/lavar.ts`, `src/interface/painel/mira/acoes-da-mira.ts`, `src/textos/pt-BR/mira.ts`

**Como fazer:**
1. Descubra no código qual é a regra de verdade hoje e corrija o documento.
2. **Regra nova:** mangueira tira em até 1,2 s. O Escovão também tira, três vezes mais devagar.
3. Mancha ganha aparência própria: óleo escuro com reflexo colorido, limo verde e ferrugem. A forma também muda, para não depender só da cor.
4. Ela encolhe da borda para o centro enquanto sai, com o anel de progresso na mira.
5. Mirando com outra ferramenta, a etiqueta diz "Mancha" e mostra `6` Mangueira.

**Testes:** pagamento único; as duas ferramentas; salvar com meia mancha; o pedido "Lave as manchas" conta dos dois jeitos.

**Pronto quando:** numa foto com lodo e mancha lado a lado, dá para dizer qual é qual.

---

### Tópico 315 — Gancho em trancos

**O que existe hoje:** segura-se o botão e espera-se o anel encher. Parado, puxa com 40% da força. A mira diz "Clique · Arrancar", que não é o que se faz.

**Por que importa:** foi o pior momento da gravação. O dono ficou parado olhando e desistiu do armário.

**Depende de:** 309.

**Alterar:** `src/regras/ferramentas/gancho/gancho.ts`, `src/regras/objetos-grandes/objetos-grandes.ts`, `src/configuracao/ferramentas/comum/ferramentas.ts`, `src/desenho/ferramentas/gancho/corda.ts`, `src/desenho/objetos-grandes/objeto-grande.ts`, `src/textos/pt-BR/mira.ts`
**Criar:** `src/configuracao/ferramentas/gancho/tranco.ts`

**Como fazer:**
1. **O tranco.** Com o gancho preso, segurar estica a corda em 0,8 s, com uma barrinha igual à da pá.

| Quando se solta | Quanto puxa |
|---|---|
| na faixa clara, entre 70% e 90% | o dobro |
| fora dela | metade |
| sem soltar: dá o tranco sozinho no fim | o normal |

2. O gancho continua preso entre um tranco e outro. Não é preciso lançar de novo.
3. Recuar durante o tranco soma 30%. Ficar parado não castiga mais.
4. **O objeto cede.** Em 25%, 50% e 75% ele se arrasta de 15 a 30 cm na direção da pessoa, inclina, espirra lodo e range. O lugar que ele ocupa nas regras só muda quando sai.
5. **O fecho.** No último tranco ele salta, e o som para por 0,08 s antes do baque.
6. A mira diz "Segure e solte na faixa clara" nas 3 primeiras vezes e depois só "Arrancar".
7. Com "limpar com um clique" ligado, os trancos automáticos se repetem.
8. Níveis 10 e 20 continuam como estão.

**Tempos, na partida do 309:**

| Objeto | Hoje, parado | Só segurando | Acertando a faixa |
|---|---|---|---|
| pneu de trator | 9,5 s | até 6 s | até 3,5 s |
| geladeira | 18 s | até 8 s | até 5 s |
| armário | uns 30 s | até 11 s | até 6,5 s |

Em toda a partida do robô, nenhum objeto grande que ele tente arrancar passa de 12 s só segurando.

**Não entra aqui:** monte de madeira, pneu e metal continuam puxando peça a peça.

**Testes:** alvo que acaba com o gancho preso; corda que solta pela distância; salvar no meio; dois objetos no nível 20.

**Pronto quando:** a tabela fecha e uma sequência de fotos mostra o objeto em 4 posições diferentes antes de sair.

---

### Tópico 316 — Marreta e machado que valem a compra

**O que existe hoje:** o documento diz que a marreta rende 50% a mais. Contra a pá na faixa clara, que rende o dobro, ela perde. O dono gastou $39.060 e voltou para a pá.

**Depende de:** 315.

**Alterar:** `src/configuracao/ferramentas/comum/ferramentas.ts`, `src/regras/ferramentas/golpe/golpe.ts`, `src/desenho/ferramentas/golpe/pose-do-golpe.ts`

**Como fazer:**
1. Metas em peças por segundo, com a mesma Força e Velocidade:
   - marreta nível 1 rende pelo menos o mesmo que a pá nível 7 na faixa clara;
   - marreta nível 3 rende pelo menos 25% a mais que essa mesma pá;
   - machado nível 1 rende pelo menos 25% a mais que o gancho nível 7 na madeira.
2. **Não enfraqueça a pá nem o gancho.** Suba o rendimento das ferramentas de golpe.
3. No contato: 0,05 s de pausa na ferramenta, poeira no ponto da batida e rachadura que cresce a cada golpe.
4. A marreta no ponto mais alto pisca a borda, para a pessoa saber que é hora de soltar.
5. O golpe seguinte pode ser pedido 0,15 s antes de o anterior acabar.

**Pronto quando:** um roteiro mede as quatro ferramentas nos níveis 1, 3, 7 e 10 e a tabela cumpre as metas.

---

### Tópico 317 — A receita da pá nas outras ferramentas

**Depende de:** 316.

**Alterar:** a pasta de cada ferramenta em `src/desenho/ferramentas/`, `src/desenho/ferramentas/curvas/`, `src/configuracao/lixo/sensacao-da-puxada.ts`, `src/som/reacoes/reagir-a-ferramentas.ts`

**Como fazer:** preencha só o que falta de cada uma.

| Ferramenta | Já tem | Falta |
|---|---|---|
| pá | tudo | na faixa clara, torrão maior e um "tchac" mais seco. O tempo não muda |
| rastelo | juntar | peso crescendo na mão e um estouro de folhas ao soltar cheio |
| pegador | notas subindo | a garra fecha antes de a peça sair do chão |
| mãos | pegar | o saco balança e pesa, com um puxão curto |
| gancho em monte | puxar | a peça se solta com estalo e rola até a pessoa |
| mangueira | jato | onde bate, a água abre em leque e a sujeira escorre |

1. **Monte que desaba:** nas 4 levas, tremor do monte 0,2 s antes, poeira baixa e um som mais grave a cada leva. A última é a maior.
2. Nada disso muda quanto cada ferramenta rende.

**Pronto quando:** cada ferramenta tem uma sequência de 6 fotos com as cinco partes da receita anotadas.

---

### Tópico 318 — Vender ainda melhor

**O que existe hoje:** é um dos dois melhores momentos do jogo. A peça voa, cai, a moeda sobe de tom e a tampa bate.

**Depende de:** 309.

**Alterar:** `src/desenho/comercio/venda.ts`, `src/desenho/comercio/tampa-da-cacamba.ts`, `src/interface/painel/bolso/total-da-venda.ts`, `src/configuracao/comercio/venda.ts`, `src/som/reacoes/reacoes.ts`

**Como fazer:**
1. Cada material cai com o próprio som: `venda/metal_1` a `_3`, `venda/concreto_1` a `_3`, `venda/pneu_1` a `_3`, `venda/madeira_1` a `_3`, `venda/leve_1` a `_3` (0,3 s). Provisório: `bin/drop-1` a `-4`, com o tom mudado.
2. A caçamba balança a cada queda, mais para peça pesada, e o lixo dentro dela sobe.
3. O total ao lado cresce junto com as moedas e para com um estalo.
4. **Carga cheia:** a tampa bate com mais força, o placar pisca e o texto diz "Carga cheia +10%". Som novo: `venda/cheia` (0,8 s). Provisório: `prizeCount`.
5. A venda continua levando até 2 segundos.

**Pronto quando:** vender 5 peças, meia mochila e mochila cheia são três momentos claramente diferentes em foto e em som.

---

### Tópico 319 — A loja mostra o que muda de verdade

**O que existe hoje:** o gancho mostra só alcance. A pessoa paga $62.571 e lê "+25 cm".

**Depende de:** 315, 316.

**Alterar:** `src/interface/telas/barraca/barraca.ts`, `src/regras/comercio/numeros-das-melhorias.ts`, textos da barraca

**Como fazer:**
1. Cada ferramenta mostra primeiro o que mais se sente, e o alcance em segundo:

| Ferramenta | Linha principal |
|---|---|
| gancho | Força do puxão 172% → 184% |
| pá, machado, marreta | Peças por segundo |
| mangueira | Segundos por mancha |
| rastelo | Folhas por vez |
| pegador | Peças por segundo |
| Escovão | Largura e quantas passadas no lodo desta área |

2. Embaixo, o próximo marco com o que falta: "Faltam 2 níveis: arranca objeto grande com um tranco só".
3. Os números saem das regras. A tela nunca faz conta própria.
4. **Sentir na hora:** nos 10 segundos depois da compra, a ferramenta comprada brilha no cabo no primeiro uso.
5. Se duas ferramentas tiram o mesmo material, a loja diz qual está rendendo mais hoje: "No concreto: sua pá 2,4/s, marreta 3,0/s".

**Pronto quando:** o número mostrado bate com o medido pelas regras em todas as ferramentas, nos níveis 1, 5 e 10.

---

### Tópico 320 — Missões nas regras

**O que existe hoje:** consertos, lojas, ralos, pedidos, portões e raros têm cada um a própria regra. Nada os junta, e quem joga só descobre passando perto.

**Depende de:** 309.

**Criar:** `src/configuracao/missoes/capitulos.ts`, `src/regras/missoes/missoes.ts`, `src/regras/missoes/estado-das-missoes.ts`, `src/textos/pt-BR/missoes.ts`
**Alterar:** `src/regras/partida/estado.ts`, `src/regras/partida/passo.ts`, `src/regras/partida/eventos.ts`, `src/regras/partida/partida-salva.ts`, os arquivos de ida e volta em `src/plataforma/partida-salva/`

**Como fazer:**
1. **Missão é uma leitura do que já existe.** Não repita preço nem condição: pergunte às regras de áreas, ralos, consertos, lojas, pedidos e portões.
2. **Um capítulo por área.** Na praça:

| Capítulo | Limpar | Consertar | Loja (extra) |
|---|---|---|---|
| 1 | Folhas | banco, $15 | Padaria, $70 |
| 2 | Sacolas | mesa do café, $50 | Mercado, $300 |
| 3 | Garrafas | carrinho de pipoca, $300 | Sorveteria, $1.500 |
| 4 | Lama | canteiro, $1.200 | Floricultura, $5.500 |
| 5 | Madeira | balanço, $3.500 | Livraria, $16.000 |
| 6 | Pneus | ponto de ônibus, $10.000 | Barbearia, $48.000 |
| 7 | Metal | poste, $20.000 | Farmácia, $100.000 |
| 8 | Concreto | fonte, $45.000 | Bar, $220.000 |

3. Cada capítulo tem 3 passos obrigatórios: **limpar a área, abrir o ralo e consertar**. A loja é extra: conta no caderno, mas não segura o capítulo, porque as últimas são caras.
4. Depois vêm "Abrir a Feira", os capítulos da feira (área e barracas), "Abrir o Parque", os do parque (área, plantas e brinquedos) e "Soltar o tampão". Leia tudo dos dados de cada região, sem `if` com nome de região.
5. Cada missão responde: título, passo atual, quanto falta, preço, prêmio, lugar no mapa e situação.

| Situação | Quando |
|---|---|
| pronta | dá para fazer agora |
| falta limpar | o chão em volta ainda não deixa |
| falta dinheiro | mostra quanto falta |
| presa | depende de outra coisa, e diz qual |
| feita | concluída |

6. **O que o cartão mostra** sai daqui, em três vagas:
   - **principal:** a missão marcada pela pessoa ou, sem marca, o primeiro capítulo incompleto;
   - **perto de você:** a missão pronta mais próxima, a até 25 m. Só troca depois de 3 s, para não piscar;
   - **pedido:** o pedido aceito, ou quem está chamando e a que distância.
7. **Prêmio do capítulo:** o que a pessoa ganha em 45 s no ritmo dela, no mínimo $25, com a mesma conta dos pedidos. O 327 pode baixar.
8. **Arquivo salvo:** só dois campos novos, os dois opcionais: `trackedMission` e `chaptersPaid`. O resto é calculado.
9. **Partida antiga:** capítulo já completo entra como pago, sem dar dinheiro nem festa em fila.
10. Refaça a conta só quando algo muda ou uma vez por segundo, nunca a cada passo.

**Testes:** partida nova; partida de 72% com banco feito e mesa quebrada; marcar e desmarcar; missão marcada que termina; troca de região; as partidas antigas do robô.

**Pronto quando:** toda área, ralo, conserto, loja, barraca, planta, brinquedo e portão das três regiões aparece em alguma missão. Um roteiro compara as listas e reprova o que ficar de fora.

---

### Tópico 321 — O cartão fixo

**O que existe hoje:** no alto à esquerda só aparece o cartão do pedido aceito, e some depois. A dica de baixo diz "Fale com quem pede" sem dizer quem.

**Depende de:** 320.

**Criar:** `src/interface/painel/missoes/cartao-das-missoes.ts`, estilo em `src/interface/estilos/painel/`
**Alterar:** `src/interface/painel/painel.ts`, `src/interface/painel/pedidos/cartao-do-pedido.ts`

**Como fica:**

```
MISSÕES                              J
Capítulo 2 · Sacolas
  ✓ Limpar a área
  ✓ Abrir o ralo
  ○ Consertar a mesa do café    $50
─────────────────────────────────────
Perto de você
  Carrinho de pipoca   $300 · 18 m
─────────────────────────────────────
Pedido
  Dona Cida está chamando · 12 m
```

1. Fica **sempre** no alto à esquerda, no lugar do cartão do pedido, que passa a ser a terceira parte dele.
2. Vaga sem nada some, e o cartão encolhe. No começo da partida só existe a principal.
3. Largura de até 18% da tela e altura de até 30%. Texto legível em 1280 × 720 com a interface em 100%.
4. Passo cumprido: risca, o próximo entra em 0,3 s, com um som curto. Nada de janela no meio da tela.
5. Feito, falta dinheiro e falta limpar têm ícone e texto diferentes, não só cor.
6. `H` esconde com o resto do painel. Nas Opções, "Missões na tela": completo, só a principal ou desligado.
7. As dicas de baixo que o cartão já cobre deixam de existir. Sobram as de controle.
8. Só escreva no HTML quando o texto mudar.

**Pronto quando:** `make tamanhos` passa e há foto de partida nova, partida de 72%, pedido ativo e as três regiões, sem sobrepor nada.

---

### Tópico 322 — O caderno de missões e o caminho até elas

**Depende de:** 321.

**Criar:** `src/interface/telas/missoes/caderno.ts` e o estilo dela
**Alterar:** `src/aplicacao/abertura/caminhos-entre-telas.ts`, `src/aplicacao/abertura/criar-telas.ts`, `src/aplicacao/abertura/mostrar-telas.ts`, `src/interface/painel/pedidos/seta-do-pedido.ts`, `src/interface/telas/mapa/desenho-do-mapa.ts`, `src/entrada/teclado/teclas.ts`

**Como fazer:**
1. **Tecla `J`** abre o caderno. Hoje ela esconde o cartão do pedido; isso passa a ser só do `H` e das Opções. No controle, use um botão livre e mostre qual é no cartão. Também se chega pela Pausa.
2. Abas: **Capítulos, Consertos, Lojas, Pedidos, Raros e Cidade**. Cada linha traz nome, situação, preço, o que dá para sempre e distância.
3. A loja aparece desde o começo com a vantagem: "Padaria: andar 10% mais rápido".
4. **Marcar:** um botão por linha. A marcada vira a principal do cartão, ganha seta em volta da mira, ícone no mapa e um feixe de luz fraco no lugar.
5. Uma seta de missão por vez. Pedido com tempo tem preferência; a da caçamba continua à parte.
6. O feixe some a menos de 6 m e obedece a "reduzir brilhos".
7. No mapa: ícone de conserto, loja, pedido e portão, com os prontos em destaque.

**Pronto quando:** saindo de uma partida de 72%, dá para achar e consertar a mesa do café usando só o caderno e a seta. Funciona com mouse, só com teclado e só com controle.

---

### Tópico 323 — O fim de um capítulo

**O que existe hoje:** a área fica limpa, toca uma fanfarra e a pessoa volta a procurar o que fazer.

**Depende de:** 322.

**Alterar:** `src/interface/painel/avisos/faixas.ts`, `src/regras/missoes/missoes.ts`, `src/desenho/praca/vida-que-volta.ts`
**Criar:** `src/interface/painel/missoes/fim-do-capitulo.ts`

**Como fazer:**
1. Uma faixa de 4 segundos, sem parar o jogo: nome do capítulo, prêmio, tempo gasto e **o que mudou na praça** ("A praça ganhou pássaros").
2. Logo depois, o cartão apresenta o próximo capítulo com o que ele abre: "Capítulo 3 · Garrafas. Libera a Sorveteria".
3. Entra na fila de avisos que já existe. Nunca duas faixas juntas.
4. Na Pausa, uma linha de estímulo com o que está mais perto de acabar: "Falta 4% para terminar Madeira". Só aparece com 85% ou mais.
5. Nada de contagem regressiva, missão diária ou castigo por parar.

**Pronto quando:** terminar uma área, consertar e ver o capítulo seguinte acontece sem abrir nenhuma tela.

---

### Tópico 324 — Gente e bichos

**O que existe hoje:** cabeça grande, olhos enormes e brilhantes e sorriso aberto o tempo todo. O cachorro e o gato têm sobrancelha e cílio.

**Depende de:** 309 e do pacote de modelos.

**Alterar:** `src/configuracao/moradores/moradores-na-tela.ts`, `src/desenho/moradores/movimentos.ts`, `src/interface/painel/pedidos/retrato.ts`, `docs/referencia/estilo-visual.md`

**O que o pacote traz**, com os mesmos nomes e as mesmas partes separadas, nos três níveis:

| | Hoje | Novo |
|---|---|---|
| altura em cabeças | cabeça grande | adulto com 6,5 a 7 cabeças; Léo com 5,5 |
| olhos | grandes, com brilho | perto da metade do tamanho, sem brilho de desenho |
| boca | sorriso aberto | fechada e neutra |
| roupa | cor pura e lisa | mesma cor, mais gasta, com dobra e tecido |
| cachorro e gato | olho de desenho, cílio | focinho e olho naturais, pelo marcado |

**Como fazer no código:**
1. Copie os modelos e confira se cadeira, braços e pernas continuam encaixando.
2. Aceno só na chegada e quando a pessoa conserta algo perto. No resto do tempo: braço cruzado, mão no bolso, olhar em volta, mexer no celular, ajeitar o óculos.
3. A cabeça acompanha quem passa a até 4 m, sem encarar.
4. Refaça os retratos do cartão com os modelos novos.
5. Em `estilo-visual.md`, troque "como brinquedo" pelo estilo novo: colorido e estilizado, com proporção de adulto.

**Não entra aqui:** trocar quem são os moradores, nem deixar o jogo sombrio ou realista.

**Pronto quando:** foto dos 6 lado a lado com os de antes, nos três níveis, de pé e sentados, sem nada atravessando.

---

### Tópico 325 — Música nova

**O que existe hoje:** cinco faixas a 120 batidas por minuto, alegres o tempo todo.

**Depende de:** 309 e do pacote de músicas.

**Alterar:** `src/configuracao/som/musicas.ts`, `src/som/musica/escolha-da-musica.ts`

**A direção:** groove brasileiro calmo, instrumental, para ficar horas ouvindo: violão de náilon, piano elétrico, baixo redondo, bateria de vassourinha, percussão leve. Pense em samba-jazz e lo-fi de fim de tarde. **Sem** ukulele, xilofone, assobio, palminha, sininho nem coro.

| Arquivo em `public/audio/music/` | Quando toca | Como é |
|---|---|---|
| `menu` | menu e pausa | violão e piano elétrico, sem bateria |
| `game-calm` | 0 a 2 áreas prontas | quase só baixo e acordes longos |
| `game-percussion` | 3 a 5 | entra a bateria leve |
| `game-full` | 6 a 8 | banda completa, ainda relaxada |
| `finale` | final do bueiro | a mesma melodia, maior |
| `market` | feira | samba de roda discreto |
| `park` | parque | violão e flauta grave, bem aberto |

1. As faixas novas têm 96 batidas por minuto e compasso de 2,5 s. Tire o 120 e os 2 s de onde estiverem escritos e leia da tabela.
2. A música fica mais baixa que os efeitos de limpar e tirar. Ela é fundo.
3. Descanso: 60 a 90 s só de ambiente a cada 4 minutos. Hoje são 45 s.
4. A feira e o parque passam a ter faixa própria. Hoje tocam a da praça.
5. Guarde as antigas no projeto, fora do pacote final. O limite de som continua em 28 MB.

**Pronto quando:** as trocas caem no compasso, sem clique na emenda, e `make audio` passa.

---

### Tópico 326 — Cor, festa e falas

**Depende de:** 324, 325.

**Alterar:** `src/configuracao/ambiente/luz-realista.ts`, `src/configuracao/final/cena-final.ts`, `src/textos/pt-BR/moradores-e-pedidos.ts`, `src/textos/pt-BR/painel.ts`

**Como fazer:**
1. **Cor:** na luz Realista, 10 a 15% menos saturação em fachadas, toldos e roupas. Lodo, água, avisos e ferramentas ficam iguais, para continuarem fáceis de ver. A luz Cartoon não muda.
2. **Festa:** papel picado só no fim de capítulo e no fim de região. Conserto e loja ganham luz, som e a coisa funcionando.
3. **Falas:** frase curta de adulto, com humor seco de quem mora ali. Sem diminutivo e sem ponto de exclamação em série. Exemplo: de "Que legal, vamos limpar!" para "Faz três meses que eu não vejo esse chão."
4. Leia todas as falas e avisos e reescreva só os que soam infantis. Liste as trocas no relatório.
5. Nada de palavrão, bebida ou assunto pesado. É um jogo para qualquer idade, só não é um jogo de criança.

**Pronto quando:** seis fotos, 3 níveis com as 2 luzes, na mesma câmera de antes, e a lista de falas trocadas.

---

### Tópico 327 — Ritmo e dinheiro

**Por que importa:** gancho, marreta e prêmios de capítulo deixam a partida mais rápida, e as metas de duração continuam valendo.

**Depende de:** 311 a 323.

**Alterar:** `src/configuracao/lodo/escovoes.ts`, `src/configuracao/missoes/capitulos.ts`, `src/configuracao/lixo/tipos-de-alvo.ts`

**Como fazer:**
1. **Escovão no meio da partida:** da 5ª área em diante, limpar lodo deve render entre 15% e 25% do que rende tirar o material daquela área. Na gravação era perto de 10%.
2. Ensine o robô a usar o tranco, a marreta nova e as missões. Ele acerta a faixa clara em 60% das vezes.
3. Rode `make balance` com 10 sementes e compare com o 309.
4. Se a praça ficar curta demais, ajuste **nesta ordem**, um por vez:
   1. prêmio de capítulo, de 45 s para 20 s de ritmo;
   2. bônus do objeto grande, de 1,5 para 1,25;
   3. aumento da renda do Escovão, até o piso de 15%.
5. Não enfraqueça a pá, não alongue o gancho de volta e não suba preço.
6. Ainda fora da meta: pare e me mostre a tabela, com o que cada saída custaria.

| Meta | Valor |
|---|---|
| Praça só limpando | 1h20 a 1h50 (era 1h50 a 2h20) |
| Praça fazendo tudo | 1h25 a 1h55 (era 2h05 a 2h35) |
| Tempo vendendo | até 12% (era 10%) |
| Maior espera por algo novo | até 8 minutos |
| Tempo parado puxando objeto grande | até 3% da partida |
| Capítulos 1 e 2 completos por quem segue o cartão | nos primeiros 25 minutos |

O dono baixou as três primeiras em 26/12/2026: com gancho, machado e marreta mais fortes a praça ficou mais curta, e deixar o lixo mais duro traria de volta a demora de que ele reclamou.

**Pronto quando:** as metas fecham, com a tabela de antes e depois no relatório.

---

### Tópico 328 — Conferir tudo e entregar

**Depende de:** todos, com o pacote instalado.

**Como fazer:**
1. **Partidas antigas:** todas abrem, com as missões certas e sem prêmio em cascata.
2. **Desempenho:** `make medir` nos 3 níveis. No máximo 5% pior que no 309, sem engasgo novo ao limpar, vender ou arrancar.
3. **Opções:** tremor zerado, reduzir brilhos, limpar com um clique e interface de 50% a 140%.
4. **Controle:** missões, caderno, tranco e venda sem tocar no mouse.
5. **Como jogar:** passos novos para o tranco e para as missões.
6. Documentos: `ferramentas/gancho.md`, `lodo-e-escovao.md`, `som-e-musica.md`, `painel.md`, `moradores-e-bichos.md` e um novo, `missoes.md`, ligado no `docs/README.md`.
7. Atualize o `TESTE-FINAL.md` com o roteiro abaixo.
8. Marca `gostoso-de-limpar`.

**O que o dono vai jogar, em 20 minutos:**

| Onde | O que sentir |
|---|---|
| 5 min de Escovão no lodo grosso | Dá vontade de continuar? O som cansa? |
| um pneu, uma geladeira e um armário | O tranco é divertido na terceira vez? |
| concreto com a pá e com a marreta | A marreta valeu o dinheiro? |
| uma venda com a mochila cheia | Ficou melhor que antes ou exagerado? |
| seguir só o cartão por 5 min | Em algum momento ficou sem saber o que fazer? |
| ficar perto dos moradores com música | Ainda parece jogo de criança? |

**Pronto quando:** `make check`, `make balance`, `make medir`, `make tamanhos`, `make audio` e `make models` passam, e o jogo está pronto para eu abrir.

## Fora deste lote

- Região nova, ferramenta nova ou morador novo.
- Dublagem.
- Missão diária, prêmio por entrar todo dia e qualquer coisa paga.
- Aumentar a duração do jogo.
- Refazer os menus. As telas novas usam as peças que já existem.
