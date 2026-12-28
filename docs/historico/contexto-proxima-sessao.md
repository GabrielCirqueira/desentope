# Contexto para a próxima sessão

Atualizado em **28/12/2026**, no commit `b68a1fc0`. Leia isto depois do `CLAUDE.md`. Se houver commit mais novo no `git log`, ele vale mais que este texto.

## 1. Onde o projeto está

"Simulador de Gari": jogo 3D em primeira pessoa, em TypeScript e Three.js. Limpa-se a Praça, depois a Feira e o Parque. Lotes 1 a 21 no código, tudo na `main` e enviado.

- **Lotes 17 a 20:** terminados. Sobrou o 350 (parcial): na Feira, os caixotes de garrafa se destacam pouco do chão.
- **Lote 21 (377 a 391), "cada lugar com as suas ferramentas":** 377 a 390 prontos. O **391 está aberto** e espera uma decisão do dono (seção 2). As caixinhas de `roadmaps/lote-21.md` não foram marcadas; vale o `PROGRESSO_ROADMAP_21.md`.
- **Fora dos lotes:** a última melhoria é a M46.
- **O dono já joga e grava vídeos.** Os lotes 19 a 21 nasceram dessas gravações. O `TESTE-FINAL.md` ainda diz que ninguém jogou e não tem roteiro do lote 21.

## 2. O que espera o dono

1. **Ritmo do lote 21.** `make balance` reprova 14 de 30, e os ajustes que o roteiro permite só encurtam mais. Não mude meta, preço nem resistência sem resposta.

   | Medida do robô | Hoje | Meta |
   |---|---|---|
   | Praça | 54 min | 75 a 110 min |
   | Cidade | 1h44 | 2h05 a 3h |
   | Maior espera por algo novo | até 10 min | até 8 min |
   | Pegador liberado, em duas ordens | 15 a 24 min | até 12 min |
   | Tempo vendendo | até 33% | até 13% |

   Causa anotada no 382: sem ferramenta cara para juntar dinheiro, ele vira melhoria (379 e 380).
2. **Lama no Leve.** Ela ainda é uma folha na linha da água e parece flutuar. Foi oferecido dar altura a ela, com algum custo de velocidade. Sem resposta.
3. **Pacote do Linux.** O de `dist-linux/` é de 27/12, anterior à M46 e ao lote 21, e nunca foi aberto. Refaça com `make pacote-linux`.
4. **Partida inteira e horas seguidas** (tópicos 245 e 252): são do dono.

## 3. O que falta ver no jogo

Feito, com tipos e testes, mas não visto na tela:

- **386:** altura do lixo acima da lama, aviso de recusa e cinza do mirado.
- **387:** lixo voando para o carrinho, "Segure E: chamar o carrinho" e a seta da caçamba.
- **389 e 390:** nada foi visto; os dois tópicos eram sem foto.
- **383 e 384:** portão do Parque por dentro, cena final do Parque e botão que leva ao portão.
- **385:** as sobras de lama ainda têm dentes finos nas laterais. A beirada grande foi vista de um ângulo só.
- **388:** copas pardas no Parque limpo; o monte de lama é o que menos se destaca.
- **Lote 20:** cores de roupa (pegam também nas mãos), Escovão sumindo com o carrinho e aba dobrando perto da barraca.

Os sons novos dos lotes 17 a 19 foram ligados sem ninguém ouvir.

## 4. Como o dono quer que se trabalhe

- **Não pare no meio.** "Faça tudo" é um item atrás do outro, sem perguntar "quer que eu continue?". Relatório só no fim, curto.
- **Seja rápido.** A maior reclamação é a demora. O dono confere jogando: nada de partida longa nem medição repetida.
- **O jeito rápido dos lotes 20 e 21** (tipos e testes do que mudou em cada tópico, `make check` no fim do bloco, robô e quadros no fim do lote) vale **só quando o roteiro do lote disser**. Fora dele, vale o `CLAUDE.md`.
- **Faça só o pedido**, sem mudança extra.
- **Fale simples:** o que mudou, o que foi visto e o que não foi. Não chame de resolvido o que só foi conferido de um ângulo. No lote 20 a lama foi corrigida só de perto, e o dono descobriu jogando.
- **Commit e push sem esperar cobrança** quando a tarefa fecha.

## 5. Regras que valem sempre

- Só a branch `main`, sem `push --force`, `reset --hard`, `stash` nem reescrever commit enviado.
- Commit curto (`feat:`, `fix:`, `docs:`, `balance:`...), com o número do tópico ou da melhoria e a linha `Co-Authored-By` do modelo em uso.
- Nunca apague modelos, sons ou arquivos antigos sem pedir. Não suba preço nem resistência: "não deixe o lixo mais duro".
- Os jogos salvos têm de continuar abrindo.
- Sem biblioteca nova. Teste novo só quando o roteiro ou o dono pedir.
- Não mexa em `settings.json`, permissões, driver ou sistema. Não abra janela na tela do dono. Pare só processo que você iniciou, pelo PID. **Nunca derrube o `make dev` do dono, na porta 5280.**
- Nome, e-mail e dados do dono não vão para serviço externo.
- Pacote `.zip` novo: extraia numa pasta temporária, leia, copie o que serve e guarde o zip em `arquivo/pacotes/`, que o git ignora.
- `scripts/arquivo/tmp-barraca.ts`: o sistema bloqueou a remoção. Não tente de novo.
- Havia uma segunda IA em `/home/gabriel/dev/desentope-2`. Não escreva lá. Se ela voltar, leia `REGRAS-DUAS-IAS.md`.

