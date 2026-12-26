# Contexto para a próxima sessão

> **25/12/2026, fim do dia:** o código está terminado (tag `pronto-para-jogar`). 51 dos 53 itens de `FALTA.md` estão prontos; o F45 (horas seguidas) e o F52 (partida inteira olhada) ficaram com o dono, que vai jogar. O roteiro dele é `progresso/relatorios/TESTE-FINAL.md`. O próximo trabalho é o que ele anotar lá. O que vem abaixo é histórico.

Leia isto primeiro, depois o `CLAUDE.md` e o `docs/o-que-falta.md`. Aqui está como o dono quer que se trabalhe neste projeto e o que já deu errado.

## 1. O projeto em uma frase

"Simulador de Gari": jogo casual 3D em primeira pessoa, TypeScript + Three.js, sem engine, para navegador, Steam (Electron) e Android (Capacitor). Texto em pt-BR. O jogo é uma praça alagada de lodo que se limpa, vende o lixo e se compra melhorias. Depois da praça há a feira e o parque. Regras em `docs/jogo.md`, técnico em `docs/tecnico.md`.

## 2. O que o dono quer (e já reclamou)

- **Não pare no meio.** Ele reclamou várias vezes de eu encerrar a rodada com um relatório e perguntar "quer que eu continue?". Se o pedido é "faça tudo", faça um item atrás do outro, em chamadas de ferramenta seguidas, sem pedir permissão, até acabar ou até bater num bloqueio real. Relatório só no fim, curto.
- **Não deixe pela metade.** Ele não quer "feito em parte" empilhado. Prefira terminar um tópico (regra, desenho, som, conferência) antes de ir ao próximo. Se algo ficar pendente, diga o motivo real.
- **Seja rápido.** Ele pediu para não testar demais, não fazer teste longo e deixar o teste para o final. Verifique o suficiente: `make check`, uma foto, o robô da praça.
- **Não invente coisa.** Ele não quer mudanças aleatórias: faça só o que o tópico pede, nos arquivos que o tópico lista (mais registro, `locales/` e `docs/`). Se precisar de outro arquivo, o `CLAUDE.md` manda parar e explicar.
- **Ele só joga no fim.** Ele disse que só testa quando o roadmap estiver todo pronto, para não pedir alteração e tirar o roadmap do objetivo. Então não o espere para seguir.
- **Fale claro e sem enfeite.** Português simples, curto, sem jargão. Diga o que foi feito, o que foi visto e o que não foi.

## 3. Regras que valem sempre

