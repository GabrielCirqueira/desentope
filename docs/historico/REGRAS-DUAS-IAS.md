# Regras para duas IAs no mesmo projeto

> **25/12/2026:** a cópia B parou depois do F26 e o dono passou o F27, F28, F29, F32, F33 e F34 para a cópia A. A B não deve ser religada sem o dono redividir os itens.

Valem para as duas. **A** é o Claude Code, na pasta `desentope`. **B** é a segunda IA, na pasta `desentope-2`, que tem o arquivo `.local/porta`.

| | Itens |
|---|---|
| A | F17 a F23, F30, F31, F35 a F53 |
| B | F24 a F29, F32 a F34 |

## Commit e envio

1. Cada uma faz commit **só na própria pasta** e **só do que ela mesma mudou**. Nunca se escreve, se roda git ou se apaga na pasta da outra.
2. Só a `main`. Sem branch.
3. Antes de começar um item: `git pull --rebase`, com a pasta limpa.
4. Item pronto: `bash scripts/registro/fechar.sh F24 "resumo"`. Não faça commit de item por outro caminho.
5. Commit que não é de item (documento, conserto): `python3 scripts/registro/donos.py`, depois `git add` arquivo por arquivo, commit, `git pull --rebase`, `npm run check`, `git push origin main`.
6. O texto do commit começa com o item (`F24: ...`). É assim que se sabe de quem é.
7. Proibido: `push --force`, `commit --amend` ou `rebase` em commit já enviado, `reset --hard`, `checkout .`, `stash`, e desfazer commit da outra.
8. Envio recusado porque a outra enviou antes: `git pull --rebase`, `npm run check`, `git push`. Quem envia por último é quem junta.

## De quem é cada arquivo

A lista está em `scripts/registro/donos.py`, e o `fechar.sh` recusa o commit que desrespeite.

- **Só da A:** moradores, pedidos, mapa e vida da praça; os scripts de trabalho (`falta.py`, `fechar.sh`, `palco.ts`, `prova.ts`, portas), `package.json`, `CLAUDE.md`, estes documentos e `DECISOES.md`.
- **Só da B:** portões, feira, parque, carrinho, barraca, objetos grandes, plantio, brinquedos, os mapas das regiões e `DECISOES-SEGUNDA.md`.
- **Prova** (`scripts/provas/F##.ts` e `docs/historico/progresso/provas/F##/`): de quem é o item.
- Quando os itens da B estiverem todos marcados, os arquivos dela passam para a A terminar o jogo.
- Precisou mudar um arquivo que é da outra: **não mude**. Diga ao dono o arquivo, a mudança e o porquê.

## Arquivo que as duas mexem

É todo o resto: por exemplo `locales/pt-BR.ts`, `config/sounds.ts`, `config/models.ts`, `sim/events.ts`, `sim/state.ts`, `sim/step.ts`, `app/session.ts`, `app/stage.ts`, `render/region-view.ts`, `render/reopening-view.ts`, `audio/reaction-map.ts` e o salvamento.

1. `git pull --rebase` antes de começar a mexer.
2. Mude o mínimo. Acrescente no fim do bloco, sem reordenar, renomear, reformatar nem mover o que já existe.
3. Não mude a assinatura de função que a outra usa. Precisou de mais um dado: parâmetro novo, opcional, no fim.
4. Regra grande sua vai em arquivo seu, e o arquivo em comum só ganha a linha que o chama.
5. Feche o item e envie logo. Quanto mais tempo parado, mais conflito.
6. Conflito: fiquem **os dois lados**. Leia o commit da outra (`git log -p`) antes de resolver. Depois `npm run check`.
7. `docs/historico/FALTA.md`: só o `falta.py` marca. No conflito, ficam todas as marcas `x` das duas.
8. Não deu para juntar sem escolher um lado: pare (`git rebase --abort`), não envie e chame o dono.
