# Como fazer a reforma

## Uma vez só

1. Extraia este zip na pasta do projeto.
2. Feche qualquer outra sessão do Claude Code neste projeto. A reforma muda todos os arquivos de lugar, e duas ao mesmo tempo dão conflito.
3. Num terminal comum, na pasta do projeto, **fora** do Claude Code:

   ```
   python3 scripts/reforma/lista.py ligar
   ```

4. Abra o Claude Code de novo, em modo automático, e cole a linha abaixo inteira:

```
/goal A saída mais recente de `python3 scripts/reforma/lista.py` nesta conversa mostra "ABERTOS: 0" e a tag codigo-arrumado foi enviada. Para chegar lá: leia docs/reforma/PADRAO.md e docs/reforma/ROADMAP.md, olhe docs/reforma/exemplo, e faça um item por vez, na ordem, cada um inteiro, marcado por `python3 scripts/reforma/lista.py feito <item>`, com commit e envio. O jogo não pode mudar em nada: `npm run retrato` e `npm run retrato:telas` têm de passar, e nunca se grava o retrato de novo para fazer passar. Mover arquivo é com mover.py e traduzir nome é com nomes.py, nunca procurando e trocando texto. Não pergunte nada e não escreva resumo entre os itens. Não instale os modelos novos e não mexa em public/. Item difícil não torna a meta impossível: use `travado` depois de três tentativas diferentes e siga.
```

## Durante

| Quero | Faço |
|---|---|
| Ver quanto falta | `python3 scripts/reforma/lista.py` em outro terminal |
| Ver como está a arrumação | `python3 scripts/reforma/medir.py` |
| Interromper agora | Esc |
| Deixar ele parar sozinho | `python3 scripts/reforma/lista.py pausar` |
| Voltar | `python3 scripts/reforma/lista.py continuar` e mande "continue" |
| A sessão caiu ou acabou o limite | `claude --continue` e mande "continue" |
| Desistir e voltar ao código de antes | `git switch main` (o trabalho fica guardado no ramo `reforma`) |
| Desligar tudo no fim | `python3 scripts/reforma/lista.py desligar` |