- **Só a branch `main`.** Nunca crie branch. Commit e `git push origin main` ao fechar cada passo.
- **Commit** curto no formato `feat:`, `fix:`, `docs:`, `balance:`, `refactor:`, `test:`, `perf:`, com o número do tópico no texto. Termine com `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- **Nunca apague** modelos 3D, sons ou arquivos antigos, mesmo sem uso. Ele pediu isso mais de uma vez.
- **Nunca mude preço, resistência ou ritmo** sem ele decidir. O `make balance` falha desde o lote 8 e isso é decisão dele.
- **Sem testes unitários** e sem testes novos. Ficam só o robô (`tests/bot/`), a partida longa (`tests/soak/`) e o auxiliar `testes/apoio/parar-diante.ts`. Os scripts de conferência soltos (`scripts/conferir/regras-de-regiao.ts`, `scripts/conferir/sons-dos-eventos.ts`) foram pedidos e podem ficar.
- **Sem biblioteca nova** sem aprovação. Hoje isso trava a versão instalável do Linux.
- **Não mexa em `settings.json`** nem em permissões, driver ou sistema. Não abra janela na tela dele. Pare só processo que você mesmo iniciou, pelo PID.
- **Não use flags do Electron.**
- **Privacidade:** não ponha nome, e-mail ou dados dele em serviço externo.
- **`arquivo/pacotes/lote-10.zip`** está no `.gitignore`: não apague e não commite. Outros zips importados saem da raiz depois de extraídos.
- Um `rm` de `scripts/arquivo/tmp-barraca.ts` foi bloqueado pelo sistema. Não repita nem contorne: avise o dono. Arquivos temporários novos vão para o scratchpad.

## 4. Regras do `CLAUDE.md` que mais importam

- Se o código e os documentos discordarem, pare e pergunte.
- `sim/` nunca importa Three, HTML, `window`, `Date.now` nem `Math.random`.
- Nenhum número solto no código (vai em `config/`, com a unidade no nome) e nenhum texto visível no código (vai em `locales/`).
- `any`, `@ts-ignore` e `!` para calar erro são proibidos. Arquivo até 300 linhas. O Biome barra função com mais de 80 linhas e complexidade acima de 15: **divida a função, não desligue a regra.**
- Peças repetidas em `InstancedMesh`; nada de criar `Vector3` no ciclo principal.
- Modelo 3D só se mexe pelo original em `art/`, nunca pelo `.glb`. O leve sai de `make art-light`. Modelo novo: original, `make art-light`, cadastro em `config/models.ts`, `make models`.

## 5. O fluxo que funciona

1. **Ler antes de mexer.** Leia o tópico no `ROADMAP.md` (o lote atual) e o código que ele toca. Procure se já existe antes de criar. Boa parte do que eu achava que faltava já existia: confira com `grep` antes de implementar.
2. **Fazer a regra em `sim/`, o desenho em `render/`, o texto em `locales/` e os números em `config/`.** Evento novo vai em `sim/events.ts` e precisa de som no `audio/reaction-map.ts`.
3. **`make fix`, depois `make check`** antes de cada commit. Conserte o que o Biome apontar.
4. **Conferir:**
   - Robô da praça: `npx vite-node <scratchpad>/bot9.ts easy sem` deve dar **2h02m57**, e `easy tudo` **2h15m10**. Se mudou, algo quebrou a regra.
   - `npx vite-node scripts/conferir/regras-de-regiao.ts` deve dar TUDO OK.
   - `scripts/conferir/sons-dos-eventos.ts` confere a ligação de cada evento a um som.
   - Foto no Chrome sem janela (ver abaixo). Olhe a foto de verdade (ferramenta Read) antes de dizer que viu.
5. **Registrar** no mesmo passo: linha no tópico em `docs/progresso/PROGRESSO_ROADMAP_N.md`, `python3 docs/progresso/update_roadmap.py`, `npm run progresso:check`. Correção fora do roadmap vai em `make melhoria T="título"`. Medição vai em `docs/progresso/relatorios/`.
6. **Commit e push.**

### Fotos e medições (RX 7600, sem abrir janela)

O servidor Vite sobe com `npm run dev` em segundo plano (guarde o PID para parar). Os scripts importam `testes/horas/chrome-sem-janela.ts` (`openBrowser(url)`). A página `?nolock&soak` expõe `window.__game`, `__view`, `__enterRegion`. `?tela=PartidaPraca|PartidaFeira|PartidaParque|PartidaComeco|Ajuda` abre telas prontas. Comando:

```
cd /tmp && timeout 120 powershell.exe -NoProfile -c "\$env:CHROME='C:\Program Files\Google\Chrome\Application\chrome.exe'; \$env:ANGLE='d3d11'; cd '\\\\wsl.localhost\\Ubuntu-22.04\\home\\gabriel\\dev\\desentope'; node scripts/arquivo/tmp-barraca.ts"
```

Medição de quadros: `TELA_DEV=PartidaParque node scripts/medir/quadros.ts <rótulo>` do mesmo jeito. Cuidado: o estado forçado numa foto (por exemplo `holdSeconds`) pode ser zerado a cada passo do jogo e a foto não prova nada.

## 6. Como dizer o que foi feito (importa muito)

- **"Concluído" só para o que foi visto** em foto ou no robô. O resto é "Feito, falta ver" ou "Em parte". Não arredonde para cima.
- Em **Verificação**, escreva só o que foi mesmo rodado ou visto, com o resultado.
- Se uma foto não mostra o que deveria, diga isso e apague a foto que não prova nada.
- Se o robô ou o `make check` falhar, diga com a saída. Não esconda.
- A lista "Pendente" dos registros é útil, mas **está desatualizada** em alguns pontos (ver `docs/o-que-falta.md`). Confira o código antes de confiar nela.

## 7. Erros que eu já cometi (não repita)

- Parar no fim de cada rodada para pedir permissão, mesmo com "faça tudo" já dito.
- Sobrescrever um arquivo existente (`src/desenho/praca/vida-que-volta.ts`) com um arquivo novo de nome igual. Procure o nome antes de criar.
- Mostrar no aviso um dinheiro que a regra nunca devolvia (a caixinha do conserto).
- Esquecer de carregar um modelo e deixar o jogo sem abrir. Sempre abra o jogo depois de mexer em carga.
- Deixar o final do bueiro travar as outras regiões (`finaleBusy`).
- Depender de arquivos temporários no scratchpad: ele foi limpo no meio de uma sessão. Os auxiliares que eu usava (`ship.py`, `bot9.ts`, `cityrun*.ts`) precisam ser recriados se sumirem. `bot9.ts` chama `playGame(buyWell, semente, rota, faz-tudo)` de `testes/robo/robo.ts` e imprime `formatReport`.
- Registrar duas vezes a mesma linha quando o `make check` falha no meio. Confira o registro antes de repetir.

## 8. Onde está cada coisa

| Quero saber | Olhar em |
|---|---|
| O que falta e o que precisa de decisão | `docs/o-que-falta.md` |
| Regras do jogo e números | `docs/jogo.md` |
| Telas, assets, controles | `docs/tecnico.md` |
| Roadmap do lote atual | `ROADMAP.md` e `docs/roadmaps/` |
| Registro por tópico | `docs/progresso/PROGRESSO_ROADMAP_N.md` |
| Melhorias fora do roadmap | `docs/progresso/melhorias/` |
| Decisões pequenas já tomadas | `docs/progresso/relatorios/DECISOES.md` |
| Medições | `docs/progresso/relatorios/` |
| O que o dono deve olhar jogando | `docs/progresso/relatorios/TESTE-FINAL.md` |
| Lista de modelos 3D e uso | `docs/modelos-3d.md` |
| Sons que existem e o que falta | `docs/sons-que-faltam.md`, `docs/progresso/relatorios/SONS.md` |
| Pacotes que ele importou | `docs/importados/` |

Tags de ponto de volta: `antes-do-lote-8`, `antes-do-lote-9`, `antes-do-lote-10`, `lote-9-parcial`. A tag `pronto-para-jogar` só se cria no tópico 200, quando o lote estiver pronto, e aí se para e se chama o dono.

## 9. Por onde começar

1. Ler `docs/o-que-falta.md`.
2. Se o dono já respondeu as decisões da seção 1 do documento, siga por elas. Se não, **não pare**: faça o que não depende delas, nesta ordem: gestos do rastelo e do gancho, efeitos visuais do parque, robô conseguindo todos os consertos e pedidos, e por fim reconciliar as linhas "Pendente" dos registros.
3. Antes de cada tópico: `git status` limpo, `make check` verde, robô da praça em 2h02m57.