## 6. O que saber antes de mexer

- **Partida antiga e partida nova são diferentes desde o 377.** A partida guarda a versão do mapa: as salvas antes usam o mapa 1, com tudo à venda; as novas usam o mapa 2, com ferramenta e nível liberados por fase. Toda mudança de lixo, preço ou ferramenta tem de valer nas duas. Tabelas em `src/configuracao/partida/areas-por-mapa.ts`; liberação e tetos em `src/configuracao/ferramentas/comum/`.
- **Partida do dono:** há uma cópia de 27/12 em `art/ensaios/partida-guardada/partida.json`. Não apague. O 377 cita outra em `~/.config/simulador-de-gari-copia-antes-do-lote-21/`, mas ela não foi encontrada nesse caminho em 28/12. A original fica na pasta de dados do programa no Windows: não escreva nela.
- **Validação do arquivo salvo:** já recusou uma partida boa por causa de um capítulo pela metade (M45). Mexeu ali, teste também partidas pela metade.
- **Lama:** no Normal e no Ultra há uma malha fina de 12 m em volta de quem joga (`manto-de-lama.ts`) e uma larga no resto da região (`manto-de-longe.ts`). Mexeu numa, olhe de perto **e** de longe. O Leve só tem a folha.
- **Gráficos:** três níveis (Leve, Normal, Ultra), cada um com os próprios modelos, e luz Realista ou Cartoon. Ver `docs/funcionalidades/graficos.md`.

## 7. Conferir sem perder tempo

- **`make check` em partes, ao mesmo tempo:** `types`, `lint`, `luz:check`, `pastas:check`, `links:check` e `arrumado` (com `npm run -s`), mais `npm run -s regras -- --maxWorkers=4`.
- **Dois testes falham com o computador cheio** e passam sozinhos: o da máscara da lama e o de peças por segundo da pá. Rode só o que falhou antes de procurar defeito.
- **Foto do jogo:** crie `scripts/provas/itens/F99a.ts` e rode `node scripts/provas/prova.ts F99a`. Com letra no fim, a foto vai para `art/ensaios/F99a/`, fora do git. Apague o script depois. Exemplos em `art/ensaios/apoio/`. Variável de ambiente não chega ao script, porque ele roda no Windows: escreva o valor nele.
- **Quadros por segundo:** `NIVEIS=ultra TELA_DEV=PartidaFeira node scripts/medir/quadros.ts "rótulo"`, com o `make dev` aberto e sem mais nada rodando. Com servidor próprio ele falhou duas vezes na Feira. Não edite `src/` durante a medição, porque a página recarrega.
- **O número varia muito de uma hora para outra:** a mesma Feira já deu 122 e 106. Para saber o custo de uma mudança, meça com e sem ela em seguida.
- **Olhe a foto em tamanho real:** a miniatura já escondeu buracos na lama.

## 8. Registrar

- Tópico: `progresso/PROGRESSO_ROADMAP_N.md` e a caixinha do roteiro. Melhoria avulsa: `make melhoria T="título"`, preencha e troque 🔄 por ✅ nos dois arquivos.
- Depois rode `npm run -s progresso:check`. Mudou o jogo, mude o documento dele em `docs/funcionalidades/`.
- Em **Verificação**, só o que foi rodado ou visto. O resto vai em **Pendente**.

## 9. Onde está cada coisa

| Quero saber | Olhar em |
|---|---|
| Como o projeto funciona | `docs/arquitetura/visao-geral.md` |
| Um assunto do jogo | `docs/funcionalidades/` |
| Decisões e metas do dono | `docs/historico/DECISOES-DO-DONO.md` |
| Roteiros dos lotes | `docs/historico/roadmaps/` |
| O que foi feito em cada tópico | `docs/historico/progresso/` |
| Roteiro para o dono jogar | `docs/historico/progresso/relatorios/TESTE-FINAL.md` |
| Todos os comandos | `docs/comecar/comandos.md` |

Pontos de volta no git: `antes-do-lote-5` a `antes-do-lote-10`, `antes-do-lote-17` a `antes-do-lote-20`, `codigo-arrumado` e `gostoso-de-limpar`. O lote 21 não tem marca; o commit anterior a ele é o `6e5a4b45`.

## 10. Por onde começar

1. `git status` e `git log --oneline -5`: confira se algo mudou depois deste texto.
2. Leia o `CLAUDE.md` e o 391 no `PROGRESSO_ROADMAP_21.md`.
3. Se o dono trouxe pedido novo, faça o pedido. Se não, a pendência principal é a decisão do ritmo.
